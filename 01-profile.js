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

function setRoughPanelHeight(distance, animate = false) {
  if (!roughPanel || !roughRing) return;
  const position = document.body?.dataset?.roughBoardPosition || 'top';
  const min = 28;
  const viewportSize = position === 'top' ? window.innerHeight : window.innerWidth;
  const max = Math.max(min, viewportSize - 24);
  roughPanelHeight = Math.max(min, Math.min(max, distance));
  const openSize = Math.max(0, roughPanelHeight - min);
  roughPanel.style.transition = animate
    ? (position === 'top' ? 'height .22s cubic-bezier(.2,.8,.2,1)' : 'width .22s cubic-bezier(.2,.8,.2,1)')
    : 'none';
  roughRing.style.transition = animate ? '' : 'none';
  if (position === 'top') {
    roughPanel.style.top='28px'; roughPanel.style.bottom='auto'; roughPanel.style.left='0'; roughPanel.style.right='auto';
    roughPanel.style.width='100vw'; roughPanel.style.height=`${openSize}px`;
    roughRing.style.left='50%'; roughRing.style.right='auto'; roughRing.style.top=`${roughPanelHeight}px`;
    roughRing.style.transform='translateX(-50%)';
  } else if (position === 'left') {
    roughPanel.style.top='0'; roughPanel.style.bottom='auto'; roughPanel.style.left='28px'; roughPanel.style.right='auto';
    roughPanel.style.width=`${openSize}px`; roughPanel.style.height='100vh';
    roughRing.style.left=`${roughPanelHeight}px`; roughRing.style.right='auto'; roughRing.style.top='50%';
    roughRing.style.transform='translate(-50%, -50%)';
  } else {
    roughPanel.style.top='0'; roughPanel.style.bottom='auto'; roughPanel.style.left='auto'; roughPanel.style.right='28px';
    roughPanel.style.width=`${openSize}px`; roughPanel.style.height='100vh';
    roughRing.style.left='auto'; roughRing.style.right=`${roughPanelHeight}px`; roughRing.style.top='50%';
    roughRing.style.transform='translate(50%, -50%)';
  }
  roughPanel.classList.toggle('is-open', roughPanelHeight > min + 8);
