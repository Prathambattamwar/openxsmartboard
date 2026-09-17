// OpenX Smartboard — modular application loader
// Authentication / Firebase license gate removed.
// Modules are loaded sequentially to preserve the original app.js dependency order.

(() => {
  const MODULES = [
    './01-ocr.js',
    './02-profile.js',
    './03-canvas-engine.js',
    './04-tools-and-shapes.js',
    './05-simulations-and-geometry.js',
    './06-menus-and-utilities.js',
    './07-ai-and-import-export.js',
    './08-instant-and-final-ui.js'
  ];

  function loadSequentially(index = 0) {
    if (index >= MODULES.length) {
      window.dispatchEvent(new CustomEvent('openx:app-ready'));
      return;
    }

    const script = document.createElement('script');
    script.src = MODULES[index];
    script.async = false;
    script.dataset.openxModule = String(index + 1);

    script.onload = () => loadSequentially(index + 1);
    script.onerror = (error) => {
      console.error(`[OpenX] Failed to load module ${MODULES[index]}`, error);
      const banner = document.createElement('div');
      banner.textContent = `OpenX failed to load: ${MODULES[index]}`;
      banner.style.cssText = [
        'position:fixed','top:12px','left:50%','transform:translateX(-50%)',
        'z-index:2147483647','padding:10px 14px','border-radius:10px',
        'background:#7f1d1d','color:#fff','font:600 13px/1.4 system-ui'
      ].join(';');
      document.body.appendChild(banner);
    };

    document.body.appendChild(script);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => loadSequentially(), { once: true });
  } else {
    loadSequentially();
  }
})();
