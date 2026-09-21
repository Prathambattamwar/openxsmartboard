// OpenX Smartboard — split app.js loader
// Keep this file as type=module. It loads every split part one at a time in
// the exact same order as the original app.js.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// Preserve the original top-level Firebase identifiers for all classic split parts.
globalThis.initializeApp = initializeApp;
globalThis.getAuth = getAuth;
globalThis.signInWithPopup = signInWithPopup;
globalThis.GoogleAuthProvider = GoogleAuthProvider;
globalThis.onAuthStateChanged = onAuthStateChanged;
globalThis.signOut = signOut;
globalThis.getFirestore = getFirestore;
globalThis.collection = collection;
globalThis.query = query;
globalThis.where = where;
globalThis.getDocs = getDocs;
globalThis.doc = doc;
globalThis.updateDoc = updateDoc;
globalThis.onSnapshot = onSnapshot;

const __openxBase = new URL('./', import.meta.url).href;
const __openxParts = [
  '01-text-pen-ocr.js',
  '02-firebase-auth-license.js',
  '03-license-key-ui.js',
  '04-profile-card.js',
  '05-canvas-engine.js',
  '06-board-and-menu.js',
  '07-canvas-sizing-and-tool-actions.js',
  '08-selection-and-eraser.js',
  '09-chinese-pen-and-selection.js',
  '10-simulations.js',
  '11-geometry-tools.js',
  '12-stylus-panels-and-menus.js',
  '13-floating-utilities.js',
  '14-mindmap-and-ai-chat.js',
  '15-import-export-and-theme.js',
  '16-instant-hub.js',
  '17-global-actions.js'
];

function __openxLoadClassic(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL(src, __openxBase).href;
    script.async = false;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`OpenX failed to load ${src}`));
    document.head.appendChild(script);
  });
}

for (const __openxPart of __openxParts) {
  await __openxLoadClassic(__openxPart);
}

globalThis.__openxSplitAppReady = true;
document.dispatchEvent(new CustomEvent('openx:split-app-ready'));
