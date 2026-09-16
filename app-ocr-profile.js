// OpenX Smartboard - OCR & Profile module (authentication removed)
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

    // EXACT SIZE FIX: Only use the exact drawn height (no padding added)
    const exactHeight = Math.max(16, maxY - minY); 
    
    // OpenX rendering logic uses (size * 5) for fonts. We divide by 5 so it perfectly matches drawing.
    const size = exactHeight / 5; 

    shapes.push({
      tool: 'text',
      text,
      // Render text exactly at the starting position of drawing
      x: minX, 
      y: minY,
      color: validStrokes[0].color || '#000000',
      size: size,
      w: exactHeight * 3, // rough width estimate, translation/redraw fixes it
      h: exactHeight
    });

    saveState();
    redrawBoard();
  } catch (error) {
    console.error('Smartboard Text Pen recognition failed:', error);
    // Restore strokes if recognition fails so the user's handwriting is not lost.
    pendingOCRStrokes.unshift(...validStrokes);
  } finally {
    textPenProcessing = false;
    if (pendingOCRStrokes.length) {
      clearTimeout(ocrTimeout);
      ocrTimeout = setTimeout(processTextPen, 1000);
    }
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

const cardProfileNum = document.getElementById('cardProfileNum');
const cardHolderName = document.getElementById('cardHolderName');
const cardExpiryDate = document.getElementById('cardExpiryDate');

// --- PROFILE CARD POPULATOR (NO AUTH) ---
function populateProfileCard() {
  if (cardHolderName) cardHolderName.textContent = 'OpenX User';
  if (cardProfileNum) cardProfileNum.textContent = 'OPEN X SMARTBOARD';
  if (cardExpiryDate) cardExpiryDate.textContent = 'ACTIVE';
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

