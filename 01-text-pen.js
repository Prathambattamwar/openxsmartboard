 // --- FIREBASE AUTHENTICATION & LICENSE VALIDATION ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// --- GOOGLE HANDWRITING API TEXT PEN OCR ---
let pendingOCRStrokes = [];
let ocrTimeout = null;
let textPenProcessing = false;

async function processTextPen() {
  if (textPenProcessing || pendingOCRStrokes.length === 0) return;

  const strokesToProcess = pendingOCRStrokes.splice(0);
  const validStrokes = strokesToProcess.filter(
    stroke => stroke && Array.isArray(stroke.points) && stroke.points.length > 0
  );
  if (!validStrokes.length) return;

  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;

  const ink = validStrokes.map(stroke => {
    const xs = [], ys = [], ts = [];
    stroke.points.forEach((point, index) => {
      const x = Number(point.x);
      const y = Number(point.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      xs.push(Math.round(x));
      ys.push(Math.round(y));
      ts.push(index * 20);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    });
    return [xs, ys, ts];
  }).filter(stroke => stroke[0].length > 0);

  if (!ink.length || !Number.isFinite(minX) || !Number.isFinite(minY)) return;

  const padding = 20;
  const textX = Math.max(0, minX - padding);
  const textY = Math.max(0, minY - padding);
  const width = Math.max(1, maxX - minX + padding * 2);
  const height = Math.max(1, maxY - minY + padding * 2);

  const payload = {
    app_version: 0.4,
    api_level: '537.36',
    device: navigator.userAgent || 'Mozilla/5.0',
    input_type: 0,
    options: 'enable_pre_space',
    requests: [{
      writing_guide: {
        writing_area: {
          width: Math.max(1, canvas.width),
          height: Math.max(1, canvas.height)
        }
      },
      pre_context: '',
      max_num_results: 1,
      max_completions: 0,
      language: (() => {
        const langSelect = document.getElementById('textPenInputLang');
        return langSelect ? langSelect.value : 'en';
      })(),
      ink
    }]
  };

  textPenProcessing = true;
  try {
    const response = await fetch(
      'https://www.google.com/inputtools/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }
    );
    if (!response.ok) throw new Error(`Google Handwriting API HTTP ${response.status}`);

    const result = await response.json();
    const recognizedText = result?.[0] === 'SUCCESS'
      ? result?.[1]?.[0]?.[1]?.[0]
      : '';

    if (typeof recognizedText !== 'string' || !recognizedText.trim()) return;

    const text = recognizedText.trim();
    shapes = shapes.filter(shape => !validStrokes.includes(shape));

    // 1. Original handwriting ka exact area calculate karein
    const originalWidth = maxX - minX;
    const originalHeight = Math.max(16, maxY - minY); 
    
    // 2. Text ka size exactly aadha (50%) karein
    const newTextHeight = originalHeight / 2; 
    const size = newTextHeight / 5; // OpenX font logic
    
    // 3. PERFECT POSITION: Text ko exactly handwriting ke andar (inside) laane ka math
    // X: Wahi se start hoga jahan pen rakha tha
    // Y: Original box ke vertically center mein set karega
    const exactInsideX = minX;
    const exactInsideY = minY + (originalHeight / 4);

    shapes.push({
      tool: 'text',
      text,
      x: exactInsideX, 
      y: exactInsideY,
      color: validStrokes[0].color || '#000000',
      size: size,
      w: newTextHeight * 3, // rough width
      h: newTextHeight
    });

    saveState();
    redrawBoard();
} catch (error) {
    console.error('Smartboard Text Pen recognition failed:', error);
    // Restore strokes if recognition fails so the user's handwriting is not lost.
    pendingOCRStrokes.unshift(...validStrokes);
  } finally {
    textPenProcessing = false; // <--- YEH LINE ZAROORI HAI, varna text pen dobara nahi chalega
    if (pendingOCRStrokes.length) {
      clearTimeout(ocrTimeout);
      // Timeout increased to 2.5 seconds
      ocrTimeout = setTimeout(processTextPen, 2500);
    }
  }
}

const firebaseConfig = {
  apiKey: "AIzaSyBo1BSDC-5om7ekOilj8QEH7OTbfRU0dY4",
  authDomain: "openx-smartboard-352af.firebaseapp.com",
  databaseURL: "https://openx-smartboard-352af-default-rtdb.firebaseio.com",
  projectId: "openx-smartboard-352af",
  storageBucket: "openx-smartboard-352af.firebasestorage.app",
  messagingSenderId: "36487598722",
  appId: "1:36487598722:web:05fb94e4b789c415d99a9b",
  measurementId: "G-S9LQVHB153"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// Device Identification Logic
let myDeviceId = localStorage.getItem('smartboard_device_id');
if (!myDeviceId) {
  myDeviceId = 'DEV_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  localStorage.setItem('smartboard_device_id', myDeviceId);
}

// UI Elements for Auth
const authOverlay = document.getElementById('authOverlay');
const authStepLogin = document.getElementById('authStepLogin');
const authStepKey = document.getElementById('authStepKey');
const authLoading = document.getElementById('authLoading');
const btnGoogleLogin = document.getElementById('btnGoogleLogin');
const btnLogout = document.getElementById('btnLogout');

let currentUser = null;
let keyUnsubscribeListener = null;
let currentLicenseDoc = null; // Stores active license info for the digital card

function showLoading(show, text = 'Processing...') {
  if (show) {
    authLoading.classList.remove('hidden');
    document.getElementById('authLoadingText').innerText = text;
    authStepLogin.classList.add('hidden');
    authStepKey.classList.add('hidden');
  } else {
    authLoading.classList.add('hidden');
  }
}

function showError(msg) {
  const sm = document.getElementById('statusMessage');
  if (sm) {
    sm.textContent = msg;
    sm.className = "status-message error";
  } else {
    alert(msg);
  }
}

// Check Auth State
onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    authStepLogin.classList.add('hidden');
    btnLogout.classList.remove('hidden');
    
    // Check for saved key in localStorage
    const savedKey = localStorage.getItem('smartboard_access_key');
    if (savedKey) {
      showLoading(true, 'Verifying license session...');
      const isValid = await verifyAndClaimKey(savedKey, user);
      if (isValid) {
        unlockApp();
      } else {
        localStorage.removeItem('smartboard_access_key');
        showLoading(false);
        authStepKey.classList.remove('hidden');
      }
    } else {
      showLoading(false);
      authStepKey.classList.remove('hidden');
    }
  } else {
    currentUser = null;
    document.body.classList.remove('openx-unlocked');
    showLoading(false);
    authStepKey.classList.add('hidden');
    btnLogout.classList.add('hidden');
    authStepLogin.classList.remove('hidden');
    if (keyUnsubscribeListener) {
      keyUnsubscribeListener();
      keyUnsubscribeListener = null;
    }
  }
});

// Google Login Event
btnGoogleLogin?.addEventListener('click', () => {
  showLoading(true, 'Authenticating with Google...');
  signInWithPopup(auth, provider).catch((error) => {
    console.error("Auth error:", error);
    showLoading(false);
    authStepLogin.classList.remove('hidden');
    alert("Authentication failed: " + error.message);
  });
});

// Logout Event
btnLogout?.addEventListener('click', () => {
  if (keyUnsubscribeListener) {
    keyUnsubscribeListener();
    keyUnsubscribeListener = null;
  }
  localStorage.removeItem('smartboard_access_key');
  signOut(auth);
});

// First-Come First-Serve Claim & Active Session Enforcement
async function verifyAndClaimKey(key, user) {
  try {
    const q = query(collection(db, "users"), where("activeCode", "==", key));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      showError("Invalid license key. Please check and try again.");
      return false;
    }

    const docSnap = querySnapshot.docs[0];
    const keyDocId = docSnap.id;
    const licenseData = docSnap.data();
    const now = Date.now();

    if (licenseData.startsAt && now < licenseData.startsAt) {
      showError("This key is not active yet.");
      return false;
    }

    if (licenseData.expiresAt && now > licenseData.expiresAt) {
      showError("This license key has expired.");
      return false;
    }

    currentLicenseDoc = { id: keyDocId, ...licenseData };

    // First-Come First-Serve Claiming Logic
    if (!licenseData.claimedByEmail) {
      await updateDoc(doc(db, "users", keyDocId), {
        claimedByEmail: user.email,
        currentDeviceId: myDeviceId
      });
    } else if (licenseData.claimedByEmail !== user.email) {
      showError("This key has already been claimed by a different Google account.");
      return false;
    } else {
      await updateDoc(doc(db, "users", keyDocId), {
        currentDeviceId: myDeviceId
      });
    }

    listenToKeySession(keyDocId);
    return true;
  } catch (error) {
    console.error("Database error:", error);
    showError("Network error. Please try again.");
    return false;
  }
}

// Real-Time Listener for Concurrent Session Eviction
function listenToKeySession(keyDocId) {
  if (keyUnsubscribeListener) keyUnsubscribeListener();

  keyUnsubscribeListener = onSnapshot(doc(db, "users", keyDocId), (docSnap) => {
    if (!docSnap.exists()) {
      lockAppDueToSession("Your access key has been revoked by the admin.");
      return;
    }

    const data = docSnap.data();
    currentLicenseDoc = { id: keyDocId, ...data };
    const now = Date.now();

    if (data.expiresAt && now > data.expiresAt) {
      lockAppDueToSession("Your key license has expired.");
      return;
    }

    if (data.claimedByEmail && data.claimedByEmail !== currentUser?.email) {
      lockAppDueToSession("Key ownership has been modified.");
      return;
    }

    if (data.currentDeviceId && data.currentDeviceId !== myDeviceId) {
      lockAppDueToSession("Logged out: This key was used to log in on another device.");
    }
  });
}

function lockAppDueToSession(reason) {
  if (keyUnsubscribeListener) {
    keyUnsubscribeListener();
    keyUnsubscribeListener = null;
  }
  localStorage.removeItem('smartboard_access_key');
  document.body.classList.remove('openx-unlocked');
  authOverlay.style.display = 'flex';
  showLoading(false);
  authStepKey.classList.remove('hidden');
  showError(reason);
}

function unlockApp() {
  // Keep the Instant hub locked/hidden until the Smartboard is actually unlocked.
  document.body.classList.add('openx-unlocked');
  authOverlay.style.display = 'none';
  handleScreenAutoAdjust();
}

