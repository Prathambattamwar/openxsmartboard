// --- GOOGLE HANDWRITING API TEXT PEN OCR ---
// Primary recognizer: Google Input Tools handwriting endpoint.
// Fallback recognizer: Tesseract.js (loaded by index.html) so Text Pen can
// still convert handwriting when the Google endpoint is blocked by the browser/network.
let pendingOCRStrokes = [];
let ocrTimeout = null;
let textPenProcessing = false;

function getTextPenBounds(strokes) {
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;

  strokes.forEach(stroke => {
    if (!stroke?.points) return;
    stroke.points.forEach(point => {
      const x = Number(point.x);
      const y = Number(point.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    });
  });

  return { minX, minY, maxX, maxY };
}

function buildGoogleInk(strokes) {
  return strokes.map(stroke => {
    const xs = [], ys = [], ts = [];

    stroke.points.forEach((point, index) => {
      const x = Number(point.x);
      const y = Number(point.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      xs.push(Math.round(x));
      ys.push(Math.round(y));
      ts.push(index * 20);
    });

    return [xs, ys, ts];
  }).filter(stroke => stroke[0].length > 0);
}

async function recognizeWithGoogle(strokes, language, width, height) {
  const ink = buildGoogleInk(strokes);
  if (!ink.length) return '';

  const payload = {
    options: 'enable_pre_space',
    requests: [{
      writing_guide: {
        writing_area_width: width,
        writing_area_height: height
      },
      pre_context: '',
      max_num_results: 5,
      max_completions: 0,
      language,
      ink
    }]
  };

  const endpoints = [
    'https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',
    'https://www.google.com/inputtools/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8'
  ];

  let lastError = null;

  for (const endpoint of endpoints) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`Google Handwriting API HTTP ${response.status}`);
      }

      const result = await response.json();
      const recognizedText =
        Array.isArray(result) && result[0] === 'SUCCESS'
          ? result?.[1]?.[0]?.[1]?.[0]
          : '';

      if (typeof recognizedText === 'string' && recognizedText.trim()) {
        return recognizedText.trim();
      }

      throw new Error('Google handwriting returned no recognition candidate.');
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw lastError || new Error('Google handwriting recognition failed.');
}

function createTextPenOCRCanvas(strokes) {
  const { minX, minY, maxX, maxY } = getTextPenBounds(strokes);
  if (![minX, minY, maxX, maxY].every(Number.isFinite)) return null;

  const padding = 28;
  const sourceWidth = Math.max(1, maxX - minX + padding * 2);
  const sourceHeight = Math.max(1, maxY - minY + padding * 2);
  const scale = 3;

  const ocrCanvas = document.createElement('canvas');
  ocrCanvas.width = Math.max(120, Math.ceil(sourceWidth * scale));
  ocrCanvas.height = Math.max(80, Math.ceil(sourceHeight * scale));

  const ocrCtx = ocrCanvas.getContext('2d', { willReadFrequently: true });
  if (!ocrCtx) return null;

  // Tesseract is more reliable on a clean high-contrast white page.
  ocrCtx.fillStyle = '#ffffff';
  ocrCtx.fillRect(0, 0, ocrCanvas.width, ocrCanvas.height);
  ocrCtx.strokeStyle = '#000000';
  ocrCtx.fillStyle = '#000000';
  ocrCtx.lineCap = 'round';
  ocrCtx.lineJoin = 'round';

  strokes.forEach(stroke => {
    if (!stroke?.points?.length) return;
    ocrCtx.beginPath();
    stroke.points.forEach((point, index) => {
      const x = (Number(point.x) - minX + padding) * scale;
      const y = (Number(point.y) - minY + padding) * scale;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      if (index === 0) ocrCtx.moveTo(x, y);
      else ocrCtx.lineTo(x, y);
    });
    ocrCtx.lineWidth = Math.max(4, (stroke.size || 4) * scale * 0.72);
    ocrCtx.stroke();
  });

  return { canvas: ocrCanvas, minX, minY, maxX, maxY };
}

async function recognizeWithTesseract(strokes, language) {
  if (typeof window.Tesseract === 'undefined') {
    throw new Error('Tesseract.js is not loaded.');
  }

  const prepared = createTextPenOCRCanvas(strokes);
  if (!prepared) return '';

  // Tesseract language identifiers are not always identical to the UI language
  // selector values. Fall back to English for unsupported handwriting choices.
  const tessLanguageMap = {
    en: 'eng',
    hi: 'hin',
    mr: 'mar',
    gu: 'guj',
    bn: 'ben',
    ta: 'tam',
    te: 'tel',
    kn: 'kan',
    ml: 'mal',
    pa: 'pan',
    ne: 'eng',
    ur: 'eng',
    or: 'eng',
    as: 'eng',
    sa: 'eng',
    mai: 'eng',
    bho: 'eng'
  };
  const tessLanguage = tessLanguageMap[language] || 'eng';

  const result = await window.Tesseract.recognize(prepared.canvas, tessLanguage, {
    tessedit_pageseg_mode: 7,
    preserve_interword_spaces: '1',
    logger: message => {
      if (message?.status === 'recognizing text') {
        console.debug(`Text Pen OCR: ${Math.round((message.progress || 0) * 100)}%`);
      }
    }
  });

  return String(result?.data?.text || '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function processTextPen() {
  if (textPenProcessing || pendingOCRStrokes.length === 0) return;

  const strokesToProcess = pendingOCRStrokes.splice(0);
  const validStrokes = strokesToProcess.filter(
    stroke => stroke && Array.isArray(stroke.points) && stroke.points.length > 0
  );
  if (!validStrokes.length) return;

  const bounds = getTextPenBounds(validStrokes);
  if (!Number.isFinite(bounds.minX) || !Number.isFinite(bounds.minY)) return;

  const canvasRect = canvas.getBoundingClientRect();
  const writingAreaWidth = Math.max(1, Math.round(canvasRect.width || window.innerWidth || 1));
  const writingAreaHeight = Math.max(1, Math.round(canvasRect.height || window.innerHeight || 1));
  const language = document.getElementById('textPenInputLang')?.value || 'en';

  textPenProcessing = true;
  let text = '';

  try {
    // Google is faster and generally better for true handwriting strokes.
    text = await recognizeWithGoogle(
      validStrokes,
      language,
      writingAreaWidth,
      writingAreaHeight
    );
  } catch (googleError) {
    console.warn('Text Pen: Google recognition unavailable; using local OCR fallback.', googleError);
  }

  try {
    if (!text) {
      text = await recognizeWithTesseract(validStrokes, language);
    }

    if (!text) {
      console.warn('Text Pen: no text recognized.');
      return;
    }

    shapes = shapes.filter(shape => !validStrokes.includes(shape));

    const originalHeight = Math.max(16, bounds.maxY - bounds.minY);
    const newTextHeight = originalHeight / 2;
    const size = Math.max(8, newTextHeight / 5);

    shapes.push({
      tool: 'text',
      text,
      x: bounds.minX,
      y: bounds.minY + (originalHeight / 4),
      color: validStrokes[0].color || '#000000',
      size,
      w: Math.max(newTextHeight * 3, text.length * size),
      h: newTextHeight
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
      ocrTimeout = setTimeout(processTextPen, 900);
    }
  }
}
