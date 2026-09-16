// OpenX Smartboard - split app loader
// Loads the original app sections in their exact source order, then executes
// them as one ES module so existing declarations/references keep their scope.
const APP_PARTS = [
  "./app-profile.js",
  "./app-board.js",
  "./app-simulations.js",
  "./app-geometry.js",
  "./app-tools.js"
];

// The split loader itself is a deferred/module script. In that situation the
// document can already be past DOMContentLoaded by the time the fetched parts
// execute. The original app registers several DOMContentLoaded handlers, so
// run those handlers immediately when the DOM is already ready. No application
// logic is changed; this only preserves the original initialization timing.
const originalDocumentAddEventListener = document.addEventListener.bind(document);
document.addEventListener = function(type, listener, options) {
  if (type === "DOMContentLoaded" && document.readyState !== "loading") {
    queueMicrotask(() => {
      if (typeof listener === "function") {
        listener(new Event("DOMContentLoaded"));
      } else if (listener && typeof listener.handleEvent === "function") {
        listener.handleEvent(new Event("DOMContentLoaded"));
      }
    });
    return;
  }
  return originalDocumentAddEventListener(type, listener, options);
};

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
