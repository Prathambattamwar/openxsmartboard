
// and always preserves the current page's content.

(function () {
  'use strict';

  function installAddPageFix() {
    const btn = document.getElementById('btnAddPage');
    if (!btn) { setTimeout(installAddPageFix, 300); return; }
    if (btn.dataset.openxAddPageFixed === '1') return;
    btn.dataset.openxAddPageFixed = '1';

    // 1. Kill any pre-existing onclick handler (from app-01) so we don't double-fire
    btn.onclick = null;

    function addNewPage(ev) {
      if (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); }

      try {
        // Step 1 — Snapshot current page (never let this abort the whole flow)
        try {
          if (typeof syncCurrentPage === 'function') syncCurrentPage();
        } catch (err) {
          console.warn('[Add Page] Could not snapshot current page:', err);
        }

        // Step 2 — Push the new blank page
        if (typeof pagesData === 'undefined' || !Array.isArray(pagesData)) {
          console.error('[Add Page] pagesData missing');
          return;
        }
        pagesData.push({ shapes: [], undoStack: [], redoStack: [] });

        // Step 3 — Switch to the new page
        currentPageIndex = pagesData.length - 1;

        // Step 4 — Reset every piece of canvas state
        shapes = [];
        selectedShapes = [];
        if (typeof selectedEraserLasso !== 'undefined') selectedEraserLasso = null;
        lassoBox = null;
        isDragging = false;
        isResizing = false;
        resizeShape = null;
        if (typeof selectionResizeState !== 'undefined') selectionResizeState = null;
        undoStack = [];
        redoStack = [];

        // Step 5 — Hide floating selection menu (if visible)
        const selMenu = document.getElementById('floatingSelectionMenu');
        if (selMenu) selMenu.style.display = 'none';

        // Step 6 — Save initial blank state + repaint (each wrapped safely)
        try { if (typeof saveState === 'function') saveState(); } catch (e) { console.warn(e); }
        try { if (typeof redrawBoard === 'function') redrawBoard(); } catch (e) { console.warn(e); }
        try { if (typeof updatePaginationUI === 'function') updatePaginationUI(); } catch (e) { console.warn(e); }

        // Step 7 — Direct DOM fallbacks in case updatePaginationUI silently failed
        const display = document.getElementById('pageDisplay');
        if (display) display.textContent = `${currentPageIndex + 1}/${pagesData.length}`;

        const prevBtn = document.getElementById('btnPrevPage');
        const nextBtn = document.getElementById('btnNextPage');
        if (prevBtn) prevBtn.classList.toggle('disabled', currentPageIndex === 0);
        if (nextBtn) nextBtn.classList.toggle('disabled', currentPageIndex === pagesData.length - 1);

        console.log('[OpenX] New page added. Total pages:', pagesData.length);
      } catch (err) {
        console.error('[OpenX Add Page] Fatal error:', err);
      }
    }

    // Use CAPTURE phase so we beat any other click/pointer handlers on the same element
    btn.addEventListener('click', addNewPage, true);

    // Touch safety net — for stylus/finger where click can be swallowed by gestures
    let touchHandled = false;
    btn.addEventListener('pointerup', function (e) {
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      touchHandled = true;
      addNewPage(e);
      setTimeout(() => { touchHandled = false; }, 450);
    }, true);
    btn.addEventListener('click', function (e) {
      if (touchHandled) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    console.log('[OpenX] Add Page fix installed ✅');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installAddPageFix);
  } else {
    installAddPageFix();
  }
})();