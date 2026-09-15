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

// Authentication UI disabled: Smartboard starts directly without login/license screen.
const authOverlay = null;
const authStepLogin = null;
const authStepKey = null;
const authLoading = null;
const btnGoogleLogin = null;
const btnLogout = null;

let currentUser = null;
let keyUnsubscribeListener = null;
let currentLicenseDoc = null;

function showLoading(show, text = 'Processing...') {
  // Auth UI removed; intentionally no-op.
}

function showError(msg) {
  console.warn('[OpenX Auth disabled]', msg);
}

// Legacy license functions remain available for compatibility with existing code,
// but they are no longer invoked by the startup flow because auth UI is removed.
async function verifyAndClaimKey(key, user) {
  console.warn('[OpenX] License verification is disabled in this build.');
  return false;
}

function listenToKeySession(keyDocId) {
  if (keyUnsubscribeListener) keyUnsubscribeListener();
  keyUnsubscribeListener = null;
}

function lockAppDueToSession(reason) {
  if (keyUnsubscribeListener) {
    keyUnsubscribeListener();
    keyUnsubscribeListener = null;
  }
  document.body.classList.add('openx-unlocked');
  console.warn('[OpenX] Auth lock ignored because authentication UI is disabled:', reason);
}

function unlockApp() {
  // Authentication UI is disabled, so always expose the full Smartboard UI.
  document.body.classList.add('openx-unlocked');
  if (authOverlay) authOverlay.style.display = 'none';
}

