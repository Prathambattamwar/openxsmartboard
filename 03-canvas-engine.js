        <div style="display:flex; gap:12px; align-items:center;">
          <button id="selectAllBtn" style="padding:8px 16px; background:#f0f4f8; border:1px solid #e0e4e8; border-radius:8px; cursor:pointer; font-weight:600; color:#5d35ff; font-family:inherit;">Select All / None</button>
          <button id="closeModalBtn" style="background:none; border:none; font-size:32px; cursor:pointer; color:#94a3b8; line-height:1; padding:0; height:32px; width:32px; display:flex; align-items:center; justify-content:center;">&times;</button>
        </div>
      </div>
      <div id="pageGrid" style="padding:24px; display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:20px; overflow-y:auto; flex:1; background:#f8f9fa;">
      </div>
      <div style="padding:20px 24px; border-top:1px solid #e0e4e8; display:flex; justify-content:flex-end; gap:12px; background:#ffffff;">
        <button id="cancelExportBtn" style="padding:12px 24px; border:1px solid #cbd5e1; background:white; border-radius:10px; cursor:pointer; font-weight:600; color:#64748b; font-family:inherit; font-size:15px;">Cancel</button>
        <button id="confirmExportBtn" style="padding:12px 32px; border:none; background:#5d35ff; border-radius:10px; cursor:pointer; font-weight:600; color:white; font-family:inherit; font-size:15px; box-shadow:0 4px 12px rgba(93, 53, 255, 0.3);">Export Selected</button>
      </div>
    </div>
  `;
  document.body.appendChild(modalOverlay);

  document.getElementById('closeModalBtn').onclick = closePagePicker;
  document.getElementById('cancelExportBtn').onclick = closePagePicker;
  
  document.getElementById('confirmExportBtn').onclick = () => {
    const cards = document.querySelectorAll('.page-card.selected');
    const selectedIndices = Array.from(cards).map(c => parseInt(c.dataset.index));
    if (selectedIndices.length === 0) {
      alert("Please select at least one page to export.");
      return;
    }
    const callback = pendingExportCallback;
    closePagePicker();
    if(callback) callback(selectedIndices);
  };

  const exportMenu = document.getElementById('exportDropdownMenu');
  const btnMore = document.getElementById('btnMore');
  const moreMenu = document.getElementById('moreDropdownMenu');

  if (btnMore && moreMenu) {
    btnMore.addEventListener('click', (e) => {
      e.stopPropagation();
      moreMenu.classList.toggle('hidden');
      if (exportMenu) exportMenu.classList.add('hidden');
      closePopovers();
    });
  }

  const btnStylusGroup = document.getElementById('btnStylusGroup');
  const stylusPopover = document.getElementById('stylus-popover');
  const btnShapesGroup = document.getElementById('btnShapesGroup');
  const shapesPopover = document.getElementById('shapes-popover');

  btnStylusGroup?.addEventListener('click', (e) => { e.stopPropagation(); closePopovers(); stylusPopover.classList.toggle('hidden'); shapesPopover?.classList.add('hidden'); });
  btnShapesGroup?.addEventListener('click', (e) => { e.stopPropagation(); closePopovers(); shapesPopover.classList.toggle('hidden'); stylusPopover?.classList.add('hidden'); });

  window.addEventListener('click', (e) => {
    if (!e.target.closest('.export-menu-container')) exportMenu?.classList.add('hidden');
    if (!e.target.closest('.more-menu-container')) moreMenu?.classList.add('hidden');
    if (!e.target.closest('.geometry-tools-container')) document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
    
    if (!e.target.closest('#btnStylusGroup') && !e.target.closest('#stylus-popover')) stylusPopover?.classList.add('hidden');
    if (!e.target.closest('#btnShapesGroup') && !e.target.closest('#shapes-popover')) shapesPopover?.classList.add('hidden');

    if (!e.target.closest('.tool') && !e.target.closest('.popover') && !e.target.closest('#simulationsModal') && !e.target.closest('#profileModal')) {
       closePopovers();
    }
  });

  const setBg = (color) => { 
    currentBgColor = color; 
    localStorage.setItem('smartboard_bgColor', color); 
    updateTheme(color);
    redrawBoard(); 
  };
  document.getElementById('bg-white')?.addEventListener('click', () => setBg('#ffffff'));
  document.getElementById('bg-black')?.addEventListener('click', () => setBg('#1e1e1e'));
  document.getElementById('bg-green')?.addEventListener('click', () => setBg('#1a4a28'));
  document.getElementById('bg-custom')?.addEventListener('input', (e) => setBg(e.target.value));

  const setPat = (pat) => { 
    currentBgPattern = pat; 
    localStorage.setItem('smartboard_bgPattern', pat); 
    redrawBoard(); 
  };
  document.getElementById('pat-plain')?.addEventListener('click', () => setPat('plain'));
  document.getElementById('pat-grid')?.addEventListener('click', () => setPat('grid'));
  document.getElementById('pat-lines')?.addEventListener('click', () => setPat('lines'));
});

function handleScreenAutoAdjust() {
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  
  [bgCanvas, canvas, draftCanvas].forEach(c => {
    c.width = w * dpr;
    c.height = h * dpr;
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
  });
  
  bgCtx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  draftCtx.setTransform(1, 0, 0, 1, 0, 0);
  
  bgCtx.scale(dpr, dpr);
  ctx.scale(dpr, dpr);
  draftCtx.scale(dpr, dpr);
  
  redrawBoard();
}

function initCanvas() {
  handleScreenAutoAdjust();
  undoStack = [];
  redoStack = [];
  saveState();
}

window.addEventListener('resize', handleScreenAutoAdjust);
window.addEventListener('orientationchange', handleScreenAutoAdjust);
initCanvas();

function getCoordinates(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

function syncCurrentPage() {
  pagesData[currentPageIndex].shapes = JSON.parse(JSON.stringify(shapes));
  pagesData[currentPageIndex].undoStack = [...undoStack];
  pagesData[currentPageIndex].redoStack = [...redoStack];
}

function loadPage(index, options = {}) {
  // Normal navigation saves the page we are leaving. Import replacement must
  // skip that save because the imported page has already been inserted into
  // pagesData and would otherwise be overwritten by the old canvas contents.
  if (options.saveCurrent !== false && pagesData[currentPageIndex]) {
    syncCurrentPage();
  }

  currentPageIndex = Math.max(0, Math.min(index, pagesData.length - 1));
  const page = pagesData[currentPageIndex] || { shapes: [], undoStack: [], redoStack: [] };
  shapes = JSON.parse(JSON.stringify(page.shapes || []));

  shapes.forEach(s => {
    if (s.tool === 'image' && s.imgSrc) {
      const img = new Image();
      img.onload = () => redrawBoard();
      img.onerror = () => console.warn('Unable to restore imported image.');
      img.src = s.imgSrc;
      s.imgObj = img;
    }
    if (s.tool === 'video' && s.videoSrc) {
      const v = document.createElement('video');
      v.src = s.videoSrc;
      v.controls = true;
      v.playsInline = true;
      v.preload = 'metadata';
      s.videoObj = v;
      v.addEventListener('loadedmetadata', () => {
        if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();
      }, { once: true });
    }
  });

  undoStack = [...(page.undoStack || [])];
  redoStack = [...(page.redoStack || [])];
  redrawBoard();
  updatePaginationUI();
  if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();
}

function updatePaginationUI() {
  const pageDisplay = document.getElementById('pageDisplay');
  if (pageDisplay) pageDisplay.textContent = `${currentPageIndex + 1}/${pagesData.length}`;
  
  const prevBtn = document.getElementById('btnPrevPage');
  const nextBtn = document.getElementById('btnNextPage');
  
  if (prevBtn) {
    if (currentPageIndex === 0) prevBtn.classList.add('disabled');
    else prevBtn.classList.remove('disabled');
  }
  if (nextBtn) {
    if (currentPageIndex === pagesData.length - 1) nextBtn.classList.add('disabled');
    else nextBtn.classList.remove('disabled');
  }
}

document.getElementById('btnAddPage')?.addEventListener('click', () => {
  syncCurrentPage();
  pagesData.push({ shapes: [], undoStack: [], redoStack: [] });
  currentPageIndex = pagesData.length - 1;
  
  shapes = [];
  undoStack = [];
  redoStack = [];
  saveState();
  redrawBoard();
  updatePaginationUI();
});

document.getElementById('btnPrevPage')?.addEventListener('click', () => {
  if (currentPageIndex > 0) loadPage(currentPageIndex - 1);
});

document.getElementById('btnNextPage')?.addEventListener('click', () => {
  if (currentPageIndex < pagesData.length - 1) loadPage(currentPageIndex + 1);
});

const sizePopover = document.getElementById('size-popover');
const colorPopover = document.getElementById('color-popover');
const sizePicker = document.getElementById('sizePicker');
const sizeValueDisplay = document.getElementById('sizeValue');
const sizePreviewCircle = document.getElementById('sizePreviewCircle');

let tapCounts = {};
let tapTimers = {};

function closePopovers() {
  if(sizePopover) sizePopover.classList.add('hidden');
  if(colorPopover) colorPopover.classList.add('hidden');
  document.getElementById('stylus-popover')?.classList.add('hidden');
  document.getElementById('shapes-popover')?.classList.add('hidden');
  document.getElementById('eraser-popover')?.classList.add('hidden');
}

function positionPopover(popover, targetBtn) {
  popover.style.visibility = 'hidden'; 
  popover.classList.remove('hidden');
  
  requestAnimationFrame(() => {
    const rect = targetBtn.getBoundingClientRect();
    popover.style.left = `${rect.left + (rect.width / 2)}px`;
    popover.style.top = `${rect.top - popover.offsetHeight - 15}px`; 
    popover.style.transform = 'translateX(-50%)';
    popover.style.visibility = 'visible';
  });
}

function updateSizePreview() {
  if (sizePreviewCircle) {
    sizePreviewCircle.style.width = `${toolSizes[currentTool]}px`;
    sizePreviewCircle.style.height = `${toolSizes[currentTool]}px`;
    sizePreviewCircle.style.backgroundColor = toolColors[currentTool];
  }
}

const sizePreviewContainer = document.querySelector('.size-preview');
if (sizePreviewContainer) {
  sizePreviewContainer.addEventListener('click', () => {
    if (currentTool === 'eraser' || currentTool === 'select') return;
    if (sizePopover) sizePopover.classList.add('hidden');
    if (colorPopover) {
      const activeBtn = document.querySelector('.tool.active');
      if (activeBtn) positionPopover(colorPopover, activeBtn);
    }
  });
}

sizePicker?.addEventListener('input', (e) => {
  let val = parseInt(e.target.value);
  let threshold = 1;
  let steps = [1];

  if (['pen', 'line', 'rect', 'circle', 'text'].includes(currentTool)) {
      for(let i=3; i<=30; i+=3) steps.push(i);
      threshold = 1;
  } else if (['marker', 'highlighter'].includes(currentTool)) {
      for(let i=6; i<=60; i+=6) steps.push(i);
      threshold = 2;
  } else {
      for(let i=5; i<=100; i+=5) steps.push(i);
      threshold = 2;
  }

  for (let step of steps) {
      if (Math.abs(val - step) <= threshold) {
          val = step;
          e.target.value = val; 
          break;
      }
  }

  setToolSize(currentTool, val);
  if (sizeValueDisplay) sizeValueDisplay.textContent = `${val}px`;
  updateSizePreview();
});

const mainColorPicker = document.getElementById('colorPicker');
if (mainColorPicker) {
  mainColorPicker.addEventListener('input', (e) => {
    currentColor = e.target.value;
    if (currentTool && currentTool !== 'eraser' && currentTool !== 'select') {
      toolColors[currentTool] = currentColor;
      updateToolIcons();
    }
    updateSizePreview();
  });
}

function handleToolAction(selectedTool) {
  if (selectedTool === 'sticky') {
    createStickyNote();
    return;
  }
  if (selectedTool === 'image') {
    document.getElementById('imageInput')?.click();
    return;
  }
  if (selectedTool === 'text') {
    currentTool = 'text';
    const textVal = prompt("Enter Text:");
    if (textVal) {
      shapes.push({
        tool: 'text',
        text: textVal,
        x: window.innerWidth / 2 - 50,
        y: window.innerHeight / 2,
        color: toolColors.text,
        size: toolSizes.text,
        w: textVal.length * toolSizes.text * 3,
        h: toolSizes.text * 5
      });
      saveState();
      redrawBoard();
    }
    document.getElementById('moreDropdownMenu')?.classList.add('hidden');
    return;
  }
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('.tool-trigger');
  if (trigger) {
    handleToolAction(trigger.dataset.tool);
  }
});

// ===== SELECT: direct original behavior (no submenu) =====
const btnSelect = document.getElementById('btnSelect');
btnSelect?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  closePopovers();
  currentTool = 'select';
  selectedShapes = [];
  lassoBox = null;
  // FIX: Saare main toolbar buttons se active state hatao
  document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
  btnSelect.classList.add('active');
  redrawBoard();
}, true);

// ===== ERASER TOOL SUITE =====
const btnEraserMenu = document.getElementById('btnEraserMenu');
const eraserPopover = document.getElementById('eraser-popover');
const btnNormalEraser = document.getElementById('btnNormalEraser');
const btnSelectedEraser = document.getElementById('btnSelectedEraser');
const btnClearAll = document.getElementById('btnClearAll');

function activateEraserMode(mode) {
  closePopovers();
  currentTool = mode;
  selectedShapes = [];
  lassoBox = null;
  selectedEraserLasso = null;
  // FIX: Saare main toolbar buttons se active state hatao
  document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
  btnEraserMenu?.classList.add('active');
  [btnNormalEraser, btnSelectedEraser].forEach(btn => btn?.classList.remove('active'));
  (mode === 'eraser' ? btnNormalEraser : btnSelectedEraser)?.classList.add('active');
  redrawBoard();
}

btnEraserMenu?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  closePopovers();
  eraserPopover?.classList.toggle('hidden');
}, true);

btnNormalEraser?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  activateEraserMode('eraser');
}, true);

btnSelectedEraser?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  activateEraserMode('selected-eraser');
}, true);

btnClearAll?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopImmediatePropagation();
  closePopovers();
  shapes = [];
  selectedShapes = [];
  selectedEraserLasso = null;
  lassoBox = null;
  isDragging = false;
  isResizing = false;
  resizeShape = null;
  selectionResizeState = null;
  selectionMenu.style.display = 'none';
  saveState();
  syncCurrentPage();
  redrawBoard();
}, true);

document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.openx-eraser-container')) eraserPopover?.classList.add('hidden');
});

document.querySelectorAll('.tool:not(#btnOpenSimulations):not(#btnOpenProfile):not(#btnAppExit):not(#btnSelect):not(#btnEraserMenu):not(#btnNormalEraser):not(#btnSelectedEraser):not(#btnClearAll)').forEach(button => {
  button.oncontextmenu = (e) => e.preventDefault();

  button.addEventListener('pointerdown', (e) => {
    const targetBtn = e.currentTarget; 
    const selectedTool = targetBtn.dataset.tool;
    if (!selectedTool) return;

    if (['sticky', 'image', 'text'].includes(selectedTool)) {
      handleToolAction(selectedTool);
      return;
    }

    const isStylusGroup = targetBtn.id === 'btnStylusGroup';
    const isShapesGroup = targetBtn.id === 'btnShapesGroup';
    const isSubTool = targetBtn.closest('.horizontal-popover');
    
    let toolName = selectedTool;

    if (isStylusGroup || isShapesGroup) {
        e.stopPropagation();
        const popoverId = isStylusGroup ? 'stylus-popover' : 'shapes-popover';
        const otherPopoverId = isStylusGroup ? 'shapes-popover' : 'stylus-popover';
        
        tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
        clearTimeout(tapTimers[toolName]);

        if (tapCounts[toolName] === 1) {
            closePopovers();
            document.getElementById(otherPopoverId)?.classList.add('hidden');
            document.getElementById(popoverId)?.classList.remove('hidden');
            document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
            targetBtn.classList.add('active');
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
            if (colorPopover) positionPopover(colorPopover, targetBtn);
            tapCounts[toolName] = 0;
        }

        tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
        return;
    }

    if (isSubTool) {
        e.stopPropagation();
        tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
        clearTimeout(tapTimers[toolName]);
        
        let groupBtn = null;
        if (['pen', 'highlighter', 'marker', 'glitter', 'textpen', 'chinese'].includes(toolName)) groupBtn = document.getElementById('btnStylusGroup');
        if (['line', 'circle', 'rect', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(toolName)) groupBtn = document.getElementById('btnShapesGroup');

        if (tapCounts[toolName] === 1) {
            closePopovers();
            document.querySelectorAll('.horizontal-popover .tool').forEach(btn => btn.classList.remove('active'));
            targetBtn.classList.add('active');
            
            if (groupBtn) {
                // FIX: Yahan se innerHTML wali line hata di gayi hai taaki icon gayab na ho
                groupBtn.dataset.tool = toolName;
                document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
                groupBtn.classList.add('active');
            }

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
                positionPopover(sizePopover, groupBtn || targetBtn);
            }
        } else if (tapCounts[toolName] >= 3) {
            closePopovers();
            if (colorPopover) positionPopover(colorPopover, groupBtn || targetBtn);
            tapCounts[toolName] = 0;
        }

        tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
        return;
    }

    tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
    clearTimeout(tapTimers[toolName]);
