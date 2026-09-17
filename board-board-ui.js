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

 // --- NEW IMPORT / EXPORT FLYOUT LOGIC (FIXED) ---
const importMenuBtn = document.getElementById('openxImportMenuBtn');
const exportMenuBtn = document.getElementById('openxExportMenuBtn');
const menuFlyout = document.getElementById('openxMenuFlyout');
const flyoutTitle = document.getElementById('openxFlyoutTitle');
const flyoutOptions = document.getElementById('openxFlyoutOptions');

// Handle Import Menu
if (importMenuBtn) {
  importMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    flyoutTitle.textContent = 'Import';
    // Restored all your missing options!
    flyoutOptions.innerHTML = `
      <button class="menu-btn" id="flyoutImportImage" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">🖼️ Image</button>
      <button class="menu-btn" id="flyoutImportPDF" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📄 PDF Document</button>
      <button class="menu-btn" id="flyoutImportPPT" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📊 PPT / Slides</button>
      <button class="menu-btn" id="flyoutImportVideo" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">🎬 Video</button>
      <button class="menu-btn" id="flyoutImportNotebook" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📓 Notebook</button>
    `;
    menuFlyout.classList.remove('hidden');
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');

    // Correctly binding to IMPORT hidden inputs
    document.getElementById('flyoutImportImage').onclick = () => { document.getElementById('imageInput')?.click(); menuFlyout.classList.add('hidden'); };
    document.getElementById('flyoutImportPDF').onclick = () => { document.getElementById('pdfImportInput')?.click(); menuFlyout.classList.add('hidden'); };
    document.getElementById('flyoutImportPPT').onclick = () => { document.getElementById('pptImportInput')?.click(); menuFlyout.classList.add('hidden'); };
    document.getElementById('flyoutImportVideo').onclick = () => { document.getElementById('videoImportInput')?.click(); menuFlyout.classList.add('hidden'); };
    document.getElementById('flyoutImportNotebook').onclick = () => { document.getElementById('projectInput')?.click(); menuFlyout.classList.add('hidden'); };
  });
}

// Handle Export Menu
if (exportMenuBtn) {
  exportMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    flyoutTitle.textContent = 'Export';
    flyoutOptions.innerHTML = `
      <button class="menu-btn" id="flyoutExportImage" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">🖼️ Save as Image</button>
      <button class="menu-btn" id="flyoutExportPDF" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📄 Save as PDF</button>
      <button class="menu-btn" id="flyoutExportPPT" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📊 Save as PPT</button>
      <button class="menu-btn" id="flyoutExportNotebook" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📓 Save Notebook</button>
    `;
    menuFlyout.classList.remove('hidden');
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');

    // Correctly binding to EXPORT actions
    document.getElementById('flyoutExportImage').onclick = () => { 
        menuFlyout.classList.add('hidden');
        const link = document.createElement('a');
        link.download = `smartboard-export-${Date.now()}.png`;
        const mergedCanvas = document.createElement('canvas');
        mergedCanvas.width = canvas.width;
        mergedCanvas.height = canvas.height;
        const mCtx = mergedCanvas.getContext('2d');
        mCtx.drawImage(bgCanvas, 0, 0);
        mCtx.drawImage(canvas, 0, 0);
        link.href = mergedCanvas.toDataURL('image/png');
        link.click();
    };
    
    document.getElementById('flyoutExportPDF').onclick = () => { 
        menuFlyout.classList.add('hidden');
        // Triggers the proper Select Pages to Export modal
        document.getElementById('btnExportPDF')?.click(); 
    };
    
    document.getElementById('flyoutExportPPT').onclick = () => { 
        menuFlyout.classList.add('hidden');
        alert('PPT Export library is loading. Please try again.'); 
    };
    
    document.getElementById('flyoutExportNotebook').onclick = () => { 
        menuFlyout.classList.add('hidden');
        // Triggers saving the full .oxsb project
        document.getElementById('btnSaveAll')?.click(); 
    };
  });
}

// Close flyout when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('#openxMenuFlyout') && !e.target.closest('.openx-main-menu-action')) {
    menuFlyout?.classList.add('hidden');
  }
});

  const customBgInput = document.getElementById('bg-custom');
  if (customBgInput && currentBgColor.startsWith('#')) {
    customBgInput.value = currentBgColor.slice(0, 7);
  }

  const colorGrid = document.getElementById('colorGrid');
  if (colorGrid) {
    colorGrid.innerHTML = '';
    SWIPE_COLORS.forEach(color => {
      const btn = document.createElement('button');
      btn.className = 'color-btn';
      btn.style.backgroundColor = color;
      if (color === '#ffffff') btn.style.border = '1px solid #cbd5e1';
      btn.addEventListener('click', () => {
        toolColors[currentTool] = color;
        currentColor = color; 
        updateToolIcons();
        const cPicker = document.getElementById('colorPicker');
        if (cPicker) cPicker.value = color;
        document.getElementById('color-popover').classList.add('hidden');
      });
      colorGrid.appendChild(btn);
    });
    
    const rainbowBtn = document.createElement('button');
    rainbowBtn.className = 'color-btn';
    rainbowBtn.style.background = 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)';
    rainbowBtn.title = "Custom Color";
    rainbowBtn.addEventListener('click', () => {
      document.getElementById('color-popover').classList.add('hidden');
      document.getElementById('colorPicker')?.click();
    });
    colorGrid.appendChild(rainbowBtn);
  }

  const loader = document.createElement('div');
  loader.id = 'export-loader';
  loader.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.6);z-index:999999;display:none;justify-content:center;align-items:center;color:white;font-size:24px;font-weight:bold;backdrop-filter:blur(4px);flex-direction:column;';
  loader.innerHTML = `
    <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite; margin-bottom: 16px;"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>
    Processing... Please wait.
    <style>@keyframes spin { 100% { transform: rotate(360deg); } }</style>
  `;
  document.body.appendChild(loader);

  const modalOverlay = document.createElement('div');
  modalOverlay.id = 'page-picker-modal';
  modalOverlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.6);z-index:999998;display:none;justify-content:center;align-items:center;backdrop-filter:blur(4px);';
  modalOverlay.innerHTML = `
    <div style="background:white; border-radius:16px; width:90vw; max-width:850px; height:80vh; display:flex; flex-direction:column; box-shadow:0 10px 40px rgba(0,0,0,0.3); overflow:hidden;">
      <div style="padding:20px 24px; border-bottom:1px solid #e0e4e8; display:flex; justify-content:space-between; align-items:center; background:#ffffff;">
        <h2 style="margin:0; font-size:22px; color:#1e293b; font-weight:700;">Select Pages to Export</h2>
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

if (window.__openxPendingScreenAdjust) {
  window.__openxPendingScreenAdjust = false;
  handleScreenAutoAdjust();
}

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
