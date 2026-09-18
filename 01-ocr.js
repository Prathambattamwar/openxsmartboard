// OpenX Smartboard — Text Pen OCR — extracted without Firebase auth
// Split from the original monolithic app.js. Authentication intentionally excluded.

// --- GOOGLE HANDWRITING API TEXT PEN OCR ---
let pendingOCRStrokes = [];
let ocrTimeout = null;
let textPenProcessing = false;

async function processTextPen() {
  if (textPenProcessing || pendingOCRStrokes.length === 0) return;

  // Drain the queue. Any strokes that arrive while we're awaiting the network
  // response are picked up by the reschedule in `finally`.
  const strokesToProcess = pendingOCRStrokes.splice(0);

  const validStrokes = strokesToProcess.filter(
    stroke => stroke && Array.isArray(stroke.points) && stroke.points.length > 0
  );
  if (!validStrokes.length) return;

  // Build the Google Handwriting "ink" payload and its bounding box in one pass.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  const ink = validStrokes.map(stroke => {
    const xs = [], ys = [], ts = [];
    stroke.points.forEach((point, index) => {
      const x = Number(point.x);
      const y = Number(point.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      xs.push(Math.round(x));
      ys.push(Math.round(y));
      ts.push(index * 20);
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    });
    return [xs, ys, ts];
  }).filter(stroke => stroke[0].length > 0);

  if (!ink.length || !Number.isFinite(minX) || !Number.isFinite(minY)) return;

  // Google expects the writing guide in CSS pixels, not DPR-scaled canvas px.
  const cssWidth = Math.max(1, canvas.clientWidth || window.innerWidth || 1);
  const cssHeight = Math.max(1, canvas.clientHeight || window.innerHeight || 1);

  const langSelect = document.getElementById('textPenInputLang');
  const language = langSelect ? langSelect.value : 'en';

  const payload = {
    app_version: 0.4,
    api_level: '537.36',
    device: navigator.userAgent || 'Mozilla/5.0',
    input_type: 0,
    options: 'enable_pre_space',
    requests: [{
      writing_guide: {
        writing_area: { width: cssWidth, height: cssHeight }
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
    const recognizedText = result?.[0] === 'SUCCESS'
      ? result?.[1]?.[0]?.[1]?.[0]
      : '';

    if (typeof recognizedText !== 'string' || !recognizedText.trim()) {
      // Nothing recognised — leave the original ink untouched on the board.
      return;
    }

    const text = recognizedText.trim();

    // The renderer in 03-canvas.js draws text with:
    //   font = Math.max(14, stroke.size * 5) + 'px sans-serif'
    //   baseline at stroke.y + stroke.size * 4
    // So glyph height ≈ size * 5, and the visual top of the glyphs ≈ stroke.y.
    // Therefore: size = fontSize / 5, and y = minY aligns text top with ink top.
    const originalHeight = Math.max(20, maxY - minY);
    const fontSize = Math.max(14, Math.round(originalHeight));
    const textSize = fontSize / 5;

    // Rough width so selection bounds work before the canvas draws it.
    const approxWidth = Math.max(40, Math.round(text.length * fontSize * 0.55));

    // Remove ONLY the strokes that were successfully recognised, at the last
    // possible moment. If anything above throws, the ink stays on the board.
    const recognised = new Set(validStrokes);
    shapes = shapes.filter(shape => !recognised.has(shape));

    shapes.push({
      tool: 'text',
      text,
      x: minX,
      y: minY,
      color: validStrokes[0].color || '#000000',
      size: textSize,
      w: approxWidth,
      h: fontSize
    });

    saveState();
    redrawBoard();

  } catch (error) {
    // Network / API / parsing failure: nothing was removed from `shapes`,
    // so the user's handwriting is preserved. No infinite retry loop.
    console.error('Smartboard Text Pen recognition failed:', error);

  } finally {
    textPenProcessing = false;

    // Process any strokes that were queued while we were awaiting the network.
    if (pendingOCRStrokes.length) {
      clearTimeout(ocrTimeout);
      ocrTimeout = setTimeout(processTextPen, 700);
    }
  }
}