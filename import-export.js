/* =========================================================
   OpenX Smartboard — import-export.js
   Full import pipeline (Image/PDF/PPT/Video/Notebook), export
   pipeline (Image/PDF/PPT), theme modal, and the clean
   Import/Export flyout UI.

   Depends on: state.js, utils.js, canvas-engine.js
   ========================================================= */
import { S } from './state.js';
import { downloadFile, syncCurrentPage, loadPage } from './utils.js';

/* =========================================================
   1. Shared helpers
   ========================================================= */
const byId = id => document.getElementById(id);
const closeMainMenu = () => byId('mainMenuDropdown')?.classList.add('hidden');

function showBusy(on, text = 'Processing... Please wait.') {
  const loader = byId('export-loader');
  if (!loader) return;
  loader.style.display = on ? 'flex' : 'none';
  const node = loader.childNodes[3];
  if (node && node.nodeType === Node.TEXT_NODE) node.textContent = `\n    ${text}\n    `;
}

function pageHasContent(page) {
  return !!(page && Array.isArray(page.shapes) && page.shapes.length);
}

/* Imports must never destroy existing pages. Only the untouched initial blank
   page is reused; otherwise imported pages are inserted immediately after
   the currently selected page. */
function insertImportedPages(importedPages) {
  if (!Array.isArray(importedPages) || !importedPages.length) return;
  const initialBlank = S.pagesData.length === 1 && !pageHasContent(S.pagesData[0]);
  if (initialBlank) {
    S.pagesData.splice(0, 1, ...importedPages);
    S.currentPageIndex = 0;
  } else {
    const insertAt = Math.min(S.currentPageIndex + 1, S.pagesData.length);
    S.pagesData.splice(insertAt, 0, ...importedPages);
    S.currentPageIndex = insertAt;
  }
  loadPage(S.currentPageIndex, { saveCurrent: false });
}

/* =========================================================
   2. PDF import
   ========================================================= */
async function importPdf(file) {
  if (!window.pdfjsLib) throw new Error('PDF import library could not be loaded.');
  showBusy(true, 'Importing PDF pages...');
  try {
    const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const maxPages = Math.min(pdf.numPages, 50);
    const importedPages = [];

    for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
      const page = await pdf.getPage(pageNo);
      const viewport = page.getViewport({ scale: 1.5 });
      const c = document.createElement('canvas');
      c.width = Math.ceil(viewport.width);
      c.height = Math.ceil(viewport.height);
      await page.render({ canvasContext: c.getContext('2d'), viewport }).promise;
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
        shapes: [{
          tool: 'image', imgObj: null, imgSrc: src,
          x: Math.max(20, window.innerWidth / 2 - w / 2),
          y: Math.max(20, window.innerHeight / 2 - h / 2),
          w, h
        }],
        undoStack: [], redoStack: []
      });
    }
    insertImportedPages(importedPages);
    if (pdf.numPages > maxPages) alert(`Imported first ${maxPages} of ${pdf.numPages} pages.`);
  } finally {
    showBusy(false);
  }
}

/* =========================================================
   3. PPT / PPTX import
   ========================================================= */
function xmlDecode(value) {
  const el = document.createElement('textarea');
  el.innerHTML = value || '';
  return el.value;
}

function makeVisiblePptSlideImage(slideNumber, text) {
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

async function importPptx(file) {
  if (!window.JSZip) throw new Error('PPTX import library could not be loaded.');
  showBusy(true, 'Importing PowerPoint slides...');
  try {
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
    const slideNames = Object.keys(zip.files)
      .filter(n => /^ppt\/slides\/slide\d+\.xml$/i.test(n))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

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
  } finally {
    showBusy(false);
  }
}

/* =========================================================
   4. Video import
   ========================================================= */
async function importVideo(file) {
  showBusy(true, 'Importing video...');
  try {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = url;

    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = () => reject(new Error('Unable to read this video.'));
    });

    const w = Math.min(760, video.videoWidth || 640);
    const h = Math.min(520, Math.round(w * (video.videoHeight || 360) / (video.videoWidth || 640)));
    S.shapes.push({
      tool: 'video',
      videoObj: video,
      videoSrc: url,
      x: Math.max(20, window.innerWidth / 2 - w / 2),
      y: Math.max(20, window.innerHeight / 2 - h / 2),
      w, h
    });
    window.saveState?.();
    window.redrawBoard?.();
    if (typeof window.mountOpenXVideoOverlay === 'function') window.mountOpenXVideoOverlay();
  } finally {
    showBusy(false);
  }
}

/* =========================================================
   5. Export: PNG
   ========================================================= */
function renderPageToDataUrl(pageIndex, mime = 'image/png', quality = 0.92) {
  const temp = document.createElement('canvas');
  temp.width = Math.max(1, Math.round(window.innerWidth * 1.25));
  temp.height = Math.max(1, Math.round(window.innerHeight * 1.25));
  const scale = temp.width / Math.max(1, window.innerWidth);
  window.renderShapesToCanvas?.(temp.getContext('2d'), S.pagesData[pageIndex].shapes, scale, temp.width, temp.height);
  return temp.toDataURL(mime, quality);
}

function exportImages() {
  window.openPagePicker?.(indices => {
    indices.forEach((idx, n) => {
      const a = document.createElement('a');
      a.download = `openx-page-${idx + 1}.png`;
      a.href = renderPageToDataUrl(idx, 'image/png');
      setTimeout(() => a.click(), n * 150);
    });
  });
}

/* =========================================================
   6. Export: PPTX
   ========================================================= */
function exportPpt() {
  if (!window.PptxGenJS) { alert('PowerPoint export library is unavailable.'); return; }
  window.openPagePicker?.(async indices => {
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
    } finally {
      showBusy(false);
    }
  });
}

/* =========================================================
   7. Direct file input bindings for imports
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  byId('pdfImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try { await importPdf(file); }
    catch (err) { console.error(err); alert(`PDF import failed: ${err.message}`); }
  });

  byId('pptImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (/\.ppt$/i.test(file.name)) {
      alert('Legacy .ppt files are not supported by browsers. Please save the file as .pptx and import it again.');
      return;
    }
    try { await importPptx(file); }
    catch (err) { console.error(err); alert(`PPTX import failed: ${err.message}`); }
  });

  byId('videoImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try { await importVideo(file); }
    catch (err) { console.error(err); alert(`Video import failed: ${err.message}`); }
  });
});

/* =========================================================
   8. Save / Open .oxsb project
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  byId('btnSaveCurrent')?.addEventListener('click', () => {
    let fileName = prompt("Enter a file name for this page:", `smartboard-page-${S.currentPageIndex + 1}`);
    if (!fileName) return;
    if (!fileName.endsWith('.oxsb')) fileName += '.oxsb';

    syncCurrentPage();
    const singlePageData = {
      version: "1.1",
      pages: [{
        shapes: S.pagesData[S.currentPageIndex].shapes.map(s => {
          if (s.tool === 'image') return { ...s, imgObj: null };
          if (s.tool === 'video') return { ...s, videoObj: null };
          return s;
        })
      }]
    };
    downloadFile(fileName, JSON.stringify(singlePageData));
  });

  byId('btnSaveAll')?.addEventListener('click', () => {
    window.openPagePicker?.(exportIndices => {
      let fileName = prompt("Enter a file name for this project:", "smartboard-document");
      if (!fileName) return;
      if (!fileName.endsWith('.oxsb')) fileName += '.oxsb';

      const exportPages = exportIndices.map(idx => ({
        shapes: S.pagesData[idx].shapes.map(s => {
          if (s.tool === 'image') return { ...s, imgObj: null };
          if (s.tool === 'video') return { ...s, videoObj: null };
          return s;
        })
      }));
      downloadFile(fileName, JSON.stringify({ version: "1.1", pages: exportPages }));
    });
  });

  const btnOpenDoc = byId('btnOpenDoc');
  const projectInput = byId('projectInput');
  if (btnOpenDoc && projectInput) {
    btnOpenDoc.addEventListener('click', () => projectInput.click());
    projectInput.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = event => {
        try {
          const data = JSON.parse(event.target.result);
          if (data.pages && Array.isArray(data.pages)) {
            S.pagesData = data.pages.map(p => ({
              shapes: p.shapes.map(s => {
                if (s.tool === 'image' && s.imgSrc) {
                  const img = new Image();
                  img.onload = () => window.redrawBoard?.();
                  img.src = s.imgSrc;
                  return { ...s, imgObj: img };
                }
                return s;
              }),
              undoStack: [], redoStack: []
            }));
            loadPage(0);
          }
        } catch (err) {
          alert("Invalid board document file.");
        }
      };
      reader.readAsText(file);
    });
  }
});

/* =========================================================
   9. Export to PDF (uses page picker)
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  byId('btnExportPDF')?.addEventListener('click', async () => {
    window.openPagePicker?.((exportIndices) => {
      let fileName = prompt("Enter a file name for your PDF:", "smartboard-document");
      if (!fileName) return;
      if (!fileName.endsWith('.pdf')) fileName += '.pdf';

      if (!window.jspdf) { alert("PDF library is missing. Check your internet connection."); return; }

      const loader = byId('export-loader');
      if (loader) loader.style.display = 'flex';

      setTimeout(() => {
        try {
          const { jsPDF } = window.jspdf;
          const MAX_EXPORT_WIDTH = 2560;
          const cssW = window.innerWidth;
          const cssH = window.innerHeight;
          const dpr = window.devicePixelRatio || 1;
          let exportScale = dpr;
          if ((cssW * dpr) > MAX_EXPORT_WIDTH) exportScale = MAX_EXPORT_WIDTH / cssW;
          const exportWidth = cssW * exportScale;
          const exportHeight = cssH * exportScale;

          const pdf = new jsPDF('landscape', 'px', [exportWidth, exportHeight]);
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = exportWidth;
          tempCanvas.height = exportHeight;
          const tCtx = tempCanvas.getContext('2d');

          exportIndices.forEach((pageIdx, step) => {
            window.renderShapesToCanvas?.(tCtx, S.pagesData[pageIdx].shapes, exportScale, exportWidth, exportHeight);
            const imgData = tempCanvas.toDataURL('image/jpeg', 0.7);
            if (step > 0) pdf.addPage([exportWidth, exportHeight], 'landscape');
            pdf.addImage(imgData, 'JPEG', 0, 0, exportWidth, exportHeight);
          });
          pdf.save(fileName);
        } catch (error) {
          console.error("PDF Export failed:", error);
          alert("An error occurred. The board might be too large for the device memory.");
        } finally {
          if (loader) loader.style.display = 'none';
        }
      }, 50);
    });
  });
});

/* =========================================================
   10. Clean Import / Export flyout + Theme modal (rebuilt UI)
   ========================================================= */
(() => {
  function ready() {
    ['openxMenuFlyout','openxThemeModal','openxCleanFlyout','openxCleanThemeModal'].forEach(id => {
      const el = byId(id); if (el) el.remove();
    });

    const fly = document.createElement('div');
    fly.id = 'openxCleanFlyout';
    fly.className = 'openx-clean-flyout hidden';
    fly.innerHTML = '<div class="openx-clean-head"><span id="openxCleanFlyTitle"></span><button type="button" id="openxCleanFlyClose">×</button></div><div id="openxCleanFlyOptions" class="openx-clean-options"></div>';
    document.body.appendChild(fly);

    const modal = document.createElement('div');
    modal.id = 'openxCleanThemeModal';
    modal.className = 'openx-clean-modal hidden';
    modal.innerHTML = `<div class="openx-clean-theme-card" role="dialog" aria-modal="true">
      <div class="openx-clean-theme-head"><b>🎨 Theme</b><button type="button" id="openxCleanThemeClose">×</button></div>
      <div class="openx-clean-theme-body">
        <div class="openx-clean-label">Layout</div>
        <div class="openx-clean-grid" id="openxCleanLayouts">
          <button type="button" data-layout="plain">Plain</button>
          <button type="button" data-layout="grid">Grid</button>
          <button type="button" data-layout="lines">Lines</button>
        </div>
        <div class="openx-clean-label">Background</div>
        <div class="openx-clean-grid" id="openxCleanColors">
          <button type="button" data-bg="#ffffff" style="background:#fff;color:#111">White</button>
          <button type="button" data-bg="#f8fafc" style="background:#f8fafc;color:#111">Light</button>
          <button type="button" data-bg="#121212">Dark</button>
          <button type="button" data-bg="#0f172a">Navy</button>
        </div>
        <div class="openx-clean-custom"><span>Custom color</span><input id="openxCleanCustomColor" type="color" value="#ffffff"></div>
      </div>
      <div class="openx-clean-theme-foot">
        <button type="button" id="openxCleanThemeCancel">Cancel</button>
        <button type="button" id="openxCleanThemeApply">Apply</button>
      </div>
    </div>`;
    document.body.appendChild(modal);

    const title = byId('openxCleanFlyTitle');
    const opts = byId('openxCleanFlyOptions');
    let mode = null;
    let pendingLayout = null;
    let pendingBg = null;

    const importItems = [
      ['🖼 Image', 'image'],
      ['📄 PDF', 'pdf'],
      ['📊 PPT', 'ppt'],
      ['🎬 Video', 'video'],
      ['📓 Notebook', 'notebook']
    ];
    const exportItems = [
      ['🖼 Image', 'image'],
      ['📄 PDF', 'pdf'],
      ['📊 PPT', 'ppt'],
      ['📝 Editable PDF', 'editable-pdf']
    ];

    function closeFly() { fly.classList.add('hidden'); mode = null; }
    function openFly(kind, anchor) {
      mode = kind;
      title.textContent = kind === 'import' ? '📥 Import' : '📤 Export';
      const list = kind === 'import' ? importItems : exportItems;
      opts.innerHTML = '';
      list.forEach(([label, type]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.dataset.type = type;
        opts.appendChild(b);
      });
      const r = anchor.getBoundingClientRect();
      fly.style.left = Math.min(window.innerWidth - 260, Math.max(8, r.right + 8)) + 'px';
      fly.style.top = Math.min(window.innerHeight - 300, Math.max(8, r.top)) + 'px';
      fly.classList.remove('hidden');
    }

    function closeTheme() { modal.classList.add('hidden'); }
    function openTheme() {
      pendingLayout = localStorage.getItem('smartboard_bgPattern') || 'plain';
      pendingBg = localStorage.getItem('smartboard_bgColor') || '#ffffff';
      byId('openxCleanCustomColor').value = /^#[0-9a-f]{6}$/i.test(pendingBg) ? pendingBg : '#ffffff';
      refreshTheme();
      modal.classList.remove('hidden');
    }
    function refreshTheme() {
      document.querySelectorAll('#openxCleanLayouts button').forEach(b => b.classList.toggle('selected', b.dataset.layout === pendingLayout));
      document.querySelectorAll('#openxCleanColors button').forEach(b => b.classList.toggle('selected', b.dataset.bg.toLowerCase() === String(pendingBg).toLowerCase()));
    }

    /* Clone the three main menu buttons to strip old listeners. */
    ['openxImportMenuBtn','openxExportMenuBtn','openxThemeMenuBtn'].forEach(id => {
      const old = byId(id); if (!old) return;
      const clean = old.cloneNode(true);
      old.replaceWith(clean);
      clean.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        if (id === 'openxImportMenuBtn') openFly('import', clean);
        else if (id === 'openxExportMenuBtn') openFly('export', clean);
        else openTheme();
      });
    });

    opts.addEventListener('click', e => {
      const b = e.target.closest('button[data-type]');
      if (!b) return;
      const type = b.dataset.type;
      const selectedMode = mode;
      closeFly();

      if (selectedMode === 'import') {
        const map = {
          image: 'imageInput',
          pdf: 'pdfImportInput',
          ppt: 'pptImportInput',
          video: 'videoImportInput',
          notebook: 'projectInput'
        };
        const inputId = map[type];
        if (inputId && document.getElementById(inputId)) document.getElementById(inputId).click();
      } else {
        if (type === 'pdf' || type === 'editable-pdf') byId('btnExportPDF')?.click();
        else if (type === 'image') exportImages();
        else if (type === 'ppt') exportPpt();
      }
    });

    byId('openxCleanFlyClose').onclick = closeFly;
    byId('openxCleanThemeClose').onclick = closeTheme;
    byId('openxCleanThemeCancel').onclick = closeTheme;
    modal.addEventListener('click', e => { if (e.target === modal) closeTheme(); });
    byId('openxCleanLayouts').addEventListener('click', e => {
      const b = e.target.closest('button[data-layout]');
      if (b) { pendingLayout = b.dataset.layout; refreshTheme(); }
    });
    byId('openxCleanColors').addEventListener('click', e => {
      const b = e.target.closest('button[data-bg]');
      if (b) { pendingBg = b.dataset.bg; refreshTheme(); }
    });
    byId('openxCleanCustomColor').addEventListener('input', e => {
      pendingBg = e.target.value; refreshTheme();
    });
    byId('openxCleanThemeApply').onclick = () => {
      try {
        localStorage.setItem('smartboard_bgPattern', pendingLayout || 'plain');
        localStorage.setItem('smartboard_bgColor', pendingBg || '#ffffff');
        S.currentBgPattern = pendingLayout || 'plain';
        S.currentBgColor = pendingBg || '#ffffff';
        window.updateTheme?.(pendingBg || '#ffffff');
        window.redrawBoard?.();
      } catch (err) { console.error('Theme apply error', err); }
      closeTheme();
    };

    document.addEventListener('click', e => {
      if (!fly.contains(e.target) && !e.target.closest('#openxImportMenuBtn,#openxExportMenuBtn')) closeFly();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
})();

/* =========================================================
   11. Additional theme persistence for main menu buttons
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-layout]').forEach(btn => {
    btn.addEventListener('click', e => {
      const layout = btn.dataset.layout;
      if (!['plain','grid','lines'].includes(layout)) return;
      e.stopPropagation();
      S.currentBgPattern = layout;
      localStorage.setItem('smartboard_bgPattern', layout);
      window.redrawBoard?.();
    }, true);
  });
  document.querySelectorAll('[data-bg]').forEach(btn => {
    btn.addEventListener('click', e => {
      const bg = btn.dataset.bg;
      if (!bg) return;
      e.stopPropagation();
      S.currentBgColor = bg;
      localStorage.setItem('smartboard_bgColor', bg);
      window.updateTheme?.(bg);
      window.redrawBoard?.();
    }, true);
  });
});

/* Expose for global use */
window.exportImages = exportImages;
window.exportPpt = exportPpt;
window.renderPageToDataUrl = renderPageToDataUrl;