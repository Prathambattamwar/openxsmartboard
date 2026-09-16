// OpenX Smartboard — ordered script loader
// This remains an ES module because the original index.html loaded app.js as type="module".
// The actual application files are classic scripts so they share the same global scope
// exactly like the original monolithic app.js.

(() => {
  const files = [
    './auth.js',
    './board-core.js',
    './features.js'
  ];

  function loadClassicScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(script);
    });
  }

  (async () => {
    try {
      for (const src of files) {
        await loadClassicScript(src);
      }
      window.dispatchEvent(new CustomEvent('openx-app-ready'));
    } catch (error) {
      console.error('OpenX Smartboard failed to load:', error);
    }
  })();
})();
