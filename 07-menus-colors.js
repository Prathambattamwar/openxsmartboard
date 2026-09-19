// =========================================================
// GEOMETRY TOOLS MENU
// =========================================================
const btnGeometryTools = document.getElementById('btnGeometryTools');
const geometryToolsDropdownMenu = document.getElementById('geometryToolsDropdownMenu');

btnGeometryTools?.addEventListener('click', (event) => {
  event.stopPropagation();
  geometryToolsDropdownMenu?.classList.toggle('hidden');

  // Keep the More menu independent from the new Geometry Tools menu.
  document.getElementById('moreDropdownMenu')?.classList.add('hidden');
  document.getElementById('exportDropdownMenu')?.classList.add('hidden');
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.geometry-tools-container')) {
    geometryToolsDropdownMenu?.classList.add('hidden');
  }
});

// =========================================================
// GEOMETRY TOOLS DROPDOWN ACTIVATORS
// =========================================================
document.getElementById('btnGeoCompass')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  isCompassVisible = true;
  compass.x = window.innerWidth / 2;
  compass.y = window.innerHeight / 2;
  if (compCanvas) {
    compCanvas.style.display = 'block';
    compCanvas.style.pointerEvents = 'auto';
    resizeCompass();
    renderCompass();
  }
});

document.getElementById('btnGeoProtractor')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  if (protContainer) {
    protContainer.style.display = 'block';
    protPosX = window.innerWidth / 2;
    protPosY = window.innerHeight / 2;
    protRot = 0;
    protWidth = Math.min(550, window.innerWidth * 0.8);
    updateProt();
    updateArms();
  }
});

document.getElementById('btnGeoRuler')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  rulerVisible = true;
  if (rW2) {
    rSt.cm = 15;
    rSt.angle = 0;
    rSt.x = Math.round((window.innerWidth - rWpx()) / 2);
    rSt.y = Math.round((window.innerHeight - RH) / 2);
    rW2.style.display = 'block';
    if (typeof window.__redrawRuler === 'function') window.__redrawRuler();
    rTransform();
  }
});

/* ===== OPENX SCREENSHOT-STYLE STYLUS PANEL ===== */
(() => {
  const modal = document.getElementById('openxStylusModal');
  const opener = document.getElementById('btnStylusGroup');
  const closeBtn = document.getElementById('openxStylusClose');
  const title = document.getElementById('openxStylusTitle');
  const size = document.getElementById('openxStylusSize');
  const preview = document.getElementById('openxStylusColorPreview');
  const tray = document.getElementById('openxStylusTray');
  const colorsBox = document.getElementById('openxStylusColors');
  if (!modal || !opener || !size || !preview || !tray || !colorsBox) return;

// --- 1 & 2: INJECT CSS TO REDUCE HEIGHT & MOVE TO BOTTOM ---
  if (!document.getElementById('stylus-panel-override')) {
    const style = document.createElement('style');
    style.id = 'stylus-panel-override';
    style.innerHTML = `
    #openxStylusModal {
        top: auto !important;
        bottom: 85px !important; 
        left: 50% !important; 
        transform: translateX(-50%) scale(0.70) !important; 
        transform-origin: bottom center !important;
      }
      #openxStylusColors {
        display: block !important; /* Grid ko hata kar block banayega */
      }
      .custom-spectrum-picker {
        width: 100%;
        height: 100%;
        min-height: 220px; /* <--- Pura space lene ke liye nayi height */
        border-radius: 8px;
        cursor: crosshair;
        box-shadow: inset 0 2px 5px rgba(0,0,0,0.5);
        border: 2px solid #475569;
        touch-action: none;
        display: block;
      }
    `;
    document.head.appendChild(style);
  }
 // Puraane 12 colours hatao
  colorsBox.innerHTML = ''; 
  
  // --- 3: CREATE CIRCULAR/GRADIENT COLOR MIX PALETTE ---
  const spectrumCanvas = document.createElement('canvas');
  spectrumCanvas.className = 'custom-spectrum-picker';
  spectrumCanvas.width = 140;
  spectrumCanvas.height = 220; // <--- YAHAN 95 SE 220 KAREIN
  const sCtx = spectrumCanvas.getContext('2d');
  
  // Horizontal Hue Gradient (Rainbow Spectrum)
  const gradH = sCtx.createLinearGradient(0, 0, spectrumCanvas.width, 0);
  gradH.addColorStop(0, '#ff0000');
  gradH.addColorStop(0.17, '#ffff00');
  gradH.addColorStop(0.33, '#00ff00');
  gradH.addColorStop(0.5, '#00ffff');
  gradH.addColorStop(0.67, '#0000ff');
  gradH.addColorStop(0.83, '#ff00ff');
  gradH.addColorStop(1, '#ff0000');
  sCtx.fillStyle = gradH;
  sCtx.fillRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);

  // Vertical White to Black Gradient (Lightness/Brightness mix)
  const gradV = sCtx.createLinearGradient(0, 0, 0, spectrumCanvas.height);
  gradV.addColorStop(0, 'rgba(255,255,255,1)');
  gradV.addColorStop(0.5, 'rgba(255,255,255,0)');
  gradV.addColorStop(0.5, 'rgba(0,0,0,0)');
  gradV.addColorStop(1, 'rgba(0,0,0,1)');
  sCtx.fillStyle = gradV;
  sCtx.fillRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);

  colorsBox.appendChild(spectrumCanvas);

  // Logic to Pick Color from the Spectrum Canvas
  let isPicking = false;
  const pickColor = (e) => {
    const rect = spectrumCanvas.getBoundingClientRect();
    // Scale adjustment due to CSS transform scale(0.70)
    const scaleY = spectrumCanvas.height / rect.height;
    const scaleX = spectrumCanvas.width / rect.width;
    
    let x = (e.clientX - rect.left) * scaleX;
    let y = (e.clientY - rect.top) * scaleY;
    
    x = Math.max(0, Math.min(x, spectrumCanvas.width - 1));
    y = Math.max(0, Math.min(y, spectrumCanvas.height - 1));

    const pixel = sCtx.getImageData(x, y, 1, 1).data;
    const hex = '#' + [pixel[0], pixel[1], pixel[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    
    currentColor = hex; 
    toolColors[currentTool] = hex; 
    if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = hex; 
    if (typeof updateSizePreview === 'function') updateSizePreview(); 
    refresh();
  };

  spectrumCanvas.addEventListener('pointerdown', (e) => {
    isPicking = true;
    pickColor(e);
    try { spectrumCanvas.setPointerCapture(e.pointerId); } catch(err){}
  });
  spectrumCanvas.addEventListener('pointermove', (e) => {
    if (isPicking) pickColor(e);
  });
  spectrumCanvas.addEventListener('pointerup', (e) => {
    isPicking = false;
    try { spectrumCanvas.releasePointerCapture(e.pointerId); } catch(err){}
  });

  // Native picker fallback (hidden but functional for preview click)
  const picker = document.createElement('input');
  picker.type = 'color'; 
  picker.value = toolColors[currentTool] || '#000000'; 
  picker.style.cssText='position:absolute;opacity:0;width:1px;height:1px;pointer-events:none';
  colorsBox.appendChild(picker);

  const refresh = () => {
    const c = toolColors[currentTool] || '#000000';
    preview.style.background = c; picker.value = c;
    size.max = toolMaxSizes[currentTool] || 100; size.value = toolSizes[currentTool] || 3;
    title.textContent = tray.querySelector('.openx-stylus-tool.active')?.dataset.openxName || currentTool;
  };
  
  const open = () => { closePopovers(); modal.classList.remove('hidden'); modal.setAttribute('aria-hidden','false'); refresh(); };
  const close = () => { modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); };

  // Capture phase prevents the old horizontal stylus popover from opening.
  opener.addEventListener('pointerdown', e => { e.preventDefault(); e.stopImmediatePropagation(); open(); }, true);
  opener.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  closeBtn?.addEventListener('click', close);
  modal.addEventListener('pointerdown', e => { if (e.target === modal) close(); });
  
  tray.addEventListener('click', e => {
    const b = e.target.closest('.openx-stylus-tool'); if (!b) return;
    currentTool = b.dataset.openxTool; currentColor = toolColors[currentTool] || '#000000'; currentSize = toolSizes[currentTool] || 4;
    tray.querySelectorAll('.openx-stylus-tool').forEach(x => x.classList.toggle('active', x === b));
    document.querySelectorAll('.horizontal-popover .tool').forEach(x => x.classList.toggle('active', x.dataset.tool === currentTool));
    refresh();
  });

  // Jaise hi canvas par first touch hoga, panel band ho jayega
  document.getElementById('board').addEventListener('pointerdown', () => {
    if (!modal.classList.contains('hidden')) {
      close();
    }
  });
  
  size.addEventListener('input', () => { setToolSize(currentTool, Number(size.value)); currentSize = Number(size.value); updateSizePreview(); });
  
  preview.addEventListener('click', () => picker.click());
  picker.addEventListener('input', () => { currentColor = picker.value; toolColors[currentTool] = currentColor; if (mainColorPicker) mainColorPicker.value = currentColor; updateSizePreview(); refresh(); });
})();


// ===== OPENX MORE MENU: RESTORED FUNCTIONALITY =====
(() => {
  const byId = id => document.getElementById(id);
  const hideMore = () => byId('moreDropdownMenu')?.classList.add('hidden');
  const showUtility = (title, body) => {
    const modal = byId('openxUtilityModal');
    const content = byId('openxUtilityContent');
    if (!modal || !content) return;
    content.innerHTML = `<h2 style="margin:0 0 16px">${title}</h2>${body}`;
    modal.classList.remove('hidden');
  };

  byId('moreSticky')?.addEventListener('click', e => { e.stopPropagation(); handleToolAction('sticky'); hideMore(); });
  byId('moreImage')?.addEventListener('click', e => { e.stopPropagation(); handleToolAction('image'); hideMore(); });
    
  /* ─────────────────────────────────────────────────────────────
     3D World opener — bulletproof touch wiring.

     On touch panels the synthetic `click` event is often suppressed
     after a slightly imprecise tap. So we listen to click, pointerup,
     touchend, AND mouseup, all in the capture phase (so no ancestor
     can swallow the event), with a short debounce to prevent double
     openings. A document-level fallback with coordinate hit testing
     catches the case where the tile itself never receives the event.
     ───────────────────────────────────────────────────────────── */

  function open3DWorld() {
    const overlay = byId('openx3DWorldOverlay');
    const frame   = byId('openx3DWorldFrame');
    if (!overlay || !frame) return;

    // Point the iframe at 3D World.html. Use encodeURI so touch browsers
    // that are strict about spaces in URLs still resolve the file.
    if (frame.getAttribute('src') !== './3D World.html' &&
        frame.getAttribute('src') !== './3D%20World.html') {
      frame.setAttribute('src', './3D World.html');
    }
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function close3DWorld() {
    const overlay = byId('openx3DWorldOverlay');
    const frame   = byId('openx3DWorldFrame');
    overlay?.classList.add('hidden');
    overlay?.setAttribute('aria-hidden', 'true');
    if (frame) frame.setAttribute('src', 'about:blank');
  }

  let lastOpenAt = 0;
  const OPEN_DEBOUNCE = 500;

  function tryOpen3DWorld(e) {
    const now = Date.now();
    if (now - lastOpenAt < OPEN_DEBOUNCE) return;
    lastOpenAt = now;

    // Close the More dropdown and any other menu, but do it after a tick
    // so the ongoing pointer event still finishes cleanly.
    setTimeout(() => {
      byId('moreDropdownMenu')?.classList.add('hidden');
      byId('mainMenuDropdown')?.classList.add('hidden');
    }, 0);

    open3DWorld();
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  }

  // Bind to the tile with every input event, in capture phase.
  (function wireTile() {
    const tile = byId('more3DWorld');
    if (!tile || tile.dataset.openxWired === '1') return;
    tile.dataset.openxWired = '1';

    const events = ['click', 'pointerup', 'touchend', 'mouseup'];
    events.forEach(evt => {
      tile.addEventListener(evt, tryOpen3DWorld, { capture: true, passive: false });
    });
  })();

  // Document-level fallback: if the tile handler never fired for any reason
  // (swallowed by an ancestor, pointer-events issue, weird panel browser),
  // detect the tap by comparing the pointer coordinates against the tile's
  // on-screen bounds.
  (function wireDocumentFallback() {
    function hitTestAndOpen(clientX, clientY, e) {
      const tile = byId('more3DWorld');
      if (!tile) return;
      if (tile.offsetParent === null && tile.getClientRects().length === 0) return;
      const r = tile.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (clientX < r.left || clientX > r.right ||
          clientY < r.top  || clientY > r.bottom) return;
      tryOpen3DWorld(e);
    }

    document.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      hitTestAndOpen(e.clientX, e.clientY, e);
    }, true);

    document.addEventListener('touchend', (e) => {
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      const t = e.changedTouches[0];
      hitTestAndOpen(t.clientX, t.clientY, e);
    }, true);
  })();

  // Close handlers.
  byId('close3DWorld')?.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    close3DWorld();
  }, true);

  byId('openx3DWorldOverlay')?.addEventListener('pointerup', (e) => {
    if (e.target === byId('openx3DWorldOverlay')) close3DWorld();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' &&
        !byId('openx3DWorldOverlay')?.classList.contains('hidden')) {
      close3DWorld();
    }
  });

  // Expose for debugging from the console.
  window.open3DWorld = open3DWorld;
  window.close3DWorld = close3DWorld;
// ====================
  document.querySelectorAll('.openx-submenu-btn').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    const target = byId(btn.dataset.target); if (!target) return;
    document.querySelectorAll('.openx-more-subpanel').forEach(x => { if (x !== target) x.classList.add('hidden'); });
    target.classList.toggle('hidden');
  }));

  document.querySelectorAll('[data-layout]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    currentBgPattern = btn.dataset.layout;
    localStorage.setItem('smartboard_bgPattern', currentBgPattern);
    redrawBoard(); hideMore();
    byId('themeLayoutSub')?.classList.add('hidden');
  }));
  document.querySelectorAll('[data-bg]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    currentBgColor = btn.dataset.bg; localStorage.setItem('smartboard_bgColor', currentBgColor);
    updateTheme(currentBgColor); redrawBoard(); hideMore(); byId('themeColorSub')?.classList.add('hidden');
  }));
  byId('moreCustomBg')?.addEventListener('input', e => {
    currentBgColor = e.target.value; localStorage.setItem('smartboard_bgColor', currentBgColor); updateTheme(currentBgColor); redrawBoard();
  });
  const roughToggle = byId('roughBoardToggle');
  const roughPositionOptions = byId('roughBoardPositionOptions');
  const savedRoughPosition = localStorage.getItem('openx_roughBoardPosition') || 'top';
  document.body.dataset.roughBoardPosition = savedRoughPosition;
  if (roughToggle) {
    const initiallyEnabled = localStorage.getItem('openx_roughBoardEnabled') === 'true';
    roughToggle.dataset.enabled = String(initiallyEnabled);
    roughToggle.classList.toggle('active', initiallyEnabled);
    if (roughPositionOptions) roughPositionOptions.hidden = !initiallyEnabled;
    ['roughPageStrip','roughPageRing','roughPagePanel'].forEach(id => { const el=byId(id); if(el) el.style.display = initiallyEnabled ? '' : 'none'; });
  }
  roughToggle?.addEventListener('click', e => {
    e.stopPropagation();
    const next = roughToggle.dataset.enabled !== 'true';
    roughToggle.dataset.enabled = String(next);
    roughToggle.classList.toggle('active', next);
    localStorage.setItem('openx_roughBoardEnabled', String(next));
    if (roughPositionOptions) roughPositionOptions.hidden = !next;
    ['roughPageStrip','roughPageRing','roughPagePanel'].forEach(id => { const el=byId(id); if(el) el.style.display = next ? '' : 'none'; });
    if (!next && typeof setRoughPanelHeight === 'function') setRoughPanelHeight(28, true);
    hideMore();
  });
  roughPositionOptions?.querySelectorAll('[data-rough-position]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    const position = btn.dataset.roughPosition;
    if (!position) return;
    document.body.dataset.roughBoardPosition = position;
    localStorage.setItem('openx_roughBoardPosition', position);
    hideMore();
  }));

  const calcBody = scientific => `
    <div class="openx-calc">${scientific?'<div class="openx-calc-row"><button>sin</button><button>cos</button><button>tan</button><button>√</button></div>':''}
    <input id="openxCalcDisplay" readonly value="0" style="width:100%;box-sizing:border-box;padding:14px;font-size:24px;text-align:right;margin-bottom:10px">
    <div class="openx-calc-grid">${['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=', '+'].map(x=>`<button data-calc="${x}">${x}</button>`).join('')}</div></div>`;
  const utilityMap = {
    planets: ['Planets', '<p>Explore the Solar System.</p><div style="font-size:42px;letter-spacing:10px">☿ ♀ 🌍 ♂ ♃ ♄ ♅ ♆</div>'],
    calculator: ['Calculator', calcBody(false)], scientific: ['Scientific Calculator', calcBody(true)],
    mindmap: ['Mind Map Generator', '<div contenteditable="true" style="min-height:400px; width:100%; border:2px dashed #5d35ff; border-radius:14px; padding:20px; outline:none; font-family:sans-serif; font-size:16px; background:rgba(255,255,255,0.05); color:var(--tb-text);"><h3>Main Topic</h3><ul><li>Subtopic 1</li><li>Subtopic 2</li></ul><br><i>(Type here to map out your ideas...)</i></div>'],
    timer: ['Timer', '<div style="text-align:center"><div id="openxTimerDisplay" style="font-size:64px;font-weight:700">05:00</div><button id="openxTimerStart">Start</button> <button id="openxTimerReset">Reset</button></div>']
  };
  document.querySelectorAll('[data-openx-modal]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation(); const key=btn.dataset.openxModal;
    if (key === 'periodic') { hideMore(); return; } // periodic listener in index.html opens its own modal
    const item=utilityMap[key]; if(item){ showUtility(item[0], item[1]); hideMore(); }
  }));
  byId('openxUtilityModal')?.addEventListener('click', e => {
    if (e.target.classList.contains('openx-utility-close') || e.target === e.currentTarget) e.currentTarget.classList.add('hidden');
    const b=e.target.closest('[data-calc]'); if(b){ const d=byId('openxCalcDisplay'); if(!d)return; const v=b.dataset.calc; if(v==='='){try{d.value=Function('return ('+d.value+')')()}catch(_){d.value='Error'}}else d.value=d.value==='0'?v:d.value+v; }
    if(e.target.id==='openxTimerStart'){ let sec=300, running=true; const d=byId('openxTimerDisplay'); const id=setInterval(()=>{if(!running){clearInterval(id);return} sec--; d.textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`; if(sec<=0){running=false;clearInterval(id)}},1000); }
    if(e.target.id==='openxTimerReset'){ const d=byId('openxTimerDisplay'); if(d)d.textContent='05:00'; }
  });
})();

// ===== OPENX FINAL MORE UTILITIES: SPORTS + WORKING CALCULATORS + TIMER =====
(() => {
  const byId=id=>document.getElementById(id);
  const hideMore=()=>byId('moreDropdownMenu')?.classList.add('hidden');
  // Rename supplied sports options
  const labels={football:'Football Ground',cricket:'Badminton Court',kabaddi:'Kabaddi Ground',basketball:'Volleyball Court'};
  document.querySelectorAll('[data-layout]').forEach(b=>{if(labels[b.dataset.layout]) b.textContent=labels[b.dataset.layout];});

  function openUtility(title, body){
    const modal=byId('openxUtilityModal'), content=byId('openxUtilityContent');
    if(!modal||!content)return; content.innerHTML=`<div class="openx-final-head"><h2>${title}</h2><button class="openx-utility-close">×</button></div>${body}`; modal.classList.remove('hidden'); hideMore();
  }
  function sportSvg(kind){
    const common='stroke="white" stroke-width="3" fill="none"';
    let marks='';
    if(kind==='football') marks=`<rect x="8%" y="8%" width="84%" height="84%" rx="2" ${common}/><line x1="50%" y1="8%" x2="50%" y2="92%" ${common}/><circle cx="50%" cy="50%" r="12%" ${common}/><circle cx="50%" cy="50%" r="1%" fill="white"/><rect x="8%" y="28%" width="14%" height="44%" ${common}/><rect x="78%" y="28%" width="14%" height="44%" ${common}/>`;
    if(kind==='cricket') marks=`<circle cx="50%" cy="50%" r="38%" ${common}/><rect x="42%" y="28%" width="16%" height="44%" ${common}/><line x1="42%" y1="50%" x2="58%" y2="50%" ${common}/>`;
    if(kind==='kabaddi') marks=`<rect x="8%" y="10%" width="84%" height="80%" ${common}/><line x1="50%" y1="10%" x2="50%" y2="90%" ${common}/><line x1="28%" y1="10%" x2="28%" y2="90%" ${common}/><line x1="72%" y1="10%" x2="72%" y2="90%" ${common}/><line x1="8%" y1="28%" x2="92%" y2="28%" ${common}/><line x1="8%" y1="72%" x2="92%" y2="72%" ${common}/>`;
    if(kind==='basketball') marks=`<rect x="8%" y="10%" width="84%" height="80%" ${common}/><line x1="50%" y1="10%" x2="50%" y2="90%" ${common}/><circle cx="50%" cy="50%" r="12%" ${common}/><line x1="12%" y1="10%" x2="12%" y2="90%" ${common}/><line x1="88%" y1="10%" x2="88%" y2="90%" ${common}/>`;
    return `<div class="openx-sport"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${marks}</svg><div class="openx-sport-label">${labels[kind]}</div></div>`;
  }
  function calcMarkup(scientific){
    const sci=scientific?['sin','cos','tan','√','log','(',')','^']:[];
    const keys=[...sci,'C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
    return `<div class="openx-calc-final"><input class="openx-final-display" readonly value="0"><div class="openx-final-keypad">${keys.map(k=>`<button data-final-calc="${k}" class="${['+','−','×','÷','^','√','='].includes(k)?'op':''}">${k}</button>`).join('')}</div></div>`;
  }
  function timerMarkup(){return `<div class="openx-timer-final"><label>Minutes <input id="finalTimerInput" type="number" min="1" max="999" value="5"></label><div id="finalTimerDisplay">05:00</div><div><button id="finalTimerStart">Start</button><button id="finalTimerReset">Reset</button></div></div>`;}

  document.querySelectorAll('[data-openx-modal="calculator"]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();openUtility('Calculator',calcMarkup(false));},true));
  document.querySelectorAll('[data-openx-modal="scientific"]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();openUtility('Scientific Calculator',calcMarkup(true));},true));
  document.querySelectorAll('[data-openx-modal="timer"]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();openUtility('Timer',timerMarkup());},true));

  let timerId=null, timerSeconds=300;
  function updateTimer(){const d=byId('finalTimerDisplay');if(d)d.textContent=`${String(Math.floor(timerSeconds/60)).padStart(2,'0')}:${String(timerSeconds%60).padStart(2,'0')}`;}
  document.addEventListener('click',e=>{
    const sport=e.target.closest('[data-layout]'); if(sport && ['football','cricket','kabaddi','basketball'].includes(sport.dataset.layout)){e.stopImmediatePropagation();openUtility(labels[sport.dataset.layout],sportSvg(sport.dataset.layout)); return;}
    const k=e.target.closest('[data-final-calc]'); if(k){const d=document.querySelector('.openx-final-display'); if(!d)return; let v=k.dataset.finalCalc, cur=d.value;
      if(v==='C'){d.value='0';return;} if(v==='±'){if(cur!=='0')d.value=String(-Number(cur));return;} if(v==='='){try{let ex=cur.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/√/g,'Math.sqrt').replace(/sin\(/g,'Math.sin(').replace(/cos\(/g,'Math.cos(').replace(/tan\(/g,'Math.tan(').replace(/log\(/g,'Math.log10(').replace(/\^/g,'**'); let r=Function('"use strict";return ('+ex+')')(); d.value=Number.isFinite(r)?String(r):'Error';}catch(_){d.value='Error';}return;}
      if(v==='%'){d.value=String(Number(cur)/100);return;} if(['sin','cos','tan','log'].includes(v)){d.value=cur==='0'?v+'(':cur+v+'(';return;} if(v==='√'){d.value=cur==='0'?'√(':cur+'√(';return;} d.value=(cur==='0'||cur==='Error')?(v==='.'?'0.':v):cur+v; return;
    }
    if(e.target.id==='finalTimerStart'){const inp=byId('finalTimerInput'); const btn=e.target; if(!timerId && timerSeconds===300 && inp) timerSeconds=Math.max(1,Number(inp.value)||5)*60; if(timerId){clearInterval(timerId);timerId=null;btn.textContent='Resume';return; } btn.textContent='Pause';timerId=setInterval(()=>{timerSeconds--;updateTimer();if(timerSeconds<=0){clearInterval(timerId);timerId=null;timerSeconds=0;btn.textContent='Start';}},1000);return;}
    if(e.target.id==='finalTimerReset'){if(timerId){clearInterval(timerId);timerId=null;} const inp=byId('finalTimerInput');timerSeconds=Math.max(1,Number(inp?.value)||5)*60;updateTimer();const b=byId('finalTimerStart');if(b)b.textContent='Start';return;}
    if(e.target.closest('.openx-utility-close')){if(timerId){clearInterval(timerId);timerId=null;}byId('openxUtilityModal')?.classList.add('hidden');}
  },true);
})();


