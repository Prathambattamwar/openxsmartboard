OpenX Smartboard - Updated Split

This package uses the newly uploaded app(20260917-165914).js as the source.

The JavaScript is split into the same 13 functional files used previously.
No JavaScript statements were intentionally changed or removed.

app.js is the exact concatenation of the 13 part files.
index.html is copied unchanged from the uploaded file.
style.css is copied unchanged and also provided as styles.css because index.html references styles.css.

To rebuild:
  node build-app.mjs
or run:
  build-app.bat

Part order:
01-text-pen.js
02-profile.js
03-canvas-engine.js
04-import-export-ui.js
05-tools-eraser.js
06-render-export.js
07-selection-erase-engine.js
08-simulations.js
09-geometry-instruments.js
10-stylus-more-menu.js
11-ui-integrations.js
12-periodic-interface.js
13-instant-hub.js
