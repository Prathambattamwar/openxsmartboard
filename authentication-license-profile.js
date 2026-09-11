// --- FIREBASE AUTHENTICATION & LICENSE VALIDATION ---
// --- TESSERACT OCR OPTIMIZATION ---
var tesseractWorker = null;
// Initialize the worker once when the app loads
async function initOCR() {
    if (window.Tesseract) {
        tesseractWorker = await window.Tesseract.createWorker('eng');
        console.log("OCR Engine Ready");
    }
}
initOCR();
var pendingOCRStrokes = [];
var ocrTimeout = null;
async function processTextPen() {
    if (pendingOCRStrokes.length === 0)
        return;
    const strokesToProcess = [...pendingOCRStrokes];
    pendingOCRStrokes = []; // reset
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    strokesToProcess.forEach(s => {
        s.points.forEach(p => {
            minX = Math.min(minX, p.x);
            minY = Math.min(minY, p.y);
            maxX = Math.max(maxX, p.x);
            maxY = Math.max(maxY, p.y);
        });
    });
    const padding = 20;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;
    const w = maxX - minX;
    const h = maxY - minY;
    if (w <= 0 || h <= 0)
        return;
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
                const mid = { x: (s.points[i].x + s.points[i + 1].x) / 2 - minX, y: (s.points[i].y + s.points[i + 1].y) / 2 - minY };
                tCtx.quadraticCurveTo(s.points[i].x - minX, s.points[i].y - minY, mid.x, mid.y);
            }
            tCtx.lineTo(s.points[s.points.length - 1].x - minX, s.points[s.points.length - 1].y - minY);
        }
        tCtx.stroke();
    });
    try {
        if (!tesseractWorker) {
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
    }
    catch (e) {
        console.error("OCR Failed:", e);
    }
}
var firebaseConfig = {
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
var app = initializeApp(firebaseConfig);
var auth = getAuth(app);
var db = getFirestore(app);
var provider = new GoogleAuthProvider();
// Device Identification Logic
var myDeviceId = localStorage.getItem('smartboard_device_id');
if (!myDeviceId) {
    myDeviceId = 'DEV_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    localStorage.setItem('smartboard_device_id', myDeviceId);
}
// UI Elements for Auth
var authOverlay = document.getElementById('authOverlay');
var authStepLogin = document.getElementById('authStepLogin');
var authStepKey = document.getElementById('authStepKey');
var authLoading = document.getElementById('authLoading');
var btnGoogleLogin = document.getElementById('btnGoogleLogin');
var btnLogout = document.getElementById('btnLogout');
var currentUser = null;
var keyUnsubscribeListener = null;
var currentLicenseDoc = null; // Stores active license info for the digital card
function showLoading(show, text = 'Processing...') {
    if (show) {
        authLoading.classList.remove('hidden');
        document.getElementById('authLoadingText').innerText = text;
        authStepLogin.classList.add('hidden');
        authStepKey.classList.add('hidden');
    }
    else {
        authLoading.classList.add('hidden');
    }
}
function showError(msg) {
    const sm = document.getElementById('statusMessage');
    if (sm) {
        sm.textContent = msg;
        sm.className = "status-message error";
    }
    else {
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
            }
            else {
                localStorage.removeItem('smartboard_access_key');
                showLoading(false);
                authStepKey.classList.remove('hidden');
            }
        }
        else {
            showLoading(false);
            authStepKey.classList.remove('hidden');
        }
    }
    else {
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
        }
        else if (licenseData.claimedByEmail !== user.email) {
            showError("This key has already been claimed by a different Google account.");
            return false;
        }
        else {
            await updateDoc(doc(db, "users", keyDocId), {
                currentDeviceId: myDeviceId
            });
        }
        listenToKeySession(keyDocId);
        return true;
    }
    catch (error) {
        console.error("Database error:", error);
        showError("Network error. Please try again.");
        return false;
    }
}
// Real-Time Listener for Concurrent Session Eviction
function listenToKeySession(keyDocId) {
    if (keyUnsubscribeListener)
        keyUnsubscribeListener();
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
    if (boxes.length > 0)
        boxes[0].focus();
    boxes.forEach((box, index) => {
        box.addEventListener("input", (e) => {
            const val = e.target.value.toUpperCase();
            box.value = val;
            clearErrorState();
            if (val && index < boxes.length - 1)
                boxes[index + 1].focus();
            checkCompletion();
        });
        box.addEventListener("keydown", (e) => {
            if (e.key === "Backspace") {
                if (!box.value && index > 0) {
                    boxes[index - 1].focus();
                    boxes[index - 1].value = "";
                }
                else {
                    box.value = "";
                }
                clearErrorState();
                checkCompletion();
            }
            else if (e.key === "ArrowLeft" && index > 0) {
                boxes[index - 1].focus();
            }
            else if (e.key === "ArrowRight" && index < boxes.length - 1) {
                boxes[index + 1].focus();
            }
        });
        box.addEventListener("paste", (e) => {
            e.preventDefault();
            const raw = (e.clipboardData || window.clipboardData).getData("text").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
            if (!raw)
                return;
            const chars = raw.slice(0, 14).split("");
            chars.forEach((c, i) => { if (boxes[i])
                boxes[i].value = c; });
            boxes[Math.min(chars.length, boxes.length - 1)].focus();
            checkCompletion();
        });
    });
    function checkCompletion() {
        const fullKey = boxes.map((b) => b.value).join("");
        if (fullKey.length === 14) {
            submitBtn.removeAttribute("disabled");
        }
        else {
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
        const hub = document.getElementById("orbitHub");
        const container = document.getElementById("orbitContainer");
        if (!hub || !container) {
            return Promise.resolve();
        }
        const hubRect = hub.getBoundingClientRect();
        const hubX = hubRect.left +
            hubRect.width / 2;
        const hubY = hubRect.top +
            hubRect.height / 2;
        container.classList.add("vacuum-active");
        const animations = [];
        boxes.forEach((box, index) => {
            const value = box.value;
            if (!value) {
                return;
            }
            const rect = box.getBoundingClientRect();
            const startX = rect.left +
                rect.width / 2;
            const startY = rect.top +
                rect.height / 2;
            const digit = document.createElement("div");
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
            document.body.appendChild(digit);
            digit.getBoundingClientRect();
            const angle = (Math.PI * 2 / boxes.length) *
                index;
            const direction = index % 2 === 0
                ? 1
                : -1;
            const curve = 90 +
                (index % 5) * 18;
            const middleX = (startX + hubX) / 2;
            const middleY = (startY + hubY) / 2;
            const controlX = middleX +
                direction * curve;
            const controlY = middleY +
                ((index % 3) - 1) * 45;
            const orbitRadius = 64;
            const orbitX = hubX +
                Math.cos(angle) *
                    orbitRadius;
            const orbitY = hubY +
                Math.sin(angle) *
                    orbitRadius;
            const duration = 2600;
            const delay = index * 90;
            const startTime = performance.now() +
                delay;
            const promise = new Promise((resolve) => {
                function animateDigit(now) {
                    if (now < startTime) {
                        requestAnimationFrame(animateDigit);
                        return;
                    }
                    let progress = (now - startTime) /
                        duration;
                    progress =
                        Math.min(progress, 1);
                    let x;
                    let y;
                    let scale = 1;
                    let opacity = 1;
                    if (progress < 0.42) {
                        const p = progress /
                            0.42;
                        const inverse = 1 - p;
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
                        const p = (progress - 0.42) /
                            0.30;
                        const orbitAngle = angle +
                            p *
                                Math.PI *
                                2;
                        const radius = orbitRadius -
                            p * 12;
                        x =
                            hubX +
                                Math.cos(orbitAngle) *
                                    radius;
                        y =
                            hubY +
                                Math.sin(orbitAngle) *
                                    radius;
                        scale =
                            1;
                    }
                    else {
                        const p = (progress - 0.72) /
                            0.28;
                        const suctionAngle = angle +
                            Math.PI * 2 +
                            p *
                                Math.PI *
                                3;
                        const radius = orbitRadius *
                            (1 - p);
                        x =
                            hubX +
                                Math.cos(suctionAngle) *
                                    radius;
                        y =
                            hubY +
                                Math.sin(suctionAngle) *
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
                        requestAnimationFrame(animateDigit);
                    }
                    else {
                        box.style.visibility =
                            "hidden";
                        digit.remove();
                        resolve();
                    }
                }
                requestAnimationFrame(animateDigit);
            });
            animations.push(promise);
        });
        const pulse = hub.animate([
            { transform: "translate(-50%, -50%) scale(1)" },
            { transform: "translate(-50%, -50%) scale(1.18)" },
            { transform: "translate(-50%, -50%) scale(0.92)" },
            { transform: "translate(-50%, -50%) scale(1.12)" },
            { transform: "translate(-50%, -50%) scale(1)" }
        ], {
            duration: 2900,
            easing: "ease-in-out"
        });
        animations.push(pulse.finished);
        return Promise.all(animations);
    }
    function triggerVerification(fullKey) {
        isVerifying = true;
        submitBtn.setAttribute("disabled", "true");
        if (btnText)
            btnText.textContent = "Verifying Key...";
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
            }
            else {
                boxes.forEach((b) => {
                    b.classList.remove("box-ghost");
                    b.classList.add("error");
                });
                if (btnText)
                    btnText.textContent = "Unlock Smartboard";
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
        if (fullKey.length === 14 && !isVerifying)
            triggerVerification(fullKey);
    });
});
// ============================================================================
// --- PROFILE MODAL & DIGITAL CARD POPULATOR ---
// ============================================================================
var btnOpenProfile = document.getElementById('btnOpenProfile');
var btnAppExit = document.getElementById('btnAppExit');
var profileModal = document.getElementById('profileModal');
var closeProfileModal = document.getElementById('closeProfileModal');
var cardFlipScene = document.getElementById('cardFlipScene');
var modalLogoutBtn = document.getElementById('modalLogoutBtn');
var cardProfileNum = document.getElementById('cardProfileNum');
var cardHolderName = document.getElementById('cardHolderName');
var cardExpiryDate = document.getElementById('cardExpiryDate');
// --- PROFILE CARD POPULATOR (UPDATED FOR REAL LICENSE & USER DATA) ---
function populateProfileCard() {
    if (currentUser) {
        const namePart = currentUser.displayName || currentUser.email.split('@')[0];
        if (cardHolderName)
            cardHolderName.textContent = namePart;
    }
    if (currentLicenseDoc) {
        if (currentLicenseDoc.activeCode) {
            let code = currentLicenseDoc.activeCode.replace(/[^A-Z0-9]/g, '');
            if (code.length >= 16) {
                if (cardProfileNum)
                    cardProfileNum.textContent = `${code.substr(0, 4)} ${code.substr(4, 4)} ${code.substr(8, 4)} ${code.substr(12, 4)}`;
            }
            else {
                if (cardProfileNum)
                    cardProfileNum.textContent = code.padEnd(16, '0').match(/.{1,4}/g).join(' ');
            }
        }
        if (currentLicenseDoc.expiresAt) {
            const expDate = new Date(currentLicenseDoc.expiresAt);
            const mm = String(expDate.getMonth() + 1).padStart(2, '0');
            const yy = String(expDate.getFullYear()).slice(-2);
            if (cardExpiryDate)
                cardExpiryDate.textContent = `${mm}/${yy}`;
        }
    }
    else {
        if (cardProfileNum)
            cardProfileNum.textContent = "OX92 4112 0098 7654";
        if (cardExpiryDate)
            cardExpiryDate.textContent = "12/28";
    }
}
var openProfileHandler = (e) => {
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
