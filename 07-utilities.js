        ang = ((ang % 360) + 360) % 360;
        if (ang > 180) ang = (ang >= 270) ? 0 : 180;
        if (e.shiftKey) ang = Math.round(ang / 5) * 5;
        armAngle = ang; 
        updateArms();
        return;
    }
    if (!protAction) return;
    const cx2 = e.clientX, cy2 = e.clientY;
    if (protAction === 'move') { protPosX = pSPX + (cx2 - pSX); protPosY = pSPY + (cy2 - pSY); }
    else if (protAction === 'rotate') { const r = protContainer.getBoundingClientRect(); const ox = r.left + r.width / 2, oy = r.top + r.height * 0.88; protRot = Math.atan2(cy2 - oy, cx2 - ox) * (180 / Math.PI) - pSA; }
    else if (protAction === 'resize') { protWidth = Math.max(250, pSW + (cx2 - pSX) * 2); protContainer.style.width = protWidth + 'px'; }
    updateProt();
}, true);

window.addEventListener('pointerup', function() {
    armDragging = false;
    protAction = null;
}, true);

if (protContainer) {
    document.getElementById('prot-btn-move')?.addEventListener('pointerdown', e => pDown(e, 'move'));
    document.getElementById('prot-btn-rotate')?.addEventListener('pointerdown', e => pDown(e, 'rotate'));
    document.getElementById('prot-btn-resize')?.addEventListener('pointerdown', e => pDown(e, 'resize'));
    document.getElementById('prot-btn-reset')?.addEventListener('pointerdown', e => { e.stopPropagation(); protRot = 0; updateProt(); });
    document.getElementById('prot-btn-flip')?.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); armFlipped = !armFlipped; armAngle = 0; updateArms(); });
    document.getElementById('prot-btn-delete')?.addEventListener('pointerdown', e => { window.closeProtractor(); });
}

window.closeProtractor = function () {
    if (protContainer) protContainer.style.display = 'none';
    document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
};


// ----------------------------------------------------
// 3. RULER ENGINE
// ----------------------------------------------------
const PPC = 62, RH = 88, RTOP = 52, RMIN = 3, RMAX = 30;
const rW2 = document.getElementById('ruler-wrapper');
const rCvs = document.getElementById('ruler-canvas');
const rCtx2 = rCvs ? rCvs.getContext('2d') : null;
const rkn = document.getElementById('rot-knob');
const rst = document.getElementById('rot-stem');
const rrsz = document.getElementById('ruler-resize-handle');
const rmv = document.getElementById('ruler-move-btn');
const rrst = document.getElementById('ruler-reset-btn');
let rSt = { x: 0, y: 0, cm: 15, angle: 0 };
let rulerVisible = false;

function rWpx() { return Math.round(rSt.cm * PPC); }
function rTransform() {
    if (!rW2) return;
    const w = rWpx();
    rW2.style.left = rSt.x + 'px'; rW2.style.top = (rSt.y - RTOP) + 'px';
    rW2.style.transformOrigin = `${w / 2}px ${RTOP + RH / 2}px`;
    rW2.style.transform = `rotate(${rSt.angle}deg)`;
}

function rRR(c, x, y, w, h, r2) {
    c.beginPath(); c.moveTo(x + r2, y); c.lineTo(x + w - r2, y); c.arcTo(x + w, y, x + w, y + r2, r2); c.lineTo(x + w, y + h - r2); c.arcTo(x + w, y + h, x + w - r2, y + h, r2); c.lineTo(x + r2, y + h); c.arcTo(x, y + h, x, y + h - r2, r2); c.lineTo(x, y + r2); c.arcTo(x, y, x + r2, y, r2); c.closePath();
}

function rScale(w) {
    const sx = 6, tb = 6, tmm = rSt.cm * 10;
    for (let mm = 0; mm <= tmm; mm++) {
        const x = sx + mm * PPC / 10; if (x > w - 4) break;
        let th2, lw2, col;
        if (mm % 10 === 0) { th2 = 28; lw2 = 2; col = '#2c3e50'; }
        else if (mm % 5 === 0) { th2 = 19; lw2 = 1.5; col = 'rgba(44,62,80,0.8)'; }
        else if (mm % 2 === 0) { th2 = 10; lw2 = 1; col = 'rgba(44,62,80,0.55)'; }
        else { th2 = 6; lw2 = 0.8; col = 'rgba(44,62,80,0.38)'; }
        rCtx2.strokeStyle = col; rCtx2.lineWidth = lw2; rCtx2.lineCap = 'round';
        rCtx2.beginPath(); rCtx2.moveTo(x, tb); rCtx2.lineTo(x, tb + th2); rCtx2.stroke();
        if (mm % 10 === 0) { rCtx2.font = 'bold 13px "Courier New",monospace'; rCtx2.fillStyle = '#2c3e50'; rCtx2.textBaseline = 'top'; rCtx2.textAlign = mm === 0 ? 'left' : 'center'; rCtx2.fillText(mm === 0 ? '0' : String(mm / 10), mm === 0 ? x + 2 : x, tb + th2 + 3); }
    }
    rCtx2.lineCap = 'butt';
}

window.__redrawRuler = function () {
    if (!rCvs || !rCtx2) return;
    const w = rWpx();
    const rDpr2 = window.devicePixelRatio || 1;
    rCvs.width = w * rDpr2; rCvs.height = RH * rDpr2;
    rCvs.style.width = w + 'px'; rCvs.style.height = RH + 'px';
    rCtx2.scale(rDpr2, rDpr2);

    rCtx2.fillStyle = 'rgba(255,255,255,0.85)';
    rRR(rCtx2, 0, 0, w, RH, 6); rCtx2.fill();

    rCtx2.strokeStyle = 'rgba(0,0,0,0.15)'; rCtx2.lineWidth = 1.2;
    rRR(rCtx2, 0.5, 0.5, w - 1, RH - 1, 6); rCtx2.stroke();

    rCtx2.strokeStyle = 'rgba(0,0,0,0.15)'; rCtx2.lineWidth = 0.8; rCtx2.setLineDash([5, 4]);
    rCtx2.beginPath(); rCtx2.moveTo(8, RH / 2); rCtx2.lineTo(w - 8, RH / 2); rCtx2.stroke();
    rCtx2.setLineDash([]);

    rScale(w);
    rCtx2.save(); rCtx2.translate(w, RH); rCtx2.rotate(Math.PI);
    rScale(w);
    rCtx2.restore();

    if (rkn) rkn.style.left = (w / 2 - 11) + 'px';
    if (rst) rst.style.left = (w / 2 - 1) + 'px';
    if (rmv) { rmv.style.left = (w / 2 - 11) + 'px'; rmv.style.top = (RTOP + RH / 2 - 11) + 'px'; }
    if (rrst) { rrst.style.left = '10px'; rrst.style.top = (RTOP + RH / 2 - 11) + 'px'; }
    const closeBtn = document.getElementById('ruler-close-btn');
    if (closeBtn) { closeBtn.style.left = (w - 36) + 'px'; closeBtn.style.top = (RTOP + RH / 2 - 11) + 'px'; }
    if (rrsz) { rrsz.style.left = (w - 1) + 'px'; rrsz.style.top = (RTOP + RH / 2 - 11) + 'px'; }
}

function snapRuler(cx2, cy2) {
    const r = rCvs.getBoundingClientRect();
    const rad = rSt.angle * Math.PI / 180;
    const ux = Math.cos(rad), uy = Math.sin(rad);
    const rcx = (r.left + r.right) / 2;
    const rcy = (r.top + r.bottom) / 2;
    const perpX = -Math.sin(rad);
    const perpY = Math.cos(rad);
    const edgeX = rcx - perpX * (RH / 2);
    const edgeY = rcy - perpY * (RH / 2);
    const dx = cx2 - edgeX;
    const dy = cy2 - edgeY;
    const proj = dx * ux + dy * uy;
    return { x: edgeX + proj * ux, y: edgeY + proj * uy, proj };
}

let rLA = false, rLSX, rLSY, rLCX, rLCY;
let rulerTracePoints = [];

function rPD(e) {
    if (!rulerVisible || !e.target.closest('#ruler-canvas')) return;
    const p = e.touches ? e.touches[0] : e;
    const sn = snapRuler(p.clientX, p.clientY);
    const dr = canvas.getBoundingClientRect();
    rLSX = sn.x - dr.left; rLSY = sn.y - dr.top; rLCX = rLSX; rLCY = rLSY;
    rLA = true;
    rulerTracePoints = [{ x: rLSX, y: rLSY }];
    e.preventDefault();
}

function rPM(e) {
    if (!rLA) return;
    const p = e.touches ? e.touches[0] : e;
    const sn = snapRuler(p.clientX, p.clientY);
    const dr = canvas.getBoundingClientRect();
    rLCX = sn.x - dr.left; rLCY = sn.y - dr.top;
    rulerTracePoints.push({ x: rLCX, y: rLCY });

    if(typeof draftCtx !== 'undefined' && draftCtx) {
        draftCtx.clearRect(0, 0, canvas.width, canvas.height);
        draftCtx.save();
        draftCtx.globalCompositeOperation = 'source-over';
        let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
        draftCtx.strokeStyle = colorToUse;
        draftCtx.lineWidth = sizeToUse;
        draftCtx.lineCap = 'round';
        draftCtx.beginPath();
        draftCtx.moveTo(rLSX, rLSY);
        draftCtx.lineTo(rLCX, rLCY);
        draftCtx.stroke();
        draftCtx.restore();
    }
    e.preventDefault();
}

function rPU() {
    if (!rLA) return;
    rLA = false;
    if (rulerTracePoints.length > 1) {
        let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
        shapes.push({ tool: 'line', x1: rLSX, y1: rLSY, x2: rLCX, y2: rLCY, color: colorToUse, size: sizeToUse });
        if(typeof draftCtx !== 'undefined' && draftCtx) draftCtx.clearRect(0, 0, canvas.width, canvas.height);
        if(typeof saveState === 'function') saveState();
        if(typeof redrawBoard === 'function') redrawBoard();
    }
}

if (rCvs) {
    rCvs.addEventListener('pointerdown', rPD);
    document.addEventListener('pointermove', rPM);
    document.addEventListener('pointerup', rPU);
    document.addEventListener('pointercancel', rPU);

    let dn = false, sx, sy, ox, oy;
    if (rmv) rmv.addEventListener('pointerdown', e => { dn = true; sx = e.clientX; sy = e.clientY; ox = rSt.x; oy = rSt.y; e.preventDefault(); e.stopPropagation(); });
    document.addEventListener('pointermove', e => { if (!dn) return; rSt.x = ox + e.clientX - sx; rSt.y = oy + e.clientY - sy; rTransform(); });
    document.addEventListener('pointerup', () => { dn = false; });

    let d2n = false, s2x, s2y, oc;
    if (rrsz) rrsz.addEventListener('pointerdown', e => { d2n = true; s2x = e.clientX; s2y = e.clientY; oc = rSt.cm; e.preventDefault(); e.stopPropagation(); });
    document.addEventListener('pointermove', e => {
        if (!d2n) return;
        const rad = rSt.angle * Math.PI / 180;
        const proj = (e.clientX - s2x) * Math.cos(rad) + (e.clientY - s2y) * Math.sin(rad);
        const raw = oc + proj / PPC;
        rSt.cm = Math.max(RMIN, Math.min(RMAX, Math.round(raw * 20) / 20));
        window.__redrawRuler();
        rTransform();
    });
    document.addEventListener('pointerup', () => { d2n = false; });

    let r3n = false;
    if (rkn) rkn.addEventListener('pointerdown', e => { r3n = true; e.preventDefault(); e.stopPropagation(); });
    document.addEventListener('pointermove', e => {
        if (!r3n) return;
        const r = rCvs.getBoundingClientRect();
        const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
        rSt.angle = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI + 90;
        rTransform();
    });
    document.addEventListener('pointerup', () => { r3n = false; });

    if (rrst) rrst.addEventListener('click', () => { rSt.angle = 0; rTransform(); });
    document.getElementById('ruler-close-btn')?.addEventListener('click', () => window.closeRuler());
}

window.closeRuler = function () {
    rulerVisible = false;
    if (rW2) rW2.style.display = 'none';
    document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
};

// ----------------------------------------------------
// 4. BINDINGS TO DROPDOWN MENUS
// ----------------------------------------------------
document.getElementById('btnGeoCompass')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  isCompassVisible = true;
  compass.x = window.innerWidth / 2;
  compass.y = window.innerHeight / 2;
  if (compCanvas) {
    compCanvas.style.display = 'block';
    resizeCompass();
    if (typeof renderCompass === 'function') renderCompass();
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
    if (typeof updateArms === 'function') updateArms();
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
  
