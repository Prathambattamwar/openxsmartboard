// OpenX Smartboard core/profile module — authentication removed.
let currentUser = null;
let currentLicenseDoc = null;

// Safe DOM-ready hook for asynchronous split loading.
function onOpenXReady(fn) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, {once:true});
  else queueMicrotask(fn);
}

// --- TESSERACT OCR OPTIMIZATION ---
let tesseractWorker = null;

let ocrWorkerPromise = null;

// Lazy-load OCR only when Text Pen/OCR is actually used.
async function ensureOCRWorker() {
  if (tesseractWorker) return tesseractWorker;
  if (ocrWorkerPromise) return ocrWorkerPromise;
  ocrWorkerPromise = (async () => {
    if (!window.Tesseract) throw new Error('OCR library is not loaded.');
    tesseractWorker = await window.Tesseract.createWorker('eng');
    console.log('OCR Engine Ready');
    return tesseractWorker;
  })().catch(err => {
    ocrWorkerPromise = null;
    throw err;
  });
  return ocrWorkerPromise;
}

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
    const worker = await ensureOCRWorker();
    const result = await worker.recognize(tempCanvas);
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
  if (cardHolderName && !cardHolderName.textContent.trim()) cardHolderName.textContent = 'OpenX User';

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
  profileModal?.classList.add('hidden');
  if (profileModal) profileModal.style.display = 'none';
});

