// OpenX Smartboard — modular bootstrap
const classicCache = new Map();

function loadClassicScript(src) {
  if (classicCache.has(src)) return classicCache.get(src);
  const promise = new Promise((resolve, reject) => {
    const existing = [...document.scripts].find(s => s.dataset.openxModule === src);
    if (existing) { resolve(); return; }
    const script = document.createElement('script');
    script.src = src;
    script.dataset.openxModule = src;
    script.async = false;
    script.onload = () => resolve();
    script.onerror = () => {
      classicCache.delete(src);
      reject(new Error(`Failed to load OpenX module: ${src}`));
    };
    document.head.appendChild(script);
  });
  classicCache.set(src, promise);
  return promise;
}

async function loadOne(src) { return loadClassicScript(src); }
async function loadMany(sources) { for (const src of sources) await loadOne(src); }

window.OpenXLoader = { loadOne, loadMany };

async function ensureScript(url, globalName) {
  if (globalName && window[globalName]) return;
  await loadOne(url);
}

const BASE = [
  './auth-auth-license.js',
  './auth-license-ui.js',
  './auth-profile.js',
  './board-canvas-state.js',
  './board-rough-page.js',
  './board-board-ui.js',
  './board-selection-eraser.js',
  './board-drawing-engine.js',
  './tools-text-ocr.js',
  './ui-toolbar-tools.js',
  './productivity-utilities.js',
  './io-io.js',
  './ui-instant.js',
  './ui-final-actions.js'
];

const OPTIONAL = {
  simulations: './education-simulations.js',
  geometry: './geometry.js',
  mindmap: './productivity-mindmap.js',
  ai: './ai-chat.js'
};

async function bootstrap() {
  // Firebase is the only external runtime dependency required before login.
  await import('./core-firebase-client.js');
  await loadMany(BASE);

  // PDF export exists in the existing board engine; load jsPDF only on first use.
  document.addEventListener('click', async (e) => {
    const button = e.target.closest('#btnExportPDF');
    if (!button || button.dataset.openxPdfReady === '1') return;
    if (!window.jspdf) {
      e.preventDefault();
      e.stopImmediatePropagation();
      button.dataset.openxPdfReady = '1';
      try {
        await loadOne('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
        button.click();
      } catch (error) {
        button.dataset.openxPdfReady = '0';
        console.error(error);
        alert('PDF library could not be loaded. Check your internet connection.');
      }
    }
  }, true);

  // Simulation bundle + its data are loaded only when opened.
  document.getElementById('btnOpenSimulations')?.addEventListener('click', async (e) => {
    if (classicCache.has(OPTIONAL.simulations)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    try {
      await loadOne(OPTIONAL.simulations);
      window.openSimModal?.(e);
    } catch (error) {
      console.error(error);
      alert('Simulations module could not be loaded.');
    }
  }, true);

  // Geometry instruments are also deferred until requested.
  document.getElementById('btnGeometryTools')?.addEventListener('click', async (e) => {
    if (classicCache.has(OPTIONAL.geometry)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    try {
      await loadOne(OPTIONAL.geometry);
      window.openxToggleGeometryMenu?.();
    } catch (error) {
      console.error(error);
      alert('Geometry tools could not be loaded.');
    }
  }, true);

  // Mind Map is loaded only on first request.
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-openx-modal="mindmap"]');
    if (!btn || classicCache.has(OPTIONAL.mindmap)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    try {
      await loadOne(OPTIONAL.mindmap);
      window.openMindMap?.();
    } catch (error) {
      console.error(error);
      alert('Mind Map module could not be loaded.');
    }
  }, true);

  // AI code is deferred to browser idle time so the initial interaction path stays light.
  const scheduleAI = () => loadOne(OPTIONAL.ai).catch(error => console.warn('Deferred AI module failed:', error));
  if ('requestIdleCallback' in window) requestIdleCallback(scheduleAI, { timeout: 5000 });
  else setTimeout(scheduleAI, 3500);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => bootstrap().catch(console.error), { once: true });
} else {
  bootstrap().catch(console.error);
}
