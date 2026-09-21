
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

