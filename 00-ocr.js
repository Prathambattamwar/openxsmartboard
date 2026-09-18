// --- PROFILE MODAL & DIGITAL CARD POPULATOR ---
// ============================================================================
// --- PROFILE MODAL & DIGITAL CARD (NO AUTHENTICATION) ---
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

function getLocalProfile() {
  const name = localStorage.getItem('openx_profile_name') || 'OpenX User';
  const id = localStorage.getItem('openx_local_profile_id') || (() => {
    const raw = (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
      ? globalThis.crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
    const v = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16).padEnd(16, '0');
    localStorage.setItem('openx_local_profile_id', v);
    return v;
  })();
  return { name, id };
}

function populateProfileCard() {
  const profile = getLocalProfile();
  if (cardHolderName) cardHolderName.textContent = profile.name;
  if (cardProfileNum) cardProfileNum.textContent = profile.id.match(/.{1,4}/g).join(' ');
  if (cardExpiryDate) cardExpiryDate.textContent = 'OPEN';
}

const openProfileHandler = (e) => {
  e?.stopPropagation?.();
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
  profileModal?.classList.add('hidden');
  if (profileModal) profileModal.style.display = 'none';
});
cardFlipScene?.addEventListener('click', () => cardFlipScene.classList.toggle('is-flipped'));
btnAppExit?.addEventListener('click', () => {
  if (confirm('Are you sure you want to exit the application?')) {
    try { window.close(); } catch (_) {}
    window.location.href = 'about:blank';
  }
});
modalLogoutBtn?.addEventListener('click', () => {
  profileModal?.classList.add('hidden');
  if (profileModal) profileModal.style.display = 'none';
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
