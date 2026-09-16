// OpenX Smartboard application loader.
// The feature files are intentionally loaded in the same order as the original monolithic app.js.
// They remain classic scripts so the existing top-level shared state/handlers continue to work unchanged.

import "./firebase-bootstrap.js";

const OPENX_SCRIPTS = [
  "./01-auth-license.js",
  "./02-board-pages.js",
  "./03-drawing-tools.js",
  "./04-simulations.js",
  "./05-geometry.js",
  "./06-more-utilities.js",
  "./07-final-integrations.js",
  "./08-instant-hub.js"
];

function loadClassicScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL(src, import.meta.url).href;
    script.async = false;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`OpenX failed to load ${src}`));
    document.head.appendChild(script);
  });
}

for (const src of OPENX_SCRIPTS) {
  await loadClassicScript(src);
}

window.OpenXAppReady = true;
document.dispatchEvent(new CustomEvent("openx:ready"));
