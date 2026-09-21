OPENX SMARTBOARD — FINAL SPLIT PACKAGE

Use:
  index.html

Run through a local web server (for example VS Code Live Server), not file://.

Runtime:
  app.js -> statically imports app-runtime.js

The numbered files (01-17) are the logical split of the original app.js and
are retained in the same folder. app-runtime.js is kept as the exact executable
runtime so the original shared module scope, declaration order, and startup
timing remain unchanged.

Do not rename or remove app-runtime.js.


Text Pen touch-panel hardening: primary touch only, pointerdown-based stylus selection, no palm cluster eraser during Text Pen, and no pointerout completion for Text Pen strokes.
