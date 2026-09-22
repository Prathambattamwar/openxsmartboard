/* =========================================================
   OpenX Smartboard — rough-page.js
   The pull-down rough page (off-white scratch canvas).
   Depends on: state.js, utils.js (indirectly), canvas-engine.js
   ========================================================= */
import { S, toolColors, toolSizes } from './state.js';

const roughPanel  = document.getElementById('roughPagePanel');
const roughCanvas = document.getElementById('roughPageCanvas');
const roughStrip  = document.getElementById('roughPageStrip');
const roughRing   = document.getElementById('roughPageRing');
const roughCtx    = roughCanvas ? roughCanvas.getContext('2d') : null;

let roughPanelHeight = 28;
let roughDragging = false;
let roughDragPointerId = null;
let roughDrawStroke = null;
const roughHistory = [];
const roughRedoHistory = [];

function resizeRoughPageCanvas() {
  if (!roughCanvas || !roughCtx) return;
  const dpr = window.devicePixelRatio || 1;
  const snapshot = roughCanvas.width ? roughCanvas.toDataURL() : null;
  roughCanvas.width  = Math.round(window.innerWidth * dpr);
  roughCanvas.height = Math.round(window.innerHeight * dpr);
  roughCanvas.style.width  = `${window.innerWidth}px`;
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
    roughPanel.style.top='28px'; roughPanel.style.bottom='auto';
    roughPanel.style.left='0';   roughPanel.style.right='auto';
    roughPanel.style.width='100vw'; roughPanel.style.height=`${openSize}px`;
    roughRing.style.left='50%';  roughRing.style.right='auto';
    roughRing.style.top=`${roughPanelHeight}px`;
    roughRing.style.transform='translateX(-50%)';
  } else if (position === 'left') {
    roughPanel.style.top='0'; roughPanel.style.bottom='auto';
    roughPanel.style.left='28px'; roughPanel.style.right='auto';
    roughPanel.style.width=`${openSize}px`; roughPanel.style.height='100vh';
    roughRing.style.left=`${roughPanelHeight}px`; roughRing.style.right='auto';
    roughRing.style.top='50%';
    roughRing.style.transform='translate(-50%, -50%)';
  } else {
    roughPanel.style.top='0'; roughPanel.style.bottom='auto';
    roughPanel.style.left='auto'; roughPanel.style.right='28px';
    roughPanel.style.width=`${openSize}px`; roughPanel.style.height='100vh';
    roughRing.style.left='auto'; roughRing.style.right=`${roughPanelHeight}px`;
    roughRing.style.top='50%';
    roughRing.style.transform='translate(50%, -50%)';
  }
  roughPanel.classList.toggle('is-open', roughPanelHeight > min + 8);
  roughPanel.setAttribute('aria-hidden', roughPanelHeight <= min + 8 ? 'true' : 'false');
  if (!animate) requestAnimationFrame(() => {
    if (roughPanel) roughPanel.style.transition='';
    if (roughRing)  roughRing.style.transition='';
  });
}

function roughSnapshot() {
  if (!roughCanvas) return;
  roughHistory.push(roughCanvas.toDataURL());
  if (roughHistory.length > 40) roughHistory.shift();
  roughRedoHistory.length = 0;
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

  const start = pts[0], end = pts[pts.length - 1];
  if (stroke.tool === 'line') {
    roughCtx.beginPath(); roughCtx.moveTo(start.x, start.y); roughCtx.lineTo(end.x, end.y); roughCtx.stroke();
  } else if (stroke.tool === 'rect') {
    roughCtx.strokeRect(Math.min(start.x,end.x), Math.min(start.y,end.y), Math.abs(end.x-start.x), Math.abs(end.y-start.y));
  } else if (stroke.tool === 'circle') {
    const cx = (start.x + end.x) / 2, cy = (start.y + end.y) / 2;
    const r = Math.max(Math.abs(end.x-start.x), Math.abs(end.y-start.y)) / 2;
    roughCtx.beginPath(); roughCtx.arc(cx, cy, r, 0, Math.PI*2); roughCtx.stroke();
  } else if (['triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(stroke.tool)) {
    const geometry = {
      tool: stroke.tool,
      x: Math.min(start.x, end.x), y: Math.min(start.y, end.y),
      w: Math.abs(end.x - start.x), h: Math.abs(end.y - start.y),
      color: stroke.color, size: stroke.size
    };
    window.drawShapePath?.(roughCtx, geometry);
  } else {
    roughCtx.beginPath();
    roughCtx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = (pts[i].x + pts[i+1].x) / 2;
      const midY = (pts[i].y + pts[i+1].y) / 2;
      roughCtx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    roughCtx.lineTo(end.x, end.y);
    roughCtx.stroke();
  }
  roughCtx.restore();
}

function restoreRoughPreviewBase(stroke) {
  if (!roughCtx || !roughCanvas || !stroke?.baseCanvas) return;
  roughCtx.save();
  roughCtx.setTransform(1, 0, 0, 1, 0, 0);
  roughCtx.clearRect(0, 0, roughCanvas.width, roughCanvas.height);
  roughCtx.drawImage(stroke.baseCanvas, 0, 0);
  roughCtx.restore();
}

/* ---------------- Ring drag ---------------- */
roughRing?.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopPropagation();
  roughDragging = true;
  roughDragPointerId = e.pointerId;
  roughRing.classList.add('dragging');
  try { roughRing.setPointerCapture(e.pointerId); } catch(_) {}
});
roughRing?.addEventListener('pointermove', (e) => {
  if (!roughDragging || e.pointerId !== roughDragPointerId) return;
  e.preventDefault();
  const position = document.body?.dataset?.roughBoardPosition || 'top';
  const distance = position === 'top' ? e.clientY
    : (position === 'left' ? e.clientX : window.innerWidth - e.clientX);
  setRoughPanelHeight(distance, false);
});
function endRoughDrag(e) {
  if (!roughDragging) return;
  if (e && e.pointerId !== roughDragPointerId) return;
  roughDragging = false;
  roughRing?.classList.remove('dragging');
  const position = document.body?.dataset?.roughBoardPosition || 'top';
  const vp = position === 'top' ? window.innerHeight : window.innerWidth;
  const openThreshold = Math.min(vp * 0.28, 220);
  setRoughPanelHeight(roughPanelHeight > openThreshold ? Math.max(openThreshold, roughPanelHeight) : 28, true);
  try { roughRing?.releasePointerCapture(roughDragPointerId); } catch(_) {}
  roughDragPointerId = null;
}
roughRing?.addEventListener('pointerup', endRoughDrag);
roughRing?.addEventListener('pointercancel', endRoughDrag);

/* ---------------- Draw on rough page ---------------- */
roughCanvas?.addEventListener('pointerdown', (e) => {
  if (roughPanelHeight <= 36 || !roughCtx) return;
  e.preventDefault(); e.stopPropagation();

  const rawTool = e.pointerType === 'eraser' ? 'eraser' : S.currentTool;
  const roughTool = rawTool === 'select' ? 'pen' : rawTool;
  const p = getRoughCoordinates(e);

  roughSnapshot();

  const previewCanvas = document.createElement('canvas');
  previewCanvas.width = roughCanvas.width;
  previewCanvas.height = roughCanvas.height;
  previewCanvas.getContext('2d').drawImage(roughCanvas, 0, 0);

  roughDrawStroke = {
    pointerId: e.pointerId,
    tool: roughTool,
    color: toolColors[roughTool] || S.currentColor || '#000000',
    size: toolSizes[roughTool] || S.currentSize || 4,
    points: [p],
    lastRenderedIndex: 1,
    baseCanvas: previewCanvas
  };

  if (!['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(roughTool)) {
    if (roughTool === 'chinese') {
      window.drawCalligraphicStroke?.(roughCtx, roughDrawStroke.points, roughDrawStroke.size, roughDrawStroke.color);
    } else {
      roughCtx.save();
      roughCtx.globalCompositeOperation = roughTool === 'eraser' ? 'destination-out' : 'source-over';
      roughCtx.fillStyle = roughDrawStroke.color;
      if (roughTool === 'highlighter') roughCtx.globalAlpha = 0.35;
      roughCtx.beginPath();
      roughCtx.arc(p.x, p.y, Math.max(1, roughDrawStroke.size / 2), 0, Math.PI * 2);
      roughCtx.fill();
      roughCtx.restore();
    }
  }
  try { roughCanvas.setPointerCapture(e.pointerId); } catch(_) {}
});

roughCanvas?.addEventListener('pointermove', (e) => {
  if (!roughDrawStroke) return;
  e.preventDefault();

  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const evt of events) roughDrawStroke.points.push(getRoughCoordinates(evt));

  if (['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(roughDrawStroke.tool)) {
    restoreRoughPreviewBase(roughDrawStroke);
    drawRoughStroke(roughDrawStroke, true);
  } else if (roughDrawStroke.tool === 'chinese') {
    if (roughDrawStroke.points.length >= 2) {
      roughCtx.save();
      window.drawCalligraphicStroke?.(roughCtx, roughDrawStroke.points, roughDrawStroke.size, roughDrawStroke.color);
      roughCtx.restore();
    }
  } else {
    if (roughDrawStroke.points.length < 3) return;
    roughCtx.save();
    roughCtx.globalCompositeOperation = roughDrawStroke.tool === 'eraser' ? 'destination-out' : 'source-over';
    roughCtx.lineCap = 'round'; roughCtx.lineJoin = 'round';
    roughCtx.strokeStyle = roughDrawStroke.color;
    roughCtx.lineWidth = roughDrawStroke.size;
    if (roughDrawStroke.tool === 'highlighter') roughCtx.globalAlpha = 0.35;

    roughCtx.beginPath();
    let idx = roughDrawStroke.lastRenderedIndex;
    if (idx === 1) {
      roughCtx.moveTo(roughDrawStroke.points[0].x, roughDrawStroke.points[0].y);
      const midX = (roughDrawStroke.points[1].x + roughDrawStroke.points[2].x) / 2;
      const midY = (roughDrawStroke.points[1].y + roughDrawStroke.points[2].y) / 2;
      roughCtx.quadraticCurveTo(roughDrawStroke.points[1].x, roughDrawStroke.points[1].y, midX, midY);
      roughDrawStroke.lastRenderedIndex = 2;
    }
    while (roughDrawStroke.lastRenderedIndex < roughDrawStroke.points.length - 1) {
      idx = roughDrawStroke.lastRenderedIndex;
      const p0 = roughDrawStroke.points[idx];
      const p1 = roughDrawStroke.points[idx + 1];
      const prevMidX = (roughDrawStroke.points[idx-1].x + p0.x) / 2;
      const prevMidY = (roughDrawStroke.points[idx-1].y + p0.y) / 2;
      const nextMidX = (p0.x + p1.x) / 2;
      const nextMidY = (p0.y + p1.y) / 2;
      roughCtx.moveTo(prevMidX, prevMidY);
      roughCtx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
      roughDrawStroke.lastRenderedIndex++;
    }
    if (roughDrawStroke.tool === 'glitter') {
      roughCtx.lineWidth = roughDrawStroke.size; roughCtx.stroke();
      roughCtx.save(); roughCtx.strokeStyle = 'white'; roughCtx.lineWidth = roughDrawStroke.size * 0.4;
      roughCtx.setLineDash([1, roughDrawStroke.size * 1.5]); roughCtx.stroke(); roughCtx.restore();
    } else {
      roughCtx.stroke();
    }
    roughCtx.restore();
  }
});

function endRoughDrawing(e) {
  if (!roughDrawStroke) return;
  e?.preventDefault();
  if (['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(roughDrawStroke.tool)) {
    const finished = roughDrawStroke;
    restoreRoughPreviewBase(finished);
    drawRoughStroke(finished);
  }
  roughDrawStroke = null;
  try { roughCanvas?.releasePointerCapture(e.pointerId); } catch(_) {}
}
roughCanvas?.addEventListener('pointerup', endRoughDrawing);
roughCanvas?.addEventListener('pointercancel', endRoughDrawing);
roughCanvas?.addEventListener('pointerout', (e) => { if (e.buttons === 0) endRoughDrawing(e); });

/* ---------------- Undo / Redo / Clear interceptor ---------------- */
document.getElementById('btnUndo')?.addEventListener('click', (e) => {
  if (roughPanelHeight > 36) { e.stopImmediatePropagation(); roughUndo(); }
}, true);
document.getElementById('btnRedo')?.addEventListener('click', (e) => {
  if (roughPanelHeight > 36) { e.stopImmediatePropagation(); roughRedo(); }
}, true);
document.getElementById('btnClear')?.addEventListener('pointerdown', (e) => {
  if (roughPanelHeight > 36) {
    e.stopImmediatePropagation();
    roughSnapshot();
    roughCtx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
    return;
  }
  if (S.selectedShapes.length > 0) {
    e.preventDefault(); e.stopImmediatePropagation();
    window.deleteSelectedShapes?.();
    return;
  }
  if (S.shapes.length > 0) {
    e.preventDefault(); e.stopImmediatePropagation();
    S.shapes = []; S.selectedShapes = [];
    window.saveState?.();
    window.redrawBoard?.();
  }
}, true);

/* ---------------- Bootstrap ---------------- */
window.addEventListener('resize', resizeRoughPageCanvas);
resizeRoughPageCanvas();
setRoughPanelHeight(28, false);

window.setRoughPanelHeight = setRoughPanelHeight;