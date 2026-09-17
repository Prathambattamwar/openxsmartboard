// OpenX Smartboard - flat runtime loader
// The split files are fetched and concatenated into ONE ES module so the
// original top-level let/const/function scope remains unchanged.
const __openxParts = [
  './01-text-pen.js',
  './02-profile.js',
  './03-canvas-engine.js',
  './04-import-export-ui.js',
  './05-tools-eraser.js',
  './06-render-export.js',
  './07-selection-erase-engine.js',
  './08-simulations.js',
  './09-geometry-instruments.js',
  './10-stylus-more-menu.js',
  './11-ui-integrations.js',
  './12-periodic-interface.js',
  './13-instant-hub.js'
];

const __openxSource = await Promise.all(
  __openxParts.map(async (src) => {
    const response = await fetch(src, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Failed to load ${src}: HTTP ${response.status}`);
    return response.text();
  })
);

const __openxBlob = new Blob([__openxSource.join('\n')], { type: 'text/javascript' });
const __openxUrl = URL.createObjectURL(__openxBlob);

try {
  await import(__openxUrl);
} finally {
  URL.revokeObjectURL(__openxUrl);
}
