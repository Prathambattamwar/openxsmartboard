// OpenX Smartboard — split app loader
// IMPORTANT:
// The split files below are NOT independent modules. They are source-order
// fragments of the original app.js. This loader joins them into ONE module
// before executing, so the original shared let/const/function scope is kept.

(() => {
  'use strict';

  const PARTS = [
    './00-profile.js',
    './01-canvas-selection.js',
    './02-tools-import-export.js',
    './03-simulations.js',
    './04-geometry.js',
    './05-menus-ai.js',
    './06-instant-final.js'
  ];

  let started = false;

  function showLoaderError(error) {
    console.error('OpenX Smartboard loader failed:', error);

    const message = error instanceof Error ? error.message : String(error);
    const box = document.createElement('div');
    box.style.cssText = [
      'position:fixed',
      'inset:20px',
      'z-index:2147483647',
      'padding:20px',
      'background:#111827',
      'color:#fff',
      'border:1px solid #ef4444',
      'border-radius:14px',
      'font:14px/1.5 Arial,sans-serif',
      'box-shadow:0 20px 60px rgba(0,0,0,.5)',
      'overflow:auto'
    ].join(';');
    box.innerHTML = `
      <strong style="font-size:18px">OpenX Smartboard failed to load</strong>
      <div style="margin-top:10px;white-space:pre-wrap">${message.replace(/[&<>\"]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[ch]))}</div>
      <div style="margin-top:12px;color:#9ca3af">Check that you are running the folder through a local web server (http:// or https://), not directly with file://.</div>
    `;
    document.body.appendChild(box);
  }

  async function loadApp() {
    if (started) return;
    started = true;

    const base = new URL('./', document.currentScript?.src || location.href);

    try {
      const sourceParts = [];

      for (const part of PARTS) {
        const url = new URL(part, base.href);
        const response = await fetch(url.href, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`Failed to load ${part}: HTTP ${response.status}`);
        }
        sourceParts.push(await response.text());
      }

      // One combined module = the same lexical environment as the original app.js.
      // Preserve the original app.js byte-for-byte at every split boundary.
      // Only the 01 -> 02 boundary needs one additional newline because that
      // newline belongs to the original file between those two fragments.
      const separators = ['', '\n', '', '', '', ''];
      let source = sourceParts[0];
      for (let i = 1; i < sourceParts.length; i++) {
        source += separators[i - 1] + sourceParts[i];
      }
      const blob = new Blob([source], { type: 'text/javascript' });
      const blobUrl = URL.createObjectURL(blob);

      try {
        await import(blobUrl);
      } finally {
        URL.revokeObjectURL(blobUrl);
      }
    } catch (error) {
      showLoaderError(error);
    }
  }

  // The original app.js was a module, so it executed after HTML parsing.
  // Wait for DOMContentLoaded before assembling/executing the split source.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadApp, { once: true });
  } else {
    loadApp();
  }
})();
