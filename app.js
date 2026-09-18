// OpenX Smartboard application bootstrap (NO AUTH)
// Loads feature modules in the original execution order.
// Uses a dynamic loader with async=false so classic scripts execute in
// insertion order. document.write is not safe from a module script and
// would clear the document.

(function loadOpenXModules() {
  const modules = [
    './01-ocr.js',
    './02-profile.js',
    './03-canvas.js',
    './04-simulations.js',
    './05-geometry.js',
    './06-stylus.js',
    './07-menus.js',
    './08-floating-utilities.js',
    './09-ai.js',
    './10-import-export.js',
    './11-instant.js',
    './12-ui-highlight.js'
  ];

  let i = 0;
  function loadNext() {
    if (i >= modules.length) return;
    const s = document.createElement('script');
    s.src = modules[i++];
    s.async = false;                 // classic scripts execute in insertion order
    s.onload = loadNext;
    s.onerror = () => console.error('OpenX: failed to load', s.src);
    document.head.appendChild(s);
  }
  loadNext();
})();