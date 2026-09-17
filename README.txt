OpenX Smartboard - No Authentication, Single Folder

- Firebase/Google authentication and license overlay removed.
- Source app.js is physically split into 13 JavaScript files.
- app.js is a loader that executes all 13 source files in one shared scope.
- index.html and CSS are kept in this same folder.

Run from a local HTTP server so fetch() can load the split JS files.
Do not open index.html as file://.

Files:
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
