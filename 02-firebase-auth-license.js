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

