// OpenX Smartboard modular loader
// Firebase remains an ES module here; all application chunks execute as
// classic scripts in strict dependency order so their original shared
// top-level state continues to work across files.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const chunks = [
  "./app-auth-ocr.js",
  "./app-license-profile.js",
  "./app-smartboard.js",
  "./app-canvas-export.js",
  "./app-simulations.js",
  "./app-geometry.js",
  "./app-ui-utilities.js",
  "./app-instant.js"
];

function loadClassicScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

// Make the Firebase SDK functions available to the classic application chunks.
// The chunk code itself is otherwise left unchanged.
Object.assign(window, {
  initializeApp,
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  onSnapshot
});

(async () => {
  try {
    for (const chunk of chunks) {
      await loadClassicScript(chunk);
    }
    if (typeof window.openxInitCanvas === "function") {
      window.openxInitCanvas();
    }
    window.dispatchEvent(new CustomEvent("openx:app-ready"));
  } catch (error) {
    console.error("OpenX Smartboard failed to load:", error);
    const overlay = document.getElementById("authOverlay");
    if (overlay) {
      overlay.style.display = "flex";
      overlay.innerHTML = `
        <div style="color:#fff;font-family:system-ui;text-align:center;padding:30px;max-width:620px">
          <h2>OpenX Smartboard could not start</h2>
          <p style="color:#cbd5e1">A required application module failed to load. Check the browser console for details and refresh the page.</p>
        </div>`;
    }
  }
})();
