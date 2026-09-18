```javascript
// OpenX Smartboard — Single Folder No-Auth Loader
//
// IMPORTANT:
// Load this file as a normal classic <script>.
// Do NOT use type="module", defer, or async.
//
// All split JavaScript files are in the SAME folder as this loader.
// Files are loaded synchronously in the required source order.

const __openxBase = new URL('./', document.currentScript.src).href;

const __openxParts = [
    '00-runtime-no-auth.js',
    '01-text-pen-ocr.js',
    '02-profile-digital-card.js',
    '03-canvas-board-import-export.js',
    '04-selection-eraser-calligraphy-multitouch.js',
    '05-simulations.js',
    '06-geometry-and-stylus.js',
    '07-more-menu-and-floating-utilities.js',
    '08-mind-map.js',
    '09-ai-chat.js',
    '10-import-export-theme.js',
    '11-instant-hub.js',
    '12-global-button-highlighter.js',
    '99-no-auth-startup.js'
];

for (const __part of __openxParts) {
    document.write(
        '<script src="' + __openxBase + __part + '"><\\/script>'
    );
}
```
