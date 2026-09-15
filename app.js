// OpenX Smartboard split-code loader.
// The original app.js source is preserved verbatim across the section files.
// They are fetched in order and executed together as ONE ES module so the
// original shared lexical scope, Firebase auth flow, and initialization order
// remain unchanged.

const OPENX_CODE_PARTS = [
  "./01-authentication-license-ocr.js",
  "./02-canvas-smartboard-engine.js",
  "./03-premium-simulations.js",
  "./04-geometry-instruments.js",
  "./05-more-menu-utilities.js",
  "./06-ui-overrides.js",
  "./07-instant-hub.js"
];

async function loadOpenXApp() {
  try {
    const responses = await Promise.all(
      OPENX_CODE_PARTS.map((path) => fetch(path, { cache: "no-store" }))
    );

    for (const response of responses) {
      if (!response.ok) {
        throw new Error(`Failed to load ${response.url}: ${response.status} ${response.statusText}`);
      }
    }

    const source = (await Promise.all(responses.map((response) => response.text()))).join("\n\n");
    const blob = new Blob([source], { type: "text/javascript" });
    const moduleUrl = URL.createObjectURL(blob);

    try {
      await import(moduleUrl);
    } finally {
      URL.revokeObjectURL(moduleUrl);
    }
  } catch (error) {
    console.error("OpenX Smartboard failed to load:", error);
    const overlay = document.getElementById("authOverlay");
    const loading = document.getElementById("authLoading");
    const loadingText = document.getElementById("authLoadingText");

    if (overlay) overlay.style.display = "flex";
    if (loading) loading.classList.remove("hidden");
    if (loadingText) {
      loadingText.textContent = "Application failed to load. Check the browser console and file paths.";
    }
  }
}

loadOpenXApp();
