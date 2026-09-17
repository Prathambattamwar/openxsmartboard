// OpenX Smartboard - single-folder source loader
// The source is physically split into 13 files but executed in one shared scope
// so existing let/const/function dependencies remain unchanged.
const __openxParts = [
  '01-text-pen.js',
  '02-profile.js',
  '03-canvas-engine.js',
  '04-import-export-ui.js',
  '05-tools-eraser.js',
  '06-render-export.js',
  '07-selection-erase-engine.js',
  '08-simulations.js',
  '09-geometry-instruments.js',
  '10-stylus-more-menu.js',
  '11-ui-integrations.js',
  '12-periodic-interface.js',
  '13-instant-hub.js'
];
(async () => {
  const responseParts = [];
  for (const part of __openxParts) {
    const res = await fetch(part + '?v=' + Date.now());
    if (!res.ok) throw new Error(`Failed to load ${part}: HTTP ${res.status}`);
    responseParts.push(await res.text());
  }
  const source = responseParts.join('\n');
  const run = new Function(source + '\n//# sourceURL=openx-smartboard-split.js');
  run();
})().catch(err => {
  console.error('OpenX Smartboard startup failed:', err);
});
