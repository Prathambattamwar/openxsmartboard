// OPENX SPLIT PART: app-04-board-engine-input.js
// Source lines 2039-3290; logic preserved exactly from original app.js.
// History, hit-testing, selection, drawing, pointer input, sticky notes

function saveState() {
  undoStack.push(JSON.parse(JSON.stringify(shapes.map(s => {
    if (s.tool === 'image') return { ...s, imgObj: null };
    if (s.tool === 'video') return { ...s, videoObj: null }; 
    return s;
  }))));
  
  undoStack[undoStack.length - 1].forEach((s, idx) => {
    if (s.tool === 'image') s.imgObj = shapes[idx].imgObj;
    if (s.tool === 'video' && s.videoSrc) { const v=document.createElement('video'); v.src=s.videoSrc; v.controls=true; v.playsInline=true; v.preload='metadata'; s.videoObj=v; }
  });

  redoStack = []; 
}

document.getElementById('btnUndo')?.addEventListener('click', () => {
  if (undoStack.length > 1) {
    redoStack.push(undoStack.pop());
    const restoredState = undoStack[undoStack.length - 1];
    shapes = JSON.parse(JSON.stringify(restoredState));
    
    shapes.forEach((s, idx) => {
      if (s.tool === 'image') s.imgObj = restoredState[idx].imgObj;
      if (s.tool === 'video' && s.videoSrc) { const v=document.createElement('video'); v.src=s.videoSrc; v.controls=true; v.playsInline=true; v.preload='metadata'; s.videoObj=v; }
    });
    redrawBoard();
  }
});

document.getElementById('btnRedo')?.addEventListener('click', () => {
  if (redoStack.length > 0) {
    const nextState = redoStack.pop();
    undoStack.push(nextState);
    shapes = JSON.parse(JSON.stringify(nextState));
    
    shapes.forEach((s, idx) => {
      if (s.tool === 'image') s.imgObj = nextState[idx].imgObj;
    if (s.tool === 'video' && s.videoSrc) { const v=document.createElement('video'); v.src=s.videoSrc; v.controls=true; v.playsInline=true; v.preload='metadata'; s.videoObj=v; }
    });
    redrawBoard();
  }
});

function getClusters(pointersMap, radius) {
  const pointers = Array.from(pointersMap.entries()).map(([id, data]) => {
    const lastPt = data.points[data.points.length - 1];
    return { id, x: lastPt.x, y: lastPt.y, data };
  });

  const clusters = [];
  const visited = new Set();

  for (let i = 0; i < pointers.length; i++) {
    if (visited.has(pointers[i].id)) continue;
    const cluster = [pointers[i]];
    visited.add(pointers[i].id);
    let queue = [pointers[i]];
    
    while (queue.length > 0) {
      const current = queue.shift();
      for (let j = 0; j < pointers.length; j++) {
        if (!visited.has(pointers[j].id)) {
          const dist = Math.hypot(current.x - pointers[j].x, current.y - pointers[j].y);
          if (dist <= radius) {
            visited.add(pointers[j].id);
            cluster.push(pointers[j]);
            queue.push(pointers[j]);
          }
        }
      }
    }
    clusters.push(cluster);
  }
  return clusters;
}

let draftRenderFrame = null;

// ============================================================================
// LOW-LATENCY INK ENGINE
// - Uses pointerrawupdate when the browser exposes it.
// - Consumes coalesced stylus samples so no hardware points are thrown away.
// - Renders only the newly arrived segment instead of rebuilding the stroke.
// - Keeps the existing finalized shape/export rendering unchanged.
// ============================================================================
const LOW_LATENCY_INK_TOOLS = new Set([
  'pen', 'highlighter', 'marker', 'glitter', 'textpen', 'chinese'
]);

function getPointerSamples(e) {
  if (typeof e.getCoalescedEvents === 'function') {
    const samples = e.getCoalescedEvents();
    if (samples && samples.length) return samples;
  }
  return [e];
}

function drawLiveInkSegment(stroke, from, to, sampleIndex) {
  if (!from || !to) return;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = stroke.tool === 'highlighter' ? 0.35 : 1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = stroke.size;

  if (stroke.tool === 'marker') {
    // Fast live rainbow segment. The final stroke is still rendered by
    // drawRainbowStroke() when the pointer is released.
    const hue = (sampleIndex * 3.6) % 360;
    ctx.strokeStyle = `hsl(${hue} 95% 55%)`;
  } else {
    ctx.strokeStyle = stroke.color;
  }

  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.restore();
}

function handleLowLatencyInkMove(e, isRawUpdate = false) {
  const pointerId = e.pointerId;
  const stroke = activePointers.get(pointerId);
  if (!stroke || stroke.isInvalidated || !LOW_LATENCY_INK_TOOLS.has(stroke.tool)) return false;

  // pointerrawupdate arrives before pointermove on browsers that support it.
  // Ignore a later pointermove carrying the same/older hardware sample.
  const eventTime = Number.isFinite(e.timeStamp) ? e.timeStamp : 0;
  if (!isRawUpdate && stroke.lastRawEventTime != null && eventTime <= stroke.lastRawEventTime) {
    return true;
  }
  if (isRawUpdate) stroke.lastRawEventTime = eventTime;

  const samples = getPointerSamples(e);
  for (const sample of samples) {
    const sampleTime = Number.isFinite(sample.timeStamp) ? sample.timeStamp : eventTime;
    if (sampleTime <= (stroke.lastInputTime ?? -Infinity)) continue;

    const point = getCoordinates(sample.clientX, sample.clientY);
    const previous = stroke.points[stroke.points.length - 1];
    stroke.points.push(point);
    stroke.lastInputTime = sampleTime;

    // Chinese remains on its specialized pressure/speed renderer.
    if (stroke.tool === 'chinese') {
      const len = stroke.points.length;
      if (len >= 2) {
        ctx.save();
        drawCalligraphicStroke(ctx, stroke.points.slice(Math.max(0, len - 4)), stroke.size, stroke.color);
        ctx.restore();
      }
      continue;
    }

    if (previous) {
      drawLiveInkSegment(stroke, previous, point, stroke.points.length - 1);
    } else {
      ctx.save();
      ctx.fillStyle = stroke.color;
      ctx.globalAlpha = stroke.tool === 'highlighter' ? 0.35 : 1;
      ctx.beginPath();
      ctx.arc(point.x, point.y, stroke.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  stroke.lastRenderedIndex = stroke.points.length;
  return true;
}

function scheduleDraftRender() {
  needsDraftRender = true;
  if (draftRenderFrame !== null) return;
  draftRenderFrame = requestAnimationFrame(renderDraftLayer);
}

function processEraserClusters() {
  if (activePointers.size === 0 && activeErasers.size === 0) return;
  const clusters = getClusters(activePointers, CLUSTER_PROXIMITY_RADIUS);
  const currentEraserIds = new Set();

  clusters.forEach(cluster => {
    if (cluster.length >= 2) {
      const cx = cluster.reduce((sum, p) => sum + p.x, 0) / cluster.length;
      const cy = cluster.reduce((sum, p) => sum + p.y, 0) / cluster.length;
      const clusterId = cluster.map(p => p.id).sort().join('_');
      currentEraserIds.add(clusterId);

      cluster.forEach(p => p.data.isInvalidated = true);

      let eStroke = activeErasers.get(clusterId);
      if (!eStroke) {
        eStroke = { tool: 'eraser', isPalm: true, color: '#000000', size: 4, points: [] };
        activeErasers.set(clusterId, eStroke);
      }
      eStroke.points.push({ x: cx, y: cy });
      
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy, PALM_ERASER_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      scheduleDraftRender();
    }
  });

  for (const [eId, eStroke] of activeErasers.entries()) {
    if (!currentEraserIds.has(eId)) {
      if (eStroke.points.length > 0) {
        shapes.push({
          tool: 'eraser',
          isPalm: true,
          points: [...eStroke.points],
          color: '#000000',
          size: 4
        });
      }
      activeErasers.delete(eId);
    }
  }
}

function drawShapePath(targetCtx, stroke) {
  targetCtx.beginPath();
  
  let x1, y1, x2, y2;
  if (stroke.x !== undefined && stroke.w !== undefined) {
     x1 = stroke.x; y1 = stroke.y; x2 = stroke.x + stroke.w; y2 = stroke.y + stroke.h;
  } else if (stroke.x !== undefined && stroke.radius !== undefined) {
     x1 = stroke.x - stroke.radius; y1 = stroke.y - stroke.radius; x2 = stroke.x + stroke.radius; y2 = stroke.y + stroke.radius;
  } else {
     x1 = stroke.x1; y1 = stroke.y1; x2 = stroke.x2; y2 = stroke.y2;
  }
  
  const w = x2 - x1, h = y2 - y1;
  const cx = x1 + w/2, cy = y1 + h/2;

  if (stroke.tool === 'line') {
      targetCtx.moveTo(x1, y1); targetCtx.lineTo(x2, y2);
  } else if (stroke.tool === 'rect') {
      targetCtx.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(w), Math.abs(h));
  } else if (stroke.tool === 'circle') {
      if (stroke.radius) targetCtx.arc(stroke.x, stroke.y, stroke.radius, 0, Math.PI * 2);
      else targetCtx.ellipse(cx, cy, Math.abs(w/2), Math.abs(h/2), 0, 0, Math.PI * 2);
  } else if (stroke.tool === 'triangle') {
      targetCtx.moveTo(cx, Math.min(y1, y2)); 
      targetCtx.lineTo(Math.max(x1, x2), Math.max(y1, y2)); 
      targetCtx.lineTo(Math.min(x1, x2), Math.max(y1, y2)); 
      targetCtx.closePath();
  } else if (['pentagon', 'hexagon', 'heptagon', 'octagon'].includes(stroke.tool)) {
      const sides = { pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8 }[stroke.tool];
      const rx = Math.abs(w/2), ry = Math.abs(h/2);
      for (let i = 0; i <= sides; i++) {
          const angle = i * (2 * Math.PI / sides) - Math.PI / 2;
          const px = cx + rx * Math.cos(angle);
          const py = cy + ry * Math.sin(angle);
          if (i === 0) targetCtx.moveTo(px, py); else targetCtx.lineTo(px, py);
      }
  } else if (stroke.tool === 'cylinder') {
      const rx = Math.abs(w/2), ry = Math.abs(h * 0.15);
      targetCtx.ellipse(cx, Math.min(y1, y2) + ry, rx, ry, 0, 0, Math.PI * 2);
      targetCtx.moveTo(cx + rx, Math.min(y1, y2) + ry); targetCtx.lineTo(cx + rx, Math.max(y1, y2) - ry);
      targetCtx.ellipse(cx, Math.max(y1, y2) - ry, rx, ry, 0, 0, Math.PI * 2);
      targetCtx.moveTo(cx - rx, Math.max(y1, y2) - ry); targetCtx.lineTo(cx - rx, Math.min(y1, y2) + ry);
  } else if (['cube', 'cuboid'].includes(stroke.tool)) {
      const minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
      const minY = Math.min(y1, y2), maxY = Math.max(y1, y2);
      const absW = maxX - minX, absH = maxY - minY;
      const frontX = minX, frontY = minY + absH * 0.3;
      const frontW = absW * 0.7, frontH = absH * 0.7;
      const backX = minX + absW * 0.3, backY = minY;
      const backW = absW * 0.7, backH = absH * 0.7;
      targetCtx.rect(frontX, frontY, frontW, frontH); targetCtx.rect(backX, backY, backW, backH);
      targetCtx.moveTo(frontX, frontY); targetCtx.lineTo(backX, backY);
      targetCtx.moveTo(frontX + frontW, frontY); targetCtx.lineTo(backX + backW, backY);
      targetCtx.moveTo(frontX, frontY + frontH); targetCtx.lineTo(backX, backY + backH);
      targetCtx.moveTo(frontX + frontW, frontY + frontH); targetCtx.lineTo(backX + backW, backY + backH);
  }
  targetCtx.stroke();
}

function getShapeBounds(shape) {
  if (!shape) return null;
  if (shape.tool === 'line') {
    return { minX: Math.min(shape.x1, shape.x2), minY: Math.min(shape.y1, shape.y2), maxX: Math.max(shape.x1, shape.x2), maxY: Math.max(shape.y1, shape.y2) };
  }
  if (shape.tool === 'circle') {
    return { minX: shape.x - shape.radius, minY: shape.y - shape.radius, maxX: shape.x + shape.radius, maxY: shape.y + shape.radius };
  }
  if (['rect','image','video','text','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(shape.tool)) {
    const w = shape.w || (shape.tool === 'text' ? Math.max(20, (shape.text?.length || 1) * (shape.size || 4) * 3) : 0);
    const h = shape.h || (shape.tool === 'text' ? Math.max(20, (shape.size || 4) * 5) : 0);
    return { minX: Math.min(shape.x, shape.x + w), minY: Math.min(shape.y, shape.y + h), maxX: Math.max(shape.x, shape.x + w), maxY: Math.max(shape.y, shape.y + h) };
  }
  if (shape.points?.length) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    shape.points.forEach(pt => { minX = Math.min(minX, pt.x); minY = Math.min(minY, pt.y); maxX = Math.max(maxX, pt.x); maxY = Math.max(maxY, pt.y); });
    return { minX, minY, maxX, maxY };
  }
  return null;
}

function getSelectionBounds(list = selectedShapes) {
  if (!list?.length) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  list.forEach(shape => {
    const b = getShapeBounds(shape);
    if (!b) return;
    minX = Math.min(minX, b.minX); minY = Math.min(minY, b.minY);
    maxX = Math.max(maxX, b.maxX); maxY = Math.max(maxY, b.maxY);
  });
  if (!Number.isFinite(minX)) return null;
  return { minX, minY, maxX, maxY, width: Math.max(1, maxX-minX), height: Math.max(1, maxY-minY) };
}

function pointInsideSelection(x, y, padding = 10) {
  const b = getSelectionBounds();
  return !!b && x >= b.minX-padding && x <= b.maxX+padding && y >= b.minY-padding && y <= b.maxY+padding;
}

function getResizeHandleAtPosition(x, y) {
  const b = getSelectionBounds();
  if (!b) return null;

  const midX = (b.minX + b.maxX) / 2;
  const midY = (b.minY + b.maxY) / 2;

  // 4 corners + vertical (top/bottom) + horizontal (left/right)
  const handles = {
    nw: { x: b.minX, y: b.minY },
    ne: { x: b.maxX, y: b.minY },
    sw: { x: b.minX, y: b.maxY },
    se: { x: b.maxX, y: b.maxY },
    t:  { x: midX,   y: b.minY },
    b:  { x: midX,   y: b.maxY },
    l:  { x: b.minX, y: midY },
    r:  { x: b.maxX, y: midY }
  };

  for (const [corner, pt] of Object.entries(handles)) {
    if (Math.hypot(x - pt.x, y - pt.y) <= 18) {
      return { corner, bounds: b };
    }
  }
  return null;
}

function cloneSelectionGeometry(shape) {
  return {
    shape,
    x:shape.x, y:shape.y, w:shape.w, h:shape.h, radius:shape.radius,
    x1:shape.x1, y1:shape.y1, x2:shape.x2, y2:shape.y2,
    size:shape.size,
    points:shape.points ? shape.points.map(p => ({...p})) : null
  };
}

function beginSelectionResize(handleInfo, pointerX, pointerY) {
  const b = handleInfo.bounds;
  const midX = (b.minX + b.maxX) / 2;
  const midY = (b.minY + b.maxY) / 2;

  // The stationary anchor point depends on which handle is dragged
  const anchors = {
    nw: { x: b.maxX, y: b.maxY },
    ne: { x: b.minX, y: b.maxY },
    sw: { x: b.maxX, y: b.minY },
    se: { x: b.minX, y: b.minY },
    t:  { x: midX,   y: b.maxY },
    b:  { x: midX,   y: b.minY },
    l:  { x: b.maxX, y: midY },
    r:  { x: b.minX, y: midY }
  };

  selectionResizeState = {
    corner: handleInfo.corner,
    bounds: { ...b },
    anchor: anchors[handleInfo.corner],
    startPointer: { x: pointerX, y: pointerY },
    items: selectedShapes.map(cloneSelectionGeometry)
  };
}

function resizeSelectedGroup(pointerX, pointerY) {
  const state = selectionResizeState;
  if (!state) return;

  const { bounds: b, anchor, corner } = state;
  const midX = (b.minX + b.maxX) / 2;
  const midY = (b.minY + b.maxY) / 2;

  const startHandles = {
    nw: { x: b.minX, y: b.minY },
    ne: { x: b.maxX, y: b.minY },
    sw: { x: b.minX, y: b.maxY },
    se: { x: b.maxX, y: b.maxY },
    t:  { x: midX,   y: b.minY },
    b:  { x: midX,   y: b.maxY },
    l:  { x: b.minX, y: midY },
    r:  { x: b.maxX, y: midY }
  };

  const startPt = startHandles[corner];
  const baseDx = startPt.x - anchor.x;
  const baseDy = startPt.y - anchor.y;
  const currDx = pointerX - anchor.x;
  const currDy = pointerY - anchor.y;

  let sx = 1;
  let sy = 1;

  // Pure vertical resize
  if (corner === 't' || corner === 'b') {
    sy = Math.abs(baseDy) > 0.001 ? Math.max(0.08, currDy / baseDy) : 1;
    sx = 1;
  }
  // Pure horizontal resize
  else if (corner === 'l' || corner === 'r') {
    sx = Math.abs(baseDx) > 0.001 ? Math.max(0.08, currDx / baseDx) : 1;
    sy = 1;
  }
  // Corner resize (proportional scale)
  else {
    const rawSx = Math.abs(baseDx) > 0.001 ? currDx / baseDx : 1;
    const rawSy = Math.abs(baseDy) > 0.001 ? currDy / baseDy : 1;
    const scale = Math.max(0.08, Math.min(20, Math.min(Math.abs(rawSx), Math.abs(rawSy))));
    sx = scale;
    sy = scale;
  }

  state.items.forEach(orig => {
    const s = orig.shape;
    const tx = v => anchor.x + (v - anchor.x) * sx;
    const ty = v => anchor.y + (v - anchor.y) * sy;

    if (s.tool === 'line') {
      s.x1 = tx(orig.x1);
      s.y1 = ty(orig.y1);
      s.x2 = tx(orig.x2);
      s.y2 = ty(orig.y2);
    } else if (s.tool === 'circle') {
      s.x = tx(orig.x);
      s.y = ty(orig.y);
      s.radius = Math.max(2, Math.abs(orig.radius || 1) * Math.max(sx, sy));
    } else if (orig.points) {
      s.points = orig.points.map(pt => ({ x: tx(pt.x), y: ty(pt.y) }));
    } else {
      if (orig.x != null) s.x = tx(orig.x);
      if (orig.y != null) s.y = ty(orig.y);
      if (orig.w != null) s.w = Math.max(5, Math.abs(orig.w) * sx);
      if (orig.h != null) s.h = Math.max(5, Math.abs(orig.h) * sy);
    }
  });
}

function pointInPolygon(point, polygon) {
  if (!polygon || polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    const intersect = ((yi > point.y) !== (yj > point.y)) &&
      (point.x < (xj - xi) * (point.y - yi) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function segmentsIntersect(a, b, c, d) {
  const cross = (p,q,r) => (q.x-p.x)*(r.y-p.y) - (q.y-p.y)*(r.x-p.x);
  const c1 = cross(a,b,c), c2 = cross(a,b,d), c3 = cross(c,d,a), c4 = cross(c,d,b);
  if (((c1 > 0 && c2 < 0) || (c1 < 0 && c2 > 0)) && ((c3 > 0 && c4 < 0) || (c3 < 0 && c4 > 0))) return true;
  return false;
}

function segmentTouchesPolygon(a, b, polygon) {
  for (let i=0;i<polygon.length;i++) {
    const c=polygon[i], d=polygon[(i+1)%polygon.length];
    if (segmentsIntersect(a,b,c,d)) return true;
  }
  return false;
}

function shapeRepresentativePoints(shape) {
  const b = getShapeBounds(shape);
  if (!b) return [];
  return [
    {x:(b.minX+b.maxX)/2,y:(b.minY+b.maxY)/2},
    {x:b.minX,y:b.minY},{x:b.maxX,y:b.minY},
    {x:b.maxX,y:b.maxY},{x:b.minX,y:b.maxY}
  ];
}

function eraseInsideSelectedBoundary(polygon) {
  if (!polygon || polygon.length < 3) return;
  const nextShapes = [];
  const strokeTools = new Set(['pen','marker','highlighter','glitter','textpen','chinese']);

  for (const shape of shapes) {
    if (strokeTools.has(shape.tool) && Array.isArray(shape.points) && shape.points.length) {
      const chunks = [];
      let chunk = [];
      for (let i=0;i<shape.points.length;i++) {
        const pt = shape.points[i];
        const inside = pointInPolygon(pt, polygon);
        const crossed = i>0 && segmentTouchesPolygon(shape.points[i-1], pt, polygon);
        if (inside || crossed) {
          if (chunk.length >= 2) chunks.push(chunk);
          chunk = [];
          continue;
        }
        chunk.push({...pt});
      }
      if (chunk.length >= 2) chunks.push(chunk);
      for (const points of chunks) nextShapes.push({...shape, points});
      continue;
    }

    const reps = shapeRepresentativePoints(shape);
    const remove = reps.some(pt => pointInPolygon(pt, polygon));
    if (!remove) nextShapes.push(shape);
  }

  shapes = nextShapes;
  selectedShapes = selectedShapes.filter(shape => shapes.includes(shape));
}

function getShapeAtPosition(x, y) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    const s = shapes[i];
    const b = getShapeBounds(s);
    if (!b) continue;
    const padding = ['pen','marker','highlighter','glitter','textpen','chinese','line'].includes(s.tool) ? 15 : 0;
    if (x >= b.minX-padding && x <= b.maxX+padding && y >= b.minY-padding && y <= b.maxY+padding) return [s];
  }
  return [];
}

function deleteSelectedShapes() {
  if (!selectedShapes.length) return false;
  const selected = new Set(selectedShapes);
  shapes = shapes.filter(s => !selected.has(s));
  selectedShapes = [];
  lassoBox = null;
  isDragging = false;
  isResizing = false;
  resizeShape = null;
  selectionResizeState = null;
  selectionMenu.style.display = 'none';
  saveState();
  redrawBoard();
  return true;
}

function redrawBoard() {
  bgCtx.save();
  bgCtx.setTransform(1, 0, 0, 1, 0, 0);
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  drawBackground(bgCtx, bgCanvas.width, bgCanvas.height);
  bgCtx.restore();

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  shapes.forEach(stroke => {
    if (['image', 'text', 'line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
      bgCtx.save();
      if (stroke.tool === 'image' && stroke.imgObj) {
        bgCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
      } else if (stroke.tool === 'text') {
        bgCtx.font = `${Math.max(14, stroke.size * 5)}px sans-serif`;
        bgCtx.fillStyle = stroke.color || '#172033';
        bgCtx.fillText(stroke.text, stroke.x, stroke.y + stroke.size * 4);
      } else {
        bgCtx.globalCompositeOperation = 'source-over';
        bgCtx.lineCap = 'round';
        bgCtx.lineJoin = 'round';
        bgCtx.strokeStyle = stroke.color;
        bgCtx.lineWidth = stroke.size;
        drawShapePath(bgCtx, stroke);
      }
      bgCtx.restore();
    } 
    else if (['pen', 'marker', 'highlighter', 'eraser', 'glitter', 'textpen', 'chinese'].includes(stroke.tool)) {
      ctx.save();
      if (stroke.tool === 'chinese') {
        drawCalligraphicStroke(ctx, stroke.points, stroke.size, stroke.color);
      } else {
        if (stroke.tool === 'highlighter') {
          ctx.globalAlpha = 0.35;
          ctx.globalCompositeOperation = 'source-over'; 
          ctx.lineWidth = stroke.size;
        } else {
          ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
          const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
          ctx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;
        }
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke.color;
        
        ctx.beginPath();
        const pts = stroke.points;
        if (pts && pts.length > 0) {
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const mid = { x: (pts[i].x + pts[i+1].x) / 2, y: (pts[i].y + pts[i+1].y) / 2 };
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, mid.x, mid.y);
          }
          ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        }
        if (stroke.tool === 'glitter') {
            ctx.lineWidth = stroke.size; ctx.stroke();
            ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
            ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
            drawRainbowStroke(ctx, stroke.points, stroke.size);
        } else {
            ctx.stroke();
        }
      }
      ctx.restore();
    }
  });

  // --- FINAL SINGLE UNIFIED BOUNDING BOX FOR MULTIPLE SELECTED SHAPES ---
  if (selectedShapes.length > 0) {
    ctx.save();
    ctx.strokeStyle = '#5d35ff'; 
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    selectedShapes.forEach(stroke => {
      let sx1, sy1, sx2, sy2;
      if (stroke.tool === 'line') {
        sx1 = Math.min(stroke.x1, stroke.x2); sx2 = Math.max(stroke.x1, stroke.x2);
        sy1 = Math.min(stroke.y1, stroke.y2); sy2 = Math.max(stroke.y1, stroke.y2);
      } else if (stroke.tool === 'circle') {
        sx1 = stroke.x - stroke.radius; sx2 = stroke.x + stroke.radius;
        sy1 = stroke.y - stroke.radius; sy2 = stroke.y + stroke.radius;
      } else if (['rect', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
        sx1 = stroke.x; sx2 = stroke.x + (stroke.w || 100);
        sy1 = stroke.y; sy2 = stroke.y + (stroke.h || 40);
      } else if (stroke.points && stroke.points.length > 0) {
        sx1 = Infinity; sy1 = Infinity; sx2 = -Infinity; sy2 = -Infinity;
        stroke.points.forEach(p => {
          sx1 = Math.min(sx1, p.x); sy1 = Math.min(sy1, p.y);
          sx2 = Math.max(sx2, p.x); sy2 = Math.max(sy2, p.y);
        });
      }
      if (sx1 !== undefined) {
        minX = Math.min(minX, sx1);
        minY = Math.min(minY, sy1);
        maxX = Math.max(maxX, sx2);
        maxY = Math.max(maxY, sy2);
      }
    });

    if (minX !== Infinity) {
      // One box encompasses all selected items, with four proportional resize handles.
      ctx.strokeRect(minX - 8, minY - 8, (maxX - minX) + 16, (maxY - minY) + 16);
      ctx.setLineDash([]);
      const handleSize = 12;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#5d35ff';
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;
      // 4 corners + top/bottom + left/right edge handles.
      const allHandles = [
        [minX, minY], [maxX, minY], [minX, maxY], [maxX, maxY],
        [midX, minY], [midX, maxY], [minX, midY], [maxX, midY]
      ];
      allHandles.forEach(([hx, hy]) => {
        ctx.fillRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
        ctx.strokeRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
      });
    }
    ctx.restore();
  }

  if (selectedEraserLasso?.points?.length) {
    // Selected Eraser preview: smooth freehand dotted path. Do NOT draw a
    // diagonal line back to the starting point while the user is still drawing.
    const pts = selectedEraserLasso.points;
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 7]);
    ctx.lineDashOffset = -2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(239,68,68,.18)';
    ctx.shadowBlur = 3;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 2) {
      ctx.lineTo(pts[1].x, pts[1].y);
    } else {
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      if (pts.length > 2) {
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  if (lassoBox && lassoBox.points) {
    const pts = lassoBox.points;
    ctx.save();
    ctx.strokeStyle = '#5d35ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 2) {
      ctx.lineTo(pts[1].x, pts[1].y);
    } else {
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      if (pts.length > 2) {
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();

  // --- POSITION AND DISPLAY SELECTION FLOATING MENU ---
  const menu = document.getElementById('floatingSelectionMenu');
  if (menu) {
    if (selectedShapes.length > 0 && currentTool === 'select' && !isDragging && !isResizing && !lassoBox) {
      let minX = Infinity, maxY = -Infinity;
      
      selectedShapes.forEach(s => {
        let sx1, sy2;
        if (s.tool === 'line') { sx1 = Math.min(s.x1, s.x2); sy2 = Math.max(s.y1, s.y2); }
        else if (s.tool === 'circle') { sx1 = s.x - s.radius; sy2 = s.y + s.radius; }
        else if (['rect', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(s.tool)) {
            sx1 = s.x; sy2 = s.y + (s.h || 40);
        } else if (s.points && s.points.length > 0) {
            sx1 = s.points[0].x; sy2 = s.points[0].y;
            s.points.forEach(p => { sx1 = Math.min(sx1, p.x); sy2 = Math.max(sy2, p.y); });
        }
        if (sx1 !== undefined) minX = Math.min(minX, sx1);
        if (sy2 !== undefined) maxY = Math.max(maxY, sy2);
      });
      
      if (minX !== Infinity) {
        menu.style.display = 'flex';
        menu.style.left = `${minX}px`;
        menu.style.top = `${maxY + 20}px`;
      } else {
        menu.style.display = 'none';
      }
    } else {
      menu.style.display = 'none';
    }
  }
}

function renderDraftLayer() {
  draftRenderFrame = null;
  if (needsDraftRender) {
    draftCtx.clearRect(0, 0, canvas.width, canvas.height);
    
    activePointers.forEach(stroke => {
      if (!stroke.isInvalidated) {
        if (stroke.tool === 'highlighter') {
          draftCtx.save();
          draftCtx.globalAlpha = 0.35;
          draftCtx.lineCap = 'round';
          draftCtx.lineJoin = 'round';
          draftCtx.strokeStyle = stroke.color;
          draftCtx.lineWidth = stroke.size;
          draftCtx.beginPath();
          draftCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
          for (let i = 1; i < stroke.points.length - 1; i++) {
            const mid = { x: (stroke.points[i].x + stroke.points[i+1].x) / 2, y: (stroke.points[i].y + stroke.points[i+1].y) / 2 };
            draftCtx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, mid.x, mid.y);
          }
          if (stroke.tool === 'glitter') {
            ctx.lineWidth = stroke.size; ctx.stroke();
            ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
            ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
            drawRainbowStroke(draftCtx, stroke.points, stroke.size);
        } else {
              draftCtx.stroke();
          }
          draftCtx.restore();
        } else if (['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
          draftCtx.save();
          draftCtx.lineCap = 'round';
          draftCtx.lineJoin = 'round';
          draftCtx.strokeStyle = stroke.color;
          draftCtx.lineWidth = stroke.size;
          
          const pts = stroke.points;
          if (pts.length >= 2) {
             const start = pts[0];
             const curr = pts[pts.length - 1];
             
             draftCtx.beginPath();
             drawShapePath(draftCtx, { tool: stroke.tool, x1: start.x, y1: start.y, x2: curr.x, y2: curr.y });
          }
          draftCtx.restore();
        }
      }
    });

    activeErasers.forEach(eStroke => {
      if (eStroke.points.length > 0) {
        const pt = eStroke.points[eStroke.points.length - 1];
        draftCtx.globalCompositeOperation = 'source-over';
        draftCtx.beginPath();
        draftCtx.arc(pt.x, pt.y, PALM_ERASER_RADIUS, 0, Math.PI * 2);
        draftCtx.fillStyle = 'rgba(150, 150, 150, 0.5)';
        draftCtx.fill();
        draftCtx.lineWidth = 2;
        draftCtx.strokeStyle = '#999';
        draftCtx.stroke();
      }
    });
    
    needsDraftRender = false;
  }
  if (needsDraftRender) scheduleDraftRender();
}

let normalEraserCursor = null;

function ensureNormalEraserCursor() {
  if (normalEraserCursor) return normalEraserCursor;

  normalEraserCursor = document.createElement('div');
  normalEraserCursor.id = 'normalEraserCursor';
  Object.assign(normalEraserCursor.style, {
    position: 'fixed',
    width: '30px',
    height: '30px',
    border: '2px solid #64748b',
    borderRadius: '50%',
    pointerEvents: 'none',
    zIndex: '2147483647',
    display: 'none',
    transform: 'translate(-50%, -50%)',
    boxSizing: 'border-box'
  });
  document.body.appendChild(normalEraserCursor);
  return normalEraserCursor;
}

function showNormalEraserCursor(clientX, clientY, size) {
  const cursor = ensureNormalEraserCursor();
  cursor.style.width = `${size}px`;
  cursor.style.height = `${size}px`;
  cursor.style.left = `${clientX}px`;
  cursor.style.top = `${clientY}px`;
  cursor.style.display = 'block';
}

function hideNormalEraserCursor() {
  if (normalEraserCursor) normalEraserCursor.style.display = 'none';
}

function pointToSegmentDistanceForErase(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  if (dx === 0 && dy === 0) return Math.hypot(px - ax, py - ay);

  const t = Math.max(0, Math.min(1,
    ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)
  ));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function eraseStrokeDataAtCircle(points, x, y, radius) {
  if (!points || points.length === 0) return [];

  const r2 = radius * radius;
  const outside = (p) => {
    const dx = p.x - x, dy = p.y - y;
    return (dx * dx + dy * dy) > r2;
  };

  const pieces = [];
  let piece = [];
  const addPoint = (p) => {
    const last = piece[piece.length - 1];
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 0.001) {
      piece.push({ ...p });
    }
  };
  const flush = () => {
    if (piece.length) pieces.push(piece);
    piece = [];
  };

  if (points.length === 1) return outside(points[0]) ? [[{ ...points[0] }]] : [];

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const dx = b.x - a.x, dy = b.y - a.y;
    const fx = a.x - x, fy = a.y - y;
    const A = dx * dx + dy * dy;

    if (A === 0) {
      if (outside(a)) addPoint(a); else flush();
      continue;
    }

    const B = 2 * (fx * dx + fy * dy);
    const C = fx * fx + fy * fy - r2;
    const disc = B * B - 4 * A * C;
    let cuts = [0, 1];

    if (disc > 0) {
      const root = Math.sqrt(disc);
      const t1 = (-B - root) / (2 * A);
      const t2 = (-B + root) / (2 * A);
      if (t1 > 0 && t1 < 1) cuts.push(t1);
      if (t2 > 0 && t2 < 1) cuts.push(t2);
      cuts.sort((m, n) => m - n);
    }

    for (let j = 0; j < cuts.length - 1; j++) {
      const t0 = cuts[j], t1 = cuts[j + 1];
      const mid = (t0 + t1) / 2;
      const mx = a.x + dx * mid, my = a.y + dy * mid;
      const isOutside = ((mx - x) ** 2 + (my - y) ** 2) > r2;
      const p0 = { x: a.x + dx * t0, y: a.y + dy * t0 };
      const p1 = { x: a.x + dx * t1, y: a.y + dy * t1 };

      if (isOutside) {
        addPoint(p0);
        addPoint(p1);
      } else {
        flush();
      }
    }
  }

  if (outside(points[points.length - 1])) addPoint(points[points.length - 1]);
  flush();
  return pieces;
}

function eraseNormalAt(x, y, size) {
  const radius = Math.max(2, size / 2);
  const nextShapes = [];

  shapes.forEach(shape => {
    if (!['pen', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(shape.tool) || !shape.points) {
      nextShapes.push(shape);
      return;
    }

    const hitRadius = radius + ((shape.size || 1) / 2);
    const chunks = eraseStrokeDataAtCircle(shape.points, x, y, hitRadius);

    chunks.forEach(points => {
      if (points.length) nextShapes.push({ ...shape, points });
    });
  });

  shapes = nextShapes;
  selectedShapes = selectedShapes.filter(shape => shapes.includes(shape));
}

function eraseNormalAlongPath(from, to, size) {
  if (!from) {
    eraseNormalAt(to.x, to.y, size);
    return;
  }

  const radius = Math.max(2, size / 2);
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const step = Math.max(1, radius * 0.35);
  const count = Math.max(1, Math.ceil(distance / step));

  for (let i = 0; i <= count; i++) {
    const t = i / count;
    eraseNormalAt(
      from.x + (to.x - from.x) * t,
      from.y + (to.y - from.y) * t,
      size
    );
  }
}

canvas.addEventListener('pointerdown', (e) => {
  // --- MULTITOUCH TOGGLE FIX ---
  if (!isMultitouchEnabled && !e.isPrimary) {
    return;
  }
  
  e.preventDefault();
  closePopovers();
  
  try { canvas.setPointerCapture(e.pointerId); } catch(err) {}

  const coords = getCoordinates(e.clientX, e.clientY);
  const tool = e.pointerType === 'eraser' ? 'eraser' : currentTool;

  if (tool === 'selected-eraser') {
    selectedEraserLasso = { pointerId: e.pointerId, points: [coords] };
    redrawBoard();
    return;
  }

  if (tool === 'delete') {
    const hit = getShapeAtPosition(coords.x, coords.y);
    if (hit.length) {
      const doomed = new Set(hit);
      shapes = shapes.filter(shape => !doomed.has(shape));
      selectedShapes = [];
      saveState();
      redrawBoard();
    }
    return;
  }

  if (tool === 'select') {
    const handleInfo = getResizeHandleAtPosition(coords.x, coords.y);
    if (handleInfo) {
      isResizing = true;
      resizeShape = handleInfo;
      beginSelectionResize(handleInfo, coords.x, coords.y);
      dragStartX = coords.x;
      dragStartY = coords.y;
      selectionMenu.style.display = 'none';
      redrawBoard();
      return;
    }

    // Clicking anywhere inside an existing multi-selection preserves the whole
    // selection, so handwriting such as YES moves as one group.
    if (!pointInsideSelection(coords.x, coords.y)) {
      selectedShapes = getShapeAtPosition(coords.x, coords.y);
    }
    isDragging = true;
    dragStartX = coords.x;
    dragStartY = coords.y;
    if (selectedShapes.length === 0) {
      lassoBox = { pointerId: e.pointerId, points: [coords] };
    } else {
      lassoBox = null;
      selectionMenu.style.display = 'none';
    }
    redrawBoard();
    return; 
  }

  activePointers.set(e.pointerId, {
    tool: tool,
    color: toolColors[tool] || '#000000',
    size: toolSizes[tool] || 4,
    points: [coords],
    lastRenderedIndex: 1,
    lastInputTime: Number.isFinite(e.timeStamp) ? e.timeStamp : 0,
    lastRawEventTime: null,
    isInvalidated: false
  });

  processEraserClusters();

  const stroke = activePointers.get(e.pointerId);
  if (stroke && !stroke.isInvalidated && tool === 'eraser') {
    stroke.didErase = false;
    stroke.lastErasePoint = { ...coords };
    showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
    eraseNormalAt(coords.x, coords.y, stroke.size);
    stroke.didErase = true;
    redrawBoard();
  } else if (stroke && !stroke.isInvalidated && ['pen', 'highlighter', 'marker', 'glitter', 'textpen', 'chinese'].includes(tool)) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = tool === 'marker' ? 'hsl(0 95% 55%)' : (toolColors[tool] || '#000000');
      ctx.beginPath();
      const activeRadius = (toolSizes[tool] || 4) / 2;
      ctx.arc(coords.x, coords.y, activeRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
  }
});

// Hardware-level pointer samples are delivered ahead of the normal pointermove
// event on supported browsers. This is the primary path for zero-added-latency ink.
if ('onpointerrawupdate' in window) {
  canvas.addEventListener('pointerrawupdate', (e) => {
    if (handleLowLatencyInkMove(e, true)) e.preventDefault();
  }, { passive: false });
}

canvas.addEventListener('pointermove', (e) => {
  e.preventDefault();

  // Freehand ink is handled immediately by pointerrawupdate / coalesced samples.
  // Returning here avoids duplicate work on the later pointermove event.
  if (handleLowLatencyInkMove(e, false)) return;

  const coords = getCoordinates(e.clientX, e.clientY);

  if (currentTool === 'selected-eraser' && selectedEraserLasso?.pointerId === e.pointerId) {
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const evt of events) {
      const next = getCoordinates(evt.clientX, evt.clientY);
      const pts = selectedEraserLasso.points;
      const prev = pts[pts.length - 1];
      if (!prev || Math.hypot(next.x - prev.x, next.y - prev.y) >= 2.2) pts.push(next);
    }
    redrawBoard();
    return;
  }

  if (currentTool === 'select') {
    const dx = coords.x - dragStartX;
    const dy = coords.y - dragStartY;

    if (isResizing && selectionResizeState) {
      resizeSelectedGroup(coords.x, coords.y);
      redrawBoard();
      return;
    }

    if (isDragging) {
      if (selectedShapes.length > 0) {
        selectedShapes.forEach(selectedShape => {
          if (['rect', 'circle', 'image', 'video', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(selectedShape.tool)) {
            selectedShape.x += dx;
            selectedShape.y += dy;
          } else if (selectedShape.tool === 'line') {
            selectedShape.x1 += dx;
            selectedShape.y1 += dy;
            selectedShape.x2 += dx;
            selectedShape.y2 += dy;
          } else if (selectedShape.points) {
            selectedShape.points.forEach(p => { p.x += dx; p.y += dy; });
          }
        });
      } else if (lassoBox && lassoBox.pointerId === e.pointerId) {
        const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const evt of events) {
          const next = getCoordinates(evt.clientX, evt.clientY);
          const pts = lassoBox.points;
          const prev = pts[pts.length - 1];
          if (!prev || Math.hypot(next.x - prev.x, next.y - prev.y) >= 2.2) pts.push(next);
        }
      }
      dragStartX = coords.x;
      dragStartY = coords.y;
      redrawBoard();
      return;
    }
  }

  const stroke = activePointers.get(e.pointerId);
  if (!stroke || stroke.isInvalidated) return;

  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const evt of events) {
    const next = getCoordinates(evt.clientX, evt.clientY);
    stroke.points.push(next);

    if (stroke.tool === 'eraser') {
      eraseNormalAlongPath(stroke.lastErasePoint, next, stroke.size);
      stroke.lastErasePoint = { ...next };
    }
  }

  if (activePointers.size >= 2 || activeErasers.size > 0) processEraserClusters();

  if (stroke.tool === 'eraser') {
    stroke.didErase = true;
    showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
    redrawBoard();
    stroke.lastRenderedIndex = stroke.points.length;
  } else if (['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
    scheduleDraftRender();
  }
});

function handlePointerEnd(e) {
  e.preventDefault();
  
  try { canvas.releasePointerCapture(e.pointerId); } catch(err) {}

  if (currentTool === 'selected-eraser' && selectedEraserLasso?.pointerId === e.pointerId) {
    const boundary = selectedEraserLasso.points;
    selectedEraserLasso = null;
    if (boundary.length >= 3) {
      eraseInsideSelectedBoundary(boundary);
      saveState();
      syncCurrentPage();
    }
    redrawBoard();
    return;
  }

  if (currentTool === 'select') {
    if (isResizing) {
      isResizing = false;
      resizeShape = null;
      selectionResizeState = null;
      redrawBoard();
      saveState();
      return;
    }
    if (isDragging) {
      isDragging = false;
      if (lassoBox) {
        const polygon = lassoBox.points;
        if (polygon && polygon.length >= 3) {
          selectedShapes = shapes.filter(s => {
            const reps = shapeRepresentativePoints(s);
            return reps.some(pt => pointInPolygon(pt, polygon));
          });
        }
        lassoBox = null;
      }
      redrawBoard();
      saveState();
    }
    return;
  }

  if (!activePointers.has(e.pointerId)) return;

  const stroke = activePointers.get(e.pointerId);

 if (!stroke.isInvalidated) {
    if (stroke.tool === 'eraser') {
      hideNormalEraserCursor();
      redrawBoard();
    }
    
    // YEH FIX HAI: Agar sirf ek dot/tap hai, toh usi point ko duplicate kar do
    if (stroke.points.length === 1) {
      stroke.points.push({ x: stroke.points[0].x, y: stroke.points[0].y });
    }

    if (['pen', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(stroke.tool) && stroke.points.length >= 2) {
      const newShape = {
        tool: stroke.tool,
        points: [...stroke.points],
        color: stroke.color,
        size: stroke.size,
        isPalm: false 
      };
      shapes.push(newShape);
      redrawBoard();
      
     if (stroke.tool === 'textpen') {
       pendingOCRStrokes.push(newShape);
       clearTimeout(ocrTimeout);
       // Timeout increased to 2.5 seconds
       ocrTimeout = setTimeout(processTextPen, 2500);
    }
    }

    if (['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
      const pts = stroke.points;
      if (pts.length >= 2) {
        const start = pts[0];
        const curr = pts[pts.length - 1];
        
        if (stroke.tool === 'line') {
          shapes.push({ tool: 'line', x1: start.x, y1: start.y, x2: curr.x, y2: curr.y, color: stroke.color, size: stroke.size });
        } else if (stroke.tool === 'rect') {
          shapes.push({ tool: 'rect', x: Math.min(start.x, curr.x), y: Math.min(start.y, curr.y), w: Math.abs(curr.x - start.x), h: Math.abs(curr.y - start.y), color: stroke.color, size: stroke.size });
        } else if (stroke.tool === 'circle') {
          const cx = (start.x + curr.x) / 2;
          const cy = (start.y + curr.y) / 2;
          const radius = Math.max(Math.abs(curr.x - start.x), Math.abs(curr.y - start.y)) / 2;
          shapes.push({ tool: 'circle', x: cx, y: cy, radius: radius, color: stroke.color, size: stroke.size });
        } else {
          shapes.push({ 
            tool: stroke.tool, 
            x: Math.min(start.x, curr.x), 
            y: Math.min(start.y, curr.y), 
            w: Math.abs(curr.x - start.x), 
            h: Math.abs(curr.y - start.y), 
            color: stroke.color, 
            size: stroke.size 
          });
        }
      }
      redrawBoard(); 
    }
  }

  activePointers.delete(e.pointerId);
  if (stroke.tool === 'eraser') hideNormalEraserCursor();
  processEraserClusters();
  scheduleDraftRender(); 

  if (activePointers.size === 0) {
    saveState();
    syncCurrentPage();
  }
}

canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);

function createStickyNote(x = window.innerWidth / 2 - 90, y = window.innerHeight / 2 - 90) {
  const note = document.createElement('div');
  note.className = 'sticky-note';
  note.style.left = `${x}px`;
  note.style.top = `${y}px`;
  note.style.zIndex = '9999';

  const noteBg = toolColors.pen === '#000000' ? '#fef08a' : toolColors.pen;
  note.style.backgroundColor = noteBg;

  note.innerHTML = `
    <div class="sticky-header">
      <span class="sticky-title">NOTE</span>
      <button class="sticky-delete" title="Delete Note">✕</button>
    </div>
    <textarea class="sticky-textarea" placeholder="Type here..."></textarea>
  `;

  note.querySelector('.sticky-delete').addEventListener('click', (e) => {
    e.stopPropagation();
    note.remove();
  });

  let isDraggingNote = false;
  let offsetX = 0;
  let offsetY = 0;

  // --- STICKY NOTE PROPAGATION FIX ---
  note.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); // Prevents canvas from receiving the click
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
    
    isDraggingNote = true;
    offsetX = e.clientX - note.offsetLeft;
    offsetY = e.clientY - note.offsetTop;
    note.setPointerCapture(e.pointerId);
  });

  note.addEventListener('pointermove', (e) => {
    if (!isDraggingNote) return;
    note.style.left = `${e.clientX - offsetX}px`;
    note.style.top = `${e.clientY - offsetY}px`;
  });

  note.addEventListener('pointerup', (e) => {
    isDraggingNote = false;
    try { note.releasePointerCapture(e.pointerId); } catch(err) {}
  });

  document.body.appendChild(note);
}

