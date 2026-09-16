// OpenX Smartboard - Split Code Loader
// Files are loaded in dependency/order sequence and concatenated into one module
// so existing shared `let` / `const` state continues to work exactly as in the pasted code.

const APP_PARTS = [
  "./01-app-ocr.js",
  "./02-app-auth-license.js",
  "./03-app-profile.js",
  "./04-app-board.js",
  "./05-app-simulations.js",
  "./06-app-geometry.js",
  "./07-app-tools.js",
  "./08-app-instant.js",
  "./09-app-global-highlighter.js"
];

(async () => {
  try {
    const sources = await Promise.all(
      APP_PARTS.map(async (path) => {
        const response = await fetch(path);
        if (!response.ok) {
          throw new Error(`Failed to load ${path}: ${response.status}`);
        }
        return response.text();
      })
    );

    const source = sources.join("\n\n");
    const blobUrl = URL.createObjectURL(
      new Blob([source], { type: "text/javascript" })
    );

    try {
      await import(blobUrl);
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
  } catch (error) {
    console.error("OpenX Smartboard split loader failed:", error);
  }
})();
