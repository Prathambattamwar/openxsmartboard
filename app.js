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

        // =============================================================
        // SPLIT-LOADER DOMContentLoaded SHIM
        //
        // Because the split parts are fetched asynchronously, the
        // combined module runs AFTER the browser has already fired
        // DOMContentLoaded. Any document.addEventListener('DOMContentLoaded',
        // fn) inside the parts would therefore never run, which breaks the
        // whole tool / popover / import-export / theme initialization in
        // 02-canvas-translate.js and 03-import-export-engine.js.
        //
        // This shim redirects DOMContentLoaded registrations to fire on
        // the next microtask, so the split build behaves EXACTLY like the
        // original un-split build.
        // =============================================================
        if (document.readyState !== 'loading') {
            const nativeAddEventListener = document.addEventListener.bind(document);
            document.addEventListener = function (type, listener, options) {
                if (type !== 'DOMContentLoaded') {
                    return nativeAddEventListener(type, listener, options);
                }
                Promise.resolve().then(() => {
                    try {
                        if (typeof listener === 'function') {
                            listener.call(document, new Event('DOMContentLoaded'));
                        } else if (listener && typeof listener.handleEvent === 'function') {
                            listener.handleEvent(new Event('DOMContentLoaded'));
                        }
                    } catch (err) {
                        console.error('DOMContentLoaded shim listener failed:', err);
                    }
                });
            };
        }
        // =============================================================

        const blob = new Blob([combinedSource], { type: 'text/javascript' });
        const blobUrl = URL.createObjectURL(blob);

        try {
            await import(blobUrl);
        } finally {
            URL.revokeObjectURL(blobUrl);
        }
    } catch (error) {
        console.error('OpenX Smartboard split loader failed:', error);
        const box = document.createElement('pre');
        box.style.cssText = [
            'position:fixed',
            'inset:20px',
            'z-index:2147483647',
            'padding:20px',
            'overflow:auto',
            'background:#111',
            'color:#ffb4b4',
            'border:1px solid #633',
            'border-radius:12px',
            'font:14px/1.5 monospace',
            'white-space:pre-wrap'
        ].join(';');
        box.textContent =
            'OpenX Smartboard could not load the split JavaScript.\n\n' +
            (error?.stack || error?.message || String(error));
        document.body.appendChild(box);
    }
})();