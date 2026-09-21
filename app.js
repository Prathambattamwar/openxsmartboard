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

        /* ------------------------------------------------------------------
           FIX: DOMContentLoaded replay shim.

           app.js is a deferred module. Its dynamic `import(blobUrl)` only
           resolves after the browser has already fired DOMContentLoaded.
           Any part that uses `document.addEventListener('DOMContentLoaded',
           fn)` would register into a dead event and never run — this is what
           was breaking the More button (#btnMore) and the Shapes button
           (#btnShapesGroup), whose handlers live in 03-import-export-engine.js
           inside exactly such a listener.

           The shim intercepts those registrations and, if the DOM is already
           past the loading state, replays the callback on the next tick.
           Synchronous parts (07, 08, 09, 10, 11) that already use
           `document.readyState === 'loading'` are unaffected.
        ------------------------------------------------------------------ */
        const domReadyShim = `(function () {
            var _add = document.addEventListener.bind(document);
            document.addEventListener = function (type, listener, options) {
                if (type === 'DOMContentLoaded' && document.readyState !== 'loading') {
                    setTimeout(function () {
                        try {
                            var evt = new Event('DOMContentLoaded');
                            if (typeof listener === 'function') {
                                listener.call(document, evt);
                            } else if (listener && typeof listener.handleEvent === 'function') {
                                listener.handleEvent(evt);
                            }
                        } catch (e) {
                            console.error('DOMContentLoaded replay failed:', e);
                        }
                    }, 0);
                    return;
                }
                return _add(type, listener, options);
            };
        })();\n`;

        const combinedSource = domReadyShim + responses.join('\n');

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