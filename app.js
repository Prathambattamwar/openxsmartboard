// OpenX Smartboard - simple ordered loader
// This file is intentionally tiny. It loads the split files as classic scripts
// so all legacy top-level let/const/function declarations share one scope.

const FIREBASE_APP = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js';
const FIREBASE_AUTH = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js';
const FIREBASE_FIRESTORE = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js';

async function loadOpenX() {
    const [firebaseApp, firebaseAuth, firebaseFirestore] = await Promise.all([
        import(FIREBASE_APP),
        import(FIREBASE_AUTH),
        import(FIREBASE_FIRESTORE)
    ]);

    window.__OPENX_FIREBASE_APP__ = firebaseApp;
    window.__OPENX_FIREBASE_AUTH__ = firebaseAuth;
    window.__OPENX_FIREBASE_FIRESTORE__ = firebaseFirestore;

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
        await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.async = false;
            s.onload = resolve;
            s.onerror = () => reject(new Error('Failed to load ' + src));
            document.head.appendChild(s);
        });
    }

    console.log('[OpenX] All split JS files loaded.');
}

loadOpenX().catch(err => {
    console.error('[OpenX] Startup failed:', err);
    alert('OpenX failed to start. Check the browser console for details.');
});
