// =========================================================
// OPENX IMPORT / EXPORT / THEME FINAL WORKING PATCH
// Keeps the existing OpenX buttons and menu UI unchanged.
// =========================================================
(() => {
  const byId = id => document.getElementById(id);
  const closeMainMenu = () => byId('mainMenuDropdown')?.classList.add('hidden');
  const showBusy = (on, text = 'Processing... Please wait.') => {
    const loader = byId('export-loader');
    if (!loader) return;
    loader.style.display = on ? 'flex' : 'none';
    const node = loader.childNodes[3];
    if (node && node.nodeType === Node.TEXT_NODE) node.textContent = `\n    ${text}\n    `;
  };

  function addImageShapeFromDataUrl(src, width, height, offsetIndex = 0) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const maxW = Math.max(220, Math.min(700, window.innerWidth * 0.62));
        const maxH = Math.max(180, Math.min(520, window.innerHeight * 0.62));
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(20, img.width * scale);
        const h = Math.max(20, img.height * scale);
        shapes.push({
          tool: 'image', imgObj: img, imgSrc: src,
          x: Math.max(20, window.innerWidth / 2 - w / 2 + (offsetIndex % 5) * 24),
          y: Math.max(20, window.innerHeight / 2 - h / 2 + (offsetIndex % 5) * 24),
          w, h
        });
        resolve();
      };
      img.onerror = () => reject(new Error('Unable to load imported image.'));
      img.src = src;
    });
  }

  async function importPdf(file) {
    if (!window.pdfjsLib) throw new Error('PDF import library could not be loaded.');
    showBusy(true, 'Importing PDF...');
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const pdf = await window.pdfjsLib.getDocument({ data: bytes }).promise;
      const maxPages = Math.min(pdf.numPages, 20);
      for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
        const page = await pdf.getPage(pageNo);
        const viewport = page.getViewport({ scale: 1.5 });
        const c = document.createElement('canvas');
        c.width = viewport.width; c.height = viewport.height;
        await page.render({ canvasContext: c.getContext('2d'), viewport }).promise;
        await addImageShapeFromDataUrl(c.toDataURL('image/png'), c.width, c.height, pageNo - 1);
      }
      saveState(); redrawBoard();
      if (pdf.numPages > maxPages) alert(`Imported the first ${maxPages} pages of ${pdf.numPages}.`);
    } finally { showBusy(false); }
  }

  async function importPptx(file) {
    if (!window.JSZip) throw new Error('PPTX import library could not be loaded.');
    showBusy(true, 'Importing PowerPoint...');
    try {
      const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
      const media = Object.keys(zip.files)
        .filter(n => /^ppt\/media\//i.test(n) && /\.(png|jpe?g|gif|webp)$/i.test(n));
      let imported = 0;
      for (let i = 0; i < media.length; i++) {
        const entry = zip.files[media[i]];
        const ext = media[i].split('.').pop().toLowerCase().replace('jpg','jpeg');
        const base64 = await entry.async('base64');
        await addImageShapeFromDataUrl(`data:image/${ext};base64,${base64}`, 0, 0, i);
        imported++;
      }
      // Also import visible text from slides when possible.
      const slides = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/i.test(n));
      for (let i = 0; i < slides.length; i++) {
        const xml = await zip.files[slides[i]].async('text');
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        const text = Array.from(doc.getElementsByTagName('a:t')).map(n => n.textContent || '').join(' ').trim();
        if (text) {
          shapes.push({ tool:'text', text, x:80, y:100 + i * 60, size:6, color:'#111827', w:Math.min(700, Math.max(120, text.length * 12)), h:40 });
          imported++;
        }
      }
      if (!imported) throw new Error('No importable images or text were found in this PPTX.');
      saveState(); redrawBoard();
    } finally { showBusy(false); }
  }

  async function importVideo(file) {
    showBusy(true, 'Creating video preview...');
    try {
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.muted = true; video.playsInline = true; video.preload = 'metadata';
      video.src = url;
      await new Promise((resolve, reject) => {
        video.onloadeddata = resolve;
        video.onerror = () => reject(new Error('Unable to read this video.'));
      });
      const c = document.createElement('canvas');
      c.width = video.videoWidth || 640; c.height = video.videoHeight || 360;
      c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      await addImageShapeFromDataUrl(c.toDataURL('image/png'), c.width, c.height, 0);
      saveState(); redrawBoard();
      URL.revokeObjectURL(url);
    } finally { showBusy(false); }
  }

  function renderPageToDataUrl(pageIndex, mime = 'image/png', quality = 0.92) {
    const temp = document.createElement('canvas');
    temp.width = Math.max(1, Math.round(window.innerWidth * 1.25));
    temp.height = Math.max(1, Math.round(window.innerHeight * 1.25));
    const scale = temp.width / Math.max(1, window.innerWidth);
    renderShapesToCanvas(temp.getContext('2d'), pagesData[pageIndex].shapes, scale, temp.width, temp.height);
    return temp.toDataURL(mime, quality);
  }

  function exportImages() {
    openPagePicker(indices => {
      indices.forEach((idx, n) => {
        const a = document.createElement('a');
        a.download = `openx-page-${idx + 1}.png`;
        a.href = renderPageToDataUrl(idx, 'image/png');
        setTimeout(() => a.click(), n * 150);
      });
    });
  }

  function exportPpt() {
    if (!window.PptxGenJS) { alert('PowerPoint export library is unavailable.'); return; }
    openPagePicker(async indices => {
      showBusy(true, 'Creating PowerPoint...');
      try {
        const pptx = new window.PptxGenJS();
        pptx.layout = 'LAYOUT_WIDE';
        pptx.author = 'OpenX Smartboard';
        for (const idx of indices) {
          const slide = pptx.addSlide();
          slide.background = { color: 'FFFFFF' };
          slide.addImage({ data: renderPageToDataUrl(idx, 'image/png'), x: 0, y: 0, w: 13.333, h: 7.5 });
        }
        await pptx.writeFile({ fileName: `openx-smartboard-${Date.now()}.pptx` });
      } catch (err) {
        console.error('PPT export failed:', err);
        alert('PowerPoint export failed. Please try again.');
      } finally { showBusy(false); }
    });
  }

  function exportPdfViaExisting() {
    byId('btnExportPDF')?.click();
  }

  // One capture handler overrides old placeholder menu handlers without changing UI.
  document.addEventListener('click', async e => {
    const importBtn = e.target.closest('[data-openx-import]');
    if (importBtn) {
      e.preventDefault(); e.stopImmediatePropagation();
      closeMainMenu();
      const type = importBtn.dataset.openxImport;
      if (type === 'image') byId('imageInput')?.click();
      if (type === 'pdf') byId('pdfImportInput')?.click();
      if (type === 'ppt') byId('pptImportInput')?.click();
      if (type === 'video') byId('videoImportInput')?.click();
      if (type === 'notebook') byId('projectInput')?.click();
      return;
    }

    const exportBtn = e.target.closest('[data-openx-export]');
    if (exportBtn) {
      e.preventDefault(); e.stopImmediatePropagation();
      closeMainMenu();
      const type = exportBtn.dataset.openxExport;
      if (type === 'image') exportImages();
      else if (type === 'ppt') exportPpt();
      else exportPdfViaExisting();
      return;
    }
  }, true);

  byId('pdfImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try { await importPdf(file); }
    catch (err) { console.error(err); alert(`PDF import failed: ${err.message}`); }
  });

  byId('pptImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (/\.ppt$/i.test(file.name)) { alert('Legacy .ppt files are not supported by browsers. Please save the file as .pptx and import it again.'); return; }
    try { await importPptx(file); }
    catch (err) { console.error(err); alert(`PPTX import failed: ${err.message}`); }
  });

  byId('videoImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try { await importVideo(file); }
    catch (err) { console.error(err); alert(`Video import failed: ${err.message}`); }
  });

  // Reliable theme persistence for every existing Theme / Background button.
  document.querySelectorAll('[data-layout]').forEach(btn => {
    btn.addEventListener('click', e => {
      const layout = btn.dataset.layout;
      if (!['plain','grid','lines'].includes(layout)) return;
      e.stopPropagation();
      currentBgPattern = layout;
      localStorage.setItem('smartboard_bgPattern', layout);
      redrawBoard();
    }, true);
  });
  document.querySelectorAll('[data-bg]').forEach(btn => {
    btn.addEventListener('click', e => {
      const bg = btn.dataset.bg;
      if (!bg) return;
      e.stopPropagation();
      currentBgColor = bg;
      localStorage.setItem('smartboard_bgColor', bg);
      updateTheme(bg); redrawBoard();
    }, true);
  });
})();




// =========================================================
// OPENX IMPORT / EXPORT / THEME — CLEAN REBUILD
// Old V3 UI logic removed. Buttons are cloned to remove old listeners.
// =========================================================
(() => {
  const $ = id => document.getElementById(id);
  function ready(){
    // Remove old UI if present, then create fresh UI.
    ['openxMenuFlyout','openxThemeModal','openxCleanFlyout','openxCleanThemeModal'].forEach(id => {
      const el=$(id); if(el) el.remove();
    });

    const fly=document.createElement('div');
    fly.id='openxCleanFlyout'; fly.className='openx-clean-flyout hidden';
    fly.innerHTML='<div class="openx-clean-head"><span id="openxCleanFlyTitle"></span><button type="button" id="openxCleanFlyClose">×</button></div><div id="openxCleanFlyOptions" class="openx-clean-options"></div>';
    document.body.appendChild(fly);

    const modal=document.createElement('div');
    modal.id='openxCleanThemeModal'; modal.className='openx-clean-modal hidden';
    modal.innerHTML=`<div class="openx-clean-theme-card" role="dialog" aria-modal="true">
      <div class="openx-clean-theme-head"><b>🎨 Theme</b><button type="button" id="openxCleanThemeClose">×</button></div>
      <div class="openx-clean-theme-body">
        <div class="openx-clean-label">Layout</div>
        <div class="openx-clean-grid" id="openxCleanLayouts">
          <button type="button" data-layout="plain">Plain</button><button type="button" data-layout="grid">Grid</button><button type="button" data-layout="lines">Lines</button>
        </div>
        <div class="openx-clean-label">Background</div>
        <div class="openx-clean-grid" id="openxCleanColors">
          <button type="button" data-bg="#ffffff" style="background:#fff;color:#111">White</button><button type="button" data-bg="#f8fafc" style="background:#f8fafc;color:#111">Light</button><button type="button" data-bg="#121212">Dark</button><button type="button" data-bg="#0f172a">Navy</button>
        </div>
        <div class="openx-clean-custom"><span>Custom color</span><input id="openxCleanCustomColor" type="color" value="#ffffff"></div>
      </div>
      <div class="openx-clean-theme-foot"><button type="button" id="openxCleanThemeCancel">Cancel</button><button type="button" id="openxCleanThemeApply">Apply</button></div>
    </div>`;
    document.body.appendChild(modal);

    const title=$('openxCleanFlyTitle'), opts=$('openxCleanFlyOptions');
    let mode=null, pendingLayout=null, pendingBg=null;
    const importItems=[['🖼 Image','image'],['📄 PDF','pdf'],['📊 PPT','ppt'],['🎬 Video','video'],['📓 Notebook','notebook']];
    const exportItems=[['🖼 Image','image'],['📄 PDF','pdf'],['📊 PPT','ppt'],['📝 Editable PDF','editable-pdf']];

    function closeFly(){fly.classList.add('hidden');mode=null;}
    function openFly(kind,anchor){
      mode=kind; title.textContent=kind==='import'?'📥 Import':'📤 Export';
      const list=kind==='import'?importItems:exportItems;
      opts.innerHTML='';
      list.forEach(([label,type])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.type=type;opts.appendChild(b);});
      const r=anchor.getBoundingClientRect();
      fly.style.left=Math.min(window.innerWidth-260,Math.max(8,r.right+8))+'px';
      fly.style.top=Math.min(window.innerHeight-300,Math.max(8,r.top))+'px';
      fly.classList.remove('hidden');
    }
    function closeTheme(){modal.classList.add('hidden');}
    function openTheme(){
      pendingLayout=localStorage.getItem('smartboard_bgPattern')||'plain';
      pendingBg=localStorage.getItem('smartboard_bgColor')||'#ffffff';
      $('openxCleanCustomColor').value=/^#[0-9a-f]{6}$/i.test(pendingBg)?pendingBg:'#ffffff';
      refreshTheme(); modal.classList.remove('hidden');
    }
    function refreshTheme(){
      document.querySelectorAll('#openxCleanLayouts button').forEach(b=>b.classList.toggle('selected',b.dataset.layout===pendingLayout));
      document.querySelectorAll('#openxCleanColors button').forEach(b=>b.classList.toggle('selected',b.dataset.bg.toLowerCase()===String(pendingBg).toLowerCase()));
    }

    // Clone only the three main buttons: this deletes all old click listeners.
    ['openxImportMenuBtn','openxExportMenuBtn','openxThemeMenuBtn'].forEach(id=>{
      const old=$(id); if(!old) return;
      const clean=old.cloneNode(true); old.replaceWith(clean);
      clean.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();
        if(id==='openxImportMenuBtn') openFly('import',clean);
        else if(id==='openxExportMenuBtn') openFly('export',clean);
        else openTheme();
      });
    });

    opts.addEventListener('click', e => {
      const b = e.target.closest('button[data-type]'); 
      if(!b) return;
      const type = b.dataset.type; 
      closeFly();

      if (mode === 'import') {
        // IMPORT FIX: Directly click the hidden file inputs correctly
        const map = {
          image: 'imageInput', 
          pdf: 'pdfImportInput', 
          ppt: 'pptImportInput', 
          video: 'videoImportInput', 
          notebook: 'projectInput'
        };
        const inputId = map[type];
        if (inputId && document.getElementById(inputId)) {
            document.getElementById(inputId).click();
        }
      } else {
        // EXPORT FIX: Directly trigger the functions that already exist in your app.js
        if (type === 'pdf' || type === 'editable-pdf') {
            document.getElementById('btnExportPDF')?.click();
        } else if (type === 'image') {
            if (typeof exportImages === 'function') {
                exportImages();
            } else {
                alert("Export image function is loading, please try again.");
            }
        } else if (type === 'ppt') {
            if (typeof exportPpt === 'function') {
                exportPpt();
            } else {
                alert("PPT Export library is loading.");
            }
        }
      }
    });
    
    $('openxCleanFlyClose').onclick=closeFly;
    $('openxCleanThemeClose').onclick=closeTheme;
    $('openxCleanThemeCancel').onclick=closeTheme;
    modal.addEventListener('click',e=>{if(e.target===modal)closeTheme();});
    $('openxCleanLayouts').addEventListener('click',e=>{const b=e.target.closest('button[data-layout]');if(b){pendingLayout=b.dataset.layout;refreshTheme();}});
    $('openxCleanColors').addEventListener('click',e=>{const b=e.target.closest('button[data-bg]');if(b){pendingBg=b.dataset.bg;refreshTheme();}});
    $('openxCleanCustomColor').addEventListener('input',e=>{pendingBg=e.target.value;refreshTheme();});
    $('openxCleanThemeApply').onclick=()=>{
      try{
        localStorage.setItem('smartboard_bgPattern',pendingLayout||'plain');
        localStorage.setItem('smartboard_bgColor',pendingBg||'#ffffff');
        if(typeof currentBgPattern!=='undefined') currentBgPattern=pendingLayout||'plain';
        if(typeof currentBgColor!=='undefined') currentBgColor=pendingBg||'#ffffff';
        if(typeof updateTheme==='function') updateTheme(pendingBg||'#ffffff');
        if(typeof redrawBoard==='function') redrawBoard();
      }catch(err){console.error('Theme apply error',err);}
      closeTheme();
    };
    document.addEventListener('click',e=>{if(!fly.contains(e.target)&&!e.target.closest('#openxImportMenuBtn,#openxExportMenuBtn'))closeFly();});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();




// ================= OPENX INSTANT — FINAL WORKING RADIAL HUB =================
(() => {
  function initInstant() {
    const host = document.getElementById('openxInstant');
    const core = document.getElementById('openxInstantCore');
    const ring = document.getElementById('openxInstantRing');
    if (!host || !core || !ring || host.dataset.ready === '1') return;
    host.dataset.ready = '1';

    const menus = {
      root: [
        ['✏️','Stylus Tools','stylus'],
        ['🔷','Shapes','shapes'],
        ['🗑️','Delete','delete'],
        ['📝','Sticky Notes','sticky'],
        ['🧠','Mind Map','mindmap'],
        ['➕','Add Page','page'],
        ['🎨','Settings','settings'],
        ['🌐','Browser','browser']
      ],
      stylus: [
        ['🖊️','Pen','pen'],
        ['🌈','Rainbow Pen','marker'],
        ['🟨','Highlighter','highlighter'],
        ['🇨🇳','Chinese Pen','chinese'],
        ['T','Text Pen','textpen'],
        ['✨','Magic Pen','glitter']
      ],
      shapes: [
        ['／','Line','line'],
        ['◯','Circle','circle'],
        ['▭','Rectangle','rect'],
        ['△','Triangle','triangle'],
        ['⬠','Pentagon','pentagon'],
        ['⬡','Hexagon','hexagon'],
        ['⬢','Heptagon','heptagon'],
        ['🛑','Octagon','octagon'],
        ['🛢️','Cylinder','cylinder'],
        ['🧊','Cube','cube'],
        ['▱','Cuboid','cuboid']
      ]
    };

    const allTools = new Set([
      'pen','marker','highlighter','chinese','textpen','glitter',
      'line','circle','rect','triangle','pentagon','hexagon','heptagon','octagon',
      'cylinder','cube','cuboid'
    ]);

    let level = 'root';
    let dragging = false;
    let moved = false;
    let sx = 0, sy = 0, bx = 0, by = 0;

    function clampPosition(x, y) {
      // Dynamic boundary check: Menu open hone par 155px space le, taaki icons canvas ke bahar na jayein.
      const isOpen = core.classList.contains('open');
      const r = isOpen ? 155 : 42; 
      const pad = 8;
      
      x = Math.max(r + pad, Math.min(window.innerWidth - r - pad, x));
      y = Math.max(r + pad, Math.min(window.innerHeight - r - pad, y));
      
      // setProperty ke sath 'important' lagane se CSS ki rukawat hat jayegi aur drag smooth hoga.
      host.style.setProperty('left', x + 'px', 'important');
      host.style.setProperty('top', y + 'px', 'important');
      host.style.setProperty('transform', 'none', 'important');
    }

    function currentCenter() {
      // The Instant host is a 0×0 anchor, so its left/top are the exact hub center.
      const rect = host.getBoundingClientRect();
      return { x: rect.left, y: rect.top };
    }

    function closeFloatingPanels() {
      document.getElementById('openxInstantSettings')?.classList.remove('show');
      document.getElementById('openxInstantBrowser')?.classList.remove('show');
    }

    function closeMenu() {
      ring.classList.add('hidden');
      ring.innerHTML = '';
      core.classList.remove('open');
      level = 'root';
    }

    // Select the REAL existing OpenX tool.
    // The original toolbar uses pointerdown listeners, not click listeners.
    function selectRealTool(tool) {
      const subButton = document.querySelector(`.horizontal-popover .tool[data-tool="${tool}"]`);
      if (subButton) {
        subButton.dispatchEvent(new PointerEvent('pointerdown', {
          bubbles: true,
          cancelable: true,
          pointerType: 'mouse',
          clientX: 0,
          clientY: 0
        }));
      }

      // Safety fallback: keep the same global drawing engine state in sync.
      if (typeof currentTool !== 'undefined') {
        currentTool = tool;
        currentColor = toolColors[tool] || currentColor || '#000000';
        currentSize = toolSizes[tool] || currentSize || 3;
        if (typeof mainColorPicker !== 'undefined' && mainColorPicker) {
          mainColorPicker.value = currentColor;
        }
        if (typeof updateSizePreview === 'function') updateSizePreview();
        if (typeof updateToolIcons === 'function') updateToolIcons();
      }

      // Update toolbar active state without inventing a second drawing system.
      const toolbarTool = document.querySelector(`.tool[data-tool="${tool}"]:not(.horizontal-popover .tool)`);
      if (toolbarTool) {
        document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)')
          .forEach(btn => btn.classList.remove('active'));
        toolbarTool.classList.add('active');
      }
    }

    function createSettingsPanel() {
      let panel = document.getElementById('openxInstantSettings');
      if (panel) return panel;

      panel = document.createElement('div');
      panel.id = 'openxInstantSettings';
      panel.className = 'openx-instant-panel';
      panel.innerHTML = `
        <div class="openx-panel-head">
          <strong>🎨 Tool Settings</strong>
          <button type="button" class="openx-panel-close" aria-label="Close">×</button>
        </div>
        <div class="openx-panel-tool">Current Tool: <b id="openxInstantCurrentTool">Pen</b></div>
        <label class="openx-panel-row">
          <span>Nib / Stroke Size</span>
          <input id="openxInstantSize" type="range" min="1" max="60" value="3">
          <b id="openxInstantSizeValue">3px</b>
        </label>
        <label class="openx-panel-row">
          <span>Colour</span>
          <input id="openxInstantColor" type="color" value="#000000">
        </label>
        <div class="openx-panel-colors">
          ${['#000000','#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#a855f7','#ec4899','#ffffff']
            .map(c => `<button type="button" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}
        </div>
      `;
      document.body.appendChild(panel);

      panel.querySelector('.openx-panel-close').addEventListener('click', () => panel.classList.remove('show'));

      const sizeInput = panel.querySelector('#openxInstantSize');
      const sizeValue = panel.querySelector('#openxInstantSizeValue');
      sizeInput.addEventListener('input', () => {
        if (!currentTool || currentTool === 'select') return;
        const max = toolMaxSizes[currentTool] || 60;
        let value = Math.max(1, Math.min(max, parseInt(sizeInput.value, 10) || 1));
        if (typeof setToolSize === 'function') setToolSize(currentTool, value);
        else toolSizes[currentTool] = value;
        currentSize = toolSizes[currentTool] || value;
        sizeValue.textContent = `${currentSize}px`;
        if (typeof updateSizePreview === 'function') updateSizePreview();
      });

      const colorInput = panel.querySelector('#openxInstantColor');
      colorInput.addEventListener('input', () => {
        if (!currentTool || currentTool === 'select' || currentTool === 'eraser') return;
        currentColor = colorInput.value;
        toolColors[currentTool] = currentColor;
        if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = currentColor;
        if (typeof updateToolIcons === 'function') updateToolIcons();
        if (typeof updateSizePreview === 'function') updateSizePreview();
      });

      panel.querySelectorAll('[data-color]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!currentTool || currentTool === 'select' || currentTool === 'eraser') return;
          const color = btn.dataset.color;
          colorInput.value = color;
          currentColor = color;
          toolColors[currentTool] = color;
          if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = color;
          if (typeof updateToolIcons === 'function') updateToolIcons();
          if (typeof updateSizePreview === 'function') updateSizePreview();
        });
      });

      return panel;
    }

    function openSettings() {
      const panel = createSettingsPanel();
      const center = currentCenter();
      const currentName = (currentTool || 'pen')
        .replace('marker','Rainbow Pen')
        .replace('textpen','Text Pen')
        .replace('glitter','Magic Pen');
      panel.querySelector('#openxInstantCurrentTool').textContent =
        currentName.charAt(0).toUpperCase() + currentName.slice(1);

      const max = toolMaxSizes[currentTool] || 60;
      const value = toolSizes[currentTool] || currentSize || 3;
      const sizeInput = panel.querySelector('#openxInstantSize');
      sizeInput.max = max;
      sizeInput.value = Math.min(max, value);
      panel.querySelector('#openxInstantSizeValue').textContent = `${value}px`;

      const colorInput = panel.querySelector('#openxInstantColor');
      colorInput.value = toolColors[currentTool] || currentColor || '#000000';
      colorInput.disabled = (currentTool === 'eraser' || currentTool === 'select');

      panel.style.left = `${Math.min(window.innerWidth - 360, Math.max(10, center.x + 70))}px`;
      panel.style.top = `${Math.min(window.innerHeight - 270, Math.max(10, center.y - 110))}px`;
      panel.classList.add('show');
    }

    function createBrowserPanel() {
      let panel = document.getElementById('openxInstantBrowser');
      if (panel) return panel;

      panel = document.createElement('div');
      panel.id = 'openxInstantBrowser';
      panel.className = 'openx-browser-panel';
      panel.innerHTML = `
        <div class="openx-browser-head">
          <strong>🌐 OpenX Browser</strong>
          <button type="button" class="openx-browser-close" aria-label="Close browser">×</button>
        </div>
        <form class="openx-browser-search">
          <input type="text" placeholder="Search the web..." autocomplete="off">
          <button type="submit">Search</button>
        </form>
        <div class="openx-browser-status">Search stays inside OpenX.</div>
        <div class="openx-browser-results">
          <div class="openx-browser-home">
            <div class="openx-browser-home-icon">🌐</div>
            <h2>OpenX Browser</h2>
            <p>Search for information and read the answer directly inside your OpenX Smartboard.</p>
          </div>
        </div>
      `;
      document.body.appendChild(panel);

      panel.querySelector('.openx-browser-close').addEventListener('click', () => panel.classList.remove('show'));
      const input = panel.querySelector('input');
      const status = panel.querySelector('.openx-browser-status');
      const results = panel.querySelector('.openx-browser-results');

      const esc = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const linkify = (url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>` : '';

      async function searchInsideOpenX(query) {
        const q = query.trim();
        if (!q) return;
        status.textContent = `Searching inside OpenX: ${q}`;
        results.innerHTML = `<div class="openx-browser-loading"><div class="openx-browser-spinner"></div><b>Searching…</b><span>Getting answers without leaving your Smartboard.</span></div>`;

        let ddg = null, wiki = null;
        try {
          const [ddgRes, wikiRes] = await Promise.allSettled([
            fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`),
            fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*&srlimit=6`)
          ]);
          if (ddgRes.status === 'fulfilled' && ddgRes.value.ok) ddg = await ddgRes.value.json();
          if (wikiRes.status === 'fulfilled' && wikiRes.value.ok) wiki = await wikiRes.value.json();
        } catch (err) {
          console.warn('OpenX in-app search error:', err);
        }

        const answer = ddg?.AbstractText || ddg?.Answer || '';
        const answerSource = ddg?.AbstractURL || ddg?.AbstractSource || '';
        const related = [];
        const collectRelated = (items) => (items || []).forEach(item => {
          if (item?.Topics) collectRelated(item.Topics);
          else if (item?.Text) related.push(item);
        });
        collectRelated(ddg?.RelatedTopics);
        const wikiItems = wiki?.query?.search || [];

        let html = '';
        if (answer) {
          html += `<section class="openx-browser-answer"><div class="openx-browser-badge">INSTANT ANSWER</div><h2>${esc(ddg?.Heading || q)}</h2><p>${esc(answer)}</p>${answerSource ? `<div class="openx-browser-source">${linkify(answerSource)}</div>` : ''}</section>`;
        }

        if (related.length) {
          html += `<section class="openx-browser-section"><h3>Related results</h3>`;
          related.slice(0, 6).forEach(item => {
            html += `<article class="openx-browser-result-card"><p>${esc(item.Text)}</p>${item.FirstURL ? linkify(item.FirstURL) : ''}</article>`;
          });
          html += `</section>`;
        }

        if (wikiItems.length) {
          html += `<section class="openx-browser-section"><h3>Knowledge results</h3>`;
          wikiItems.forEach(item => {
            const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`;
            html += `<article class="openx-browser-result-card"><h4>${esc(item.title)}</h4><p>${item.snippet || 'Open this result for more information.'}</p>${linkify(url)}</article>`;
          });
          html += `</section>`;
        }

        if (!html) {
          html = `<div class="openx-browser-empty"><div>🔎</div><h2>No in-app answer found</h2><p>Try a more specific search. The OpenX Browser keeps search answers inside the Smartboard whenever a public answer source is available.</p></div>`;
        }
        results.innerHTML = html;
        status.textContent = `Results for: ${q}`;
      }

      panel.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        searchInsideOpenX(input.value);
      });
      return panel;
    }

    function openBrowser() {
      const panel = createBrowserPanel();
      panel.classList.add('show');
      const input = panel.querySelector('input');
      setTimeout(() => input.focus(), 0);
    }

    function performAction(key) {
      if (allTools.has(key)) {
        selectRealTool(key);
        return;
      }

      if (key === 'delete') {
        // Instant Delete always clears the ENTIRE current page in one tap.
        if (shapes.length > 0) {
          shapes = [];
          selectedShapes = [];
          lassoBox = null;
          isDragging = false;
          isResizing = false;
          resizeShape = null;
          selectionResizeState = null;
          selectionMenu.style.display = 'none';
          saveState();
          redrawBoard();
        }
        currentTool = 'select';
        return;
      }

      if (key === 'sticky') {
        document.getElementById('moreSticky')?.click();
        return;
      }

      if (key === 'page') {
        document.getElementById('btnAddPage')?.click();
        return;
      }

      if (key === 'mindmap') {
        // The Mind Map button is converted to data-openx-mindmap during initialization.
        document.querySelector('[data-openx-mindmap]')?.click();
        return;
      }

      if (key === 'settings') {
        openSettings();
        return;
      }

      if (key === 'browser') {
        openBrowser();
      }
    }

    function renderMenu() {
      // Completely remove the previous level before showing the new submenu.
      ring.classList.add('hidden');
      ring.replaceChildren();
      const items = menus[level] || menus.root;
      const radius = level === 'root' ? 122 : 112;

      items.forEach((item, i) => {
        const angle = -Math.PI / 2 + (Math.PI * 2 * i / items.length);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'openx-instant-item';
        b.style.setProperty('--pos', `translate(${x}px,${y}px)`);
        b.innerHTML = `<i>${item[0]}</i><span>${item[1]}</span>`;

        b.addEventListener('pointerdown', e => e.stopPropagation());
        b.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();

          if (item[2] === 'stylus' || item[2] === 'shapes') {
            level = item[2];
            renderMenu();
            return;
          }

          performAction(item[2]);
          if (item[2] !== 'settings' && item[2] !== 'browser') closeMenu();
        });

        ring.appendChild(b);
      });

      if (level !== 'root') {
        const back = document.createElement('button');
        back.type = 'button';
        back.className = 'openx-instant-item openx-instant-back';
        back.style.setProperty('--pos', 'translate(0px,0px)');
        back.innerHTML = '<i>↩</i><span>Back</span>';
        back.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          level = 'root';
          renderMenu();
        });
        ring.appendChild(back);
      }

      ring.classList.remove('hidden');
      core.classList.add('open');
    }

    core.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (moved) {
        moved = false;
        return;
      }
      closeFloatingPanels();
      if (ring.classList.contains('hidden')) {
        level = 'root';
        renderMenu(); // Ye class 'open' add karta hai
        
        // Menu open hote hi usko safe canvas bounds mein slide karne ke liye:
        const c = currentCenter();
        clampPosition(c.x, c.y); 
      } else {
        closeMenu(); // Ye class 'open' hata deta hai
        
        // Menu close hone par normal boundaries waapas set karne ke liye:
        const c = currentCenter();
        clampPosition(c.x, c.y);
      }
    });

    let activePointerId = null;
    core.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      moved = false;
      activePointerId = e.pointerId;
      sx = e.clientX;
      sy = e.clientY;
      const c = currentCenter();
      bx = c.x;
      by = c.y;
      core.setPointerCapture?.(e.pointerId);
      closeMenu();
    });

    function moveInstantHub(e) {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 4) moved = true;
      if (moved) clampPosition(bx + dx, by + dy);
    }
    core.addEventListener('pointermove', moveInstantHub);
    window.addEventListener('pointermove', moveInstantHub, { passive: false });

    function endDrag(e) {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      dragging = false;
      activePointerId = null;
      try { core.releasePointerCapture?.(e.pointerId); } catch (_) {}
      // Keep the moved flag through the synthetic click so dragging never opens the menu.
      if (moved) setTimeout(() => { moved = false; }, 0);
    }
    core.addEventListener('pointerup', endDrag);
    core.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    document.addEventListener('pointerdown', e => {
      if (!host.contains(e.target) &&
          !document.getElementById('openxInstantSettings')?.contains(e.target) &&
          !document.getElementById('openxInstantBrowser')?.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      const c = currentCenter();
      clampPosition(c.x, c.y);
    });

    // Start in the actual center of the Smartboard workspace.
    // Start the Instant hub at the exact visual center of the Smartboard.
    clampPosition(window.innerWidth * 0.5, window.innerHeight * 0.5);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInstant, { once: true });
  } else {
    initInstant();
  }
})();
