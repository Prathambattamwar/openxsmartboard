// OpenX Smartboard - split app loader
// Loads the original app sections in their exact source order, then executes
// them as one ES module so existing declarations/references keep their scope.
const APP_PARTS = [
  "./app-ocr.js",
  "./app-profile.js",
  "./app-board.js",
  "./app-simulations.js",
  "./app-geometry.js",
  "./app-tools.js"
];

try {
  const sources = await Promise.all(APP_PARTS.map(async (path) => {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Failed to load ${path}: HTTP ${response.status}`);
    }
    return response.text();
  }));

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
  console.error("OpenX Smartboard failed to load split app:", error);
}
