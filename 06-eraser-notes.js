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
      lassoBox = { x: coords.x, y: coords.y, w: 0, h: 0 };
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
  } else if (stroke && !stroke.isInvalidated && ['pen', 'marker', 'glitter', 'textpen', 'chinese'].includes(tool)) {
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

canvas.addEventListener('pointermove', (e) => {
  e.preventDefault();
  const coords = getCoordinates(e.clientX, e.clientY);

  if (currentTool === 'selected-eraser' && selectedEraserLasso?.pointerId === e.pointerId) {
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const evt of events) {
      const next = getCoordinates(evt.clientX, evt.clientY);
      const pts = selectedEraserLasso.points;
      const prev = pts[pts.length - 1];
      // Ignore tiny pointer jitter. This makes the dotted lasso smooth even
      // with a finger or a high-frequency stylus.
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
      } else if (lassoBox) {
        lassoBox.w = coords.x - lassoBox.x;
        lassoBox.h = coords.y - lassoBox.y;
      }
      dragStartX = coords.x;
      dragStartY = coords.y;
      redrawBoard();
      return;
    }
  }

  if (!activePointers.has(e.pointerId)) return;

  const stroke = activePointers.get(e.pointerId);
  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  
  for (let i = 0; i < events.length; i++) {
    stroke.points.push(getCoordinates(events[i].clientX, events[i].clientY));
  }

  if (activePointers.size >= 2 || activeErasers.size > 0) {
    processEraserClusters();
  }

  if (!stroke.isInvalidated) {
    if (stroke.tool === 'eraser') {
      const newest = stroke.points[stroke.points.length - 1];
      eraseNormalAlongPath(stroke.lastErasePoint, newest, stroke.size);
      stroke.lastErasePoint = { ...newest };
      stroke.didErase = true;
      showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
      redrawBoard();
      stroke.lastRenderedIndex = stroke.points.length;
    } else if (stroke.tool === 'chinese') {
      if (stroke.points.length >= 2) {
        ctx.save();
        drawCalligraphicStroke(ctx, stroke.points, stroke.size, stroke.color);
        ctx.restore();
      }
    } else if (['pen', 'marker', 'glitter', 'textpen'].includes(stroke.tool)) {
      if (stroke.points.length >= 3) {
        ctx.save();
        ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke.color;
        const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
        ctx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;

        ctx.beginPath();
        let idx = stroke.lastRenderedIndex;
        
        if (idx === 1) {
          ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
          const midX = (stroke.points[1].x + stroke.points[2].x) / 2;
          const midY = (stroke.points[1].y + stroke.points[2].y) / 2;
          ctx.quadraticCurveTo(stroke.points[1].x, stroke.points[1].y, midX, midY);
          stroke.lastRenderedIndex = 2;
        }
        
        while (stroke.lastRenderedIndex < stroke.points.length - 1) {
          idx = stroke.lastRenderedIndex;
          const p0 = stroke.points[idx];
          const p1 = stroke.points[idx+1];
          
          const prevMidX = (stroke.points[idx-1].x + p0.x) / 2;
          const prevMidY = (stroke.points[idx-1].y + p0.y) / 2;
          const nextMidX = (p0.x + p1.x) / 2;
          const nextMidY = (p0.y + p1.y) / 2;
          
          ctx.moveTo(prevMidX, prevMidY);
          ctx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
          
          stroke.lastRenderedIndex++;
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
        ctx.restore();
      }
    }
    if (stroke.tool === 'highlighter' || ['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
      needsDraftRender = true;
    }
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
        const lx1 = Math.min(lassoBox.x, lassoBox.x + lassoBox.w);
        const lx2 = Math.max(lassoBox.x, lassoBox.x + lassoBox.w);
        const ly1 = Math.min(lassoBox.y, lassoBox.y + lassoBox.h);
        const ly2 = Math.max(lassoBox.y, lassoBox.y + lassoBox.h);

        selectedShapes = shapes.filter(s => {
          let sx1, sy1, sx2, sy2;
          
          if (s.tool === 'line') {
            sx1 = Math.min(s.x1, s.x2); sx2 = Math.max(s.x1, s.x2);
            sy1 = Math.min(s.y1, s.y2); sy2 = Math.max(s.y1, s.y2);
          } else if (s.tool === 'circle') {
            sx1 = s.x - s.radius; sx2 = s.x + s.radius;
            sy1 = s.y - s.radius; sy2 = s.y + s.radius;
          } else if (['rect', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(s.tool)) {
            sx1 = s.x; sx2 = s.x + (s.w || 0);
            sy1 = s.y; sy2 = s.y + (s.h || 0);
          } else if (s.points && s.points.length > 0) {
            sx1 = Infinity; sy1 = Infinity; sx2 = -Infinity; sy2 = -Infinity;
            s.points.forEach(p => {
              sx1 = Math.min(sx1, p.x); sy1 = Math.min(sy1, p.y);
              sx2 = Math.max(sx2, p.x); sy2 = Math.max(sy2, p.y);
            });
          } else {
            return false;
          }
          
          return !(sx2 < lx1 || sx1 > lx2 || sy2 < ly1 || sy1 > ly2);
        });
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
  needsDraftRender = true; 

  if (activePointers.size === 0) {
    saveState();
    syncCurrentPage();
  }
}

canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);
canvas.addEventListener('pointerout', handlePointerEnd);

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

// ============================================================================
