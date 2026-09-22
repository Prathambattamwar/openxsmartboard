/* =========================================================
   OpenX Smartboard — instant-hub.js
   The Instant radial hub with Stylus/Shapes submenus,
   the Tool Settings palette and the in-app OpenX Browser.

   Depends on: state.js, canvas-engine.js, more-utilities.js
   ========================================================= */
import { S, toolColors, toolSizes, toolMaxSizes } from './state.js';

(() => {
  function initInstant() {
    const host = document.getElementById('openxInstant');
    const core = document.getElementById('openxInstantCore');
    const ring = document.getElementById('openxInstantRing');
    if (!host || !core || !ring || host.dataset.ready === '1') return;
    host.dataset.ready = '1';

    const menus = {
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
        ['🖊️','Pen','pen'],
        ['🌈','Rainbow Pen','marker'],
        ['🟨','Highlighter','highlighter'],
        ['🇨🇳','Chinese Pen','chinese'],
        ['T','Text Pen','textpen'],
        ['✨','Magic Pen','glitter']
      ],
      shapes: [
        ['／','Line','line'],
        ['◯','Circle','circle'],
        ['▭','Rectangle','rect'],
        ['△','Triangle','triangle'],
        ['⬠','Pentagon','pentagon'],
        ['⬡','Hexagon','hexagon'],
        ['⬢','Heptagon','heptagon'],
        ['🛑','Octagon','octagon'],
        ['🛢️','Cylinder','cylinder'],
        ['🧊','Cube','cube'],
        ['▱','Cuboid','cuboid']
      ]
    };

    const allTools = new Set([
      'pen','marker','highlighter','chinese','textpen','glitter',
      'line','circle','rect','triangle','pentagon','hexagon','heptagon','octagon',
      'cylinder','cube','cuboid'
    ]);

    let level = 'root';
    let dragging = false;
    let moved = false;
    let sx = 0, sy = 0, bx = 0, by = 0;

    function clampPosition(x, y) {
      const isOpen = core.classList.contains('open');
      const r = isOpen ? 155 : 42;
      const pad = 8;
      x = Math.max(r + pad, Math.min(window.innerWidth - r - pad, x));
      y = Math.max(r + pad, Math.min(window.innerHeight - r - pad, y));
      host.style.setProperty('left', x + 'px', 'important');
      host.style.setProperty('top', y + 'px', 'important');
      host.style.setProperty('transform', 'none', 'important');
    }

    function currentCenter() {
      const rect = host.getBoundingClientRect();
      return { x: rect.left, y: rect.top };
    }

    function closeFloatingPanels() {
      document.getElementById('openxInstantSettings')?.classList.remove('show');
      document.getElementById('openxInstantBrowser')?.classList.remove('show');
    }

    function closeMenu() {
      ring.classList.add('hidden');
      ring.innerHTML = '';
      core.classList.remove('open');
      level = 'root';
    }

    function selectRealTool(tool) {
      const subButton = document.querySelector(`.horizontal-popover .tool[data-tool="${tool}"]`);
      if (subButton) {
        subButton.dispatchEvent(new PointerEvent('pointerdown', {
          bubbles: true, cancelable: true, pointerType: 'mouse', clientX: 0, clientY: 0
        }));
      }

      if (typeof window.currentTool !== 'undefined') {
        window.currentTool = tool;
        window.currentColor = toolColors[tool] || window.currentColor || '#000000';
        window.currentSize  = toolSizes[tool]  || window.currentSize  || 3;
        const mainColorPicker = document.getElementById('colorPicker');
        if (mainColorPicker) mainColorPicker.value = window.currentColor;
        if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
        if (typeof window.updateToolIcons === 'function') window.updateToolIcons();
      }

      const toolbarTool = document.querySelector(`.tool[data-tool="${tool}"]:not(.horizontal-popover .tool)`);
      if (toolbarTool) {
        document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
        toolbarTool.classList.add('active');
      }
    }

    function createSettingsPanel() {
      let panel = document.getElementById('openxInstantSettings');
      if (panel) return panel;

      panel = document.createElement('div');
      panel.id = 'openxInstantSettings';
      panel.className = 'openx-instant-panel';
      panel.innerHTML = `
        <div class="openx-panel-head">
          <strong>🎨 Tool Settings</strong>
          <button type="button" class="openx-panel-close" aria-label="Close">×</button>
        </div>
        <div class="openx-panel-tool">Current Tool: <b id="openxInstantCurrentTool">Pen</b></div>
        <label class="openx-panel-row">
          <span>Nib / Stroke Size</span>
          <input id="openxInstantSize" type="range" min="1" max="60" value="3">
          <b id="openxInstantSizeValue">3px</b>
        </label>
        <label class="openx-panel-row">
          <span>Colour</span>
          <input id="openxInstantColor" type="color" value="#000000">
        </label>
        <div class="openx-panel-colors">
          ${['#000000','#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#a855f7','#ec4899','#ffffff']
            .map(c => `<button type="button" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}
        </div>
      `;
      document.body.appendChild(panel);

      panel.querySelector('.openx-panel-close').addEventListener('click', () => panel.classList.remove('show'));

      const sizeInput = panel.querySelector('#openxInstantSize');
      const sizeValue = panel.querySelector('#openxInstantSizeValue');
      sizeInput.addEventListener('input', () => {
        if (!window.currentTool || window.currentTool === 'select') return;
        const max = toolMaxSizes[window.currentTool] || 60;
        const value = Math.max(1, Math.min(max, parseInt(sizeInput.value, 10) || 1));
        if (typeof window.setToolSize === 'function') window.setToolSize(window.currentTool, value);
        else toolSizes[window.currentTool] = value;
        window.currentSize = toolSizes[window.currentTool] || value;
        sizeValue.textContent = `${window.currentSize}px`;
        if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
      });

      const colorInput = panel.querySelector('#openxInstantColor');
      colorInput.addEventListener('input', () => {
        if (!window.currentTool || window.currentTool === 'select' || window.currentTool === 'eraser') return;
        window.currentColor = colorInput.value;
        toolColors[window.currentTool] = window.currentColor;
        const mainColorPicker = document.getElementById('colorPicker');
        if (mainColorPicker) mainColorPicker.value = window.currentColor;
        if (typeof window.updateToolIcons === 'function') window.updateToolIcons();
        if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
      });

      panel.querySelectorAll('[data-color]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!window.currentTool || window.currentTool === 'select' || window.currentTool === 'eraser') return;
          const color = btn.dataset.color;
          colorInput.value = color;
          window.currentColor = color;
          toolColors[window.currentTool] = color;
          const mainColorPicker = document.getElementById('colorPicker');
          if (mainColorPicker) mainColorPicker.value = color;
          if (typeof window.updateToolIcons === 'function') window.updateToolIcons();
          if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
        });
      });

      return panel;
    }

    function openSettings() {
      const panel = createSettingsPanel();
      const center = currentCenter();
      const currentName = (window.currentTool || 'pen')
        .replace('marker', 'Rainbow Pen')
        .replace('textpen', 'Text Pen')
        .replace('glitter', 'Magic Pen');
      panel.querySelector('#openxInstantCurrentTool').textContent = currentName.charAt(0).toUpperCase() + currentName.slice(1);

      const max = toolMaxSizes[window.currentTool] || 60;
      const value = toolSizes[window.currentTool] || window.currentSize || 3;
      const sizeInput = panel.querySelector('#openxInstantSize');
      sizeInput.max = max;
      sizeInput.value = Math.min(max, value);
      panel.querySelector('#openxInstantSizeValue').textContent = `${value}px`;

      const colorInput = panel.querySelector('#openxInstantColor');
      colorInput.value = toolColors[window.currentTool] || window.currentColor || '#000000';
      colorInput.disabled = (window.currentTool === 'eraser' || window.currentTool === 'select');

      panel.style.left = `${Math.min(window.innerWidth - 360, Math.max(10, center.x + 70))}px`;
      panel.style.top = `${Math.min(window.innerHeight - 270, Math.max(10, center.y - 110))}px`;
      panel.classList.add('show');
    }

    function createBrowserPanel() {
      let panel = document.getElementById('openxInstantBrowser');
      if (panel) return panel;

      panel = document.createElement('div');
      panel.id = 'openxInstantBrowser';
      panel.className = 'openx-browser-panel';
      panel.innerHTML = `
        <div class="openx-browser-head">
          <strong>🌐 OpenX Browser</strong>
          <button type="button" class="openx-browser-close" aria-label="Close browser">×</button>
        </div>
        <form class="openx-browser-search">
          <input type="text" placeholder="Search the web..." autocomplete="off">
          <button type="submit">Search</button>
        </form>
        <div class="openx-browser-status">Search stays inside OpenX.</div>
        <div class="openx-browser-results">
          <div class="openx-browser-home">
            <div class="openx-browser-home-icon">🌐</div>
            <h2>OpenX Browser</h2>
            <p>Search for information and read the answer directly inside your OpenX Smartboard.</p>
          </div>
        </div>
      `;
      document.body.appendChild(panel);

      panel.querySelector('.openx-browser-close').addEventListener('click', () => panel.classList.remove('show'));
      const input = panel.querySelector('input');
      const status = panel.querySelector('.openx-browser-status');
      const results = panel.querySelector('.openx-browser-results');

      const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const linkify = (url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>` : '';

      async function searchInsideOpenX(query) {
        const q = query.trim();
        if (!q) return;
        status.textContent = `Searching inside OpenX: ${q}`;
        results.innerHTML = `<div class="openx-browser-loading"><div class="openx-browser-spinner"></div><b>Searching…</b><span>Getting answers without leaving your Smartboard.</span></div>`;

        let ddg = null, wiki = null;
        try {
          const [ddgRes, wikiRes] = await Promise.allSettled([
            fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`),
            fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*&srlimit=6`)
          ]);
          if (ddgRes.status === 'fulfilled' && ddgRes.value.ok) ddg = await ddgRes.value.json();
          if (wikiRes.status === 'fulfilled' && wikiRes.value.ok) wiki = await wikiRes.value.json();
        } catch (err) {
          console.warn('OpenX in-app search error:', err);
        }

        const answer = ddg?.AbstractText || ddg?.Answer || '';
        const answerSource = ddg?.AbstractURL || ddg?.AbstractSource || '';
        const related = [];
        const collectRelated = (items) => (items || []).forEach(item => {
          if (item?.Topics) collectRelated(item.Topics);
          else if (item?.Text) related.push(item);
        });
        collectRelated(ddg?.RelatedTopics);
        const wikiItems = wiki?.query?.search || [];

        let html = '';
        if (answer) {
          html += `<section class="openx-browser-answer"><div class="openx-browser-badge">INSTANT ANSWER</div><h2>${esc(ddg?.Heading || q)}</h2><p>${esc(answer)}</p>${answerSource ? `<div class="openx-browser-source">${linkify(answerSource)}</div>` : ''}</section>`;
        }
        if (related.length) {
          html += `<section class="openx-browser-section"><h3>Related results</h3>`;
          related.slice(0, 6).forEach(item => {
            html += `<article class="openx-browser-result-card"><p>${esc(item.Text)}</p>${item.FirstURL ? linkify(item.FirstURL) : ''}</article>`;
          });
          html += `</section>`;
        }
        if (wikiItems.length) {
          html += `<section class="openx-browser-section"><h3>Knowledge results</h3>`;
          wikiItems.forEach(item => {
            const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`;
            html += `<article class="openx-browser-result-card"><h4>${esc(item.title)}</h4><p>${item.snippet || 'Open this result for more information.'}</p>${linkify(url)}</article>`;
          });
          html += `</section>`;
        }
        if (!html) {
          html = `<div class="openx-browser-empty"><div>🔎</div><h2>No in-app answer found</h2><p>Try a more specific search. The OpenX Browser keeps search answers inside the Smartboard whenever a public answer source is available.</p></div>`;
        }
        results.innerHTML = html;
        status.textContent = `Results for: ${q}`;
      }

      panel.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        searchInsideOpenX(input.value);
      });
      return panel;
    }

    function openBrowser() {
      const panel = createBrowserPanel();
      panel.classList.add('show');
      setTimeout(() => panel.querySelector('input').focus(), 0);
    }

    function performAction(key) {
      if (allTools.has(key)) { selectRealTool(key); return; }

      if (key === 'delete') {
        if (S.shapes.length > 0) {
          S.shapes = [];
          S.selectedShapes = [];
          S.lassoBox = null;
          S.isDragging = false;
          S.isResizing = false;
          S.resizeShape = null;
          S.selectionResizeState = null;
          const menu = document.getElementById('floatingSelectionMenu');
          if (menu) menu.style.display = 'none';
          window.saveState?.();
          window.redrawBoard?.();
        }
        window.currentTool = 'select';
        return;
      }
      if (key === 'sticky') { document.getElementById('moreSticky')?.click(); return; }
      if (key === 'page')   { document.getElementById('btnAddPage')?.click(); return; }
      if (key === 'mindmap') { document.querySelector('[data-openx-mindmap]')?.click(); return; }
      if (key === 'settings') { openSettings(); return; }
      if (key === 'browser')  { openBrowser(); }
    }

    function renderMenu() {
      ring.classList.add('hidden');
      ring.replaceChildren();
      const items = menus[level] || menus.root;
      const radius = level === 'root' ? 122 : 112;

      items.forEach((item, i) => {
        const angle = -Math.PI / 2 + (Math.PI * 2 * i / items.length);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'openx-instant-item';
        b.style.setProperty('--pos', `translate(${x}px,${y}px)`);
        b.innerHTML = `<i>${item[0]}</i><span>${item[1]}</span>`;

        b.addEventListener('pointerdown', e => e.stopPropagation());
        b.addEventListener('click', e => {
          e.preventDefault(); e.stopPropagation();
          if (item[2] === 'stylus' || item[2] === 'shapes') { level = item[2]; renderMenu(); return; }
          performAction(item[2]);
          if (item[2] !== 'settings' && item[2] !== 'browser') closeMenu();
        });

        ring.appendChild(b);
      });

      if (level !== 'root') {
        const back = document.createElement('button');
        back.type = 'button';
        back.className = 'openx-instant-item openx-instant-back';
        back.style.setProperty('--pos', 'translate(0px,0px)');
        back.innerHTML = '<i>↩</i><span>Back</span>';
        back.addEventListener('click', e => {
          e.preventDefault(); e.stopPropagation();
          level = 'root'; renderMenu();
        });
        ring.appendChild(back);
      }

      ring.classList.remove('hidden');
      core.classList.add('open');
    }

    core.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (moved) { moved = false; return; }
      closeFloatingPanels();
      if (ring.classList.contains('hidden')) {
        level = 'root';
        renderMenu();
        const c = currentCenter();
        clampPosition(c.x, c.y);
      } else {
        closeMenu();
        const c = currentCenter();
        clampPosition(c.x, c.y);
      }
    });

    let activePointerId = null;
    core.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();
      dragging = true; moved = false;
      activePointerId = e.pointerId;
      sx = e.clientX; sy = e.clientY;
      const c = currentCenter();
      bx = c.x; by = c.y;
      core.setPointerCapture?.(e.pointerId);
    });

    function moveInstantHub(e) {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 4) moved = true;
      if (moved) clampPosition(bx + dx, by + dy);
    }
    core.addEventListener('pointermove', moveInstantHub);
    window.addEventListener('pointermove', moveInstantHub, { passive: false });

    function endDrag(e) {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      dragging = false;
      activePointerId = null;
      try { core.releasePointerCapture?.(e.pointerId); } catch (_) {}
      if (moved) setTimeout(() => { moved = false; }, 0);
    }
    core.addEventListener('pointerup', endDrag);
    core.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    document.addEventListener('pointerdown', e => {
      if (!host.contains(e.target) &&
          !document.getElementById('openxInstantSettings')?.contains(e.target) &&
          !document.getElementById('openxInstantBrowser')?.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      const c = currentCenter();
      clampPosition(c.x, c.y);
    });

    clampPosition(66, window.innerHeight * 0.5);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initInstant, { once: true });
  else initInstant();
})();