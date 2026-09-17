import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const dir = 'js/app-parts';
const files = [
  '01-text-pen.js', '02-profile.js', '03-canvas-engine.js',
  '04-import-export-ui.js', '05-tools-eraser.js', '06-render-export.js',
  '07-selection-erase-engine.js', '08-simulations.js',
  '09-geometry-instruments.js', '10-stylus-more-menu.js',
  '11-ui-integrations.js', '12-periodic-interface.js', '13-instant-hub.js'
];

const source = (await Promise.all(files.map(f => readFile(join(dir, f), 'utf8')))).join('\\n');
await writeFile('app-assembled.js', source, 'utf8');
console.log('Created app-assembled.js');
