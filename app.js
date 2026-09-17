// OpenX Smartboard — resilient ordered loader
const FIREBASE_APP = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js';
const FIREBASE_AUTH = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js';
const FIREBASE_FIRESTORE = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js';
async function loadOpenX() {
  const [firebaseApp, firebaseAuth, firebaseFirestore] = await Promise.all([import(FIREBASE_APP), import(FIREBASE_AUTH), import(FIREBASE_FIRESTORE)]);
  window.__OPENX_FIREBASE_APP__ = firebaseApp;
  window.__OPENX_FIREBASE_AUTH__ = firebaseAuth;
  window.__OPENX_FIREBASE_FIRESTORE__ = firebaseFirestore;
  const files = ['./01-auth-profile.js','./02-canvas-engine.js','./07-instant-hub.js','./03-simulations.js','./04-geometry.js','./05-more-utilities.js','./06-import-export.js','./08-final-actions.js','./09-ui-repair.js'];
  for (const src of files) {
    try {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src + '?v=instant-fixed-20260917';
        s.async = false; s.onload = resolve; s.onerror = () => reject(new Error('Failed to load ' + src));
        document.head.appendChild(s);
      });
      console.log('[OpenX] Loaded', src);
    } catch (err) { console.error('[OpenX] Non-fatal module error:', src, err); }
  }
  console.log('[OpenX] Split JS loading finished.');
}
loadOpenX().catch(err => { console.error('[OpenX] Firebase startup failed:', err); alert('OpenX failed to start. Check the browser console for details.'); });
