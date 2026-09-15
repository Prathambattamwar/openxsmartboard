// OpenX Smartboard split bootstrap (authentication removed)
const __OPENX_CHUNKS = [
  './01-ocr-profile.js',
  './02-canvas-smartboard-engine.js',
  './03-premium-simulations.js',
  './04-premium-geometry-instruments.js',
  './05-more-menu-utilities-ui.js',
  './06-instant-hub-final.js'
];

async function __openxLoadSplitApp() {
  try {
    const parts = await Promise.all(__OPENX_CHUNKS.map(async (file) => {
      const response = await fetch(new URL(file, import.meta.url), { cache: 'default' });
      if (!response.ok) throw new Error(`Failed to load ${file}: ${response.status} ${response.statusText}`);
      return response.text();
    }));
    const source = parts.join('\n');
    const runOpenX = new Function(source);
    runOpenX();
  } catch (error) {
    console.error('OpenX Smartboard failed to load split application:', error);
  }
}

__openxLoadSplitApp();
