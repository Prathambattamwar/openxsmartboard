import { readFile, writeFile } from "node:fs/promises";

const parts = [
  "01-text-pen.js",
  "02-profile.js",
  "03-canvas-engine.js",
  "04-import-export-ui.js",
  "05-tools-eraser.js",
  "06-render-export.js",
  "07-selection-erase-engine.js",
  "08-simulations.js",
  "09-geometry-instruments.js",
  "10-stylus-more-menu.js",
  "11-ui-integrations.js",
  "12-periodic-interface.js",
  "13-instant-hub.js"
];

const output = (await Promise.all(parts.map(p => readFile(new URL(`./${p}`, import.meta.url), "utf8")))).join("\n");
await writeFile(new URL("./app.js", import.meta.url), output, "utf8");
console.log(`Built app.js from ${parts.length} split files.`);
