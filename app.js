// OpenX Smartboard — legacy split loader
// All split files live in this same folder and are loaded in original source order.
// index.html loads the same files directly for maximum compatibility.
(function () {
  'use strict';
  var parts = [
    'app-00-runtime-profile.js',
    'app-01-canvas-pages.js',
    'app-02-tools-eraser.js',
    'app-03-import-export-render.js',
    'app-04-board-engine-input.js',
    'app-05-simulations.js',
    'app-06-geometry.js',
    'app-07-geometry-menu-toolbar.js',
    'app-08-more-utilities.js',
    'app-09-main-menu-mindmap.js',
    'app-10-ai-chatbot.js',
    'app-11-ai-floating-chat.js',
    'app-12-import-export-final.js',
    'app-13-import-export-clean.js',
    'app-14-instant-radial.js',
    'app-15-action-highlighter.js',
  ];
  for (var i = 0; i < parts.length; i += 1) {
    document.write('<script src=\"' + parts[i] + '\"><\/script>');
  }
})();
