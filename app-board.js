    // --- GOOGLE HANDWRITING API TEXT PEN OCR ---
    let pendingOCRStrokes = [];
    let ocrTimeout = null;
    let textPenProcessing = false;

    async function processTextPen() {
      if (textPenProcessing || pendingOCRStrokes.length === 0) return;

      const strokesToProcess = pendingOCRStrokes.splice(0);
      const validStrokes = strokesToProcess.filter(
        stroke => stroke && Array.isArray(stroke.points) && stroke.points.length > 0
      );
      if (!validStrokes.length) return;

      let minX = Infinity, minY = Infinity;
      let maxX = -Infinity, maxY = -Infinity;

      const ink = validStrokes.map(stroke => {
        const xs = [], ys = [], ts = [];
        stroke.points.forEach((point, index) => {
          const x = Number(point.x);
          const y = Number(point.y);
          if (!Number.isFinite(x) || !Number.isFinite(y)) return;
          xs.push(Math.round(x));
          ys.push(Math.round(y));
          ts.push(index * 20);
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        });
        return [xs, ys, ts];
      }).filter(stroke => stroke[0].length > 0);

      if (!ink.length || !Number.isFinite(minX) || !Number.isFinite(minY)) return;

      const padding = 20;
      const textX = Math.max(0, minX - padding);
      const textY = Math.max(0, minY - padding);
      const width = Math.max(1, maxX - minX + padding * 2);
      const height = Math.max(1, maxY - minY + padding * 2);

      const payload = {
        app_version: 0.4,
        api_level: '537.36',
        device: navigator.userAgent || 'Mozilla/5.0',
        input_type: 0,
        options: 'enable_pre_space',
        requests: [{
          writing_guide: {
            writing_area: {
              width: Math.max(1, canvas.width),
              height: Math.max(1, canvas.height)
            }
          },
          pre_context: '',
          max_num_results: 1,
          max_completions: 0,
          language: (() => {
            const langSelect = document.getElementById('textPenInputLang');
            return langSelect ? langSelect.value : 'en';
          })(),
          ink
        }]
      };

      textPenProcessing = true;
      try {
        const response = await fetch(
          'https://www.google.com/inputtools/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }
        );
        if (!response.ok) throw new Error(`Google Handwriting API HTTP ${response.status}`);

        const result = await response.json();
        const recognizedText = result?.[0] === 'SUCCESS'
          ? result?.[1]?.[0]?.[1]?.[0]
          : '';

        if (typeof recognizedText !== 'string' || !recognizedText.trim()) return;

        const text = recognizedText.trim();
        shapes = shapes.filter(shape => !validStrokes.includes(shape));

        // 1. Original handwriting ka exact area calculate karein
        const originalWidth = maxX - minX;
        const originalHeight = Math.max(16, maxY - minY); 
        
        // 2. Text ka size exactly aadha (50%) karein
        const newTextHeight = originalHeight / 2; 
        const size = newTextHeight / 5; // OpenX font logic
        
        // 3. PERFECT POSITION: Text ko exactly handwriting ke andar (inside) laane ka math
        // X: Wahi se start hoga jahan pen rakha tha
        // Y: Original box ke vertically center mein set karega
        const exactInsideX = minX;
        const exactInsideY = minY + (originalHeight / 4);

        shapes.push({
          tool: 'text',
          text,
          x: exactInsideX, 
          y: exactInsideY,
          color: validStrokes[0].color || '#000000',
          size: size,
          w: newTextHeight * 3, // rough width
          h: newTextHeight
        });

        saveState();
        redrawBoard();
    } catch (error) {
        console.error('Smartboard Text Pen recognition failed:', error);
        // Restore strokes if recognition fails so the user's handwriting is not lost.
        pendingOCRStrokes.unshift(...validStrokes);
      } finally {
        textPenProcessing = false; // <--- YEH LINE ZAROORI HAI, varna text pen dobara nahi chalega
        if (pendingOCRStrokes.length) {
          clearTimeout(ocrTimeout);
          // Timeout increased to 2.5 seconds
          ocrTimeout = setTimeout(processTextPen, 2500);
        }
      }
    }


    // ============================================================================
    // --- PROFILE + CANVAS + WRITING + SMARTBOARD CORE ---
    // ============================================================================

    // ============================================================================
    // --- PROFILE MODAL & DIGITAL CARD POPULATOR ---
    // ============================================================================

    const btnOpenProfile = document.getElementById('btnOpenProfile');
    const btnAppExit = document.getElementById('btnAppExit');
    const profileModal = document.getElementById('profileModal');
    const closeProfileModal = document.getElementById('closeProfileModal');
    const cardFlipScene = document.getElementById('cardFlipScene');

    const cardProfileNum = document.getElementById('cardProfileNum');
    const cardHolderName = document.getElementById('cardHolderName');
    const cardExpiryDate = document.getElementById('cardExpiryDate');

    // --- PROFILE CARD POPULATOR (AUTH-FREE) ---
    function populateProfileCard() {
      if (cardHolderName) cardHolderName.textContent = 'OpenX User';
      if (cardProfileNum) cardProfileNum.textContent = 'OPEN X SMARTBOARD';
      if (cardExpiryDate) cardExpiryDate.textContent = 'ACTIVE';
    }


    const openProfileHandler = (e) => {
      e.stopPropagation();
      document.getElementById('mainMenuDropdown')?.classList.add('hidden');
      populateProfileCard();
      if (profileModal) {
        profileModal.classList.remove('hidden');
        profileModal.style.display = 'flex';
      }
    };

    btnOpenProfile?.addEventListener('click', openProfileHandler);
    document.getElementById('menuItemProfile')?.addEventListener('click', openProfileHandler);

    closeProfileModal?.addEventListener('click', () => {
      profileModal.classList.add('hidden');
      profileModal.style.display = 'none';
    });

    cardFlipScene?.addEventListener('click', () => {
      cardFlipScene.classList.toggle('is-flipped');
    });

    btnAppExit?.addEventListener('click', () => {
      if (confirm("Are you sure you want to exit the application?")) {
        window.close();
        window.location.href = "about:blank";
      }
    });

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
            // Continuous live stroke; no white dashed overlay.
            roughCtx.lineWidth = roughDrawStroke.size;
            roughCtx.stroke();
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

      // Geometry defaults now contrast with the selected board paper. Previously,
      // every shape defaulted to black, nearly invisible on the dark grid.
      const geometryTools = [
        'line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon',
        'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'
      ];
      const geometryInk = darkCanvas ? '#F8FAFC' : '#111827';
      geometryTools.forEach(tool => { toolColors[tool] = geometryInk; });

      if (['pen','formula','marker','highlighter','chinese','textpen','glitter','line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(currentTool)) {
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
        populateProfileCard();
        const profileModal = document.getElementById('profileModal');
        if (profileModal) {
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
            window.OpenXExport?.pdf?.(); 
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

    // Pointer sampling hot-path: cache the canvas rect for the active stroke.
    // getBoundingClientRect() can trigger layout work on high-frequency stylus input.
    let activeCanvasRect = null;

    function refreshActiveCanvasRect() {
      activeCanvasRect = canvas.getBoundingClientRect();
      return activeCanvasRect;
    }

    function getCoordinates(clientX, clientY) {
      const rect = activeCanvasRect || canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return infinityCanvasEnabled ? screenToWorld(sx, sy) : { x: sx, y: sy };
    }

    function syncCurrentPage() {
      // Keep a real, loaded Image reference for the active page. JSON.stringify(Image)
      // turns it into {}, and drawImage({}, ...) throws while opening the export picker.
      pagesData[currentPageIndex].shapes = shapes.map(shape => {
        if (shape && shape.tool === 'image') {
          const source = isCanvasImageReady(shape.imgObj) ? shape.imgObj : null;
          return { ...shape, imgObj: source };
        }
        // DOM video elements should never be serialized into an invalid object.
        if (shape && shape.tool === 'video') {
          const copy = JSON.parse(JSON.stringify({ ...shape, videoObj: null }));
          return { ...copy, videoObj: null };
        }
        return JSON.parse(JSON.stringify(shape));
      });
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
            if (['pen', 'formula', 'highlighter', 'marker', 'glitter', 'textpen', 'chinese'].includes(toolName)) groupBtn = document.getElementById('btnStylusGroup');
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
    // Magic Pen renderer: smooth continuous ink plus sparse sparkle glints.
    // The old white dashed overlay made the stroke look stitched or broken.
    function paintMagicSparkle(targetCtx, x, y, radius) {
      targetCtx.save();
      targetCtx.globalAlpha = 0.9;
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.fillStyle = '#fff7ff';
      targetCtx.shadowColor = '#f5d0fe';
      targetCtx.shadowBlur = Math.max(2, radius * 1.6);
      targetCtx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / 4;
        const r = i % 2 === 0 ? radius : radius * 0.22;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) targetCtx.moveTo(px, py); else targetCtx.lineTo(px, py);
      }
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.restore();
    }

    function drawMagicPenSparkles(targetCtx, pts, size) {
      if (!pts || pts.length < 2) return;
      const spacing = Math.max(22, (Number(size) || 4) * 4.5);
      const radius = Math.max(1.5, Math.min(2.7, (Number(size) || 4) * 0.55));
      let travelled = 0;
      let nextSparkle = spacing;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const dx = b.x - a.x, dy = b.y - a.y;
        const segmentLength = Math.hypot(dx, dy);
        if (!Number.isFinite(segmentLength) || segmentLength < 0.001) continue;
        while (nextSparkle <= travelled + segmentLength) {
          const t = (nextSparkle - travelled) / segmentLength;
          paintMagicSparkle(targetCtx, a.x + dx * t, a.y + dy * t, radius);
          nextSparkle += spacing;
        }
        travelled += segmentLength;
      }
    }

    function drawMagicPenStroke(targetCtx, pts, size, color) {
      if (!targetCtx || !pts || !pts.length) return;
      const width = Math.max(1, Number(size) || 4);
      const ink = color || '#a855f7';
      targetCtx.save();
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.globalAlpha = 1;
      targetCtx.strokeStyle = ink;
      targetCtx.fillStyle = ink;
      targetCtx.lineWidth = width;
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      targetCtx.shadowColor = ink;
      targetCtx.shadowBlur = Math.min(5, Math.max(1, width * 0.65));
      if (pts.length === 1) {
        targetCtx.beginPath();
        targetCtx.arc(pts[0].x, pts[0].y, width / 2, 0, Math.PI * 2);
        targetCtx.fill();
      } else {
        targetCtx.beginPath();
        targetCtx.moveTo(pts[0].x, pts[0].y);
        if (pts.length === 2) targetCtx.lineTo(pts[1].x, pts[1].y);
        else {
          for (let i = 1; i < pts.length - 1; i++) {
            const p = pts[i], n = pts[i + 1];
            targetCtx.quadraticCurveTo(p.x, p.y, (p.x + n.x) / 2, (p.y + n.y) / 2);
          }
          const last = pts[pts.length - 1];
          targetCtx.lineTo(last.x, last.y);
        }
        targetCtx.stroke();
      }
      targetCtx.restore();
      drawMagicPenSparkles(targetCtx, pts, width);
    }

    // Live segments keep the same solid/glowing style while writing. Sparkle
    // spacing carries across pointer events so marks don't bunch up per frame.
    function drawMagicPenLiveSegment(targetCtx, stroke, startIndex, endIndex) {
      const pts = stroke && stroke.points;
      if (!targetCtx || !pts || pts.length < 2 || startIndex > endIndex) return;
      const width = Math.max(1, Number(stroke.size) || 4);
      const ink = stroke.color || '#a855f7';
      targetCtx.save();
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.globalAlpha = 1;
      targetCtx.strokeStyle = ink;
      targetCtx.lineWidth = width;
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      targetCtx.shadowColor = ink;
      targetCtx.shadowBlur = Math.min(5, Math.max(1, width * 0.65));
      targetCtx.beginPath();
      targetCtx.moveTo(pts[startIndex - 1].x, pts[startIndex - 1].y);
      for (let i = startIndex; i <= endIndex; i++) targetCtx.lineTo(pts[i].x, pts[i].y);
      targetCtx.stroke();
      targetCtx.restore();

      const spacing = Math.max(22, width * 4.5);
      const radius = Math.max(1.5, Math.min(2.7, width * 0.55));
      let carry = Number(stroke.magicSparkleTravel) || 0;
      let untilNext = spacing - carry;
      for (let i = startIndex; i <= endIndex; i++) {
        const a = pts[i - 1], b = pts[i];
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        if (!Number.isFinite(len) || len < 0.001) continue;
        while (untilNext <= len) {
          const t = untilNext / len;
          paintMagicSparkle(targetCtx, a.x + dx * t, a.y + dy * t, radius);
          untilNext += spacing;
        }
        untilNext -= len;
      }
      stroke.magicSparkleTravel = (spacing - untilNext) % spacing;
    }

    function isCanvasImageReady(source) {
      if (!source || typeof source !== 'object') return false;
      // HTMLImageElement
      if (typeof source.naturalWidth === 'number') {
        return source.complete === true && source.naturalWidth > 0 && source.naturalHeight > 0;
      }
      // HTMLCanvasElement / OffscreenCanvas / ImageBitmap-like sources
      if (typeof source.width === 'number' && typeof source.height === 'number') {
        return source.width > 0 && source.height > 0 && source.constructor?.name !== 'Object';
      }
      // HTMLVideoElement
      if (typeof source.videoWidth === 'number') {
        return source.readyState >= 2 && source.videoWidth > 0 && source.videoHeight > 0;
      }
      return false;
    }

    async function loadImageForPdf(shape) {
      if (!shape || shape.tool !== 'image') return shape;
      if (isCanvasImageReady(shape.imgObj)) return shape;
      if (typeof shape.imgSrc !== 'string' || !shape.imgSrc) return { ...shape, imgObj: null };

      const image = new Image();
      image.decoding = 'async';
      return new Promise(resolve => {
        let settled = false;
        const finish = (loaded) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          resolve({ ...shape, imgObj: loaded && isCanvasImageReady(image) ? image : null });
        };
        const timeoutId = setTimeout(() => finish(false), 10000);
        image.onload = () => finish(true);
        image.onerror = () => finish(false);
        image.src = shape.imgSrc;
        if (image.complete) finish(image.naturalWidth > 0);
      });
    }

    function renderShapesToCanvas(targetCtx, pageShapes, scaleMultiplier, width, height) {
      targetCtx.save();
      drawBackground(targetCtx, width, height);
      targetCtx.scale(scaleMultiplier, scaleMultiplier);
      
      pageShapes.forEach(stroke => {
        if (['image', 'text', 'line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
          targetCtx.save();
          if (stroke.tool === 'image') {
        // Page snapshots created by older builds can contain imgObj: {}. Skip those
        // safely; PDF export separately reloads the image from imgSrc before rendering.
        if (isCanvasImageReady(stroke.imgObj)) {
          targetCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
        }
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
        if (['pen', 'formula', 'marker', 'highlighter', 'eraser', 'glitter', 'textpen', 'chinese'].includes(stroke.tool)) {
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
              drawMagicPenStroke(inkCtx, pts, stroke.size, stroke.color);
            } else if (stroke.tool === 'marker') {
                drawRainbowStroke(inkCtx, stroke.points, stroke.size);
            } else {
                inkCtx.stroke();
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

    // PDF export implementation is exposed as a direct action because the current
    // UI does not contain a real #btnExportPDF element. Older integrations can
    // still use that button if one is added later.
    function exportPdfDocument() {
      if (!window.jspdf || typeof window.jspdf.jsPDF !== 'function') {
        alert('PDF export library did not load. Check your internet connection and reload OpenX Smartboard.');
        console.error('[OpenX PDF] window.jspdf.jsPDF is unavailable.');
        return;
      }

      try {
        openPagePicker(async (exportIndices) => {
          // Ask the browser for a real file destination while this callback is still
          // running directly from the user's Export Selected click. A real file
          // handle avoids silent/blocked synthetic downloads in Chromium/PWA setups.
          let fileName = 'smartboard-document.pdf';
          let saveHandle = null;
          if (typeof window.showSaveFilePicker === 'function') {
            try {
              saveHandle = await window.showSaveFilePicker({
                suggestedName: fileName,
                types: [{ description: 'PDF document', accept: { 'application/pdf': ['.pdf'] } }]
              });
              fileName = saveHandle.name || fileName;
            } catch (pickerError) {
              if (pickerError && pickerError.name === 'AbortError') return;
              console.warn('[OpenX PDF] Native save picker unavailable; falling back to browser download.', pickerError);
            }
          }

          // Safari/WebViews and browsers without File System Access API use the
          // existing name prompt followed by a Blob download fallback.
          if (!saveHandle) {
            let promptedName = prompt('Enter a file name for your PDF:', 'smartboard-document');
            if (promptedName === null) return;
            promptedName = promptedName.trim();
            if (!promptedName) {
              alert('Please enter a file name for the PDF.');
              return;
            }
            fileName = promptedName;
            if (!/\.pdf$/i.test(fileName)) fileName += '.pdf';
          }

          const loader = document.getElementById('export-loader');
          if (loader) {
            loader.style.display = 'flex';
            loader.setAttribute('aria-live', 'polite');
          }

          try {
            // Give the busy overlay a frame to paint before doing canvas work.
            await new Promise(resolve => requestAnimationFrame(() => resolve()));

            const { jsPDF } = window.jspdf;
            const maxExportWidth = 2560;
            const cssW = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1280);
            const cssH = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 720);
            const dpr = Math.max(1, window.devicePixelRatio || 1);
            const exportScale = Math.max(0.25, Math.min(dpr, maxExportWidth / cssW));
            const exportWidth = Math.max(1, Math.round(cssW * exportScale));
            const exportHeight = Math.max(1, Math.round(cssH * exportScale));
            const pdf = new jsPDF('landscape', 'px', [exportWidth, exportHeight]);
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = exportWidth;
            tempCanvas.height = exportHeight;
            const tCtx = tempCanvas.getContext('2d', { alpha: false });
            if (!tCtx) throw new Error('The browser could not create a canvas for PDF export.');

            let pageCount = 0;
            for (const pageIdx of exportIndices) {
              const page = pagesData[pageIdx];
              if (!page || !Array.isArray(page.shapes)) continue;

              // Hydrate image shapes because snapshots from older versions may only
              // retain imgSrc and an empty imgObj. This prevents drawImage errors.
              const exportShapes = await Promise.all(page.shapes.map(shape => loadImageForPdf(shape)));
              tCtx.setTransform(1, 0, 0, 1, 0, 0);
              tCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
              renderShapesToCanvas(tCtx, exportShapes, exportScale, exportWidth, exportHeight);

              let imgData;
              try {
                imgData = tempCanvas.toDataURL('image/jpeg', 0.92);
              } catch (canvasError) {
                throw new Error('The page contains an image the browser cannot export. Re-insert the image and try again. ' + (canvasError?.message || ''));
              }
              if (pageCount > 0) pdf.addPage([exportWidth, exportHeight], 'landscape');
              pdf.addImage(imgData, 'JPEG', 0, 0, exportWidth, exportHeight, undefined, 'FAST');
              pageCount += 1;
            }

            if (!pageCount) throw new Error('No valid pages were selected for export.');
            const pdfBlob = pdf.output('blob');
            if (!(pdfBlob instanceof Blob) || pdfBlob.size < 100) {
              throw new Error('The PDF was generated but its file data is empty.');
            }

            if (saveHandle) {
              // Save into the exact file selected by the user, rather than relying
              // on a background-triggered browser download.
              const writable = await saveHandle.createWritable();
              try {
                await writable.write(pdfBlob);
                await writable.close();
              } catch (writeError) {
                try { await writable.abort(); } catch (_) {}
                throw writeError;
              }
              console.info(`[OpenX PDF] Saved file: ${fileName} (${pageCount} page(s), ${pdfBlob.size} bytes).`);
              alert(`PDF saved successfully: ${fileName}`);
            } else {
              // Fallback for browsers without a native save-file picker.
              const downloadUrl = URL.createObjectURL(pdfBlob);
              const downloadLink = document.createElement('a');
              downloadLink.href = downloadUrl;
              downloadLink.download = fileName;
              downloadLink.style.display = 'none';
              downloadLink.setAttribute('aria-hidden', 'true');
              document.body.appendChild(downloadLink);
              downloadLink.click();
              downloadLink.remove();
              // Keep the object URL alive long enough for the browser to start the download.
              setTimeout(() => URL.revokeObjectURL(downloadUrl), 60000);
              console.info(`[OpenX PDF] Download requested: ${fileName} (${pageCount} page(s), ${pdfBlob.size} bytes).`);
            }
          } catch (error) {
            console.error('[OpenX PDF] Export failed:', error);
            alert(`PDF export failed: ${error?.message || 'Unable to create the file.'}`);
          } finally {
            if (loader) loader.style.display = 'none';
          }
        });
      } catch (error) {
        console.error('[OpenX PDF] Could not open the page selector:', error);
        alert(`Could not open PDF export: ${error?.message || 'Please reload OpenX Smartboard and try again.'}`);
      }
    }

    window.OpenXExport = window.OpenXExport || {};
    window.OpenXExport.pdf = exportPdfDocument;
    document.getElementById('btnExportPDF')?.addEventListener('click', exportPdfDocument);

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
        // AFTER:
if (cluster.length >= 3) {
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
      if (['rect','image','video','text','formula','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(shape.tool)) {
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
      const strokeTools = new Set(['pen','formula','marker','highlighter','glitter','textpen','chinese']);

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
        const padding = ['pen','formula','marker','highlighter','glitter','textpen','chinese','line'].includes(s.tool) ? 15 : 0;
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
      const dpr = window.devicePixelRatio || 1;
      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      // Background is always screen-space so it covers the whole visible display.
      bgCtx.save();
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.clearRect(0, 0, viewportW, viewportH);
      if (infinityCanvasEnabled) drawInfiniteBackground(bgCtx, viewportW, viewportH);
      else drawBackground(bgCtx, viewportW, viewportH);
      bgCtx.restore();

      // All board objects are world-space. In Infinity mode the viewport transform
      // is applied here; in normal mode it is simply the identity viewport.
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, viewportW, viewportH);
      ctx.restore();

      const z = infinityCanvasEnabled ? infinityZoom : 1;
      const px = infinityCanvasEnabled ? infinityPanX : 0;
      const py = infinityCanvasEnabled ? infinityPanY : 0;
      const worldTransform = [dpr * z, 0, 0, dpr * z, dpr * px, dpr * py];
      bgCtx.setTransform(...worldTransform);
      ctx.setTransform(...worldTransform);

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
        else if (['pen', 'formula', 'marker', 'highlighter', 'eraser', 'glitter', 'textpen', 'chinese'].includes(stroke.tool)) {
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
              drawMagicPenStroke(ctx, stroke.points, stroke.size, stroke.color);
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

          // 4 Corners + 2 Vertical (Top/Bottom) + 2 Horizontal (Left/Right)
          const allHandles = [
            [minX, minY], // Upper-left
            [maxX, minY], // Upper-right
            [minX, maxY], // Lower-left
            [maxX, maxY], // Lower-right
            [midX, minY], // Vertical (top edge)
            [midX, maxY], // Vertical (bottom edge)
            [minX, midY], // Horizontal (left edge)
            [maxX, midY]  // Horizontal (right edge)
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

      // Restore the live drawing transform after all retained objects are rendered.
      setViewportTransforms();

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
            else if (['rect', 'image', 'text', 'formula', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(s.tool)) {
                sx1 = s.x; sy2 = s.y + (s.h || 40);
            } else if (s.points && s.points.length > 0) {
                sx1 = s.points[0].x; sy2 = s.points[0].y;
                s.points.forEach(p => { sx1 = Math.min(sx1, p.x); sy2 = Math.max(sy2, p.y); });
            }
            if (sx1 !== undefined) minX = Math.min(minX, sx1);
            if (sy2 !== undefined) maxY = Math.max(maxY, sy2);
          });
          
          if (minX !== Infinity) {
            const menuPoint = worldToScreen(minX, maxY);
            menu.style.display = 'flex';
            menu.style.left = `${menuPoint.x}px`;
            menu.style.top = `${menuPoint.y + 20}px`;
          } else {
            menu.style.display = 'none';
          }
        } else {
          menu.style.display = 'none';
        }
      }
    }

    function renderDraftLayer() {
      // Repaint the live shape/highlighter preview for the whole pointer hold,
      // even if the browser coalesces events and a repaint flag is missed.
      const hasLiveDraftPreview = Array.from(activePointers.values()).some(stroke =>
        !stroke.isInvalidated && (
          stroke.tool === 'highlighter' ||
          stroke.tool === 'glitter' ||
          ['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)
        )
      );
      if (needsDraftRender || hasLiveDraftPreview) {
        const dpr = window.devicePixelRatio || 1;
        const z = infinityCanvasEnabled ? infinityZoom : 1;
        const px = infinityCanvasEnabled ? infinityPanX : 0;
        const py = infinityCanvasEnabled ? infinityPanY : 0;
        draftCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draftCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        draftCtx.setTransform(dpr * z, 0, 0, dpr * z, dpr * px, dpr * py);
        
        activePointers.forEach(stroke => {
          if (!stroke.isInvalidated) {
        if (stroke.tool === 'glitter') {
          // Rebuild Magic Pen on the transparent draft canvas every frame using the
          // same renderer as the committed stroke. Sparkles therefore follow the
          // pointer during the stroke instead of appearing only on pointer-up.
          const pts = stroke.points || [];
          if (pts.length > 0) drawMagicPenStroke(draftCtx, pts, stroke.size, stroke.color);
        } else if (stroke.tool === 'highlighter') {
          // Render the complete preview on the draft layer each animation frame.
          // This avoids mixing incremental pixels with a layer that is cleared and
          // rebuilt, and guarantees the newest pointer sample is visible.
          const pts = stroke.points || [];
          if (pts.length > 0) {
            draftCtx.save();
            draftCtx.globalCompositeOperation = 'source-over';
            draftCtx.globalAlpha = 0.60;
            draftCtx.lineCap = 'round';
            draftCtx.lineJoin = 'round';
            draftCtx.strokeStyle = stroke.color || '#eab308';
            draftCtx.lineWidth = stroke.size || 16;
            draftCtx.beginPath();
            draftCtx.moveTo(pts[0].x, pts[0].y);
            if (pts.length === 2) {
              draftCtx.lineTo(pts[1].x, pts[1].y);
            } else if (pts.length > 2) {
              for (let i = 1; i < pts.length - 1; i++) {
                const midX = (pts[i].x + pts[i + 1].x) / 2;
                const midY = (pts[i].y + pts[i + 1].y) / 2;
                draftCtx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
              }
              const last = pts[pts.length - 1];
              draftCtx.lineTo(last.x, last.y);
            }
            draftCtx.stroke();
            draftCtx.restore();
          }
            } else if (['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
              draftCtx.save();
              draftCtx.lineCap = 'round';
              draftCtx.lineJoin = 'round';

              const pts = stroke.points || [];
              if (pts.length >= 2) {
                const first = pts[0];
                const last = pts[pts.length - 1];
                const previewShape = { tool: stroke.tool, x1: first.x, y1: first.y, x2: last.x, y2: last.y };
                const bg = (typeof currentBgColor === 'string' ? currentBgColor : '#121212').replace('#', '');
                const normalizedBg = bg.length === 3 ? bg.split('').map(ch => ch + ch).join('') : bg;
                const r = parseInt(normalizedBg.slice(0, 2), 16) || 18;
                const g = parseInt(normalizedBg.slice(2, 4), 16) || 18;
                const b = parseInt(normalizedBg.slice(4, 6), 16) || 18;
                const brightness = (r * 299 + g * 587 + b * 114) / 1000;

                // Contrast halo keeps the in-progress outline visible even when
                // the selected shape ink color is close to the current paper.
                draftCtx.globalAlpha = 0.72;
                draftCtx.strokeStyle = brightness < 130 ? '#FFFFFF' : '#111827';
                draftCtx.lineWidth = Math.max(2, Number(stroke.size) || 3) + 2.5;
                drawShapePath(draftCtx, previewShape);

                draftCtx.globalAlpha = 1;
                draftCtx.strokeStyle = stroke.color || (brightness < 130 ? '#F8FAFC' : '#111827');
                draftCtx.lineWidth = Math.max(1, Number(stroke.size) || 3);
                drawShapePath(draftCtx, previewShape);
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
        setViewportTransforms();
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
        // Recognized Formula Objects are regular OpenX objects; erase them by bounds.
        if (shape.tool === 'formula' && shape.source === 'formula-pen' && !shape.points) {
          const b = getShapeBounds(shape);
          if (b && x >= b.minX - radius && x <= b.maxX + radius && y >= b.minY - radius && y <= b.maxY + radius) return;
          nextShapes.push(shape);
          return;
        }

        if (!['pen', 'formula', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(shape.tool) || !shape.points) {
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

    function commitActiveStrokesBeforeInfinityPan() {
      let committed = false;
      activePointers.forEach((stroke) => {
        if (stroke.isInvalidated || !Array.isArray(stroke.points) || stroke.points.length < 2) return;
        if (['pen', 'formula', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(stroke.tool)) {
          const committedShape = {
            tool: stroke.tool,
            points: [...stroke.points],
            color: stroke.color,
            size: stroke.size,
            isPalm: false
          };
          shapes.push(committedShape);
          if (stroke.tool === 'formula' && typeof window.__openxQueueFormulaRecognition === 'function') {
            window.__openxQueueFormulaRecognition(committedShape);
          }
          committed = true;
        }
      });
      activePointers.clear();
      if (committed) {
        saveState();
        syncCurrentPage();
      }
      needsDraftRender = true;
      redrawBoard();
    }

    // Low-latency live ink renderer. During input we draw only the newly sampled
    // segment. The complete smoothed path is rebuilt once when the stroke commits.
    function renderLiveInkSegment(stroke, fromIndex) {
      if (!stroke || stroke.isInvalidated || stroke.points.length < 2) return;
      const pts = stroke.points;
      const start = Math.max(1, fromIndex || 1);
      const end = pts.length - 1;
      if (start > end) return;

      const targetCtx = stroke.tool === 'highlighter' ? draftCtx : ctx;
      if (!targetCtx) return;
      if (stroke.tool === 'glitter') {
        drawMagicPenLiveSegment(targetCtx, stroke, start, end);
        return;
      }

      targetCtx.save();
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.globalAlpha = stroke.tool === 'highlighter' ? 0.35 : 1;
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      targetCtx.lineWidth = stroke.size;
      targetCtx.strokeStyle = stroke.color || '#000000';
      targetCtx.beginPath();
      const first = pts[start - 1];
      targetCtx.moveTo(first.x, first.y);
      for (let i = start; i <= end; i++) targetCtx.lineTo(pts[i].x, pts[i].y);
      targetCtx.stroke();
      targetCtx.restore();
    }

    function renderLiveChineseSegment(stroke, fromIndex) {
      if (!stroke || stroke.isInvalidated || stroke.points.length < 2) return;
      const pts = stroke.points;
      const start = Math.max(1, fromIndex || 1);
      if (start >= pts.length) return;

      ctx.save();
      ctx.strokeStyle = stroke.color || '#000000';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = start; i < pts.length; i++) {
        const p1 = pts[i - 1];
        const p2 = pts[i];
        const distance = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        let width = 30 / ((distance / 16) + 1.5) + 2;
        width = Math.max(2, Math.min(40, width)) * (stroke.size / 10);
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    canvas.addEventListener('pointerdown', (e) => {
      // --- MULTITOUCH TOGGLE FIX ---
      if (!isMultitouchEnabled && !e.isPrimary) {
        return;
      }
      
      e.preventDefault();
      closePopovers();
      refreshActiveCanvasRect();

      // Infinity Canvas navigation is TOUCH-ONLY and requires exactly two
      // fingers. Mouse/stylus never starts an Infinity pan/zoom gesture.
      if (infinityCanvasEnabled && e.pointerType === 'touch') {
        infinityPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (infinityPointers.size === 2) {
          commitActiveStrokesBeforeInfinityPan();
          try { canvas.setPointerCapture(e.pointerId); } catch(err) {}
          beginInfinityTwoFingerGesture();
          return;
        }

        // A third touch never affects the viewport.
        if (infinityPointers.size > 2) return;
      }
       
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
      } else if (stroke && !stroke.isInvalidated && ['pen', 'formula', 'marker', 'textpen', 'chinese'].includes(tool)) {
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
      // touch-action:none already prevents browser gestures; avoid preventDefault()
      // on every high-frequency stylus sample.

      if (infinityCanvasEnabled && e.pointerType === 'touch' && infinityPointers.has(e.pointerId)) {
        infinityPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (infinityPointers.size >= 2) {
          updateInfinityTwoFingerGesture();
          return;
        }
      }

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
              if (['rect', 'circle', 'image', 'video', 'text', 'formula', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(selectedShape.tool)) {
                selectedShape.x += dx;
                selectedShape.y += dy;
              } else if (selectedShape.tool === 'line') {
                selectedShape.x1 += dx; selectedShape.y1 += dy;
                selectedShape.x2 += dx; selectedShape.y2 += dy;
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

      if (!activePointers.has(e.pointerId)) return;

      const stroke = activePointers.get(e.pointerId);
      const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const renderFrom = Math.max(1, stroke.lastRenderedIndex || 1);

      for (let i = 0; i < events.length; i++) {
        const evt = events[i];
        stroke.points.push(getCoordinates(evt.clientX, evt.clientY));
      }

      if (activePointers.size >= 3 || activeErasers.size > 0) processEraserClusters();

      if (!stroke.isInvalidated) {
        if (stroke.tool === 'glitter') {
          // Keep the full Magic Pen stroke in the draft layer while writing so its
          // sparkle pattern and smoothed ink are visible continuously.
          needsDraftRender = true;
          stroke.lastRenderedIndex = stroke.points.length;
        } else if (stroke.tool === 'eraser') {
          const newest = stroke.points[stroke.points.length - 1];
          eraseNormalAlongPath(stroke.lastErasePoint, newest, stroke.size);
          stroke.lastErasePoint = { ...newest };
          stroke.didErase = true;
          showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
          redrawBoard();
          stroke.lastRenderedIndex = stroke.points.length;
        } else if (stroke.tool === 'chinese') {
          renderLiveChineseSegment(stroke, renderFrom);
          stroke.lastRenderedIndex = stroke.points.length;
        } else if (stroke.tool === 'highlighter') {
          // The draft layer owns the complete preview; update it on the next RAF.
          needsDraftRender = true;
          stroke.lastRenderedIndex = stroke.points.length;
        } else if (['pen', 'formula', 'marker', 'textpen'].includes(stroke.tool)) {
          // Low-latency incremental rendering for ink tools drawing directly on board.
          renderLiveInkSegment(stroke, renderFrom);
          stroke.lastRenderedIndex = stroke.points.length;
        } else if (['line', 'rect', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(stroke.tool)) {
          // Request a draft-layer repaint so the shape preview is visible before pointer-up.
          needsDraftRender = true;
        }
      }
    });

    function handlePointerEnd(e) {
      e.preventDefault();

      if (infinityCanvasEnabled && infinityPointers.has(e.pointerId)) {
        const wasGesture = !!infinityGesture || infinityPointers.size >= 2;
        infinityPointers.delete(e.pointerId);
        if (infinityPointers.size < 2) {
          infinityGesture = null;
          document.body.classList.remove('infinity-panning');
        }
        // A two-finger navigation gesture is not a drawing stroke. A normal
        // one-finger touch must continue through the normal stroke finalizer.
        if (wasGesture && e.pointerType === 'touch') {
          try { canvas.releasePointerCapture(e.pointerId); } catch(err) {}
          return;
        }
      }
       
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

        if (['pen', 'formula', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(stroke.tool) && stroke.points.length >= 2) {
          const newShape = {
            tool: stroke.tool,
            points: [...stroke.points],
            color: stroke.color,
            size: stroke.size,
            isPalm: false 
          };
          shapes.push(newShape);
          redrawBoard();
          if (stroke.tool === 'formula' && typeof window.__openxQueueFormulaRecognition === 'function') {
            window.__openxQueueFormulaRecognition(newShape);
          }
          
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
      if (activePointers.size === 0) activeCanvasRect = null;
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

    // Infinity Canvas viewport is controlled exclusively by the two-finger
    // touch gesture. Mouse-wheel zoom is intentionally disabled.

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

