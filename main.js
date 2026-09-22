/* =========================================================
   OpenX Smartboard — main.js
   Single ES-module entry point. Imports every split module
   in dependency order so their side-effects run once, then
   exposes the remaining HTML-referenced globals on window.

   Load order is critical:
     1. state.js            (no deps)
     2. utils.js            (state)
     3. text-pen-ocr.js     (state)
     4. firebase-auth.js    (state)
     5. license-orbit.js    (state, firebase-auth)
     6. profile-card.js     (state, firebase-auth)
     7. canvas-engine.js    (state, utils, text-pen-ocr)  ← biggest
     8. rough-page.js       (state, canvas-engine via window)
     9. geometry-tools.js   (state, canvas-engine via window)
    10. simulations.js      (state)
    11. more-utilities.js   (state, canvas-engine via window)
    12. instant-hub.js      (state, canvas-engine via window)
    13. import-export.js    (state, utils, canvas-engine via window)
    14. ai-chat.js          (state)
   ========================================================= */

/* ---- 1. State -------------------------------------------------- */
import './state.js';

/* ---- 2. Utilities ---------------------------------------------- */
import './utils.js';

/* ---- 3. Text Pen OCR ------------------------------------------- */
import './text-pen-ocr.js';

/* ---- 4-6. Auth + license + profile ---------------------------- */
import './firebase-auth.js';
import './license-orbit.js';
import './profile-card.js';

/* ---- 7. Canvas engine (must come before anything that uses
          S.shapes / S.canvas / window.saveState / window.redrawBoard) */
import './canvas-engine.js';

/* ---- 8. Rough page -------------------------------------------- */
import './rough-page.js';

/* ---- 9. Geometry tools ---------------------------------------- */
import './geometry-tools.js';

/* ---- 10. Simulations / Sketchfab / 3D World -------------------- */
import './simulations.js';

/* ---- 11-12. More utilities + Instant hub ----------------------- */
import './more-utilities.js';
import './instant-hub.js';

/* ---- 13. Import / Export / Theme ------------------------------ */
import './import-export.js';

/* ---- 14. AI chatbot ------------------------------------------- */
import './ai-chat.js';

/* =========================================================
   Safety net: expose any final globals still referenced by
   inline HTML attributes or the CSS "onclick=" pattern that
   the individual modules did not already publish.
   ========================================================= */
import { S, toolColors, toolSizes, toolMaxSizes } from './state.js';

/* Tool action shortcuts referenced by inline HTML */
window.__openx = window.__openx || {};
window.__openx.S = S;
window.__openx.toolColors = toolColors;
window.__openx.toolSizes = toolSizes;
window.__openx.toolMaxSizes = toolMaxSizes;

/* Simple debug hook so you can inspect live state from the console */
window.openxDebug = function () {
  return {
    tool: S.currentTool,
    color: S.currentColor,
    size: S.currentSize,
    shapes: S.shapes.length,
    page: `${S.currentPageIndex + 1}/${S.pagesData.length}`,
    bgColor: S.currentBgColor,
    bgPattern: S.currentBgPattern
  };
};

/* When everything is loaded, run the canvas auto-adjust once more
   so the board matches the viewport size. */
window.addEventListener('load', () => {
  window.handleScreenAutoAdjust?.();
  console.log('%cOpenX Smartboard ready.', 'color:#5d35ff;font-weight:bold;');
});
/* If the auth overlay is disabled (commented out in index.html),
   auto-unlock the board so Instant + auth-gated features work. */
window.addEventListener('load', () => {
  if (!document.getElementById('authOverlay')) {
    document.body.classList.add('openx-unlocked');
  }
});

/* Diagnostic: log whether the More button was found at module load. */
window.addEventListener('load', () => {
  const btn  = document.getElementById('btnMore');
  const menu = document.getElementById('moreDropdownMenu');
  console.log('[OpenX] More button:', btn, '| More menu:', menu);
  if (btn && !btn.dataset.bound) {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (menu) {
        menu.classList.toggle('hidden');
        console.log('[OpenX] More menu toggled. Hidden?', menu.classList.contains('hidden'));
      }
    });
    btn.dataset.bound = '1';
  }
});