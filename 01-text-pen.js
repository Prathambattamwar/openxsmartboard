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

  // Google Input Tools expects one [x[], y[], t[]] entry per stroke.
  // The x/y values are CSS-pixel coordinates, so the writing guide must use
  // the canvas CSS size rather than the device-pixel backing-store size.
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

  const canvasRect = canvas.getBoundingClientRect();
  const writingAreaWidth = Math.max(1, Math.round(canvasRect.width || window.innerWidth || 1));
  const writingAreaHeight = Math.max(1, Math.round(canvasRect.height || window.innerHeight || 1));

  const language = document.getElementById('textPenInputLang')?.value || 'en';

  const payload = {
    options: 'enable_pre_space',
    requests: [{
      writing_guide: {
        writing_area_width: writingAreaWidth,
        writing_area_height: writingAreaHeight
      },
      ink,
      language,
      pre_context: '',
      max_num_results: 1,
      max_completions: 0
    }]
  };

  textPenProcessing = true;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    let response;
    try {
      response = await fetch(
        'https://www.google.com/inputtools/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        }
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      throw new Error(`Google Handwriting API HTTP ${response.status}`);
    }

    const result = await response.json();
    const recognizedText =
      Array.isArray(result) && result[0] === 'SUCCESS'
        ? result?.[1]?.[0]?.[1]?.[0]
        : '';

    if (typeof recognizedText !== 'string' || !recognizedText.trim()) {
      console.warn('Text Pen: Google returned no recognition result.', result);
      return;
    }

    const text = recognizedText.trim();
    shapes = shapes.filter(shape => !validStrokes.includes(shape));

    // Keep the converted text aligned with the handwriting area.
    const originalHeight = Math.max(16, maxY - minY);
    const newTextHeight = originalHeight / 2;
    const size = Math.max(8, newTextHeight / 5);

    shapes.push({
      tool: 'text',
      text,
      x: minX,
      y: minY + (originalHeight / 4),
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
