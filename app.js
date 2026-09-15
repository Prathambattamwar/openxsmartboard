// OpenX Smartboard modular loader — authentication removed
// All application chunks execute in dependency order as classic scripts.

const chunks = [
  "./app-auth-ocr.js",
  "./app-license-profile.js",
  "./app-smartboard.js",
  "./app-canvas-export.js",
  "./app-simulations.js",
  "./app-geometry.js",
  "./app-ui-utilities.js",
  "./app-instant.js"
];

function loadClassicScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

(async () => {
  try {
    for (const chunk of chunks) await loadClassicScript(chunk);
    if (typeof window.openxInitCanvas === "function") window.openxInitCanvas();
    window.dispatchEvent(new CustomEvent("openx:app-ready"));
  } catch (error) {
    console.error("OpenX Smartboard failed to load:", error);
  }
})();
