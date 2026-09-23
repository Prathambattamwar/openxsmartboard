OPENX SMARTBOARD — SPLIT FILE MAP
==================================

This README lists what each file in the split OpenX Smartboard project contains.

JAVASCRIPT FILES
---------------

app-00-runtime-profile.js
Runtime/startup compatibility, Google Handwriting API Text Pen OCR, authentication/license compatibility variables, profile modal, and digital profile card population.

app-01-canvas-pages.js
Core Smartboard state and canvas/page lifecycle: tool state, colors/sizes, background/theme state, page data, rough-page panel, selection menu setup, translation UI logic, and canvas/page initialization.

app-02-tools-eraser.js
Tool sizing and color controls, popovers, Select tool UI behavior, eraser modes, tool actions, and related toolbar interactions.

app-03-import-export-render.js
Base import/export entry points and rendering helpers, image importing, calligraphic rendering, board rendering support, and page/image-related export helpers.

app-04-board-engine-input.js
Main board engine: undo/redo history, hit testing, selection/drag/resize logic, freehand drawing, pointer/touch input, sticky-note interactions, and draft-layer rendering.

app-05-simulations.js
Simulations module: PhET simulation data, simulation/resource tree, Sketchfab 3D search/viewing, and filtering/mode switching for the simulations panel.

app-06-geometry.js
Geometry instrument engines: Compass, Protractor, and Ruler/Scale, including drawing, moving, rotating, resizing, tracing, and instrument controls.

app-07-geometry-menu-toolbar.js
Geometry Tools menu bindings plus toolbar/popover integration; connects the Geometry Tools button to Compass, Protractor, and Ruler activation.

app-08-more-utilities.js
More menu and utility windows, including delegated 3D World open/close handlers and floating utility-window functionality.

app-09-main-menu-mindmap.js
Main-menu behavior, exit handling, floating utility UI, and the interactive Mind Map workspace.

app-10-ai-chatbot.js
OpenX AI chatbot API helper; sends chat requests to the configured OpenX/Groq backend endpoint and validates the response.

app-11-ai-floating-chat.js
Floating AI chat interface: launcher, draggable/resizable chat window, chat controls, message area, and interaction behavior.

app-12-import-export-final.js
Final import/export/theme working patch: image/PDF/PPT/video/notebook import/export flows, page insertion behavior, export helpers, and theme application.

app-13-import-export-clean.js
Clean rebuild of Import/Export/Theme flyouts and modals; removes/replaces older UI listeners and provides the cleaned menu/theme interaction layer.

app-14-instant-radial.js
OpenX Instant radial hub: radial menus, Stylus/Shapes/utility actions, hub dragging/positioning, and Instant tool interactions.

app-15-action-highlighter.js
Global toolbar/action-button highlighter that marks the active board action button on pointer interaction.


MAIN PROJECT FILES
------------------

index(20260923-060857).html
Main Smartboard HTML document: page structure, toolbar/buttons, dialogs/modals, hidden inputs, canvas/instrument elements, embedded utility templates, external libraries, and JavaScript loading.

styles(20260923-060857).css
Main Smartboard stylesheet: canvas/touch behavior, toolbar and menu styling, popovers, sticky notes, geometry UI, modals, Instant UI, AI UI, responsive rules, and other visual components.

3D World(7).html
Standalone 3D World viewer: Three.js + Globe.gl globe, country polygons/labels, country map modal using Leaflet, reverse-geocoding state/region lookup, and speech output.


JAVASCRIPT LOAD ORDER
---------------------

1.  app-00-runtime-profile.js
2.  app-01-canvas-pages.js
3.  app-02-tools-eraser.js
4.  app-03-import-export-render.js
5.  app-04-board-engine-input.js
6.  app-05-simulations.js
7.  app-06-geometry.js
8.  app-07-geometry-menu-toolbar.js
9.  app-08-more-utilities.js
10. app-09-main-menu-mindmap.js
11. app-10-ai-chatbot.js
12. app-11-ai-floating-chat.js
13. app-12-import-export-final.js
14. app-13-import-export-clean.js
15. app-14-instant-radial.js
16. app-15-action-highlighter.js


IMPORTANT
---------

Keep all split JavaScript files in the same folder as index.html unless the script paths in index.html are changed.

Load order matters because the JavaScript uses shared global state and classic <script> behavior rather than ES-module imports/exports.

3D World(7).html is the standalone 3D World source file provided with the current project files.

The app-XX files are the split sections of the original app.js. Their headers identify the original app.js source range.
