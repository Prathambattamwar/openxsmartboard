// OpenX Smartboard - resilient ordered loader
// Loads Firebase when available, but does NOT block the rest of the Smartboard UI
// if a CDN/network error occurs in authentication dependencies.

const FIREBASE_APP = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js';
const FIREBASE_AUTH = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js';
const FIREBASE_FIRESTORE = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js';

const OPENX_BUILD = '20260917-buttons-fix-v1';

async function importFirebaseSafely() {
    const results = await Promise.allSettled([
        import(FIREBASE_APP),
        import(FIREBASE_AUTH),
        import(FIREBASE_FIRESTORE)
    ]);

    const [firebaseApp, firebaseAuth, firebaseFirestore] = results;

    if (
        firebaseApp.status === 'fulfilled' &&
        firebaseAuth.status === 'fulfilled' &&
        firebaseFirestore.status === 'fulfilled'
    ) {
        window.__OPENX_FIREBASE_APP__ = firebaseApp.value;
        window.__OPENX_FIREBASE_AUTH__ = firebaseAuth.value;
        window.__OPENX_FIREBASE_FIRESTORE__ = firebaseFirestore.value;
        return true;
    }

    console.warn('[OpenX] Firebase CDN unavailable. Auth module will be skipped, but UI modules will still load.', results);
    return false;
}

function loadClassicScript(src) {
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = `${src}?v=${encodeURIComponent(OPENX_BUILD)}`;
        s.async = false;
        s.onload = () => resolve(src);
        s.onerror = () => reject(new Error('Failed to load ' + src));
        document.head.appendChild(s);
    });
}

async function loadOpenX() {
    const firebaseReady = await importFirebaseSafely();

    const files = [
        './01-auth-profile.js',
        './02-canvas-engine.js',
        './03-simulations.js',
        './04-geometry.js',
        './05-more-utilities.js',
        './06-import-export.js',
        './07-instant-hub.js',
        './08-final-actions.js'
    ];

    for (const src of files) {
        // 01-auth-profile directly requires the Firebase modules.
        // Do not execute it when Firebase could not be initialized.
        if (src === './01-auth-profile.js' && !firebaseReady) {
            console.warn('[OpenX] Skipping auth module because Firebase is unavailable.');
            continue;
        }

        try {
            await loadClassicScript(src);
        } catch (err) {
            // One broken optional module must not prevent later repair/UI modules.
            console.error('[OpenX] Module load failed:', src, err);
        }
    }

    console.log('[OpenX] Smartboard modules loaded.');
}

loadOpenX().catch(err => {
    console.error('[OpenX] Startup failed:', err);
});
