// Loads feature modules in the original execution order.
// Uses a dynamic loader with async=false so classic scripts execute in
// insertion order. document.write is not safe from a module script and
// would clear the document.

(function loadOpenXModules() {
  const modules = [
   '01-text-pen.js',
   '02-profile.js',
   '03-canvas-engine.js',
   '04-import-export-ui.js',
   '05-tools-eraser.js',
   '06-render-export.js',
   '07-selection-erase-engine.js',
   '08-simulations.js',
   '09-geometry-instruments.js',
   '10-stylus-more-menu.js',
   '11-ui-integrations.js',
   '12-periodic-interface.js',
   '13-instant-hub.js'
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