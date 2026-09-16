// OpenX Smartboard bootstrap / module loader
// The original monolithic app.js has been split into ordered classic-script chunks.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// Expose the Firebase modular APIs to the classic-script chunks.
Object.assign(globalThis, {
  initializeApp, getAuth, signInWithPopup, GoogleAuthProvider,
  onAuthStateChanged, signOut, getFirestore, collection, query,
  where, getDocs, doc, updateDoc, onSnapshot
});

// Dynamically-loaded chunks can finish after DOMContentLoaded. Make existing
// DOMContentLoaded handlers from the original source run immediately in that case.
const _addEventListener = document.addEventListener.bind(document);
document.addEventListener = function(type, listener, options) {
  if (type === 'DOMContentLoaded' && document.readyState !== 'loading') {
    queueMicrotask(() => {
      if (typeof listener === 'function') listener(new Event('DOMContentLoaded'));
      else if (listener && typeof listener.handleEvent === 'function') listener.handleEvent(new Event('DOMContentLoaded'));
    });
    return;
  }
  return _addEventListener(type, listener, options);
};

function loadClassicScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

try {
  await loadClassicScript('./app-core.js');
  await loadClassicScript('./app-features.js');
} catch (error) {
  console.error('OpenX Smartboard module load failed:', error);
  alert('OpenX Smartboard failed to load. Check that app-core.js and app-features.js are present.');
}
