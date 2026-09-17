// ===== GLOBAL ACTION BUTTON HIGHLIGHTER =====
(() => {
    // Aapke saare tools aur action buttons ki list
    const allBoardButtons = [
        'btnOpenProfile', 'btnMainMenu', 'btnAppExit', 
        'btnSelect', 'btnStylusGroup', 'btnShapesGroup', 'btnEraserMenu', 
        'btnGeometryTools', 'btnOpenSimulations', 
        'btnUndo', 'btnRedo', 'btnMainExport', 'btnMore', 
        'btnPrevPage', 'btnNextPage', 'btnAddPage'
    ];

    allBoardButtons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            // Click (pointerdown) hone par ye logic chalega
            btn.addEventListener('pointerdown', () => {
                
                // 1. Pehle list mein maujood saare buttons se 'active' background hatao
                allBoardButtons.forEach(btnId => {
                    const b = document.getElementById(btnId);
                    if (b) b.classList.remove('active');
                });
                
                // 2. Ab sirf usi button par 'active' lagao jispar aapne click kiya hai
                btn.classList.add('active');
            });
        }
    });
});

// =========================================================
// OPENX BUTTON REPAIR — Shapes / More / Instant
// This runs last so it can recover the controls even when a
// previous optional split module did not bind its listeners.
// =========================================================
(() => {
    const ready = () => {
        // --- Shapes + More: one capture-level handler ---
        if (!document.documentElement.dataset.openxPrimaryButtonsRepair) {
            document.documentElement.dataset.openxPrimaryButtonsRepair = '1';

            document.addEventListener('click', (e) => {
                const shapesBtn = e.target.closest?.('#btnShapesGroup');
                const moreBtn = e.target.closest?.('#btnMore');

                if (!shapesBtn && !moreBtn) return;

                e.preventDefault();
                e.stopImmediatePropagation();

                const shapesMenu = document.getElementById('shapes-popover');
                const moreMenu = document.getElementById('moreDropdownMenu');

                // Close unrelated menus first.
                document.getElementById('exportDropdownMenu')?.classList.add('hidden');
                document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');

                if (moreBtn) {
                    shapesMenu?.classList.add('hidden');
                    const willOpen = moreMenu?.classList.contains('hidden');
                    if (moreMenu) {
                        moreMenu.classList.toggle('hidden', !willOpen);
                        moreMenu.style.zIndex = '2147483000';
                    }
                    return;
                }

                if (shapesBtn) {
                    moreMenu?.classList.add('hidden');

                    if (typeof closePopovers === 'function') closePopovers();

                    if (shapesMenu) {
                        if (typeof positionPopover === 'function') {
                            positionPopover(shapesMenu, shapesBtn);
                        } else {
                            shapesMenu.classList.toggle('hidden');
                        }
                        shapesMenu.style.zIndex = '2147483000';
                    }
                }
            }, true);
        }

        // --- Instant: use the real module when it initialized successfully.
        // Otherwise create a small functional fallback for tool access.
        const instantHost = document.getElementById('openxInstant');
        const instantCore = document.getElementById('openxInstantCore');
        const instantRing = document.getElementById('openxInstantRing');

        if (
            instantHost &&
            instantCore &&
            instantRing &&
            !instantHost.dataset.ready &&
            !instantHost.dataset.fallbackReady &&
            document.body.classList.contains('openx-unlocked')
        ) {
            instantHost.dataset.fallbackReady = '1';

            const menus = {
                root: [
                    ['✏️', 'Stylus Tools', 'stylus'],
                    ['🔷', 'Shapes', 'shapes'],
                    ['🗑️', 'Delete', 'delete'],
                    ['📝', 'Sticky Notes', 'sticky'],
                    ['➕', 'Add Page', 'page'],
                    ['🎨', 'Settings', 'settings']
                ],
                stylus: [
                    ['🖊️', 'Pen', 'pen'],
                    ['🌈', 'Rainbow Pen', 'marker'],
                    ['🟨', 'Highlighter', 'highlighter'],
                    ['🇨🇳', 'Chinese Pen', 'chinese'],
                    ['T', 'Text Pen', 'textpen'],
                    ['✨', 'Magic Pen', 'glitter']
                ],
                shapes: [
                    ['／', 'Line', 'line'],
                    ['◯', 'Circle', 'circle'],
                    ['▭', 'Rectangle', 'rect'],
                    ['△', 'Triangle', 'triangle'],
                    ['⬠', 'Pentagon', 'pentagon'],
                    ['⬡', 'Hexagon', 'hexagon'],
                    ['⬢', 'Heptagon', 'heptagon'],
                    ['🛑', 'Octagon', 'octagon'],
                    ['🛢️', 'Cylinder', 'cylinder'],
                    ['🧊', 'Cube', 'cube'],
                    ['▱', 'Cuboid', 'cuboid']
                ]
            };

            let level = 'root';

            const closeInstant = () => {
                instantRing.classList.add('hidden');
                instantRing.replaceChildren();
                instantCore.classList.remove('open');
                level = 'root';
            };

            const selectTool = (key) => {
                const btn = document.querySelector(`.horizontal-popover .tool[data-tool="${key}"]`);
                if (btn) {
                    btn.dispatchEvent(new PointerEvent('pointerdown', {
                        bubbles: true,
                        cancelable: true,
                        pointerType: 'mouse',
                        clientX: 0,
                        clientY: 0
                    }));
                }
                if (typeof currentTool !== 'undefined') {
                    currentTool = key;
                    currentColor = toolColors?.[key] || currentColor || '#000000';
                    currentSize = toolSizes?.[key] || currentSize || 3;
                    if (typeof updateToolIcons === 'function') updateToolIcons();
                    if (typeof updateSizePreview === 'function') updateSizePreview();
                }
            };

            const render = () => {
                instantRing.classList.add('hidden');
                instantRing.replaceChildren();

                const items = menus[level] || menus.root;
                const radius = level === 'root' ? 122 : 112;

                items.forEach((item, index) => {
                    const angle = -Math.PI / 2 + (Math.PI * 2 * index / items.length);
                    const x = Math.cos(angle) * radius;
                    const y = Math.sin(angle) * radius;

                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'openx-instant-item';
                    b.style.setProperty('--pos', `translate(${x}px,${y}px)`);
                    b.innerHTML = `<i>${item[0]}</i><span>${item[1]}</span>`;

                    b.addEventListener('click', (ev) => {
                        ev.preventDefault();
                        ev.stopPropagation();

                        if (item[2] === 'stylus' || item[2] === 'shapes') {
                            level = item[2];
                            render();
                            return;
                        }

                        if (
                            ['pen', 'marker', 'highlighter', 'chinese', 'textpen', 'glitter',
                             'line', 'circle', 'rect', 'triangle', 'pentagon', 'hexagon',
                             'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(item[2])
                        ) {
                            selectTool(item[2]);
                        } else if (item[2] === 'delete') {
                            if (typeof deleteSelectedShapes === 'function' && selectedShapes?.length) {
                                deleteSelectedShapes();
                            } else if (typeof shapes !== 'undefined' && shapes.length) {
                                shapes = [];
                                selectedShapes = [];
                                if (typeof saveState === 'function') saveState();
                                if (typeof redrawBoard === 'function') redrawBoard();
                            }
                        } else if (item[2] === 'sticky') {
                            document.getElementById('moreSticky')?.click();
                        } else if (item[2] === 'page') {
                            document.getElementById('btnAddPage')?.click();
                        } else if (item[2] === 'settings') {
                            document.querySelector('[data-openx-settings]')?.click();
                        }

                        if (item[2] !== 'settings') closeInstant();
                    });

                    instantRing.appendChild(b);
                });

                if (level !== 'root') {
                    const back = document.createElement('button');
                    back.type = 'button';
                    back.className = 'openx-instant-item openx-instant-back';
                    back.style.setProperty('--pos', 'translate(0px,0px)');
                    back.innerHTML = '<i>↩</i><span>Back</span>';
                    back.addEventListener('click', (ev) => {
                        ev.preventDefault();
                        ev.stopPropagation();
                        level = 'root';
                        render();
                    });
                    instantRing.appendChild(back);
                }

                instantRing.classList.remove('hidden');
                instantCore.classList.add('open');
            };

            instantCore.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (instantRing.classList.contains('hidden')) render();
                else closeInstant();
            });
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ready, { once: true });
    } else {
        setTimeout(ready, 0);
    }
})();
