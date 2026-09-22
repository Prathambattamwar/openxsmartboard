// OpenX Smartboard — split app loader
// IMPORTANT: keep this as a normal classic <script>. It synchronously loads
// every split part in original source order so shared top-level state remains intact.
(function () {
  'use strict';
  var current = document.currentScript;
  var base = new URL('./', current && current.src ? current.src : window.location.href);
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
    var src = new URL(parts[i], base).href;
    document.write('<script src="' + src.replace(/"/g, '&quot;') + '"><\/script>');
  }
})();
