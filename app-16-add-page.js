// OPENX SPLIT PART: app-16-add-page-fix.js
// Robust page navigation fix — handles Add Page, Previous, and Next.
// Guarantees:
//   1. Add Page always creates a new blank page and preserves the current one.
//   2. Previous/Next always work, even with CSS pointer-events: none,
//      competing listeners, or stylus/touch input.
//   3. Page counter and disabled state stay in sync at all times.

(function () {
  'use strict';

  const getEl = (id) => document.getElementById(id);

  // ---------------------------------------------------------------------------
  // Shared state refresher — used by Add / Prev / Next
  // ---------------------------------------------------------------------------
  function refreshNavState() {
    const prevBtn = getEl('btnPrevPage');
    const nextBtn = getEl('btnNextPage');
    const display = getEl('pageDisplay');

    if (typeof pagesData === 'undefined' || !Array.isArray(pagesData)) return;
    const idx = (typeof currentPageIndex === 'number') ? currentPageIndex : 0;

    if (display) display.textContent = `${idx + 1}/${pagesData.length}`;
    if (prevBtn) prevBtn.classList.toggle('disabled', idx <= 0);
    if (nextBtn) nextBtn.classList.toggle('disabled', idx >= pagesData.length - 1);
  }
  window.openxRefreshPageNav = refreshNavState;

  // ---------------------------------------------------------------------------
  // ADD PAGE
  // ---------------------------------------------------------------------------
  function addNewPage(ev) {
    if (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); }

    try {
      // 1. Snapshot the current page (never let this abort the whole flow)
      try {
        if (typeof syncCurrentPage === 'function') syncCurrentPage();
      } catch (err) {
        console.warn('[Add Page] Could not snapshot current page:', err);
      }

      // 2. Push the new blank page
      if (typeof pagesData === 'undefined' || !Array.isArray(pagesData)) {
        console.error('[Add Page] pagesData missing');
        return;
      }
      pagesData.push({ shapes: [], undoStack: [], redoStack: [] });

      // 3. Switch to the new page
      currentPageIndex = pagesData.length - 1;

      // 4. Reset every piece of canvas state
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

      // 5. Hide floating selection menu (if visible)
      const selMenu = getEl('floatingSelectionMenu');
      if (selMenu) selMenu.style.display = 'none';

      // 6. Save + repaint (each wrapped safely)
      try { if (typeof saveState === 'function') saveState(); } catch (e) { console.warn(e); }
      try { if (typeof redrawBoard === 'function') redrawBoard(); } catch (e) { console.warn(e); }
      try { if (typeof updatePaginationUI === 'function') updatePaginationUI(); } catch (e) { console.warn(e); }

      // 7. Force UI sync regardless
      refreshNavState();

      console.log('[OpenX] New page added. Total pages:', pagesData.length);
    } catch (err) {
      console.error('[OpenX Add Page] Fatal error:', err);
    }
  }

  // ---------------------------------------------------------------------------
  // PREV / NEXT
  // ---------------------------------------------------------------------------
  function goPrev(ev) {
    if (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); }
    try {
      if (typeof currentPageIndex !== 'number' ||
          typeof pagesData === 'undefined' ||
          typeof loadPage !== 'function') return;
      if (currentPageIndex <= 0) return;
      loadPage(currentPageIndex - 1);
      refreshNavState();
    } catch (err) {
      console.error('[OpenX PrevPage]', err);
    }
  }

  function goNext(ev) {
    if (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); }
    try {
      if (typeof currentPageIndex !== 'number' ||
          typeof pagesData === 'undefined' ||
          typeof loadPage !== 'function') return;
      if (currentPageIndex >= pagesData.length - 1) return;
      loadPage(currentPageIndex + 1);
      refreshNavState();
    } catch (err) {
      console.error('[OpenX NextPage]', err);
    }
  }

  // ---------------------------------------------------------------------------
  // Installer — attaches capture-phase handlers and removes competing ones
  // ---------------------------------------------------------------------------
  function install() {
    const addBtn  = getEl('btnAddPage');
    const prevBtn = getEl('btnPrevPage');
    const nextBtn = getEl('btnNextPage');

    if (!addBtn || !prevBtn || !nextBtn) { setTimeout(install, 200); return; }

    // ===== Add Page =====
    if (addBtn.dataset.openxAddPageFixed !== '1') {
      addBtn.dataset.openxAddPageFixed = '1';
      addBtn.onclick = null;                                  // kill old handler
      addBtn.style.pointerEvents = 'auto';                    // beat .disabled rule

      // IMPORTANT:
      // Touch/pen input can produce pointerup followed by a synthetic click.
      // The old implementation handled BOTH events, so one tap created 2 pages.
      // Touch/pen is handled on pointerup; the following synthetic click is
      // ignored. Desktop mouse input is handled by the normal click.
      let touchHandled = false;

      addBtn.addEventListener('pointerup', function (e) {
        if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
        touchHandled = true;
        addNewPage(e);
        setTimeout(() => { touchHandled = false; }, 450);
      }, true);

      addBtn.addEventListener('click', function (e) {
        if (touchHandled) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        addNewPage(e);
      }, true);
    }

    // ===== Previous =====
    if (prevBtn.dataset.openxNavFixed !== '1') {
      prevBtn.dataset.openxNavFixed = '1';
      prevBtn.onclick = null;
      prevBtn.style.pointerEvents = 'auto';
      prevBtn.addEventListener('click', goPrev, true);

      let prevHandled = false;
      prevBtn.addEventListener('pointerup', function (e) {
        if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
        prevHandled = true;
        goPrev(e);
        setTimeout(() => { prevHandled = false; }, 450);
      }, true);
      prevBtn.addEventListener('click', function (e) {
        if (prevHandled) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
    }

    // ===== Next =====
    if (nextBtn.dataset.openxNavFixed !== '1') {
      nextBtn.dataset.openxNavFixed = '1';
      nextBtn.onclick = null;
      nextBtn.style.pointerEvents = 'auto';
      nextBtn.addEventListener('click', goNext, true);

      let nextHandled = false;
      nextBtn.addEventListener('pointerup', function (e) {
        if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
        nextHandled = true;
        goNext(e);
        setTimeout(() => { nextHandled = false; }, 450);
      }, true);
      nextBtn.addEventListener('click', function (e) {
        if (nextHandled) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
    }

    refreshNavState();
    console.log('[OpenX] Page nav fix installed ✅ (Add / Prev / Next)');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install);
  } else {
    install();
  }
})();