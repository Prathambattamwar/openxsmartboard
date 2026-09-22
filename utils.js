/* =========================================================
   OpenX Smartboard — utils.js
   Small shared helpers used across every other module.
   Depends on: state.js
   ========================================================= */
import { S } from './state.js';

/* ---------------- Voice ---------------- */
export function speak(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'en-IN';
    speech.rate = 0.9;
    window.speechSynthesis.speak(speech);
  }
}

/* ---------------- File download ---------------- */
export function downloadFile(filename, content) {
  const blob = new Blob([content], { type: 'application/octet-stream' });
  const link = document.createElement('a');
  link.download = filename;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/* ---------------- Page sync / load / UI ---------------- */
export function syncCurrentPage() {
  if (!S.pagesData[S.currentPageIndex]) {
    S.pagesData[S.currentPageIndex] = { shapes: [], undoStack: [], redoStack: [] };
  }
  S.pagesData[S.currentPageIndex].shapes = JSON.parse(JSON.stringify(S.shapes.map(s => {
    if (s.tool === 'image') return { ...s, imgObj: null };
    if (s.tool === 'video') return { ...s, videoObj: null };
    return s;
  })));
  S.pagesData[S.currentPageIndex].undoStack = [...S.undoStack];
  S.pagesData[S.currentPageIndex].redoStack = [...S.redoStack];
}

export function loadPage(index, options = {}) {
  if (options.saveCurrent !== false && S.pagesData[S.currentPageIndex]) {
    syncCurrentPage();
  }

  S.currentPageIndex = Math.max(0, Math.min(index, S.pagesData.length - 1));
  const page = S.pagesData[S.currentPageIndex] || { shapes: [], undoStack: [], redoStack: [] };
  S.shapes = JSON.parse(JSON.stringify(page.shapes || []));

  S.shapes.forEach(s => {
    if (s.tool === 'image' && s.imgSrc) {
      const img = new Image();
      img.onload = () => window.redrawBoard?.();
      img.onerror = () => console.warn('Unable to restore imported image.');
      img.src = s.imgSrc;
      s.imgObj = img;
    }
    if (s.tool === 'video' && s.videoSrc) {
      const v = document.createElement('video');
      v.src = s.videoSrc;
      v.controls = true;
      v.playsInline = true;
      v.preload = 'metadata';
      s.videoObj = v;
      v.addEventListener('loadedmetadata', () => {
        if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();
      }, { once: true });
    }
  });

  S.undoStack = [...(page.undoStack || [])];
  S.redoStack = [...(page.redoStack || [])];

  window.redrawBoard?.();
  updatePaginationUI();
  if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();
}

export function updatePaginationUI() {
  const pageDisplay = document.getElementById('pageDisplay');
  if (pageDisplay) pageDisplay.textContent = `${S.currentPageIndex + 1}/${S.pagesData.length}`;

  const prevBtn = document.getElementById('btnPrevPage');
  const nextBtn = document.getElementById('btnNextPage');
  if (prevBtn) prevBtn.classList.toggle('disabled', S.currentPageIndex === 0);
  if (nextBtn) nextBtn.classList.toggle('disabled', S.currentPageIndex === S.pagesData.length - 1);
}

/* ---------------- Save/undo/redo state ---------------- */
export function saveState() {
  S.undoStack.push(JSON.parse(JSON.stringify(S.shapes.map(s => {
    if (s.tool === 'image') return { ...s, imgObj: null };
    if (s.tool === 'video') return { ...s, videoObj: null };
    return s;
  }))));

  S.undoStack[S.undoStack.length - 1].forEach((s, idx) => {
    if (s.tool === 'image' && S.shapes[idx]) s.imgObj = S.shapes[idx].imgObj;
    if (s.tool === 'video' && s.videoSrc) {
      const v = document.createElement('video');
      v.src = s.videoSrc; v.controls = true; v.playsInline = true; v.preload = 'metadata';
      s.videoObj = v;
    }
  });

  S.redoStack = [];
}

/* Expose helpers globally (index.html onclick / legacy callers) */
window.speak = speak;
window.syncCurrentPage = syncCurrentPage;
window.loadPage = loadPage;
window.updatePaginationUI = updatePaginationUI;
window.saveState = saveState;
window.downloadFile = downloadFile;