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

  const colors = ['#ff1c13','#ff920d','#ffc32b','#65c83d','#39268e','#416bb5','#5b9aad','#ed149b','#215d00','#050505','#948c7e','#eeeeee'];
  colors.forEach(color => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'openx-color-swatch'; b.style.background = color; b.dataset.color = color;
    colorsBox.appendChild(b);
  });
  const picker = document.createElement('input');
  picker.type = 'color'; picker.value = toolColors[currentTool] || '#000000'; picker.style.cssText='position:absolute;opacity:0;width:1px;height:1px;pointer-events:none';
  const pickWrap = document.createElement('button'); pickWrap.type='button'; pickWrap.className='openx-color-swatch picker'; pickWrap.textContent='⌕'; pickWrap.title='Custom color';
  colorsBox.append(pickWrap,picker);

  const refresh = () => {
    const c = toolColors[currentTool] || '#000000';
    preview.style.background = c; picker.value = c;
    size.max = toolMaxSizes[currentTool] || 100; size.value = toolSizes[currentTool] || 3;
    title.textContent = tray.querySelector('.openx-stylus-tool.active')?.dataset.openxName || currentTool;
    colorsBox.querySelectorAll('.openx-color-swatch[data-color]').forEach(b => b.classList.toggle('active', b.dataset.color.toLowerCase() === c.toLowerCase()));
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
    // Yahan se close() hata diya gaya hai taaki pen select karne par panel band na ho.
  });

  // Jaise hi canvas par first touch hoga, panel fatak se hat jayega
  document.getElementById('board').addEventListener('pointerdown', () => {
    if (!modal.classList.contains('hidden')) {
      close();
    }
  });
  size.addEventListener('input', () => { setToolSize(currentTool, Number(size.value)); currentSize = Number(size.value); updateSizePreview(); });
  colorsBox.addEventListener('click', e => {
    const b = e.target.closest('.openx-color-swatch[data-color]'); if (!b) return;
    currentColor = b.dataset.color; toolColors[currentTool] = currentColor; if (mainColorPicker) mainColorPicker.value = currentColor; updateSizePreview(); refresh();
  });
  preview.addEventListener('click', () => pickWrap.click());
  pickWrap.addEventListener('click', () => picker.click());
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
