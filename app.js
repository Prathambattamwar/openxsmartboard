// ============================================================================
// OPENX SMARTBOARD — MAIN ENTRY POINT
// ============================================================================
// Logic has been split into meaningfully named files. To keep the original
// application behavior intact, this entry point loads their source and executes
// the complete source as ONE scope in the original order.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const LOGIC_FILES = [
  "./text-pen-ocr.js",
  "./auth.js",
  "./profile-card.js",
  "./canvas-core.js",
  "./pages-rough-page.js",
  "./import-export-menu.js",
  "./selection-eraser.js",
  "./drawing-renderers.js",
  "./selection-engine.js",
  "./pointer-input.js",
  "./sticky-notes.js",
  "./simulations.js",
  "./geometry-tools.js",
  "./menus-utilities.js",
  "./mindmap.js",
  "./ai-chat.js",
  "./import-export-theme.js",
  "./instant-hub.js"
];

async function readLogicFile(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) throw new Error(`Failed to load ${path}: HTTP ${response.status}`);
  return response.text();
}

try {
  const sourceParts = [];
  for (const file of LOGIC_FILES) {
    sourceParts.push(await readLogicFile(file));
  }

  const fullApplicationSource = sourceParts.join("\n\n");

  // All Firebase imports are passed into the same execution scope used by
  // every split fragment. Therefore the original identifiers and cross-file
  // globals still resolve exactly as they did in monolithic app.js.
  const executeApplication = new Function(
    "initializeApp",
    "getAuth",
    "signInWithPopup",
    "GoogleAuthProvider",
    "onAuthStateChanged",
    "signOut",
    "getFirestore",
    "collection",
    "query",
    "where",
    "getDocs",
    "doc",
    "updateDoc",
    "onSnapshot",
    fullApplicationSource
  );

  executeApplication(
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
  );

  window.dispatchEvent(new CustomEvent("openx-app-ready"));
} catch (error) {
  console.error("OpenX Smartboard startup failed:", error);
  throw error;
}
