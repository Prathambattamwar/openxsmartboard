/* =========================================================
   OpenX Smartboard — text-pen-ocr.js
   Google Handwriting API integration for the "Text Pen" tool.

   Reads/writes the SAME shared state (shapes, canvas) via
   window shims that canvas-engine.js exposes.

   Exports:
     pendingOCRStrokes
     processTextPen()
     scheduleOCR()
   Depends on: state.js
   ========================================================= */
import { S } from './state.js';

export let pendingOCRStrokes = [];
export let ocrTimeout = null;
let textPenProcessing = false;

/* -------- Access the canvas size safely -------- */
function getCanvasSize() {
  const c = document.getElementById('board') || S.canvas;
  return {
    width: (c && c.width) ? c.width : window.innerWidth,
    height: (c && c.height) ? c.height : window.innerHeight
  };
}

/* -------- Main OCR worker -------- */
export async function processTextPen() {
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

  const canvasSize = getCanvasSize();
  const padding = 20;

  const payload = {
    app_version: 0.4,
    api_level: '537.36',
    device: navigator.userAgent || 'Mozilla/5.0',
    input_type: 0,
    options: 'enable_pre_space',
    requests: [{
      writing_guide: {
        writing_area: {
          width: Math.max(1, canvasSize.width),
          height: Math.max(1, canvasSize.height)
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

    /* Remove the raw strokes we just recognised */
    S.shapes = S.shapes.filter(shape => !validStrokes.includes(shape));

    /* Sizing math (matches original app.js) */
    const originalWidth = maxX - minX;
    const originalHeight = Math.max(16, maxY - minY);
    const newTextHeight = originalHeight / 2;
    const size = newTextHeight / 5;

    const exactInsideX = minX;
    const exactInsideY = minY + (originalHeight / 4);

    S.shapes.push({
      tool: 'text',
      text,
      x: exactInsideX,
      y: exactInsideY,
      color: validStrokes[0].color || '#000000',
      size,
      w: newTextHeight * 3,
      h: newTextHeight
    });

    window.saveState?.();
    window.redrawBoard?.();
  } catch (error) {
    console.error('Smartboard Text Pen recognition failed:', error);
    /* Restore strokes so the user does not lose their writing */
    pendingOCRStrokes.unshift(...validStrokes);
  } finally {
    textPenProcessing = false;
    if (pendingOCRStrokes.length) {
      clearTimeout(ocrTimeout);
      ocrTimeout = setTimeout(processTextPen, 2500);
    }
  }
}

/* -------- Scheduler used by canvas-engine -------- */
export function scheduleOCR() {
  clearTimeout(ocrTimeout);
  ocrTimeout = setTimeout(processTextPen, 2500);
}

/* Expose for HTML / other modules that call the bare name */
window.processTextPen = processTextPen;
window.scheduleOCR = scheduleOCR;
Object.defineProperty(window, 'pendingOCRStrokes', {
  get: () => pendingOCRStrokes,
  configurable: true
});