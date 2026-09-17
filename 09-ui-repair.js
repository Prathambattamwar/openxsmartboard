// =========================================================
// OPENX UI REPAIR — SHAPES + INSTANT
// Loaded last so these controls work even when older listeners
// or one non-critical split module misbehaves.
// =========================================================
(() => {
  'use strict';

  if (window.__OPENX_UI_REPAIR_V1__) return;
  window.__OPENX_UI_REPAIR_V1__ = true;

  const $ = (id) => document.getElementById(id);

  function hide(el) {
    if (el) el.classList.add('hidden');
  }

  function show(el) {
    if (el) el.classList.remove('hidden');
  }

  function closeToolbarMenus(except = '') {
    ['stylus-popover', 'shapes-popover', 'eraser-popover',
     'moreDropdownMenu', 'exportDropdownMenu', 'geometryToolsDropdownMenu']
      .forEach(id => { if (id !== except) hide($(id)); });
  }

  // ---------------------------------------------------------
  // SHAPES: hard override
  // ---------------------------------------------------------
  function activateTool(tool, button) {
    try {
      if (typeof currentTool !== 'undefined') currentTool = tool;
      if (typeof toolColors !== 'undefined' && typeof currentColor !== 'undefined') {
        currentColor = toolColors[tool] || currentColor || '#000000';
      }
      if (typeof toolSizes !== 'undefined' && typeof currentSize !== 'undefined') {
        currentSize = toolSizes[tool] || currentSize || 3;
      }
      if (typeof mainColorPicker !== 'undefined' && mainColorPicker && typeof currentColor !== 'undefined') {
        mainColorPicker.value = currentColor;
      }
      if (typeof updateSizePreview === 'function') updateSizePreview();
      if (typeof updateToolIcons === 'function') updateToolIcons();
    } catch (err) {
      console.warn('[OpenX UI Repair] activateTool fallback:', err);
    }

    document.querySelectorAll('.toolbar-bottom .tool, .horizontal-popover .tool')
      .forEach(b => b.classList.remove('active'));
    button?.classList.add('active');

    hide($('shapes-popover'));
    hide($('stylus-popover'));
  }

  function bindShapes() {
    const button = $('btnShapesGroup');
    const menu = $('shapes-popover');
    if (!button || !menu || button.dataset.openxRepair === '1') return;
    button.dataset.openxRepair = '1';

    button.style.pointerEvents = 'auto';
    button.style.position = button.style.position || 'relative';
    menu.style.zIndex = '2147483000';
    menu.style.pointerEvents = 'auto';

    // Capture phase bypasses older click handlers. Use pointerup because some
    // legacy pointerdown handlers call preventDefault(), which can suppress click.
    document.addEventListener('pointerup', (e) => {
      const group = e.target.closest?.('#btnShapesGroup');
      if (!group) return;
      e.preventDefault();
      e.stopImmediatePropagation();

      const opening = menu.classList.contains('hidden');
      closeToolbarMenus('shapes-popover');
      if (opening) {
        show(menu);
        menu.style.visibility = 'visible';
        const r = group.getBoundingClientRect();
        menu.style.left = `${r.left + r.width / 2}px`;
        menu.style.top = `${Math.max(8, r.top - 12)}px`;
        menu.style.transform = 'translate(-50%, -100%)';
      } else {
        hide(menu);
      }
      group.classList.toggle('active', opening);
    }, true);

    // Directly handle shape choices.
    document.addEventListener('pointerup', (e) => {
      const item = e.target.closest?.('#shapes-popover .tool[data-tool]');
      if (!item) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      activateTool(item.dataset.tool, item);
    }, true);
  }

  // ---------------------------------------------------------
  // INSTANT: hard override
  // ---------------------------------------------------------
  const instantMenus = {
    root: [
      ['✏️','Stylus Tools','stylus'],
      ['🔷','Shapes','shapes'],
      ['🗑️','Delete','delete'],
      ['📝','Sticky Notes','sticky'],
      ['🧠','Mind Map','mindmap'],
      ['➕','Add Page','page'],
      ['🎨','Settings','settings'],
      ['🌐','Browser','browser']
    ],
    stylus: [
      ['🖊️','Pen','pen'], ['🌈','Rainbow Pen','marker'],
      ['🟨','Highlighter','highlighter'], ['🇨🇳','Chinese Pen','chinese'],
      ['T','Text Pen','textpen'], ['✨','Magic Pen','glitter']
    ],
    shapes: [
      ['／','Line','line'], ['◯','Circle','circle'], ['▭','Rectangle','rect'],
      ['△','Triangle','triangle'], ['⬠','Pentagon','pentagon'], ['⬡','Hexagon','hexagon'],
      ['⬢','Heptagon','heptagon'], ['🛑','Octagon','octagon'],
      ['🛢️','Cylinder','cylinder'], ['🧊','Cube','cube'], ['▱','Cuboid','cuboid']
    ]
  };

  const validInstantTools = new Set(
    [...instantMenus.stylus, ...instantMenus.shapes].map(x => x[2])
  );

  function instantClose(host, ring, core) {
    ring.classList.add('hidden');
    ring.replaceChildren();
    core.classList.remove('open');
    host.dataset.openxLevel = 'root';
  }

  function instantActivateTool(tool) {
    try {
      if (typeof currentTool !== 'undefined') currentTool = tool;
      if (typeof toolColors !== 'undefined' && typeof currentColor !== 'undefined') {
        currentColor = toolColors[tool] || currentColor || '#000000';
      }
      if (typeof toolSizes !== 'undefined' && typeof currentSize !== 'undefined') {
        currentSize = toolSizes[tool] || currentSize || 3;
      }
      if (typeof mainColorPicker !== 'undefined' && mainColorPicker && typeof currentColor !== 'undefined') {
        mainColorPicker.value = currentColor;
      }
      if (typeof updateSizePreview === 'function') updateSizePreview();
      if (typeof updateToolIcons === 'function') updateToolIcons();
      if (typeof redrawBoard === 'function') redrawBoard();
    } catch (err) {
      console.warn('[OpenX UI Repair] Instant tool fallback:', err);
    }

    const sub = document.querySelector(`.horizontal-popover .tool[data-tool="${CSS.escape(tool)}"]`);
    if (sub) {
      sub.dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true, cancelable: true, pointerType: 'mouse',
        clientX: 0, clientY: 0
      }));
    }
  }

  function instantAction(key, host, ring, core) {
    if (validInstantTools.has(key)) {
      instantActivateTool(key);
      instantClose(host, ring, core);
      return;
    }

    if (key === 'delete') {
      try {
        if (typeof shapes !== 'undefined') {
          shapes = [];
          if (typeof selectedShapes !== 'undefined') selectedShapes = [];
          if (typeof lassoBox !== 'undefined') lassoBox = null;
          if (typeof selectionResizeState !== 'undefined') selectionResizeState = null;
          if (typeof resizeShape !== 'undefined') resizeShape = null;
          if (typeof isDragging !== 'undefined') isDragging = false;
          if (typeof isResizing !== 'undefined') isResizing = false;
          if (typeof saveState === 'function') saveState();
          if (typeof syncCurrentPage === 'function') syncCurrentPage();
          if (typeof redrawBoard === 'function') redrawBoard();
        }
        if (typeof currentTool !== 'undefined') currentTool = 'select';
      } catch (err) {
        console.warn('[OpenX UI Repair] Instant delete fallback:', err);
      }
      instantClose(host, ring, core);
      return;
    }

    if (key === 'sticky') { $('moreSticky')?.click(); instantClose(host, ring, core); return; }
    if (key === 'page') { $('btnAddPage')?.click(); instantClose(host, ring, core); return; }
    if (key === 'mindmap') {
      document.querySelector('[data-openx-mindmap]')?.click();
      instantClose(host, ring, core);
      return;
    }
    if (key === 'settings') {
      $('openxThemeMenuBtn')?.click();
      instantClose(host, ring, core);
      return;
    }
    if (key === 'browser') {
      // Use the existing browser action from the original Instant implementation if exposed,
      // otherwise try the More menu browser action.
      const browserAction = document.querySelector('[data-tool="browser"], [data-openx-browser]');
      browserAction?.click();
      instantClose(host, ring, core);
    }
  }

  function renderInstant(host, ring, core, level) {
    ring.classList.add('hidden');
    ring.replaceChildren();

    const items = instantMenus[level] || instantMenus.root;
    const radius = level === 'root' ? 150 : 132;

    if (level !== 'root') {
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'openx-instant-item back';
      back.style.setProperty('--pos', 'translate(0px,0px)');
      back.innerHTML = '<i>↩</i><span>Back</span>';
      back.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); });
      back.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        host.dataset.openxLevel = 'root';
        renderInstant(host, ring, core, 'root');
      });
      ring.appendChild(back);
    }

    const actualItems = level === 'root' ? items : items;

    actualItems.forEach((item, i) => {
      const angle = -Math.PI / 2 + (Math.PI * 2 * i / actualItems.length);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'openx-instant-item';
      b.style.setProperty('--pos', `translate(${x}px,${y}px)`);
      b.innerHTML = `<i>${item[0]}</i><span>${item[1]}</span>`;

      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
      });

      b.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        if (item[2] === 'stylus' || item[2] === 'shapes') {
          host.dataset.openxLevel = item[2];
          renderInstant(host, ring, core, item[2]);
          return;
        }
        instantAction(item[2], host, ring, core);
      });

      ring.appendChild(b);
    });

    ring.classList.remove('hidden');
    core.classList.add('open');
  }

  function bindInstant() {
    const host = $('openxInstant');
    const core = $('openxInstantCore');
    const ring = $('openxInstantRing');
    if (!host || !core || !ring || core.dataset.openxRepair === '1') return;
    core.dataset.openxRepair = '1';

    host.style.zIndex = '2147483646';
    host.style.pointerEvents = 'auto';
    core.style.pointerEvents = 'auto';
    core.type = 'button';
    core.setAttribute('aria-label', 'Instant');

    // Force consistent geometry, but preserve existing visual styling.
    host.style.position = 'fixed';
    host.style.left = '50%';
    host.style.top = '50%';
    host.style.transform = 'translate(-50%, -50%)';

    ring.style.position = 'absolute';
    ring.style.left = '50%';
    ring.style.top = '50%';
    ring.style.width = '0';
    ring.style.height = '0';
    ring.style.overflow = 'visible';
    ring.style.zIndex = '5';
    ring.style.transform = 'none';

    // Fully own pointer interaction. The legacy Instant handler calls
    // preventDefault() on pointerdown and then waits for click; on some
    // browsers that suppresses click entirely. We therefore handle tap/drag
    // directly with pointer events in the capture phase.
    let dragPointerId = null;
    let dragStartX = 0, dragStartY = 0;
    let dragBaseX = 0, dragBaseY = 0;
    let dragMoved = false;

    const center = () => {
      const r = host.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    const moveHost = (x, y) => {
      const radius = ring.classList.contains('hidden') ? 72 : 205;
      const pad = 10;
      const nx = Math.max(radius + pad, Math.min(window.innerWidth - radius - pad, x));
      const ny = Math.max(radius + pad, Math.min(window.innerHeight - radius - pad, y));
      host.style.left = `${nx}px`;
      host.style.top = `${ny}px`;
      host.style.transform = 'translate(-50%, -50%)';
    };

    core.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopImmediatePropagation();

      const c = center();
      dragPointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragBaseX = c.x;
      dragBaseY = c.y;
      dragMoved = false;
      try { core.setPointerCapture(e.pointerId); } catch (_) {}
    }, true);

    core.addEventListener('pointermove', (e) => {
      if (dragPointerId !== e.pointerId) return;
      e.preventDefault();
      e.stopImmediatePropagation();

      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 5) dragMoved = true;
      if (dragMoved) moveHost(dragBaseX + dx, dragBaseY + dy);
    }, true);

    core.addEventListener('pointerup', (e) => {
      if (dragPointerId !== e.pointerId) return;
      e.preventDefault();
      e.stopImmediatePropagation();

      const wasMoved = dragMoved;
      dragPointerId = null;
      try { core.releasePointerCapture(e.pointerId); } catch (_) {}

      if (wasMoved) {
        dragMoved = false;
        return;
      }

      if (ring.classList.contains('hidden')) {
        host.dataset.openxLevel = 'root';
        renderInstant(host, ring, core, 'root');
      } else {
        instantClose(host, ring, core);
      }
      dragMoved = false;
    }, true);

    core.addEventListener('pointercancel', (e) => {
      if (dragPointerId !== e.pointerId) return;
      dragPointerId = null;
      dragMoved = false;
      try { core.releasePointerCapture(e.pointerId); } catch (_) {}
    }, true);
  }

  function init() {
    bindShapes();
    bindInstant();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  // In case another module recreates a menu after startup.
  const observer = new MutationObserver(() => {
    bindShapes();
    bindInstant();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
