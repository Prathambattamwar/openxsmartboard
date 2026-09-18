// OpenX Smartboard — NO-AUTH split app loader
// IMPORTANT: load this file as a normal ES module: <script type="module" src="app.js"></script>
// The feature files are source-order fragments of the new app.js. They are
// concatenated before execution so the original shared lexical scope is kept.

const PARTS = [
  './01-ocr-profile.js',
  './02-canvas-core.js',
  './03-tools-selection.js',
  './04-simulations.js',
  './05-geometry.js',
  './06-menus-ai-utilities.js',
  './07-instant-hub.js'
];

function showLoaderError(error) {
  console.error('OpenX Smartboard split loader failed:', error);
  const message = error instanceof Error ? (error.stack || error.message) : String(error);
  const box = document.createElement('div');
  box.style.cssText = [
    'position:fixed','inset:14px','z-index:2147483647','padding:22px',
    'background:#111827','color:#fff','border:2px solid #ef4444',
    'border-radius:16px','font:14px/1.55 Arial,sans-serif',
    'box-shadow:0 20px 60px rgba(0,0,0,.55)','overflow:auto','white-space:pre-wrap'
  ].join(';');
  box.innerHTML = '<strong style="font-size:18px">OpenX Smartboard failed to load</strong>\n\n';
  const pre = document.createElement('pre');
  pre.style.margin = '12px 0 0';
  pre.textContent = message;
  box.appendChild(pre);
  document.body.appendChild(box);
}

const base = new URL('./', import.meta.url);
const sourceParts = [];

for (const part of PARTS) {
  const url = new URL(part, base.href);
  url.searchParams.set('v', '20260918-noauth-v2');
  const response = await fetch(url.href, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Failed to load ${part}: HTTP ${response.status}`);
  sourceParts.push(await response.text());
}

const source = sourceParts.join('\n');

try {
  // Compile first so syntax errors are caught before any application code runs.
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  const run = new AsyncFunction(`\n${source}\n//# sourceURL=openx-smartboard-split-combined.js\n`);
  await run();
} catch (error) {
  showLoaderError(error);
}
