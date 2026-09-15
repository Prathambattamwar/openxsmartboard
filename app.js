// OpenX Smartboard split bootstrap
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithRedirect, getRedirectResult, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const __OPENX_CHUNKS = [
  './01-authentication-license-profile.js',
  './02-canvas-smartboard-engine.js',
  './03-premium-simulations.js',
  './04-premium-geometry-instruments.js',
  './05-more-menu-utilities-ui.js',
  './06-instant-hub-final.js'
];

async function __openxLoadSplitApp() {
  try {
    const parts = await Promise.all(__OPENX_CHUNKS.map(async (file) => {
      const response = await fetch(new URL(file, import.meta.url));
      if (!response.ok) throw new Error(`Failed to load ${file}: ${response.status} ${response.statusText}`);
      return response.text();
    }));

    const source = parts.join('\n');
    eval(source);
  } catch (error) {
    console.error('OpenX Smartboard failed to load split application:', error);
    const overlay = document.getElementById('authOverlay');
    const loading = document.getElementById('authLoading');
    const login = document.getElementById('authStepLogin');
    if (overlay) overlay.style.display = 'flex';
    if (loading) loading.classList.add('hidden');
    if (login) login.classList.remove('hidden');
  }
}

__openxLoadSplitApp();
