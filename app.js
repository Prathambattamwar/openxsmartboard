// OpenX Smartboard split entry point.
// Firebase stays here exactly once; the two source chunks are evaluated together
// in the same execution context so the original global/lexical dependencies stay intact.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

function loadTextSync(url) {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', url, false);
  xhr.send(null);
  if (xhr.status !== 0 && (xhr.status < 200 || xhr.status >= 300)) {
    throw new Error(`Failed to load ${url}: HTTP ${xhr.status}`);
  }
  if (!xhr.responseText) throw new Error(`Empty response while loading ${url}`);
  return xhr.responseText;
}

try {
  const core = loadTextSync('./app-core.js');
  const features = loadTextSync('./app-features.js');

  // Direct eval intentionally keeps both chunks in the same module lexical
  // environment, matching the original monolithic app.js behavior.
  eval(`${core}\n\n${features}\n//# sourceURL=openx-smartboard-split.js`);
} catch (error) {
  console.error('OpenX Smartboard split application failed to load:', error);
  alert('OpenX Smartboard failed to load. Check app-core.js and app-features.js.');
}
