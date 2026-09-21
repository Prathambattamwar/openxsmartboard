/* OpenX Smartboard — split app.js loader.
   Executes every split part as ONE ES module in the original source order.
   The code inside the parts is not rewritten.
*/
(async () => {
    const parts = [
        './01-auth-license-ocr.js',
        './02-canvas-translate.js',
        './03-import-export-engine.js',
        './04-pen-selection-sticky.js',
        './05-simulations-sketchfab.js',
        './06-geometry-instruments.js',
        './07-menus-colors.js',
        './08-floating-utilities-mindmap.js',
        './09-ai-import-export-theme.js',
        './10-clean-ui-rebuild.js',
        './11-instant-radial-hub.js',
        './12-action-highlighter.js'
    ];

    function installToolbarButtonFix() {
        if (document.documentElement.dataset.openxToolbarFix === '1') return;
        const moreBtn = document.getElementById('btnMore');
        const moreMenu = document.getElementById('moreDropdownMenu');
        const shapesBtn = document.getElementById('btnShapesGroup');
        const shapesMenu = document.getElementById('shapes-popover');
        const stylusMenu = document.getElementById('stylus-popover');
        if (!moreBtn && !shapesBtn) return;
        document.documentElement.dataset.openxToolbarFix = '1';

        const show = (el, fallbackDisplay) => {
            if (!el) return;
            el.classList.remove('hidden');
            el.style.removeProperty('display');
            el.style.setProperty('z-index', '1000000', 'important');
            el.style.setProperty('pointer-events', 'auto', 'important');
            if (getComputedStyle(el).display === 'none') {
                el.style.setProperty('display', fallbackDisplay, 'important');
            }
        };
        const hide = (el) => {
            if (!el) return;
            el.classList.add('hidden');
            el.style.setProperty('display', 'none', 'important');
        };
        const closeGroups = () => {
            hide(moreMenu);
            hide(shapesMenu);
            hide(stylusMenu);
        };

        // Own only the two group-button clicks in the capture phase.
        // No pointerdown preventDefault is used, so the browser still emits click.
        document.addEventListener('click', (event) => {
            const target = event.target instanceof Element ? event.target : null;
            if (!target) return;

            if (moreBtn && target.closest('#btnMore')) {
                event.preventDefault();
                event.stopImmediatePropagation();
                const opening = !moreMenu || moreMenu.classList.contains('hidden') || getComputedStyle(moreMenu).display === 'none';
                closeGroups();
                if (opening) show(moreMenu, 'block');
                return;
            }

            if (shapesBtn && target.closest('#btnShapesGroup')) {
                event.preventDefault();
                event.stopImmediatePropagation();
                const opening = !shapesMenu || shapesMenu.classList.contains('hidden') || getComputedStyle(shapesMenu).display === 'none';
                closeGroups();
                if (opening) {
                    show(shapesMenu, 'flex');
                    shapesBtn.classList.add('active');
                }
                return;
            }

            if (moreMenu && target.closest('#moreDropdownMenu')) return;
            if (shapesMenu && target.closest('#shapes-popover')) return;
            closeGroups();
        }, true);

        [moreBtn, shapesBtn].filter(Boolean).forEach((btn) => {
            btn.style.setProperty('pointer-events', 'auto', 'important');
            btn.style.setProperty('position', 'relative', 'important');
            btn.style.setProperty('z-index', '1000001', 'important');
        });
    }

    // Install immediately: index.html loads this module at the bottom of the page,
    // so the toolbar elements already exist. This also protects the buttons while
    // the split files are still being fetched/initialized.
    installToolbarButtonFix();

    try {
        const responses = await Promise.all(parts.map(async (src) => {
            const partUrl = new URL(src, import.meta.url);
            const response = await fetch(partUrl, { cache: 'no-cache' });
            if (!response.ok) {
                throw new Error(`Failed to load ${src}: HTTP ${response.status}`);
            }
            return response.text();
        }));

        const combinedSource = responses.join('\n');
        const blob = new Blob([combinedSource], { type: 'text/javascript' });
        const blobUrl = URL.createObjectURL(blob);

        try {
            await import(blobUrl);
        } finally {
            URL.revokeObjectURL(blobUrl);
        }

        installToolbarButtonFix();
    } catch (error) {
        console.error('OpenX Smartboard split loader failed:', error);
        // Keep these two buttons available even if a later feature throws at startup.
        try {
            installToolbarButtonFix();
        } catch (toolbarFixError) {
            console.error('OpenX toolbar button fix failed:', toolbarFixError);
        }
        const box = document.createElement('pre');
        box.style.cssText = [
            'position:fixed', 'inset:20px', 'z-index:2147483647', 'padding:20px',
            'overflow:auto', 'background:#111', 'color:#ffb4b4', 'border:1px solid #633',
            'border-radius:12px', 'font:14px/1.5 monospace', 'white-space:pre-wrap'
        ].join(';');
        box.textContent =
            'OpenX Smartboard could not load the split JavaScript.\n\n' +
            (error?.stack || error?.message || String(error));
        document.body.appendChild(box);
    }
})();
