// ============================================================================
// OPENX SMARTBOARD — SELECTION-ENGINE
// Source fragment. app.js executes all fragments together in original order.
// ============================================================================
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
      [[minX,minY],[maxX,minY],[minX,maxY],[maxX,maxY]].forEach(([hx,hy]) => {
        ctx.fillRect(hx-handleSize/2, hy-handleSize/2, handleSize, handleSize);
        ctx.strokeRect(hx-handleSize/2, hy-handleSize/2, handleSize, handleSize);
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

  if (lassoBox) {
    ctx.save();
    ctx.strokeStyle = '#5d35ff';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(lassoBox.x, lassoBox.y, lassoBox.w, lassoBox.h);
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
  requestAnimationFrame(renderDraftLayer);
}
requestAnimationFrame(renderDraftLayer);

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
