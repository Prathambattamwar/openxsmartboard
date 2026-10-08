    // ============================================================================
    // --- CANVAS & SMARTBOARD ENGINE ---
    // ============================================================================

    let PALM_ERASER_RADIUS = 50; 
    const CLUSTER_PROXIMITY_RADIUS = 75; 

    let isMultitouchEnabled = true;
    const multitouchToggle = document.getElementById('mainMultitouchToggle');
    multitouchToggle?.addEventListener('change', (e) => {
      isMultitouchEnabled = e.target.checked;
    });

    const palmSizePicker = document.getElementById('mainPalmSizePicker');
    const palmSizeDisplay = document.getElementById('mainPalmSizeDisplay');

    function setPalmEraserSize(value) {
      PALM_ERASER_RADIUS = Math.max(30, Math.min(75, parseInt(value, 10) || 50));
      [palmSizePicker].forEach(picker => {
        if (picker) picker.value = PALM_ERASER_RADIUS;
      });
      [palmSizeDisplay].forEach(display => {
        if (display) display.textContent = `${PALM_ERASER_RADIUS}px`;
      });
    }

    palmSizePicker?.addEventListener('input', (e) => setPalmEraserSize(e.target.value));
    setPalmEraserSize(50);


    const SWIPE_COLORS = ['#000000', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#ffffff'];

    let currentTool = 'pen';

    const toolColors = {
      pen: '#000000', formula: '#000000', marker: '#ef4444', highlighter: '#eab308', eraser: '#ffffff',
      glitter: '#a855f7', textpen: '#000000', chinese: '#000000',
      line: '#000000', rect: '#000000', circle: '#000000', text: '#000000',
      triangle: '#000000', pentagon: '#000000', hexagon: '#000000', heptagon: '#000000', octagon: '#000000',
      cylinder: '#000000', cube: '#000000', cuboid: '#000000'
    };

    const toolMaxSizes = {
      // All six stylus nibs share the requested 1–16 range.
      pen: 16, formula: 16, marker: 16, highlighter: 16, glitter: 16, textpen: 16, chinese: 16,
      eraser: 100,
      line: 30, rect: 30, circle: 30, text: 30,
      triangle: 30, pentagon: 30, hexagon: 30, heptagon: 30, octagon: 30, cylinder: 30, cube: 30, cuboid: 30
    };

    const toolSizes = {
      pen: 3, formula: 3, marker: 3, highlighter: 16, eraser: 40, glitter: 4, textpen: 3, chinese: 2,
      line: 3, rect: 3, circle: 3, text: 3,
      triangle: 3, pentagon: 3, hexagon: 3, heptagon: 3, octagon: 3, cylinder: 3, cube: 3, cuboid: 3
    };

    let currentSize = toolSizes.pen;
    let currentColor = toolColors.pen;
    let markerManuallyChanged = false;

    let currentBgColor = localStorage.getItem('smartboard_bgColor') || '#121212'; 
    let currentBgPattern = localStorage.getItem('smartboard_bgPattern') || 'grid'; 

    let shapes = []; 
    let selectedShapes = [];
    let selectedEraserLasso = null; // freehand dotted boundary for Selected Eraser
    let isDragging = false;
    let isResizing = false;
    let resizeShape = null;
    let selectionResizeState = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let lassoBox = null;

    let activeGeometryTools = [];
    let draggingGeometryTool = null;
    let unitSystem = localStorage.getItem('smartboard_unit') || 'cm'; 

    const activePointers = new Map(); 
    const activeErasers = new Map(); 

    let undoStack = [];
    let redoStack = [];

    let needsDraftRender = false;

    let pagesData = [{ shapes: [], undoStack: [], redoStack: [] }];
    let currentPageIndex = 0;

    // =======================================================
    // OPENX INFINITY CANVAS — WORLD / VIEWPORT STATE
    // Shapes are stored in world coordinates. The viewport only
    // changes how that world is displayed, so drawing never gets
    // clipped to a fixed page.
    // =======================================================
    let infinityCanvasEnabled = false;
    let infinityPanX = 0;
    let infinityPanY = 0;
    let infinityZoom = 1;
    const INFINITY_MIN_ZOOM = 0.25;
    const INFINITY_MAX_ZOOM = 4;
    let savedInfinityViewport = { x: 0, y: 0, zoom: 1 };
    const infinityPointers = new Map();
    let infinityGesture = null;

    function clampInfinityZoom(value) {
      return Math.max(INFINITY_MIN_ZOOM, Math.min(INFINITY_MAX_ZOOM, value));
    }

    function worldToScreen(x, y) {
      return {
        x: x * infinityZoom + infinityPanX,
        y: y * infinityZoom + infinityPanY
      };
    }

    function screenToWorld(clientX, clientY) {
      return {
        x: (clientX - infinityPanX) / infinityZoom,
        y: (clientY - infinityPanY) / infinityZoom
      };
    }

    function setViewportTransforms() {
      if (typeof canvas === 'undefined' || !canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const z = infinityCanvasEnabled ? infinityZoom : 1;
      const px = infinityCanvasEnabled ? infinityPanX : 0;
      const py = infinityCanvasEnabled ? infinityPanY : 0;
      const tx = dpr * z;
      const ty = dpr * z;
      const dx = dpr * px;
      const dy = dpr * py;
      bgCtx?.setTransform(tx, 0, 0, ty, dx, dy);
      ctx?.setTransform(tx, 0, 0, ty, dx, dy);
      draftCtx?.setTransform(tx, 0, 0, ty, dx, dy);
    }

    function drawInfiniteBackground(targetCtx, w, h) {
      targetCtx.fillStyle = currentBgColor;
      targetCtx.fillRect(0, 0, w, h);

      let hex = currentBgColor.replace('#', '');
      if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
      const r = parseInt(hex.substring(0, 2), 16) || 255;
      const g = parseInt(hex.substring(2, 4), 16) || 255;
      const b = parseInt(hex.substring(4, 6), 16) || 255;
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      targetCtx.strokeStyle = brightness > 130 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.15)';
      targetCtx.lineWidth = 1;

      const spacing = Math.max(8, 40 * infinityZoom);
      const offsetX = ((infinityPanX % spacing) + spacing) % spacing;
      const offsetY = ((infinityPanY % spacing) + spacing) % spacing;

      targetCtx.beginPath();
      if (currentBgPattern === 'grid') {
        for (let x = offsetX; x <= w; x += spacing) {
          targetCtx.moveTo(x, 0); targetCtx.lineTo(x, h);
        }
        for (let y = offsetY; y <= h; y += spacing) {
          targetCtx.moveTo(0, y); targetCtx.lineTo(w, y);
        }
      } else if (currentBgPattern === 'lines') {
        for (let y = offsetY; y <= h; y += spacing) {
          targetCtx.moveTo(0, y); targetCtx.lineTo(w, y);
        }
      }
      targetCtx.stroke();
    }

    function updateInfinityButton() {
      const btn = document.getElementById('btnInfinityCanvas');
      if (!btn) return;
      btn.classList.toggle('active', infinityCanvasEnabled);
      btn.setAttribute('aria-pressed', String(infinityCanvasEnabled));
      btn.title = infinityCanvasEnabled ? 'Infinity Canvas: ON' : 'Infinity Canvas: OFF';
    }

    // Freeze the exact visible Infinity viewport into normal screen-space when
    // Infinity Canvas is turned OFF. This prevents the board from jumping back
    // to the original top-left/fixed-page position.
    function bakeInfinityViewportIntoFixedCanvas() {
      if (!infinityCanvasEnabled) return;

      // The renderer currently shows: screen = world * zoom + pan.
      // Normal mode shows: screen = fixed-coordinate.
      // Therefore OFF must permanently convert every world coordinate into
      // the exact screen coordinate that was visible at the moment of OFF.
      const z = Number.isFinite(infinityZoom) && infinityZoom > 0 ? infinityZoom : 1;
      const px = Number.isFinite(infinityPanX) ? infinityPanX : 0;
      const py = Number.isFinite(infinityPanY) ? infinityPanY : 0;

      const tx = x => Number.isFinite(x) ? (x * z + px) : x;
      const ty = y => Number.isFinite(y) ? (y * z + py) : y;
      const scale = v => Number.isFinite(v) ? (v * z) : v;

      const bakeShape = shape => {
        if (!shape || typeof shape !== 'object') return;

        // Point/anchor coordinates.
        ['x', 'x1', 'x2', 'cx'].forEach(key => {
          if (Number.isFinite(shape[key])) shape[key] = tx(shape[key]);
        });
        ['y', 'y1', 'y2', 'cy'].forEach(key => {
          if (Number.isFinite(shape[key])) shape[key] = ty(shape[key]);
        });

        // Size values must scale too, otherwise a zoomed stroke/shape would
        // change thickness/size when the transform is removed.
        ['w', 'h', 'radius', 'size'].forEach(key => {
          if (Number.isFinite(shape[key])) shape[key] = scale(shape[key]);
        });

        // Freehand tools store their geometry as points.
        if (Array.isArray(shape.points)) {
          shape.points.forEach(point => {
            if (!point || typeof point !== 'object') return;
            if (Number.isFinite(point.x)) point.x = tx(point.x);
            if (Number.isFinite(point.y)) point.y = ty(point.y);
          });
        }

        // Keep any nested point collections used by future/extended tools
        // visually locked to the same frozen viewport without touching angles
        // or unrelated numeric properties.
        if (Array.isArray(shape.path)) {
          shape.path.forEach(point => {
            if (!point || typeof point !== 'object') return;
            if (Number.isFinite(point.x)) point.x = tx(point.x);
            if (Number.isFinite(point.y)) point.y = ty(point.y);
          });
        }
      };

      shapes.forEach(bakeShape);

      // Old undo snapshots use world coordinates. They must not be restored
      // after OFF, otherwise the board can jump back to its pre-freeze state.
      undoStack = [];
      redoStack = [];
      saveState();
    }

    function toggleInfinityCanvas(force) {
      const next = typeof force === 'boolean' ? force : !infinityCanvasEnabled;
      if (next === infinityCanvasEnabled) return;

      if (next) {
        const page = pagesData[currentPageIndex];
        const vp = page?.infinityViewport || savedInfinityViewport;
        infinityPanX = Number.isFinite(vp?.x) ? vp.x : 0;
        infinityPanY = Number.isFinite(vp?.y) ? vp.y : 0;
        infinityZoom = clampInfinityZoom(Number.isFinite(vp?.zoom) ? vp.zoom : 1);
        infinityCanvasEnabled = true;
        document.body.classList.add('openx-infinity-canvas');
      } else {
        // IMPORTANT: do not reset to the original fixed page. First bake the
        // currently visible world viewport into screen-space, then switch the
        // renderer back to the normal fixed canvas. What the user sees at the
        // exact moment of OFF therefore stays exactly where it is.
        bakeInfinityViewportIntoFixedCanvas();

        infinityCanvasEnabled = false;
        infinityPanX = 0;
        infinityPanY = 0;
        infinityZoom = 1;
        savedInfinityViewport = { x: 0, y: 0, zoom: 1 };
        if (pagesData[currentPageIndex]) {
          pagesData[currentPageIndex].infinityViewport = { x: 0, y: 0, zoom: 1 };
          pagesData[currentPageIndex].shapes = JSON.parse(JSON.stringify(shapes));
          pagesData[currentPageIndex].undoStack = [...undoStack];
          pagesData[currentPageIndex].redoStack = [...redoStack];
        }
        document.body.classList.remove('openx-infinity-canvas');
        document.body.classList.remove('infinity-panning');
        infinityPointers.clear();
        infinityGesture = null;
      }
      updateInfinityButton();
      setViewportTransforms();
      redrawBoard();
    }

    function beginInfinityTwoFingerGesture() {
      const pts = [...infinityPointers.values()];
      if (pts.length < 2) return;
      const a = pts[0], b = pts[1];
      infinityGesture = {
        startCenterX: (a.x + b.x) / 2,
        startCenterY: (a.y + b.y) / 2,
        startDistance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        startPanX: infinityPanX,
        startPanY: infinityPanY,
        startZoom: infinityZoom
      };
      document.body.classList.add('infinity-panning');
    }

    function updateInfinityTwoFingerGesture() {
      if (!infinityGesture || infinityPointers.size < 2) return;
      const pts = [...infinityPointers.values()];
      const a = pts[0], b = pts[1];
      const centerX = (a.x + b.x) / 2;
      const centerY = (a.y + b.y) / 2;
      const distance = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const nextZoom = clampInfinityZoom(infinityGesture.startZoom * (distance / infinityGesture.startDistance));

      // Keep the world point under the gesture center stable while zooming.
      const worldAtStart = {
        x: (infinityGesture.startCenterX - infinityGesture.startPanX) / infinityGesture.startZoom,
        y: (infinityGesture.startCenterY - infinityGesture.startPanY) / infinityGesture.startZoom
      };
      infinityZoom = nextZoom;
      infinityPanX = centerX - worldAtStart.x * infinityZoom;
      infinityPanY = centerY - worldAtStart.y * infinityZoom;
      setViewportTransforms();
      redrawBoard();
    }

    document.getElementById('btnInfinityCanvas')?.addEventListener('click', () => toggleInfinityCanvas());

    // --- NEW SELECTION UI (Translate + Delete) ---
    // YAHAN SE MISSING THA: Pehle menu ka div create karna zaroori hai
    const selectionMenu = document.createElement('div');
    selectionMenu.id = 'floatingSelectionMenu';
    selectionMenu.style.position = 'absolute';
    selectionMenu.style.display = 'none';
    selectionMenu.style.zIndex = '10000';
    selectionMenu.style.padding = '8px';
    selectionMenu.style.background = 'linear-gradient(145deg, #0f172a, #1e293b)';
    selectionMenu.style.border = '1px solid #475569';
    selectionMenu.style.borderRadius = '12px';
    selectionMenu.style.boxShadow = '0 10px 25px rgba(0,0,0,0.5)';
    selectionMenu.style.display = 'flex';
    selectionMenu.style.alignItems = 'center';

    selectionMenu.innerHTML = `
      <select id="selTranslateLang" style="background:#0f172a; color:white; border:1px solid #475569; border-radius:8px; padding:7px 10px; font-size:13px; font-weight:600; margin-right:8px; outline:none; cursor:pointer;">
          <option value="hi">To Hindi</option>
          <option value="mr">To Marathi</option>
          <option value="en">To English</option>
          <option value="gu">To Gujarati</option>
          <option value="bn">To Bengali</option>
          <option value="ne">To Nepali </option>
          <option value="ta">To Tamil</option>
          <option value="te">To Telugu</option>
          <option value="kn">To Kannada</option>
          <option value="ml">To Malayalam</option>
          <option value="pa">To Punjabi</option>
          <option value="ur">To Urdu</option>
          <option value="or">To Odia</option>
          <option value="as">To Assamese</option>
          <option value="sa">To Sanskrit</option>
      </select>
      <button id="selBtnTranslate" style="background:#3b82f6; color:white; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; font-size:13px; box-shadow:0 2px 4px rgba(0,0,0,0.2); margin-right:8px;">Translate</button>
      <button id="selBtnDelete" style="background:#ef4444; color:white; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; font-size:13px; box-shadow:0 2px 4px rgba(0,0,0,0.2);">Delete</button>
    `;
    document.body.appendChild(selectionMenu);

    // --- ROBUST TRANSLATION LOGIC (WITH FALLBACK) ---
    const selBtnTrans = document.getElementById('selBtnTranslate');
    const handleTranslation = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const textShapes = selectedShapes.filter(s => s.tool === 'text');
      if (textShapes.length === 0) return;

      const targetLang = document.getElementById('selTranslateLang').value;
      selBtnTrans.innerText = "⏳...";

      try {
        for (let shape of textShapes) {
          let translatedText = "";
          try {
            // Primary API: Google Translate
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(shape.text)}`;
            const response = await fetch(url);
            const data = await response.json();
            translatedText = data[0].map(item => item[0]).join('');
          } catch (err1) {
            console.warn("Google API blocked, trying fallback...");
            // Fallback API: MyMemory (Free & No CORS block)
            const fbUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(shape.text)}&langpair=Autodetect|${targetLang}`;
            const fbRes = await fetch(fbUrl);
            const fbData = await fbRes.json();
            translatedText = fbData.responseData.translatedText;
          }
          
          if(translatedText) {
             shape.text = translatedText;
             // Recalculate Width for exact fit
             ctx.font = `${Math.max(14, shape.size * 5)}px sans-serif`;
             shape.w = ctx.measureText(shape.text).width;
          }
        }
        saveState();
        redrawBoard();
      } catch (err) {
        console.error("Translation Failed Completely:", err);
        alert("Translation failed. Check your internet connection.");
      } finally {
        selBtnTrans.innerText = "Translate";
      }
    };

    selBtnTrans.addEventListener('pointerdown', handleTranslation);
    selBtnTrans.addEventListener('click', handleTranslation);

    // Tri-Layer Canvas Setup
    const canvas = document.getElementById('board');
    const ctx = canvas.getContext('2d');
    canvas.style.backgroundColor = 'transparent'; 
    canvas.style.zIndex = '1';

    const bgCanvas = document.createElement('canvas');
    bgCanvas.id = 'bgBoard';
    bgCanvas.style.position = 'absolute';
    bgCanvas.style.top = '0';
    bgCanvas.style.left = '0';
    bgCanvas.style.zIndex = '0'; 
    bgCanvas.style.touchAction = 'none';
    bgCanvas.style.pointerEvents = 'none';
    canvas.parentNode.insertBefore(bgCanvas, canvas);
    const bgCtx = bgCanvas.getContext('2d');

    const draftCanvas = document.createElement('canvas');
    draftCanvas.id = 'draftBoard';
    draftCanvas.style.position = 'absolute';
    draftCanvas.style.top = '0';
    draftCanvas.style.left = '0';
    draftCanvas.style.zIndex = '2'; 
    draftCanvas.style.touchAction = 'none';
    draftCanvas.style.pointerEvents = 'none'; 
    canvas.parentNode.appendChild(draftCanvas);

    const draftCtx = draftCanvas.getContext('2d');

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
        roughPanel.style.top='28px'; roughPanel.style.bottom='auto'; roughPanel.style.left='0'; roughPanel.style.right='auto';
        roughPanel.style.width='100vw'; roughPanel.style.height=`${openSize}px`;
        roughRing.style.left='50%'; roughRing.style.right='auto'; roughRing.style.top=`${roughPanelHeight}px`;
        roughRing.style.transform='translateX(-50%)';
      } else if (position === 'left') {
        roughPanel.style.top='0'; roughPanel.style.bottom='auto'; roughPanel.style.left='28px'; roughPanel.style.right='auto';
        roughPanel.style.width=`${openSize}px`; roughPanel.style.height='100vh';
        roughRing.style.left=`${roughPanelHeight}px`; roughRing.style.right='auto'; roughRing.style.top='50%';
        roughRing.style.transform='translate(-50%, -50%)';
      } else {
        roughPanel.style.top='0'; roughPanel.style.bottom='auto'; roughPanel.style.left='auto'; roughPanel.style.right='28px';
        roughPanel.style.width=`${openSize}px`; roughPanel.style.height='100vh';
        roughRing.style.left='auto'; roughRing.style.right=`${roughPanelHeight}px`; roughRing.style.top='50%';
        roughRing.style.transform='translate(50%, -50%)';
      }
      roughPanel.classList.toggle('is-open', roughPanelHeight > min + 8);
      roughPanel.setAttribute('aria-hidden', roughPanelHeight <= min + 8 ? 'true' : 'false');
      if (!animate) requestAnimationFrame(() => { if (roughPanel) roughPanel.style.transition=''; if (roughRing) roughRing.style.transition=''; });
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
      const position = document.body?.dataset?.roughBoardPosition || 'top';
      const distance = position === 'top' ? e.clientY : (position === 'left' ? e.clientX : window.innerWidth - e.clientX);
      setRoughPanelHeight(distance, false);
    });

    function endRoughDrag(e) {
      if (!roughDragging) return;
      if (e && e.pointerId !== roughDragPointerId) return;
      roughDragging = false;
      roughRing?.classList.remove('dragging');
      const openThreshold = Math.min(((document.body?.dataset?.roughBoardPosition || 'top') === 'top' ? window.innerHeight : window.innerWidth) * 0.28, 220);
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
        // Sync Calligraphic Pen logic with Main Board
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

    // ===== OPENX ADAPTIVE STYLUS INK COLORS =====
    // Default behavior: keep all six stylus inks readable against the canvas.
    function applyAdaptiveStylusColors(hex) {
      if (!hex || typeof hex !== 'string') return;
      let value = hex.replace('#', '');
      if (value.length === 3) value = value.split('').map(ch => ch + ch).join('');
      if (value.length < 6) return;

      const r = parseInt(value.slice(0, 2), 16);
      const g = parseInt(value.slice(2, 4), 16);
      const b = parseInt(value.slice(4, 6), 16);
      if (![r, g, b].every(Number.isFinite)) return;

      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      const darkCanvas = brightness < 130;

      const darkCanvasColors = {
        pen: '#ffffff', formula: '#ffffff', marker: '#ff4d6d', highlighter: '#ffe600',
        chinese: '#ffffff', textpen: '#ffffff', glitter: '#d8b4fe'
      };
      const lightCanvasColors = {
        pen: '#111827', formula: '#111827', marker: '#ef4444', highlighter: '#d4a500',
        chinese: '#111827', textpen: '#111827', glitter: '#7c3aed'
      };

      const palette = darkCanvas ? darkCanvasColors : lightCanvasColors;
      Object.keys(palette).forEach(tool => { toolColors[tool] = palette[tool]; });

      if (['pen','formula','marker','highlighter','chinese','textpen','glitter'].includes(currentTool)) {
        currentColor = toolColors[currentTool];
        if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = currentColor;
      }
      if (typeof updateSizePreview === 'function') updateSizePreview();
      if (typeof updateToolIcons === 'function') updateToolIcons();
    }

    function updateTheme(hex) {
      let r = parseInt(hex.substring(1,3), 16) || 255;
      let g = parseInt(hex.substring(3,5), 16) || 255;
      let b = parseInt(hex.substring(5,7), 16) || 255;
      let brightness = (r * 299 + g * 587 + b * 114) / 1000;
      let isDark = brightness < 130;
      applyAdaptiveStylusColors(hex);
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
        `;
        menuFlyout.classList.remove('hidden');
        document.getElementById('mainMenuDropdown')?.classList.add('hidden');

        // Correctly binding to IMPORT hidden inputs
        document.getElementById('flyoutImportImage').onclick = () => { document.getElementById('imageInput')?.click(); menuFlyout.classList.add('hidden'); };
        document.getElementById('flyoutImportPDF').onclick = () => { document.getElementById('pdfImportInput')?.click(); menuFlyout.classList.add('hidden'); };
        document.getElementById('flyoutImportPPT').onclick = () => { document.getElementById('pptImportInput')?.click(); menuFlyout.classList.add('hidden'); };
        document.getElementById('flyoutImportVideo').onclick = () => { document.getElementById('videoImportInput')?.click(); menuFlyout.classList.add('hidden'); };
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
            window.OpenXExport?.ppt?.();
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
      
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draftCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Imported PPT/PDF pages always fit the complete document page inside the current OpenX canvas.
      if (Array.isArray(shapes)) {
        shapes.forEach(shape => {
          if (shape?.tool === 'image' && shape.fitCanvas && shape.sourceWidth && shape.sourceHeight) {
            const fit = fitImportedPageToCanvas(shape.sourceWidth, shape.sourceHeight);
            shape.x = fit.x; shape.y = fit.y; shape.w = fit.w; shape.h = fit.h;
          }
        });
      }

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
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return infinityCanvasEnabled ? screenToWorld(sx, sy) : { x: sx, y: sy };
    }

    function syncCurrentPage() {
      pagesData[currentPageIndex].shapes = JSON.parse(JSON.stringify(shapes));
      pagesData[currentPageIndex].undoStack = [...undoStack];
      pagesData[currentPageIndex].redoStack = [...redoStack];
      pagesData[currentPageIndex].infinityViewport = { x: infinityPanX, y: infinityPanY, zoom: infinityZoom };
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
      const pageViewport = page.infinityViewport || { x: 0, y: 0, zoom: 1 };
      if (infinityCanvasEnabled) {
        infinityPanX = Number.isFinite(pageViewport.x) ? pageViewport.x : 0;
        infinityPanY = Number.isFinite(pageViewport.y) ? pageViewport.y : 0;
        infinityZoom = clampInfinityZoom(Number.isFinite(pageViewport.zoom) ? pageViewport.zoom : 1);
      } else {
        infinityPanX = 0; infinityPanY = 0; infinityZoom = 1;
      }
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
      pagesData.push({ shapes: [], undoStack: [], redoStack: [], infinityViewport: { x: 0, y: 0, zoom: 1 } });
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

