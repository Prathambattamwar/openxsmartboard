// ============================================================================
// OPENX SMARTBOARD — PAGES-ROUGH-PAGE
// Source fragment. app.js executes all fragments together in original order.
// ============================================================================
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
    drawShapePath(roughCtx, geometry);
  } else {
    roughCtx.beginPath();
    roughCtx.moveTo(pts[0].x, pts[0].y);
    for (let i=1; i<pts.length-1; i++) {
      const midX=(pts[i].x+pts[i+1].x)/2, midY=(pts[i].y+pts[i+1].y)/2;
      roughCtx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    roughCtx.lineTo(end.x, end.y);
    roughCtx.stroke();
  }
  roughCtx.restore();
}

function redrawRoughPreview() {
  if (!roughDrawStroke || !['line','rect','circle'].includes(roughDrawStroke.tool)) return;
  const current = roughCanvas.toDataURL();
  const base = roughDrawStroke.baseSnapshot;
  restoreRoughSnapshot(base);
  setTimeout(() => {
    if (roughDrawStroke) drawRoughStroke(roughDrawStroke, true);
  }, 0);
}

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
  setRoughPanelHeight(e.clientY, false);
});

function endRoughDrag(e) {
  if (!roughDragging) return;
  if (e && e.pointerId !== roughDragPointerId) return;
  roughDragging = false;
  roughRing?.classList.remove('dragging');
  const openThreshold = Math.min(window.innerHeight * 0.28, 220);
  setRoughPanelHeight(roughPanelHeight > openThreshold ? Math.max(openThreshold, roughPanelHeight) : 28, true);
  try { roughRing?.releasePointerCapture(roughDragPointerId); } catch(_) {}
  roughDragPointerId = null;
}
roughRing?.addEventListener('pointerup', endRoughDrag);
roughRing?.addEventListener('pointercancel', endRoughDrag);

roughCanvas?.addEventListener('pointerdown', (e) => {
  if (roughPanelHeight <= 36 || !roughCtx) return;
  e.preventDefault();
  e.stopPropagation();

  const tool = e.pointerType === 'eraser' ? 'eraser' : currentTool;
  // The rough board is a dedicated scratch canvas. Select belongs to the main
  // board, so fall back to a normal pen here instead of entering main-board
  // selection state with invalid coordinates.
  const roughTool = tool === 'select' ? 'pen' : tool;
  const p = getRoughCoordinates(e);

  // Save the pre-stroke bitmap so Undo restores the exact previous rough page.
  roughSnapshot();

  const previewCanvas = document.createElement('canvas');
  previewCanvas.width = roughCanvas.width;
  previewCanvas.height = roughCanvas.height;
  const previewCtx = previewCanvas.getContext('2d');
  previewCtx.drawImage(roughCanvas, 0, 0);

  roughDrawStroke = {
    pointerId: e.pointerId,
    tool: roughTool,
    color: toolColors[roughTool] || currentColor || '#000000',
    size: toolSizes[roughTool] || currentSize || 4,
    points: [p],
    lastRenderedIndex: 1,
    baseCanvas: previewCanvas
  };

  // Draw an initial dot for freehand tools so taps also leave a mark.
  if (!['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(roughTool)) {
    if (roughTool === 'chinese') {
      drawCalligraphicStroke(roughCtx, roughDrawStroke.points, roughDrawStroke.size, roughDrawStroke.color);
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

function restoreRoughPreviewBase(stroke) {
  if (!roughCtx || !roughCanvas || !stroke?.baseCanvas) return;
  roughCtx.save();
  roughCtx.setTransform(1, 0, 0, 1, 0, 0);
  roughCtx.clearRect(0, 0, roughCanvas.width, roughCanvas.height);
  roughCtx.drawImage(stroke.baseCanvas, 0, 0);
  roughCtx.restore();
}

roughCanvas?.addEventListener('pointermove', (e) => {
  if (!roughDrawStroke) return;
  e.preventDefault();
  
  // Fast drawing ke liye Coalesced Events capture karna
  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (let i = 0; i < events.length; i++) {
    roughDrawStroke.points.push(getRoughCoordinates(events[i]));
  }

  if (['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(roughDrawStroke.tool)) {
    restoreRoughPreviewBase(roughDrawStroke);
    drawRoughStroke(roughDrawStroke, true);
  } else if (roughDrawStroke.tool === 'chinese') {
    // Sync Chinese Pen logic with Main Board
    if (roughDrawStroke.points.length >= 2) {
      roughCtx.save();
      drawCalligraphicStroke(roughCtx, roughDrawStroke.points, roughDrawStroke.size, roughDrawStroke.color);
      roughCtx.restore();
    }
  } else {
    // Smooth Bezier Curve logic for Pen, Marker, Glitter, Eraser
    if (roughDrawStroke.points.length >= 3) {
      roughCtx.save();
      roughCtx.globalCompositeOperation = roughDrawStroke.tool === 'eraser' ? 'destination-out' : 'source-over';
      roughCtx.lineCap = 'round';
      roughCtx.lineJoin = 'round';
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
        const p1 = roughDrawStroke.points[idx+1];
        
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
  }
});

function endRoughDrawing(e) {
  if (!roughDrawStroke) return;
  e?.preventDefault();
  if (['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(roughDrawStroke.tool)) {
    const finishedStroke = roughDrawStroke;
    restoreRoughPreviewBase(finishedStroke);
    drawRoughStroke(finishedStroke);
  }
  roughDrawStroke = null;
  try { roughCanvas?.releasePointerCapture(e.pointerId); } catch(_) {}
}
roughCanvas?.addEventListener('pointerup', endRoughDrawing);
roughCanvas?.addEventListener('pointercancel', endRoughDrawing);
roughCanvas?.addEventListener('pointerout', (e) => {
  if (e.buttons === 0) endRoughDrawing(e);
});

window.addEventListener('resize', resizeRoughPageCanvas);
resizeRoughPageCanvas();
setRoughPanelHeight(28, false);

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

  // The trash button acts as Delete whenever a selection exists.
  if (selectedShapes.length > 0) {
    e.preventDefault();
    e.stopImmediatePropagation();
    deleteSelectedShapes();
    return;
  }

  // With no selection it keeps its original Clear Canvas meaning.
  if (shapes.length > 0) {
    e.preventDefault();
    e.stopImmediatePropagation();
    shapes = [];
    selectedShapes = [];
    saveState();
    redrawBoard();
  }
}, true);


function setToolSize(tool, size) {
  let max = toolMaxSizes[tool] || 50;
  toolSizes[tool] = Math.max(1, Math.min(max, size));

  if (tool === 'pen' && !markerManuallyChanged) {
      toolSizes.marker = Math.min(60, toolSizes.pen * 2);
  }
  if (tool === 'marker') {
      markerManuallyChanged = true;
  }

  if (currentTool === tool) {
      currentSize = toolSizes[tool];
  }
}

function updateToolIcons() {
  document.querySelectorAll('.tool[data-tool]').forEach(btn => {
    const tool = btn.dataset.tool;
    if (toolColors[tool] && tool !== 'eraser' && tool !== 'select') {
      btn.style.color = toolColors[tool];
      const svg = btn.querySelector('svg');
      if (svg) svg.style.stroke = toolColors[tool];
    }
  });
}

function updateTheme(hex) {
  let r = parseInt(hex.substring(1,3), 16) || 255;
  let g = parseInt(hex.substring(3,5), 16) || 255;
  let b = parseInt(hex.substring(5,7), 16) || 255;
  let brightness = (r * 299 + g * 587 + b * 114) / 1000;
  let isDark = brightness < 130;
  
  let bgR = isDark ? Math.min(255, r + 25) : Math.max(0, r - 15);
  let bgG = isDark ? Math.min(255, g + 25) : Math.max(0, g - 15);
  let bgB = isDark ? Math.min(255, b + 25) : Math.max(0, b - 15);
  
  document.documentElement.style.setProperty('--tb-bg', `rgba(${bgR}, ${bgG}, ${bgB}, 0.85)`);
  document.documentElement.style.setProperty('--tb-border', isDark ? `rgba(255,255,255,0.15)` : `rgba(0,0,0,0.1)`);
  document.documentElement.style.setProperty('--tb-text', isDark ? '#f8fafc' : '#1e293b');
  document.documentElement.style.setProperty('--tb-icon', isDark ? '#cbd5e1' : '#475569');
  document.documentElement.style.setProperty('--tb-hover', isDark ? `rgba(255,255,255,0.15)` : `rgba(0,0,0,0.06)`);
}

function drawBackground(targetCtx, w, h) {
  targetCtx.fillStyle = currentBgColor;
  targetCtx.fillRect(0, 0, w, h);
  
  let hex = currentBgColor.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
  const r = parseInt(hex.substring(0,2), 16) || 255;
  const g = parseInt(hex.substring(2,4), 16) || 255;
  const b = parseInt(hex.substring(4,6), 16) || 255;
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  
  targetCtx.strokeStyle = brightness > 130 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)';
  targetCtx.lineWidth = 1;

  if (currentBgPattern === 'grid') {
    const spacing = 40;
    targetCtx.beginPath();
    for (let x = 0; x <= w; x += spacing) { targetCtx.moveTo(x, 0); targetCtx.lineTo(x, h); }
    for (let y = 0; y <= h; y += spacing) { targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); }
    targetCtx.stroke();
  } else if (currentBgPattern === 'lines') {
    const spacing = 40;
    targetCtx.beginPath();
    for (let y = spacing; y <= h; y += spacing) { targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); }
    targetCtx.stroke();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateTheme(currentBgColor);
  updateToolIcons();

  document.getElementById('menuItemProfile')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    const profileModal = document.getElementById('profileModal');
    if (profileModal) {
      if (typeof currentUser !== 'undefined' && currentUser) {
        const namePart = currentUser.displayName || currentUser.email.split('@')[0];
        const cardHolderName = document.getElementById('cardHolderName');
        if (cardHolderName) cardHolderName.textContent = namePart;
      }
      profileModal.classList.remove('hidden');
      profileModal.style.display = 'flex';
    }
  });

  document.getElementById('menuItemNew')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    if (confirm("Create a new board? Unsaved changes will be lost.")) {
      shapes = [];
      selectedShapes = [];
      lassoBox = null;
      isDragging = false;
      isResizing = false;
      pagesData = [{ shapes: [], undoStack: [], redoStack: [] }];
      currentPageIndex = 0;
      saveState();
      redrawBoard();
      updatePaginationUI();
    }
  });

  document.getElementById('btnOpenDocMenu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    document.getElementById('projectInput')?.click();
  });

  document.getElementById('btnSaveCurrentMenu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    document.getElementById('btnSaveCurrent')?.click();
  });

  document.getElementById('btnSaveAllMenu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    document.getElementById('btnSaveAll')?.click();
  });

