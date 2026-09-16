// OpenX Smartboard modular loader
(function () {
  const current = document.currentScript;
  const base = new URL('.', current && current.src ? current.src : location.href).href;
  const files = [
    'app-ocr-profile.js',
    'app-smartboard.js',
    'app-simulations.js',
    'app-geometry.js',
    'app-export-import.js',
    'app-ui-utilities.js',
    'app-instant.js'
  ];

  function loadClassic(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = new URL(src, base).href;
      s.async = false;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Failed to load OpenX module: ' + src));
      document.head.appendChild(s);
    });
  }

  async function start() {
    try {
      for (const file of files) await loadClassic(file);
      window.dispatchEvent(new CustomEvent('openx:ready'));
      console.log('OpenX Smartboard modules loaded successfully.');
    } catch (error) {
      console.error('OpenX Smartboard startup failed:', error);
    }
  }

  start();
})();
