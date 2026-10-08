    // ================= OPENX INSTANT — FINAL WORKING RADIAL HUB =================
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
            ['','Pen','pen','pencil-art'],
            ['','Formula Pen','formula','formula-pen-art'],
            ['','Rainbow Pen','marker','brush-art'],
            ['','Highlighter','highlighter','highlighter-art'],
            ['','Calligraphic Pen','chinese','chinese-pen-art'],
            ['','Text Pen','textpen','textpen-art'],
            ['','Magic Pen','glitter','magic-art']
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
          'pen','formula','marker','highlighter','chinese','textpen','glitter',
          'line','circle','rect','triangle','pentagon','hexagon','heptagon','octagon',
          'cylinder','cube','cuboid'
        ]);

        let level = 'root';
        let dragging = false;
        let moved = false;
        let sx = 0, sy = 0, bx = 0, by = 0;

        function clampPosition(x, y) {
          // Dynamic boundary check: Menu open hone par 155px space le, taaki icons canvas ke bahar na jayein.
          const isOpen = core.classList.contains('open');
          const r = isOpen ? 155 : 42; 
          const pad = 8;
          
          x = Math.max(r + pad, Math.min(window.innerWidth - r - pad, x));
          y = Math.max(r + pad, Math.min(window.innerHeight - r - pad, y));
          
          // setProperty ke sath 'important' lagane se CSS ki rukawat hat jayegi aur drag smooth hoga.
          host.style.setProperty('left', x + 'px', 'important');
          host.style.setProperty('top', y + 'px', 'important');
          host.style.setProperty('transform', 'none', 'important');
        }

        function currentCenter() {
          // The Instant host is a 0×0 anchor, so its left/top are the exact hub center.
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

        // Select the REAL existing OpenX tool.
        // The original toolbar uses pointerdown listeners, not click listeners.
        function selectRealTool(tool) {
          const subButton = document.querySelector(`.horizontal-popover .tool[data-tool="${tool}"]`);
          if (subButton) {
            subButton.dispatchEvent(new PointerEvent('pointerdown', {
              bubbles: true,
              cancelable: true,
              pointerType: 'mouse',
              clientX: 0,
              clientY: 0
            }));
          }

          // Safety fallback: keep the same global drawing engine state in sync.
          if (typeof currentTool !== 'undefined') {
            currentTool = tool;
            currentColor = toolColors[tool] || currentColor || '#000000';
            currentSize = toolSizes[tool] || currentSize || 3;
            if (typeof mainColorPicker !== 'undefined' && mainColorPicker) {
              mainColorPicker.value = currentColor;
            }
            if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
            if (typeof updateToolIcons === 'function') updateToolIcons();
          }

          // Update toolbar active state without inventing a second drawing system.
          const toolbarTool = document.querySelector(`.tool[data-tool="${tool}"]:not(.horizontal-popover .tool)`);
          if (toolbarTool) {
            document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)')
              .forEach(btn => btn.classList.remove('active'));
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
              <input id="openxInstantSize" type="range" min="1" max="16" value="3">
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
            if (!currentTool || currentTool === 'select') return;
            const max = toolMaxSizes[currentTool] || 60;
            let value = Math.max(1, Math.min(max, parseInt(sizeInput.value, 10) || 1));
            if (typeof setToolSize === 'function') setToolSize(currentTool, value);
            else toolSizes[currentTool] = value;
            currentSize = toolSizes[currentTool] || value;
            sizeValue.textContent = `${currentSize}px`;
            if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
          });

          const colorInput = panel.querySelector('#openxInstantColor');
          colorInput.addEventListener('input', () => {
            if (!currentTool || currentTool === 'select' || currentTool === 'eraser') return;
            currentColor = colorInput.value;
            toolColors[currentTool] = currentColor;
            if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = currentColor;
            if (typeof updateToolIcons === 'function') updateToolIcons();
            if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
          });

          panel.querySelectorAll('[data-color]').forEach(btn => {
            btn.addEventListener('click', () => {
              if (!currentTool || currentTool === 'select' || currentTool === 'eraser') return;
              const color = btn.dataset.color;
              colorInput.value = color;
              currentColor = color;
              toolColors[currentTool] = color;
              if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = color;
              if (typeof updateToolIcons === 'function') updateToolIcons();
              if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
            });
          });

          return panel;
        }

        function openSettings() {
          const panel = createSettingsPanel();
          const center = currentCenter();
          const currentName = (currentTool || 'pen')
            .replace('formula','Formula Pen')
            .replace('marker','Rainbow Pen')
            .replace('textpen','Text Pen')
            .replace('glitter','Magic Pen');
          panel.querySelector('#openxInstantCurrentTool').textContent =
            currentName.charAt(0).toUpperCase() + currentName.slice(1);

          const max = toolMaxSizes[currentTool] || 60;
          const value = toolSizes[currentTool] || currentSize || 3;
          const sizeInput = panel.querySelector('#openxInstantSize');
          sizeInput.max = max;
          sizeInput.value = Math.min(max, value);
          panel.querySelector('#openxInstantSizeValue').textContent = `${value}px`;

          const colorInput = panel.querySelector('#openxInstantColor');
          colorInput.value = toolColors[currentTool] || currentColor || '#000000';
          colorInput.disabled = (currentTool === 'eraser' || currentTool === 'select');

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

          const esc = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
          const input = panel.querySelector('input');
          setTimeout(() => input.focus(), 0);
        }

        function performAction(key) {
          if (allTools.has(key)) {
            selectRealTool(key);
            return;
          }

          if (key === 'delete') {
            // Instant Delete always clears the ENTIRE current page in one tap.
            if (shapes.length > 0) {
              shapes = [];
              selectedShapes = [];
              lassoBox = null;
              isDragging = false;
              isResizing = false;
              resizeShape = null;
              selectionResizeState = null;
              selectionMenu.style.display = 'none';
              saveState();
              redrawBoard();
            }
            currentTool = 'select';
            return;
          }

          if (key === 'sticky') {
            document.getElementById('moreSticky')?.click();
            return;
          }

          if (key === 'page') {
            document.getElementById('btnAddPage')?.click();
            return;
          }

          if (key === 'mindmap') {
            // The Mind Map button is converted to data-openx-mindmap during initialization.
            document.querySelector('[data-openx-mindmap]')?.click();
            return;
          }

          if (key === 'settings') {
            openSettings();
            return;
          }

          if (key === 'browser') {
            openBrowser();
          }
        }

        function renderMenu() {
          // Completely remove the previous level before showing the new submenu.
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
            if (level === 'stylus') b.classList.add('openx-instant-stylus-item');
            b.style.setProperty('--pos', `translate(${x}px,${y}px)`);
            // Use the exact artwork from the main Stylus palette.
            // We clone the real DOM node so Instant and Stylus never drift apart visually.
            if (level === 'stylus') {
              const sourceArt = document.querySelector(
                `.openx-stylus-tool[data-openx-tool="${item[2]}"] .openx-tool-art`
              );
              if (sourceArt) {
                const art = sourceArt.cloneNode(true);
                art.classList.add('openx-instant-art');
                art.setAttribute('aria-hidden', 'true');
                b.appendChild(art);
              } else {
                const fallback = document.createElement('i');
                fallback.textContent = item[0];
                b.appendChild(fallback);
              }
            } else {
              const icon = document.createElement('i');
              icon.textContent = item[0];
              b.appendChild(icon);
            }

            const label = document.createElement('span');
            label.textContent = item[1];
            b.appendChild(label);

            b.addEventListener('pointerdown', e => e.stopPropagation());
            b.addEventListener('click', e => {
              e.preventDefault();
              e.stopPropagation();

              if (item[2] === 'stylus' || item[2] === 'shapes') {
                level = item[2];
                renderMenu();
                return;
              }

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
              e.preventDefault();
              e.stopPropagation();
              level = 'root';
              renderMenu();
            });
            ring.appendChild(back);
          }

          ring.classList.remove('hidden');
          core.classList.add('open');
        }

        core.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          if (moved) {
            moved = false;
            return;
          }
          closeFloatingPanels();
          if (ring.classList.contains('hidden')) {
            level = 'root';
            renderMenu(); // Ye class 'open' add karta hai
            
            // Menu open hote hi usko safe canvas bounds mein slide karne ke liye:
            const c = currentCenter();
            clampPosition(c.x, c.y); 
          } else {
            closeMenu(); // Ye class 'open' hata deta hai
            
            // Menu close hone par normal boundaries waapas set karne ke liye:
            const c = currentCenter();
            clampPosition(c.x, c.y);
          }
        });

        let activePointerId = null;
        core.addEventListener('pointerdown', e => {
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          dragging = true;
          moved = false;
          activePointerId = e.pointerId;
          sx = e.clientX;
          sy = e.clientY;
          const c = currentCenter();
          bx = c.x;
          by = c.y;
          core.setPointerCapture?.(e.pointerId);
          // Keep the menu state for the click toggle: first click opens, second click closes.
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
          // Keep the moved flag through the synthetic click so dragging never opens the menu.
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
        // Start on the left side; the old center startup position is removed.
        clampPosition(66, window.innerHeight * 0.5);
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initInstant, { once: true });
      } else {
        initInstant();
      }
    })();

