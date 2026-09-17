// Rebuild app.js from the split parts without modifying their contents.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const parts = [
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

const output = parts.map(file => readFileSync(join(root, file), 'utf8')).join('');
writeFileSync(join(root, 'app.js'), output, 'utf8');
console.log(`Rebuilt app.js from ${parts.length} parts.`);
