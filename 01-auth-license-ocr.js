// --- FIREBASE AUTHENTICATION & LICENSE VALIDATION ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// --- GOOGLE HANDWRITING API TEXT PEN OCR ---
let pendingOCRStrokes = [];
let ocrTimeout = null;
let textPenProcessing = false;

// FIX: remember which page a stroke belongs to so a late OCR result
// never lands on a different page.
function currentPageTag() {
    return currentPageIndex;
}

async function processTextPen() {
    if (textPenProcessing || pendingOCRStrokes.length === 0) return;

    const strokesToProcess = pendingOCRStrokes.splice(0);
    const validStrokes = strokesToProcess.filter(
        stroke => stroke && Array.isArray(stroke.points) && stroke.points.length > 0
    );
    if (!validStrokes.length) return;

    // FIX: tag OCR batches with the page they were drawn on.
    const originPageIndex = validStrokes[0].__pageIndex ?? currentPageTag();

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

    // FIX: use CSS pixels (logical) for the writing guide, not physical pixels.
    const cssWidth = parseFloat(canvas.style.width) || canvas.clientWidth || window.innerWidth;
    const cssHeight = parseFloat(canvas.style.height) || canvas.clientHeight || window.innerHeight;

    const langSelect = document.getElementById('textPenInputLang');
    const language = (langSelect && langSelect.value) ? langSelect.value : 'en';

    const payload = {
        app_version: 0.4,
        api_level: '537.36',
        device: navigator.platform || 'web',
        input_type: 0,
        options: 'enable_pre_space',
        requests: [{
            writing_guide: {
                writing_area: {
                    width: Math.max(1, Math.round(cssWidth)),
                    height: Math.max(1, Math.round(cssHeight))
                }
            },
            pre_context: '',
            max_num_results: 1,
            max_completions: 0,
            language,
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

        // FIX: Google sometimes returns ['SUCCESS', ...] and sometimes
        // just wraps the text. Try the standard path, then a shallow fallback.
        let recognizedText = '';
        if (result?.[0] === 'SUCCESS') {
            recognizedText = result?.[1]?.[0]?.[1]?.[0] ?? '';
        }
        if (!recognizedText && Array.isArray(result?.[1]?.[0]?.[1])) {
            recognizedText = result[1][0][1][0] ?? '';
        }

        if (typeof recognizedText !== 'string' || !recognizedText.trim()) {
            // Nothing recognized — leave the handwriting alone.
            return;
        }

        // FIX: if the user moved to another page while we were waiting,
        // don't paint the text onto the wrong page. Just drop the result.
        if (originPageIndex !== currentPageIndex) {
            console.warn('Text Pen: OCR finished after page change — dropping result.');
            return;
        }

        const text = recognizedText.trim();
        const strokeSet = new Set(validStrokes);
        shapes = shapes.filter(shape => !strokeSet.has(shape));

        // FIX: font size fills the original handwriting box.
        const originalHeight = Math.max(16, maxY - minY);
        const fontSizePx = Math.max(14, Math.round(originalHeight * 0.75));
        const size = fontSizePx / 5;              // OpenX text shape renders size*5

        // FIX: baseline placement so the text sits inside the original box.
        const exactInsideX = minX;
        const exactInsideY = minY + originalHeight * 0.8;

        shapes.push({
            tool: 'text',
            text,
            x: exactInsideX,
            y: exactInsideY,
            color: validStrokes[0].color || '#ffffff',
            size,
            w: Math.max(40, text.length * fontSizePx * 0.6),
            h: originalHeight
        });

        saveState();
        syncCurrentPage();     // FIX: persist into pagesData so page navigation keeps the text
        redrawBoard();
    } catch (error) {
        console.error('Smartboard Text Pen recognition failed:', error);
        pendingOCRStrokes.unshift(...validStrokes);
    } finally {
        textPenProcessing = false;
        if (pendingOCRStrokes.length) {
            clearTimeout(ocrTimeout);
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
                if (cardProfileNum) cardProfileNum.textContent = `${code.substr(0, 4)} ${code.substr(4, 4)} ${code.substr(8, 4)} ${code.substr(12, 4)}`;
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

