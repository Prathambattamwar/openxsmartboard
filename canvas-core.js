// ============================================================================
// OPENX SMARTBOARD — CANVAS-CORE
// Source fragment. app.js executes all fragments together in original order.
// ============================================================================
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

