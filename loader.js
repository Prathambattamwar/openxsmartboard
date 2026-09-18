// OpenX Smartboard — split no-auth loader
// IMPORTANT: load this file as a normal classic <script>.
// It intentionally loads the split files synchronously and in the required source order.
// Keeping the combined execution inside one Function scope preserves the original app.js module-style shared scope
// while avoiding collisions with inline scripts already present in index.html.

(() => {
  'use strict';

  const base = new URL('./', document.currentScript.src);
  const parts = [
    '01-text-pen-ocr.js',
    '02-profile.js',
    '03-board-core.js',
    '04-canvas-input.js',
    '05-canvas-rendering.js',
    '06-eraser-notes.js',
    '07-simulations.js',
    '08-geometry.js',
    '09-stylus-and-menus.js',
    '10-floating-tools.js',
    '11-mind-map.js',
    '12-ai-chat.js',
    '13-import-export-theme.js',
    '14-openx-instant.js',
    '15-ui-state.js'
  ];

  const readPart = (name) => {
    const url = new URL(name, base);
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url.href, false);
    xhr.send(null);

    if (xhr.status !== 0 && (xhr.status < 200 || xhr.status >= 300)) {
      throw new Error(`Failed to load ${name} (HTTP ${xhr.status})`);
    }

    if (!xhr.responseText) {
      throw new Error(`Failed to load ${name}: empty response`);
    }

    return `\n// ===== ${name} =====\n${xhr.responseText}\n`;
  };

  let source = '\n"use strict";\n';
  for (const part of parts) source += readPart(part);

  try {
    const execute = new Function(source);
    execute();
    window.__openxSplitLoaded = true;
  } catch (error) {
    console.error('[OpenX] Split JavaScript failed to initialize.', error);
    throw error;
  }
})();
