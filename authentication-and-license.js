// --- FIREBASE AUTHENTICATION & LICENSE VALIDATION ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// --- TESSERACT OCR OPTIMIZATION ---
let tesseractWorker = null;

// Initialize the worker once when the app loads
async function initOCR() {
  if (window.Tesseract) {
    tesseractWorker = await window.Tesseract.createWorker('eng');
    console.log("OCR Engine Ready");
  }
}
initOCR();

let pendingOCRStrokes = [];
let ocrTimeout = null;

async function processTextPen() {
  if (pendingOCRStrokes.length === 0) return;
  const strokesToProcess = [...pendingOCRStrokes];
  pendingOCRStrokes = []; // reset

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  strokesToProcess.forEach(s => {
    s.points.forEach(p => {
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
    });
  });

  const padding = 20;
  minX -= padding; minY -= padding; maxX += padding; maxY += padding;
  const w = maxX - minX;
  const h = maxY - minY;

  if (w <= 0 || h <= 0) return;

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = w;
  tempCanvas.height = h;
  const tCtx = tempCanvas.getContext('2d');
  
  tCtx.fillStyle = 'white';
  tCtx.fillRect(0, 0, w, h);
  tCtx.strokeStyle = 'black';
  tCtx.lineCap = 'round';
  tCtx.lineJoin = 'round';
  
  strokesToProcess.forEach(s => {
    tCtx.lineWidth = s.size;
    tCtx.beginPath();
    if (s.points.length > 0) {
      tCtx.moveTo(s.points[0].x - minX, s.points[0].y - minY);
      for (let i = 1; i < s.points.length - 1; i++) {
        const mid = { x: (s.points[i].x + s.points[i+1].x) / 2 - minX, y: (s.points[i].y + s.points[i+1].y) / 2 - minY };
        tCtx.quadraticCurveTo(s.points[i].x - minX, s.points[i].y - minY, mid.x, mid.y);
      }
      tCtx.lineTo(s.points[s.points.length - 1].x - minX, s.points[s.points.length - 1].y - minY);
    }
    tCtx.stroke();
  });

  try {
    if(!tesseractWorker) {
       console.error("OCR Engine not ready yet");
       return;
    }
    
    // Use the persistent worker for massive speed improvements
    const result = await tesseractWorker.recognize(tempCanvas);
    const text = result.data.text.trim();

    if (text) {
      // Find these strokes in the main shapes array and remove them
      shapes = shapes.filter(s => !strokesToProcess.includes(s));
      
      let fontSize = Math.max(16, h * 0.7);
      let calculatedSize = fontSize / 5;

      shapes.push({
        tool: 'text',
        text: text,
        x: minX + padding,
        y: minY + padding,
        color: strokesToProcess[0].color,
        size: calculatedSize,
        w: text.length * calculatedSize * 3,
        h: fontSize
      });
      
      saveState();
      redrawBoard();
    }
  } catch (e) {
    console.error("OCR Failed:", e);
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

// =======================================================
// 2-4-4-4 ORBIT ANIMATION LOGIC
// =======================================================
document.addEventListener("DOMContentLoaded", () => {
  const boxes = Array.from(document.querySelectorAll(".key-box"));
  const orbitHub = document.getElementById("orbitHub");
  const orbitContainer = document.getElementById("orbitContainer");
  const keyIcon = document.getElementById("keyIcon");
  const checkIcon = document.getElementById("checkIcon");
  const submitBtn = document.getElementById("submitBtn");
  const btnText = submitBtn?.querySelector(".btn-text");
  const statusMessage = document.getElementById("statusMessage");
  const licenseForm = document.getElementById("licenseForm");
  const keyInputsContainer = document.getElementById("keyInputsContainer");

  let isVerifying = false;
  if (boxes.length > 0) boxes[0].focus();

  boxes.forEach((box, index) => {
    box.addEventListener("input", (e) => {
      const val = e.target.value.toUpperCase();
      box.value = val;
      clearErrorState();
      if (val && index < boxes.length - 1) boxes[index + 1].focus();
      checkCompletion();
    });

    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace") {
        if (!box.value && index > 0) {
          boxes[index - 1].focus();
          boxes[index - 1].value = "";
        } else {
          box.value = "";
        }
        clearErrorState();
        checkCompletion();
      } else if (e.key === "ArrowLeft" && index > 0) {
        boxes[index - 1].focus();
      } else if (e.key === "ArrowRight" && index < boxes.length - 1) {
        boxes[index + 1].focus();
      }
    });

    box.addEventListener("paste", (e) => {
      e.preventDefault();
      const raw = (e.clipboardData || window.clipboardData).getData("text").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
      if (!raw) return;
      const chars = raw.slice(0, 14).split("");
      chars.forEach((c, i) => { if (boxes[i]) boxes[i].value = c; });
      boxes[Math.min(chars.length, boxes.length - 1)].focus();
      checkCompletion();
    });
  });

function checkCompletion() {
  const fullKey = boxes.map((b) => b.value).join("");

  if (fullKey.length === 14) {
    submitBtn.removeAttribute("disabled");
  } else {
    submitBtn.setAttribute("disabled", "true");
  }
}

  function clearErrorState() {
    boxes.forEach((b) => b.classList.remove("error", "success", "box-ghost"));
    orbitContainer?.classList.remove("verified");
    keyIcon?.classList.remove("hidden");
    checkIcon?.classList.add("hidden");
    if (statusMessage) {
      statusMessage.textContent = "";
      statusMessage.className = "status-message";
    }
  }
function runFlyingOrbitAnimation() {

    const hub =
        document.getElementById("orbitHub");

    const container =
        document.getElementById("orbitContainer");

    if (!hub || !container) {
        return Promise.resolve();
    }

    const hubRect =
        hub.getBoundingClientRect();

    const hubX =
        hubRect.left +
        hubRect.width / 2;

    const hubY =
        hubRect.top +
        hubRect.height / 2;


    container.classList.add(
        "vacuum-active"
    );

    const animations = [];

    boxes.forEach((box, index) => {

        const value =
            box.value;

        if (!value) {
            return;
        }

        const rect =
            box.getBoundingClientRect();

        const startX =
            rect.left +
            rect.width / 2;

        const startY =
            rect.top +
            rect.height / 2;


        const digit =
            document.createElement("div");

        digit.className =
            "openx-flying-license-digit";

        digit.textContent =
            value;

        digit.style.position =
            "fixed";

        digit.style.left =
            `${startX}px`;

        digit.style.top =
            `${startY}px`;

        digit.style.width =
            `${rect.width}px`;

        digit.style.height =
            `${rect.height}px`;

        digit.style.transform =
            "translate(-50%, -50%) scale(1)";

        digit.style.opacity =
            "1";

        document.body.appendChild(
            digit
        );


        digit.getBoundingClientRect();


        const angle =
            (Math.PI * 2 / boxes.length) *
            index;

        const direction =
            index % 2 === 0
                ? 1
                : -1;

        const curve =
            90 +
            (index % 5) * 18;


        const middleX =
            (startX + hubX) / 2;

        const middleY =
            (startY + hubY) / 2;

        const controlX =
            middleX +
            direction * curve;

        const controlY =
            middleY +
            ((index % 3) - 1) * 45;

        const orbitRadius =
            64;

        const orbitX =
            hubX +
            Math.cos(angle) *
            orbitRadius;

        const orbitY =
            hubY +
            Math.sin(angle) *
            orbitRadius;


        const duration =
            2600;

        const delay =
            index * 90;

        const startTime =
            performance.now() +
            delay;


        const promise =
            new Promise((resolve) => {


                function animateDigit(now) {

                    if (now < startTime) {

                        requestAnimationFrame(
                            animateDigit
                        );

                        return;
                    }

                    let progress =
                        (now - startTime) /
                        duration;


                    progress =
                        Math.min(
                            progress,
                            1
                        );


                    let x;
                    let y;

                    let scale =
                        1;

                    let opacity =
                        1;


                    if (progress < 0.42) {

                        const p =
                            progress /
                            0.42;

                        const inverse =
                            1 - p;


                        x =
                            inverse *
                            inverse *
                            startX +

                            2 *
                            inverse *
                            p *
                            controlX +

                            p *
                            p *
                            orbitX;


                        y =
                            inverse *
                            inverse *
                            startY +

                            2 *
                            inverse *
                            p *
                            controlY +

                            p *
                            p *
                            orbitY;


                        scale =
                            1 +
                            p * 0.12;
                    }


                    else if (progress < 0.72) {

                        const p =
                            (progress - 0.42) /
                            0.30;


                        const orbitAngle =
                            angle +
                            p *
                            Math.PI *
                            2;


                        const radius =
                            orbitRadius -
                            p * 12;


                        x =
                            hubX +
                            Math.cos(
                                orbitAngle
                            ) *
                            radius;


                        y =
                            hubY +
                            Math.sin(
                                orbitAngle
                            ) *
                            radius;


                        scale =
                            1;
                    }


                    else {

                        const p =
                            (progress - 0.72) /
                            0.28;


                        const suctionAngle =
                            angle +
                            Math.PI * 2 +
                            p *
                            Math.PI *
                            3;


                        const radius =
                            orbitRadius *
                            (1 - p);


                        x =
                            hubX +
                            Math.cos(
                                suctionAngle
                            ) *
                            radius;


                        y =
                            hubY +
                            Math.sin(
                                suctionAngle
                            ) *
                            radius;


                        scale =
                            1 -
                            p * 0.96;


                        opacity =
                            1 -
                            p;
                    }

                    digit.style.left =
                        `${x}px`;

                    digit.style.top =
                        `${y}px`;


                    digit.style.transform =
                        `
                        translate(-50%, -50%)
                        rotate(${progress * 720}deg)
                        scale(${scale})
                        `;


                    digit.style.opacity =
                        opacity;

                    if (progress < 1) {

                        requestAnimationFrame(
                            animateDigit
                        );

                    } else {
                        box.style.visibility =
                            "hidden";


                        digit.remove();

                        resolve();
                    }
                }


                requestAnimationFrame(
                    animateDigit
                );
            });


        animations.push(
            promise
        );

    });

    const pulse =
        hub.animate(
            [
                { transform: "translate(-50%, -50%) scale(1)" },
                { transform: "translate(-50%, -50%) scale(1.18)" },
                { transform: "translate(-50%, -50%) scale(0.92)" },
                { transform: "translate(-50%, -50%) scale(1.12)" },
                { transform: "translate(-50%, -50%) scale(1)" }
            ],
            {
                duration: 2900,
                easing: "ease-in-out"
            }
        );

    animations.push(
        pulse.finished
    );

    return Promise.all(
        animations
    );
}

 function triggerVerification(fullKey) {
    isVerifying = true;
    submitBtn.setAttribute("disabled", "true");
    if (btnText) btnText.textContent = "Verifying Key...";

    // Firebase ke liye key mein hyphens (-) wapas add karna
    const formattedKey = `${fullKey.slice(0, 2)}-${fullKey.slice(2, 6)}-${fullKey.slice(6, 10)}-${fullKey.slice(10, 14)}`;

    runFlyingOrbitAnimation().then(async () => {
      const isValid = await verifyAndClaimKey(formattedKey, currentUser);
      isVerifying = false;

      if (isValid) {
        localStorage.setItem('smartboard_access_key', formattedKey);
        
        orbitContainer.classList.add("verified");
        keyIcon.classList.add("hidden");
        checkIcon.classList.remove("hidden");
        
        const formHeight = licenseForm.getBoundingClientRect().height;
        licenseForm.style.height = formHeight + "px";
        
        licenseForm.style.transition = "opacity 0.3s ease";
        licenseForm.style.opacity = "0";
        
        setTimeout(() => {
          licenseForm.innerHTML = `<div class="status-message success" style="height: 100%; display: flex; align-items: center; justify-content: center; font-size: 1.15rem; font-weight: 600; margin: 0;">License activated successfully!</div>`;
          licenseForm.style.opacity = "1";
        }, 300);
        
        setTimeout(() => unlockApp(), 1600); 

      } else {
        boxes.forEach((b) => {
          b.classList.remove("box-ghost");
          b.classList.add("error");
        });
        if (btnText) btnText.textContent = "Unlock Smartboard";
        submitBtn.removeAttribute("disabled");
        if (statusMessage) {
          statusMessage.textContent = "Invalid license key. Please check and try again.";
          statusMessage.className = "status-message error";
        }
      }
    });
  }

   licenseForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fullKey = boxes.map((b) => b.value).join("");
    if (fullKey.length === 14 && !isVerifying) triggerVerification(fullKey);
  });
});

// ============================================================================
// --- PROFILE MODAL & DIGITAL CARD POPULATOR ---
// ============================================================================

const btnOpenProfile = document.getElementById('btnOpenProfile');
const btnAppExit = document.getElementById('btnAppExit');
const profileModal = document.getElementById('profileModal');
const closeProfileModal = document.getElementById('closeProfileModal');
const cardFlipScene = document.getElementById('cardFlipScene');
const modalLogoutBtn = document.getElementById('modalLogoutBtn');

const cardProfileNum = document.getElementById('cardProfileNum');
const cardHolderName = document.getElementById('cardHolderName');
const cardExpiryDate = document.getElementById('cardExpiryDate');

// --- PROFILE CARD POPULATOR (UPDATED FOR REAL LICENSE & USER DATA) ---
function populateProfileCard() {
  if (currentUser) {
    const namePart = currentUser.displayName || currentUser.email.split('@')[0];
    if (cardHolderName) cardHolderName.textContent = namePart;
  }

  if (currentLicenseDoc) {
    if (currentLicenseDoc.activeCode) {
      let code = currentLicenseDoc.activeCode.replace(/[^A-Z0-9]/g, '');
      if (code.length >= 16) {
        if (cardProfileNum) cardProfileNum.textContent = `${code.substr(0,4)} ${code.substr(4,4)} ${code.substr(8,4)} ${code.substr(12,4)}`;
      } else {
        if (cardProfileNum) cardProfileNum.textContent = code.padEnd(16, '0').match(/.{1,4}/g).join(' ');
      }
    }

    if (currentLicenseDoc.expiresAt) {
      const expDate = new Date(currentLicenseDoc.expiresAt);
      const mm = String(expDate.getMonth() + 1).padStart(2, '0');
      const yy = String(expDate.getFullYear()).slice(-2);
      if (cardExpiryDate) cardExpiryDate.textContent = `${mm}/${yy}`;
    }
  } else {
    if (cardProfileNum) cardProfileNum.textContent = "OX92 4112 0098 7654";
    if (cardExpiryDate) cardExpiryDate.textContent = "12/28";
  }
}

const openProfileHandler = (e) => {
  e.stopPropagation();
  document.getElementById('mainMenuDropdown')?.classList.add('hidden');
  populateProfileCard();
  if (profileModal) {
    profileModal.classList.remove('hidden');
    profileModal.style.display = 'flex';
  }
};

btnOpenProfile?.addEventListener('click', openProfileHandler);
document.getElementById('menuItemProfile')?.addEventListener('click', openProfileHandler);

closeProfileModal?.addEventListener('click', () => {
  profileModal.classList.add('hidden');
  profileModal.style.display = 'none';
});

cardFlipScene?.addEventListener('click', () => {
  cardFlipScene.classList.toggle('is-flipped');
});

btnAppExit?.addEventListener('click', () => {
  if (confirm("Are you sure you want to exit the application?")) {
    window.close();
    window.location.href = "about:blank";
  }
});

modalLogoutBtn?.addEventListener('click', () => {
  if (confirm("Are you sure you want to log out?")) {
    if (keyUnsubscribeListener) {
      keyUnsubscribeListener();
      keyUnsubscribeListener = null;
    }
    localStorage.removeItem('smartboard_access_key');
    signOut(auth);
    profileModal.classList.add('hidden');
    profileModal.style.display = 'none';
  }
});

// ============================================================================
// --- CANVAS & SMARTBOARD ENGINE ---
// ============================================================================

let PALM_ERASER_RADIUS = 75; 
const CLUSTER_PROXIMITY_RADIUS = 75; 

let isMultitouchEnabled = true;
const multitouchToggle = document.getElementById('multitouchToggle');
multitouchToggle?.addEventListener('change', (e) => {
  isMultitouchEnabled = e.target.checked;
});

const palmSizePicker = document.getElementById('palmSizePicker');
const palmSizeDisplay = document.getElementById('palmSizeDisplay');
palmSizePicker?.addEventListener('input', (e) => {
  PALM_ERASER_RADIUS = parseInt(e.target.value);
  if (palmSizeDisplay) palmSizeDisplay.textContent = `${PALM_ERASER_RADIUS}px`;
});


const SWIPE_COLORS = ['#000000', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#ffffff'];

let currentTool = 'pen';

const toolColors = {
  pen: '#000000', marker: '#ef4444', highlighter: '#eab308', eraser: '#ffffff',
  glitter: '#a855f7', textpen: '#000000', chinese: '#000000',
  line: '#000000', rect: '#000000', circle: '#000000', text: '#000000',
  triangle: '#000000', pentagon: '#000000', hexagon: '#000000', heptagon: '#000000', octagon: '#000000',
  cylinder: '#000000', cube: '#000000', cuboid: '#000000'
};

const toolMaxSizes = {
  pen: 30, marker: 60, highlighter: 60, eraser: 100, glitter: 40, textpen: 30, chinese: 40,
  line: 30, rect: 30, circle: 30, text: 30,
  triangle: 30, pentagon: 30, hexagon: 30, heptagon: 30, octagon: 30, cylinder: 30, cube: 30, cuboid: 30
};

const toolSizes = {
  pen: 3, marker: 6, highlighter: 30, eraser: 40, glitter: 6, textpen: 10, chinese: 6,
  line: 3, rect: 3, circle: 3, text: 3,
  triangle: 3, pentagon: 3, hexagon: 3, heptagon: 3, octagon: 3, cylinder: 3, cube: 3, cuboid: 3
};

let currentSize = toolSizes.pen;
let currentColor = toolColors.pen;
let markerManuallyChanged = false;

let currentBgColor = localStorage.getItem('smartboard_bgColor') || '#121212'; 
let currentBgPattern = localStorage.getItem('smartboard_bgPattern') || 'grid'; 

let shapes = []; 
let selectedShapes = [];
let selectedEraserLasso = null; // freehand dotted boundary for Selected Eraser
let isDragging = false;
let isResizing = false;
let resizeShape = null;
let selectionResizeState = null;
let dragStartX = 0;
let dragStartY = 0;
let lassoBox = null;

let activeGeometryTools = [];
let draggingGeometryTool = null;
let unitSystem = localStorage.getItem('smartboard_unit') || 'cm'; 

const activePointers = new Map(); 
const activeErasers = new Map(); 

let undoStack = [];
let redoStack = [];

let needsDraftRender = false;

let pagesData = [{ shapes: [], undoStack: [], redoStack: [] }];
let currentPageIndex = 0;

// --- NEW SELECTION UI & LOGIC ---
const selectionMenu = document.createElement('div');
selectionMenu.id = 'floatingSelectionMenu';
selectionMenu.style.cssText = 'position:fixed; z-index:100500; display:none; background:#1e293b; padding:6px 10px; border-radius:12px; border:1px solid #475569; box-shadow:0 15px 35px rgba(0,0,0,0.4); align-items:center; transition: opacity 0.2s;';
selectionMenu.innerHTML = `
  <button id="selBtnDelete" style="background:#ef4444; color:white; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; font-size:13px; box-shadow:0 2px 4px rgba(0,0,0,0.2);">Delete</button>
`;
document.body.appendChild(selectionMenu);

const selBtn = document.getElementById('selBtnDelete');
// Instantly trigger on touch screens
selBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  deleteSelectedShapes();
});
// Fallback for standard mouse clicks
selBtn.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  deleteSelectedShapes();
});

// Tri-Layer Canvas Setup
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
canvas.style.backgroundColor = 'transparent'; 
canvas.style.zIndex = '1';

const bgCanvas = document.createElement('canvas');
bgCanvas.id = 'bgBoard';
bgCanvas.style.position = 'absolute';
bgCanvas.style.top = '0';
bgCanvas.style.left = '0';
bgCanvas.style.zIndex = '0'; 
bgCanvas.style.touchAction = 'none';
bgCanvas.style.pointerEvents = 'none';
canvas.parentNode.insertBefore(bgCanvas, canvas);
const bgCtx = bgCanvas.getContext('2d');

const draftCanvas = document.createElement('canvas');
draftCanvas.id = 'draftBoard';
draftCanvas.style.position = 'absolute';
draftCanvas.style.top = '0';
draftCanvas.style.left = '0';
draftCanvas.style.zIndex = '2'; 
draftCanvas.style.touchAction = 'none';
draftCanvas.style.pointerEvents = 'none'; 
canvas.parentNode.appendChild(draftCanvas);

const draftCtx = draftCanvas.getContext('2d');

// =======================================================
// OPENX PULL-DOWN ROUGH PAGE
// Separate off-white working canvas. Main board stays intact.
// =======================================================
const roughPanel = document.getElementById('roughPagePanel');
const roughCanvas = document.getElementById('roughPageCanvas');
const roughStrip = document.getElementById('roughPageStrip');
const roughRing = document.getElementById('roughPageRing');
const roughCtx = roughCanvas ? roughCanvas.getContext('2d') : null;

let roughPanelHeight = 28;
let roughDragging = false;
let roughDragPointerId = null;
let roughDrawStroke = null;
let roughHistory = [];
let roughRedoHistory = [];

function resizeRoughPageCanvas() {
  if (!roughCanvas || !roughCtx) return;
  const dpr = window.devicePixelRatio || 1;
  const snapshot = roughCanvas.width ? roughCanvas.toDataURL() : null;
  roughCanvas.width = Math.round(window.innerWidth * dpr);
  roughCanvas.height = Math.round(window.innerHeight * dpr);
  roughCanvas.style.width = `${window.innerWidth}px`;
  roughCanvas.style.height = `${window.innerHeight}px`;
  roughCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (snapshot) {
    const img = new Image();
    img.onload = () => roughCtx.drawImage(img, 0, 0, window.innerWidth, window.innerHeight);
    img.src = snapshot;
  }
}

function setRoughPanelHeight(height, animate = false) {
  if (!roughPanel || !roughRing) return;
  const min = 28;
  const max = Math.max(min, window.innerHeight - 24);
  roughPanelHeight = Math.max(min, Math.min(max, height));
  roughPanel.style.transition = animate ? 'height .22s cubic-bezier(.2,.8,.2,1)' : 'none';
  roughPanel.style.height = `${Math.max(0, roughPanelHeight - min)}px`;
  roughRing.style.transition = animate ? '' : 'none';
  roughRing.style.top = `${roughPanelHeight}px`;
  roughPanel.classList.toggle('is-open', roughPanelHeight > min + 8);
  roughPanel.setAttribute('aria-hidden', roughPanelHeight <= min + 8 ? 'true' : 'false');
  if (!animate) requestAnimationFrame(() => {
    if (roughPanel) roughPanel.style.transition = '';
    if (roughRing) roughRing.style.transition = '';
  });
}

function roughSnapshot() {
  if (!roughCanvas) return;
  roughHistory.push(roughCanvas.toDataURL());
  if (roughHistory.length > 40) roughHistory.shift();
  roughRedoHistory = [];
}

function restoreRoughSnapshot(data) {
  if (!roughCanvas || !roughCtx) return;
  roughCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  if (!data) return;
  const img = new Image();
  img.onload = () => {
    roughCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    roughCtx.drawImage(img, 0, 0, window.innerWidth, window.innerHeight);
  };
  img.src = data;
}

function roughUndo() {
  if (!roughCanvas || roughHistory.length === 0) return;
  roughRedoHistory.push(roughCanvas.toDataURL());
  restoreRoughSnapshot(roughHistory.pop());
}

function roughRedo() {
  if (!roughCanvas || roughRedoHistory.length === 0) return;
  roughHistory.push(roughCanvas.toDataURL());
  restoreRoughSnapshot(roughRedoHistory.pop());
}

function getRoughCoordinates(e) {
  const rect = roughCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function drawRoughStroke(stroke, preview = false) {
  if (!roughCtx || !stroke || !stroke.points?.length) return;
  const pts = stroke.points;
  roughCtx.save();
  roughCtx.lineCap = 'round';
  roughCtx.lineJoin = 'round';

  if (stroke.tool === 'eraser') {
    roughCtx.globalCompositeOperation = 'destination-out';
    roughCtx.lineWidth = stroke.size;
  } else {
    roughCtx.globalCompositeOperation = 'source-over';
    roughCtx.strokeStyle = stroke.color;
    roughCtx.lineWidth = stroke.size;
    if (stroke.tool === 'highlighter') roughCtx.globalAlpha = 0.35;
  }

  const start = pts[0];
  const end = pts[pts.length - 1];

  if (stroke.tool === 'line') {
    roughCtx.beginPath(); roughCtx.moveTo(start.x, start.y); roughCtx.lineTo(end.x, end.y); roughCtx.stroke();
  } else if (stroke.tool === 'rect') {
    roughCtx.strokeRect(Math.min(start.x,end.x), Math.min(start.y,end.y), Math.abs(end.x-start.x), Math.abs(end.y-start.y));
  } else if (stroke.tool === 'circle') {
    const cx = (start.x + end.x) / 2, cy = (start.y + end.y) / 2;
    const r = Math.max(Math.abs(end.x-start.x), Math.abs(end.y-start.y)) / 2;
    roughCtx.beginPath(); roughCtx.arc(cx, cy, r, 0, Math.PI*2); roughCtx.stroke();
  } else if (['triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(stroke.tool)) {
    const geometry = {
      tool: stroke.tool,
      x: Math.min(start.x, end.x), y: Math.min(start.y, end.y),
      w: Math.abs(end.x - start.x), h: Math.abs(end.y - start.y),
      color: stroke.color, size: stroke.size
    };
    drawShapePath(roughCtx, geometry);
  } else {
    roughCtx.beginPath();
    roughCtx.moveTo(pts[0].x, pts[0].y);
    for (let i=1; i<pts.length-1; i++) {
      const midX=(pts[i].x+pts[i+1].x)/2, midY=(pts[i].y+pts[i+1].y)/2;
      roughCtx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    roughCtx.lineTo(end.x, end.y);
    roughCtx.stroke();
  }
  roughCtx.restore();
}

function redrawRoughPreview() {
  if (!roughDrawStroke || !['line','rect','circle'].includes(roughDrawStroke.tool)) return;
  const current = roughCanvas.toDataURL();
  const base = roughDrawStroke.baseSnapshot;
  restoreRoughSnapshot(base);
  setTimeout(() => {
    if (roughDrawStroke) drawRoughStroke(roughDrawStroke, true);
  }, 0);
}

roughRing?.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopPropagation();
  roughDragging = true;
  roughDragPointerId = e.pointerId;
  roughRing.classList.add('dragging');
  try { roughRing.setPointerCapture(e.pointerId); } catch(_) {}
});

roughRing?.addEventListener('pointermove', (e) => {
  if (!roughDragging || e.pointerId !== roughDragPointerId) return;
  e.preventDefault();
  setRoughPanelHeight(e.clientY, false);
});

function endRoughDrag(e) {
  if (!roughDragging) return;
  if (e && e.pointerId !== roughDragPointerId) return;
  roughDragging = false;
  roughRing?.classList.remove('dragging');
  const openThreshold = Math.min(window.innerHeight * 0.28, 220);
  setRoughPanelHeight(roughPanelHeight > openThreshold ? Math.max(openThreshold, roughPanelHeight) : 28, true);
  try { roughRing?.releasePointerCapture(roughDragPointerId); } catch(_) {}
  roughDragPointerId = null;
}
roughRing?.addEventListener('pointerup', endRoughDrag);
roughRing?.addEventListener('pointercancel', endRoughDrag);

roughCanvas?.addEventListener('pointerdown', (e) => {
  if (roughPanelHeight <= 36 || !roughCtx) return;
  e.preventDefault();
  e.stopPropagation();

  const tool = e.pointerType === 'eraser' ? 'eraser' : currentTool;
  // The rough board is a dedicated scratch canvas. Select belongs to the main
  // board, so fall back to a normal pen here instead of entering main-board
  // selection state with invalid coordinates.
  const roughTool = tool === 'select' ? 'pen' : tool;
  const p = getRoughCoordinates(e);

  // Save the pre-stroke bitmap so Undo restores the exact previous rough page.
  roughSnapshot();

  const previewCanvas = document.createElement('canvas');
  previewCanvas.width = roughCanvas.width;
  previewCanvas.height = roughCanvas.height;
  const previewCtx = previewCanvas.getContext('2d');
  previewCtx.drawImage(roughCanvas, 0, 0);

  roughDrawStroke = {
    pointerId: e.pointerId,
    tool: roughTool,
    color: toolColors[roughTool] || currentColor || '#000000',
    size: toolSizes[roughTool] || currentSize || 4,
    points: [p],
    lastRenderedIndex: 1,
    baseCanvas: previewCanvas
  };

  // Draw an initial dot for freehand tools so taps also leave a mark.
  if (!['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(roughTool)) {
    if (roughTool === 'chinese') {
      drawCalligraphicStroke(roughCtx, roughDrawStroke.points, roughDrawStroke.size, roughDrawStroke.color);
    } else {
      roughCtx.save();
      roughCtx.globalCompositeOperation = roughTool === 'eraser' ? 'destination-out' : 'source-over';
      roughCtx.fillStyle = roughDrawStroke.color;
      if (roughTool === 'highlighter') roughCtx.globalAlpha = 0.35;
      roughCtx.beginPath();
      roughCtx.arc(p.x, p.y, Math.max(1, roughDrawStroke.size / 2), 0, Math.PI * 2);
      roughCtx.fill();
      roughCtx.restore();
    }
  }

  try { roughCanvas.setPointerCapture(e.pointerId); } catch(_) {}
});

function restoreRoughPreviewBase(stroke) {
  if (!roughCtx || !roughCanvas || !stroke?.baseCanvas) return;
  roughCtx.save();
  roughCtx.setTransform(1, 0, 0, 1, 0, 0);
  roughCtx.clearRect(0, 0, roughCanvas.width, roughCanvas.height);
  roughCtx.drawImage(stroke.baseCanvas, 0, 0);
  roughCtx.restore();
}

roughCanvas?.addEventListener('pointermove', (e) => {
  if (!roughDrawStroke) return;
  e.preventDefault();
  
  // Fast drawing ke liye Coalesced Events capture karna
  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (let i = 0; i < events.length; i++) {
    roughDrawStroke.points.push(getRoughCoordinates(events[i]));
  }

  if (['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(roughDrawStroke.tool)) {
    restoreRoughPreviewBase(roughDrawStroke);
    drawRoughStroke(roughDrawStroke, true);
  } else if (roughDrawStroke.tool === 'chinese') {
    // Sync Chinese Pen logic with Main Board
    if (roughDrawStroke.points.length >= 2) {
      roughCtx.save();
      drawCalligraphicStroke(roughCtx, roughDrawStroke.points, roughDrawStroke.size, roughDrawStroke.color);
      roughCtx.restore();
    }
  } else {
    // Smooth Bezier Curve logic for Pen, Marker, Glitter, Eraser
    if (roughDrawStroke.points.length >= 3) {
      roughCtx.save();
      roughCtx.globalCompositeOperation = roughDrawStroke.tool === 'eraser' ? 'destination-out' : 'source-over';
      roughCtx.lineCap = 'round';
      roughCtx.lineJoin = 'round';
      roughCtx.strokeStyle = roughDrawStroke.color;
      roughCtx.lineWidth = roughDrawStroke.size;
      
      if (roughDrawStroke.tool === 'highlighter') roughCtx.globalAlpha = 0.35;

      roughCtx.beginPath();
      let idx = roughDrawStroke.lastRenderedIndex;
      
      if (idx === 1) {
        roughCtx.moveTo(roughDrawStroke.points[0].x, roughDrawStroke.points[0].y);
        const midX = (roughDrawStroke.points[1].x + roughDrawStroke.points[2].x) / 2;
        const midY = (roughDrawStroke.points[1].y + roughDrawStroke.points[2].y) / 2;
        roughCtx.quadraticCurveTo(roughDrawStroke.points[1].x, roughDrawStroke.points[1].y, midX, midY);
        roughDrawStroke.lastRenderedIndex = 2;
      }
      
      while (roughDrawStroke.lastRenderedIndex < roughDrawStroke.points.length - 1) {
        idx = roughDrawStroke.lastRenderedIndex;
        const p0 = roughDrawStroke.points[idx];
        const p1 = roughDrawStroke.points[idx+1];
        
        const prevMidX = (roughDrawStroke.points[idx-1].x + p0.x) / 2;
        const prevMidY = (roughDrawStroke.points[idx-1].y + p0.y) / 2;
        const nextMidX = (p0.x + p1.x) / 2;
        const nextMidY = (p0.y + p1.y) / 2;
        
        roughCtx.moveTo(prevMidX, prevMidY);
        roughCtx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
        
        roughDrawStroke.lastRenderedIndex++;
      }
      
      if (roughDrawStroke.tool === 'glitter') {
          roughCtx.lineWidth = roughDrawStroke.size; roughCtx.stroke();
          roughCtx.save(); roughCtx.strokeStyle = 'white'; roughCtx.lineWidth = roughDrawStroke.size * 0.4;
          roughCtx.setLineDash([1, roughDrawStroke.size * 1.5]); roughCtx.stroke(); roughCtx.restore();
      } else {
          roughCtx.stroke();
      }
      roughCtx.restore();
    }
  }
});

function endRoughDrawing(e) {
  if (!roughDrawStroke) return;
  e?.preventDefault();
  if (['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(roughDrawStroke.tool)) {
    const finishedStroke = roughDrawStroke;
    restoreRoughPreviewBase(finishedStroke);
    drawRoughStroke(finishedStroke);
  }
  roughDrawStroke = null;
  try { roughCanvas?.releasePointerCapture(e.pointerId); } catch(_) {}
}
roughCanvas?.addEventListener('pointerup', endRoughDrawing);
roughCanvas?.addEventListener('pointercancel', endRoughDrawing);
roughCanvas?.addEventListener('pointerout', (e) => {
  if (e.buttons === 0) endRoughDrawing(e);
});

window.addEventListener('resize', resizeRoughPageCanvas);
resizeRoughPageCanvas();
setRoughPanelHeight(28, false);

document.getElementById('btnUndo')?.addEventListener('click', (e) => {
  if (roughPanelHeight > 36) { e.stopImmediatePropagation(); roughUndo(); }
}, true);
document.getElementById('btnRedo')?.addEventListener('click', (e) => {
  if (roughPanelHeight > 36) { e.stopImmediatePropagation(); roughRedo(); }
}, true);
document.getElementById('btnClear')?.addEventListener('pointerdown', (e) => {
  if (roughPanelHeight > 36) {
    e.stopImmediatePropagation();
    roughSnapshot();
    roughCtx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
    return;
  }

  // The trash button acts as Delete whenever a selection exists.
  if (selectedShapes.length > 0) {
    e.preventDefault();
    e.stopImmediatePropagation();
    deleteSelectedShapes();
    return;
  }

  // With no selection it keeps its original Clear Canvas meaning.
  if (shapes.length > 0) {
    e.preventDefault();
    e.stopImmediatePropagation();
    shapes = [];
    selectedShapes = [];
    saveState();
    redrawBoard();
  }
}, true);


function setToolSize(tool, size) {
  let max = toolMaxSizes[tool] || 50;
  toolSizes[tool] = Math.max(1, Math.min(max, size));

  if (tool === 'pen' && !markerManuallyChanged) {
      toolSizes.marker = Math.min(60, toolSizes.pen * 2);
  }
  if (tool === 'marker') {
      markerManuallyChanged = true;
  }

  if (currentTool === tool) {
      currentSize = toolSizes[tool];
  }
}

function updateToolIcons() {
  document.querySelectorAll('.tool[data-tool]').forEach(btn => {
    const tool = btn.dataset.tool;
    if (toolColors[tool] && tool !== 'eraser' && tool !== 'select') {
      btn.style.color = toolColors[tool];
      const svg = btn.querySelector('svg');
      if (svg) svg.style.stroke = toolColors[tool];
    }
  });
}

function updateTheme(hex) {
  let r = parseInt(hex.substring(1,3), 16) || 255;
  let g = parseInt(hex.substring(3,5), 16) || 255;
  let b = parseInt(hex.substring(5,7), 16) || 255;
  let brightness = (r * 299 + g * 587 + b * 114) / 1000;
  let isDark = brightness < 130;
  
  let bgR = isDark ? Math.min(255, r + 25) : Math.max(0, r - 15);
  let bgG = isDark ? Math.min(255, g + 25) : Math.max(0, g - 15);
  let bgB = isDark ? Math.min(255, b + 25) : Math.max(0, b - 15);
  
  document.documentElement.style.setProperty('--tb-bg', `rgba(${bgR}, ${bgG}, ${bgB}, 0.85)`);
  document.documentElement.style.setProperty('--tb-border', isDark ? `rgba(255,255,255,0.15)` : `rgba(0,0,0,0.1)`);
  document.documentElement.style.setProperty('--tb-text', isDark ? '#f8fafc' : '#1e293b');
  document.documentElement.style.setProperty('--tb-icon', isDark ? '#cbd5e1' : '#475569');
  document.documentElement.style.setProperty('--tb-hover', isDark ? `rgba(255,255,255,0.15)` : `rgba(0,0,0,0.06)`);
}

function drawBackground(targetCtx, w, h) {
  targetCtx.fillStyle = currentBgColor;
  targetCtx.fillRect(0, 0, w, h);
  
  let hex = currentBgColor.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
  const r = parseInt(hex.substring(0,2), 16) || 255;
  const g = parseInt(hex.substring(2,4), 16) || 255;
  const b = parseInt(hex.substring(4,6), 16) || 255;
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  
  targetCtx.strokeStyle = brightness > 130 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)';
  targetCtx.lineWidth = 1;

  if (currentBgPattern === 'grid') {
    const spacing = 40;
    targetCtx.beginPath();
    for (let x = 0; x <= w; x += spacing) { targetCtx.moveTo(x, 0); targetCtx.lineTo(x, h); }
    for (let y = 0; y <= h; y += spacing) { targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); }
    targetCtx.stroke();
  } else if (currentBgPattern === 'lines') {
    const spacing = 40;
    targetCtx.beginPath();
    for (let y = spacing; y <= h; y += spacing) { targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); }
    targetCtx.stroke();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateTheme(currentBgColor);
  updateToolIcons();

  document.getElementById('menuItemProfile')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    const profileModal = document.getElementById('profileModal');
    if (profileModal) {
      if (typeof currentUser !== 'undefined' && currentUser) {
        const namePart = currentUser.displayName || currentUser.email.split('@')[0];
        const cardHolderName = document.getElementById('cardHolderName');
        if (cardHolderName) cardHolderName.textContent = namePart;
      }
      profileModal.classList.remove('hidden');
      profileModal.style.display = 'flex';
    }
  });

  document.getElementById('menuItemNew')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    if (confirm("Create a new board? Unsaved changes will be lost.")) {
      shapes = [];
      selectedShapes = [];
      lassoBox = null;
      isDragging = false;
      isResizing = false;
      pagesData = [{ shapes: [], undoStack: [], redoStack: [] }];
      currentPageIndex = 0;
      saveState();
      redrawBoard();
      updatePaginationUI();
    }
  });

  document.getElementById('btnOpenDocMenu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    document.getElementById('projectInput')?.click();
  });

  document.getElementById('btnSaveCurrentMenu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    document.getElementById('btnSaveCurrent')?.click();
  });

  document.getElementById('btnSaveAllMenu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    document.getElementById('btnSaveAll')?.click();
  });

  document.querySelectorAll('#mainMenuDropdown .menu-accordion button').forEach(btn => {
    const btnText = btn.textContent.trim();
  if (btnText.includes('Import')) {
      const subButtons = btn.nextElementSibling.querySelectorAll('button');
      
      // Create a unified hidden input for documents
      let docInput = document.getElementById('docImportInput');
      if (!docInput) {
        docInput = document.createElement('input');
        docInput.type = 'file';
        docInput.id = 'docImportInput';
        docInput.className = 'hidden';
        docInput.accept = '.pdf, .ppt, .pptx';
        document.body.appendChild(docInput);
        
        docInput.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          alert(`File "${file.name}" selected. To render PDFs and PPTs to the canvas, please ensure the external PDF.js or PPTX.js library is loaded. Passing to document handler...`);
          // Placeholder for actual PDF.js rendering logic
        });
      }

      subButtons.forEach(subBtn => {
        const type = subBtn.textContent.trim().toLowerCase();
        subBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          document.getElementById('mainMenuDropdown')?.classList.add('hidden');
          if (type === 'image') {
            document.getElementById('imageInput')?.click();
          } else if (type === 'pdf' || type === 'ppt') {
            document.getElementById('docImportInput')?.click();
          } else {
            alert(`Importing ${type} format is coming soon!`);
          }
        });
      });
    }

    if (btnText.includes('Export')) {
      const subButtons = btn.nextElementSibling.querySelectorAll('button');
      subButtons.forEach(subBtn => {
        const type = subBtn.textContent.trim().toLowerCase();
        subBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          document.getElementById('mainMenuDropdown')?.classList.add('hidden');
          
          if (type === 'pdf' || type === 'editable pdf') {
            document.getElementById('btnExportPDF')?.click();
          } else if (type === 'image') {
            const link = document.createElement('a');
            link.download = `smartboard-export-${Date.now()}.png`;
            // Merge background and strokes for the export
            const mergedCanvas = document.createElement('canvas');
            mergedCanvas.width = canvas.width;
            mergedCanvas.height = canvas.height;
            const mCtx = mergedCanvas.getContext('2d');
            mCtx.drawImage(bgCanvas, 0, 0);
            mCtx.drawImage(canvas, 0, 0);
            
            link.href = mergedCanvas.toDataURL('image/png');
            link.click();
          } else if (type === 'ppt') {
             alert('To export as PPT, the board will be saved as high-res images and bundled into a PowerPoint file. Downloading layout...');
             // Triggers the image download as a fallback for PPT
             const link = document.createElement('a');
             link.download = `smartboard-slide-${Date.now()}.png`;
             link.href = canvas.toDataURL('image/png');
             link.click();
          }
        });
      });
    }
  });

  const customBgInput = document.getElementById('bg-custom');
  if (customBgInput && currentBgColor.startsWith('#')) {
    customBgInput.value = currentBgColor.slice(0, 7);
  }

  const colorGrid = document.getElementById('colorGrid');
  if (colorGrid) {
    colorGrid.innerHTML = '';
    SWIPE_COLORS.forEach(color => {
      const btn = document.createElement('button');
      btn.className = 'color-btn';
      btn.style.backgroundColor = color;
      if (color === '#ffffff') btn.style.border = '1px solid #cbd5e1';
      btn.addEventListener('click', () => {
        toolColors[currentTool] = color;
        currentColor = color; 
        updateToolIcons();
        const cPicker = document.getElementById('colorPicker');
        if (cPicker) cPicker.value = color;
        document.getElementById('color-popover').classList.add('hidden');
      });
      colorGrid.appendChild(btn);
    });
    
    const rainbowBtn = document.createElement('button');
    rainbowBtn.className = 'color-btn';
    rainbowBtn.style.background = 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)';
    rainbowBtn.title = "Custom Color";
    rainbowBtn.addEventListener('click', () => {
      document.getElementById('color-popover').classList.add('hidden');
      document.getElementById('colorPicker')?.click();
    });
    colorGrid.appendChild(rainbowBtn);
  }

  const loader = document.createElement('div');
  loader.id = 'export-loader';
  loader.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.6);z-index:999999;display:none;justify-content:center;align-items:center;color:white;font-size:24px;font-weight:bold;backdrop-filter:blur(4px);flex-direction:column;';
  loader.innerHTML = `
    <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite; margin-bottom: 16px;"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>
    Processing... Please wait.
    <style>@keyframes spin { 100% { transform: rotate(360deg); } }</style>
  `;
  document.body.appendChild(loader);

  const modalOverlay = document.createElement('div');
  modalOverlay.id = 'page-picker-modal';
  modalOverlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.6);z-index:999998;display:none;justify-content:center;align-items:center;backdrop-filter:blur(4px);';
  modalOverlay.innerHTML = `
    <div style="background:white; border-radius:16px; width:90vw; max-width:850px; height:80vh; display:flex; flex-direction:column; box-shadow:0 10px 40px rgba(0,0,0,0.3); overflow:hidden;">
      <div style="padding:20px 24px; border-bottom:1px solid #e0e4e8; display:flex; justify-content:space-between; align-items:center; background:#ffffff;">
        <h2 style="margin:0; font-size:22px; color:#1e293b; font-weight:700;">Select Pages to Export</h2>
        <div style="display:flex; gap:12px; align-items:center;">
          <button id="selectAllBtn" style="padding:8px 16px; background:#f0f4f8; border:1px solid #e0e4e8; border-radius:8px; cursor:pointer; font-weight:600; color:#5d35ff; font-family:inherit;">Select All / None</button>
          <button id="closeModalBtn" style="background:none; border:none; font-size:32px; cursor:pointer; color:#94a3b8; line-height:1; padding:0; height:32px; width:32px; display:flex; align-items:center; justify-content:center;">&times;</button>
        </div>
      </div>
      <div id="pageGrid" style="padding:24px; display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:20px; overflow-y:auto; flex:1; background:#f8f9fa;">
      </div>
      <div style="padding:20px 24px; border-top:1px solid #e0e4e8; display:flex; justify-content:flex-end; gap:12px; background:#ffffff;">
        <button id="cancelExportBtn" style="padding:12px 24px; border:1px solid #cbd5e1; background:white; border-radius:10px; cursor:pointer; font-weight:600; color:#64748b; font-family:inherit; font-size:15px;">Cancel</button>
        <button id="confirmExportBtn" style="padding:12px 32px; border:none; background:#5d35ff; border-radius:10px; cursor:pointer; font-weight:600; color:white; font-family:inherit; font-size:15px; box-shadow:0 4px 12px rgba(93, 53, 255, 0.3);">Export Selected</button>
      </div>
    </div>
  `;
  document.body.appendChild(modalOverlay);

  document.getElementById('closeModalBtn').onclick = closePagePicker;
  document.getElementById('cancelExportBtn').onclick = closePagePicker;
  
  document.getElementById('confirmExportBtn').onclick = () => {
    const cards = document.querySelectorAll('.page-card.selected');
    const selectedIndices = Array.from(cards).map(c => parseInt(c.dataset.index));
    if (selectedIndices.length === 0) {
      alert("Please select at least one page to export.");
      return;
    }
    const callback = pendingExportCallback;
    closePagePicker();
    if(callback) callback(selectedIndices);
  };

  const exportMenu = document.getElementById('exportDropdownMenu');
  const btnMore = document.getElementById('btnMore');
  const moreMenu = document.getElementById('moreDropdownMenu');

  if (btnMore && moreMenu) {
    btnMore.addEventListener('click', (e) => {
      e.stopPropagation();
      moreMenu.classList.toggle('hidden');
      if (exportMenu) exportMenu.classList.add('hidden');
      closePopovers();
    });
  }

  const btnStylusGroup = document.getElementById('btnStylusGroup');
  const stylusPopover = document.getElementById('stylus-popover');
  const btnShapesGroup = document.getElementById('btnShapesGroup');
  const shapesPopover = document.getElementById('shapes-popover');

  btnStylusGroup?.addEventListener('click', (e) => { e.stopPropagation(); closePopovers(); stylusPopover.classList.toggle('hidden'); shapesPopover?.classList.add('hidden'); });
  btnShapesGroup?.addEventListener('click', (e) => { e.stopPropagation(); closePopovers(); shapesPopover.classList.toggle('hidden'); stylusPopover?.classList.add('hidden'); });

  window.addEventListener('click', (e) => {
    if (!e.target.closest('.export-menu-container')) exportMenu?.classList.add('hidden');
    if (!e.target.closest('.more-menu-container')) moreMenu?.classList.add('hidden');
    if (!e.target.closest('.geometry-tools-container')) document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
    
    if (!e.target.closest('#btnStylusGroup') && !e.target.closest('#stylus-popover')) stylusPopover?.classList.add('hidden');
    if (!e.target.closest('#btnShapesGroup') && !e.target.closest('#shapes-popover')) shapesPopover?.classList.add('hidden');

    if (!e.target.closest('.tool') && !e.target.closest('.popover') && !e.target.closest('#simulationsModal') && !e.target.closest('#profileModal')) {
       closePopovers();
    }
  });

  const setBg = (color) => { 
    currentBgColor = color; 
    localStorage.setItem('smartboard_bgColor', color); 
    updateTheme(color);
    redrawBoard(); 
  };
  document.getElementById('bg-white')?.addEventListener('click', () => setBg('#ffffff'));
  document.getElementById('bg-black')?.addEventListener('click', () => setBg('#1e1e1e'));
  document.getElementById('bg-green')?.addEventListener('click', () => setBg('#1a4a28'));
  document.getElementById('bg-custom')?.addEventListener('input', (e) => setBg(e.target.value));

  const setPat = (pat) => { 
    currentBgPattern = pat; 
    localStorage.setItem('smartboard_bgPattern', pat); 
    redrawBoard(); 
  };
  document.getElementById('pat-plain')?.addEventListener('click', () => setPat('plain'));
  document.getElementById('pat-grid')?.addEventListener('click', () => setPat('grid'));
  document.getElementById('pat-lines')?.addEventListener('click', () => setPat('lines'));
});

function handleScreenAutoAdjust() {
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  
  [bgCanvas, canvas, draftCanvas].forEach(c => {
    c.width = w * dpr;
    c.height = h * dpr;
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
  });
  
  bgCtx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  draftCtx.setTransform(1, 0, 0, 1, 0, 0);
  
  bgCtx.scale(dpr, dpr);
  ctx.scale(dpr, dpr);
  draftCtx.scale(dpr, dpr);
  
  redrawBoard();
}

function initCanvas() {
  handleScreenAutoAdjust();
  undoStack = [];
  redoStack = [];
  saveState();
}

window.addEventListener('resize', handleScreenAutoAdjust);
window.addEventListener('orientationchange', handleScreenAutoAdjust);
initCanvas();

function getCoordinates(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

function syncCurrentPage() {
  pagesData[currentPageIndex].shapes = JSON.parse(JSON.stringify(shapes));
  pagesData[currentPageIndex].undoStack = [...undoStack];
  pagesData[currentPageIndex].redoStack = [...redoStack];
}

function loadPage(index) {
  syncCurrentPage(); 
  currentPageIndex = index;
  
  shapes = JSON.parse(JSON.stringify(pagesData[currentPageIndex].shapes));
  undoStack = [...pagesData[currentPageIndex].undoStack];
  redoStack = [...pagesData[currentPageIndex].redoStack];
  
  redrawBoard();
  updatePaginationUI();
}

function updatePaginationUI() {
  const pageDisplay = document.getElementById('pageDisplay');
  if (pageDisplay) pageDisplay.textContent = `${currentPageIndex + 1}/${pagesData.length}`;
  
  const prevBtn = document.getElementById('btnPrevPage');
  const nextBtn = document.getElementById('btnNextPage');
  
  if (prevBtn) {
    if (currentPageIndex === 0) prevBtn.classList.add('disabled');
    else prevBtn.classList.remove('disabled');
  }
  if (nextBtn) {
    if (currentPageIndex === pagesData.length - 1) nextBtn.classList.add('disabled');
    else nextBtn.classList.remove('disabled');
  }
}

document.getElementById('btnAddPage')?.addEventListener('click', () => {
  syncCurrentPage();
  pagesData.push({ shapes: [], undoStack: [], redoStack: [] });
  currentPageIndex = pagesData.length - 1;
  
  shapes = [];
  undoStack = [];
  redoStack = [];
  saveState();
  redrawBoard();
  updatePaginationUI();
});

document.getElementById('btnPrevPage')?.addEventListener('click', () => {
  if (currentPageIndex > 0) loadPage(currentPageIndex - 1);
});

document.getElementById('btnNextPage')?.addEventListener('click', () => {
  if (currentPageIndex < pagesData.length - 1) loadPage(currentPageIndex + 1);
});

const sizePopover = document.getElementById('size-popover');
const colorPopover = document.getElementById('color-popover');
const sizePicker = document.getElementById('sizePicker');
const sizeValueDisplay = document.getElementById('sizeValue');
const sizePreviewCircle = document.getElementById('sizePreviewCircle');

let tapCounts = {};
let tapTimers = {};

function closePopovers() {
  if(sizePopover) sizePopover.classList.add('hidden');
  if(colorPopover) colorPopover.classList.add('hidden');
  document.getElementById('stylus-popover')?.classList.add('hidden');
  document.getElementById('shapes-popover')?.classList.add('hidden');
  document.getElementById('eraser-popover')?.classList.add('hidden');
}

function positionPopover(popover, targetBtn) {
  popover.style.visibility = 'hidden'; 
  popover.classList.remove('hidden');
  
  requestAnimationFrame(() => {
    const rect = targetBtn.getBoundingClientRect();
    popover.style.left = `${rect.left + (rect.width / 2)}px`;
    popover.style.top = `${rect.top - popover.offsetHeight - 15}px`; 
    popover.style.transform = 'translateX(-50%)';
    popover.style.visibility = 'visible';
  });
}

function updateSizePreview() {
  if (sizePreviewCircle) {
    sizePreviewCircle.style.width = `${toolSizes[currentTool]}px`;
    sizePreviewCircle.style.height = `${toolSizes[currentTool]}px`;
    sizePreviewCircle.style.backgroundColor = toolColors[currentTool];
  }
}

const sizePreviewContainer = document.querySelector('.size-preview');
if (sizePreviewContainer) {
  sizePreviewContainer.addEventListener('click', () => {
    if (currentTool === 'eraser' || currentTool === 'select') return;
    if (sizePopover) sizePopover.classList.add('hidden');
    if (colorPopover) {
      const activeBtn = document.querySelector('.tool.active');
      if (activeBtn) positionPopover(colorPopover, activeBtn);
    }
  });
}

sizePicker?.addEventListener('input', (e) => {
  let val = parseInt(e.target.value);
  let threshold = 1;
  let steps = [1];

  if (['pen', 'line', 'rect', 'circle', 'text'].includes(currentTool)) {
      for(let i=3; i<=30; i+=3) steps.push(i);
      threshold = 1;
  } else if (['marker', 'highlighter'].includes(currentTool)) {
      for(let i=6; i<=60; i+=6) steps.push(i);
      threshold = 2;
  } else {
      for(let i=5; i<=100; i+=5) steps.push(i);
      threshold = 2;
  }

  for (let step of steps) {
      if (Math.abs(val - step) <= threshold) {
          val = step;
          e.target.value = val; 
          break;
      }
  }

  setToolSize(currentTool, val);
  if (sizeValueDisplay) sizeValueDisplay.textContent = `${val}px`;
  updateSizePreview();
});

const mainColorPicker = document.getElementById('colorPicker');
if (mainColorPicker) {
  mainColorPicker.addEventListener('input', (e) => {
    currentColor = e.target.value;
    if (currentTool && currentTool !== 'eraser' && currentTool !== 'select') {
      toolColors[currentTool] = currentColor;
      updateToolIcons();
    }
    updateSizePreview();
  });
}

function handleToolAction(selectedTool) {
  if (selectedTool === 'sticky') {
    createStickyNote();
    return;
  }
  if (selectedTool === 'image') {
    document.getElementById('imageInput')?.click();
    return;
  }
  if (selectedTool === 'text') {
    currentTool = 'text';
    const textVal = prompt("Enter Text:");
    if (textVal) {
      shapes.push({
        tool: 'text',
        text: textVal,
        x: window.innerWidth / 2 - 50,
        y: window.innerHeight / 2,
        color: toolColors.text,
        size: toolSizes.text,
        w: textVal.length * toolSizes.text * 3,
        h: toolSizes.text * 5
      });
      saveState();
      redrawBoard();
    }
    document.getElementById('moreDropdownMenu')?.classList.add('hidden');
    return;
  }
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('.tool-trigger');
  if (trigger) {
    handleToolAction(trigger.dataset.tool);
  }
});

// ===== SELECT: direct original behavior (no submenu) =====
const btnSelect = document.getElementById('btnSelect');
btnSelect?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  closePopovers();
  currentTool = 'select';
  selectedShapes = [];
  lassoBox = null;
  document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
  btnSelect.classList.add('active');
  redrawBoard();
}, true);

// ===== ERASER TOOL SUITE =====
const btnEraserMenu = document.getElementById('btnEraserMenu');
const eraserPopover = document.getElementById('eraser-popover');
const btnNormalEraser = document.getElementById('btnNormalEraser');
const btnSelectedEraser = document.getElementById('btnSelectedEraser');
const btnClearAll = document.getElementById('btnClearAll');

function activateEraserMode(mode) {
  closePopovers();
  currentTool = mode;
  selectedShapes = [];
  lassoBox = null;
  selectedEraserLasso = null;
  document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
  btnEraserMenu?.classList.add('active');
  [btnNormalEraser, btnSelectedEraser].forEach(btn => btn?.classList.remove('active'));
  (mode === 'eraser' ? btnNormalEraser : btnSelectedEraser)?.classList.add('active');
  redrawBoard();
}

btnEraserMenu?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  closePopovers();
  eraserPopover?.classList.toggle('hidden');
}, true);

btnNormalEraser?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  activateEraserMode('eraser');
}, true);

btnSelectedEraser?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  activateEraserMode('selected-eraser');
}, true);

btnClearAll?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  closePopovers();
  shapes = [];
  selectedShapes = [];
  selectedEraserLasso = null;
  lassoBox = null;
  isDragging = false;
  isResizing = false;
  resizeShape = null;
  selectionResizeState = null;
  selectionMenu.style.display = 'none';
  saveState();
  syncCurrentPage();
  redrawBoard();
}, true);

document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.openx-eraser-container')) eraserPopover?.classList.add('hidden');
});

document.querySelectorAll('.tool:not(#btnOpenSimulations):not(#btnOpenProfile):not(#btnAppExit):not(#btnSelect):not(#btnEraserMenu):not(#btnNormalEraser):not(#btnSelectedEraser):not(#btnClearAll)').forEach(button => {
  button.oncontextmenu = (e) => e.preventDefault();

  button.addEventListener('pointerdown', (e) => {
    const targetBtn = e.currentTarget; 
    const selectedTool = targetBtn.dataset.tool;
    if (!selectedTool) return;

    if (['sticky', 'image', 'text'].includes(selectedTool)) {
      handleToolAction(selectedTool);
      return;
    }

    const isStylusGroup = targetBtn.id === 'btnStylusGroup';
    const isShapesGroup = targetBtn.id === 'btnShapesGroup';
    const isSubTool = targetBtn.closest('.horizontal-popover');
    
    let toolName = selectedTool;

    if (isStylusGroup || isShapesGroup) {
        e.stopPropagation();
        const popoverId = isStylusGroup ? 'stylus-popover' : 'shapes-popover';
        const otherPopoverId = isStylusGroup ? 'shapes-popover' : 'stylus-popover';
        
        tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
        clearTimeout(tapTimers[toolName]);

        if (tapCounts[toolName] === 1) {
            closePopovers();
            document.getElementById(otherPopoverId)?.classList.add('hidden');
            document.getElementById(popoverId)?.classList.remove('hidden');
            document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
            targetBtn.classList.add('active');
        } else if (tapCounts[toolName] === 2) {
            closePopovers();
            if (sizePicker && sizePopover) {
                sizePicker.max = toolMaxSizes[currentTool] || 50;
                sizePicker.value = toolSizes[currentTool];
                if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[currentTool]}px`;
                updateSizePreview();
                positionPopover(sizePopover, targetBtn);
            }
        } else if (tapCounts[toolName] >= 3) {
            closePopovers();
            if (colorPopover) positionPopover(colorPopover, targetBtn);
            tapCounts[toolName] = 0;
        }

        tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
        return;
    }

    if (isSubTool) {
        e.stopPropagation();
        tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
        clearTimeout(tapTimers[toolName]);
        
        let groupBtn = null;
        if (['pen', 'highlighter', 'marker', 'glitter', 'textpen', 'chinese'].includes(toolName)) groupBtn = document.getElementById('btnStylusGroup');
        if (['line', 'circle', 'rect', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(toolName)) groupBtn = document.getElementById('btnShapesGroup');

        if (tapCounts[toolName] === 1) {
            closePopovers();
            document.querySelectorAll('.horizontal-popover .tool').forEach(btn => btn.classList.remove('active'));
            targetBtn.classList.add('active');
            
            if (groupBtn) {
                groupBtn.innerHTML = targetBtn.innerHTML;
                groupBtn.dataset.tool = toolName;
                document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
                groupBtn.classList.add('active');
                groupBtn.nextElementSibling.classList.remove('hidden'); 
            }

            currentTool = toolName;
            currentColor = toolColors[currentTool] || '#000000';
            currentSize = toolSizes[currentTool] || 4;
            if (mainColorPicker) mainColorPicker.value = currentColor;
            updateSizePreview();
        } else if (tapCounts[toolName] === 2) {
            closePopovers();
            if (sizePicker && sizePopover) {
                sizePicker.max = toolMaxSizes[currentTool] || 50;
                sizePicker.value = toolSizes[currentTool];
                if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[currentTool]}px`;
                updateSizePreview();
                positionPopover(sizePopover, groupBtn || targetBtn);
            }
        } else if (tapCounts[toolName] >= 3) {
            closePopovers();
            if (colorPopover) positionPopover(colorPopover, groupBtn || targetBtn);
            tapCounts[toolName] = 0;
        }

        tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
        return;
    }

    tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
    clearTimeout(tapTimers[toolName]);

    if (tapCounts[toolName] === 1) {
        closePopovers();
        document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
        targetBtn.classList.add('active');
        currentTool = toolName;
        currentColor = toolColors[currentTool] || '#000000';
        currentSize = toolSizes[currentTool] || 4;
        if (mainColorPicker) mainColorPicker.value = currentColor;
        updateSizePreview();
    } else if (tapCounts[toolName] === 2) {
        closePopovers();
        if (sizePicker && sizePopover) {
            sizePicker.max = toolMaxSizes[currentTool] || 50;
            sizePicker.value = toolSizes[currentTool];
            if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[currentTool]}px`;
            updateSizePreview();
            positionPopover(sizePopover, targetBtn);
        }
    } else if (tapCounts[toolName] >= 3) {
        closePopovers();
        if (toolName !== 'eraser' && toolName !== 'select' && colorPopover) {
            positionPopover(colorPopover, targetBtn);
        }
        tapCounts[toolName] = 0;
    }
    tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
  });
});

document.getElementById('selBtnDelete').addEventListener('click', () => {
  deleteSelectedShapes();
});

const btnMainExport = document.getElementById('btnMainExport');
const exportDropdownMenu = document.getElementById('exportDropdownMenu');

if (btnMainExport && exportDropdownMenu) {
  btnMainExport.addEventListener('click', (e) => {
    e.stopPropagation();
    exportDropdownMenu.classList.toggle('hidden');
    document.getElementById('moreDropdownMenu')?.classList.add('hidden');
    closePopovers();
  });
}

const imageInput = document.getElementById('imageInput');
if (imageInput) {
  imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 300;
        const scale = maxWidth / img.width;
        shapes.push({
          tool: 'image',
          imgObj: img,
          imgSrc: event.target.result,
          x: window.innerWidth / 2 - maxWidth / 2,
          y: window.innerHeight / 2 - (img.height * scale) / 2,
          w: maxWidth,
          h: img.height * scale
        });
        saveState();
        redrawBoard();
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    document.getElementById('moreDropdownMenu')?.classList.add('hidden');
  });
}

// --- DYNAMIC CALLIGRAPHIC CHINESE PEN RENDERER ---
function drawCalligraphicStroke(targetCtx, points, baseSize, color) {
  if (!points || points.length === 0) return;
  targetCtx.save();
  targetCtx.strokeStyle = color;
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';

  if (points.length === 1) {
    targetCtx.beginPath();
    targetCtx.arc(points[0].x, points[0].y, baseSize / 2, 0, Math.PI * 2);
    targetCtx.fillStyle = color;
    targetCtx.fill();
    targetCtx.restore();
    return;
  }

  let lastWidth = baseSize;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];

    // Teri math: Calculate distance
    const distance = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
    
    // Saved points mein time nahi hota, isliye standard 16ms (60fps) assume kiya hai taaki speed sahi nikle
    const time = 16; 
    const speed = distance / time;

    // Tera exact logic aur formula (baseSize ke according scale kiya hua taaki size slider chale)
    let targetWidth = 30 / (speed + 1.5) + 2;
    let currentWidth = lastWidth * 0.6 + targetWidth * 0.4;

    if (currentWidth > 40) currentWidth = 40;
    if (currentWidth < 2) currentWidth = 2;

    // Size slider ke hisab se width adjust ki hai
    let finalWidth = currentWidth * (baseSize / 10);

    targetCtx.lineWidth = finalWidth;
    targetCtx.beginPath();
    targetCtx.moveTo(p1.x, p1.y);
    targetCtx.lineTo(p2.x, p2.y);
    targetCtx.stroke();

    lastWidth = currentWidth;
  }
  targetCtx.restore();
}

function drawRainbowStroke(targetCtx, pts, size) {
  if (!pts || !pts.length) return;
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-over';
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';
  targetCtx.lineWidth = size;

  if (pts.length === 1) {
    targetCtx.fillStyle = '#ff3b30';
    targetCtx.beginPath();
    targetCtx.arc(pts[0].x, pts[0].y, size / 2, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
    return;
  }

  // A single anti-aliased, smoothed path prevents the segmented/brush-like look.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
  }
  const dx = maxX - minX, dy = maxY - minY;
  const grad = targetCtx.createLinearGradient(minX, minY, maxX || minX + 1, (Math.abs(dx) + Math.abs(dy) < 1) ? minY + 1 : maxY);
  const stops = [
    [0.00, '#ff3b30'], [0.16, '#ff9500'], [0.32, '#ffcc00'],
    [0.48, '#34c759'], [0.64, '#00c7be'], [0.80, '#007aff'], [1.00, '#af52de']
  ];
  stops.forEach(([stop, color]) => grad.addColorStop(stop, color));
  targetCtx.strokeStyle = grad;

  targetCtx.beginPath();
  targetCtx.moveTo(pts[0].x, pts[0].y);
  if (pts.length === 2) {
    targetCtx.lineTo(pts[1].x, pts[1].y);
  } else {
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], n = pts[i + 1];
      targetCtx.quadraticCurveTo(p.x, p.y, (p.x + n.x) / 2, (p.y + n.y) / 2);
