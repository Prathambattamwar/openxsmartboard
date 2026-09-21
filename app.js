// OpenX Smartboard — split app loader
// IMPORTANT: The numbered files are source fragments, not independent modules.
// They are loaded and rebuilt into ONE ES module to preserve the original
// app.js shared top-level scope and execution order.

const __openxParts = [
  '01-text-pen-ocr.js',
  '02-firebase-auth-license.js',
  '03-license-key-ui.js',
  '04-profile-card.js',
  '05-canvas-engine.js',
  '06-board-and-menu.js',
  '07-canvas-sizing-and-tool-actions.js',
  '08-selection-and-eraser.js',
  '09-chinese-pen-and-selection.js',
  '10-simulations.js',
  '11-geometry-tools.js',
  '12-stylus-panels-and-menus.js',
  '13-floating-utilities.js',
  '14-mindmap-and-ai-chat.js',
  '15-import-export-and-theme.js',
  '16-instant-hub.js',
  '17-global-actions.js'
];

async function __openxLoadAll() {
  const sources = [];

  for (const file of __openxParts) {
    const response = await fetch(new URL(file, import.meta.url), { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`OpenX failed to load ${file}: HTTP ${response.status}`);
    }
    sources.push(await response.text());
  }

  const source = [
    'import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";',
    'import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";',
    'import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";',
    ...sources
  ].join('\n');

  const blob = new Blob([
    source,
    '\n//# sourceURL=openx-app-split-runtime.js\n'
  ], { type: 'text/javascript' });

  const blobUrl = URL.createObjectURL(blob);
  try {
    await import(blobUrl);
    globalThis.__openxSplitAppReady = true;
    document.dispatchEvent(new CustomEvent('openx:split-app-ready'));
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

globalThis.__openxSplitAppReadyPromise = __openxLoadAll().catch(error => {
  console.error('[OpenX] Split app failed to start:', error);
  const message = document.createElement('div');
  message.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#111;color:#fff;font:16px/1.5 monospace;padding:24px;overflow:auto;white-space:pre-wrap;';
  message.textContent = 'OpenX Smartboard could not start.\n\n' + (error?.stack || error?.message || error);
  document.body.appendChild(message);
});
