    const safe = String(text || `Slide ${slideNumber}`)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const words = safe.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const word of words) {
      if ((line + ' ' + word).trim().length > 58) {
        if (line) lines.push(line);
        line = word;
      } else {
        line = (line + ' ' + word).trim();
      }
    }
    if (line) lines.push(line);
    const shown = lines.slice(0, 18);
    const textNodes = shown.map((lineText, i) =>
      `<text x="70" y="${155 + i * 34}" font-family="Arial, sans-serif" font-size="22" fill="#172033">${lineText}</text>`
    ).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
      <rect width="1280" height="720" fill="#ffffff"/>
      <rect x="0" y="0" width="1280" height="92" fill="#5b35d5"/>
      <text x="70" y="59" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#ffffff">Slide ${slideNumber}</text>
      ${textNodes || '<text x="70" y="155" font-family="Arial, sans-serif" font-size="22" fill="#172033">(No readable text found on this slide)</text>'}
      <text x="70" y="680" font-family="Arial, sans-serif" font-size="15" fill="#64748b">Imported by OpenX Smartboard • PPTX text preview</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  async function importPdf(file) {
    if (!window.pdfjsLib) throw new Error('PDF import library could not be loaded.');
    showBusy(true, 'Importing PDF pages...');
    try {
      const pdf = await window.pdfjsLib.getDocument({data: new Uint8Array(await file.arrayBuffer())}).promise;
      const maxPages = Math.min(pdf.numPages, 50);
      const importedPages = [];
      for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
        const page = await pdf.getPage(pageNo);
        const viewport = page.getViewport({scale: 1.5});
        const c = document.createElement('canvas');
        c.width = Math.ceil(viewport.width);
        c.height = Math.ceil(viewport.height);
        await page.render({canvasContext: c.getContext('2d'), viewport}).promise;
        const src = c.toDataURL('image/png');
        const img = await new Promise((resolve, reject) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.onerror = () => reject(new Error(`Unable to decode PDF page ${pageNo}.`));
          i.src = src;
        });
        const maxW = Math.max(220, Math.min(900, window.innerWidth * 0.72));
        const maxH = Math.max(180, Math.min(650, window.innerHeight * 0.72));
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(20, img.width * scale);
        const h = Math.max(20, img.height * scale);
        importedPages.push({
          shapes: [{tool: 'image', imgObj: null, imgSrc: src,
            x: Math.max(20, window.innerWidth / 2 - w / 2),
            y: Math.max(20, window.innerHeight / 2 - h / 2), w, h}],
          undoStack: [], redoStack: []
        });
      }
      insertImportedPages(importedPages);
      if (pdf.numPages > maxPages) alert(`Imported first ${maxPages} of ${pdf.numPages} pages.`);
    } finally { showBusy(false); }
  }

  async function importPptx(file) {
    if (!window.JSZip) throw new Error('PPTX import library could not be loaded.');
    showBusy(true, 'Importing PowerPoint slides...');
    try {
      const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
      const slideNames = Object.keys(zip.files)
        .filter(n => /^ppt\/slides\/slide\d+\.xml$/i.test(n))
        .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
      const importedPages = [];
      for (let i = 0; i < slideNames.length; i++) {
        const name = slideNames[i];
        const xml = await zip.files[name].async('text');
        let text = '';
        try {
          const doc = new DOMParser().parseFromString(xml, 'application/xml');
          text = Array.from(doc.getElementsByTagNameNS('*', 't'))
            .map(n => n.textContent || '').join(' ').trim();
        } catch (_) {}
        if (!text) {
          text = Array.from(xml.matchAll(/<[^:>]*:?t(?:\s[^>]*)?>([\s\S]*?)<\/[^:>]*:?t>/gi))
            .map(m => xmlDecode(m[1]).trim()).filter(Boolean).join(' ').trim();
        }
        const slideNo = i + 1;
        const src = makeVisiblePptSlideImage(slideNo, text);
        importedPages.push({
          shapes: [{
            tool: 'image', imgObj: null, imgSrc: src,
            x: Math.max(20, window.innerWidth / 2 - 480),
            y: Math.max(20, window.innerHeight / 2 - 270),
            w: 960, h: 540
          }],
          undoStack: [], redoStack: []
        });
      }
      if (!importedPages.length) throw new Error('No slides found in this PPTX.');
      insertImportedPages(importedPages);
    } finally { showBusy(false); }
  }

  async function importVideo(file) {
    showBusy(true,'Importing video...');
    try {
      const url=URL.createObjectURL(file);
      const video=document.createElement('video');
      video.controls=true; video.playsInline=true; video.preload='metadata'; video.src=url;
      await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('Unable to read this video.'));});
      const w=Math.min(760,video.videoWidth||640), h=Math.min(520,Math.round(w*(video.videoHeight||360)/(video.videoWidth||640)));
      shapes.push({tool:'video',videoObj:video,videoSrc:url,x:Math.max(20,window.innerWidth/2-w/2),y:Math.max(20,window.innerHeight/2-h/2),w,h});
      saveState(); redrawBoard();
      if(typeof mountOpenXVideoOverlay==='function') mountOpenXVideoOverlay();
    } finally { showBusy(false); }
  }

  function mountOpenXVideoOverlay(){
    let wrap=document.getElementById('openx-video-overlay');
    if(!wrap){
      wrap=document.createElement('div');
      wrap.id='openx-video-overlay';
      wrap.style.cssText='position:absolute;left:0;top:0;z-index:9999;display:none;pointer-events:none;';
      const host=canvas?.parentElement || document.body;
      if(getComputedStyle(host).position==='static') host.style.position='relative';
      host.appendChild(wrap);
    }
    const active=shapes.find(s=>s.tool==='video');
    if(!active || !active.videoObj){ wrap.style.display='none'; return; }
    wrap.style.display='block';
    wrap.innerHTML='';

    const panel=document.createElement('div');
    panel.style.cssText='position:relative;display:flex;flex-direction:column;gap:6px;pointer-events:auto;background:#090914;border:2px solid #8b5cf6;border-radius:12px;padding:6px;box-sizing:border-box;';
    const v=active.videoObj;
    v.controls=true; v.playsInline=true; v.preload='metadata';
    v.style.cssText='display:block;width:100%;height:100%;object-fit:contain;background:#000;border-radius:7px;';
    panel.appendChild(v);

    const controls=document.createElement('div');
    controls.style.cssText='display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;';
    const makeBtn=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:5px 9px;border:1px solid #777;border-radius:7px;background:#29263b;color:#fff;cursor:pointer;font-size:12px;';b.addEventListener('click',fn);return b;};
    controls.appendChild(makeBtn('↶ 5s',()=>{v.currentTime=Math.max(0,(v.currentTime||0)-5);}));
    controls.appendChild(makeBtn('▶ / ❚❚',()=>{if(v.paused)v.play().catch(()=>{});else v.pause();}));
    controls.appendChild(makeBtn('10s ↷',()=>{v.currentTime=Math.min(Number.isFinite(v.duration)?v.duration:(v.currentTime||0)+10,(v.currentTime||0)+10);}));
    controls.appendChild(makeBtn('⛶ Fullscreen',()=>{if(panel.requestFullscreen)panel.requestFullscreen();else if(v.requestFullscreen)v.requestFullscreen();}));
    controls.appendChild(makeBtn('🗑 Delete video',()=>{
      const index=shapes.indexOf(active);
      if(index>=0){
        try{ if(active.videoObj) active.videoObj.pause(); }catch{}
        try{ if(active.videoSrc && active.videoSrc.startsWith('blob:')) URL.revokeObjectURL(active.videoSrc); }catch{}
        shapes.splice(index,1);
        selectedShapes=[];
        saveState();
        redrawBoard();
        wrap.style.display='none';
      }
    }));
    panel.appendChild(controls);

    const resize=document.createElement('div');
    resize.title='Resize video';
    resize.style.cssText='position:absolute;right:-7px;bottom:-7px;width:18px;height:18px;border:2px solid #fff;border-radius:5px;background:#8b5cf6;cursor:nwse-resize;touch-action:none;';
    panel.appendChild(resize);
    const dragbar=document.createElement('div');
    dragbar.title='Drag to move video';
    dragbar.textContent='⋮⋮  Move video';
    dragbar.style.cssText='position:absolute;left:8px;top:8px;z-index:2;padding:3px 7px;border-radius:6px;background:rgba(0,0,0,.72);color:#fff;font:12px sans-serif;cursor:move;user-select:none;touch-action:none;';
    panel.appendChild(dragbar);
    wrap.appendChild(panel);

    let action=null;
    const begin=(kind,e)=>{
      e.preventDefault(); e.stopPropagation();
      action={kind,startX:e.clientX,startY:e.clientY,x:active.x,y:active.y,w:active.w,h:active.h};
      (kind==='move'?dragbar:resize).setPointerCapture?.(e.pointerId);
    };
    const move=e=>{
      if(!action)return;
      const dx=e.clientX-action.startX, dy=e.clientY-action.startY;
      if(action.kind==='move'){
        active.x=Math.max(0,action.x+dx); active.y=Math.max(0,action.y+dy);
      }else{
        const ratio=Math.max(.2,action.h/Math.max(1,action.w));
        active.w=Math.max(160,action.w+dx);
        active.h=Math.max(90,action.h+dy);
        if(e.shiftKey) active.h=Math.max(90,active.w*ratio);
      }
      redrawBoard();
    };
    const end=()=>{if(action){action=null;saveState();redrawBoard();}};
    dragbar.addEventListener('pointerdown',e=>begin('move',e));
    resize.addEventListener('pointerdown',e=>begin('resize',e));
    window.addEventListener('pointermove',move);
    window.addEventListener('pointerup',end,{once:false});

    window.updateOpenXVideoOverlay=function(){
      const current=shapes.find(s=>s.tool==='video');
      if(!current || !current.videoObj){wrap.style.display='none';return;}
      wrap.style.display='block';
      wrap.style.left=Math.round(current.x)+'px';
      wrap.style.top=Math.round(current.y)+'px';
      panel.style.width=Math.round(Math.max(160,current.w))+'px';
      panel.style.height=Math.round(Math.max(110,current.h+42))+'px';
      v.style.width='100%';
      v.style.height=Math.round(Math.max(70,current.h))+'px';
    };
    window.updateOpenXVideoOverlay();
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
      const selectedMode = mode;
      closeFly();

      if (selectedMode === 'import') {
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

