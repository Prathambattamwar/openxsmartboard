OPENX SMARTBOARD — FILE MAP
===========================

The app is a static PWA: open index.html (or serve the folder) and everything
runs client-side. External libraries (KaTeX, nerdamer, iink, Tesseract, pdf.js,
jszip, jspdf, pptxgenjs, Sketchfab viewer) are loaded from CDNs.

ENTRY POINT
-----------
index.html
Main document: toolbar, menus, modals, canvas/instrument elements, external
library loading, and the <script> tags for the five JS modules below.

JAVASCRIPT MODULES (loaded by index.html, in this order)
--------------------------------------------------------
app-board.js
Text-pen OCR via the Google Handwriting API, plus the main board engine:
undo/redo history, hit testing, selection/drag/resize, freehand drawing,
pointer/touch input, and sticky notes.

app-geometry.js
Premium geometry instruments engine (node-based & tracing): Compass,
Protractor, and Ruler/Scale — drawing, moving, rotating, resizing, tracing.

app-simulations.js
Simulations integration: PhET (2D) simulation data and tree, Sketchfab 3D
search/viewing, and filtering/mode switching for the simulations panel.

app-ui-theme.js
UI palette / toolbar / icon theme module (accent colors, gradients). Does not
modify board ink colors or the canvas page background.

app-utilities.js
More menu and utility windows; opens the standalone HTML modules listed below
(attendance, ESP32 lab, daily affairs, MolLab, periodic table, circuit lab,
compiler, and the 3D World viewer) in in-app overlays/iframes.

STANDALONE HTML MODULES (opened from the More menu)
---------------------------------------------------
3D World.html               Standalone 3D globe viewer (Three.js + Globe.gl, Leaflet map modal)
OpenX_Attendance.html       Attendance module
OpenX_Daily_Affairs.html    Daily affairs module
OpenX_ESP32_Lab.html        ESP32 lab module
OpenX_MolLab.html           Molecule lab module
periodic-table.html         Periodic table
circuit-lab.html            Circuit lab
OpenX_Compiler.html         Code compiler

ASSETS
------
styles.css                  Main stylesheet (toolbar, menus, popovers, modals, notes, responsive rules)
manifest.json               PWA manifest
sw.js                       Service worker (offline shell + update-now flow)
icon.png / icon-512.png     App icons
version.json                Version marker read at runtime (never cached by the service worker)

IMPORTANT
---------
Keep all files in this single folder. The five JS modules share global state
and use classic <script> behavior rather than ES-module imports/exports, so
the load order in index.html matters.