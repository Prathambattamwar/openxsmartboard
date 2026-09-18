        const emptyEl = document.createElement("div");
        emptyEl.className = "sim-item";
        emptyEl.innerText = "Coming Soon...";
        emptyEl.style.cursor = "default";
        emptyEl.style.opacity = "0.6";
        subjContent.appendChild(emptyEl);
      } else {
        sims.forEach(sim => {
          const simEl = document.createElement("div");
          simEl.className = "sim-item";
          simEl.innerText = sim.name;
          simEl.onclick = () => loadSimulation(sim.name, sim.url, sim.external);
          subjContent.appendChild(simEl);
        });
      }
    }

    // Dropdown expanding/collapsing logic
    subjHeader.onclick = () => {
      subjContent.classList.toggle("hidden");
      const icon = subjHeader.querySelector('.material-symbols-outlined');
      if (icon) {
        icon.innerText = subjContent.classList.contains("hidden") ? "⌄" : "^";
      }
    };

    container.appendChild(subjHeader);
    container.appendChild(subjContent);
  }
}


// -----------------------------------------
// 4. Sketchfab 3D Models Integration (API)
// -----------------------------------------
window.performSketchfabSearch = async function() {
  const searchInput = document.getElementById('searchInput');
  const container = document.getElementById("simTree");

  if (!searchInput || !container) return;

  const query = searchInput.value.trim();

  if (!query) {
    container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 24px; font-size: 0.9rem;">Please enter a search term (e.g., <i>Human heart</i>, <i>Brain</i>, <i>DNA</i>).</p>';
    return;
  }

  // Loader UI
  container.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 20px;"><span class="material-symbols-outlined" style="animation: spin 2s linear infinite;">autorenew</span><br>Loading 3D models...</div>';

  try {
    const response = await fetch(`https://api.sketchfab.com/v3/search?type=models&q=${encodeURIComponent(query)}`);
    const data = await response.json();

    container.innerHTML = ''; // clear loading state

    if (!data.results || data.results.length === 0) {
      container.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">No 3D models found for "${query}".</p>`;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'sketchfab-grid';

    data.results.forEach(model => {
      // Pick best thumbnail image available from the API 
      const thumbUrl = model.thumbnails?.images?.find(img => img.width >= 200)?.url || model.thumbnails?.images?.[0]?.url || '';

      const card = document.createElement('div');
      card.className = 'sketchfab-card';
      card.title = model.name;
      card.onclick = () => loadSketchfabModel(model.name, model.uid);

      card.innerHTML = `
        <img src="${thumbUrl}" alt="${model.name}" loading="lazy">
        <h4>${model.name}</h4>
      `;
      grid.appendChild(card);
    });

    container.appendChild(grid);
  } catch (error) {
    console.error('Error fetching 3D models:', error);
    container.innerHTML = '<p style="text-align: center; color: #f87171; padding: 20px;">Failed to load models. Try again.</p>';
  }
}

window.loadSketchfabModel = function(name, uid) {
  const iframe = document.getElementById("phetIframe");
  const placeholder = document.getElementById("whiteboardPlaceholder");
  const titleSpan = document.getElementById("active-sim-title");
  const modelControls = document.getElementById("sketchfabControls");

  if (!iframe || !placeholder) return;

  placeholder.classList.add("hidden");
  iframe.classList.remove("hidden");
  if(titleSpan) titleSpan.innerHTML = `<span class="material-symbols-outlined" style="font-size: 1rem; vertical-align: text-bottom; color: var(--primary);">view_in_ar</span> ${name}`;
  if(modelControls) modelControls.classList.remove("hidden");

  // Initialize Sketchfab Viewer API via their injected JS
  viewerAPI = null;
  const client = new Sketchfab('1.12.1', iframe);
  
  client.init(uid, {
    autostart: 1,
    ui_theme: 'dark',
    success: function onSuccess(api) {
      viewerAPI = api;
      api.start();
    },
    error: function onError() {
      console.error('Sketchfab API Error');
    }
  });
}

// 3D Play/Pause Controls
window.playAnimation = function() {
  if (viewerAPI) viewerAPI.play();
}

window.pauseAnimation = function() {
  if (viewerAPI) viewerAPI.pause();
}


// -----------------------------------------
// General Content loading and filtering 
// -----------------------------------------
window.loadSimulation = function(name, url, external = false) {
  if (external) {
    window.open(url, '_blank');
    return;
  }

  // Hide 3D playback controls if switching away from 3D models to standard iframe logic
  const modelControls = document.getElementById("sketchfabControls");
  if (modelControls) modelControls.classList.add("hidden");
  viewerAPI = null;

  const iframe = document.getElementById("phetIframe");
  const placeholder = document.getElementById("whiteboardPlaceholder");
  const titleSpan = document.getElementById("active-sim-title");

  if (iframe && placeholder) {
    iframe.src = url;
    iframe.classList.remove("hidden");
    placeholder.classList.add("hidden");
    
    let icon = "science";
    if(currentMode === "videos") icon = "smart_display";
    if(currentMode === "ebooks") icon = "menu_book";
    
    if (titleSpan) {
        titleSpan.innerHTML = `<span class="material-symbols-outlined" style="font-size: 1rem; vertical-align: text-bottom; color: var(--primary);">${icon}</span> ${name}`;
    }
  }
}

window.filterSimulations = function() {
  const searchInput = document.getElementById("searchInput");
  if (!searchInput) return;

  const query = searchInput.value.toLowerCase();
  const items = document.querySelectorAll(".sim-item");

  items.forEach(item => {
    const text = item.innerText.toLowerCase();
    if (text.includes(query)) {
      item.classList.remove("hidden");
    } else {
      item.classList.add("hidden");
    }
  });
}

// ============================================================================
// --- PREMIUM GEOMETRY INSTRUMENTS ENGINE (NODE-BASED & TRACING) ---
// ============================================================================

const ICONS = {
  close: `<svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  move: `<svg viewBox="0 0 24 24"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M19 9l3 3-3 3M9 19l3 3-3 3M2 12h20M12 2v20"/></svg>`,
  rotate: `<svg viewBox="0 0 24 24"><path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>`,
  resize: `<svg viewBox="0 0 24 24"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M4 12h16"/></svg>`,
  draw: `<svg viewBox="0 0 24 24"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`
};

// ============================================================================
// --- PREMIUM GEOMETRY INSTRUMENTS ENGINE (CANVAS & SVG BASED) ---
// ============================================================================

// ----------------------------------------------------
// 1. COMPASS ENGINE
// ----------------------------------------------------
const compCanvas = document.getElementById('compassCanvas');
const cCtx = compCanvas ? compCanvas.getContext('2d') : null;
let compW, compH, isCompassVisible = false;

const compass = {
    x: 0, y: 0, radius: 120, legLen: 220, angle: 0, color: '#22c55e',
    action: null, rotOffset: 0, scale: 1, startScale: 1, startDist: 1, moveOffsetX: 0, moveOffsetY: 0
};
const hndl = { move: {}, spread: {}, draw: {}, rot: {}, resize: {}, close: {} };

// USING STANDARD UNICODE INSTEAD OF FONT AWESOME FOR GUARANTEED VISIBILITY
const Icons = { move: '✥', gap: '↔', rot: '↻', resize: '⤢', close: '✖' };

function resizeCompass() {
    if (!compCanvas) return;
    compW = window.innerWidth; compH = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    compCanvas.width = compW * dpr; compCanvas.height = compH * dpr;
    cCtx.scale(dpr, dpr);
    if (compass.x === 0) { compass.x = compW / 2; compass.y = compH / 2; }
    if (isCompassVisible) renderCompass();
}
window.addEventListener('resize', resizeCompass);

function drawIconC(ctx, x, y, icon, isMain = false, angle = 0) {
    ctx.save();
    if (isMain) {
        ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34,197,94,0.4)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.stroke();
    } else {
        ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(0,0,0,0.3)';
        const g = ctx.createLinearGradient(x - 12, y - 12, x + 12, y + 12);
        g.addColorStop(0, icon === Icons.close ? '#ff7675' : '#5b8def');
        g.addColorStop(1, icon === Icons.close ? '#d63031' : '#7c6dea');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.shadowBlur = 0;
        ctx.fillStyle = 'white'; 
        ctx.font = 'bold 18px Arial'; // NATIVE FONT FIX
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(icon, 0, 1); ctx.restore();
    }
    ctx.restore();
}

function renderCompass() {
    if (!cCtx) return;
    cCtx.clearRect(0, 0, compW, compH);
    const s = compass.scale;
    compass.color = (typeof currentColor !== 'undefined' ? currentColor : '#22c55e');
    const scaledLeg = compass.legLen * s;
    const px = compass.x + compass.radius * Math.cos(compass.angle);
    const py = compass.y + compass.radius * Math.sin(compass.angle);
    const dx = px - compass.x, dy = py - compass.y, dist = Math.sqrt(dx * dx + dy * dy);
    const midX = (compass.x + px) / 2, midY = (compass.y + py) / 2;
    const hLeg = Math.sqrt(Math.max(0, scaledLeg ** 2 - (dist / 2) ** 2));
    const aToMid = Math.atan2(dy, dx);
    const hx = midX + hLeg * Math.cos(aToMid - Math.PI / 2), hy = midY + hLeg * Math.sin(aToMid - Math.PI / 2);
    const aN = Math.atan2(compass.y - hy, compass.x - hx), aP = Math.atan2(py - hy, px - hx);
    const aH = Math.atan2(hy - midY, hx - midX);

    hndl.move = { x: compass.x - 80 * s * Math.cos(aN), y: compass.y - 80 * s * Math.sin(aN) };
    hndl.spread = { x: px - 80 * s * Math.cos(aP), y: py - 80 * s * Math.sin(aP) };
    hndl.draw = { x: px, y: py }; hndl.rot = { x: hx, y: hy };
    hndl.resize = { x: hx + 55 * s * Math.cos(aH), y: hy + 55 * s * Math.sin(aH) };
    hndl.close = { x: hndl.resize.x + 38 * s, y: hndl.resize.y };

    cCtx.lineCap = 'round'; cCtx.lineJoin = 'round';
    cCtx.save(); cCtx.translate(hx, hy); cCtx.rotate(aToMid);
    const tw = cCtx.createLinearGradient(0, 0, 0, -45 * s);
    tw.addColorStop(0, '#7f8c8d'); tw.addColorStop(1, '#bdc3c7'); cCtx.fillStyle = tw;
    cCtx.beginPath(); cCtx.moveTo(-6 * s, 0); cCtx.lineTo(6 * s, 0); cCtx.lineTo(2 * s, -45 * s); cCtx.lineTo(-2 * s, -45 * s); cCtx.closePath(); cCtx.fill(); cCtx.restore();
    
    cCtx.save();
    const mg = cCtx.createLinearGradient(hx, hy, compass.x, compass.y);
    mg.addColorStop(0, '#bdc3c7'); mg.addColorStop(1, '#7f8c8d');
    cCtx.strokeStyle = mg; cCtx.lineWidth = 14 * s;
    const nsx = compass.x - 20 * s * Math.cos(aN), nsy = compass.y - 20 * s * Math.sin(aN);
    cCtx.beginPath(); cCtx.moveTo(hx, hy); cCtx.lineTo(nsx, nsy); cCtx.stroke();
    cCtx.fillStyle = '#7f8c8d';
    cCtx.beginPath(); cCtx.moveTo(compass.x, compass.y); cCtx.lineTo(nsx + 6 * s * Math.cos(aN + Math.PI / 2), nsy + 6 * s * Math.sin(aN + Math.PI / 2)); cCtx.lineTo(nsx + 6 * s * Math.cos(aN - Math.PI / 2), nsy + 6 * s * Math.sin(aN - Math.PI / 2)); cCtx.fill(); cCtx.restore();
    
    cCtx.save();
    cCtx.strokeStyle = '#bdc3c7'; cCtx.lineWidth = 14 * s;
    const psx = px - 25 * s * Math.cos(aP), psy = py - 25 * s * Math.sin(aP);
    cCtx.beginPath(); cCtx.moveTo(hx, hy); cCtx.lineTo(psx, psy); cCtx.stroke();
    cCtx.fillStyle = '#f59e0b';
    cCtx.beginPath(); cCtx.moveTo(px, py); cCtx.lineTo(px - 30 * s * Math.cos(aP - 0.25), py - 30 * s * Math.sin(aP - 0.25)); cCtx.lineTo(px - 30 * s * Math.cos(aP + 0.25), py - 30 * s * Math.sin(aP + 0.25)); cCtx.fill();
    cCtx.fillStyle = compass.color;
    cCtx.beginPath(); cCtx.moveTo(px, py); cCtx.lineTo(px - 12 * s * Math.cos(aP - 0.15), py - 12 * s * Math.sin(aP - 0.15));
    cCtx.lineTo(px - 12 * s * Math.cos(aP + 0.15), py - 12 * s * Math.sin(aP + 0.15)); cCtx.fill(); cCtx.restore();

    cCtx.save();
    const hg = cCtx.createRadialGradient(hx, hy, 5 * s, hx, hy, 20 * s);
    hg.addColorStop(0, '#ecf0f1'); hg.addColorStop(1, '#95a5a6'); cCtx.fillStyle = hg;
    cCtx.beginPath(); cCtx.arc(hx, hy, 18 * s, 0, Math.PI * 2); cCtx.fill();
    cCtx.strokeStyle = '#7f8c8d'; cCtx.lineWidth = 2 * s; cCtx.stroke(); cCtx.restore();
    
    drawIconC(cCtx, hndl.draw.x, hndl.draw.y, '', true);
    drawIconC(cCtx, hndl.move.x, hndl.move.y, Icons.move);
    drawIconC(cCtx, hndl.spread.x, hndl.spread.y, Icons.gap);
    drawIconC(cCtx, hndl.rot.x, hndl.rot.y, Icons.rot);
    drawIconC(cCtx, hndl.resize.x, hndl.resize.y, Icons.resize, false, -Math.PI / 4);
    drawIconC(cCtx, hndl.close.x, hndl.close.y, Icons.close);
}

let compassTracePoints = [];

function compStart(e) {
    if (!isCompassVisible) return;
    const t = e.touches ? e.touches[0] : e;
    const p = { x: t.clientX, y: t.clientY };
    const D = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);

    if (D(p.x, p.y, hndl.close.x, hndl.close.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); window.closeCompass(); return; }
    if (D(p.x, p.y, hndl.move.x, hndl.move.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'move'; compass.moveOffsetX = compass.x - p.x; compass.moveOffsetY = compass.y - p.y; return; }
    if (D(p.x, p.y, hndl.rot.x, hndl.rot.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'rot'; compass.rotOffset = Math.atan2(p.y - compass.y, p.x - compass.x) - compass.angle; return; }
    if (D(p.x, p.y, hndl.resize.x, hndl.resize.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'resize'; compass.startScale = compass.scale; compass.startDist = Math.hypot(p.x - compass.x, p.y - compass.y); return; }
    if (D(p.x, p.y, hndl.spread.x, hndl.spread.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'spread'; return; }
    if (D(p.x, p.y, hndl.draw.x, hndl.draw.y) < 35) {
        e.preventDefault(); e.stopImmediatePropagation(); 
        compass.action = 'draw'; 
        compass.lastA = Math.atan2(p.y - compass.y, p.x - compass.x);
        // FIX: Track mathematically exact rotation instead of mouse jitter
        compass.drawStartA = compass.lastA;
        compass.drawAccumulated = 0;
        return; 
    }
}

// GLOBAL EVENT INTERCEPTION FOR COMPASS
window.addEventListener('pointerdown', function(e) {
    if (!isCompassVisible) return;
    compStart(e);
}, true); // Capture phase

window.addEventListener('pointermove', function(e) {
    if (!compass.action) return; e.preventDefault();
    const t = e.touches ? e.touches[0] : e;
    const p = { x: t.clientX, y: t.clientY };
    if (compass.action === 'move') { compass.x = p.x + compass.moveOffsetX; compass.y = p.y + compass.moveOffsetY; }
    else if (compass.action === 'rot') compass.angle = Math.atan2(p.y - compass.y, p.x - compass.x) - compass.rotOffset;
    else if (compass.action === 'resize') compass.scale = Math.max((compass.radius / 2) / compass.legLen + 0.1, Math.min(3.0, compass.startScale * (Math.hypot(p.x - compass.x, p.y - compass.y) / compass.startDist)));
    else if (compass.action === 'spread') compass.radius = Math.max(30, Math.min((compass.legLen * compass.scale) * 1.95, Math.hypot(p.x - compass.x, p.y - compass.y)));
    else if (compass.action === 'draw') {
        const ca = Math.atan2(p.y - compass.y, p.x - compass.x);
        
        // FIX: Smooth accumulated angle calculation
        let diff = ca - compass.lastA;
        while (diff > Math.PI) diff -= 2 * Math.PI;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        compass.drawAccumulated += diff;
        
        const useColor = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        const useSize = typeof currentSize !== 'undefined' ? currentSize : 3;

        // Draw perfect LIVE Preview on Draft Canvas using math, not mouse paths
        if(typeof draftCtx !== 'undefined' && draftCtx) {
            draftCtx.save();
            draftCtx.globalCompositeOperation = 'source-over';
            draftCtx.strokeStyle = useColor;
            draftCtx.lineWidth = useSize;
            draftCtx.lineCap = 'round';
            draftCtx.beginPath();
            
            let ccw = compass.drawAccumulated < 0;
            draftCtx.arc(compass.x, compass.y, compass.radius, compass.drawStartA, compass.drawStartA + compass.drawAccumulated, ccw);
            draftCtx.stroke();
            draftCtx.restore();
        }
        
        compass.lastA = ca;
        compass.angle = ca;
    }
    renderCompass();
});

window.addEventListener('pointerup', function() {
    if (compass.action === 'draw' && Math.abs(compass.drawAccumulated) > 0.05) {
        const useColor = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        const useSize = typeof currentSize !== 'undefined' ? currentSize : 3;
        
        // FIX: If they drew a full 360 circle, save it natively as a Circle object!
        if (Math.abs(compass.drawAccumulated) >= Math.PI * 1.95) {
            shapes.push({ tool: 'circle', x: compass.x, y: compass.y, radius: compass.radius, color: useColor, size: useSize });
        } else {
            // FIX: If it's a partial arc, generate a dense, mathematically perfect array of points
            const perfectPoints = [];
            const steps = Math.max(10, Math.abs(compass.drawAccumulated * (180 / Math.PI))); // At least 1 point per degree
            const stepAngle = compass.drawAccumulated / steps;
            
            for (let i = 0; i <= steps; i++) {
                const currentA = compass.drawStartA + (stepAngle * i);
                perfectPoints.push({
                    x: compass.x + compass.radius * Math.cos(currentA),
                    y: compass.y + compass.radius * Math.sin(currentA)
                });
            }
            shapes.push({ tool: 'pen', points: perfectPoints, color: useColor, size: useSize });
        }

        if(typeof draftCtx !== 'undefined' && draftCtx) draftCtx.clearRect(0, 0, canvas.width, canvas.height);
        if(typeof saveState === 'function') saveState();
        if(typeof redrawBoard === 'function') redrawBoard();
    }
    compass.action = null;
});

window.closeCompass = function () {
    isCompassVisible = false;
    if (compCanvas) {
        compCanvas.style.display = 'none';
    }
};


// ----------------------------------------------------
// 2. PROTRACTOR ENGINE (SVG)
// ----------------------------------------------------
const protSvg = document.getElementById('prot-svg');
const protContainer = document.getElementById('protractor-container');
let armAngle = 0, armFlipped = false, armDragging = false;
let protPosX = window.innerWidth / 2, protPosY = window.innerHeight / 2, protRot = 0, protWidth = 300, protAction = null;
let pSA, pSX, pSY, pSW, pSPX, pSPY;

function pNs(tag){return document.createElementNS('http://www.w3.org/2000/svg',tag);}

if (protSvg) {
    let protDraw = `
      <path d="M 50 400 A 350 350 0 0 1 750 400 Z" fill="rgba(91,141,239,0.08)" stroke="rgba(91,141,239,0.3)" stroke-width="1.5"/>
      <path d="M 90 400 A 310 310 0 0 1 710 400 L 630 400 A 230 230 0 0 0 170 400 Z" fill="rgba(124,109,234,0.12)"/>
      <line x1="50" y1="400" x2="750" y2="400" stroke="#444" stroke-width="2"/>
      <circle cx="400" cy="400" r="3" fill="#444"/>
      <line x1="400" y1="390" x2="400" y2="410" stroke="#444" stroke-width="1.5"/>
      <line x1="390" y1="400" x2="410" y2="400" stroke="#444" stroke-width="1.5"/>
    `;
    for(let i=0; i<=180; i++){
      const rad=(180-i)*Math.PI/180;
      const xO=400+350*Math.cos(rad), yO=400-350*Math.sin(rad);
      const rI=i%10===0?310:i%5===0?325:335;
      const xI=400+rI*Math.cos(rad), yI=400-rI*Math.sin(rad);
      protDraw+=`<line x1="${xI}" y1="${yI}" x2="${xO}" y2="${yO}" stroke="#555" stroke-width="${i%10===0?1.5:0.6}"/>`;
      if(i%10===0){
        const xE=400+310*Math.cos(rad), yE=400-310*Math.sin(rad);
        protDraw+=`<line x1="400" y1="400" x2="${xE}" y2="${yE}" stroke="rgba(0,0,0,0.12)" stroke-width="0.8"/>`;
        const r1=285, r2=255;
        const tx1=400+r1*Math.cos(rad), ty1=400-r1*Math.sin(rad);
        const tx2=400+r2*Math.cos(rad), ty2=400-r2*Math.sin(rad);
        protDraw+=`<text x="${tx1}" y="${ty1}" font-size="13" font-weight="bold" fill="#333" text-anchor="middle" transform="rotate(${i-90},${tx1},${ty1})">${i}</text>`;
        protDraw+=`<text x="${tx2}" y="${ty2}" font-size="13" fill="#666" text-anchor="middle" transform="rotate(${i-90},${tx2},${ty2})">${180-i}</text>`;
      }
    }
    protSvg.innerHTML = protDraw;
}

const armGroup = pNs('g');
if (protSvg) {
    armGroup.setAttribute('id','arm-group');
    protSvg.appendChild(armGroup);
}

const armFixed = pNs('line');
armFixed.setAttribute('x1','400'); armFixed.setAttribute('y1','400'); armFixed.setAttribute('x2',String(400+255)); armFixed.setAttribute('y2','400');
armFixed.setAttribute('stroke','#ef4444'); armFixed.setAttribute('stroke-width','3'); armFixed.setAttribute('stroke-dasharray','10,5'); armFixed.setAttribute('pointer-events','none');
armGroup.appendChild(armFixed);

const armMoving = pNs('line');
armMoving.setAttribute('x1','400'); armMoving.setAttribute('y1','400'); armMoving.setAttribute('x2',String(400+255)); armMoving.setAttribute('y2','400');
armMoving.setAttribute('stroke','#ef4444'); armMoving.setAttribute('stroke-width','3'); armMoving.setAttribute('pointer-events','none');
armGroup.appendChild(armMoving);

const angleArc = pNs('path');
angleArc.setAttribute('fill','rgba(239,68,68,0.1)'); angleArc.setAttribute('stroke','#ef4444'); angleArc.setAttribute('stroke-width','1.5'); angleArc.setAttribute('pointer-events','none');
armGroup.appendChild(angleArc);

const angleLabel = pNs('text');
angleLabel.setAttribute('fill','#c0392b'); angleLabel.setAttribute('font-size','22'); angleLabel.setAttribute('font-weight','bold'); angleLabel.setAttribute('text-anchor','middle'); angleLabel.setAttribute('pointer-events','none');
armGroup.appendChild(angleLabel);

function makeArmHandle(label, fill){
  const g=pNs('g'); g.style.cursor='grab';
  const hit=pNs('circle'); hit.setAttribute('r','35'); hit.setAttribute('fill','transparent'); hit.setAttribute('stroke','none');
  const c=pNs('circle'); c.setAttribute('r','14'); c.setAttribute('fill',fill); c.setAttribute('stroke','#fff'); c.setAttribute('stroke-width','2.5');
  const t=pNs('text'); t.setAttribute('text-anchor','middle'); t.setAttribute('dy','6'); t.setAttribute('fill','white'); t.setAttribute('font-size','16'); t.setAttribute('font-weight','bold'); t.setAttribute('pointer-events','none'); t.textContent=label;
  g.appendChild(hit); g.appendChild(c); g.appendChild(t); armGroup.appendChild(g);
  return {g,hit,c,t};
}

const handleC = makeArmHandle('','#5b8def'); handleC.c.setAttribute('r','16');
const handleA = makeArmHandle('','#ef4444'); handleA.c.setAttribute('r','16');
const tickG = pNs('g'); tickG.style.cursor='pointer'; tickG.style.display='none';
const tickC = pNs('circle'); tickC.setAttribute('r','22'); tickC.setAttribute('fill','#22c55e'); tickC.setAttribute('stroke','#fff'); tickC.setAttribute('stroke-width','2.5');
const tickT = pNs('text'); tickT.setAttribute('text-anchor','middle'); tickT.setAttribute('dy','8'); tickT.setAttribute('fill','white'); tickT.setAttribute('font-size','22'); tickT.setAttribute('font-weight','bold'); tickT.setAttribute('pointer-events','none'); tickT.textContent='✓';
tickG.appendChild(tickC); tickG.appendChild(tickT); armGroup.appendChild(tickG);

window.updateArms = function() {
    const cx=400, cy=400, AL=255, outerR=385, rad=armAngle*Math.PI/180;
    const ax=cx+outerR*Math.cos(-rad), ay=cy+outerR*Math.sin(-rad);
    const cSide=armFlipped?-1:1, ccx=cx+385*cSide, ccy=cy;
    let ca=armAngle; if(ca<0) ca=0; if(ca>180) ca=180;
    if(armAngle!==ca){ armAngle=ca; return updateArms(); }
    
    armMoving.setAttribute('x2',ax.toFixed(1)); armMoving.setAttribute('y2',ay.toFixed(1));
    armFixed.setAttribute('x2',ccx.toFixed(1)); armFixed.setAttribute('y2',ccy.toFixed(1));
    
    handleA.hit.setAttribute('cx',ax.toFixed(1)); handleA.hit.setAttribute('cy',ay.toFixed(1));
    handleA.c.setAttribute('cx',ax.toFixed(1)); handleA.c.setAttribute('cy',ay.toFixed(1));
    handleA.t.setAttribute('x',ax.toFixed(1)); handleA.t.setAttribute('y',ay.toFixed(1));
    
    handleC.hit.setAttribute('cx',ccx.toFixed(1)); handleC.hit.setAttribute('cy',ccy.toFixed(1));
    handleC.c.setAttribute('cx',ccx.toFixed(1)); handleC.c.setAttribute('cy',ccy.toFixed(1));
    handleC.t.setAttribute('x',ccx.toFixed(1)); handleC.t.setAttribute('y',ccy.toFixed(1));
    
    const total=armFlipped?180-armAngle:armAngle;
    if(total>0.5){
        const arcR=65, sRad=armFlipped?Math.PI:0, eRad=-rad;
        const exS=cx+arcR*Math.cos(sRad), eyS=cy+arcR*Math.sin(sRad);
        const exA=cx+arcR*Math.cos(eRad), eyA=cy+arcR*Math.sin(eRad);
        const lg=total>180?1:0, sw=armFlipped?1:0;
        angleArc.setAttribute('d',`M${cx} ${cy}L${exS.toFixed(1)} ${eyS.toFixed(1)}A${arcR} ${arcR} 0 ${lg} ${sw} ${exA.toFixed(1)} ${eyA.toFixed(1)}Z`);
        let hRad=armFlipped?(Math.PI+(2*Math.PI-rad))/2-2*Math.PI:-rad/2;
        const lr=arcR+20;
        const lx=cx+lr*Math.cos(hRad), ly=cy+lr*Math.sin(hRad);
        angleLabel.setAttribute('x',lx.toFixed(1)); angleLabel.setAttribute('y',(ly+5).toFixed(1));
        angleLabel.textContent=total.toFixed(1)+'°';
        tickG.style.display='block'; tickC.setAttribute('cx',lx.toFixed(1)); tickC.setAttribute('cy',(ly-38).toFixed(1)); tickT.setAttribute('x',lx.toFixed(1)); tickT.setAttribute('y',(ly-38).toFixed(1));
    } else { angleArc.setAttribute('d',''); angleLabel.textContent=''; tickG.style.display='none'; }
    
    let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
    handleA.c.setAttribute('fill', colorToUse);
    armMoving.setAttribute('stroke', colorToUse);
    angleArc.setAttribute('stroke', colorToUse);
    angleLabel.setAttribute('fill', colorToUse);
}

function updateProt() {
    if (!protContainer) return;
    protContainer.style.width = protWidth + 'px';
    protContainer.style.left = protPosX + 'px'; protContainer.style.top = protPosY + 'px';
    protContainer.style.transform = `translate(-50%,-88.88%) rotate(${protRot}deg)`;
}

function drawProtractorLine() {
    const cRect = canvas.getBoundingClientRect();
    const bx = protPosX - cRect.left;
    const by = protPosY - cRect.top;
    const containerWidth = parseFloat(protContainer.style.width) || protWidth;
    const lineLen = (385 / 800) * containerWidth;
    const totalRad = (armAngle - protRot) * Math.PI / 180;
    const ax = bx + lineLen * Math.cos(-totalRad);
    const ay = by + lineLen * Math.sin(-totalRad);

    let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
    let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
    shapes.push({ tool: 'line', x1: bx, y1: by, x2: ax, y2: ay, color: colorToUse, size: sizeToUse });
    if(typeof saveState === 'function') saveState();
    if(typeof redrawBoard === 'function') redrawBoard();
}

const pDown = (e, ac) => {
    e.preventDefault(); e.stopPropagation(); protAction = ac;
    pSX = e.clientX || (e.touches ? e.touches[0].clientX : 0); pSY = e.clientY || (e.touches ? e.touches[0].clientY : 0);
    pSPX = protPosX; pSPY = protPosY; pSW = protWidth;
    const r = protContainer.getBoundingClientRect();
    const cx2 = r.left + r.width / 2, cy2 = r.top + r.height * 0.88;
    pSA = Math.atan2(pSY - cy2, pSX - cx2) * (180 / Math.PI) - protRot;
};

// GLOBAL EVENT INTERCEPTION FOR PROTRACTOR
window.addEventListener('pointerdown', function(e) {
    const pContainer = document.getElementById('protractor-container');
    if (!pContainer || pContainer.style.display !== 'block') return;
    const D = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
    
    // Check hit on the green checkmark
    if (tickG.style.display === 'block') {
        const tBox = tickC.getBoundingClientRect();
        const tx = tBox.left + tBox.width/2;
        const ty = tBox.top + tBox.height/2;
        if (D(e.clientX, e.clientY, tx, ty) < 25) {
            e.preventDefault(); e.stopImmediatePropagation();
            drawProtractorLine();
            return;
        }
    }
    
    // Check hit on the red rotating arm
    const aBox = handleA.c.getBoundingClientRect();
    const ax = aBox.left + aBox.width/2;
    const ay = aBox.top + aBox.height/2;
    if (D(e.clientX, e.clientY, ax, ay) < 30) {
        e.preventDefault(); e.stopImmediatePropagation();
        armDragging = true;
        return;
    }
}, true); // Capture phase

window.addEventListener('pointermove', function(e) {
    if (armDragging) {
        e.stopPropagation();
        const r = protSvg.getBoundingClientRect();
        const mx = (e.clientX - r.left) / r.width * 800, my = (e.clientY - r.top) / r.height * 450;
        const dx = mx - 400, dy = my - 400;
        let ang = -Math.atan2(dy, dx) * 180 / Math.PI - protRot;
