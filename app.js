// --- FIREBASE AUTHENTICATION & LICENSE VALIDATION ---
//
// The application source is split by feature in ./js. It is deliberately
// evaluated as one module scope so existing shared variables and functions
// retain their original behaviour; the fragments must not be imported alone.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// Fragment downloads can finish after DOMContentLoaded. Track that case before
// loading them so original DOMContentLoaded initializers (including Shapes and
// More) are still run once after the application source has been evaluated.
let didDOMContentLoadedFire = document.readyState === 'complete';
document.addEventListener('DOMContentLoaded', () => {
  didDOMContentLoadedFire = true;
}, { once: true });

const fragmentPaths = [
  '01-auth-profile.js',
  '02-board-engine.js',
  '03-simulations.js',
  '04-geometry.js',
  '05-stylus-panel.js',
  '06-more-utilities.js',
  '07-floating-tools.js',
  '08-mind-map.js',
  '09-ai-assistant.js',
  '10-import-export.js',
  '11-theme-menu.js',
  '12-instant-hub.js',
  '13-action-highlights.js'
];

const fragments = await Promise.all(
  fragmentPaths.map(async (path) => {
    const response = await fetch(new URL(path, import.meta.url));
    if (!response.ok) throw new Error(`Unable to load ${path}: ${response.status}`);
    return response.text();
  })
);

const runApplication = new Function(
  'initializeApp', 'getAuth', 'signInWithPopup', 'GoogleAuthProvider',
  'onAuthStateChanged', 'signOut', 'getFirestore', 'collection', 'query',
  'where', 'getDocs', 'doc', 'updateDoc', 'onSnapshot',
  `"use strict";\n${fragments.join('')}\n//# sourceURL=openxsmartboard-app.js`
);

const ownAddEventListener = Object.getOwnPropertyDescriptor(document, 'addEventListener');
const nativeAddEventListener = document.addEventListener;

if (didDOMContentLoadedFire) {
  document.addEventListener = function (type, listener, options) {
    if (type !== 'DOMContentLoaded') {
      return nativeAddEventListener.call(this, type, listener, options);
    }

    queueMicrotask(() => {
      const event = new Event('DOMContentLoaded');
      if (typeof listener === 'function') listener.call(document, event);
      else listener?.handleEvent?.call(listener, event);
    });
  };
}

try {
  runApplication.call(
    undefined,
    initializeApp, getAuth, signInWithPopup, GoogleAuthProvider,
    onAuthStateChanged, signOut, getFirestore, collection, query,
    where, getDocs, doc, updateDoc, onSnapshot
  );
} finally {
  if (ownAddEventListener) Object.defineProperty(document, 'addEventListener', ownAddEventListener);
  else delete document.addEventListener;
}
