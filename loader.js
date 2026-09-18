// OpenX Smartboard split loader (no-auth)
// Files are fetched in order and executed as ONE classic script to preserve
// the original app.js global lexical scope and cross-feature dependencies.
(() => {
  const files = [
    './00-ocr.js', './01-profile.js', './02-canvas-core.js',
    './03-canvas-tools.js', './04-simulations.js', './05-geometry.js',
    './06-menus.js', './07-utilities.js', './08-mindmap-chat.js',
    './09-instant-hub.js', './10-final-actions.js'
  ];
  (async () => {
    try {
      const source = (await Promise.all(files.map(async f => {
        const r = await fetch(f, { cache: 'no-store' });
        if (!r.ok) throw new Error(`Failed to load ${f}: HTTP ${r.status}`);
        return await r.text();
      }))).join('\n');
      const script = document.createElement('script');
      script.textContent = source;
      document.head.appendChild(script);
    } catch (err) {
      console.error('OpenX Smartboard failed to start:', err);
      document.documentElement.dataset.openxBootError = '1';
      alert('OpenX Smartboard could not start. Please run it from a local web server, not file://, and reload.');
    }
  })();
})();
