/* OpenX Smartboard — Circle and Go module
 * Uses existing OpenX board layers and visible DOM media.
 * Supports AI visual explanations, exact step-by-step math solving with KaTeX symbols,
 * and related educational images.
 * Does not modify underlying Smartboard strokes or page data.
 */
(() => {
  'use strict';

  const ENDPOINT = 'https://api.openclase.com/api/analyze';
  const GOOGLE_CSE_ID = '972fce0209db941c2';
  const MIN_POINTS = 12;
  const MIN_SELECTION_SIZE = 18;
  const MAX_IMAGE_SIDE = 1024;
  const MAX_IMAGE_PIXELS = 1024 * 1024;

  const style = document.createElement('style');
  style.textContent = `
    #openxSmartCircleOverlay{position:fixed;inset:0;width:100vw;height:100vh;z-index:4;pointer-events:none;touch-action:none;will-change:contents}
    .openx-smart-circle-tool[aria-pressed="true"]{background:#dbeafe!important;color:#123c70!important;outline:2px solid #3b82f6;outline-offset:1px;box-shadow:0 0 0 3px rgba(59,130,246,.18),0 4px 14px rgba(15,23,42,.25)!important}
    .openx-smart-circle-tool[aria-pressed="true"] .tool-label{font-weight:800}
    #openxCircleModeBadge{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:10002;display:none;align-items:center;gap:9px;padding:10px 14px;border:1px solid rgba(96,165,250,.75);border-radius:10px;background:rgba(10,22,40,.94);color:#eaf4ff;font:600 13px/1.35 system-ui,sans-serif;box-shadow:0 10px 30px #0003;pointer-events:none;max-width:calc(100vw - 24px);text-align:center}
    #openxCircleModeBadge.is-visible{display:flex}
    #openxCircleModeBadge .dot{width:8px;height:8px;flex:0 0 8px;border-radius:50%;background:#60a5fa;box-shadow:0 0 0 4px #60a5fa22}
    #openxCirclePanel{position:fixed;inset:0 0 0 auto;width:min(440px,100vw);height:100dvh;z-index:100030;display:flex;flex-direction:column;background:rgba(10,15,27,.97);color:#eef4ff;border-left:1px solid rgba(148,163,184,.28);box-shadow:-20px 0 55px rgba(0,0,0,.35);transform:translateX(105%);transition:transform .24s ease;backdrop-filter:blur(18px);font-family:Inter,system-ui,sans-serif}
    #openxCirclePanel.is-open{transform:translateX(0)}
    #openxCirclePanel *{box-sizing:border-box}
    #openxCirclePanel .oc-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 18px;border-bottom:1px solid rgba(148,163,184,.2);background:#101a2b}
    #openxCirclePanel .oc-title{font-size:17px;font-weight:800;letter-spacing:.01em;margin:0;color:#f8fafc}
    #openxCirclePanel .oc-subtitle{font-size:11px;color:#9fb0c8;margin-top:4px}
    #openxCirclePanel .oc-close{border:1px solid #42516a;background:#1c2a3f;color:#e2e8f0;border-radius:8px;width:36px;height:36px;font-size:22px;cursor:pointer}
    #openxCirclePanel .oc-body{padding:20px;overflow-y:auto;overflow-x:hidden;flex:1;min-height:0;font-size:14px;line-height:1.65;touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
    #openxCirclePanel .oc-status{color:#bfdbfe;background:#14253d;border:1px solid #2d4d76;border-radius:10px;padding:12px;margin-bottom:18px;font-size:13px}
    #openxCirclePanel .oc-loader{display:flex;align-items:center;gap:10px;color:#cbd5e1}
    #openxCirclePanel .oc-spinner{width:18px;height:18px;border:2px solid #334155;border-top-color:#60a5fa;border-radius:50%;animation:ocSpin .8s linear infinite;flex:0 0 18px}
    @keyframes ocSpin{to{transform:rotate(360deg)}}
    #openxCirclePanel h1,#openxCirclePanel h2,#openxCirclePanel h3{color:#f8fafc;margin:1.2em 0 .5em;line-height:1.3}
    #openxCirclePanel h1{font-size:1.35em}#openxCirclePanel h2{font-size:1.15em}#openxCirclePanel h3{font-size:1.02em}
    #openxCirclePanel p{margin:.65em 0;color:#d4deeb}#openxCirclePanel ul,#openxCirclePanel ol{padding-left:1.4em;color:#d4deeb}#openxCirclePanel li{margin:.35em 0}
    #openxCirclePanel strong{color:#93c5fd}#openxCirclePanel code{background:#1e293b;padding:2px 5px;border-radius:4px}
    #openxCirclePanel .katex{color:#f8fafc;font-size:1.08em}
    #openxCirclePanel .katex-display{margin:.85em 0;padding:10px 12px;background:rgba(30,41,59,.65);border:1px solid rgba(148,163,184,.2);border-radius:10px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch}
    #openxCirclePanel .katex-display > .katex{font-size:1.15em}
    #openxCirclePanel .oc-images{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
    #openxCirclePanel .oc-image{display:block;min-width:0;border:1px solid #334155;border-radius:9px;overflow:hidden;background:#111c2d;color:#dbeafe;text-decoration:none}
    #openxCirclePanel .oc-image img{display:block;width:100%;height:135px;object-fit:cover;background:#0f172a}
    #openxCirclePanel .oc-image span{display:block;padding:7px;font-size:11px;line-height:1.4;max-height:48px;overflow:hidden}
    #openxCirclePanel .oc-btn{border:1px solid #3b82f6;background:#17365f;color:#eff6ff;padding:8px 11px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer}
    #openxCirclePanel .oc-error{border:1px solid #7f1d1d;background:#2a151b;color:#fecaca;padding:12px;border-radius:9px;white-space:pre-wrap;overflow-wrap:anywhere}
    @media(max-width:520px){#openxCirclePanel{width:100vw}#openxCircleModeBadge{top:8px;font-size:12px;padding:8px 10px}}
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('canvas');
  overlay.id = 'openxSmartCircleOverlay';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(overlay);
  const overlayCtx = overlay.getContext('2d');

  const badge = document.createElement('div');
  badge.id = 'openxCircleModeBadge';
  badge.innerHTML = '<span class="dot"></span><span>Smart Circle active — circle a math problem, note, or diagram</span>';
  document.body.appendChild(badge);

  const panel = document.createElement('aside');
  panel.id = 'openxCirclePanel';
  panel.setAttribute('aria-label', 'Smart Circle AI analysis');
  panel.setAttribute('aria-live', 'polite');
  panel.innerHTML = `
    <header class="oc-head">
      <div>
        <h2 class="oc-title">Smart Circle</h2>
        <div class="oc-subtitle">Math solver, AI explanation &amp; images</div>
      </div>
      <button class="oc-close" type="button" aria-label="Close results">×</button>
    </header>
    <div style="padding: 10px 18px; border-bottom: 1px solid rgba(148,163,184,.2); background: rgba(16, 26, 43, 0.5);">
        <button id="oc-draw-again" style="width: 100%;" class="oc-btn">
            <i class="fa-solid fa-crop-simple mr-2"></i> Draw Another Circle
        </button>
    </div>
    <div class="oc-body">
      <div class="oc-status">Circle a math problem, handwritten note, formula, diagram, or image on your OpenX canvas to solve or analyze it.</div>
    </div>
  `;
  document.body.appendChild(panel);

  const panelBody = panel.querySelector('.oc-body');
  const drawAgainBtn = panel.querySelector('#oc-draw-again');

  let active = false;
  let activePointerId = null;
  let points = [];
  let loading = false;
  let requestSequence = 0;
  let animationId = 0;
  let googleCseLoadPromise = null;

  drawAgainBtn.addEventListener('click', () => {
    requestSequence++;
    loading = false;
    activePointerId = null;
    clearOverlay();
    hidePanel();
    panelBody.innerHTML = '<div class="oc-status">Ready. Draw a new circle around the content you want to analyze.</div>';
    overlay.style.display = 'block';
    active = true;
  });

  function resizeOverlay() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    overlay.width = Math.round(window.innerWidth * dpr);
    overlay.height = Math.round(window.innerHeight * dpr);
    overlay.style.width = `${window.innerWidth}px`;
    overlay.style.height = `${window.innerHeight}px`;
    overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (points.length) drawSelection(performance.now());
  }

  window.addEventListener('resize', resizeOverlay, { passive: true });
  window.addEventListener('orientationchange', resizeOverlay, { passive: true });
  resizeOverlay();

  function showPanel() {
    panel.classList.add('is-open');
  }

  function hidePanel() {
    panel.classList.remove('is-open');
  }

  function cancelAndDeactivate() {
    requestSequence++;
    loading = false;
    activePointerId = null;
    setActive(false);
    hidePanel();
    panelBody.innerHTML =
      '<div class="oc-status">Smart Circle is off. Your canvas is ready for normal drawing.</div>';
  }

  function clearOverlay() {
    cancelAnimationFrame(animationId);
    if (typeof stopBracketAnimation === 'function') {
      stopBracketAnimation();
    }
    overlayCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    points = [];
  }

  function setActive(value) {
    active = Boolean(value);

    const circleButton = document.querySelector(
      '#openx-ai-junta-palette [data-ai-action="circle"]'
    );

    if (circleButton) {
      circleButton.setAttribute('aria-pressed', String(active));
      circleButton.classList.toggle('active', active);

      const stateLabel = circleButton.querySelector('small');
      if (stateLabel) {
        stateLabel.textContent = active
          ? 'ACTIVE · CLICK TO EXIT'
          : 'SMART CIRCLE';
      }
    }

    badge.classList.toggle('is-visible', active);
    overlay.style.display = active ? 'block' : 'none';

    if (!active) {
      activePointerId = null;
      clearOverlay();
      hidePanel();
    } else {
      if (panelBody.innerHTML.includes('Smart Circle is active') || panelBody.innerHTML.trim() === '') {
        hidePanel();
      }

      if (!panel.classList.contains('is-open')) {
        panelBody.innerHTML = '<div class="oc-status">Smart Circle is active. Your existing canvas is protected. Draw a circle around anything on the board to solve or analyze it.</div>';
      }
    }
  }

  function toggleActive() {
    setActive(!active);
  }

  window.OpenXCircleAndGo = Object.freeze({
    activate: () => setActive(true),
    deactivate: () => setActive(false),
    toggle: toggleActive,
    get active() {
      return active;
    }
  });

  document.addEventListener('openx:circle-and-go-toggle', toggleActive);

  function getBoardLayers() {
    return ['bgBoard', 'board', 'draftBoard']
      .map(id => document.getElementById(id))
      .filter(
        canvas =>
          canvas instanceof HTMLCanvasElement &&
          canvas.width > 0 &&
          canvas.height > 0
      );
  }

  function getBoardViewportRect() {
    const canvases = getBoardLayers();
    if (!canvases.length) return null;

    const rects = canvases
      .map(canvas => canvas.getBoundingClientRect())
      .filter(rect => rect.width > 0 && rect.height > 0);

    if (!rects.length) return null;

    const left = Math.min(...rects.map(rect => rect.left));
    const top = Math.min(...rects.map(rect => rect.top));
    const right = Math.max(...rects.map(rect => rect.right));
    const bottom = Math.max(...rects.map(rect => rect.bottom));

    return {
      left,
      top,
      right,
      bottom,
      width: right - left,
      height: bottom - top
    };
  }

  function isBoardTarget(target, event) {
    if (!(target instanceof Element)) return false;

    // Never intercept touches/clicks on the result panel, badges, toolbars, or popups
    if (target.closest(
      '#openxCirclePanel, #openxCircleModeBadge, .toolbar-container, #openx-ai-junta-palette, .openx-ai-launcher, #openxInstant, #openxStylusModal, #shapes-popover, #moreDropdownMenu, #mainMenuDropdown, #authOverlay'
    )) {
      return false;
    }

    if (target.closest('#board, #bgBoard, #draftBoard')) return true;

    const boardRect = getBoardViewportRect();
    if (!boardRect || !event) return false;

    return (
      event.clientX >= boardRect.left &&
      event.clientX <= boardRect.right &&
      event.clientY >= boardRect.top &&
      event.clientY <= boardRect.bottom
    );
  }

  function getPoint(event) {
    return {
      x: Math.max(0, Math.min(window.innerWidth, event.clientX)),
      y: Math.max(0, Math.min(window.innerHeight, event.clientY))
    };
  }

  function traceSmoothSelectionPath(ctx) {
    if (!points.length) return;

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    if (points.length === 1) {
      ctx.lineTo(points[0].x + 0.01, points[0].y + 0.01);
      return;
    }

    if (points.length === 2) {
      ctx.lineTo(points[1].x, points[1].y);
      return;
    }

    for (let i = 1; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];

      const midX = (current.x + next.x) / 2;
      const midY = (current.y + next.y) / 2;

      ctx.quadraticCurveTo(current.x, current.y, midX, midY);
    }

    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  function drawSelection(timestamp = 0) {
    overlayCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (!points.length) return;

    const pulse = 0.92 + (Math.sin(timestamp * 0.008) + 1) * 0.04;

    overlayCtx.save();
    overlayCtx.lineCap = 'round';
    overlayCtx.lineJoin = 'round';

    traceSmoothSelectionPath(overlayCtx);
    overlayCtx.globalAlpha = pulse;
    overlayCtx.lineWidth = 23;
    overlayCtx.strokeStyle = 'rgba(232, 121, 249, 0.22)';
    overlayCtx.shadowBlur = 24;
    overlayCtx.shadowColor = '#d946ef';
    overlayCtx.stroke();

    traceSmoothSelectionPath(overlayCtx);
    overlayCtx.lineWidth = 13;
    overlayCtx.strokeStyle = 'rgba(168, 85, 247, 0.68)';
    overlayCtx.shadowBlur = 12;
    overlayCtx.shadowColor = '#a855f7';
    overlayCtx.stroke();

    traceSmoothSelectionPath(overlayCtx);
    overlayCtx.lineWidth = 5;
    overlayCtx.strokeStyle = '#ffffff';
    overlayCtx.shadowBlur = 2;
    overlayCtx.shadowColor = 'rgba(255,255,255,.8)';
    overlayCtx.stroke();

    overlayCtx.restore();
  }

  function animateSelection(timestamp) {
    if (activePointerId === null || !active || !points.length) {
      animationId = 0;
      return;
    }

    drawSelection(timestamp);
    animationId = requestAnimationFrame(animateSelection);
  }

  let isBracketAnimating = false;
  let bracketAnimationId = 0;

  function startBracketAnimation(bounds) {
    isBracketAnimating = true;
    let step = 0;

    function render() {
      if (!isBracketAnimating) return;

      overlayCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      overlayCtx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      overlayCtx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      overlayCtx.clearRect(bounds.x, bounds.y, bounds.width, bounds.height);

      const padding = 16;
      const bx = bounds.x - padding;
      const by = bounds.y - padding;
      const bw = bounds.width + padding * 2;
      const bh = bounds.height + padding * 2;

      step += 0.04;
      const bracketLength = Math.min(45, bw / 3, bh / 3);

      const cx = bx + bw / 2;
      const cy = by + bh / 2;

      const gradient = overlayCtx.createConicGradient(step, cx, cy);
      gradient.addColorStop(0, '#4285F4');
      gradient.addColorStop(0.25, '#EA4335');
      gradient.addColorStop(0.5, '#FBBC05');
      gradient.addColorStop(0.75, '#34A853');
      gradient.addColorStop(1, '#4285F4');

      overlayCtx.lineWidth = 7;
      overlayCtx.lineCap = 'round';
      overlayCtx.lineJoin = 'round';
      overlayCtx.strokeStyle = gradient;
      overlayCtx.shadowColor = 'rgba(255, 255, 255, 0.4)';
      overlayCtx.shadowBlur = 12;

      overlayCtx.beginPath();
      overlayCtx.moveTo(bx + bracketLength, by);
      overlayCtx.lineTo(bx, by);
      overlayCtx.lineTo(bx, by + bracketLength);
      overlayCtx.stroke();

      overlayCtx.beginPath();
      overlayCtx.moveTo(bx + bw - bracketLength, by);
      overlayCtx.lineTo(bx + bw, by);
      overlayCtx.lineTo(bx + bw, by + bracketLength);
      overlayCtx.stroke();

      overlayCtx.beginPath();
      overlayCtx.moveTo(bx + bracketLength, by + bh);
      overlayCtx.lineTo(bx, by + bh);
      overlayCtx.lineTo(bx, by + bh - bracketLength);
      overlayCtx.stroke();

      overlayCtx.beginPath();
      overlayCtx.moveTo(bx + bw - bracketLength, by + bh);
      overlayCtx.lineTo(bx + bw, by + bh);
      overlayCtx.lineTo(bx + bw, by + bh - bracketLength);
      overlayCtx.stroke();

      bracketAnimationId = requestAnimationFrame(render);
    }

    render();
  }

  function stopBracketAnimation() {
    isBracketAnimating = false;
    cancelAnimationFrame(bracketAnimationId);
    overlayCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  document.addEventListener('pointerdown', event => {
    if (!active || loading || !isBoardTarget(event.target, event)) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    activePointerId = event.pointerId;
    points = [getPoint(event)];

    try {
      if (event.target.setPointerCapture) {
        event.target.setPointerCapture(event.pointerId);
      }
    } catch (_) {}

    drawSelection(performance.now());
    cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(animateSelection);
  }, true);

  document.addEventListener('pointermove', event => {
    if (!active || activePointerId === null || event.pointerId !== activePointerId) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    const samples = typeof event.getCoalescedEvents === 'function'
      ? event.getCoalescedEvents()
      : [event];

    for (const sample of samples) {
      const next = getPoint(sample);
      const previous = points[points.length - 1];

      if (!previous || Math.hypot(next.x - previous.x, next.y - previous.y) >= 0.75) {
        points.push(next);
      }
    }
  }, true);

  document.addEventListener('pointerup', async event => {
    if (!active || activePointerId === null || event.pointerId !== activePointerId) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    activePointerId = null;

    const selection = points.slice();

    if (selection.length < MIN_POINTS) {
      clearOverlay();
      showInlineStatus('Selection not valid. Please draw a larger circle around the content.');
      return;
    }

    const bounds = getBounds(selection);

    if (bounds.width < MIN_SELECTION_SIZE || bounds.height < MIN_SELECTION_SIZE) {
      clearOverlay();
      showInlineStatus('Selection is too small. Please try again.');
      return;
    }

    clearOverlay();
    await analyzeSelection(bounds);
  }, true);

  document.addEventListener('pointercancel', event => {
    if (activePointerId !== event.pointerId) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    activePointerId = null;
    clearOverlay();

    showInlineStatus(
      'Circle cancelled. Your canvas is unchanged; draw another circle when ready.'
    );
  }, true);

  function showInlineStatus(message) {
    if (!active) return;

    showPanel();
    panelBody.innerHTML = '';

    const box = document.createElement('div');
    box.className = 'oc-status';
    box.textContent = message;

    panelBody.appendChild(box);
  }

  function getBounds(selection) {
    const xs = selection.map(point => point.x);
    const ys = selection.map(point => point.y);
    const padding = 20;

    const left = Math.max(0, Math.floor(Math.min(...xs) - padding));
    const top = Math.max(0, Math.floor(Math.min(...ys) - padding));
    const right = Math.min(window.innerWidth, Math.ceil(Math.max(...xs) + padding));
    const bottom = Math.min(window.innerHeight, Math.ceil(Math.max(...ys) + padding));

    const width = Math.max(0, right - left);
    const height = Math.max(0, bottom - top);

    return {
      x: left,
      y: top,
      width,
      height,
      left,
      top,
      right,
      bottom
    };
  }

  function rectsIntersect(a, b) {
    return (
      a.right > b.left &&
      a.left < b.right &&
      a.bottom > b.top &&
      a.top < b.bottom
    );
  }

  function isVisibleBoardElement(element, bounds, boardRect) {
    if (!(element instanceof Element)) return false;

    if (
      element === overlay ||
      element.closest(
        '#openxCirclePanel, #openxCircleModeBadge, #openxSmartCircleOverlay, #openxCircleCseHidden, .gsc-results-wrapper-overlay, .gsc-modal-background-image, .gsc-control-cse, .toolbar-container, #openx-ai-junta-palette, .openx-ai-launcher, #openxInstant, #roughPageStrip, #roughPageRing, #roughPagePanel, #authOverlay'
      )
    ) {
      return false;
    }

    if ([
      'SCRIPT',
      'STYLE',
      'LINK',
      'META',
      'IFRAME',
      'INPUT',
      'BUTTON'
    ].includes(element.tagName)) {
      return false;
    }

    const rect = element.getBoundingClientRect();

    if (
      rect.width < 1 ||
      rect.height < 1 ||
      !rectsIntersect(rect, bounds) ||
      !rectsIntersect(rect, boardRect)
    ) {
      return false;
    }

    const css = getComputedStyle(element);

    if (
      css.display === 'none' ||
      css.visibility === 'hidden' ||
      Number(css.opacity) === 0
    ) {
      return false;
    }

    return true;
  }

  function waitForImage(image, timeout = 5000) {
    return new Promise(resolve => {
      let settled = false;

      const finish = value => {
        if (settled) return;

        settled = true;
        clearTimeout(timer);
        resolve(value);
      };

      const timer = setTimeout(() => finish(null), timeout);

      if (image.complete && image.naturalWidth > 0) {
        finish(image);
        return;
      }

      image.addEventListener('load', () => finish(image), { once: true });
      image.addEventListener('error', () => finish(null), { once: true });
    });
  }

  async function getCanvasSafeImage(source) {
    if (!(source instanceof HTMLImageElement)) return source;

    const url = source.currentSrc || source.src;
    if (!url) return null;

    let parsed;

    try {
      parsed = new URL(url, document.baseURI);
    } catch (_) {
      return null;
    }

    if (
      parsed.origin === location.origin ||
      parsed.protocol === 'data:' ||
      parsed.protocol === 'blob:'
    ) {
      return source.complete && source.naturalWidth
        ? source
        : await waitForImage(source);
    }

    const safeCopy = new Image();

    safeCopy.crossOrigin = 'anonymous';
    safeCopy.referrerPolicy = 'no-referrer';
    safeCopy.src = url;

    return await waitForImage(safeCopy);
  }

  function drawImageWithObjectFit(ctx, source, element, rect, bounds) {
    const dx = rect.left - bounds.left;
    const dy = rect.top - bounds.top;
    const dw = rect.width;
    const dh = rect.height;

    const sw = source.naturalWidth || source.videoWidth || source.width;
    const sh = source.naturalHeight || source.videoHeight || source.height;

    if (!sw || !sh || !dw || !dh) return;

    const fit = element instanceof HTMLImageElement
      ? getComputedStyle(element).objectFit
      : 'fill';

    if (fit !== 'cover' && fit !== 'contain') {
      ctx.drawImage(source, dx, dy, dw, dh);
      return;
    }

    const scale = fit === 'cover'
      ? Math.max(dw / sw, dh / sh)
      : Math.min(dw / sw, dh / sh);

    const visibleW = dw / scale;
    const visibleH = dh / scale;

    const objectPosition = element instanceof HTMLImageElement
      ? getComputedStyle(element).objectPosition
      : '50% 50%';

    const parts = objectPosition.split(/\s+/);

    const px = parts[0] === 'left'
      ? 0
      : parts[0] === 'right'
        ? 1
        : Number.parseFloat(parts[0]) / 100 || 0.5;

    const py = parts[1] === 'top'
      ? 0
      : parts[1] === 'bottom'
        ? 1
        : Number.parseFloat(parts[1] || parts[0]) / 100 || 0.5;

    const sx = Math.max(0, (sw - visibleW) * px);
    const sy = Math.max(0, (sh - visibleH) * py);

    const cropW = Math.min(sw, visibleW);
    const cropH = Math.min(sh, visibleH);

    const destW = cropW * scale;
    const destH = cropH * scale;

    const destX = dx + (dw - destW) * px;
    const destY = dy + (dh - destH) * py;

    ctx.drawImage(
      source,
      sx,
      sy,
      cropW,
      cropH,
      destX,
      destY,
      destW,
      destH
    );
  }

  function drawDomTextAndDecoration(ctx, element, bounds) {
    const rect = element.getBoundingClientRect();
    const css = getComputedStyle(element);

    const x = rect.left - bounds.left;
    const y = rect.top - bounds.top;
    const width = rect.width;
    const height = rect.height;

    if (!width || !height) return;

    const background = css.backgroundColor;

    if (
      background &&
      background !== 'rgba(0, 0, 0, 0)' &&
      background !== 'transparent'
    ) {
      ctx.save();

      ctx.fillStyle = background;
      ctx.fillRect(x, y, width, height);

      const borderWidth = Number.parseFloat(css.borderTopWidth) || 0;

      if (borderWidth > 0 && css.borderTopStyle !== 'none') {
        ctx.strokeStyle = css.borderTopColor;
        ctx.lineWidth = borderWidth;
        ctx.strokeRect(x, y, width, height);
      }

      ctx.restore();
    }

    const text = Array.from(element.childNodes || [])
      .filter(node => node.nodeType === Node.TEXT_NODE)
      .map(node => node.textContent || '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!text) return;

    const fontSize = Number.parseFloat(css.fontSize) || 14;
    const lineHeight = Number.parseFloat(css.lineHeight) || fontSize * 1.25;

    const padLeft = Number.parseFloat(css.paddingLeft) || 0;
    const padRight = Number.parseFloat(css.paddingRight) || 0;
    const padTop = Number.parseFloat(css.paddingTop) || 0;

    const maxWidth = Math.max(1, width - padLeft - padRight);
    const words = text.split(' ');
    const lines = [];

    let line = '';

    ctx.save();

    ctx.font = css.font && css.font !== ''
      ? css.font
      : `${css.fontStyle} ${css.fontWeight} ${fontSize}px ${css.fontFamily}`;

    ctx.fillStyle = css.color || '#111827';
    ctx.textBaseline = 'top';

    ctx.textAlign = ['center', 'right', 'end'].includes(css.textAlign)
      ? css.textAlign
      : 'left';

    for (const word of words) {
      const test = line ? `${line} ${word}` : word;

      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }

    if (line) lines.push(line);

    const textX = ctx.textAlign === 'center'
      ? x + padLeft + maxWidth / 2
      : ctx.textAlign === 'right' || ctx.textAlign === 'end'
        ? x + padLeft + maxWidth
        : x + padLeft;

    lines
      .slice(0, Math.max(1, Math.ceil(height / lineHeight)))
      .forEach((value, index) => {
        ctx.fillText(value, textX, y + padTop + index * lineHeight, maxWidth);
      });

    ctx.restore();
  }

  async function drawDomMedia(ctx, element, bounds) {
    const rect = element.getBoundingClientRect();

    try {
      if (element instanceof HTMLImageElement) {
        const source = await getCanvasSafeImage(element);

        if (source) {
          drawImageWithObjectFit(ctx, source, element, rect, bounds);
        } else {
          console.warn(
            '[Circle and Go] Skipped an image that could not be loaded with CORS:',
            element.currentSrc || element.src
          );
        }

        return;
      }

      if (element instanceof HTMLVideoElement) {
        if (element.readyState >= 2) {
          drawImageWithObjectFit(ctx, element, element, rect, bounds);
        }

        return;
      }

      if (element instanceof HTMLCanvasElement) {
        if (element.id === overlay.id) return;

        ctx.drawImage(
          element,
          rect.left - bounds.left,
          rect.top - bounds.top,
          rect.width,
          rect.height
        );

        return;
      }

      if (element instanceof SVGElement) {
        const serialized = new XMLSerializer().serializeToString(element);
        const svgBlob = new Blob(
          [serialized],
          { type: 'image/svg+xml;charset=utf-8' }
        );

        const svgUrl = URL.createObjectURL(svgBlob);

        try {
          const svgImage = new Image();
          svgImage.src = svgUrl;

          const ready = await waitForImage(svgImage, 3000);

          if (ready) {
            ctx.drawImage(
              ready,
              rect.left - bounds.left,
              rect.top - bounds.top,
              rect.width,
              rect.height
            );
          }
        } finally {
          URL.revokeObjectURL(svgUrl);
        }

        return;
      }

      const backgroundImage = getComputedStyle(element).backgroundImage;
      const match = backgroundImage &&
        backgroundImage.match(/url\(["']?(.*?)["']?\)/i);

      if (match && match[1]) {
        const bg = new Image();
        const url = new URL(match[1], document.baseURI);

        if (url.origin !== location.origin) {
          bg.crossOrigin = 'anonymous';
        }

        bg.src = url.href;

        const ready = await waitForImage(bg, 4000);

        if (ready) {
          ctx.drawImage(
            ready,
            rect.left - bounds.left,
            rect.top - bounds.top,
            rect.width,
            rect.height
          );
        }
      }

      drawDomTextAndDecoration(ctx, element, bounds);

    } catch (error) {
      console.warn(
        '[Circle and Go] Could not composite a board object:',
        error
      );
    }
  }

  async function captureBounds(bounds) {
    const layers = getBoardLayers();

    if (!layers.some(layer => layer.id === 'board')) {
      throw new Error(
        'OpenX canvas is not ready yet. Please wait a moment and try again.'
      );
    }

    const crop = document.createElement('canvas');

    crop.width = Math.max(1, Math.round(bounds.width));
    crop.height = Math.max(1, Math.round(bounds.height));

    const ctx = crop.getContext('2d', {
      alpha: false,
      willReadFrequently: true
    });

    if (!ctx) {
      throw new Error('Could not prepare the selected canvas area.');
    }

    ctx.fillStyle =
      getComputedStyle(document.body).backgroundColor || '#ffffff';

    ctx.fillRect(0, 0, crop.width, crop.height);

    for (const layer of layers) {
      const rect = layer.getBoundingClientRect();

      const scaleX = layer.width / Math.max(1, rect.width);
      const scaleY = layer.height / Math.max(1, rect.height);

      const sx = Math.max(0, Math.min(layer.width - 1, (bounds.left - rect.left) * scaleX));
      const sy = Math.max(0, Math.min(layer.height - 1, (bounds.top - rect.top) * scaleY));
      const sw = Math.max(1, Math.min(layer.width - sx, bounds.width * scaleX));
      const sh = Math.max(1, Math.min(layer.height - sy, bounds.height * scaleY));

      ctx.drawImage(
        layer,
        sx,
        sy,
        sw,
        sh,
        0,
        0,
        crop.width,
        crop.height
      );
    }

    const boardRect = getBoardViewportRect();

    if (boardRect) {
      const nodes = [
        ...document.body.querySelectorAll('img,video,svg,canvas,*')
      ];

      const candidates = nodes
        .filter(element =>
          !layers.includes(element) &&
          isVisibleBoardElement(element, bounds, boardRect)
        )
        .filter(element => {
          if (
            element instanceof HTMLImageElement ||
            element instanceof HTMLVideoElement ||
            element instanceof SVGElement ||
            element instanceof HTMLCanvasElement
          ) {
            return true;
          }

          const css = getComputedStyle(element);

          const hasBackgroundImage = css.backgroundImage !== 'none';

          const hasDirectText = Array.from(element.childNodes || [])
            .some(node =>
              node.nodeType === Node.TEXT_NODE &&
              (node.textContent || '').trim()
            );

          const hasBackgroundColor =
            css.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
            css.backgroundColor !== 'transparent';

          return (
            hasBackgroundImage ||
            hasDirectText ||
            hasBackgroundColor
          );
        });

      candidates.sort((a, b) => {
        const za = Number.parseInt(getComputedStyle(a).zIndex, 10) || 0;
        const zb = Number.parseInt(getComputedStyle(b).zIndex, 10) || 0;
        return za - zb;
      });

      for (const element of candidates) {
        await drawDomMedia(ctx, element, bounds);
      }
    }

    return crop;
  }

  function canvasToVisionDataUrl(sourceCanvas) {
    const longestScale =
      MAX_IMAGE_SIDE /
      Math.max(sourceCanvas.width, sourceCanvas.height);

    const pixelScale = Math.sqrt(
      MAX_IMAGE_PIXELS /
      (sourceCanvas.width * sourceCanvas.height)
    );

    const scale = Math.min(1, longestScale, pixelScale);

    const out = document.createElement('canvas');

    out.width = Math.max(1, Math.round(sourceCanvas.width * scale));
    out.height = Math.max(1, Math.round(sourceCanvas.height * scale));

    const ctx = out.getContext('2d', { alpha: false });

    if (!ctx) {
      throw new Error('Could not encode the selected area.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);

    ctx.drawImage(
      sourceCanvas,
      0,
      0,
      out.width,
      out.height
    );

    try {
      return out.toDataURL('image/jpeg', 0.86);
    } catch (error) {
      if (
        error &&
        (
          error.name === 'SecurityError' ||
          /taint|cross-origin/i.test(error.message || '')
        )
      ) {
        throw new Error(
          'A pasted image is hosted on a source that blocks canvas export (CORS). ' +
          'Please use a same-origin, uploaded, data/blob image or enable ' +
          'Access-Control-Allow-Origin on that image host.'
        );
      }

      throw error;
    }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(
      /[&<>"']/g,
      char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char])
    );
  }

  function sanitizeHtml(html) {
    const doc = new DOMParser().parseFromString(
      `<div>${html}</div>`,
      'text/html'
    );

    doc.querySelectorAll(
      'script,style,iframe,object,embed,form,button,link,meta'
    ).forEach(element => element.remove());

    doc.body.querySelectorAll('*').forEach(element => {
      [...element.attributes].forEach(attribute => {
        const name = attribute.name.toLowerCase();
        const value = attribute.value.trim().toLowerCase();

        if (
          name.startsWith('on') ||
          name === 'srcdoc' ||
          (
            (name === 'href' || name === 'src') &&
            value.startsWith('javascript:')
          )
        ) {
          element.removeAttribute(attribute.name);
        }
      });
    });

    return doc.body.firstElementChild?.innerHTML || '';
  }

  async function ensureMarkedLoaded() {
    if (window.marked?.parse) return;
    if (!window.__openxMarkedLoading) {
      window.__openxMarkedLoading = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
        script.onload = resolve;
        script.onerror = resolve;
        document.head.appendChild(script);
      });
    }
    await window.__openxMarkedLoading;
  }

  // Protects LaTeX math blocks from Markdown parsing, sanitizes HTML,
  // and renders proper mathematical symbols with KaTeX.
  function renderMarkdownWithMath(markdown) {
    const mathBlocks = [];
    const stash = (expr, displayMode) => {
      const idx = mathBlocks.length;
      mathBlocks.push({ expr: expr.trim(), displayMode });
      return `OPENXMATHPLACEHOLDER${idx}END`;
    };

    let text = String(markdown || '');

    // 1. Extract display math: $$...$$ and \[...\]
    text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => stash(expr, true));
    text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, expr) => stash(expr, true));

    // 2. Extract inline math: \(...\) and $...$
    text = text.replace(/\\\(([\s\S]+?)\\\)/g, (_, expr) => stash(expr, false));
    text = text.replace(/(?<!\\)\$(?!\s)([^$\n]+?)(?<!\s)\$/g, (_, expr) => stash(expr, false));

    // 3. Parse Markdown and sanitize
    let html = window.marked?.parse
      ? sanitizeHtml(window.marked.parse(text))
      : `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>`;

    // 4. Restore math blocks rendered via KaTeX
    html = html.replace(/OPENXMATHPLACEHOLDER(\d+)END/g, (_, idxStr) => {
      const item = mathBlocks[Number(idxStr)];
      if (!item) return '';
      if (window.katex?.renderToString) {
        try {
          return window.katex.renderToString(item.expr, {
            displayMode: item.displayMode,
            throwOnError: false,
            strict: false
          });
        } catch (_) {
          return `<code>${escapeHtml(item.expr)}</code>`;
        }
      }
      return `<code>${escapeHtml(item.expr)}</code>`;
    });

    return html;
  }

  async function loadGoogleCse() {
    if (window.google?.search?.cse?.element) return true;

    if (!googleCseLoadPromise) {
      googleCseLoadPromise = new Promise(resolve => {
        const existing = document.querySelector(
          'script[data-openx-circle-cse]'
        );

        if (existing) {
          existing.addEventListener(
            'load',
            () => resolve(true),
            { once: true }
          );

          existing.addEventListener(
            'error',
            () => resolve(false),
            { once: true }
          );

          return;
        }

        const script = document.createElement('script');
        script.async = true;

        script.src =
          `https://cse.google.com/cse.js?cx=${GOOGLE_CSE_ID}`;

        script.dataset.openxCircleCse = 'true';

        script.onload = () => {
          resolve(Boolean(window.google?.search?.cse?.element));
        };

        script.onerror = () => resolve(false);

        document.head.appendChild(script);

        setTimeout(() => {
          resolve(Boolean(window.google?.search?.cse?.element));
        }, 5000);
      });
    }

    return googleCseLoadPromise;
  }

  async function getGoogleImages(query) {
    let wrapper = document.getElementById('openxCircleCseHidden');

    if (!wrapper) {
      wrapper = document.createElement('div');
      wrapper.id = 'openxCircleCseHidden';

      wrapper.style.cssText =
        'position:fixed;left:-10000px;top:-10000px;width:800px;height:800px;overflow:hidden;opacity:0;pointer-events:none';

      wrapper.innerHTML =
        '<div class="gcse-search" data-gname="openxCircleSearch" data-defaultToImageSearch="true"></div>';

      document.body.appendChild(wrapper);
    }

    const loaded = await loadGoogleCse();

    if (!loaded || !window.google?.search?.cse?.element) {
      return [];
    }

    return new Promise(resolve => {
      try {
        const element =
          window.google.search.cse.element.getElement('openxCircleSearch');

        if (!element) {
          resolve([]);
          return;
        }

        element.execute(query);

        let attempts = 0;

        const poll = setInterval(() => {
          attempts++;

          const images = [
            ...wrapper.querySelectorAll(
              '.gsc-imageResult img.gs-image, img.gs-image'
            )
          ]
            .map(img =>
              img.getAttribute('src') ||
              img.getAttribute('data-src')
            )
            .filter(src =>
              src &&
              /^https?:\/\//i.test(src) &&
              !src.includes('cleardot.gif')
            );

          const unique = [...new Set(images)];

          if (unique.length >= 2 || attempts >= 10) {
            clearInterval(poll);
            resolve(unique.slice(0, 2));
          }
        }, 300);

      } catch (error) {
        console.warn(
          '[Circle and Go] Google image search unavailable:',
          error
        );

        resolve([]);
      }
    });
  }

  async function getMaxTwoImages(topic, specificQuery) {
    const cleanTopic = String(topic || '')
      .replace(/[^a-zA-Z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const cleanVisual = String(specificQuery || cleanTopic)
      .replace(/[^a-zA-Z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanTopic) return [];

    const results = [];
    const seen = new Set();

    const add = (url, title) => {
      if (
        url &&
        /^https?:\/\//i.test(url) &&
        !/cleardot\.gif|\.svg(?:$|\?)|\.pdf(?:$|\?)/i.test(url) &&
        !seen.has(url)
      ) {
        seen.add(url);

        results.push({
          url,
          title: title || cleanTopic
        });
      }
    };

    // Wikipedia image lookup.
    try {
      const url =
        `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(cleanTopic)}&prop=pageimages&piprop=original|thumbnail&pithumbsize=600&redirects=1&format=json&origin=*`;

      const response = await fetch(url);

      if (response.ok) {
        const data = await response.json();

        for (const page of Object.values(data?.query?.pages || {})) {
          add(
            page.thumbnail?.source || page.original?.source,
            page.title
          );
        }
      }
    } catch (error) {
      console.warn(
        '[Circle and Go] Wikipedia image lookup failed:',
        error
      );
    }

    // Google image search.
    if (results.length < 2) {
      try {
        const images = await getGoogleImages(cleanVisual);

        images.forEach(url => add(url, cleanTopic));
      } catch (error) {
        console.warn(
          '[Circle and Go] Google image search failed:',
          error
        );
      }
    }

    // Wikimedia Commons fallback.
    if (results.length < 2) {
      try {
        const url =
          `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent('filetype:bitmap ' + cleanVisual)}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url&iiurlwidth=600&format=json&origin=*`;

        const response = await fetch(url);

        if (response.ok) {
          const data = await response.json();

          for (const page of Object.values(data?.query?.pages || {})) {
            const title = (page.title || '')
              .replace(/^File:/, '')
              .replace(/\.[^/.]+$/, '');

            if (/poster|logo|banner|icon|diagram|chart/i.test(title)) {
              continue;
            }

            add(
              page.imageinfo?.[0]?.thumburl ||
              page.imageinfo?.[0]?.url,
              title
            );

            if (results.length >= 2) break;
          }
        }
      } catch (error) {
        console.warn(
          '[Circle and Go] Wikimedia Commons lookup failed:',
          error
        );
      }
    }

    return results.slice(0, 2);
  }

  // Main AI analysis.
  async function analyzeSelection(bounds) {
    if (loading) return;

    loading = true;

    const thisRequest = ++requestSequence;

    showPanel();

    panelBody.innerHTML = `
      <div class="oc-status">
        <div class="oc-loader">
          <span class="oc-spinner"></span>
          <span class="oc-loading-label" aria-label="Analyzing selected content">
            Analyzing canvas content...
          </span>
        </div>
      </div>
    `;

    try {
      // Capture handwriting + images + other visible board objects BEFORE starting bracket overlay.
      const cropped = await captureBounds(bounds);

      // Start bracket animation AFTER capturing so the dark overlay never interferes with capture.
      startBracketAnimation(bounds);

      // Convert combined content into an image for AI.
      const image = canvasToVisionDataUrl(cropped);

      const prompt = `
Analyze everything visible in this selected area of an educational whiteboard.

The first line MUST be:
SEARCH_TERM: <1 to 3 word exact subject or math topic>

The second line MUST be:
IMAGE_QUERY: <specific 3 to 5 word visual photo or diagram search query>

Now follow ONE of the two modes below based on what is in the image:

MODE A — IF THE IMAGE CONTAINS A MATH, PHYSICS, OR CHEMISTRY PROBLEM / EQUATION / EXPRESSION:
1. **Problem Statement**: Accurately transcribe the exact handwritten or printed problem using proper LaTeX math symbols.
2. **Step-by-Step Solution**: Solve the problem completely, showing every algebraic, calculus, geometric, or numerical step clearly. Double-check all arithmetic and signs.
3. **Final Answer**: State the exact final answer clearly (keep exact fractions, radicals like $\\sqrt{2}$, $\\pi$, etc., and include a decimal approximation if helpful).
- CRITICAL MATH FORMATTING: Use LaTeX with $...$ for inline math (e.g. $x^2 + 3x - 4 = 0$, $\\frac{a}{b}$, $\\sqrt{x}$, $\\theta$, $\\int$, $\\sum$) and $$...$$ on its own line for main equations and final answers. Never write plain-text approximations like "sqrt(x)" or "x^2" outside LaTeX delimiters.

MODE B — IF THE IMAGE CONTAINS A DIAGRAM, PHOTOGRAPH, TEXT NOTE, OR CONCEPT (NOT A MATH PROBLEM):
Provide a concise educational breakdown (under 500 words) using Markdown headings and bullets:
- What it is
- Definition
- Key components
- How it works
- Real-world applications

Do not include any generic introduction.
      `;

      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image,
          prompt
        })
      });

      if (!response.ok) {
        throw new Error(
          `AI request failed (HTTP ${response.status})`
        );
      }

      await ensureMarkedLoaded();

      panelBody.innerHTML = `
        <div id="lens-stream-target" class="text-sm"></div>
        <div id="lens-images-target" class="w-full"></div>
      `;

      const targetDiv = document.getElementById('lens-stream-target');
      const imagesTarget = document.getElementById('lens-images-target');

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      let fullText = '';
      let buffer = '';

      // Read streamed AI response.
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let boundary = buffer.indexOf('\n');

        while (boundary !== -1) {
          const line = buffer.slice(0, boundary).trim();

          buffer = buffer.slice(boundary + 1);
          boundary = buffer.indexOf('\n');

          if (!line.startsWith('data: ')) continue;

          const dataStr = line.slice(6);

          if (dataStr === '[DONE]') continue;

          try {
            const parsed = JSON.parse(dataStr);

            const token =
              parsed.choices?.[0]?.delta?.content ||
              parsed.choices?.[0]?.delta?.reasoning_content ||
              '';

            if (token) {
              fullText += token;

              const displayContent = fullText
                .replace(/^SEARCH_TERM:.*\n?/m, '')
                .replace(/^IMAGE_QUERY:.*\n?/m, '');

              targetDiv.innerHTML = renderMarkdownWithMath(displayContent);
            }
          } catch (error) {
            // Ignore incomplete SSE chunks.
          }
        }
      }

      // Final render pass once stream completes to ensure all math delimiters are closed and rendered cleanly.
      if (thisRequest !== requestSequence || !active) return;

      const finalDisplayContent = fullText
        .replace(/^SEARCH_TERM:.*\n?/m, '')
        .replace(/^IMAGE_QUERY:.*\n?/m, '');
      targetDiv.innerHTML = renderMarkdownWithMath(finalDisplayContent);

      let searchQuery = 'Result';
      let visualQuery = '';

      const termMatch = fullText.match(
        /^SEARCH_TERM:\s*(.+)$/mi
      );

      if (termMatch && termMatch[1]) {
        searchQuery = termMatch[1]
          .replace(/[*_`]/g, '')
          .trim()
          .slice(0, 120);
      }

      const visualMatch = fullText.match(
        /^IMAGE_QUERY:\s*(.+)$/mi
      );

      if (visualMatch && visualMatch[1]) {
        visualQuery = visualMatch[1]
          .replace(/[*_`]/g, '')
          .trim()
          .slice(0, 180);
      } else {
        visualQuery = `${searchQuery} real object photo`;
      }

      // Find related images.
      const images = await getMaxTwoImages(
        searchQuery,
        visualQuery
      );

      if (thisRequest !== requestSequence) return;

      const imageSection = document.createElement('section');

      imageSection.style.marginTop = '22px';
      imageSection.style.paddingTop = '14px';
      imageSection.style.borderTop =
        '1px solid rgba(148,163,184,.2)';

      const heading = document.createElement('h3');

      heading.textContent = `Related images: ${searchQuery}`;
      heading.style.marginTop = '0';

      imageSection.appendChild(heading);

      if (images.length) {
        const grid = document.createElement('div');

        grid.className = 'oc-images';

        images.slice(0, 2).forEach(item => {
          const link = document.createElement('a');

          link.className = 'oc-image';
          link.href = item.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';

          const img = document.createElement('img');

          img.src = item.url;
          img.alt = searchQuery;
          img.loading = 'lazy';

          img.addEventListener(
            'error',
            () => link.remove(),
            { once: true }
          );

          const label = document.createElement('span');

          label.textContent = item.title || searchQuery;

          link.append(img, label);
          grid.appendChild(link);
        });

        imageSection.appendChild(grid);

      } else {
        const note = document.createElement('p');

        note.textContent =
          `No matching images were found for "${searchQuery}". ` +
          'The AI explanation is still available.';

        note.style.color = '#94a3b8';

        imageSection.appendChild(note);
      }

      imagesTarget.appendChild(imageSection);

    } catch (error) {
      if (thisRequest !== requestSequence) return;

      panelBody.innerHTML = '';

      const errorBox = document.createElement('div');

      errorBox.className = 'oc-error';

      errorBox.textContent =
        `Smart Circle analysis failed.\n${error?.message || 'Unknown error'}\n\n` +
        'Your OpenX canvas has not been changed. You can close this panel and try again.';

      panelBody.appendChild(errorBox);

      console.error('[Circle and Go] Analysis failed:', error);

    } finally {
      stopBracketAnimation();

      if (thisRequest === requestSequence) {
        loading = false;
        overlay.style.display = 'block';
        active = true;
      }
    }
  }

  panel.querySelector('.oc-close').setAttribute(
    'aria-label',
    'Cancel and deactivate Smart Circle'
  );

  panel.querySelector('.oc-close').title =
    'Cancel and deactivate Smart Circle';

  panel.querySelector('.oc-close').addEventListener(
    'click',
    cancelAndDeactivate
  );

  console.info(
    '[Circle and Go] Ready inside AI Junta; no separate toolbar button is required.'
  );

})();