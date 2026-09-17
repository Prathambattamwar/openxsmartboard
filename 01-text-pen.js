 // --- NO AUTHENTICATION MODE ---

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

// --- NO AUTHENTICATION MODE ---
let currentUser = null;
let currentLicenseDoc = null;

// ============================================================================
// --- PROFILE MODAL & DIGITAL CARD POPULATOR ---
// ============================================================================

const btnOpenProfile = document.getElementById('btnOpenProfile');
const btnAppExit = document.getElementById('btnAppExit');
const profileModal = document.getElementById('profileModal');
const closeProfileModal = document.getElementById('closeProfileModal');
const cardFlipScene = document.getElementById('cardFlipScene');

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

// --- NEW SELECTION UI (Translate + Delete) ---
// YAHAN SE MISSING THA: Pehle menu ka div create karna zaroori hai
const selectionMenu = document.createElement('div');
selectionMenu.id = 'floatingSelectionMenu';
selectionMenu.style.position = 'absolute';
selectionMenu.style.display = 'none';
selectionMenu.style.zIndex = '10000';
selectionMenu.style.padding = '8px';
selectionMenu.style.background = 'linear-gradient(145deg, #0f172a, #1e293b)';
selectionMenu.style.border = '1px solid #475569';
selectionMenu.style.borderRadius = '12px';
selectionMenu.style.boxShadow = '0 10px 25px rgba(0,0,0,0.5)';
selectionMenu.style.display = 'flex';
selectionMenu.style.alignItems = 'center';

selectionMenu.innerHTML = `
  <select id="selTranslateLang" style="background:#0f172a; color:white; border:1px solid #475569; border-radius:8px; padding:7px 10px; font-size:13px; font-weight:600; margin-right:8px; outline:none; cursor:pointer;">
      <option value="hi">To Hindi</option>
      <option value="mr">To Marathi</option>
      <option value="en">To English</option>
      <option value="gu">To Gujarati</option>
      <option value="bn">To Bengali</option>
      <option value="ne">To Nepali </option>
      <option value="ta">To Tamil</option>
      <option value="te">To Telugu</option>
      <option value="kn">To Kannada</option>
      <option value="ml">To Malayalam</option>
      <option value="pa">To Punjabi</option>
      <option value="ur">To Urdu</option>
      <option value="or">To Odia</option>
      <option value="as">To Assamese</option>
      <option value="sa">To Sanskrit</option>
  </select>
  <button id="selBtnTranslate" style="background:#3b82f6; color:white; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; font-size:13px; box-shadow:0 2px 4px rgba(0,0,0,0.2); margin-right:8px;">Translate</button>
  <button id="selBtnDelete" style="background:#ef4444; color:white; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; font-size:13px; box-shadow:0 2px 4px rgba(0,0,0,0.2);">Delete</button>
`;
document.body.appendChild(selectionMenu);

// --- ROBUST TRANSLATION LOGIC (WITH FALLBACK) ---
const selBtnTrans = document.getElementById('selBtnTranslate');
const handleTranslation = async (e) => {
  e.preventDefault();
  e.stopPropagation();
  
  const textShapes = selectedShapes.filter(s => s.tool === 'text');
  if (textShapes.length === 0) return;

  const targetLang = document.getElementById('selTranslateLang').value;
  selBtnTrans.innerText = "⏳...";

  try {
    for (let shape of textShapes) {
      let translatedText = "";
      try {
        // Primary API: Google Translate
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(shape.text)}`;
        const response = await fetch(url);
        const data = await response.json();
        translatedText = data[0].map(item => item[0]).join('');
      } catch (err1) {
        console.warn("Google API blocked, trying fallback...");
        // Fallback API: MyMemory (Free & No CORS block)
        const fbUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(shape.text)}&langpair=Autodetect|${targetLang}`;
        const fbRes = await fetch(fbUrl);
        const fbData = await fbRes.json();
        translatedText = fbData.responseData.translatedText;
      }
      
      if(translatedText) {
         shape.text = translatedText;
         // Recalculate Width for exact fit
         ctx.font = `${Math.max(14, shape.size * 5)}px sans-serif`;
         shape.w = ctx.measureText(shape.text).width;
      }
    }
    saveState();
    redrawBoard();
  } catch (err) {
    console.error("Translation Failed Completely:", err);
    alert("Translation failed. Check your internet connection.");
  } finally {
    selBtnTrans.innerText = "Translate";
  }
};

selBtnTrans.addEventListener('pointerdown', handleTranslation);
selBtnTrans.addEventListener('click', handleTranslation);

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
