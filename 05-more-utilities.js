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
        bottom: 85px !important; /* Toolbar se thoda upar set karega */
        left: 50% !important;
        transform: translateX(-50%) scale(0.70) !important; /* Height and Size ko 50-70% kam karne ke liye */
        transform-origin: bottom center !important;
      }
      .custom-spectrum-picker {
        width: 140px;
        height: 95px;
        border-radius: 8px;
        cursor: crosshair;
        box-shadow: inset 0 2px 5px rgba(0,0,0,0.5);
        border: 2px solid #475569;
        touch-action: none;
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
  spectrumCanvas.height = 95;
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
    tray.querySelectorAll('.openx-stylus-tool').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    
    // FIX: Main toolbar ke selection background update karna
    document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
    document.getElementById('btnStylusGroup')?.classList.add('active');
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
  roughToggle?.addEventListener('click', e => {
    e.stopPropagation();
    const enabled = roughToggle.dataset.enabled !== 'false';
    const next = !enabled; roughToggle.dataset.enabled = String(next); roughToggle.classList.toggle('active', next);
    ['roughPageStrip','roughPageRing','roughPagePanel'].forEach(id => { const el=byId(id); if(el) el.style.display = next ? '' : 'none'; });
    if (!next && typeof setRoughPanelHeight === 'function') setRoughPanelHeight(28, true);
    hideMore();
  });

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


// ===== OPENX FINAL EXACT UI INTEGRATION OVERRIDE =====
(() => {
  const EXACT = {
  "calculator": "PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4KPGhlYWQ+CiAgICA8bWV0YSBjaGFyc2V0PSJVVEYtOCI+CiAgICA8bWV0YSBuYW1lPSJ2aWV3cG9ydCIgY29udGVudD0id2lkdGg9ZGV2aWNlLXdpZHRoLCBpbml0aWFsLXNjYWxlPTEuMCI+CiAgICA8dGl0bGU+M0QgTWV0YWxsaWMgU3RhbmRhcmQgQ2FsY3VsYXRvcjwvdGl0bGU+CiAgICA8c3R5bGU+CiAgICAgICAgQGltcG9ydCB1cmwoJ2h0dHBzOi8vZm9udHMuZ29vZ2xlYXBpcy5jb20vY3NzMj9mYW1pbHk9SW50ZXI6d2dodEA0MDA7NjAwOzcwMCZkaXNwbGF5PXN3YXAnKTsKCiAgICAgICAgKiB7CiAgICAgICAgICAgIGJveC1zaXppbmc6IGJvcmRlci1ib3g7CiAgICAgICAgICAgIG1hcmdpbjogMDsKICAgICAgICAgICAgcGFkZGluZzogMDsKICAgICAgICAgICAgZm9udC1mYW1pbHk6ICdJbnRlcicsIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWY7CiAgICAgICAgfQoKICAgICAgICBib2R5IHsKICAgICAgICAgICAgZGlzcGxheTogZmxleDsKICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7CiAgICAgICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7CiAgICAgICAgICAgIG1pbi1oZWlnaHQ6IDEwMHZoOwogICAgICAgICAgICBiYWNrZ3JvdW5kOiAjMTIxNTE5OwogICAgICAgICAgICBjb2xvcjogI2ZmZjsKICAgICAgICB9CgogICAgICAgIC8qIFRpdGFuaXVtIEdyZXkgTWV0YWxsaWMgQm9keSAqLwogICAgICAgIC5jYWxjdWxhdG9yIHsKICAgICAgICAgICAgd2lkdGg6IDM0MHB4OwogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTY1ZGVnLCAjM2Q0MzRkIDAlLCAjMmEyZTM2IDUwJSwgIzFlMjEyNiAxMDAlKTsKICAgICAgICAgICAgcGFkZGluZzogMjRweDsKICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMjhweDsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDMwcHggNjBweCByZ2JhKDAsIDAsIDAsIDAuNyksCiAgICAgICAgICAgICAgICBpbnNldCAwIDFweCAycHggcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjI1KSwKICAgICAgICAgICAgICAgIGluc2V0IDAgLTJweCA0cHggcmdiYSgwLCAwLCAwLCAwLjgpOwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjNGE1MTVkOwogICAgICAgICAgICBwb3NpdGlvbjogcmVsYXRpdmU7CiAgICAgICAgfQoKICAgICAgICAuaGVhZGVyIHsKICAgICAgICAgICAgZGlzcGxheTogZmxleDsKICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuOwogICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyOwogICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAyMHB4OwogICAgICAgICAgICBwYWRkaW5nOiAwIDRweDsKICAgICAgICB9CgogICAgICAgIC5oZWFkZXIgaDIgewogICAgICAgICAgICBmb250LXNpemU6IDAuOTVyZW07CiAgICAgICAgICAgIGNvbG9yOiAjOTRhM2I4OwogICAgICAgICAgICBmb250LXdlaWdodDogNjAwOwogICAgICAgICAgICBsZXR0ZXItc3BhY2luZzogMC44cHg7CiAgICAgICAgIHRleHQtdHJhbnNmb3JtOiB1cHBlcmNhc2U7CiAgICAgICAgfQoKICAgICAgICAuY2xvc2UtYnRuIHsKICAgICAgICAgICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7CiAgICAgICAgICAgIGJvcmRlcjogbm9uZTsKICAgICAgICAgICAgZm9udC1zaXplOiAxLjRyZW07CiAgICAgICAgICAgIGNvbG9yOiAjNjQ3NDhiOwogICAgICAgICAgICBjdXJzb3I6IHBvaW50ZXI7CiAgICAgICAgIHRyYW5zaXRpb246IGNvbG9yIDAuMnMgZWFzZTsKICAgICAgICB9CgogICAgICAgIC5jbG9zZS1idG46aG92ZXIgewogICAgICAgICAgICBjb2xvcjogI2VmNDQ0NDsKICAgICAgICB9CgogICAgICAgIC8qIEN5YmVycHVuayBJbnNldCBEaXNwbGF5ICovCiAgICAgICAgLmRpc3BsYXkgewogICAgICAgICAgICB3aWR0aDogMTAwJTsKICAgICAgICAgICAgaGVpZ2h0OiA4NXB4OwogICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAyMnB4OwogICAgICAgICAgICBiYWNrZ3JvdW5kOiAjMGQxMTE3OwogICAgICAgICAgICBib3JkZXItcmFkaXVzOiAxNnB4OwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjMjEyNjJkOwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIGluc2V0IDAgNnB4IDEycHggcmdiYSgwLCAwLCAwLCAwLjgpLAogICAgICAgICAgICAgICAgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wOCk7CiAgICAgICAgICAgIGRpc3BsYXk6IGZsZXg7CiAgICAgICAgICAgIGFsaWduLWl0ZW1zOiBmbGV4LWVuZDsKICAgICAgICAgICAgcG9zaXRpb246IHJlbGF0aXZlOwogICAgICAgICAgICBvdmVyZmxvdzogaGlkZGVuOwogICAgICAgIH0KCiAgICAgICAgLmRpc3BsYXkgaW5wdXQgewogICAgICAgICAgICB3aWR0aDogMTAwJTsKICAgICAgICAgICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7CiAgICAgICAgICAgIGJvcmRlcjogbm9uZTsKICAgICAgICAgICAgb3V0bGluZTogbm9uZTsKICAgICAgICAgICAgdGV4dC1hbGlnbjogcmlnaHQ7CiAgICAgICAgICAgIHBhZGRpbmc6IDE2cHggMjBweDsKICAgICAgICAgICAgZm9udC1zaXplOiAyLjVyZW07CiAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7CiAgICAgICAgICAgIGNvbG9yOiAjMzhiZGY4OwogICAgICAgICAgICB0ZXh0LXNoYWRvdzogMCAwIDEycHggcmdiYSg1NiwgMTg5LCAyNDgsIDAuNCk7CiAgICAgICAgIGxldHRlci1zcGFjaW5nOiAxcHg7CiAgICAgICAgfQoKICAgICAgICAvKiA0LUNvbHVtbiBLZXlwYWQgTGF5b3V0ICovCiAgICAgICAgLmtleXBhZCB7CiAgICAgICAgICAgIGRpc3BsYXk6IGdyaWQ7CiAgICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KDQsIDFmcik7CiAgICAgICAgIGdhcDogMTJweDsKICAgICAgICB9CgogICAgICAgIGJ1dHRvbiB7CiAgICAgICAgICAgIGhlaWdodDogNThweDsKICAgICAgICAgICAgYm9yZGVyOiBub25lOwogICAgICAgICAgICBib3JkZXItcmFkaXVzOiAxNHB4OwogICAgICAgICAgICBmb250LXNpemU6IDEuMTVyZW07CiAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7CiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjsKICAgICAgICAgICAgcG9zaXRpb246IHJlbGF0aXZlOwogICAgICAgICAgICB0cmFuc2l0aW9uOiBhbGwgMC4xcyBlYXNlOwogICAgICAgICAgICB1c2VyLXNlbGVjdDogbm9uZTsKICAgICAgICB9CgogICAgICAgIC8qIFN0YW5kYXJkIE51bWJlciBLZXlzIChEYXJrIE1ldGFsbGljKSAqLwogICAgICAgIC5idG4tbnVtIHsKICAgICAgICAgICAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDE0NWRlZywgIzMzMzg0MiwgIzIzMjcyZSk7CiAgICAgICAgICAgIGNvbG9yOiAjZjFmNWY5OwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIDAgNHB4IDAgIzE2MTgxZCwKICAgICAgICAgICAgICAgIDAgNXB4IDEwcHggcmdiYSgwLCAwLCAwLCAwLjQpLAogICAgICAgICAgICAgICAgaW5zZXQgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4xNSk7CiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICMzYjQyNGU7CiAgICAgICAgfQoKICAgICAgICAuYnRuLW51bTphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMTYxODFkLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC42KTsKICAgICAgICB9CgogICAgICAgIC8qIEZ1bmN0aW9uL1V0aWxpdHkgS2V5cyAoKy8tLCAlKSAqLwogICAgICAgIC5idG4tdXRpbCB7CiAgICAgICAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxNDVkZWcsICMxZTI5M2IsICMwZjE3MmEpOwogICAgICAgICAgICBjb2xvcjogIzM4YmRmODsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDRweCAwICMwODBkMWEsCiAgICAgICAgICAgICAgICAwIDVweCAxMHB4IHJnYmEoMCwgMCwgMCwgMC40KSwKICAgICAgICAgICAgICAgIGluc2V0IDAgMXB4IDFweCByZ2JhKDU2LCAxODksIDI0OCwgMC4yKTsKICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgIzFlM2E1ZjsKICAgICAgICB9CgogICAgICAgIC5idG4tdXRpbDphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMDgwZDFhLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC44KTsKICAgICAgICB9CgogICAgICAgIC8qIE9wZXJhdG9yIEtleXMgKE1ldGFsbGljIEFtYmVyKSAqLwogICAgICAgIC5idG4tb3AgewogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTQ1ZGVnLCAjZjk3MzE2LCAjZWE1ODBjKTsKICAgICAgICAgICAgY29sb3I6ICNmZmZmZmY7CiAgICAgICAgICAgIGJveC1zaGFkb3c6IAogICAgICAgICAgICAgICAgMCA0cHggMCAjOWEzNDEyLAogICAgICAgICAgICAgICAgMCA1cHggMTJweCByZ2JhKDI0OSwgMTE1LCAyMiwgMC4zKSwKICAgICAgICAgICAgICAgIGluc2V0IDAgMXB4IDFweCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNCk7CiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICNmYjkyM2M7CiAgICAgICAgICAgIGZvbnQtc2l6ZTogMS4zcmVtOwogICAgICAg fQoKICAgICAgICAuYnRuLW9wOmFjdGl2ZSB7CiAgICAgICAgICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWSg0cHgpOwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIDAgMCAwICM5YTM0MTIsCiAgICAgICAgICAgICAgICBpbnNldCAwIDJweCA0cHggcmdiYSgwLCAwLCAwLCAwLjQpOwogICAgICAgIH0KCiAgICAgICAgLyogRXF1YWxzIEtleSAoRWxlY3RyaWMgQmx1ZSApICovCiAgICAgICAgLmJ0bi1lcXVhbHMgewogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTQ1ZGVnLCAjMDI4NGM3LCAjMDM2OWExKTsKICAgICAgICAgICAgY29sb3I6ICNmZmZmZmY7CiAgICAgICAgICAgIGJveC1zaGFkb3c6IAogICAgICAgICAgICAgICAgMCA0cHggMCAjMDc1OTg1LAogICAgICAgICAgICAgICAgMCA1cHggMTJweCByZ2JhKDIsIDEzMiwgMTk5LCAwLjMpLAogICAgICAgICAgICAgICAgaW5zZXQgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC40KTsKICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgIzM4YmRmODsKICAgICAgICAgICAgZm9udC1zaXplOiAxLjNyZW07CiAgICAgICAgfQoKICAgICAgICAuYnRuLWVxdWFsczphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMDc1OTg1LAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC40KTsKICAgICAgICB9CgogICAgICAgIC8qIENsZWFyIEtleSAoQ3JpbXNvbiBBY2NlbnQpICovCiAgICAgICAgLmJ0bi1jbGVhciB7CiAgICAgICAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxNDVkZWcsICNlZjQ0NDQsICNkYzI2MjYpOwogICAgICAgICAgICBjb2xvcjogI2ZmZmZmZjsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDRweCAwICM5OTFiMWIsCiAgICAgICAgICAgICAgICAwIDVweCAxMnB4IHJnYmEoMjM5LCA2OCwgNjgsIDAuMyksCiAgICAgICAgICAgICAgICBpbnNldCAwIDFweCAxcHggcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjQpOwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjZjg3MTcxOwogICAgICAgIH0KCiAgICAgICAgLmJ0bi1jbGVhcjphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjOTkxYjFiLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC40KTsKICAgICAgICB9CgogICAgICAgIC8qIERvdWJsZS13aWR0aCBaZXJvIEtleSAqLwogICAgICAgIC5zcGFuLTIgewogICAgICAgICAgICBncmlkLWNvbHVtbjogc3BhbiAyOwogICAgICAgIH0KICAgIDwvc3R5bGU+CjwvaGVhZD4KPGJvZHk+CgogICAgPGRpdiBjbGFzcz0iY2FsY3VsYXRvciI+CiAgICAgICAgPGRpdiBjbGFzcz0iaGVhZGVyIj4KICAgICAgICAgICAgJCgyPlNjaWVudGlmaWMgQ2FsY3VsYXRvcjwvaDI+CiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9ImNsb3NlLWJ0biI+JnRpbWVzOzwvYnV0dG9uPgogICAgICAgIDwvZGl2PgogICAgICAgIAogICAgICAgIDxkaXYgY2xhc3M9ImRpc3BsYXkiPgogICAgICAgICAgICA8aW5wdXQgdHlwZT0idGV4dCIgcmVhZG9ubHkgdmFsdWU9IjAiPgogICAgICAgIDwvZGl2PgoKICAgICAgICA8ZGl2IGNsYXNzPSJrZXlwYWQiPgogICAgICAgICAgICA<button class=\"btn-clear\">C</button><button class=\"btn-util\" data-action=\"backspace\" title=\"Backspace\">⌫</button><button class=\"btn-util\">%</button><button class=\"btn-op\">&divide;</button><button class=\"btn-num\">7</button><button class=\"btn-num\">8</button><button class=\"btn-num\">9</button><button class=\"btn-op\">&times;</button><button class=\"btn-num\">4</button><button class=\"btn-num\">5</button><button class=\"btn-num\">6</button><button class=\"btn-op\">&minus;</button><button class=\"btn-num\">1</button><button class=\"btn-num\">2</button><button class=\"btn-num\">3</button><button class=\"btn-op\">+</button><button class=\"btn-num span-2\">0</button><button class=\"btn-num\">.</button><button class=\"btn-equals\">=</button></div></div><script>document.addEventListener('DOMContentLoaded',()=>{const display=document.querySelector('.display input')||document.querySelector('input');document.querySelectorAll('[data-action=\"backspace\"]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(!display)return;const v=display.value==='0'?'':String(display.value||'');display.value=v.slice(0,-1)||'0';},true));});</script></body></html>",
  "scientific": "PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4K...="
  };
})();

// ===== 3-LINE MAIN MENU CLICK FIX =====
const mainMenuBtn = document.getElementById('btnMainMenu');
const mainMenuDropdown = document.getElementById('mainMenuDropdown');

if (mainMenuBtn && mainMenuDropdown) {
  mainMenuBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    mainMenuDropdown.classList.toggle('hidden');
  });
}

document.addEventListener('click', (e) => {
  if (mainMenuDropdown && !mainMenuDropdown.contains(e.target) && mainMenuBtn && !mainMenuBtn.contains(e.target)) {
    mainMenuDropdown.classList.add('hidden');
  }
});

const directExitBtn = document.getElementById('btnDirectExit');
if (directExitBtn) {
  directExitBtn.onclick = () => {
    if (confirm("Are you sure you want to exit the Smartboard?")) {
      window.close();
      if (navigator.app && navigator.app.exitApp) {
        navigator.app.exitApp();
      } else {
        alert("Please close this tab or window to exit.");
      }
    }
  };
}
// =========================================================
// OPENX FLOATING UTILITIES — FINAL OVERRIDE
// Independent, draggable, resizable windows with minimize/close
// =========================================================
(() => {
  let zIndex = 10000030;
  let cascade = 0;

  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const bringToFront = el => { el.style.zIndex = ++zIndex; };

  function evaluate(expr) {
    let ex = String(expr || '0')
      .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
      .replace(/π/g, 'Math.PI').replace(/\^/g, '**')
      .replace(/√\(/g, 'Math.sqrt(')
      .replace(/sin\(/g, 'Math.sin(').replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(').replace(/log\(/g, 'Math.log10(');
    return Function('"use strict"; return (' + ex + ')')();
  }

  function calculatorBody(scientific) {
    const scientificKeys = scientific ? ['sin','cos','tan','log','√','(',')','^','π','e'] : [];
    const keys = [...scientificKeys, 'C','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
    return `<input class="openx-float-display" readonly value="0"><div class="openx-float-keypad">${keys.map(k => `<button type="button" data-key="${esc(k)}" class="${['÷','×','−','+','^','√'].includes(k)?'op':''} ${k==='='?'eq':''} ${k==='C'?'danger':''} ${k==='⌫'?'backspace':''}">${k}</button>`).join('')}</div>`;
  }

  function timerBody() {
    return `<div class="openx-timer-body"><label>Minutes<br><input class="openx-timer-input" type="number" min="1" max="999" value="5"></label><div class="openx-timer-display">05:00</div><div class="openx-timer-controls"><button type="button" data-timer="start">Start</button><button type="button" data-timer="reset">Reset</button></div></div>`;
  }

  function createWindow(type) {
    const isScientific = type === 'scientific';
    const title = type === 'calculator' ? 'Calculator' : isScientific ? 'Scientific Calculator' : 'Timer';
    const win = document.createElement('section');
    win.className = `openx-floating-utility ${isScientific ? 'scientific' : ''} ${type === 'timer' ? 'timer' : ''}`;
    const offset = (cascade++ % 7) * 28;
    win.style.left = `${Math.max(16, 90 + offset)}px`;
    win.style.top = `${Math.max(16, 90 + offset)}px`;
    if (isScientific) win.style.width = '430px';
    if (type === 'timer') { win.style.width = '360px'; win.style.height = '330px'; }
    win.innerHTML = `<div class="openx-floating-header"><span class="openx-floating-title">${title}</span><div class="openx-floating-controls"><button type="button" class="openx-float-min" title="Minimize">−</button><button type="button" class="openx-float-close" title="Close">×</button></div></div><div class="openx-floating-body">${type === 'timer' ? timerBody() : calculatorBody(isScientific)}</div>`;
    document.body.appendChild(win);
    bringToFront(win);

    win.addEventListener('pointerdown', () => bringToFront(win), true);
    installDrag(win);
    win.querySelector('.openx-float-close').addEventListener('click', () => win.remove());
    win.querySelector('.openx-float-min').addEventListener('click', e => {
      e.stopPropagation();
      const minimized = win.classList.toggle('is-minimized');
      e.currentTarget.textContent = minimized ? '+' : '−';
      e.currentTarget.title = minimized ? 'Restore' : 'Minimize';
    });

    if (type === 'timer') installTimer(win); else installCalculator(win);
    return win;
  }

  function installDrag(win) {
    const header = win.querySelector('.openx-floating-header');
    let startX, startY, baseX, baseY, dragging = false;
    header.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      dragging = true; bringToFront(win);
      const r = win.getBoundingClientRect(); startX = e.clientX; startY = e.clientY; baseX = r.left; baseY = r.top;
      header.setPointerCapture?.(e.pointerId); e.preventDefault();
    });
    header.addEventListener('pointermove', e => {
      if (!dragging) return;
      const maxX = Math.max(0, window.innerWidth - Math.min(win.offsetWidth, 80));
      const maxY = Math.max(0, window.innerHeight - 46);
      win.style.left = `${Math.min(maxX, Math.max(0, baseX + e.clientX - startX))}px`;
      win.style.top = `${Math.min(maxY, Math.max(0, baseY + e.clientY - startY))}px`;
    });
    const stop = e => { dragging = false; try { header.releasePointerCapture?.(e.pointerId); } catch(_) {} };
    header.addEventListener('pointerup', stop); header.addEventListener('pointercancel', stop);
  }

  function installCalculator(win) {
    const display = win.querySelector('.openx-float-display');
    win.querySelector('.openx-float-keypad').addEventListener('click', e => {
      const btn = e.target.closest('[data-key]'); if (!btn) return;
      const k = btn.dataset.key; let cur = display.value;
      if (k === 'C') { display.value = '0'; return; }
      if (k === '⌫') { display.value = (cur === 'Error' ? '' : cur).slice(0, -1) || '0'; return; }
      if (k === '=') { try { const result = evaluate(cur); display.value = Number.isFinite(result) ? String(result) : 'Error'; } catch (_) { display.value = 'Error'; } return; }
      if (k === '±') { display.value = cur !== '0' ? String(-Number(cur)) : cur; return; }
      if (k === '%') { display.value = cur === 'Error' ? '0' : String(Number(cur) / 100); return; }
      if (['sin','cos','tan','log'].includes(k)) { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + k + '('; return; }
      if (k === '√') { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + '√('; return; }
      if (k === 'e') { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + 'Math.E'; return; }
      display.value = (cur === '0' || cur === 'Error') ? (k === '.' ? '0.' : k) : cur + k;
    });
  }

  function installTimer(win) {
    const input = win.querySelector('.openx-timer-input');
    const display = win.querySelector('.openx-timer-display');
    const start = win.querySelector('[data-timer="start"]');
    let seconds = 300, interval = null;
    const update = () => display.textContent = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
    const reset = () => { if (interval) clearInterval(interval); interval = null; seconds = Math.max(1, Number(input.value) || 5) * 60; update(); start.textContent = 'Start'; };
    win.querySelector('[data-timer="reset"]').addEventListener('click', reset);
    input.addEventListener('change', () => { if (!interval) reset(); });
    start.addEventListener('click', () => {
      if (interval) { clearInterval(interval); interval = null; start.textContent = 'Resume'; return; }
      if (seconds <= 0) reset();
      start.textContent = 'Pause';
      interval = setInterval(() => { seconds--; update(); if (seconds <= 0) { clearInterval(interval); interval = null; seconds = 0; start.textContent = 'Start'; } }, 1000);
    });
    win.querySelector('.openx-float-close').addEventListener('click', () => { if (interval) clearInterval(interval); });
  }

  function activateButtons() {
    const mapping = { calculator: 'calculator', scientific: 'scientific', timer: 'timer' };

    // Clone the three menu buttons to remove every old click handler that was
    // attached by the previous modal/iframe implementations.
    document.querySelectorAll('[data-openx-modal]').forEach(btn => {
      const type = mapping[btn.dataset.openxModal];
      if (!type) return;

      const clean = btn.cloneNode(true);
      clean.removeAttribute('data-openx-modal');
      clean.dataset.openxUtility = type;
      clean.dataset.openxFloatingBound = '1';
      btn.replaceWith(clean);
    });

    // One delegated handler guarantees Calculator, Scientific Calculator and
    // Timer all use the same floating-window system.
    if (!document.documentElement.dataset.openxFloatingDelegated) {
      document.documentElement.dataset.openxFloatingDelegated = '1';
      document.addEventListener('click', e => {
        const btn = e.target.closest('[data-openx-utility]');
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        document.getElementById('moreDropdownMenu')?.classList.add('hidden');
        createWindow(btn.dataset.openxUtility);
      }, true);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', activateButtons, { once:true });
  else activateButtons();
})();


// =========================================================
// OPENX INTERACTIVE MIND MAP — FLOATING WORKSPACE
// =========================================================
(() => {
  let mindMapZ = 10000080;
  let mapCounter = 0;

  function openMindMap() {
    const existing = document.createElement('section');
    const id = `openxMindMap${++mapCounter}`;
    existing.id = id;
    existing.className = 'openx-mindmap-window';
    existing.style.left = `${Math.max(18, 60 + (mapCounter * 18) % 180)}px`;
    existing.style.top = `${Math.max(18, 55 + (mapCounter * 14) % 120)}px`;
    existing.style.zIndex = ++mindMapZ;

    existing.innerHTML = `
      <header class="openx-mindmap-header">
        <div class="openx-mindmap-title">⌘ Mind Map</div>
        <div class="openx-mindmap-actions">
          <button type="button" data-mm-action="add" title="Add child">＋</button>
          <button type="button" data-mm-action="delete" title="Delete selected">🗑</button>
          <button type="button" data-mm-action="min" title="Minimize">−</button>
          <button type="button" data-mm-action="close" title="Close">×</button>
        </div>
      </header>
      <div class="openx-mindmap-toolbar">
        <button type="button" data-mm-action="add">＋ Add Branch</button>
        <span class="openx-mindmap-hint">Select a node • drag to move • double-click text to edit</span>
      </div>
      <div class="openx-mindmap-canvas">
        <svg class="openx-mindmap-lines" aria-hidden="true"></svg>
        <div class="openx-mindmap-node openx-mindmap-root" data-node="root" contenteditable="false" style="left:44%;top:42%">Main Topic</div>
      </div>
    `;
    document.body.appendChild(existing);
    setupMindMap(existing);
    return existing;
  }

  function setupMindMap(win) {
    const header = win.querySelector('.openx-mindmap-header');
    const canvas = win.querySelector('.openx-mindmap-canvas');
    const svg = win.querySelector('.openx-mindmap-lines');
    const nodes = new Map();
    const children = new Map([['root', new Set()]]);
    let selectedId = 'root';
    let nextNode = 0;

    function bringFront() { win.style.zIndex = ++mindMapZ; }

    function nodeEl(id) { return nodes.get(id) || win.querySelector(`[data-node="${id}"]`); }

    function initNode(el, parentId = null) {
      const id = el.dataset.node;
      nodes.set(id, el);
      if (!children.has(id)) children.set(id, new Set());
      if (parentId) children.get(parentId).add(id);
      el.dataset.parent = parentId || '';

      el.addEventListener('pointerdown', e => {
        if (e.target.closest('.openx-mindmap-handle')) return;
        if (el.isContentEditable) return;
        e.stopPropagation();
        select(id);
        bringFront();
        const rect = el.getBoundingClientRect();
        const cRect = canvas.getBoundingClientRect();
        const dx = e.clientX - rect.left;
        const dy = e.clientY - rect.top;
        let dragging = true;
        el.setPointerCapture?.(e.pointerId);

        const move = ev => {
          if (!dragging) return;
          const x = Math.max(0, Math.min(canvas.clientWidth - el.offsetWidth, ev.clientX - cRect.left - dx));
          const y = Math.max(0, Math.min(canvas.clientHeight - el.offsetHeight, ev.clientY - cRect.top - dy));
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
          drawLines();
        };
        const stop = ev => {
          dragging = false;
          try { el.releasePointerCapture?.(ev.pointerId); } catch (_) {}
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerup', stop);
          el.removeEventListener('pointercancel', stop);
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', stop);
        el.addEventListener('pointercancel', stop);
      });

      el.addEventListener('dblclick', e => {
        e.stopPropagation();
        select(id);
        el.contentEditable = 'true';
        el.focus();
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(range);
      });

      el.addEventListener('blur', () => {
        el.contentEditable = 'false';
        if (!el.textContent.trim()) el.textContent = 'New Idea';
        drawLines();
      });

      el.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
        if (e.key === 'Escape') { e.preventDefault(); el.blur(); }
      });

      return el;
    }

    initNode(nodeEl('root'));

    function select(id) {
      selectedId = id;
      win.querySelectorAll('.openx-mindmap-node').forEach(n => n.classList.toggle('is-selected', n.dataset.node === id));
      renderHandles();
    }

    function renderHandles() {
      win.querySelectorAll('.openx-mindmap-handle').forEach(h => h.remove());
      const el = nodeEl(selectedId);
      if (!el) return;
      ['left','right','top','bottom'].forEach(side => {
        const h = document.createElement('button');
        h.type = 'button';
        h.className = `openx-mindmap-handle ${side}`;
        h.title = 'Add connected idea';
        h.dataset.mmHandle = side;
        h.textContent = '+';
        h.addEventListener('pointerdown', e => e.stopPropagation());
        h.addEventListener('click', e => {
          e.stopPropagation();
          addChild(selectedId, side);
        });
        el.appendChild(h);
      });
    }

    function addChild(parentId = selectedId, side = 'right') {
      const parent = nodeEl(parentId);
      if (!parent) return;
      const id = `n${++nextNode}`;
      const n = document.createElement('div');
      n.className = 'openx-mindmap-node';
      n.dataset.node = id;
      n.contentEditable = 'false';
      n.textContent = 'New Idea';

      const x = parent.offsetLeft, y = parent.offsetTop;
      const gap = 180;
      const positions = {
        right: [x + parent.offsetWidth + gap, y],
        left: [x - gap - 120, y],
        top: [x, y - 105],
        bottom: [x, y + 105]
      };
      const [px, py] = positions[side] || positions.right;
      n.style.left = `${Math.max(10, Math.min(canvas.clientWidth - 135, px))}px`;
      n.style.top = `${Math.max(10, Math.min(canvas.clientHeight - 60, py))}px`;
      canvas.appendChild(n);
      initNode(n, parentId);
      select(id);
      drawLines();

      requestAnimationFrame(() => {
        n.contentEditable = 'true';
        n.focus();
        const range = document.createRange(); range.selectNodeContents(n); range.collapse(false);
        const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      });
    }

    function deleteBranch(id = selectedId) {
      if (id === 'root') return;
      const removeTree = nodeId => {
        [...(children.get(nodeId) || [])].forEach(removeTree);
        const parentId = nodeEl(nodeId)?.dataset.parent;
        if (parentId) children.get(parentId)?.delete(nodeId);
        nodeEl(nodeId)?.remove();
        nodes.delete(nodeId);
        children.delete(nodeId);
      };
      const parent = nodeEl(id)?.dataset.parent || 'root';
      removeTree(id);
      select(parent);
      drawLines();
    }

    function anchor(el) {
      return {
        x: el.offsetLeft + el.offsetWidth / 2,
        y: el.offsetTop + el.offsetHeight / 2
      };
    }

    function drawLines() {
      svg.setAttribute('viewBox', `0 0 ${canvas.clientWidth} ${canvas.clientHeight}`);
      svg.innerHTML = '';
      nodes.forEach((el, id) => {
        const parentId = el.dataset.parent;
        if (!parentId) return;
        const parent = nodeEl(parentId);
        if (!parent) return;
        const a = anchor(parent), b = anchor(el);
        const dx = Math.max(70, Math.abs(b.x - a.x) * 0.5);
        const dir = b.x >= a.x ? 1 : -1;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', 'openx-mindmap-path');
        path.setAttribute('d', `M ${a.x} ${a.y} C ${a.x + dx * dir} ${a.y}, ${b.x - dx * dir} ${b.y}, ${b.x} ${b.y}`);
        svg.appendChild(path);
      });
    }

    canvas.addEventListener('pointerdown', () => {
      win.querySelectorAll('.openx-mindmap-node').forEach(n => n.classList.remove('is-selected'));
      win.querySelectorAll('.openx-mindmap-handle').forEach(h => h.remove());
    });

    win.addEventListener('pointerdown', bringFront);
    win.querySelectorAll('[data-mm-action="add"]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); addChild(selectedId, 'right');
    }));
    win.querySelector('[data-mm-action="delete"]').addEventListener('click', () => deleteBranch());
    win.querySelector('[data-mm-action="close"]').addEventListener('click', () => win.remove());
    win.querySelector('[data-mm-action="min"]').addEventListener('click', e => {
      const min = win.classList.toggle('is-minimized');
      e.currentTarget.textContent = min ? '+' : '−';
    });

    // Drag whole mind map window using its header.
    let dragging = false, sx = 0, sy = 0, bx = 0, by = 0;
    header.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      bringFront(); dragging = true;
      const r = win.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; bx = r.left; by = r.top;
      header.setPointerCapture?.(e.pointerId);
    });
    header.addEventListener('pointermove', e => {
      if (!dragging) return;
      win.style.left = `${Math.max(0, bx + e.clientX - sx)}px`;
      win.style.top = `${Math.max(0, by + e.clientY - sy)}px`;
    });
    const stop = () => { dragging = false; };
    header.addEventListener('pointerup', stop);
    header.addEventListener('pointercancel', stop);

    new ResizeObserver(drawLines).observe(canvas);
    window.addEventListener('resize', drawLines);
    select('root');
    requestAnimationFrame(drawLines);
  }

  function activateMindMap() {
    document.querySelectorAll('[data-openx-modal="mindmap"]').forEach(btn => {
      const clean = btn.cloneNode(true);
      clean.removeAttribute('data-openx-modal');
      clean.dataset.openxMindmap = '1';
      btn.replaceWith(clean);
    });

    if (!document.documentElement.dataset.openxMindmapDelegated) {
      document.documentElement.dataset.openxMindmapDelegated = '1';
      document.addEventListener('click', e => {
        const btn = e.target.closest('[data-openx-mindmap]');
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        document.getElementById('moreDropdownMenu')?.classList.add('hidden');
        openMindMap();
      }, true);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', activateMindMap, {once:true});
  else activateMindMap();
})();





// ==========================================
// OPENX AI CHATBOT - GROQ INTEGRATION
// ==========================================
async function askOpenXAI(message) {
  // Pointing to your local Groq Express server
 const endpoint = 'https://openx-ai-backend.onrender.com/api/chat';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  // ...

  let data = {};
  try { data = await response.json(); } catch (_) {}
  if (!response.ok) {
    throw new Error(data.error || `AI request failed (${response.status})`);
  }
  if (!data.reply) throw new Error('Invalid AI response');
  return data.reply;
}

