// --- DYNAMIC CALLIGRAPHIC CHINESE PEN RENDERER ---
function drawCalligraphicStroke(targetCtx, points, baseSize, color) {
  if (!points || points.length === 0) return;
  targetCtx.save();
  targetCtx.strokeStyle = color;
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';

  if (points.length === 1) {
    targetCtx.beginPath();
    targetCtx.arc(points[0].x, points[0].y, baseSize / 2, 0, Math.PI * 2);
    targetCtx.fillStyle = color;
    targetCtx.fill();
    targetCtx.restore();
    return;
  }

  let lastWidth = baseSize;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];

    // Teri math: Calculate distance
    const distance = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
    
    // Saved points mein time nahi hota, isliye standard 16ms (60fps) assume kiya hai taaki speed sahi nikle
    const time = 16; 
    const speed = distance / time;

    // Tera exact logic aur formula (baseSize ke according scale kiya hua taaki size slider chale)
    let targetWidth = 30 / (speed + 1.5) + 2;
    let currentWidth = lastWidth * 0.6 + targetWidth * 0.4;

    if (currentWidth > 40) currentWidth = 40;
    if (currentWidth < 2) currentWidth = 2;

    // Size slider ke hisab se width adjust ki hai
    let finalWidth = currentWidth * (baseSize / 10);

    targetCtx.lineWidth = finalWidth;
    targetCtx.beginPath();
    targetCtx.moveTo(p1.x, p1.y);
    targetCtx.lineTo(p2.x, p2.y);
    targetCtx.stroke();

    lastWidth = currentWidth;
  }
  targetCtx.restore();
}

function drawRainbowStroke(targetCtx, pts, size) {
  if (!pts || !pts.length) return;
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-over';
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';
  targetCtx.lineWidth = size;

  if (pts.length === 1) {
    targetCtx.fillStyle = '#ff3b30';
    targetCtx.beginPath();
    targetCtx.arc(pts[0].x, pts[0].y, size / 2, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
    return;
  }

  // A single anti-aliased, smoothed path prevents the segmented/brush-like look.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
  }
  const dx = maxX - minX, dy = maxY - minY;
  const grad = targetCtx.createLinearGradient(minX, minY, maxX || minX + 1, (Math.abs(dx) + Math.abs(dy) < 1) ? minY + 1 : maxY);
  const stops = [
    [0.00, '#ff3b30'], [0.16, '#ff9500'], [0.32, '#ffcc00'],
    [0.48, '#34c759'], [0.64, '#00c7be'], [0.80, '#007aff'], [1.00, '#af52de']
  ];
  stops.forEach(([stop, color]) => grad.addColorStop(stop, color));
  targetCtx.strokeStyle = grad;

  targetCtx.beginPath();
  targetCtx.moveTo(pts[0].x, pts[0].y);
  if (pts.length === 2) {
    targetCtx.lineTo(pts[1].x, pts[1].y);
  } else {
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], n = pts[i + 1];
      targetCtx.quadraticCurveTo(p.x, p.y, (p.x + n.x) / 2, (p.y + n.y) / 2);
    }
    const last = pts[pts.length - 1];
    targetCtx.lineTo(last.x, last.y);
  }
  targetCtx.stroke();
  targetCtx.restore();
}
function renderShapesToCanvas(targetCtx, pageShapes, scaleMultiplier, width, height) {
  targetCtx.save();
  drawBackground(targetCtx, width, height);
  targetCtx.scale(scaleMultiplier, scaleMultiplier);
  
  pageShapes.forEach(stroke => {
    if (['image', 'text', 'line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
      targetCtx.save();
      if (stroke.tool === 'image' && stroke.imgObj) {
        targetCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
      } else if (stroke.tool === 'text') {
        targetCtx.font = `${Math.max(14, stroke.size * 5)}px sans-serif`;
        targetCtx.fillStyle = stroke.color || '#172033';
        targetCtx.fillText(stroke.text, stroke.x, stroke.y + stroke.size * 4);
      } else {
        targetCtx.globalCompositeOperation = 'source-over';
        targetCtx.lineCap = 'round';
        targetCtx.lineJoin = 'round';
        targetCtx.strokeStyle = stroke.color;
        targetCtx.lineWidth = stroke.size;
        drawShapePath(targetCtx, stroke);
      }
      targetCtx.restore();
    }
  });
  targetCtx.restore();

  const inkCanvas = document.createElement('canvas');
  inkCanvas.width = width;
  inkCanvas.height = height;
  const inkCtx = inkCanvas.getContext('2d');
  inkCtx.scale(scaleMultiplier, scaleMultiplier);

  pageShapes.forEach(stroke => {
    if (['pen', 'marker', 'highlighter', 'eraser', 'glitter', 'textpen', 'chinese'].includes(stroke.tool)) {
      inkCtx.save();
      if (stroke.tool === 'chinese') {
        drawCalligraphicStroke(inkCtx, stroke.points, stroke.size, stroke.color);
      } else {
        if (stroke.tool === 'highlighter') {
          inkCtx.globalAlpha = 0.35;
          inkCtx.globalCompositeOperation = 'source-over'; 
          inkCtx.lineWidth = stroke.size;
        } else {
          inkCtx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
          const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
          inkCtx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;
        }
        inkCtx.lineCap = 'round';
        inkCtx.lineJoin = 'round';
        inkCtx.strokeStyle = stroke.color;
        
        inkCtx.beginPath();
        const pts = stroke.points;
        if (pts && pts.length > 0) {
          inkCtx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const mid = { x: (pts[i].x + pts[i+1].x) / 2, y: (pts[i].y + pts[i+1].y) / 2 };
            inkCtx.quadraticCurveTo(pts[i].x, pts[i].y, mid.x, mid.y);
          }
          inkCtx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        }
        if (stroke.tool === 'glitter') {
            ctx.lineWidth = stroke.size; ctx.stroke();
            ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
            ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
            drawRainbowStroke(inkCtx, stroke.points, stroke.size);
        } else {
            ctx.stroke();
        }
      }
      inkCtx.restore();
    }
  });

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(inkCanvas, 0, 0);
  targetCtx.restore();
}

function generatePageImage(pageShapes, scaleForThumb = 0.15, quality = 0.75) {
  const cssW = window.innerWidth;
  const cssH = window.innerHeight;
  const physicalW = cssW * scaleForThumb;
  const physicalH = cssH * scaleForThumb;
  
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = physicalW;
  tempCanvas.height = physicalH;
  const tCtx = tempCanvas.getContext('2d');
  
  renderShapesToCanvas(tCtx, pageShapes, scaleForThumb, physicalW, physicalH);
  return tempCanvas.toDataURL('image/jpeg', quality);
}

let pendingExportCallback = null;

function openPagePicker(callback) {
  syncCurrentPage();
  pendingExportCallback = callback;
  
  const modal = document.getElementById('page-picker-modal');
  const grid = document.getElementById('pageGrid');
  grid.innerHTML = '';
  
  pagesData.forEach((page, index) => {
    const thumbUrl = generatePageImage(page.shapes, 0.15, 0.5); 
    
    const card = document.createElement('div');
    card.className = 'page-card selected'; 
    card.dataset.index = index;
    card.style.cssText = 'border:3px solid #5d35ff; border-radius:12px; background:white; cursor:pointer; overflow:hidden; position:relative; box-shadow:0 4px 12px rgba(0,0,0,0.08); transition:transform 0.1s;';
    
    card.innerHTML = `
      <div style="padding:10px 14px; background:#f0f4f8; border-bottom:1px solid #e0e4e8; font-size:14px; font-weight:700; color:#334155; display:flex; justify-content:space-between; align-items:center;">
        <span>Page ${index + 1}</span>
        <div class="check-icon" style="height:20px; width:20px; background:#5d35ff; color:white; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px;">✓</div>
      </div>
      <div style="height:140px; width:100%; display:flex; justify-content:center; align-items:center; background:#e2e8f0; position:relative;">
        <img src="${thumbUrl}" style="max-width:100%; max-height:100%; object-fit:contain; pointer-events:none;" />
      </div>
    `;
    
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
      if (card.classList.contains('selected')) {
        card.style.borderColor = '#5d35ff';
        card.querySelector('.check-icon').style.background = '#5d35ff';
        card.querySelector('.check-icon').style.color = 'white';
      } else {
        card.style.borderColor = 'transparent';
        card.querySelector('.check-icon').style.background = '#cbd5e1';
        card.querySelector('.check-icon').style.color = 'transparent';
      }
    });
    grid.appendChild(card);
  });
  
  document.getElementById('selectAllBtn').onclick = () => {
    const cards = grid.querySelectorAll('.page-card');
    const allSelected = Array.from(cards).every(c => c.classList.contains('selected'));
    
    cards.forEach(card => {
       if (allSelected) {
         card.classList.remove('selected');
         card.style.borderColor = 'transparent';
         card.querySelector('.check-icon').style.background = '#cbd5e1';
         card.querySelector('.check-icon').style.color = 'transparent';
       } else {
         card.classList.add('selected');
         card.style.borderColor = '#5d35ff';
         card.querySelector('.check-icon').style.background = '#5d35ff';
         card.querySelector('.check-icon').style.color = 'white';
       }
    });
  };

  modal.style.display = 'flex';
}

function closePagePicker() {
  document.getElementById('page-picker-modal').style.display = 'none';
  pendingExportCallback = null;
}

function downloadFile(filename, content) {
  const blob = new Blob([content], { type: 'application/octet-stream' });
  const link = document.createElement('a');
  link.download = filename;
  link.href = URL.createObjectURL(blob);
  link.click();
}

document.getElementById('btnSaveCurrent')?.addEventListener('click', () => {
  let fileName = prompt("Enter a file name for this page:", `smartboard-page-${currentPageIndex + 1}`);
  if (!fileName) return; 
  if (!fileName.endsWith('.oxsb')) fileName += '.oxsb';

  syncCurrentPage();
  const singlePageData = {
    version: "1.1",
    pages: [{
      shapes: pagesData[currentPageIndex].shapes.map(s => {
        if (s.tool === 'image') return { ...s, imgObj: null };
    if (s.tool === 'video') return { ...s, videoObj: null };
        return s;
      })
    }]
  };
  downloadFile(fileName, JSON.stringify(singlePageData));
});

document.getElementById('btnSaveAll')?.addEventListener('click', () => {
  openPagePicker((exportIndices) => {
    let fileName = prompt("Enter a file name for this project:", "smartboard-document");
    if (!fileName) return; 
    if (!fileName.endsWith('.oxsb')) fileName += '.oxsb';

    const exportPages = exportIndices.map(idx => ({
      shapes: pagesData[idx].shapes.map(s => {
        if (s.tool === 'image') return { ...s, imgObj: null };
    if (s.tool === 'video') return { ...s, videoObj: null };
        return s;
      })
    }));

    downloadFile(fileName, JSON.stringify({ version: "1.1", pages: exportPages }));
  });
});

const btnOpenDoc = document.getElementById('btnOpenDoc');
const projectInput = document.getElementById('projectInput');
if (btnOpenDoc && projectInput) {
  btnOpenDoc.addEventListener('click', () => projectInput.click());
  projectInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.pages && Array.isArray(data.pages)) {
          pagesData = data.pages.map(p => ({
            // OpenX JavaScript mein projectInput.addEventListener ke andar ye change karein:
shapes: p.shapes.map(s => {
  if (s.tool === 'image' && s.imgSrc) {
    const img = new Image();
    // YEH LINE MISSING THI: Image load hone ke baad board ko wapas draw karna zaroori hai
    img.onload = () => redrawBoard(); 
    img.src = s.imgSrc;
    return { ...s, imgObj: img };
  }
  return s;
}),
            undoStack: [], redoStack: []
          }));
          loadPage(0);
        }
      } catch (err) { alert("Invalid board document file."); }
    };
    reader.readAsText(file);
  });
}

document.getElementById('btnExportPDF')?.addEventListener('click', async () => {
  openPagePicker((exportIndices) => {
    let fileName = prompt("Enter a file name for your PDF:", "smartboard-document");
    if (!fileName) return;
    if (!fileName.endsWith('.pdf')) fileName += '.pdf';

    if (!window.jspdf) {
      alert("PDF library is missing. Check your internet connection.");
      return;
    }
    
    const loader = document.getElementById('export-loader');
    if(loader) loader.style.display = 'flex';

    setTimeout(() => {
      try {
        const { jsPDF } = window.jspdf;
        
        const MAX_EXPORT_WIDTH = 2560; 
        const cssW = window.innerWidth;
        const cssH = window.innerHeight;
        const dpr = window.devicePixelRatio || 1;
        
        let exportScale = dpr;
        if ((cssW * dpr) > MAX_EXPORT_WIDTH) {
          exportScale = MAX_EXPORT_WIDTH / cssW;
        }
        const exportWidth = cssW * exportScale;
        const exportHeight = cssH * exportScale;

        const pdf = new jsPDF('landscape', 'px', [exportWidth, exportHeight]);
        
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = exportWidth;
        tempCanvas.height = exportHeight;
        const tCtx = tempCanvas.getContext('2d');

        exportIndices.forEach((pageIdx, step) => {
          renderShapesToCanvas(tCtx, pagesData[pageIdx].shapes, exportScale, exportWidth, exportHeight);
          const imgData = tempCanvas.toDataURL('image/jpeg', 0.7);
          if (step > 0) pdf.addPage([exportWidth, exportHeight], 'landscape');
          pdf.addImage(imgData, 'JPEG', 0, 0, exportWidth, exportHeight);
        });

        pdf.save(fileName);

      } catch (error) {
        console.error("PDF Export failed:", error);
        alert("An error occurred. The board might be too large for the device memory.");
      } finally {
        if(loader) loader.style.display = 'none';
      }
    }, 50);
  });
});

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

      needsDraftRender = true;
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
  const handles = {
    nw: { x:b.minX, y:b.minY }, ne:{ x:b.maxX, y:b.minY },
    sw: { x:b.minX, y:b.maxY }, se:{ x:b.maxX, y:b.maxY }
  };
  for (const [corner, pt] of Object.entries(handles)) {
    if (Math.hypot(x-pt.x, y-pt.y) <= 18) return { corner, bounds:b };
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
  const opposite = {
    nw:{x:b.maxX,y:b.maxY}, ne:{x:b.minX,y:b.maxY},
    sw:{x:b.maxX,y:b.minY}, se:{x:b.minX,y:b.minY}
  }[handleInfo.corner];
  selectionResizeState = {
    corner:handleInfo.corner, bounds:{...b}, anchor:opposite,
    startPointer:{x:pointerX,y:pointerY}, items:selectedShapes.map(cloneSelectionGeometry)
  };
}

function resizeSelectedGroup(pointerX, pointerY) {
  const state = selectionResizeState;
  if (!state) return;
  const { bounds:b, anchor, corner } = state;
  const startCorner = {
    nw:{x:b.minX,y:b.minY}, ne:{x:b.maxX,y:b.minY},
    sw:{x:b.minX,y:b.maxY}, se:{x:b.maxX,y:b.maxY}
  }[corner];
  const baseDx = startCorner.x-anchor.x, baseDy = startCorner.y-anchor.y;
  const currDx = pointerX-anchor.x, currDy = pointerY-anchor.y;
  const sx = Math.abs(baseDx) > .001 ? currDx/baseDx : 1;
  const sy = Math.abs(baseDy) > .001 ? currDy/baseDy : 1;
  let scale = Math.abs(sx) < Math.abs(sy) ? Math.abs(sx) : Math.abs(sy);
  scale = Math.max(0.08, Math.min(20, scale));
  state.items.forEach(orig => {
    const s = orig.shape;
    const tx = v => anchor.x + (v-anchor.x) * scale;
    const ty = v => anchor.y + (v-anchor.y) * scale;
    if (s.tool === 'line') {
      s.x1=tx(orig.x1); s.y1=ty(orig.y1); s.x2=tx(orig.x2); s.y2=ty(orig.y2);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else if (s.tool === 'circle') {
      s.x=tx(orig.x); s.y=ty(orig.y); s.radius=Math.max(1, Math.abs(orig.radius||1)*scale);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else if (orig.points) {
      s.points = orig.points.map(pt => ({...pt, x:tx(pt.x), y:ty(pt.y)}));
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else {
      if (orig.x != null) s.x=tx(orig.x);
      if (orig.y != null) s.y=ty(orig.y);
      if (orig.w != null) s.w=Math.max(1, Math.abs(orig.w)*scale);
      if (orig.h != null) s.h=Math.max(1, Math.abs(orig.h)*scale);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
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

