// OpenX Smartboard split runtime loader.
// The application chunks below are executed together in one function scope
// so the original shared variables/functions retain the original behavior.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseRuntime = {
  initializeApp, getAuth, signInWithPopup, GoogleAuthProvider,
  onAuthStateChanged, signOut, getFirestore, collection, query, where,
  getDocs, doc, updateDoc, onSnapshot
};

const chunks = [
  './01-authentication-license-ocr.js',
  './02-canvas-smartboard-engine.js',
  './03-premium-simulations.js',
  './04-geometry-instruments.js',
  './05-more-menu-ui-overrides.js',
  './06-instant-hub-final.js'
];

async function startOpenX() {
  try {
    const source = [];
    for (const chunk of chunks) {
      const response = await fetch(new URL(chunk, import.meta.url), { cache: 'default' });
      if (!response.ok) throw new Error(`Failed to load ${chunk}: HTTP ${response.status}`);
      source.push(await response.text());
    }

    const run = new Function(
      'initializeApp', 'getAuth', 'signInWithPopup', 'GoogleAuthProvider',
      'onAuthStateChanged', 'signOut', 'getFirestore', 'collection', 'query',
      'where', 'getDocs', 'doc', 'updateDoc', 'onSnapshot',
      source.join('\n')
    );

    run(
      firebaseRuntime.initializeApp,
      firebaseRuntime.getAuth,
      firebaseRuntime.signInWithPopup,
      firebaseRuntime.GoogleAuthProvider,
      firebaseRuntime.onAuthStateChanged,
      firebaseRuntime.signOut,
      firebaseRuntime.getFirestore,
      firebaseRuntime.collection,
      firebaseRuntime.query,
      firebaseRuntime.where,
      firebaseRuntime.getDocs,
      firebaseRuntime.doc,
      firebaseRuntime.updateDoc,
      firebaseRuntime.onSnapshot
    );
  } catch (error) {
    console.error('OpenX Smartboard failed to start:', error);
    const status = document.getElementById('statusMessage');
    if (status) {
      status.textContent = 'Application failed to load. Please refresh the page.';
      status.className = 'status-message error';
    } else {
      alert('Application failed to load. Please refresh the page.');
    }
  }
}

startOpenX();
