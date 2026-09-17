
    if (tapCounts[toolName] === 1) {
        closePopovers();
        document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
        targetBtn.classList.add('active');
        currentTool = toolName;
        currentColor = toolColors[currentTool] || '#000000';
        currentSize = toolSizes[currentTool] || 4;
        if (mainColorPicker) mainColorPicker.value = currentColor;
        updateSizePreview();
    } else if (tapCounts[toolName] === 2) {
        closePopovers();
        if (sizePicker && sizePopover) {
            sizePicker.max = toolMaxSizes[currentTool] || 50;
            sizePicker.value = toolSizes[currentTool];
            if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[currentTool]}px`;
            updateSizePreview();
            positionPopover(sizePopover, targetBtn);
        }
    } else if (tapCounts[toolName] >= 3) {
        closePopovers();
        if (toolName !== 'eraser' && toolName !== 'select' && colorPopover) {
            positionPopover(colorPopover, targetBtn);
        }
        tapCounts[toolName] = 0;
    }
    tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
  });
});

document.getElementById('selBtnDelete').addEventListener('click', () => {
  deleteSelectedShapes();
});

const btnMainExport = document.getElementById('btnMainExport');
const exportDropdownMenu = document.getElementById('exportDropdownMenu');

if (btnMainExport && exportDropdownMenu) {
  btnMainExport.addEventListener('click', (e) => {
    e.stopPropagation();
    exportDropdownMenu.classList.toggle('hidden');
    document.getElementById('moreDropdownMenu')?.classList.add('hidden');
    closePopovers();
  });
}

const imageInput = document.getElementById('imageInput');
if (imageInput) {
  imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 300;
        const scale = maxWidth / img.width;
        shapes.push({
          tool: 'image',
          imgObj: img,
          imgSrc: event.target.result,
          x: window.innerWidth / 2 - maxWidth / 2,
          y: window.innerHeight / 2 - (img.height * scale) / 2,
          w: maxWidth,
          h: img.height * scale
        });
        saveState();
        redrawBoard();
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    document.getElementById('moreDropdownMenu')?.classList.add('hidden');
  });
}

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
            // app.js mein projectInput.addEventListener ke andar ye change karein:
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
    
