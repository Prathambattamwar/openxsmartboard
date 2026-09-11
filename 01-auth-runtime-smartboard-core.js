// --- FIREBASE AUTHENTICATION & LICENSE VALIDATION ---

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
    }
    const last = pts[pts.length - 1];
    targetCtx.lineTo(last.x, last.y);
  }
  targetCtx.stroke();
  targetCtx.restore();
}
function renderShapesToCanvas(targetCtx, pageShapes, scaleMultiplier, width, height) {
  targetCtx.save();
  drawBackground(targetCtx, width, height);
  targetCtx.scale(scaleMultiplier, scaleMultiplier);
  
  pageShapes.forEach(stroke => {
    if (['image', 'text', 'line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
      targetCtx.save();
      if (stroke.tool === 'image' && stroke.imgObj) {
        targetCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
      } else if (stroke.tool === 'text') {
        targetCtx.font = `${stroke.size * 5}px sans-serif`;
        targetCtx.fillStyle = stroke.color;
        targetCtx.fillText(stroke.text, stroke.x, stroke.y + stroke.size * 4);
      } else {
        targetCtx.globalCompositeOperation = 'source-over';
        targetCtx.lineCap = 'round';
        targetCtx.lineJoin = 'round';
        targetCtx.strokeStyle = stroke.color;
        targetCtx.lineWidth = stroke.size;
        drawShapePath(targetCtx, stroke);
      }
      targetCtx.restore();
    }
  });
  targetCtx.restore();

  const inkCanvas = document.createElement('canvas');
  inkCanvas.width = width;
  inkCanvas.height = height;
  const inkCtx = inkCanvas.getContext('2d');
  inkCtx.scale(scaleMultiplier, scaleMultiplier);

  pageShapes.forEach(stroke => {
    if (['pen', 'marker', 'highlighter', 'eraser', 'glitter', 'textpen', 'chinese'].includes(stroke.tool)) {
      inkCtx.save();
      if (stroke.tool === 'chinese') {
        drawCalligraphicStroke(inkCtx, stroke.points, stroke.size, stroke.color);
      } else {
        if (stroke.tool === 'highlighter') {
          inkCtx.globalAlpha = 0.35;
          inkCtx.globalCompositeOperation = 'source-over'; 
          inkCtx.lineWidth = stroke.size;
        } else {
          inkCtx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
          const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
          inkCtx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;
        }
        inkCtx.lineCap = 'round';
        inkCtx.lineJoin = 'round';
        inkCtx.strokeStyle = stroke.color;
        
        inkCtx.beginPath();
        const pts = stroke.points;
        if (pts && pts.length > 0) {
          inkCtx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const mid = { x: (pts[i].x + pts[i+1].x) / 2, y: (pts[i].y + pts[i+1].y) / 2 };
            inkCtx.quadraticCurveTo(pts[i].x, pts[i].y, mid.x, mid.y);
          }
          inkCtx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        }
        if (stroke.tool === 'glitter') {
            ctx.lineWidth = stroke.size; ctx.stroke();
            ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
            ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
            drawRainbowStroke(inkCtx, stroke.points, stroke.size);
        } else {
            ctx.stroke();
        }
      }
      inkCtx.restore();
    }
  });

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(inkCanvas, 0, 0);
  targetCtx.restore();
}

function generatePageImage(pageShapes, scaleForThumb = 0.15, quality = 0.75) {
  const cssW = window.innerWidth;
  const cssH = window.innerHeight;
  const physicalW = cssW * scaleForThumb;
  const physicalH = cssH * scaleForThumb;
  
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = physicalW;
  tempCanvas.height = physicalH;
  const tCtx = tempCanvas.getContext('2d');
  
  renderShapesToCanvas(tCtx, pageShapes, scaleForThumb, physicalW, physicalH);
  return tempCanvas.toDataURL('image/jpeg', quality);
}

let pendingExportCallback = null;

function openPagePicker(callback) {
  syncCurrentPage();
  pendingExportCallback = callback;
  
  const modal = document.getElementById('page-picker-modal');
  const grid = document.getElementById('pageGrid');
  grid.innerHTML = '';
  
  pagesData.forEach((page, index) => {
    const thumbUrl = generatePageImage(page.shapes, 0.15, 0.5); 
    
    const card = document.createElement('div');
    card.className = 'page-card selected'; 
    card.dataset.index = index;
    card.style.cssText = 'border:3px solid #5d35ff; border-radius:12px; background:white; cursor:pointer; overflow:hidden; position:relative; box-shadow:0 4px 12px rgba(0,0,0,0.08); transition:transform 0.1s;';
    
    card.innerHTML = `
      <div style="padding:10px 14px; background:#f0f4f8; border-bottom:1px solid #e0e4e8; font-size:14px; font-weight:700; color:#334155; display:flex; justify-content:space-between; align-items:center;">
        <span>Page ${index + 1}</span>
        <div class="check-icon" style="height:20px; width:20px; background:#5d35ff; color:white; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px;">✓</div>
      </div>
      <div style="height:140px; width:100%; display:flex; justify-content:center; align-items:center; background:#e2e8f0; position:relative;">
        <img src="${thumbUrl}" style="max-width:100%; max-height:100%; object-fit:contain; pointer-events:none;" />
      </div>
    `;
    
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
      if (card.classList.contains('selected')) {
        card.style.borderColor = '#5d35ff';
        card.querySelector('.check-icon').style.background = '#5d35ff';
        card.querySelector('.check-icon').style.color = 'white';
      } else {
        card.style.borderColor = 'transparent';
        card.querySelector('.check-icon').style.background = '#cbd5e1';
        card.querySelector('.check-icon').style.color = 'transparent';
      }
    });
    grid.appendChild(card);
  });
  
  document.getElementById('selectAllBtn').onclick = () => {
    const cards = grid.querySelectorAll('.page-card');
    const allSelected = Array.from(cards).every(c => c.classList.contains('selected'));
    
    cards.forEach(card => {
       if (allSelected) {
         card.classList.remove('selected');
         card.style.borderColor = 'transparent';
         card.querySelector('.check-icon').style.background = '#cbd5e1';
         card.querySelector('.check-icon').style.color = 'transparent';
       } else {
         card.classList.add('selected');
         card.style.borderColor = '#5d35ff';
         card.querySelector('.check-icon').style.background = '#5d35ff';
         card.querySelector('.check-icon').style.color = 'white';
       }
    });
  };

  modal.style.display = 'flex';
}

function closePagePicker() {
  document.getElementById('page-picker-modal').style.display = 'none';
  pendingExportCallback = null;
}

function downloadFile(filename, content) {
  const blob = new Blob([content], { type: 'application/octet-stream' });
  const link = document.createElement('a');
  link.download = filename;
  link.href = URL.createObjectURL(blob);
  link.click();
}

document.getElementById('btnSaveCurrent')?.addEventListener('click', () => {
  let fileName = prompt("Enter a file name for this page:", `smartboard-page-${currentPageIndex + 1}`);
  if (!fileName) return; 
  if (!fileName.endsWith('.oxsb')) fileName += '.oxsb';

  syncCurrentPage();
  const singlePageData = {
    version: "1.1",
    pages: [{
      shapes: pagesData[currentPageIndex].shapes.map(s => {
        if (s.tool === 'image') return { ...s, imgObj: null };
        return s;
      })
    }]
  };
  downloadFile(fileName, JSON.stringify(singlePageData));
});

document.getElementById('btnSaveAll')?.addEventListener('click', () => {
  openPagePicker((exportIndices) => {
    let fileName = prompt("Enter a file name for this project:", "smartboard-document");
    if (!fileName) return; 
    if (!fileName.endsWith('.oxsb')) fileName += '.oxsb';

    const exportPages = exportIndices.map(idx => ({
      shapes: pagesData[idx].shapes.map(s => {
        if (s.tool === 'image') return { ...s, imgObj: null };
        return s;
      })
    }));

    downloadFile(fileName, JSON.stringify({ version: "1.1", pages: exportPages }));
  });
});

const btnOpenDoc = document.getElementById('btnOpenDoc');
const projectInput = document.getElementById('projectInput');
if (btnOpenDoc && projectInput) {
  btnOpenDoc.addEventListener('click', () => projectInput.click());
  projectInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.pages && Array.isArray(data.pages)) {
          pagesData = data.pages.map(p => ({
            // app.js mein projectInput.addEventListener ke andar ye change karein:
shapes: p.shapes.map(s => {
  if (s.tool === 'image' && s.imgSrc) {
    const img = new Image();
    // YEH LINE MISSING THI: Image load hone ke baad board ko wapas draw karna zaroori hai
    img.onload = () => redrawBoard(); 
    img.src = s.imgSrc;
    return { ...s, imgObj: img };
  }
  return s;
}),
            undoStack: [], redoStack: []
          }));
          loadPage(0);
        }
      } catch (err) { alert("Invalid board document file."); }
    };
    reader.readAsText(file);
  });
}

document.getElementById('btnExportPDF')?.addEventListener('click', async () => {
  openPagePicker((exportIndices) => {
    let fileName = prompt("Enter a file name for your PDF:", "smartboard-document");
    if (!fileName) return;
    if (!fileName.endsWith('.pdf')) fileName += '.pdf';

    if (!window.jspdf) {
      alert("PDF library is missing. Check your internet connection.");
      return;
    }
    
    const loader = document.getElementById('export-loader');
    if(loader) loader.style.display = 'flex';

    setTimeout(() => {
      try {
        const { jsPDF } = window.jspdf;
        
        const MAX_EXPORT_WIDTH = 2560; 
        const cssW = window.innerWidth;
        const cssH = window.innerHeight;
        const dpr = window.devicePixelRatio || 1;
        
        let exportScale = dpr;
        if ((cssW * dpr) > MAX_EXPORT_WIDTH) {
          exportScale = MAX_EXPORT_WIDTH / cssW;
        }
        const exportWidth = cssW * exportScale;
        const exportHeight = cssH * exportScale;

        const pdf = new jsPDF('landscape', 'px', [exportWidth, exportHeight]);
        
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = exportWidth;
        tempCanvas.height = exportHeight;
        const tCtx = tempCanvas.getContext('2d');

        exportIndices.forEach((pageIdx, step) => {
          renderShapesToCanvas(tCtx, pagesData[pageIdx].shapes, exportScale, exportWidth, exportHeight);
          const imgData = tempCanvas.toDataURL('image/jpeg', 0.7);
          if (step > 0) pdf.addPage([exportWidth, exportHeight], 'landscape');
          pdf.addImage(imgData, 'JPEG', 0, 0, exportWidth, exportHeight);
        });

        pdf.save(fileName);

      } catch (error) {
        console.error("PDF Export failed:", error);
        alert("An error occurred. The board might be too large for the device memory.");
      } finally {
        if(loader) loader.style.display = 'none';
      }
    }, 50);
  });
});

function saveState() {
  undoStack.push(JSON.parse(JSON.stringify(shapes.map(s => {
    if (s.tool === 'image') return { ...s, imgObj: null }; 
    return s;
  }))));
  
  undoStack[undoStack.length - 1].forEach((s, idx) => {
    if (s.tool === 'image') s.imgObj = shapes[idx].imgObj;
  });

  redoStack = []; 
}

document.getElementById('btnUndo')?.addEventListener('click', () => {
  if (undoStack.length > 1) {
    redoStack.push(undoStack.pop());
    const restoredState = undoStack[undoStack.length - 1];
    shapes = JSON.parse(JSON.stringify(restoredState));
    
    shapes.forEach((s, idx) => {
      if (s.tool === 'image') s.imgObj = restoredState[idx].imgObj;
    });
    redrawBoard();
  }
});

document.getElementById('btnRedo')?.addEventListener('click', () => {
  if (redoStack.length > 0) {
    const nextState = redoStack.pop();
    undoStack.push(nextState);
    shapes = JSON.parse(JSON.stringify(nextState));
    
    shapes.forEach((s, idx) => {
      if (s.tool === 'image') s.imgObj = nextState[idx].imgObj;
    });
    redrawBoard();
  }
});

function getClusters(pointersMap, radius) {
  const pointers = Array.from(pointersMap.entries()).map(([id, data]) => {
    const lastPt = data.points[data.points.length - 1];
    return { id, x: lastPt.x, y: lastPt.y, data };
  });

  const clusters = [];
  const visited = new Set();

  for (let i = 0; i < pointers.length; i++) {
    if (visited.has(pointers[i].id)) continue;
    const cluster = [pointers[i]];
    visited.add(pointers[i].id);
    let queue = [pointers[i]];
    
    while (queue.length > 0) {
      const current = queue.shift();
      for (let j = 0; j < pointers.length; j++) {
        if (!visited.has(pointers[j].id)) {
          const dist = Math.hypot(current.x - pointers[j].x, current.y - pointers[j].y);
          if (dist <= radius) {
            visited.add(pointers[j].id);
            cluster.push(pointers[j]);
            queue.push(pointers[j]);
          }
        }
      }
    }
    clusters.push(cluster);
  }
  return clusters;
}

function processEraserClusters() {
  if (activePointers.size === 0 && activeErasers.size === 0) return;
  const clusters = getClusters(activePointers, CLUSTER_PROXIMITY_RADIUS);
  const currentEraserIds = new Set();

  clusters.forEach(cluster => {
    if (cluster.length >= 2) {
      const cx = cluster.reduce((sum, p) => sum + p.x, 0) / cluster.length;
      const cy = cluster.reduce((sum, p) => sum + p.y, 0) / cluster.length;
      const clusterId = cluster.map(p => p.id).sort().join('_');
      currentEraserIds.add(clusterId);

      cluster.forEach(p => p.data.isInvalidated = true);

      let eStroke = activeErasers.get(clusterId);
      if (!eStroke) {
        eStroke = { tool: 'eraser', isPalm: true, color: '#000000', size: 4, points: [] };
        activeErasers.set(clusterId, eStroke);
      }
      eStroke.points.push({ x: cx, y: cy });
      
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy, PALM_ERASER_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      needsDraftRender = true;
    }
  });

  for (const [eId, eStroke] of activeErasers.entries()) {
    if (!currentEraserIds.has(eId)) {
      if (eStroke.points.length > 0) {
        shapes.push({
          tool: 'eraser',
          isPalm: true,
          points: [...eStroke.points],
          color: '#000000',
          size: 4
        });
      }
      activeErasers.delete(eId);
    }
  }
}

function drawShapePath(targetCtx, stroke) {
  targetCtx.beginPath();
  
  let x1, y1, x2, y2;
  if (stroke.x !== undefined && stroke.w !== undefined) {
     x1 = stroke.x; y1 = stroke.y; x2 = stroke.x + stroke.w; y2 = stroke.y + stroke.h;
  } else if (stroke.x !== undefined && stroke.radius !== undefined) {
     x1 = stroke.x - stroke.radius; y1 = stroke.y - stroke.radius; x2 = stroke.x + stroke.radius; y2 = stroke.y + stroke.radius;
  } else {
     x1 = stroke.x1; y1 = stroke.y1; x2 = stroke.x2; y2 = stroke.y2;
  }
  
  const w = x2 - x1, h = y2 - y1;
  const cx = x1 + w/2, cy = y1 + h/2;

  if (stroke.tool === 'line') {
      targetCtx.moveTo(x1, y1); targetCtx.lineTo(x2, y2);
  } else if (stroke.tool === 'rect') {
      targetCtx.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(w), Math.abs(h));
  } else if (stroke.tool === 'circle') {
      if (stroke.radius) targetCtx.arc(stroke.x, stroke.y, stroke.radius, 0, Math.PI * 2);
      else targetCtx.ellipse(cx, cy, Math.abs(w/2), Math.abs(h/2), 0, 0, Math.PI * 2);
  } else if (stroke.tool === 'triangle') {
      targetCtx.moveTo(cx, Math.min(y1, y2)); 
      targetCtx.lineTo(Math.max(x1, x2), Math.max(y1, y2)); 
      targetCtx.lineTo(Math.min(x1, x2), Math.max(y1, y2)); 
      targetCtx.closePath();
  } else if (['pentagon', 'hexagon', 'heptagon', 'octagon'].includes(stroke.tool)) {
      const sides = { pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8 }[stroke.tool];
      const rx = Math.abs(w/2), ry = Math.abs(h/2);
      for (let i = 0; i <= sides; i++) {
          const angle = i * (2 * Math.PI / sides) - Math.PI / 2;
          const px = cx + rx * Math.cos(angle);
          const py = cy + ry * Math.sin(angle);
          if (i === 0) targetCtx.moveTo(px, py); else targetCtx.lineTo(px, py);
      }
  } else if (stroke.tool === 'cylinder') {
      const rx = Math.abs(w/2), ry = Math.abs(h * 0.15);
      targetCtx.ellipse(cx, Math.min(y1, y2) + ry, rx, ry, 0, 0, Math.PI * 2);
      targetCtx.moveTo(cx + rx, Math.min(y1, y2) + ry); targetCtx.lineTo(cx + rx, Math.max(y1, y2) - ry);
      targetCtx.ellipse(cx, Math.max(y1, y2) - ry, rx, ry, 0, 0, Math.PI * 2);
      targetCtx.moveTo(cx - rx, Math.max(y1, y2) - ry); targetCtx.lineTo(cx - rx, Math.min(y1, y2) + ry);
  } else if (['cube', 'cuboid'].includes(stroke.tool)) {
      const minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
      const minY = Math.min(y1, y2), maxY = Math.max(y1, y2);
      const absW = maxX - minX, absH = maxY - minY;
      const frontX = minX, frontY = minY + absH * 0.3;
      const frontW = absW * 0.7, frontH = absH * 0.7;
      const backX = minX + absW * 0.3, backY = minY;
      const backW = absW * 0.7, backH = absH * 0.7;
      targetCtx.rect(frontX, frontY, frontW, frontH); targetCtx.rect(backX, backY, backW, backH);
      targetCtx.moveTo(frontX, frontY); targetCtx.lineTo(backX, backY);
      targetCtx.moveTo(frontX + frontW, frontY); targetCtx.lineTo(backX + backW, backY);
      targetCtx.moveTo(frontX, frontY + frontH); targetCtx.lineTo(backX, backY + backH);
      targetCtx.moveTo(frontX + frontW, frontY + frontH); targetCtx.lineTo(backX + backW, backY + backH);
  }
  targetCtx.stroke();
}

function getShapeBounds(shape) {
  if (!shape) return null;
  if (shape.tool === 'line') {
    return { minX: Math.min(shape.x1, shape.x2), minY: Math.min(shape.y1, shape.y2), maxX: Math.max(shape.x1, shape.x2), maxY: Math.max(shape.y1, shape.y2) };
  }
  if (shape.tool === 'circle') {
    return { minX: shape.x - shape.radius, minY: shape.y - shape.radius, maxX: shape.x + shape.radius, maxY: shape.y + shape.radius };
  }
  if (['rect','image','text','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(shape.tool)) {
    const w = shape.w || (shape.tool === 'text' ? Math.max(20, (shape.text?.length || 1) * (shape.size || 4) * 3) : 0);
    const h = shape.h || (shape.tool === 'text' ? Math.max(20, (shape.size || 4) * 5) : 0);
    return { minX: Math.min(shape.x, shape.x + w), minY: Math.min(shape.y, shape.y + h), maxX: Math.max(shape.x, shape.x + w), maxY: Math.max(shape.y, shape.y + h) };
  }
  if (shape.points?.length) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    shape.points.forEach(pt => { minX = Math.min(minX, pt.x); minY = Math.min(minY, pt.y); maxX = Math.max(maxX, pt.x); maxY = Math.max(maxY, pt.y); });
    return { minX, minY, maxX, maxY };
  }
  return null;
}

function getSelectionBounds(list = selectedShapes) {
  if (!list?.length) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  list.forEach(shape => {
    const b = getShapeBounds(shape);
    if (!b) return;
    minX = Math.min(minX, b.minX); minY = Math.min(minY, b.minY);
    maxX = Math.max(maxX, b.maxX); maxY = Math.max(maxY, b.maxY);
  });
  if (!Number.isFinite(minX)) return null;
  return { minX, minY, maxX, maxY, width: Math.max(1, maxX-minX), height: Math.max(1, maxY-minY) };
}

function pointInsideSelection(x, y, padding = 10) {
  const b = getSelectionBounds();
  return !!b && x >= b.minX-padding && x <= b.maxX+padding && y >= b.minY-padding && y <= b.maxY+padding;
}

function getResizeHandleAtPosition(x, y) {
  const b = getSelectionBounds();
  if (!b) return null;
  const handles = {
    nw: { x:b.minX, y:b.minY }, ne:{ x:b.maxX, y:b.minY },
    sw: { x:b.minX, y:b.maxY }, se:{ x:b.maxX, y:b.maxY }
  };
  for (const [corner, pt] of Object.entries(handles)) {
    if (Math.hypot(x-pt.x, y-pt.y) <= 18) return { corner, bounds:b };
  }
  return null;
}

function cloneSelectionGeometry(shape) {
  return {
    shape,
    x:shape.x, y:shape.y, w:shape.w, h:shape.h, radius:shape.radius,
    x1:shape.x1, y1:shape.y1, x2:shape.x2, y2:shape.y2,
    size:shape.size,
    points:shape.points ? shape.points.map(p => ({...p})) : null
  };
}

function beginSelectionResize(handleInfo, pointerX, pointerY) {
  const b = handleInfo.bounds;
  const opposite = {
    nw:{x:b.maxX,y:b.maxY}, ne:{x:b.minX,y:b.maxY},
    sw:{x:b.maxX,y:b.minY}, se:{x:b.minX,y:b.minY}
  }[handleInfo.corner];
  selectionResizeState = {
    corner:handleInfo.corner, bounds:{...b}, anchor:opposite,
    startPointer:{x:pointerX,y:pointerY}, items:selectedShapes.map(cloneSelectionGeometry)
  };
}

function resizeSelectedGroup(pointerX, pointerY) {
  const state = selectionResizeState;
  if (!state) return;
  const { bounds:b, anchor, corner } = state;
  const startCorner = {
    nw:{x:b.minX,y:b.minY}, ne:{x:b.maxX,y:b.minY},
    sw:{x:b.minX,y:b.maxY}, se:{x:b.maxX,y:b.maxY}
  }[corner];
  const baseDx = startCorner.x-anchor.x, baseDy = startCorner.y-anchor.y;
  const currDx = pointerX-anchor.x, currDy = pointerY-anchor.y;
  const sx = Math.abs(baseDx) > .001 ? currDx/baseDx : 1;
  const sy = Math.abs(baseDy) > .001 ? currDy/baseDy : 1;
  let scale = Math.abs(sx) < Math.abs(sy) ? Math.abs(sx) : Math.abs(sy);
  scale = Math.max(0.08, Math.min(20, scale));
  state.items.forEach(orig => {
    const s = orig.shape;
    const tx = v => anchor.x + (v-anchor.x) * scale;
    const ty = v => anchor.y + (v-anchor.y) * scale;
    if (s.tool === 'line') {
      s.x1=tx(orig.x1); s.y1=ty(orig.y1); s.x2=tx(orig.x2); s.y2=ty(orig.y2);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else if (s.tool === 'circle') {
      s.x=tx(orig.x); s.y=ty(orig.y); s.radius=Math.max(1, Math.abs(orig.radius||1)*scale);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else if (orig.points) {
      s.points = orig.points.map(pt => ({...pt, x:tx(pt.x), y:ty(pt.y)}));
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else {
      if (orig.x != null) s.x=tx(orig.x);
      if (orig.y != null) s.y=ty(orig.y);
      if (orig.w != null) s.w=Math.max(1, Math.abs(orig.w)*scale);
      if (orig.h != null) s.h=Math.max(1, Math.abs(orig.h)*scale);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    }
  });
}

function pointInPolygon(point, polygon) {
  if (!polygon || polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    const intersect = ((yi > point.y) !== (yj > point.y)) &&
      (point.x < (xj - xi) * (point.y - yi) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function segmentsIntersect(a, b, c, d) {
  const cross = (p,q,r) => (q.x-p.x)*(r.y-p.y) - (q.y-p.y)*(r.x-p.x);
  const c1 = cross(a,b,c), c2 = cross(a,b,d), c3 = cross(c,d,a), c4 = cross(c,d,b);
  if (((c1 > 0 && c2 < 0) || (c1 < 0 && c2 > 0)) && ((c3 > 0 && c4 < 0) || (c3 < 0 && c4 > 0))) return true;
  return false;
}

function segmentTouchesPolygon(a, b, polygon) {
  for (let i=0;i<polygon.length;i++) {
    const c=polygon[i], d=polygon[(i+1)%polygon.length];
    if (segmentsIntersect(a,b,c,d)) return true;
  }
  return false;
}

function shapeRepresentativePoints(shape) {
  const b = getShapeBounds(shape);
  if (!b) return [];
  return [
    {x:(b.minX+b.maxX)/2,y:(b.minY+b.maxY)/2},
    {x:b.minX,y:b.minY},{x:b.maxX,y:b.minY},
    {x:b.maxX,y:b.maxY},{x:b.minX,y:b.maxY}
  ];
}

function eraseInsideSelectedBoundary(polygon) {
  if (!polygon || polygon.length < 3) return;
  const nextShapes = [];
  const strokeTools = new Set(['pen','marker','highlighter','glitter','textpen','chinese']);

  for (const shape of shapes) {
    if (strokeTools.has(shape.tool) && Array.isArray(shape.points) && shape.points.length) {
      const chunks = [];
      let chunk = [];
      for (let i=0;i<shape.points.length;i++) {
        const pt = shape.points[i];
        const inside = pointInPolygon(pt, polygon);
        const crossed = i>0 && segmentTouchesPolygon(shape.points[i-1], pt, polygon);
        if (inside || crossed) {
          if (chunk.length >= 2) chunks.push(chunk);
          chunk = [];
          continue;
        }
        chunk.push({...pt});
      }
      if (chunk.length >= 2) chunks.push(chunk);
      for (const points of chunks) nextShapes.push({...shape, points});
      continue;
    }

    const reps = shapeRepresentativePoints(shape);
    const remove = reps.some(pt => pointInPolygon(pt, polygon));
    if (!remove) nextShapes.push(shape);
  }

  shapes = nextShapes;
  selectedShapes = selectedShapes.filter(shape => shapes.includes(shape));
}

function getShapeAtPosition(x, y) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    const s = shapes[i];
    const b = getShapeBounds(s);
    if (!b) continue;
    const padding = ['pen','marker','highlighter','glitter','textpen','chinese','line'].includes(s.tool) ? 15 : 0;
    if (x >= b.minX-padding && x <= b.maxX+padding && y >= b.minY-padding && y <= b.maxY+padding) return [s];
  }
  return [];
}

function deleteSelectedShapes() {
  if (!selectedShapes.length) return false;
  const selected = new Set(selectedShapes);
  shapes = shapes.filter(s => !selected.has(s));
  selectedShapes = [];
  lassoBox = null;
  isDragging = false;
  isResizing = false;
  resizeShape = null;
  selectionResizeState = null;
  selectionMenu.style.display = 'none';
  saveState();
  redrawBoard();
  return true;
}

function redrawBoard() {
  bgCtx.save();
  bgCtx.setTransform(1, 0, 0, 1, 0, 0);
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  drawBackground(bgCtx, bgCanvas.width, bgCanvas.height);
  bgCtx.restore();

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  shapes.forEach(stroke => {
    if (['image', 'text', 'line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
      bgCtx.save();
      if (stroke.tool === 'image' && stroke.imgObj) {
        bgCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
      } else if (stroke.tool === 'text') {
        bgCtx.font = `${stroke.size * 5}px sans-serif`;
        bgCtx.fillStyle = stroke.color;
        bgCtx.fillText(stroke.text, stroke.x, stroke.y + stroke.size * 4);
      } else {
        bgCtx.globalCompositeOperation = 'source-over';
        bgCtx.lineCap = 'round';
        bgCtx.lineJoin = 'round';
        bgCtx.strokeStyle = stroke.color;
        bgCtx.lineWidth = stroke.size;
        drawShapePath(bgCtx, stroke);
      }
      bgCtx.restore();
    } 
    else if (['pen', 'marker', 'highlighter', 'eraser', 'glitter', 'textpen', 'chinese'].includes(stroke.tool)) {
      ctx.save();
      if (stroke.tool === 'chinese') {
        drawCalligraphicStroke(ctx, stroke.points, stroke.size, stroke.color);
      } else {
        if (stroke.tool === 'highlighter') {
          ctx.globalAlpha = 0.35;
          ctx.globalCompositeOperation = 'source-over'; 
          ctx.lineWidth = stroke.size;
        } else {
          ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
          const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
          ctx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;
        }
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke.color;
        
        ctx.beginPath();
        const pts = stroke.points;
        if (pts && pts.length > 0) {
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const mid = { x: (pts[i].x + pts[i+1].x) / 2, y: (pts[i].y + pts[i+1].y) / 2 };
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, mid.x, mid.y);
          }
          ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        }
        if (stroke.tool === 'glitter') {
            ctx.lineWidth = stroke.size; ctx.stroke();
            ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
            ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
            drawRainbowStroke(ctx, stroke.points, stroke.size);
        } else {
            ctx.stroke();
        }
      }
      ctx.restore();
    }
  });

  // --- FINAL SINGLE UNIFIED BOUNDING BOX FOR MULTIPLE SELECTED SHAPES ---
  if (selectedShapes.length > 0) {
    ctx.save();
    ctx.strokeStyle = '#5d35ff'; 
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    selectedShapes.forEach(stroke => {
      let sx1, sy1, sx2, sy2;
      if (stroke.tool === 'line') {
        sx1 = Math.min(stroke.x1, stroke.x2); sx2 = Math.max(stroke.x1, stroke.x2);
        sy1 = Math.min(stroke.y1, stroke.y2); sy2 = Math.max(stroke.y1, stroke.y2);
      } else if (stroke.tool === 'circle') {
        sx1 = stroke.x - stroke.radius; sx2 = stroke.x + stroke.radius;
        sy1 = stroke.y - stroke.radius; sy2 = stroke.y + stroke.radius;
      } else if (['rect', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
        sx1 = stroke.x; sx2 = stroke.x + (stroke.w || 100);
        sy1 = stroke.y; sy2 = stroke.y + (stroke.h || 40);
      } else if (stroke.points && stroke.points.length > 0) {
        sx1 = Infinity; sy1 = Infinity; sx2 = -Infinity; sy2 = -Infinity;
        stroke.points.forEach(p => {
          sx1 = Math.min(sx1, p.x); sy1 = Math.min(sy1, p.y);
          sx2 = Math.max(sx2, p.x); sy2 = Math.max(sy2, p.y);
        });
      }
      if (sx1 !== undefined) {
        minX = Math.min(minX, sx1);
        minY = Math.min(minY, sy1);
        maxX = Math.max(maxX, sx2);
        maxY = Math.max(maxY, sy2);
      }
    });

    if (minX !== Infinity) {
      // One box encompasses all selected items, with four proportional resize handles.
      ctx.strokeRect(minX - 8, minY - 8, (maxX - minX) + 16, (maxY - minY) + 16);
      ctx.setLineDash([]);
      const handleSize = 12;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#5d35ff';
      [[minX,minY],[maxX,minY],[minX,maxY],[maxX,maxY]].forEach(([hx,hy]) => {
        ctx.fillRect(hx-handleSize/2, hy-handleSize/2, handleSize, handleSize);
        ctx.strokeRect(hx-handleSize/2, hy-handleSize/2, handleSize, handleSize);
      });
    }
    ctx.restore();
  }

  if (selectedEraserLasso?.points?.length) {
    // Selected Eraser preview: smooth freehand dotted path. Do NOT draw a
    // diagonal line back to the starting point while the user is still drawing.
    const pts = selectedEraserLasso.points;
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 7]);
    ctx.lineDashOffset = -2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(239,68,68,.18)';
    ctx.shadowBlur = 3;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 2) {
      ctx.lineTo(pts[1].x, pts[1].y);
    } else {
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      if (pts.length > 2) {
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  if (lassoBox) {
    ctx.save();
    ctx.strokeStyle = '#5d35ff';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(lassoBox.x, lassoBox.y, lassoBox.w, lassoBox.h);
    ctx.restore();
  }

  // --- POSITION AND DISPLAY SELECTION FLOATING MENU ---
  const menu = document.getElementById('floatingSelectionMenu');
  if (menu) {
    if (selectedShapes.length > 0 && currentTool === 'select' && !isDragging && !isResizing && !lassoBox) {
      let minX = Infinity, maxY = -Infinity;
      
      selectedShapes.forEach(s => {
        let sx1, sy2;
        if (s.tool === 'line') { sx1 = Math.min(s.x1, s.x2); sy2 = Math.max(s.y1, s.y2); }
        else if (s.tool === 'circle') { sx1 = s.x - s.radius; sy2 = s.y + s.radius; }
        else if (['rect', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(s.tool)) {
            sx1 = s.x; sy2 = s.y + (s.h || 40);
        } else if (s.points && s.points.length > 0) {
            sx1 = s.points[0].x; sy2 = s.points[0].y;
            s.points.forEach(p => { sx1 = Math.min(sx1, p.x); sy2 = Math.max(sy2, p.y); });
        }
        if (sx1 !== undefined) minX = Math.min(minX, sx1);
        if (sy2 !== undefined) maxY = Math.max(maxY, sy2);
      });
      
      if (minX !== Infinity) {
        menu.style.display = 'flex';
        menu.style.left = `${minX}px`;
        menu.style.top = `${maxY + 20}px`;
      } else {
        menu.style.display = 'none';
      }
    } else {
      menu.style.display = 'none';
    }
  }
}

function renderDraftLayer() {
  if (needsDraftRender) {
    draftCtx.clearRect(0, 0, canvas.width, canvas.height);
    
    activePointers.forEach(stroke => {
      if (!stroke.isInvalidated) {
        if (stroke.tool === 'highlighter') {
          draftCtx.save();
          draftCtx.globalAlpha = 0.35;
          draftCtx.lineCap = 'round';
          draftCtx.lineJoin = 'round';
          draftCtx.strokeStyle = stroke.color;
          draftCtx.lineWidth = stroke.size;
          draftCtx.beginPath();
          draftCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
          for (let i = 1; i < stroke.points.length - 1; i++) {
            const mid = { x: (stroke.points[i].x + stroke.points[i+1].x) / 2, y: (stroke.points[i].y + stroke.points[i+1].y) / 2 };
            draftCtx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, mid.x, mid.y);
          }
          if (stroke.tool === 'glitter') {
            ctx.lineWidth = stroke.size; ctx.stroke();
            ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
            ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
            drawRainbowStroke(draftCtx, stroke.points, stroke.size);
        } else {
              draftCtx.stroke();
          }
          draftCtx.restore();
        } else if (['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
          draftCtx.save();
          draftCtx.lineCap = 'round';
          draftCtx.lineJoin = 'round';
          draftCtx.strokeStyle = stroke.color;
          draftCtx.lineWidth = stroke.size;
          
          const pts = stroke.points;
          if (pts.length >= 2) {
             const start = pts[0];
             const curr = pts[pts.length - 1];
             
             draftCtx.beginPath();
             drawShapePath(draftCtx, { tool: stroke.tool, x1: start.x, y1: start.y, x2: curr.x, y2: curr.y });
          }
          draftCtx.restore();
        }
      }
    });

    activeErasers.forEach(eStroke => {
      if (eStroke.points.length > 0) {
        const pt = eStroke.points[eStroke.points.length - 1];
        draftCtx.globalCompositeOperation = 'source-over';
        draftCtx.beginPath();
        draftCtx.arc(pt.x, pt.y, PALM_ERASER_RADIUS, 0, Math.PI * 2);
        draftCtx.fillStyle = 'rgba(150, 150, 150, 0.5)';
        draftCtx.fill();
        draftCtx.lineWidth = 2;
        draftCtx.strokeStyle = '#999';
        draftCtx.stroke();
      }
    });
    
    needsDraftRender = false;
  }
  requestAnimationFrame(renderDraftLayer);
}
requestAnimationFrame(renderDraftLayer);

let normalEraserCursor = null;

function ensureNormalEraserCursor() {
  if (normalEraserCursor) return normalEraserCursor;

  normalEraserCursor = document.createElement('div');
  normalEraserCursor.id = 'normalEraserCursor';
  Object.assign(normalEraserCursor.style, {
    position: 'fixed',
    width: '30px',
    height: '30px',
    border: '2px solid #64748b',
    borderRadius: '50%',
    pointerEvents: 'none',
    zIndex: '2147483647',
    display: 'none',
    transform: 'translate(-50%, -50%)',
    boxSizing: 'border-box'
  });
  document.body.appendChild(normalEraserCursor);
  return normalEraserCursor;
}

function showNormalEraserCursor(clientX, clientY, size) {
  const cursor = ensureNormalEraserCursor();
  cursor.style.width = `${size}px`;
  cursor.style.height = `${size}px`;
  cursor.style.left = `${clientX}px`;
  cursor.style.top = `${clientY}px`;
  cursor.style.display = 'block';
}

function hideNormalEraserCursor() {
  if (normalEraserCursor) normalEraserCursor.style.display = 'none';
}

function pointToSegmentDistanceForErase(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  if (dx === 0 && dy === 0) return Math.hypot(px - ax, py - ay);

  const t = Math.max(0, Math.min(1,
    ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)
  ));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function eraseStrokeDataAtCircle(points, x, y, radius) {
  if (!points || points.length === 0) return [];

  const r2 = radius * radius;
  const outside = (p) => {
    const dx = p.x - x, dy = p.y - y;
    return (dx * dx + dy * dy) > r2;
  };

  const pieces = [];
  let piece = [];
  const addPoint = (p) => {
    const last = piece[piece.length - 1];
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 0.001) {
      piece.push({ ...p });
    }
  };
  const flush = () => {
    if (piece.length) pieces.push(piece);
    piece = [];
  };

  if (points.length === 1) return outside(points[0]) ? [[{ ...points[0] }]] : [];

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const dx = b.x - a.x, dy = b.y - a.y;
    const fx = a.x - x, fy = a.y - y;
    const A = dx * dx + dy * dy;

    if (A === 0) {
      if (outside(a)) addPoint(a); else flush();
      continue;
    }

    const B = 2 * (fx * dx + fy * dy);
    const C = fx * fx + fy * fy - r2;
    const disc = B * B - 4 * A * C;
    let cuts = [0, 1];

    if (disc > 0) {
      const root = Math.sqrt(disc);
      const t1 = (-B - root) / (2 * A);
      const t2 = (-B + root) / (2 * A);
      if (t1 > 0 && t1 < 1) cuts.push(t1);
      if (t2 > 0 && t2 < 1) cuts.push(t2);
      cuts.sort((m, n) => m - n);
    }

    for (let j = 0; j < cuts.length - 1; j++) {
      const t0 = cuts[j], t1 = cuts[j + 1];
      const mid = (t0 + t1) / 2;
      const mx = a.x + dx * mid, my = a.y + dy * mid;
      const isOutside = ((mx - x) ** 2 + (my - y) ** 2) > r2;
      const p0 = { x: a.x + dx * t0, y: a.y + dy * t0 };
      const p1 = { x: a.x + dx * t1, y: a.y + dy * t1 };

      if (isOutside) {
        addPoint(p0);
        addPoint(p1);
      } else {
        flush();
      }
    }
  }

  if (outside(points[points.length - 1])) addPoint(points[points.length - 1]);
  flush();
  return pieces;
}

function eraseNormalAt(x, y, size) {
  const radius = Math.max(2, size / 2);
  const nextShapes = [];

  shapes.forEach(shape => {
    if (!['pen', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(shape.tool) || !shape.points) {
      nextShapes.push(shape);
      return;
    }

    const hitRadius = radius + ((shape.size || 1) / 2);
    const chunks = eraseStrokeDataAtCircle(shape.points, x, y, hitRadius);

    chunks.forEach(points => {
      if (points.length) nextShapes.push({ ...shape, points });
    });
  });

  shapes = nextShapes;
  selectedShapes = selectedShapes.filter(shape => shapes.includes(shape));
}

function eraseNormalAlongPath(from, to, size) {
  if (!from) {
    eraseNormalAt(to.x, to.y, size);
    return;
  }

  const radius = Math.max(2, size / 2);
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const step = Math.max(1, radius * 0.35);
  const count = Math.max(1, Math.ceil(distance / step));

  for (let i = 0; i <= count; i++) {
    const t = i / count;
    eraseNormalAt(
      from.x + (to.x - from.x) * t,
      from.y + (to.y - from.y) * t,
      size
    );
  }
}

canvas.addEventListener('pointerdown', (e) => {
  // --- MULTITOUCH TOGGLE FIX ---
  if (!isMultitouchEnabled && !e.isPrimary) {
    return;
  }
  
  e.preventDefault();
  closePopovers();
  
  try { canvas.setPointerCapture(e.pointerId); } catch(err) {}

  const coords = getCoordinates(e.clientX, e.clientY);
  const tool = e.pointerType === 'eraser' ? 'eraser' : currentTool;

  if (tool === 'selected-eraser') {
    selectedEraserLasso = { pointerId: e.pointerId, points: [coords] };
    redrawBoard();
    return;
  }

  if (tool === 'delete') {
    const hit = getShapeAtPosition(coords.x, coords.y);
    if (hit.length) {
      const doomed = new Set(hit);
      shapes = shapes.filter(shape => !doomed.has(shape));
      selectedShapes = [];
      saveState();
      redrawBoard();
    }
    return;
  }

  if (tool === 'select') {
    const handleInfo = getResizeHandleAtPosition(coords.x, coords.y);
    if (handleInfo) {
      isResizing = true;
      resizeShape = handleInfo;
      beginSelectionResize(handleInfo, coords.x, coords.y);
      dragStartX = coords.x;
      dragStartY = coords.y;
      selectionMenu.style.display = 'none';
      redrawBoard();
      return;
    }

    // Clicking anywhere inside an existing multi-selection preserves the whole
    // selection, so handwriting such as YES moves as one group.
    if (!pointInsideSelection(coords.x, coords.y)) {
      selectedShapes = getShapeAtPosition(coords.x, coords.y);
    }
    isDragging = true;
    dragStartX = coords.x;
    dragStartY = coords.y;
    if (selectedShapes.length === 0) {
      lassoBox = { x: coords.x, y: coords.y, w: 0, h: 0 };
    } else {
      lassoBox = null;
      selectionMenu.style.display = 'none';
    }
    redrawBoard();
    return; 
  }

  activePointers.set(e.pointerId, {
    tool: tool,
    color: toolColors[tool] || '#000000',
    size: toolSizes[tool] || 4,
    points: [coords],
    lastRenderedIndex: 1,
    isInvalidated: false
  });

  processEraserClusters();

  const stroke = activePointers.get(e.pointerId);
  if (stroke && !stroke.isInvalidated && tool === 'eraser') {
    stroke.didErase = false;
    stroke.lastErasePoint = { ...coords };
    showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
    eraseNormalAt(coords.x, coords.y, stroke.size);
    stroke.didErase = true;
    redrawBoard();
  } else if (stroke && !stroke.isInvalidated && ['pen', 'marker', 'glitter', 'textpen', 'chinese'].includes(tool)) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = tool === 'marker' ? 'hsl(0 95% 55%)' : (toolColors[tool] || '#000000');
      ctx.beginPath();
      const activeRadius = (toolSizes[tool] || 4) / 2;
      ctx.arc(coords.x, coords.y, activeRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
  }
});

canvas.addEventListener('pointermove', (e) => {
  e.preventDefault();
  const coords = getCoordinates(e.clientX, e.clientY);

  if (currentTool === 'selected-eraser' && selectedEraserLasso?.pointerId === e.pointerId) {
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const evt of events) {
      const next = getCoordinates(evt.clientX, evt.clientY);
      const pts = selectedEraserLasso.points;
      const prev = pts[pts.length - 1];
      // Ignore tiny pointer jitter. This makes the dotted lasso smooth even
      // with a finger or a high-frequency stylus.
      if (!prev || Math.hypot(next.x - prev.x, next.y - prev.y) >= 2.2) pts.push(next);
    }
    redrawBoard();
    return;
  }

  if (currentTool === 'select') {
    const dx = coords.x - dragStartX;
    const dy = coords.y - dragStartY;

    if (isResizing && selectionResizeState) {
      resizeSelectedGroup(coords.x, coords.y);
      redrawBoard();
      return;
    }

    if (isDragging) {
      if (selectedShapes.length > 0) {
        selectedShapes.forEach(selectedShape => {
          if (['rect', 'circle', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(selectedShape.tool)) {
            selectedShape.x += dx;
            selectedShape.y += dy;
          } else if (selectedShape.tool === 'line') {
            selectedShape.x1 += dx;
            selectedShape.y1 += dy;
            selectedShape.x2 += dx;
            selectedShape.y2 += dy;
          } else if (selectedShape.points) {
            selectedShape.points.forEach(p => { p.x += dx; p.y += dy; });
          }
        });
      } else if (lassoBox) {
        lassoBox.w = coords.x - lassoBox.x;
        lassoBox.h = coords.y - lassoBox.y;
      }
      dragStartX = coords.x;
      dragStartY = coords.y;
      redrawBoard();
      return;
    }
  }

  if (!activePointers.has(e.pointerId)) return;

  const stroke = activePointers.get(e.pointerId);
  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  
  for (let i = 0; i < events.length; i++) {
    stroke.points.push(getCoordinates(events[i].clientX, events[i].clientY));
  }

  if (activePointers.size >= 2 || activeErasers.size > 0) {
    processEraserClusters();
  }

  if (!stroke.isInvalidated) {
    if (stroke.tool === 'eraser') {
      const newest = stroke.points[stroke.points.length - 1];
      eraseNormalAlongPath(stroke.lastErasePoint, newest, stroke.size);
      stroke.lastErasePoint = { ...newest };
      stroke.didErase = true;
      showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
      redrawBoard();
      stroke.lastRenderedIndex = stroke.points.length;
    } else if (stroke.tool === 'chinese') {
      if (stroke.points.length >= 2) {
        ctx.save();
        drawCalligraphicStroke(ctx, stroke.points, stroke.size, stroke.color);
        ctx.restore();
      }
    } else if (['pen', 'marker', 'glitter', 'textpen'].includes(stroke.tool)) {
      if (stroke.points.length >= 3) {
        ctx.save();
        ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke.color;
        const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
        ctx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;

        ctx.beginPath();
        let idx = stroke.lastRenderedIndex;
        
        if (idx === 1) {
          ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
          const midX = (stroke.points[1].x + stroke.points[2].x) / 2;
          const midY = (stroke.points[1].y + stroke.points[2].y) / 2;
          ctx.quadraticCurveTo(stroke.points[1].x, stroke.points[1].y, midX, midY);
          stroke.lastRenderedIndex = 2;
        }
        
        while (stroke.lastRenderedIndex < stroke.points.length - 1) {
          idx = stroke.lastRenderedIndex;
          const p0 = stroke.points[idx];
          const p1 = stroke.points[idx+1];
          
          const prevMidX = (stroke.points[idx-1].x + p0.x) / 2;
          const prevMidY = (stroke.points[idx-1].y + p0.y) / 2;
          const nextMidX = (p0.x + p1.x) / 2;
          const nextMidY = (p0.y + p1.y) / 2;
          
          ctx.moveTo(prevMidX, prevMidY);
          ctx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
          
          stroke.lastRenderedIndex++;
        }
        
        if (stroke.tool === 'glitter') {
            ctx.lineWidth = stroke.size; ctx.stroke();
            ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
            ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
            drawRainbowStroke(ctx, stroke.points, stroke.size);
        } else {
            ctx.stroke();
        }
        ctx.restore();
      }
    }
    if (stroke.tool === 'highlighter' || ['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
      needsDraftRender = true;
    }
  }
});

function handlePointerEnd(e) {
  e.preventDefault();
  
  try { canvas.releasePointerCapture(e.pointerId); } catch(err) {}

  if (currentTool === 'selected-eraser' && selectedEraserLasso?.pointerId === e.pointerId) {
    const boundary = selectedEraserLasso.points;
    selectedEraserLasso = null;
    if (boundary.length >= 3) {
      eraseInsideSelectedBoundary(boundary);
      saveState();
      syncCurrentPage();
    }
    redrawBoard();
    return;
  }

  if (currentTool === 'select') {
    if (isResizing) {
      isResizing = false;
      resizeShape = null;
      selectionResizeState = null;
      redrawBoard();
      saveState();
      return;
    }
    if (isDragging) {
      isDragging = false;
      if (lassoBox) {
        const lx1 = Math.min(lassoBox.x, lassoBox.x + lassoBox.w);
        const lx2 = Math.max(lassoBox.x, lassoBox.x + lassoBox.w);
        const ly1 = Math.min(lassoBox.y, lassoBox.y + lassoBox.h);
        const ly2 = Math.max(lassoBox.y, lassoBox.y + lassoBox.h);

        selectedShapes = shapes.filter(s => {
          let sx1, sy1, sx2, sy2;
          
          if (s.tool === 'line') {
            sx1 = Math.min(s.x1, s.x2); sx2 = Math.max(s.x1, s.x2);
            sy1 = Math.min(s.y1, s.y2); sy2 = Math.max(s.y1, s.y2);
          } else if (s.tool === 'circle') {
            sx1 = s.x - s.radius; sx2 = s.x + s.radius;
            sy1 = s.y - s.radius; sy2 = s.y + s.radius;
          } else if (['rect', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(s.tool)) {
            sx1 = s.x; sx2 = s.x + (s.w || 0);
            sy1 = s.y; sy2 = s.y + (s.h || 0);
          } else if (s.points && s.points.length > 0) {
            sx1 = Infinity; sy1 = Infinity; sx2 = -Infinity; sy2 = -Infinity;
            s.points.forEach(p => {
              sx1 = Math.min(sx1, p.x); sy1 = Math.min(sy1, p.y);
              sx2 = Math.max(sx2, p.x); sy2 = Math.max(sy2, p.y);
            });
          } else {
            return false;
          }
          
          return !(sx2 < lx1 || sx1 > lx2 || sy2 < ly1 || sy1 > ly2);
        });
        lassoBox = null;
      }
      redrawBoard();
      saveState();
    }
    return;
  }

  if (!activePointers.has(e.pointerId)) return;

  const stroke = activePointers.get(e.pointerId);

 if (!stroke.isInvalidated) {
    if (stroke.tool === 'eraser') {
      hideNormalEraserCursor();
      redrawBoard();
    }
    
    // YEH FIX HAI: Agar sirf ek dot/tap hai, toh usi point ko duplicate kar do
    if (stroke.points.length === 1) {
      stroke.points.push({ x: stroke.points[0].x, y: stroke.points[0].y });
    }

    if (['pen', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(stroke.tool) && stroke.points.length >= 2) {
      const newShape = {
        tool: stroke.tool,
        points: [...stroke.points],
        color: stroke.color,
        size: stroke.size,
        isPalm: false 
      };
      shapes.push(newShape);
      redrawBoard();
      
      if (stroke.tool === 'textpen') {
         pendingOCRStrokes.push(newShape);
         clearTimeout(ocrTimeout);
         ocrTimeout = setTimeout(processTextPen, 1000);
      }
    }

    if (['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
      const pts = stroke.points;
      if (pts.length >= 2) {
        const start = pts[0];
        const curr = pts[pts.length - 1];
        
        if (stroke.tool === 'line') {
          shapes.push({ tool: 'line', x1: start.x, y1: start.y, x2: curr.x, y2: curr.y, color: stroke.color, size: stroke.size });
        } else if (stroke.tool === 'rect') {
          shapes.push({ tool: 'rect', x: Math.min(start.x, curr.x), y: Math.min(start.y, curr.y), w: Math.abs(curr.x - start.x), h: Math.abs(curr.y - start.y), color: stroke.color, size: stroke.size });
        } else if (stroke.tool === 'circle') {
          const cx = (start.x + curr.x) / 2;
          const cy = (start.y + curr.y) / 2;
          const radius = Math.max(Math.abs(curr.x - start.x), Math.abs(curr.y - start.y)) / 2;
          shapes.push({ tool: 'circle', x: cx, y: cy, radius: radius, color: stroke.color, size: stroke.size });
        } else {
          shapes.push({ 
            tool: stroke.tool, 
            x: Math.min(start.x, curr.x), 
            y: Math.min(start.y, curr.y), 
            w: Math.abs(curr.x - start.x), 
            h: Math.abs(curr.y - start.y), 
            color: stroke.color, 
            size: stroke.size 
          });
        }
      }
      redrawBoard(); 
    }
  }

  activePointers.delete(e.pointerId);
  if (stroke.tool === 'eraser') hideNormalEraserCursor();
  processEraserClusters();
  needsDraftRender = true; 

  if (activePointers.size === 0) {
    saveState();
    syncCurrentPage();
  }
}

canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);
canvas.addEventListener('pointerout', handlePointerEnd);

function createStickyNote(x = window.innerWidth / 2 - 90, y = window.innerHeight / 2 - 90) {
  const note = document.createElement('div');
  note.className = 'sticky-note';
  note.style.left = `${x}px`;
  note.style.top = `${y}px`;
  note.style.zIndex = '9999';

  const noteBg = toolColors.pen === '#000000' ? '#fef08a' : toolColors.pen;
  note.style.backgroundColor = noteBg;

  note.innerHTML = `
    <div class="sticky-header">
      <span class="sticky-title">NOTE</span>
      <button class="sticky-delete" title="Delete Note">✕</button>
    </div>
    <textarea class="sticky-textarea" placeholder="Type here..."></textarea>
  `;

  note.querySelector('.sticky-delete').addEventListener('click', (e) => {
    e.stopPropagation();
    note.remove();
  });

  let isDraggingNote = false;
  let offsetX = 0;
  let offsetY = 0;

  // --- STICKY NOTE PROPAGATION FIX ---
  note.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); // Prevents canvas from receiving the click
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
    
    isDraggingNote = true;
    offsetX = e.clientX - note.offsetLeft;
    offsetY = e.clientY - note.offsetTop;
    note.setPointerCapture(e.pointerId);
  });

  note.addEventListener('pointermove', (e) => {
    if (!isDraggingNote) return;
    note.style.left = `${e.clientX - offsetX}px`;
    note.style.top = `${e.clientY - offsetY}px`;
  });

  note.addEventListener('pointerup', (e) => {
    isDraggingNote = false;
    try { note.releasePointerCapture(e.pointerId); } catch(err) {}
  });

  document.body.appendChild(note);
}

// ============================================================================
// --- PREMIUM SIMULATIONS INTEGRATION ---
// ============================================================================

// -----------------------------------------
// 1. PhET (2D) Data
// -----------------------------------------
const phetData = {
  physics: {
    title: "Physics",
    chapters: {
      "Motion": [
        { name: "Buoyancy: Basics", url: "https://phet.colorado.edu/sims/html/buoyancy-basics/latest/buoyancy-basics_en.html" },
        { name: "Buoyancy", url: "https://phet.colorado.edu/sims/html/buoyancy/latest/buoyancy_en.html" },
        { name: "Projectile Data Lab", url: "https://phet.colorado.edu/sims/html/projectile-data-lab/latest/projectile-data-lab_en.html" },
        { name: "Kepler's Laws", url: "https://phet.colorado.edu/sims/html/keplers-laws/latest/keplers-laws_en.html" },
        { name: "My Solar System", url: "https://phet.colorado.edu/sims/html/my-solar-system/latest/my-solar-system_en.html" },
        { name: "Calculus Grapher", url: "https://phet.colorado.edu/sims/html/calculus-grapher/latest/calculus-grapher_en.html" },
        { name: "Normal Modes", url: "https://phet.colorado.edu/sims/html/normal-modes/latest/normal-modes_en.html" },
        { name: "Collision Lab", url: "https://phet.colorado.edu/sims/html/collision-lab/latest/collision-lab_en.html" },
        { name: "Energy Skate Park", url: "https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_en.html" },
        { name: "Vector Addition", url: "https://phet.colorado.edu/sims/html/vector-addition/latest/vector-addition_en.html" },
        { name: "Gravity Force Lab: Basics", url: "https://phet.colorado.edu/sims/html/gravity-force-lab-basics/latest/gravity-force-lab-basics_en.html" },
        { name: "Masses and Springs: Basics", url: "https://phet.colorado.edu/sims/html/masses-and-springs-basics/latest/masses-and-springs-basics_en.html" },
        { name: "Masses and Springs", url: "https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_en.html" },
        { name: "Pendulum Lab", url: "https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_en.html" },
        { name: "Projectile Motion", url: "https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_en.html" },
        { name: "Gravity and Orbits", url: "https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_en.html" },
        { name: "Hooke's Law", url: "https://phet.colorado.edu/sims/html/hookes-law/latest/hookes-law_en.html" },
        { name: "Energy Skate Park: Basics", url: "https://phet.colorado.edu/sims/html/energy-skate-park-basics/latest/energy-skate-park-basics_en.html" },
        { name: "Balancing Act", url: "https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_en.html" },
        { name: "Friction", url: "https://phet.colorado.edu/sims/html/friction/latest/friction_en.html" },
        { name: "Forces and Motion: Basics", url: "https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_en.html" },
        { name: "Gravity Force Lab", url: "https://phet.colorado.edu/sims/html/gravity-force-lab/latest/gravity-force-lab_en.html" }
      ],
      "Sound & Waves": [
        { name: "Sound Waves", url: "https://phet.colorado.edu/sims/html/sound-waves/latest/sound-waves_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Waves Intro", url: "https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_en.html" },
        { name: "Wave Interference", url: "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_en.html" },
        { name: "Wave on a String", url: "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" }
      ],
      "Work, Energy & Power": [
        { name: "Generator", url: "https://phet.colorado.edu/sims/html/generator/latest/generator_en.html" },
        { name: "Faraday's Electromagnetic Lab", url: "https://phet.colorado.edu/sims/html/faradays-electromagnetic-lab/latest/faradays-electromagnetic-lab_en.html" },
        { name: "Energy Skate Park", url: "https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_en.html" },
        { name: "Gas Properties", url: "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_en.html" },
        { name: "Energy Forms and Changes", url: "https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_en.html" },
        { name: "Masses and Springs", url: "https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_en.html" },
        { name: "Pendulum Lab", url: "https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_en.html" },
        { name: "Hooke's Law", url: "https://phet.colorado.edu/sims/html/hookes-law/latest/hookes-law_en.html" },
        { name: "Energy Skate Park: Basics", url: "https://phet.colorado.edu/sims/html/energy-skate-park-basics/latest/energy-skate-park-basics_en.html" }
      ],
      "Heat & Thermo": [
        { name: "Diffusion", url: "https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_en.html" },
        { name: "Gases Intro", url: "https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_en.html" },
        { name: "Gas Properties", url: "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_en.html" },
        { name: "Energy Forms and Changes", url: "https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_en.html" },
        { name: "States of Matter: Basics", url: "https://phet.colorado.edu/sims/html/states-of-matter-basics/latest/states-of-matter-basics_en.html" },
        { name: "States of Matter", url: "https://phet.colorado.edu/sims/html/states-of-matter/latest/states-of-matter_en.html" },
        { name: "Plinko Probability", url: "https://phet.colorado.edu/sims/html/plinko-probability/latest/plinko-probability_en.html" },
        { name: "Atomic Interactions", url: "https://phet.colorado.edu/sims/html/atomic-interactions/latest/atomic-interactions_en.html" },
        { name: "Friction", url: "https://phet.colorado.edu/sims/html/friction/latest/friction_en.html" }
      ],
      "Quantum Phenomena": [
        { name: "Quantum Measurement", url: "https://phet.colorado.edu/sims/html/quantum-measurement/latest/quantum-measurement_en.html" },
        { name: "Models of the Hydrogen Atom", url: "https://phet.colorado.edu/sims/html/models-of-the-hydrogen-atom/latest/models-of-the-hydrogen-atom_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Blackbody Spectrum", url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html" },
        { name: "Rutherford Scattering", url: "https://phet.colorado.edu/sims/html/rutherford-scattering/latest/rutherford-scattering_en.html" }
      ],
      "Light & Radiation": [
        { name: "Models of the Hydrogen Atom", url: "https://phet.colorado.edu/sims/html/models-of-the-hydrogen-atom/latest/models-of-the-hydrogen-atom_en.html" },
        { name: "Geometric Optics: Basics", url: "https://phet.colorado.edu/sims/html/geometric-optics-basics/latest/geometric-optics-basics_en.html" },
        { name: "Geometric Optics", url: "https://phet.colorado.edu/sims/html/geometric-optics/latest/geometric-optics_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Waves Intro", url: "https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_en.html" },
        { name: "Blackbody Spectrum", url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html" },
        { name: "Wave Interference", url: "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_en.html" },
        { name: "Bending Light", url: "https://phet.colorado.edu/sims/html/molecules-and-light/latest/molecules-and-light_en.html" },
        { name: "Color Vision", url: "https://phet.colorado.edu/sims/html/color-vision/latest/color-vision_en.html" }
      ],
      "Electricity, Magnets & Circuits": [
        { name: "Generator", url: "https://phet.colorado.edu/sims/html/generator/latest/generator_en.html" },
        { name: "Magnets and Electromagnets", url: "https://phet.colorado.edu/sims/html/magnets-and-electromagnets/latest/magnets-and-electromagnets_en.html" },
        { name: "Magnet and Compass", url: "https://phet.colorado.edu/sims/html/magnet-and-compass/latest/magnet-and-compass_en.html" },
        { name: "Faraday's Electromagnetic Lab", url: "https://phet.colorado.edu/sims/html/faradays-electromagnetic-lab/latest/faradays-electromagnetic-lab_en.html" },
        { name: "Circuit Construction Kit: AC", url: "https://phet.colorado.edu/sims/html/circuit-construction-kit-ac/latest/circuit-construction-kit-ac_en.html" },
        { name: "Circuit Construction Kit: AC - Virtual Lab", url: "https://phet.colorado.edu/sims/html/circuit-construction-kit-ac-virtual-lab/latest/circuit-construction-kit-ac-virtual-lab_en.html" },
        { name: "Coulomb's Law", url: "https://phet.colorado.edu/sims/html/coulombs-law/latest/coulombs-law_en.html" },
        { name: "Capacitor Lab: Basics", url: "https://phet.colorado.edu/sims/html/capacitor-lab-basics/latest/capacitor-lab-basics_en.html" },
        { name: "Circuit Construction Kit: DC - Virtual Lab", url: "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_en.html" },
        { name: "Circuit Construction Kit: DC", url: "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_en.html" },
        { name: "Charges and Fields", url: "https://phet.colorado.edu/sims/html/charges-and-fields/latest/charges-and-fields_en.html" },
        { name: "Faraday's Law", url: "https://phet.colorado.edu/sims/html/faradays-law/latest/faradays-law_en.html" },
        { name: "John Travoltage", url: "https://phet.colorado.edu/sims/html/john-travoltage/latest/john-travoltage_en.html" },
        { name: "Balloons and Static Electricity", url: "https://phet.colorado.edu/sims/html/balloons-and-static-electricity/latest/balloons-and-static-electricity_en.html" },
        { name: "Ohm's Law", url: "https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_en.html" },
        { name: "Resistance in a Wire", url: "https://phet.colorado.edu/sims/html/resistance-in-a-wire/latest/resistance-in-a-wire_en.html" }
      ]
    }
  },
  biology: {
    title: "Biology",
    chapters: {
      "General Biology": [
        { name: "Membrane Transport", url: "https://phet.colorado.edu/sims/html/membrane-transport/latest/membrane-transport_en.html" },
        { name: "Density", url: "https://phet.colorado.edu/sims/html/density/latest/density_en.html" },
        { name: "Natural Selection", url: "https://phet.colorado.edu/sims/html/natural-selection/latest/natural-selection_en.html" },
        { name: "Gene Expression Essentials", url: "https://phet.colorado.edu/sims/html/gene-expression-essentials/latest/gene-expression-essentials_en.html" },
        { name: "Molecule Polarity", url: "https://phet.colorado.edu/sims/html/molecule-polarity/latest/molecule-polarity_en.html" },
        { name: "Neuron", url: "https://phet.colorado.edu/sims/html/neuron/latest/neuron_en.html" },
        { name: "Color Vision", url: "https://phet.colorado.edu/sims/html/color-vision/latest/color-vision_en.html" },
        { name: "pH Scale", url: "https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_en.html" }
      ]
    }
  },
  chemistry: {
    title: "Chemistry",
    chapters: {
      "General Chemistry": [
        { name: "Membrane Transport", url: "https://phet.colorado.edu/sims/html/membrane-transport/latest/membrane-transport_en.html" },
        { name: "Models of the Hydrogen Atom", url: "https://phet.colorado.edu/sims/html/models-of-the-hydrogen-atom/latest/models-of-the-hydrogen-atom_en.html" },
        { name: "Density", url: "https://phet.colorado.edu/sims/html/density/latest/density_en.html" },
        { name: "Build a Molecule", url: "https://phet.colorado.edu/sims/html/build-a-molecule/latest/build-a-molecule_en.html" },
        { name: "Diffusion", url: "https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_en.html" },
        { name: "Gases Intro", url: "https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_en.html" },
        { name: "Gas Properties", url: "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_en.html" },
        { name: "Energy Forms and Changes", url: "https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_en.html" },
        { name: "Coulomb's Law", url: "https://phet.colorado.edu/sims/html/coulombs-law/latest/coulombs-law_en.html" },
        { name: "Molecule Polarity", url: "https://phet.colorado.edu/sims/html/molecule-polarity/latest/molecule-polarity_en.html" },
        { name: "States of Matter: Basics", url: "https://phet.colorado.edu/sims/html/states-of-matter-basics/latest/states-of-matter-basics_en.html" },
        { name: "States of Matter", url: "https://phet.colorado.edu/sims/html/states-of-matter/latest/states-of-matter_en.html" },
        { name: "Atomic Interactions", url: "https://phet.colorado.edu/sims/html/atomic-interactions/latest/atomic-interactions_en.html" },
        { name: "Rutherford Scattering", url: "https://phet.colorado.edu/sims/html/rutherford-scattering/latest/rutherford-scattering_en.html" },
        { name: "Isotopes and Atomic Mass", url: "https://phet.colorado.edu/sims/html/isotopes-and-atomic-mass/latest/isotopes-and-atomic-mass_en.html" },
        { name: "Molecules and Light", url: "https://phet.colorado.edu/sims/html/molecules-and-light/latest/molecules-and-light_en.html" },
        { name: "Molecule Shapes", url: "https://phet.colorado.edu/sims/html/molecule-shapes/latest/molecule-shapes_en.html" },
        { name: "Molecule Shapes: Basics", url: "https://phet.colorado.edu/sims/html/molecule-shapes-basics/latest/molecule-shapes-basics_en.html" },
        { name: "Reactants, Products and Leftovers", url: "https://phet.colorado.edu/sims/html/reactants-products-and-leftovers/latest/reactants-products-and-leftovers_en.html" },
        { name: "pH Scale: Basics", url: "https://phet.colorado.edu/sims/html/ph-scale-basics/latest/ph-scale-basics_en.html" },
        { name: "Wave on a String", url: "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" },
        { name: "pH Scale", url: "https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_en.html" },
        { name: "Balancing Chemical Equations", url: "https://phet.colorado.edu/sims/html/balancing-chemical-equations/latest/balancing-chemical-equations_en.html" },
        { name: "Acid-Base Solutions", url: "https://phet.colorado.edu/sims/html/acid-base-solutions/latest/acid-base-solutions_en.html" },
        { name: "Concentration", url: "https://phet.colorado.edu/sims/html/concentration/latest/concentration_en.html" },
        { name: "Balloons and Static Electricity", url: "https://phet.colorado.edu/sims/html/balloons-and-static-electricity/latest/balloons-and-static-electricity_en.html" },
        { name: "Beer's Law Lab", url: "https://phet.colorado.edu/sims/html/beers-law-lab/latest/beers-law-lab_en.html" },
        { name: "Molarity", url: "https://phet.colorado.edu/sims/html/molarity/latest/molarity_en.html" },
        { name: "Build an Atom", url: "https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_en.html" }
      ],
      "Quantum Chemistry": [
        { name: "Quantum Coin Toss", url: "https://phet.colorado.edu/sims/html/quantum-coin-toss/latest/quantum-coin-toss_en.html" },
        { name: "Quantum Measurement", url: "https://phet.colorado.edu/sims/html/quantum-measurement/latest/quantum-measurement_en.html" },
        { name: "Models of the Hydrogen Atom", url: "https://phet.colorado.edu/sims/html/models-of-the-hydrogen-atom/latest/models-of-the-hydrogen-atom_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Blackbody Spectrum", url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html" }
      ]
    }
  },
  math: {
    title: "Math & Statistics",
    chapters: {
      "Math Concepts": [
        { name: "Number Pairs", url: "https://phet.colorado.edu/sims/html/number-pairs/latest/number-pairs_en.html" },
        { name: "Mean: Share and Balance", url: "https://phet.colorado.edu/sims/html/mean-share-and-balance/latest/mean-share-and-balance_en.html" },
        { name: "Center and Variability", url: "https://phet.colorado.edu/sims/html/center-and-variability/latest/center-and-variability_en.html" },
        { name: "Quadrilateral", url: "https://phet.colorado.edu/sims/html/quadrilateral/latest/quadrilateral_en.html" },
        { name: "Calculus Grapher", url: "https://phet.colorado.edu/sims/html/calculus-grapher/latest/calculus-grapher_en.html" },
        { name: "Number Compare", url: "https://phet.colorado.edu/sims/html/number-compare/latest/number-compare_en.html" },
        { name: "Number Play", url: "https://phet.colorado.edu/sims/html/number-play/latest/number-play_en.html" },
        { name: "Number Line: Distance", url: "https://phet.colorado.edu/sims/html/number-line-distance/latest/number-line-distance_en.html" },
        { name: "Ratio and Proportion", url: "https://phet.colorado.edu/sims/html/ratio-and-proportion/latest/ratio-and-proportion_en.html" },
        { name: "Number Line: Operations", url: "https://phet.colorado.edu/sims/html/number-line-operations/latest/number-line-operations_en.html" },
        { name: "Number Line: Integers", url: "https://phet.colorado.edu/sims/html/number-line-integers/latest/number-line-integers_en.html" },
        { name: "Vector Addition: Equations", url: "https://phet.colorado.edu/sims/html/vector-addition-equations/latest/vector-addition-equations_en.html" },
        { name: "Vector Addition", url: "https://phet.colorado.edu/sims/html/vector-addition/latest/vector-addition_en.html" },
        { name: "Fractions: Mixed Numbers", url: "https://phet.colorado.edu/sims/html/fractions-mixed-numbers/latest/fractions-mixed-numbers_en.html" },
        { name: "Fractions: Intro", url: "https://phet.colorado.edu/sims/html/fractions-intro/latest/fractions-intro_en.html" },
        { name: "Build a Fraction", url: "https://phet.colorado.edu/sims/html/build-a-fraction/latest/build-a-fraction_en.html" },
        { name: "Fractions: Equality", url: "https://phet.colorado.edu/sims/html/fractions-equality/latest/fractions-equality_en.html" },
        { name: "Graphing Quadratics", url: "https://phet.colorado.edu/sims/html/graphing-quadratics/latest/graphing-quadratics_en.html" },
        { name: "Equality Explorer: Two Variables", url: "https://phet.colorado.edu/sims/html/equality-explorer-two-variables/latest/equality-explorer-two-variables_en.html" },
        { name: "Equality Explorer: Basics", url: "https://phet.colorado.edu/sims/html/equality-explorer-basics/latest/equality-explorer-basics_en.html" },
        { name: "Equality Explorer", url: "https://phet.colorado.edu/sims/html/equality-explorer/latest/equality-explorer_en.html" },
        { name: "Area Model Algebra", url: "https://phet.colorado.edu/sims/html/area-model-algebra/latest/area-model-algebra_en.html" },
        { name: "Area Model Decimals", url: "https://phet.colorado.edu/sims/html/area-model-decimals/latest/area-model-decimals_en.html" },
        { name: "Area Model Multiplication", url: "https://phet.colorado.edu/sims/html/area-model-multiplication/latest/area-model-multiplication_en.html" },
        { name: "Area Model Introduction", url: "https://phet.colorado.edu/sims/html/area-model-introduction/latest/area-model-introduction_en.html" },
        { name: "Expression Exchange", url: "https://phet.colorado.edu/sims/html/expression-exchange/latest/expression-exchange_en.html" },
        { name: "Graphing Slope-Intercept", url: "https://phet.colorado.edu/sims/html/graphing-slope-intercept/latest/graphing-slope-intercept_en.html" },
        { name: "Function Builder: Basics", url: "https://phet.colorado.edu/sims/html/function-builder-basics/latest/function-builder-basics_en.html" },
        { name: "Proportion Playground", url: "https://phet.colorado.edu/sims/html/proportion-playground/latest/proportion-playground_en.html" },
        { name: "Unit Rates", url: "https://phet.colorado.edu/sims/html/unit-rates/latest/unit-rates_en.html" },
        { name: "Make a Ten", url: "https://phet.colorado.edu/sims/html/make-a-ten/latest/make-a-ten_en.html" },
        { name: "Plinko Probability", url: "https://phet.colorado.edu/sims/html/plinko-probability/latest/plinko-probability_en.html" },
        { name: "Function Builder", url: "https://phet.colorado.edu/sims/html/function-builder/latest/function-builder_en.html" },
        { name: "Trig Tour", url: "https://phet.colorado.edu/sims/html/trig-tour/latest/trig-tour_en.html" },
        { name: "Arithmetic", url: "https://phet.colorado.edu/sims/html/arithmetic/latest/arithmetic_en.html" },
        { name: "Least-Squares Regression", url: "https://phet.colorado.edu/sims/html/least-squares-regression/latest/least-squares-regression_en.html" },
        { name: "Area Builder", url: "https://phet.colorado.edu/sims/html/area-builder/latest/area-builder_en.html" },
        { name: "Graphing Lines", url: "https://phet.colorado.edu/sims/html/graphing-lines/latest/graphing-lines_en.html" },
        { name: "Fraction Matcher", url: "https://phet.colorado.edu/sims/html/fraction-matcher/latest/fraction-matcher_en.html" }
      ],
      "Math Applications": [
        { name: "Projectile Sampling Distributions", url: "https://phet.colorado.edu/sims/html/projectile-sampling-distributions/latest/projectile-sampling-distributions_en.html" },
        { name: "Projectile Data Lab", url: "https://phet.colorado.edu/sims/html/projectile-data-lab/latest/projectile-data-lab_en.html" },
        { name: "Kepler's Laws", url: "https://phet.colorado.edu/sims/html/keplers-laws/latest/keplers-laws_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Curve Fitting", url: "https://phet.colorado.edu/sims/html/curve-fitting/latest/curve-fitting_en.html" },
        { name: "Masses and Springs", url: "https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_en.html" },
        { name: "Pendulum Lab", url: "https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_en.html" },
        { name: "Projectile Motion", url: "https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_en.html" },
        { name: "Wave on a String", url: "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" },
        { name: "Balancing Act", url: "https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_en.html" },
        { name: "Ohm's Law", url: "https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_en.html" },
        { name: "Resistance in a Wire", url: "https://phet.colorado.edu/sims/html/resistance-in-a-wire/latest/resistance-in-a-wire_en.html" }
      ]
    }
  },
  earth: {
    title: "Earth & Space",
    chapters: {
      "Earth & Space": [
        { name: "Magnet and Compass", url: "https://phet.colorado.edu/sims/html/magnet-and-compass/latest/magnet-and-compass_en.html" },
        { name: "Kepler's Laws", url: "https://phet.colorado.edu/sims/html/keplers-laws/latest/keplers-laws_en.html" },
        { name: "My Solar System", url: "https://phet.colorado.edu/sims/html/my-solar-system/latest/my-solar-system_en.html" },
        { name: "Greenhouse Effect", url: "https://phet.colorado.edu/sims/html/greenhouse-effect/latest/greenhouse-effect_en.html" },
        { name: "Density", url: "https://phet.colorado.edu/sims/html/density/latest/density_en.html" },
        { name: "Gravity Force Lab: Basics", url: "https://phet.colorado.edu/sims/html/gravity-force-lab-basics/latest/gravity-force-lab-basics_en.html" },
        { name: "Waves Intro", url: "https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_en.html" },
        { name: "Diffusion", url: "https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_en.html" },
        { name: "Gases Intro", url: "https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_en.html" },
        { name: "Gas Properties", url: "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_en.html" },
        { name: "Blackbody Spectrum", url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html" },
        { name: "Wave Interference", url: "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_en.html" },
        { name: "Gravity and Orbits", url: "https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_en.html" },
        { name: "Molecules and Light", url: "https://phet.colorado.edu/sims/html/molecules-and-light/latest/molecules-and-light_en.html" },
        { name: "Wave on a String", url: "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" },
        { name: "pH Scale", url: "https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_en.html" },
        { name: "Under Pressure", url: "https://phet.colorado.edu/sims/html/under-pressure/latest/under-pressure_en.html" },
        { name: "Gravity Force Lab", url: "https://phet.colorado.edu/sims/html/gravity-force-lab/latest/gravity-force-lab_en.html" },
        { name: "Balloons and Static Electricity", url: "https://phet.colorado.edu/sims/html/balloons-and-static-electricity/latest/balloons-and-static-electricity_en.html" }
      ]
    }
  }
};


// -----------------------------------------
// 2. Free Video Content Data
// -----------------------------------------
const videoData = {
  biology: {
    title: "Biology",
    chapters: {
      "Free Video Content": [
        { name: "CELL: The Building Block of Life", url: "https://www.youtube.com/embed/IkYy7SFXOpg" },
        { name: "Tissues", url: "https://www.youtube.com/embed/fD6eqAlUxY8" },
        { name: "Animal Tissues", url: "https://www.youtube.com/embed/iaWpXFWSDWA" },
        { name: "Plant Tissues", url: "https://www.youtube.com/embed/2ZTYOF5EwQs" },
        { name: "Life Process", url: "https://www.youtube.com/embed/e0KhpV6V9YY" },
        { name: "Control and Co-ordination", url: "https://www.youtube.com/embed/Y7vcE2eaeeg" },
        { name: "Breathing and Respiration", url: "https://www.youtube.com/embed/HCbpd8WbyLA" },
        { name: "Autotrophic Nutrition in Plants", url: "https://www.youtube.com/embed/A4tqiGHUWyc" },
        { name: "Human Respiratory System", url: "https://www.youtube.com/embed/TSAqtzgjl-Q" },
        { name: "Variegated Leaf Experiment", url: "https://www.youtube.com/embed/-Z7Daq7JuK4" },
        { name: "Nutrition in Plants", url: "https://www.youtube.com/embed/P0I3FJoYDO0" },
        { name: "How Do Neurons Works?", url: "https://www.youtube.com/embed/qB2kXsF68uw" },
        { name: "Respiration", url: "https://www.youtube.com/embed/L85bKEsUv3g" },
        { name: "Nutrition in Human", url: "https://www.youtube.com/embed/yE3GlzspUJk" },
        { name: "Blood and Blood Vessels", url: "https://www.youtube.com/embed/E-YOyz0bejM" },
        { name: "Improvement in Food Resources", url: "https://www.youtube.com/embed/tY9EyoPFs5o" },
        { name: "Heredity and Evolution", url: "https://www.youtube.com/embed/as157ZmxHzM" },
        { name: "Transportation", url: "https://www.youtube.com/embed/LVVbKoN8Duo" },
        { name: "Excretion", url: "https://www.youtube.com/embed/KRiG2FrNYw8" },
        { name: "Reproduction", url: "https://www.youtube.com/embed/f2PUMb2ngxE" },
        { name: "Asexual Reproduction", url: "https://www.youtube.com/embed/68fVEQcftTw" },
        { name: "Sexual Reproduction in Plants", url: "https://www.youtube.com/embed/PtP_5k0tB_M" }
      ]
    }
  },
  physics: {
    title: "Physics",
    chapters: {
      "Free Video Content": [
        { name: "Current Electricity", url: "https://www.youtube.com/embed/AlDeY2m3RPM" },
        { name: "Refraction of Light", url: "https://www.youtube.com/embed/6qdkpXoqugw" },
        { name: "Work, Energy and Power", url: "https://www.youtube.com/embed/KtHqOtCVAvc" },
        { name: "Motion in a Plane", url: "https://www.youtube.com/embed/layV0wd-6sE" },
        { name: "Light - Reflection and Refraction", url: "https://www.youtube.com/embed/--tPQ4iui1c" },
        { name: "Law of Motion", url: "https://www.youtube.com/embed/aBEhb3LEYf4" },
        { name: "Gravitation", url: "https://www.youtube.com/embed/jW2_H6-_72A" },
        { name: "Moving Charges and Magnetism", url: "https://www.youtube.com/embed/zZLix447wrU" },
        { name: "Motion in a Straight Line", url: "https://www.youtube.com/embed/eqZy-ielD1U" },
        { name: "Biot-Savart Law", url: "https://www.youtube.com/embed/UIk-h_u3uac" },
        { name: "Wave Optics", url: "https://www.youtube.com/embed/X_NMkbbb974" },
        { name: "Electric Charges and Fields", url: "https://www.youtube.com/embed/eCZ5IDudt44" },
        { name: "Semiconductor Electronics", url: "https://www.youtube.com/embed/92vPQGYBOkA" },
        { name: "Gauss's Law", url: "https://www.youtube.com/embed/V17N4ywkYn4" },
        { name: "Mechanical Properties of Fluids", url: "https://www.youtube.com/embed/7JMM54STTno" },
        { name: "Ray Optics and Optical Instruments", url: "https://www.youtube.com/embed/1R5vH6KIpIk" },
        { name: "Projectile Motion", url: "https://www.youtube.com/embed/o_TTvaGzTT0" },
        { name: "Ohm's Law", url: "https://www.youtube.com/embed/SrFcg_VvNUY" },
        { name: "P-N Junction Diode", url: "https://www.youtube.com/embed/qu9reCzzrco" },
        { name: "Works and Energy", url: "https://www.youtube.com/embed/WliahhFAL8g" },
        { name: "Diffraction of Light", url: "https://www.youtube.com/embed/XMC0Cd_TK3U" },
        { name: "Dispersion of White Light", url: "https://www.youtube.com/embed/QU-iPSnAjc8" }
      ]
    }
  },
  chemistry: {
    title: "Chemistry",
    chapters: {
      "Free Video Content": [
        { name: "Solutions", url: "https://www.youtube.com/embed/VFjUOO7ngCE" },
        { name: "General Chemistry", url: "https://www.youtube.com/embed/5iTOphGnCtg" },
        { name: "Electro Chemistry", url: "https://www.youtube.com/embed/p8W1bJs6Gaw" },
        { name: "Chemical Reaction and Equations", url: "https://www.youtube.com/embed/AEyJ0MpddzQ" },
        { name: "Chemical Kinetics", url: "https://www.youtube.com/embed/x9x53P8iP_g" },
        { name: "D and F Block Elements", url: "https://www.youtube.com/embed/hRRdT6WURpM" },
        { name: "Atom and Nuclei", url: "https://www.youtube.com/embed/dArdQoh84Cw" },
        { name: "Periodic Classification of Elements", url: "https://www.youtube.com/embed/OQ0L7aaIdac" },
        { name: "Rate of Reaction", url: "https://www.youtube.com/embed/5M4WRT8j4QE" },
        { name: "Osmosis and Osmotic Pressure", url: "https://www.youtube.com/embed/_80RXj38_EQ" },
        { name: "Haloalkanes and Haloarenes", url: "https://www.youtube.com/embed/-uXGT0qUArg" },
        { name: "Acid, Base and Salts", url: "https://www.youtube.com/embed/7lOLYCMl5cQ" },
        { name: "Structure of Atom", url: "https://www.youtube.com/embed/UJ3BMz48lEE" }
      ]
    }
  }
};


// -----------------------------------------
// 3. e-Book Library Data
// -----------------------------------------
const eBooksData = {
  maharashtra: {
    title: "Maharashtra State Board",
    chapters: {
      "Classes 1 to 12": [
        { name: "Class 1 to 12 Books", url: "https://books.ebalbharati.in/ebook.aspx" }
      ]
    }
  },
  ncert: {
    title: "NCERT",
    chapters: {
      "All Classes": [
        { name: "NCERT Textbooks ↗", url: "https://www.ncert.nic.in/textbook.php", external: true }
      ]
    }
  }
};


// -----------------------------------------
// UI logic & App State variables
// -----------------------------------------
let currentMode = '3d'; // Default active tab is '3d'
let viewerAPI = null;   // Sketchfab Viewer API instance

// ============================================================================
// --- SIMULATIONS MODAL OPEN / CLOSE HANDLERS ---
// ============================================================================
const btnOpenSimulations = document.getElementById('btnOpenSimulations');
const simulationsModal = document.getElementById('simulationsModal');
const closeSimModalBtn = document.getElementById('closeSimModalBtn');

function openSimModal(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  // Close other open popovers and dropdowns
  if (typeof closePopovers === 'function') closePopovers();
  document.getElementById('moreDropdownMenu')?.classList.add('hidden');
  document.getElementById('mainMenuDropdown')?.classList.add('hidden');

  if (simulationsModal) {
    simulationsModal.classList.remove('hidden');
    // Ensure the active tab (3D Models by default) is loaded
    if (typeof switchMode === 'function') {
      switchMode(currentMode || '3d');
    }
  }
}

function closeSimModal(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  if (simulationsModal) {
    simulationsModal.classList.add('hidden');
  }
  // Pause 3D animation if it is running
  if (typeof pauseAnimation === 'function') {
    pauseAnimation();
  }
}

// Open modal on click / touch
btnOpenSimulations?.addEventListener('click', openSimModal);

// Close modal when clicking the '×' button
closeSimModalBtn?.addEventListener('click', closeSimModal);

// Close modal when tapping the dark backdrop outside the window
simulationsModal?.addEventListener('click', (e) => {
  if (e.target === simulationsModal) {
    closeSimModal(e);
  }
});

// Expose globally as a fallback
window.openSimModal = openSimModal;
window.closeSimModal = closeSimModal;

document.addEventListener("DOMContentLoaded", () => {
  // Initialize the first tab explicitly upon load
  switchMode('3d');

  // Search input hit enter event listener
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && currentMode === '3d') {
        performSketchfabSearch();
      }
    });
  }
});

// -----------------------------------------
// Core Functions
// -----------------------------------------

// Switch between content modes (3D Models, 2D PhET, Videos, e-Books)
window.switchMode = function(mode) {
  currentMode = mode;

  // Update UI Tab indicators safely
  const tabs = ['tab-3d', 'tab-phet', 'tab-videos', 'tab-ebooks'];
  tabs.forEach(tabId => {
    const el = document.getElementById(tabId);
    if(el) el.classList.toggle('active', tabId === `tab-${mode}`);
  });

  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const container = document.getElementById("simTree");

  if(searchInput) searchInput.value = "";

  if (mode === '3d') {
    if(searchInput) searchInput.placeholder = "Search 3D models (e.g. Heart)...";
    if(searchBtn) searchBtn.classList.remove('hidden');
    if(container) container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 24px; font-size: 0.9rem;">Type a query like <i>Human heart</i>, <i>Brain</i>, or <i>Skeleton</i> and press Search.</p>';
  } else {
    if(searchInput) searchInput.placeholder = "Search resources...";
    if(searchBtn) searchBtn.classList.add('hidden');
    renderTree();
  }
};

window.onSearchInput = function(event) {
  if (currentMode === '3d') {
    if (event.key === 'Enter') {
      performSketchfabSearch();
    }
  } else {
    filterSimulations();
  }
};

window.toggleSidebar = function() {
  const sidePanel = document.getElementById("sidePanel");
  if (sidePanel) {
    sidePanel.classList.toggle("closed");
  }
};

// Render static tree data for PhET, Videos, and eBooks
function renderTree() {
  const container = document.getElementById("simTree");
  if (!container) return;

  container.innerHTML = "";

  let activeData;
  if (currentMode === 'phet') activeData = phetData;
  else if (currentMode === 'videos') activeData = videoData;
  else if (currentMode === 'ebooks') activeData = eBooksData;
  else return;

  for (const [subjKey, subject] of Object.entries(activeData)) {
    const subjHeader = document.createElement("div");
    subjHeader.className = "subject-header";
    subjHeader.innerHTML = `<span>${subject.title}</span> <span class="material-symbols-outlined" style="font-size: 1.2rem;">⌄</span>`;

    const subjContent = document.createElement("div");
    subjContent.id = `subj-${subjKey}`;
    subjContent.classList.add("hidden");

    for (const [chapterName, sims] of Object.entries(subject.chapters)) {
      const chapTitle = document.createElement("div");
      chapTitle.className = "chapter-title";
      chapTitle.innerText = chapterName;
      subjContent.appendChild(chapTitle);

      if (sims.length === 0) {
        const emptyEl = document.createElement("div");
        emptyEl.className = "sim-item";
        emptyEl.innerText = "Coming Soon...";
        emptyEl.style.cursor = "default";
        emptyEl.style.opacity = "0.6";
        subjContent.appendChild(emptyEl);
      } else {
        sims.forEach(sim => {
          const simEl = document.createElement("div");
          simEl.className = "sim-item";
          simEl.innerText = sim.name;
          simEl.onclick = () => loadSimulation(sim.name, sim.url, sim.external);
          subjContent.appendChild(simEl);
        });
      }
    }

    // Dropdown expanding/collapsing logic
    subjHeader.onclick = () => {
      subjContent.classList.toggle("hidden");
      const icon = subjHeader.querySelector('.material-symbols-outlined');
      if (icon) {
        icon.innerText = subjContent.classList.contains("hidden") ? "⌄" : "^";
      }
    };

    container.appendChild(subjHeader);
    container.appendChild(subjContent);
  }
}


// -----------------------------------------
// 4. Sketchfab 3D Models Integration (API)
// -----------------------------------------
window.performSketchfabSearch = async function() {
  const searchInput = document.getElementById('searchInput');
  const container = document.getElementById("simTree");

  if (!searchInput || !container) return;

  const query = searchInput.value.trim();

  if (!query) {
    container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 24px; font-size: 0.9rem;">Please enter a search term (e.g., <i>Human heart</i>, <i>Brain</i>, <i>DNA</i>).</p>';
    return;
  }

  // Loader UI
  container.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 20px;"><span class="material-symbols-outlined" style="animation: spin 2s linear infinite;">autorenew</span><br>Loading 3D models...</div>';

  try {
    const response = await fetch(`https://api.sketchfab.com/v3/search?type=models&q=${encodeURIComponent(query)}`);
    const data = await response.json();

    container.innerHTML = ''; // clear loading state

    if (!data.results || data.results.length === 0) {
      container.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">No 3D models found for "${query}".</p>`;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'sketchfab-grid';

    data.results.forEach(model => {
      // Pick best thumbnail image available from the API 
      const thumbUrl = model.thumbnails?.images?.find(img => img.width >= 200)?.url || model.thumbnails?.images?.[0]?.url || '';

      const card = document.createElement('div');
      card.className = 'sketchfab-card';
      card.title = model.name;
      card.onclick = () => loadSketchfabModel(model.name, model.uid);

      card.innerHTML = `
        <img src="${thumbUrl}" alt="${model.name}" loading="lazy">
        <h4>${model.name}</h4>
      `;
      grid.appendChild(card);
    });

    container.appendChild(grid);
  } catch (error) {
    console.error('Error fetching 3D models:', error);
    container.innerHTML = '<p style="text-align: center; color: #f87171; padding: 20px;">Failed to load models. Try again.</p>';
  }
}

window.loadSketchfabModel = function(name, uid) {
  const iframe = document.getElementById("phetIframe");
  const placeholder = document.getElementById("whiteboardPlaceholder");
  const titleSpan = document.getElementById("active-sim-title");
  const modelControls = document.getElementById("sketchfabControls");

  if (!iframe || !placeholder) return;

  placeholder.classList.add("hidden");
  iframe.classList.remove("hidden");
  if(titleSpan) titleSpan.innerHTML = `<span class="material-symbols-outlined" style="font-size: 1rem; vertical-align: text-bottom; color: var(--primary);">view_in_ar</span> ${name}`;
  if(modelControls) modelControls.classList.remove("hidden");

  // Initialize Sketchfab Viewer API via their injected JS
  viewerAPI = null;
  const client = new Sketchfab('1.12.1', iframe);
  
  client.init(uid, {
    autostart: 1,
    ui_theme: 'dark',
    success: function onSuccess(api) {
      viewerAPI = api;
      api.start();
    },
    error: function onError() {
      console.error('Sketchfab API Error');
    }
  });
}

// 3D Play/Pause Controls
window.playAnimation = function() {
  if (viewerAPI) viewerAPI.play();
}

window.pauseAnimation = function() {
  if (viewerAPI) viewerAPI.pause();
}


// -----------------------------------------
// General Content loading and filtering 
// -----------------------------------------
window.loadSimulation = function(name, url, external = false) {
  if (external) {
    window.open(url, '_blank');
    return;
  }

  // Hide 3D playback controls if switching away from 3D models to standard iframe logic
  const modelControls = document.getElementById("sketchfabControls");
  if (modelControls) modelControls.classList.add("hidden");
  viewerAPI = null;

  const iframe = document.getElementById("phetIframe");
  const placeholder = document.getElementById("whiteboardPlaceholder");
  const titleSpan = document.getElementById("active-sim-title");

  if (iframe && placeholder) {
    iframe.src = url;
    iframe.classList.remove("hidden");
    placeholder.classList.add("hidden");
    
    let icon = "science";
    if(currentMode === "videos") icon = "smart_display";
    if(currentMode === "ebooks") icon = "menu_book";
    
    if (titleSpan) {
        titleSpan.innerHTML = `<span class="material-symbols-outlined" style="font-size: 1rem; vertical-align: text-bottom; color: var(--primary);">${icon}</span> ${name}`;
    }
  }
}

window.filterSimulations = function() {
  const searchInput = document.getElementById("searchInput");
  if (!searchInput) return;

  const query = searchInput.value.toLowerCase();
  const items = document.querySelectorAll(".sim-item");

  items.forEach(item => {
    const text = item.innerText.toLowerCase();
    if (text.includes(query)) {
      item.classList.remove("hidden");
    } else {
      item.classList.add("hidden");
    }
  });
}

// ============================================================================
