// OpenX Smartboard split-module loader
// Loads the split source files in their original order, combines them,
// and executes the result as one ES module so shared variables/imports remain intact.
const OPENX_PARTS = [
  'app-core-auth-profile.js',
  'app-canvas-engine.js',
  'app-drawing-selection.js',
  'app-simulations.js',
  'app-geometry-tools.js',
  'app-floating-utilities.js',
  'app-instant-hub.js'
];

(async () => {
  try {
    const source = (await Promise.all(
      OPENX_PARTS.map(async (part) => {
        const response = await fetch(part, { cache: "force-cache" });
        if (!response.ok) throw new Error(`Failed to load ${part}: ${response.status} ${response.statusText}`);
        return await response.text();
      })
    )).join("\n\n");

    const blob = new Blob([source], { type: "text/javascript" });
    const moduleUrl = URL.createObjectURL(blob);
    try {
      await import(moduleUrl);
    } finally {
      URL.revokeObjectURL(moduleUrl);
    }
  } catch (error) {
    console.error("OpenX Smartboard failed to load split app:", error);
    const message = document.createElement("div");
    message.style.cssText = "position:fixed;inset:0;z-index:99999999;display:flex;align-items:center;justify-content:center;padding:24px;background:#0f172a;color:#fff;font:600 16px/1.5 Arial,sans-serif;text-align:center;";
    message.textContent = "OpenX Smartboard could not load the application. Check the browser console for details.";
    document.body.appendChild(message);
  }
})();
