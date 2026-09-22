/* =========================================================
   OpenX Smartboard — canvas-engine.js
   The complete board: canvases, tools, pointer engine,
   selection, sticky notes, video overlay, page picker.

   Depends on: state.js, utils.js, text-pen-ocr.js
   ========================================================= */
import { S, SWIPE_COLORS, toolColors, toolSizes, toolMaxSizes } from './state.js';
import {
  saveState, syncCurrentPage, loadPage, updatePaginationUI
} from './utils.js';
import { scheduleOCR } from './text-pen-ocr.js';

/* --------------------------------------------------------
   1. Canvas setup (tri-layer: bg / main / draft)
   -------------------------------------------------------- */
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
canvas.style.backgroundColor = 'transparent';
canvas.style.zIndex = '1';

const bgCanvas = document.createElement('canvas');
bgCanvas.id = 'bgBoard';
bgCanvas.style.cssText = 'position:absolute;top:0;left:0;z-index:0;touch-action:none;pointer-events:none;';
canvas.parentNode.insertBefore(bgCanvas, canvas);
const bgCtx = bgCanvas.getContext('2d');

const draftCanvas = document.createElement('canvas');
draftCanvas.id = 'draftBoard';
draftCanvas.style.cssText = 'position:absolute;top:0;left:0;z-index:2;touch-action:none;pointer-events:none;';
canvas.parentNode.appendChild(draftCanvas);
const draftCtx = draftCanvas.getContext('2d');

S.canvas = canvas; S.ctx = ctx;
S.bgCanvas = bgCanvas; S.bgCtx = bgCtx;
S.draftCanvas = draftCanvas; S.draftCtx = draftCtx;

/* --------------------------------------------------------
   2. Selection floating menu (Translate + Delete)
   -------------------------------------------------------- */
const selectionMenu = document.createElement('div');
selectionMenu.id = 'floatingSelectionMenu';
selectionMenu.style.cssText = 'position:absolute;display:none;z-index:10000;padding:8px;' +
  'background:linear-gradient(145deg,#0f172a,#1e293b);border:1px solid #475569;border-radius:12px;' +
  'box-shadow:0 10px 25px rgba(0,0,0,0.5);align-items:center;';
selectionMenu.innerHTML = `
  <select id="selTranslateLang" style="background:#0f172a;color:#fff;border:1px solid #475569;border-radius:8px;padding:7px 10px;font-size:13px;font-weight:600;margin-right:8px;outline:none;cursor:pointer;">
    <option value="hi">To Hindi</option><option value="mr">To Marathi</option>
    <option value="en">To English</option><option value="gu">To Gujarati</option>
    <option value="bn">To Bengali</option><option value="ne">To Nepali</option>
    <option value="ta">To Tamil</option><option value="te">To Telugu</option>
    <option value="kn">To Kannada</option><option value="ml">To Malayalam</option>
    <option value="pa">To Punjabi</option><option value="ur">To Urdu</option>
    <option value="or">To Odia</option><option value="as">To Assamese</option>
    <option value="sa">To Sanskrit</option>
  </select>
  <button id="selBtnTranslate" style="background:#3b82f6;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:13px;margin-right:8px;">Translate</button>
  <button id="selBtnDelete" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:13px;">Delete</button>
`;
document.body.appendChild(selectionMenu);

const selBtnTrans = document.getElementById('selBtnTranslate');
const handleTranslation = async (e) => {
  e.preventDefault();
  e.stopPropagation();
  const textShapes = S.selectedShapes.filter(s => s.tool === 'text');
  if (textShapes.length === 0) return;

  const targetLang = document.getElementById('selTranslateLang').value;
  selBtnTrans.innerText = "…";
  try {
    for (const shape of textShapes) {
      let translated = "";
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(shape.text)}`;
        const r = await fetch(url);
        const d = await r.json();
        translated = d[0].map(item => item[0]).join('');
      } catch (err1) {
        const fb = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(shape.text)}&langpair=Autodetect|${targetLang}`);
        const fbd = await fb.json();
        translated = fbd.responseData.translatedText;
      }
      if (translated) {
        shape.text = translated;
        ctx.font = `${Math.max(14, shape.size * 5)}px sans-serif`;
        shape.w = ctx.measureText(shape.text).width;
      }
    }
    saveState();
    redrawBoard();
  } catch (err) {
    console.error("Translation Failed:", err);
    alert("Translation failed. Check your internet connection.");
  } finally {
    selBtnTrans.innerText = "Translate";
  }
};
selBtnTrans.addEventListener('pointerdown', handleTranslation);
selBtnTrans.addEventListener('click', handleTranslation);
document.getElementById('selBtnDelete').addEventListener('click', () => deleteSelectedShapes());

/* --------------------------------------------------------
   3. Theme + background helpers
   -------------------------------------------------------- */
function updateTheme(hex) {
  let r = parseInt(hex.substring(1,3), 16) || 255;
  let g = parseInt(hex.substring(3,5), 16) || 255;
  let b = parseInt(hex.substring(5,7), 16) || 255;
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  const isDark = brightness < 130;
  const bgR = isDark ? Math.min(255, r + 25) : Math.max(0, r - 15);
  const bgG = isDark ? Math.min(255, g + 25) : Math.max(0, g - 15);
  const bgB = isDark ? Math.min(255, b + 25) : Math.max(0, b - 15);

  document.documentElement.style.setProperty('--tb-bg', `rgba(${bgR}, ${bgG}, ${bgB}, 0.85)`);
  document.documentElement.style.setProperty('--tb-border', isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)');
  document.documentElement.style.setProperty('--tb-text', isDark ? '#f8fafc' : '#1e293b');
  document.documentElement.style.setProperty('--tb-icon', isDark ? '#cbd5e1' : '#475569');
  document.documentElement.style.setProperty('--tb-hover', isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.06)');
}

function drawBackground(targetCtx, w, h) {
  targetCtx.fillStyle = S.currentBgColor;
  targetCtx.fillRect(0, 0, w, h);

  let hex = S.currentBgColor.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
  const r = parseInt(hex.substring(0,2), 16) || 255;
  const g = parseInt(hex.substring(2,4), 16) || 255;
  const b = parseInt(hex.substring(4,6), 16) || 255;
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  targetCtx.strokeStyle = brightness > 130 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)';
  targetCtx.lineWidth = 1;

  if (S.currentBgPattern === 'grid') {
    const spacing = 40;
    targetCtx.beginPath();
    for (let x = 0; x <= w; x += spacing) { targetCtx.moveTo(x, 0); targetCtx.lineTo(x, h); }
    for (let y = 0; y <= h; y += spacing) { targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); }
    targetCtx.stroke();
  } else if (S.currentBgPattern === 'lines') {
    const spacing = 40;
    targetCtx.beginPath();
    for (let y = spacing; y <= h; y += spacing) { targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); }
    targetCtx.stroke();
  }
}

/* --------------------------------------------------------
   4. Shape helpers
   -------------------------------------------------------- */
function drawShapePath(targetCtx, stroke) {
  targetCtx.beginPath();
  let x1, y1, x2, y2;
  if (stroke.x !== undefined && stroke.w !== undefined) {
    x1 = stroke.x; y1 = stroke.y; x2 = stroke.x + stroke.w; y2 = stroke.y + stroke.h;
  } else if (stroke.x !== undefined && stroke.radius !== undefined) {
    x1 = stroke.x - stroke.radius; y1 = stroke.y - stroke.radius;
    x2 = stroke.x + stroke.radius; y2 = stroke.y + stroke.radius;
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
  } else if (['pentagon','hexagon','heptagon','octagon'].includes(stroke.tool)) {
    const sides = { pentagon:5, hexagon:6, heptagon:7, octagon:8 }[stroke.tool];
    const rx = Math.abs(w/2), ry = Math.abs(h/2);
    for (let i = 0; i <= sides; i++) {
      const angle = i * (2 * Math.PI / sides) - Math.PI / 2;
      const px = cx + rx * Math.cos(angle), py = cy + ry * Math.sin(angle);
      if (i === 0) targetCtx.moveTo(px, py); else targetCtx.lineTo(px, py);
    }
  } else if (stroke.tool === 'cylinder') {
    const rx = Math.abs(w/2), ry = Math.abs(h * 0.15);
    targetCtx.ellipse(cx, Math.min(y1, y2) + ry, rx, ry, 0, 0, Math.PI * 2);
    targetCtx.moveTo(cx + rx, Math.min(y1, y2) + ry); targetCtx.lineTo(cx + rx, Math.max(y1, y2) - ry);
    targetCtx.ellipse(cx, Math.max(y1, y2) - ry, rx, ry, 0, 0, Math.PI * 2);
    targetCtx.moveTo(cx - rx, Math.max(y1, y2) - ry); targetCtx.lineTo(cx - rx, Math.min(y1, y2) + ry);
  } else if (['cube','cuboid'].includes(stroke.tool)) {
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

function drawCalligraphicStroke(targetCtx, points, baseSize, color) {
  if (!points || points.length === 0) return;
  targetCtx.save();
  targetCtx.strokeStyle = color;
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';
  if (points.length === 1) {
    targetCtx.beginPath();
    targetCtx.arc(points[0].x, points[0].y, baseSize / 2, 0, Math.PI * 2);
    targetCtx.fillStyle = color; targetCtx.fill();
    targetCtx.restore(); return;
  }
  let lastWidth = baseSize;
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i], p2 = points[i + 1];
    const distance = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
    const speed = distance / 16;
    let targetWidth = 30 / (speed + 1.5) + 2;
    let currentWidth = lastWidth * 0.6 + targetWidth * 0.4;
    if (currentWidth > 40) currentWidth = 40;
    if (currentWidth < 2)  currentWidth = 2;
    const finalWidth = currentWidth * (baseSize / 10);
    targetCtx.lineWidth = finalWidth;
    targetCtx.beginPath();
    targetCtx.moveTo(p1.x, p1.y); targetCtx.lineTo(p2.x, p2.y);
    targetCtx.stroke();
    lastWidth = currentWidth;
  }
  targetCtx.restore();
}

function drawRainbowStroke(targetCtx, pts, size) {
  if (!pts || !pts.length) return;
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-over';
  targetCtx.lineCap = 'round'; targetCtx.lineJoin = 'round';
  targetCtx.lineWidth = size;

  if (pts.length === 1) {
    targetCtx.fillStyle = '#ff3b30';
    targetCtx.beginPath();
    targetCtx.arc(pts[0].x, pts[0].y, size / 2, 0, Math.PI * 2);
    targetCtx.fill(); targetCtx.restore(); return;
  }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
  }
  const dx = maxX - minX, dy = maxY - minY;
  const grad = targetCtx.createLinearGradient(
    minX, minY, maxX || minX + 1,
    (Math.abs(dx) + Math.abs(dy) < 1) ? minY + 1 : maxY
  );
  [[0,'#ff3b30'],[0.16,'#ff9500'],[0.32,'#ffcc00'],[0.48,'#34c759'],
   [0.64,'#00c7be'],[0.80,'#007aff'],[1,'#af52de']].forEach(([s, c]) => grad.addColorStop(s, c));
  targetCtx.strokeStyle = grad;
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
  targetCtx.restore();
}

function getShapeBounds(shape) {
  if (!shape) return null;
  if (shape.tool === 'line') {
    return { minX: Math.min(shape.x1, shape.x2), minY: Math.min(shape.y1, shape.y2),
             maxX: Math.max(shape.x1, shape.x2), maxY: Math.max(shape.y1, shape.y2) };
  }
  if (shape.tool === 'circle') {
    return { minX: shape.x - shape.radius, minY: shape.y - shape.radius,
             maxX: shape.x + shape.radius, maxY: shape.y + shape.radius };
  }
  if (['rect','image','video','text','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(shape.tool)) {
    const w = shape.w || (shape.tool === 'text' ? Math.max(20, (shape.text?.length || 1) * (shape.size || 4) * 3) : 0);
    const h = shape.h || (shape.tool === 'text' ? Math.max(20, (shape.size || 4) * 5) : 0);
    return { minX: Math.min(shape.x, shape.x + w), minY: Math.min(shape.y, shape.y + h),
             maxX: Math.max(shape.x, shape.x + w), maxY: Math.max(shape.y, shape.y + h) };
  }
  if (shape.points?.length) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    shape.points.forEach(pt => {
      minX = Math.min(minX, pt.x); minY = Math.min(minY, pt.y);
      maxX = Math.max(maxX, pt.x); maxY = Math.max(maxY, pt.y);
    });
    return { minX, minY, maxX, maxY };
  }
  return null;
}

function getSelectionBounds(list = S.selectedShapes) {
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
  const handles = {
    nw: { x:b.minX, y:b.minY }, ne:{ x:b.maxX, y:b.minY },
    sw: { x:b.minX, y:b.maxY }, se:{ x:b.maxX, y:b.maxY }
  };
  for (const [corner, pt] of Object.entries(handles)) {
    if (Math.hypot(x-pt.x, y-pt.y) <= 18) return { corner, bounds:b };
  }
  return null;
}

function cloneSelectionGeometry(shape) {
  return {
    shape, x:shape.x, y:shape.y, w:shape.w, h:shape.h, radius:shape.radius,
    x1:shape.x1, y1:shape.y1, x2:shape.x2, y2:shape.y2,
    size:shape.size,
    points:shape.points ? shape.points.map(p => ({...p})) : null
  };
}

function beginSelectionResize(handleInfo, pointerX, pointerY) {
  const b = handleInfo.bounds;
  const opposite = {
    nw:{x:b.maxX,y:b.maxY}, ne:{x:b.minX,y:b.maxY},
    sw:{x:b.maxX,y:b.minY}, se:{x:b.minX,y:b.minY}
  }[handleInfo.corner];
  S.selectionResizeState = {
    corner:handleInfo.corner, bounds:{...b}, anchor:opposite,
    startPointer:{x:pointerX,y:pointerY},
    items:S.selectedShapes.map(cloneSelectionGeometry)
  };
}

function resizeSelectedGroup(pointerX, pointerY) {
  const state = S.selectionResizeState;
  if (!state) return;
  const { bounds:b, anchor, corner } = state;
  const startCorner = {
    nw:{x:b.minX,y:b.minY}, ne:{x:b.maxX,y:b.minY},
    sw:{x:b.minX,y:b.maxY}, se:{x:b.maxX,y:b.maxY}
  }[corner];
  const baseDx = startCorner.x-anchor.x, baseDy = startCorner.y-anchor.y;
  const currDx = pointerX-anchor.x, currDy = pointerY-anchor.y;
  const sx = Math.abs(baseDx) > .001 ? currDx/baseDx : 1;
  const sy = Math.abs(baseDy) > .001 ? currDy/baseDy : 1;
  let scale = Math.abs(sx) < Math.abs(sy) ? Math.abs(sx) : Math.abs(sy);
  scale = Math.max(0.08, Math.min(20, scale));
  state.items.forEach(orig => {
    const s = orig.shape;
    const tx = v => anchor.x + (v-anchor.x) * scale;
    const ty = v => anchor.y + (v-anchor.y) * scale;
    if (s.tool === 'line') {
      s.x1=tx(orig.x1); s.y1=ty(orig.y1); s.x2=tx(orig.x2); s.y2=ty(orig.y2);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else if (s.tool === 'circle') {
      s.x=tx(orig.x); s.y=ty(orig.y); s.radius=Math.max(1, Math.abs(orig.radius||1)*scale);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else if (orig.points) {
      s.points = orig.points.map(pt => ({...pt, x:tx(pt.x), y:ty(pt.y)}));
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    } else {
      if (orig.x != null) s.x=tx(orig.x);
      if (orig.y != null) s.y=ty(orig.y);
      if (orig.w != null) s.w=Math.max(1, Math.abs(orig.w)*scale);
      if (orig.h != null) s.h=Math.max(1, Math.abs(orig.h)*scale);
      if (orig.size != null) s.size=Math.max(1, orig.size*scale);
    }
  });
}

function getShapeAtPosition(x, y) {
  for (let i = S.shapes.length - 1; i >= 0; i--) {
    const s = S.shapes[i];
    const b = getShapeBounds(s);
    if (!b) continue;
    const padding = ['pen','marker','highlighter','glitter','textpen','chinese','line'].includes(s.tool) ? 15 : 0;
    if (x >= b.minX-padding && x <= b.maxX+padding && y >= b.minY-padding && y <= b.maxY+padding) return [s];
  }
  return [];
}

function deleteSelectedShapes() {
  if (!S.selectedShapes.length) return false;
  const selected = new Set(S.selectedShapes);
  S.shapes = S.shapes.filter(s => !selected.has(s));
  S.selectedShapes = [];
  S.lassoBox = null;
  S.isDragging = false;
  S.isResizing = false;
  S.resizeShape = null;
  S.selectionResizeState = null;
  selectionMenu.style.display = 'none';
  saveState();
  redrawBoard();
  return true;
}

/* --------------------------------------------------------
   5. Polygon + boundary eraser for "Selected erase"
   -------------------------------------------------------- */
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
  return (((c1 > 0 && c2 < 0) || (c1 < 0 && c2 > 0)) &&
          ((c3 > 0 && c4 < 0) || (c3 < 0 && c4 > 0)));
}

function segmentTouchesPolygon(a, b, polygon) {
  for (let i = 0; i < polygon.length; i++) {
    const c = polygon[i], d = polygon[(i+1)%polygon.length];
    if (segmentsIntersect(a,b,c,d)) return true;
  }
  return false;
}

function shapeRepresentativePoints(shape) {
  const b = getShapeBounds(shape);
  if (!b) return [];
  return [
    {x:(b.minX+b.maxX)/2, y:(b.minY+b.maxY)/2},
    {x:b.minX, y:b.minY}, {x:b.maxX, y:b.minY},
    {x:b.maxX, y:b.maxY}, {x:b.minX, y:b.maxY}
  ];
}

function eraseInsideSelectedBoundary(polygon) {
  if (!polygon || polygon.length < 3) return;
  const nextShapes = [];
  const strokeTools = new Set(['pen','marker','highlighter','glitter','textpen','chinese']);

  for (const shape of S.shapes) {
    if (strokeTools.has(shape.tool) && Array.isArray(shape.points) && shape.points.length) {
      const chunks = []; let chunk = [];
      for (let i = 0; i < shape.points.length; i++) {
        const pt = shape.points[i];
        const inside = pointInPolygon(pt, polygon);
        const crossed = i > 0 && segmentTouchesPolygon(shape.points[i-1], pt, polygon);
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
  S.shapes = nextShapes;
  S.selectedShapes = S.selectedShapes.filter(shape => S.shapes.includes(shape));
}

/* --------------------------------------------------------
   6. Normal (stroke) eraser
   -------------------------------------------------------- */
function eraseStrokeDataAtCircle(points, x, y, radius) {
  if (!points || points.length === 0) return [];
  const r2 = radius * radius;
  const outside = (p) => ((p.x - x) ** 2 + (p.y - y) ** 2) > r2;
  const pieces = []; let piece = [];
  const addPoint = (p) => {
    const last = piece[piece.length - 1];
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 0.001) piece.push({...p});
  };
  const flush = () => { if (piece.length) pieces.push(piece); piece = []; };

  if (points.length === 1) return outside(points[0]) ? [[{...points[0]}]] : [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const dx = b.x - a.x, dy = b.y - a.y;
    const fx = a.x - x, fy = a.y - y;
    const A = dx * dx + dy * dy;
    if (A === 0) { if (outside(a)) addPoint(a); else flush(); continue; }
    const B = 2 * (fx * dx + fy * dy);
    const C = fx * fx + fy * fy - r2;
    const disc = B * B - 4 * A * C;
    const cuts = [0, 1];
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
      if (isOutside) { addPoint(p0); addPoint(p1); }
      else flush();
    }
  }
  if (outside(points[points.length - 1])) addPoint(points[points.length - 1]);
  flush();
  return pieces;
}

function eraseNormalAt(x, y, size) {
  const radius = Math.max(2, size / 2);
  const nextShapes = [];
  S.shapes.forEach(shape => {
    if (!['pen','marker','highlighter','glitter','textpen','chinese'].includes(shape.tool) || !shape.points) {
      nextShapes.push(shape); return;
    }
    const hitRadius = radius + ((shape.size || 1) / 2);
    const chunks = eraseStrokeDataAtCircle(shape.points, x, y, hitRadius);
    chunks.forEach(points => { if (points.length) nextShapes.push({...shape, points}); });
  });
  S.shapes = nextShapes;
  S.selectedShapes = S.selectedShapes.filter(shape => S.shapes.includes(shape));
}

function eraseNormalAlongPath(from, to, size) {
  if (!from) { eraseNormalAt(to.x, to.y, size); return; }
  const radius = Math.max(2, size / 2);
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const step = Math.max(1, radius * 0.35);
  const count = Math.max(1, Math.ceil(distance / step));
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    eraseNormalAt(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, size);
  }
}

/* --------------------------------------------------------
   7. Main redraw + draft layer
   -------------------------------------------------------- */
function redrawBoard() {
  bgCtx.save();
  bgCtx.setTransform(1, 0, 0, 1, 0, 0);
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  drawBackground(bgCtx, bgCanvas.width, bgCanvas.height);
  bgCtx.restore();

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  S.shapes.forEach(stroke => {
    if (['image','text','line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(stroke.tool)) {
      bgCtx.save();
      if (stroke.tool === 'image' && stroke.imgObj) {
        bgCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
      } else if (stroke.tool === 'text') {
        bgCtx.font = `${Math.max(14, stroke.size * 5)}px sans-serif`;
        bgCtx.fillStyle = stroke.color || '#172033';
        bgCtx.fillText(stroke.text, stroke.x, stroke.y + stroke.size * 4);
      } else {
        bgCtx.globalCompositeOperation = 'source-over';
        bgCtx.lineCap = 'round'; bgCtx.lineJoin = 'round';
        bgCtx.strokeStyle = stroke.color; bgCtx.lineWidth = stroke.size;
        drawShapePath(bgCtx, stroke);
      }
      bgCtx.restore();
    } else if (['pen','marker','highlighter','eraser','glitter','textpen','chinese'].includes(stroke.tool)) {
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
          const eraserSize = stroke.isPalm ? (S.PALM_ERASER_RADIUS * 2) : stroke.size;
          ctx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;
        }
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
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
          ctx.lineWidth = stroke.size; ctx.stroke();
          ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
          ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
          drawRainbowStroke(ctx, stroke.points, stroke.size);
        } else {
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  });

  /* Selection bounding box + handles */
  if (S.selectedShapes.length > 0) {
    ctx.save();
    ctx.strokeStyle = '#5d35ff'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    S.selectedShapes.forEach(stroke => {
      let sx1, sy1, sx2, sy2;
      if (stroke.tool === 'line') {
        sx1 = Math.min(stroke.x1, stroke.x2); sx2 = Math.max(stroke.x1, stroke.x2);
        sy1 = Math.min(stroke.y1, stroke.y2); sy2 = Math.max(stroke.y1, stroke.y2);
      } else if (stroke.tool === 'circle') {
        sx1 = stroke.x - stroke.radius; sx2 = stroke.x + stroke.radius;
        sy1 = stroke.y - stroke.radius; sy2 = stroke.y + stroke.radius;
      } else if (['rect','image','text','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(stroke.tool)) {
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
        minX = Math.min(minX, sx1); minY = Math.min(minY, sy1);
        maxX = Math.max(maxX, sx2); maxY = Math.max(maxY, sy2);
      }
    });
    if (minX !== Infinity) {
      ctx.strokeRect(minX - 8, minY - 8, (maxX - minX) + 16, (maxY - minY) + 16);
      ctx.setLineDash([]);
      const hs = 12;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#5d35ff';
      [[minX,minY],[maxX,minY],[minX,maxY],[maxX,maxY]].forEach(([hx,hy]) => {
        ctx.fillRect(hx-hs/2, hy-hs/2, hs, hs);
        ctx.strokeRect(hx-hs/2, hy-hs/2, hs, hs);
      });
    }
    ctx.restore();
  }

  /* Selected eraser freehand dotted lasso */
  if (S.selectedEraserLasso?.points?.length) {
    const pts = S.selectedEraserLasso.points;
    ctx.save();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 7]); ctx.lineDashOffset = -2;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(239,68,68,.18)'; ctx.shadowBlur = 3;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 2) ctx.lineTo(pts[1].x, pts[1].y);
    else {
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i+1].x) / 2;
        const midY = (pts[i].y + pts[i+1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      if (pts.length > 2) { const last = pts[pts.length - 1]; ctx.lineTo(last.x, last.y); }
    }
    ctx.stroke();
    ctx.restore();
  }

  /* Lasso box */
  if (S.lassoBox) {
    ctx.save();
    ctx.strokeStyle = '#5d35ff'; ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(S.lassoBox.x, S.lassoBox.y, S.lassoBox.w, S.lassoBox.h);
    ctx.restore();
  }

  if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();

  /* Floating selection menu position */
  const menu = document.getElementById('floatingSelectionMenu');
  if (menu) {
    if (S.selectedShapes.length > 0 && S.currentTool === 'select' && !S.isDragging && !S.isResizing && !S.lassoBox) {
      let minX = Infinity, maxY = -Infinity;
      S.selectedShapes.forEach(s => {
        let sx1, sy2;
        if (s.tool === 'line') { sx1 = Math.min(s.x1, s.x2); sy2 = Math.max(s.y1, s.y2); }
        else if (s.tool === 'circle') { sx1 = s.x - s.radius; sy2 = s.y + s.radius; }
        else if (['rect','image','text','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(s.tool)) {
          sx1 = s.x; sy2 = s.y + (s.h || 40);
        } else if (s.points && s.points.length > 0) {
          sx1 = s.points[0].x; sy2 = s.points[0].y;
          s.points.forEach(p => { sx1 = Math.min(sx1, p.x); sy2 = Math.max(sy2, p.y); });
        }
        if (sx1 !== undefined) minX = Math.min(minX, sx1);
        if (sy2 !== undefined) maxY = Math.max(maxY, sy2);
      });
      if (minX !== Infinity) {
        menu.style.display = 'flex';
        menu.style.left = `${minX}px`;
        menu.style.top = `${maxY + 20}px`;
      } else menu.style.display = 'none';
    } else menu.style.display = 'none';
  }
}

/* ---------- draft layer loop ---------- */
function renderDraftLayer() {
  if (S.needsDraftRender) {
    draftCtx.clearRect(0, 0, canvas.width, canvas.height);

    S.activePointers.forEach(stroke => {
      if (stroke.isInvalidated) return;
      if (stroke.tool === 'highlighter') {
        draftCtx.save();
        draftCtx.globalAlpha = 0.35;
        draftCtx.lineCap = 'round'; draftCtx.lineJoin = 'round';
        draftCtx.strokeStyle = stroke.color;
        draftCtx.lineWidth = stroke.size;
        draftCtx.beginPath();
        draftCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length - 1; i++) {
          const mid = { x: (stroke.points[i].x + stroke.points[i+1].x) / 2, y: (stroke.points[i].y + stroke.points[i+1].y) / 2 };
          draftCtx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, mid.x, mid.y);
        }
        if (stroke.tool === 'glitter') {
          ctx.lineWidth = stroke.size; ctx.stroke();
          ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
          ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
        } else if (stroke.tool === 'marker') {
          drawRainbowStroke(draftCtx, stroke.points, stroke.size);
        } else {
          draftCtx.stroke();
        }
        draftCtx.restore();
      } else if (['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(stroke.tool)) {
        draftCtx.save();
        draftCtx.lineCap = 'round'; draftCtx.lineJoin = 'round';
        draftCtx.strokeStyle = stroke.color;
        draftCtx.lineWidth = stroke.size;
        const pts = stroke.points;
        if (pts.length >= 2) {
          const start = pts[0], curr = pts[pts.length - 1];
          draftCtx.beginPath();
          drawShapePath(draftCtx, { tool: stroke.tool, x1: start.x, y1: start.y, x2: curr.x, y2: curr.y });
        }
        draftCtx.restore();
      }
    });

    S.activeErasers.forEach(eStroke => {
      if (eStroke.points.length > 0) {
        const pt = eStroke.points[eStroke.points.length - 1];
        draftCtx.globalCompositeOperation = 'source-over';
        draftCtx.beginPath();
        draftCtx.arc(pt.x, pt.y, S.PALM_ERASER_RADIUS, 0, Math.PI * 2);
        draftCtx.fillStyle = 'rgba(150, 150, 150, 0.5)';
        draftCtx.fill();
        draftCtx.lineWidth = 2;
        draftCtx.strokeStyle = '#999';
        draftCtx.stroke();
      }
    });

    S.needsDraftRender = false;
  }
  requestAnimationFrame(renderDraftLayer);
}
requestAnimationFrame(renderDraftLayer);

/* --------------------------------------------------------
   8. Palm-cluster eraser detection
   -------------------------------------------------------- */
function getClusters(pointersMap, radius) {
  const pointers = Array.from(pointersMap.entries()).map(([id, data]) => {
    const lastPt = data.points[data.points.length - 1];
    return { id, x: lastPt.x, y: lastPt.y, data };
  });
  const clusters = []; const visited = new Set();
  for (let i = 0; i < pointers.length; i++) {
    if (visited.has(pointers[i].id)) continue;
    const cluster = [pointers[i]];
    visited.add(pointers[i].id);
    const queue = [pointers[i]];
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
  if (S.activePointers.size === 0 && S.activeErasers.size === 0) return;
  const clusters = getClusters(S.activePointers, S.CLUSTER_PROXIMITY_RADIUS);
  const currentEraserIds = new Set();

  clusters.forEach(cluster => {
    if (cluster.length >= 2) {
      const cx = cluster.reduce((sum, p) => sum + p.x, 0) / cluster.length;
      const cy = cluster.reduce((sum, p) => sum + p.y, 0) / cluster.length;
      const clusterId = cluster.map(p => p.id).sort().join('_');
      currentEraserIds.add(clusterId);
      cluster.forEach(p => { p.data.isInvalidated = true; });

      let eStroke = S.activeErasers.get(clusterId);
      if (!eStroke) {
        eStroke = { tool: 'eraser', isPalm: true, color: '#000000', size: 4, points: [] };
        S.activeErasers.set(clusterId, eStroke);
      }
      eStroke.points.push({ x: cx, y: cy });

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy, S.PALM_ERASER_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      S.needsDraftRender = true;
    }
  });

  for (const [eId, eStroke] of S.activeErasers.entries()) {
    if (!currentEraserIds.has(eId)) {
      if (eStroke.points.length > 0) {
        S.shapes.push({
          tool: 'eraser', isPalm: true,
          points: [...eStroke.points], color: '#000000', size: 4
        });
      }
      S.activeErasers.delete(eId);
    }
  }
}

/* --------------------------------------------------------
   9. Normal eraser cursor
   -------------------------------------------------------- */
let normalEraserCursor = null;
function ensureNormalEraserCursor() {
  if (normalEraserCursor) return normalEraserCursor;
  normalEraserCursor = document.createElement('div');
  normalEraserCursor.id = 'normalEraserCursor';
  Object.assign(normalEraserCursor.style, {
    position: 'fixed', width: '30px', height: '30px',
    border: '2px solid #64748b', borderRadius: '50%',
    pointerEvents: 'none', zIndex: '2147483647',
    display: 'none', transform: 'translate(-50%, -50%)',
    boxSizing: 'border-box'
  });
  document.body.appendChild(normalEraserCursor);
  return normalEraserCursor;
}
function showNormalEraserCursor(x, y, size) {
  const c = ensureNormalEraserCursor();
  c.style.width = `${size}px`; c.style.height = `${size}px`;
  c.style.left = `${x}px`; c.style.top = `${y}px`;
  c.style.display = 'block';
}
function hideNormalEraserCursor() {
  if (normalEraserCursor) normalEraserCursor.style.display = 'none';
}

/* --------------------------------------------------------
   10. Pointer engine
   -------------------------------------------------------- */
function getCoordinates(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

canvas.addEventListener('pointerdown', (e) => {
  if (!S.isMultitouchEnabled && !e.isPrimary) return;
  e.preventDefault();
  closePopovers();
  try { canvas.setPointerCapture(e.pointerId); } catch(_) {}

  const coords = getCoordinates(e.clientX, e.clientY);
  const tool = e.pointerType === 'eraser' ? 'eraser' : S.currentTool;

  if (tool === 'selected-eraser') {
    S.selectedEraserLasso = { pointerId: e.pointerId, points: [coords] };
    redrawBoard(); return;
  }
  if (tool === 'delete') {
    const hit = getShapeAtPosition(coords.x, coords.y);
    if (hit.length) {
      const doomed = new Set(hit);
      S.shapes = S.shapes.filter(s => !doomed.has(s));
      S.selectedShapes = [];
      saveState(); redrawBoard();
    }
    return;
  }
  if (tool === 'select') {
    const handleInfo = getResizeHandleAtPosition(coords.x, coords.y);
    if (handleInfo) {
      S.isResizing = true;
      S.resizeShape = handleInfo;
      beginSelectionResize(handleInfo, coords.x, coords.y);
      S.isDragging = false;
      S.lassoBox = null;
      selectionMenu.style.display = 'none';
      redrawBoard(); return;
    }
    if (!pointInsideSelection(coords.x, coords.y)) {
      S.selectedShapes = getShapeAtPosition(coords.x, coords.y);
    }
    S.isDragging = true;
    S.dragStartX = coords.x; S.dragStartY = coords.y;
    if (S.selectedShapes.length === 0) {
      S.lassoBox = { x: coords.x, y: coords.y, w: 0, h: 0 };
    } else {
      S.lassoBox = null;
      selectionMenu.style.display = 'none';
    }
    redrawBoard(); return;
  }

  S.activePointers.set(e.pointerId, {
    tool, color: toolColors[tool] || '#000000',
    size: toolSizes[tool] || 4,
    points: [coords], lastRenderedIndex: 1, isInvalidated: false
  });

  processEraserClusters();

  const stroke = S.activePointers.get(e.pointerId);
  if (stroke && !stroke.isInvalidated && tool === 'eraser') {
    stroke.didErase = false;
    stroke.lastErasePoint = { ...coords };
    showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
    eraseNormalAt(coords.x, coords.y, stroke.size);
    stroke.didErase = true;
    redrawBoard();
  } else if (stroke && !stroke.isInvalidated && ['pen','marker','glitter','textpen','chinese'].includes(tool)) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = tool === 'marker' ? 'hsl(0 95% 55%)' : (toolColors[tool] || '#000000');
    ctx.beginPath();
    const r = (toolSizes[tool] || 4) / 2;
    ctx.arc(coords.x, coords.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
});

canvas.addEventListener('pointermove', (e) => {
  e.preventDefault();
  const coords = getCoordinates(e.clientX, e.clientY);

  if (S.currentTool === 'selected-eraser' && S.selectedEraserLasso?.pointerId === e.pointerId) {
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const evt of events) {
      const next = getCoordinates(evt.clientX, evt.clientY);
      const pts = S.selectedEraserLasso.points;
      const prev = pts[pts.length - 1];
      if (!prev || Math.hypot(next.x - prev.x, next.y - prev.y) >= 2.2) pts.push(next);
    }
    redrawBoard(); return;
  }

  if (S.currentTool === 'select') {
    const dx = coords.x - S.dragStartX;
    const dy = coords.y - S.dragStartY;
    if (S.isResizing && S.selectionResizeState) {
      resizeSelectedGroup(coords.x, coords.y);
      redrawBoard(); return;
    }
    if (S.isDragging) {
      if (S.selectedShapes.length > 0) {
        S.selectedShapes.forEach(s => {
          if (['rect','circle','image','video','text','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(s.tool)) {
            s.x += dx; s.y += dy;
          } else if (s.tool === 'line') {
            s.x1 += dx; s.y1 += dy; s.x2 += dx; s.y2 += dy;
          } else if (s.points) {
            s.points.forEach(p => { p.x += dx; p.y += dy; });
          }
        });
      } else if (S.lassoBox) {
        S.lassoBox.w = coords.x - S.lassoBox.x;
        S.lassoBox.h = coords.y - S.lassoBox.y;
      }
      S.dragStartX = coords.x; S.dragStartY = coords.y;
      redrawBoard(); return;
    }
  }

  if (!S.activePointers.has(e.pointerId)) return;
  const stroke = S.activePointers.get(e.pointerId);
  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (let i = 0; i < events.length; i++) {
    stroke.points.push(getCoordinates(events[i].clientX, events[i].clientY));
  }

  if (S.activePointers.size >= 2 || S.activeErasers.size > 0) processEraserClusters();

  if (stroke.isInvalidated) return;

  if (stroke.tool === 'eraser') {
    const newest = stroke.points[stroke.points.length - 1];
    eraseNormalAlongPath(stroke.lastErasePoint, newest, stroke.size);
    stroke.lastErasePoint = { ...newest };
    stroke.didErase = true;
    showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
    redrawBoard();
    stroke.lastRenderedIndex = stroke.points.length;
  } else if (stroke.tool === 'chinese') {
    if (stroke.points.length >= 2) {
      ctx.save();
      drawCalligraphicStroke(ctx, stroke.points, stroke.size, stroke.color);
      ctx.restore();
    }
  } else if (['pen','marker','glitter','textpen'].includes(stroke.tool)) {
    if (stroke.points.length >= 3) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.beginPath();
      let idx = stroke.lastRenderedIndex;
      if (idx === 1) {
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        const midX = (stroke.points[1].x + stroke.points[2].x) / 2;
        const midY = (stroke.points[1].y + stroke.points[2].y) / 2;
        ctx.quadraticCurveTo(stroke.points[1].x, stroke.points[1].y, midX, midY);
        stroke.lastRenderedIndex = 2;
      }
      while (stroke.lastRenderedIndex < stroke.points.length - 1) {
        idx = stroke.lastRenderedIndex;
        const p0 = stroke.points[idx];
        const p1 = stroke.points[idx+1];
        const prevMidX = (stroke.points[idx-1].x + p0.x) / 2;
        const prevMidY = (stroke.points[idx-1].y + p0.y) / 2;
        const nextMidX = (p0.x + p1.x) / 2;
        const nextMidY = (p0.y + p1.y) / 2;
        ctx.moveTo(prevMidX, prevMidY);
        ctx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
        stroke.lastRenderedIndex++;
      }
      if (stroke.tool === 'glitter') {
        ctx.lineWidth = stroke.size; ctx.stroke();
        ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
        ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
      } else if (stroke.tool === 'marker') {
        drawRainbowStroke(ctx, stroke.points, stroke.size);
      } else {
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  if (stroke.tool === 'highlighter' ||
      ['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(stroke.tool)) {
    S.needsDraftRender = true;
  }
});

function handlePointerEnd(e) {
  e.preventDefault();
  try { canvas.releasePointerCapture(e.pointerId); } catch(_) {}

  if (S.currentTool === 'selected-eraser' && S.selectedEraserLasso?.pointerId === e.pointerId) {
    const boundary = S.selectedEraserLasso.points;
    S.selectedEraserLasso = null;
    if (boundary.length >= 3) {
      eraseInsideSelectedBoundary(boundary);
      saveState(); syncCurrentPage();
    }
    redrawBoard(); return;
  }
  if (S.currentTool === 'select') {
    if (S.isResizing) {
      S.isResizing = false; S.resizeShape = null; S.selectionResizeState = null;
      redrawBoard(); saveState(); return;
    }
    if (S.isDragging) {
      S.isDragging = false;
      if (S.lassoBox) {
        const lx1 = Math.min(S.lassoBox.x, S.lassoBox.x + S.lassoBox.w);
        const lx2 = Math.max(S.lassoBox.x, S.lassoBox.x + S.lassoBox.w);
        const ly1 = Math.min(S.lassoBox.y, S.lassoBox.y + S.lassoBox.h);
        const ly2 = Math.max(S.lassoBox.y, S.lassoBox.y + S.lassoBox.h);
        S.selectedShapes = S.shapes.filter(s => {
          let sx1, sy1, sx2, sy2;
          if (s.tool === 'line') {
            sx1 = Math.min(s.x1, s.x2); sx2 = Math.max(s.x1, s.x2);
            sy1 = Math.min(s.y1, s.y2); sy2 = Math.max(s.y1, s.y2);
          } else if (s.tool === 'circle') {
            sx1 = s.x - s.radius; sx2 = s.x + s.radius;
            sy1 = s.y - s.radius; sy2 = s.y + s.radius;
          } else if (['rect','image','text','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(s.tool)) {
            sx1 = s.x; sx2 = s.x + (s.w || 0);
            sy1 = s.y; sy2 = s.y + (s.h || 0);
          } else if (s.points && s.points.length > 0) {
            sx1 = Infinity; sy1 = Infinity; sx2 = -Infinity; sy2 = -Infinity;
            s.points.forEach(p => {
              sx1 = Math.min(sx1, p.x); sy1 = Math.min(sy1, p.y);
              sx2 = Math.max(sx2, p.x); sy2 = Math.max(sy2, p.y);
            });
          } else return false;
          return !(sx2 < lx1 || sx1 > lx2 || sy2 < ly1 || sy1 > ly2);
        });
        S.lassoBox = null;
      }
      redrawBoard(); saveState();
    }
    return;
  }

  if (!S.activePointers.has(e.pointerId)) return;
  const stroke = S.activePointers.get(e.pointerId);

  if (!stroke.isInvalidated) {
    if (stroke.tool === 'eraser') { hideNormalEraserCursor(); redrawBoard(); }

    if (stroke.points.length === 1) {
      stroke.points.push({ x: stroke.points[0].x, y: stroke.points[0].y });
    }

    if (['pen','marker','highlighter','glitter','textpen','chinese'].includes(stroke.tool) && stroke.points.length >= 2) {
      const newShape = {
        tool: stroke.tool, points: [...stroke.points],
        color: stroke.color, size: stroke.size, isPalm: false
      };
      S.shapes.push(newShape);
      redrawBoard();
      if (stroke.tool === 'textpen') {
        window.pendingOCRStrokes?.push(newShape);
        scheduleOCR();
      }
    }

    if (['line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(stroke.tool)) {
      const pts = stroke.points;
      if (pts.length >= 2) {
        const start = pts[0];
        const curr = pts[pts.length - 1];
        if (stroke.tool === 'line') {
          S.shapes.push({ tool: 'line', x1: start.x, y1: start.y, x2: curr.x, y2: curr.y, color: stroke.color, size: stroke.size });
        } else if (stroke.tool === 'rect') {
          S.shapes.push({ tool: 'rect', x: Math.min(start.x, curr.x), y: Math.min(start.y, curr.y), w: Math.abs(curr.x - start.x), h: Math.abs(curr.y - start.y), color: stroke.color, size: stroke.size });
        } else if (stroke.tool === 'circle') {
          const cx = (start.x + curr.x) / 2;
          const cy = (start.y + curr.y) / 2;
          const radius = Math.max(Math.abs(curr.x - start.x), Math.abs(curr.y - start.y)) / 2;
          S.shapes.push({ tool: 'circle', x: cx, y: cy, radius, color: stroke.color, size: stroke.size });
        } else {
          S.shapes.push({
            tool: stroke.tool,
            x: Math.min(start.x, curr.x),
            y: Math.min(start.y, curr.y),
            w: Math.abs(curr.x - start.x),
            h: Math.abs(curr.y - start.y),
            color: stroke.color, size: stroke.size
          });
        }
      }
      redrawBoard();
    }
  }

  S.activePointers.delete(e.pointerId);
  if (stroke.tool === 'eraser') hideNormalEraserCursor();
  processEraserClusters();
  S.needsDraftRender = true;

  if (S.activePointers.size === 0) {
    saveState(); syncCurrentPage();
  }
}
canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);
canvas.addEventListener('pointerout', handlePointerEnd);

/* --------------------------------------------------------
   11. Screen / canvas sizing
   -------------------------------------------------------- */
function handleScreenAutoAdjust() {
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth, h = window.innerHeight;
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
window.addEventListener('resize', handleScreenAutoAdjust);
window.addEventListener('orientationchange', handleScreenAutoAdjust);
handleScreenAutoAdjust();

/* --------------------------------------------------------
   12. Sticky notes
   -------------------------------------------------------- */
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
  note.querySelector('.sticky-delete').addEventListener('click', (e) => { e.stopPropagation(); note.remove(); });

  let drag = false, ox = 0, oy = 0;
  note.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
    drag = true;
    ox = e.clientX - note.offsetLeft;
    oy = e.clientY - note.offsetTop;
    note.setPointerCapture(e.pointerId);
  });
  note.addEventListener('pointermove', (e) => {
    if (!drag) return;
    note.style.left = `${e.clientX - ox}px`;
    note.style.top = `${e.clientY - oy}px`;
  });
  note.addEventListener('pointerup', (e) => {
    drag = false;
    try { note.releasePointerCapture(e.pointerId); } catch(_) {}
  });
  document.body.appendChild(note);
}

/* --------------------------------------------------------
   13. Tool-size helpers + popovers
   -------------------------------------------------------- */
function setToolSize(tool, size) {
  const max = toolMaxSizes[tool] || 50;
  toolSizes[tool] = Math.max(1, Math.min(max, size));
  if (tool === 'pen' && !S.markerManuallyChanged) {
    toolSizes.marker = Math.min(60, toolSizes.pen * 2);
  }
  if (tool === 'marker') S.markerManuallyChanged = true;
  if (S.currentTool === tool) S.currentSize = toolSizes[tool];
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

function closePopovers() {
  const ids = ['size-popover','color-popover','stylus-popover','shapes-popover','eraser-popover'];
  ids.forEach(id => document.getElementById(id)?.classList.add('hidden'));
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
  const sizePreviewCircle = document.getElementById('sizePreviewCircle');
  if (sizePreviewCircle) {
    const s = toolSizes[S.currentTool];
    sizePreviewCircle.style.width = `${s}px`;
    sizePreviewCircle.style.height = `${s}px`;
    sizePreviewCircle.style.backgroundColor = toolColors[S.currentTool];
  }
}

/* --------------------------------------------------------
   14. Multi-tap tool UI bindings
   -------------------------------------------------------- */
const tapCounts = {};
const tapTimers = {};

document.addEventListener('DOMContentLoaded', () => {
  updateTheme(S.currentBgColor);
  updateToolIcons();

  /* MainMenu / profile wiring is handled by other modules; here we only
     wire canvas-specific menu items that involve shape data. */
  document.getElementById('menuItemNew')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    if (confirm("Create a new board? Unsaved changes will be lost.")) {
      S.shapes = [];
      S.selectedShapes = [];
      S.lassoBox = null;
      S.isDragging = false;
      S.isResizing = false;
      S.pagesData = [{ shapes: [], undoStack: [], redoStack: [] }];
      S.currentPageIndex = 0;
      saveState();
      redrawBoard();
      updatePaginationUI();
    }
  });

  /* Colour grid (uses SWIPE_COLORS) */
  const colorGrid = document.getElementById('colorGrid');
  if (colorGrid) {
    colorGrid.innerHTML = '';
    SWIPE_COLORS.forEach(color => {
      const btn = document.createElement('button');
      btn.className = 'color-btn';
      btn.style.backgroundColor = color;
      if (color === '#ffffff') btn.style.border = '1px solid #cbd5e1';
      btn.addEventListener('click', () => {
        toolColors[S.currentTool] = color;
        S.currentColor = color;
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

  const customBgInput = document.getElementById('bg-custom');
  if (customBgInput && S.currentBgColor.startsWith('#')) {
    customBgInput.value = S.currentBgColor.slice(0, 7);
  }
});

/* Background quick pickers */
document.addEventListener('DOMContentLoaded', () => {
  const setBg = (color) => {
    S.currentBgColor = color;
    localStorage.setItem('smartboard_bgColor', color);
    updateTheme(color);
    redrawBoard();
  };
  document.getElementById('bg-white')?.addEventListener('click', () => setBg('#ffffff'));
  document.getElementById('bg-black')?.addEventListener('click', () => setBg('#1e1e1e'));
  document.getElementById('bg-green')?.addEventListener('click', () => setBg('#1a4a28'));
  document.getElementById('bg-custom')?.addEventListener('input', (e) => setBg(e.target.value));

  const setPat = (pat) => {
    S.currentBgPattern = pat;
    localStorage.setItem('smartboard_bgPattern', pat);
    redrawBoard();
  };
  document.getElementById('pat-plain')?.addEventListener('click', () => setPat('plain'));
  document.getElementById('pat-grid')?.addEventListener('click', () => setPat('grid'));
  document.getElementById('pat-lines')?.addEventListener('click', () => setPat('lines'));
});

/* Size picker */
const sizePicker = document.getElementById('sizePicker');
const sizeValueDisplay = document.getElementById('sizeValue');
sizePicker?.addEventListener('input', (e) => {
  let val = parseInt(e.target.value);
  let threshold = 1;
  let steps = [1];
  if (['pen','line','rect','circle','text'].includes(S.currentTool)) {
    for (let i = 3; i <= 30; i += 3) steps.push(i);
    threshold = 1;
  } else if (['marker','highlighter'].includes(S.currentTool)) {
    for (let i = 6; i <= 60; i += 6) steps.push(i);
    threshold = 2;
  } else {
    for (let i = 5; i <= 100; i += 5) steps.push(i);
    threshold = 2;
  }
  for (const step of steps) {
    if (Math.abs(val - step) <= threshold) { val = step; e.target.value = val; break; }
  }
  setToolSize(S.currentTool, val);
  if (sizeValueDisplay) sizeValueDisplay.textContent = `${val}px`;
  updateSizePreview();
});

/* Color picker input */
const mainColorPicker = document.getElementById('colorPicker');
if (mainColorPicker) {
  mainColorPicker.addEventListener('input', (e) => {
    S.currentColor = e.target.value;
    if (S.currentTool && S.currentTool !== 'eraser' && S.currentTool !== 'select') {
      toolColors[S.currentTool] = S.currentColor;
      updateToolIcons();
    }
    updateSizePreview();
  });
}

/* Click the size preview circle -> open colour picker */
const sizePreviewContainer = document.querySelector('.size-preview');
if (sizePreviewContainer) {
  sizePreviewContainer.addEventListener('click', () => {
    if (S.currentTool === 'eraser' || S.currentTool === 'select') return;
    document.getElementById('size-popover')?.classList.add('hidden');
    const activeBtn = document.querySelector('.tool.active');
    const colorPopover = document.getElementById('color-popover');
    if (colorPopover && activeBtn) positionPopover(colorPopover, activeBtn);
  });
}

/* handleToolAction for Sticky + Image + Text */
function handleToolAction(selectedTool) {
  if (selectedTool === 'sticky') { createStickyNote(); return; }
  if (selectedTool === 'image') { document.getElementById('imageInput')?.click(); return; }
  if (selectedTool === 'text') {
    S.currentTool = 'text';
    const textVal = prompt("Enter Text:");
    if (textVal) {
      S.shapes.push({
        tool: 'text', text: textVal,
        x: window.innerWidth / 2 - 50,
        y: window.innerHeight / 2,
        color: toolColors.text, size: toolSizes.text,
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
  if (trigger) handleToolAction(trigger.dataset.tool);
});

/* Select button */
const btnSelect = document.getElementById('btnSelect');
btnSelect?.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopImmediatePropagation();
  closePopovers();
  S.currentTool = 'select';
  S.selectedShapes = [];
  S.lassoBox = null;
  document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
  btnSelect.classList.add('active');
  redrawBoard();
}, true);

/* Eraser mode toggle */
const btnEraserMenu     = document.getElementById('btnEraserMenu');
const btnNormalEraser   = document.getElementById('btnNormalEraser');
const btnSelectedEraser = document.getElementById('btnSelectedEraser');
const btnClearAll       = document.getElementById('btnClearAll');

function activateEraserMode(mode) {
  closePopovers();
  S.currentTool = mode;
  S.selectedShapes = [];
  S.lassoBox = null;
  S.selectedEraserLasso = null;
  document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
  btnEraserMenu?.classList.add('active');
  [btnNormalEraser, btnSelectedEraser].forEach(btn => btn?.classList.remove('active'));
  (mode === 'eraser' ? btnNormalEraser : btnSelectedEraser)?.classList.add('active');
  redrawBoard();
}

btnEraserMenu?.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopImmediatePropagation();
  closePopovers();
  document.getElementById('eraser-popover')?.classList.toggle('hidden');
}, true);
btnNormalEraser?.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopImmediatePropagation();
  activateEraserMode('eraser');
}, true);
btnSelectedEraser?.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopImmediatePropagation();
  activateEraserMode('selected-eraser');
}, true);
btnClearAll?.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopImmediatePropagation();
  closePopovers();
  S.shapes = [];
  S.selectedShapes = [];
  S.selectedEraserLasso = null;
  S.lassoBox = null;
  S.isDragging = false;
  S.isResizing = false;
  S.resizeShape = null;
  S.selectionResizeState = null;
  selectionMenu.style.display = 'none';
  saveState();
  syncCurrentPage();
  redrawBoard();
}, true);

document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.openx-eraser-container')) {
    document.getElementById('eraser-popover')?.classList.add('hidden');
  }
});

/* Group buttons + sub-tools (multi-tap) */
document.querySelectorAll('.tool:not(#btnOpenSimulations):not(#btnOpenProfile):not(#btnAppExit):not(#btnSelect):not(#btnEraserMenu):not(#btnNormalEraser):not(#btnSelectedEraser):not(#btnClearAll)').forEach(button => {
  button.oncontextmenu = (e) => e.preventDefault();

  button.addEventListener('pointerdown', (e) => {
    const targetBtn = e.currentTarget;
    const selectedTool = targetBtn.dataset.tool;
    if (!selectedTool) return;

    if (['sticky','image','text'].includes(selectedTool)) {
      handleToolAction(selectedTool); return;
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
        if (sizePicker) {
          sizePicker.max = toolMaxSizes[S.currentTool] || 50;
          sizePicker.value = toolSizes[S.currentTool];
          if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[S.currentTool]}px`;
          updateSizePreview();
          positionPopover(document.getElementById('size-popover'), targetBtn);
        }
      } else if (tapCounts[toolName] >= 3) {
        closePopovers();
        positionPopover(document.getElementById('color-popover'), targetBtn);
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
      if (['pen','highlighter','marker','glitter','textpen','chinese'].includes(toolName)) groupBtn = document.getElementById('btnStylusGroup');
      if (['line','circle','rect','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(toolName)) groupBtn = document.getElementById('btnShapesGroup');

      if (tapCounts[toolName] === 1) {
        closePopovers();
        document.querySelectorAll('.horizontal-popover .tool').forEach(btn => btn.classList.remove('active'));
        targetBtn.classList.add('active');
        if (groupBtn) {
          groupBtn.dataset.tool = toolName;
          document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
          groupBtn.classList.add('active');
        }
        S.currentTool = toolName;
        S.currentColor = toolColors[S.currentTool] || '#000000';
        S.currentSize = toolSizes[S.currentTool] || 4;
        if (mainColorPicker) mainColorPicker.value = S.currentColor;
        updateSizePreview();
      } else if (tapCounts[toolName] === 2) {
        closePopovers();
        if (sizePicker) {
          sizePicker.max = toolMaxSizes[S.currentTool] || 50;
          sizePicker.value = toolSizes[S.currentTool];
          if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[S.currentTool]}px`;
          updateSizePreview();
          positionPopover(document.getElementById('size-popover'), groupBtn || targetBtn);
        }
      } else if (tapCounts[toolName] >= 3) {
        closePopovers();
        positionPopover(document.getElementById('color-popover'), groupBtn || targetBtn);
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
      S.currentTool = toolName;
      S.currentColor = toolColors[S.currentTool] || '#000000';
      S.currentSize = toolSizes[S.currentTool] || 4;
      if (mainColorPicker) mainColorPicker.value = S.currentColor;
      updateSizePreview();
    } else if (tapCounts[toolName] === 2) {
      closePopovers();
      if (sizePicker) {
        sizePicker.max = toolMaxSizes[S.currentTool] || 50;
        sizePicker.value = toolSizes[S.currentTool];
        if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[S.currentTool]}px`;
        updateSizePreview();
        positionPopover(document.getElementById('size-popover'), targetBtn);
      }
    } else if (tapCounts[toolName] >= 3) {
      closePopovers();
      if (toolName !== 'eraser' && toolName !== 'select') positionPopover(document.getElementById('color-popover'), targetBtn);
      tapCounts[toolName] = 0;
    }
    tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
  });
});

/* --------------------------------------------------------
   15. Image import (simple — PDF/PPT/Video handled by import-export.js)
   -------------------------------------------------------- */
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
        S.shapes.push({
          tool: 'image', imgObj: img, imgSrc: event.target.result,
          x: window.innerWidth / 2 - maxWidth / 2,
          y: window.innerHeight / 2 - (img.height * scale) / 2,
          w: maxWidth, h: img.height * scale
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

/* --------------------------------------------------------
   16. Undo / Redo
   -------------------------------------------------------- */
document.getElementById('btnUndo')?.addEventListener('click', () => {
  if (S.undoStack.length > 1) {
    S.redoStack.push(S.undoStack.pop());
    const restored = S.undoStack[S.undoStack.length - 1];
    S.shapes = JSON.parse(JSON.stringify(restored));
    S.shapes.forEach((s, idx) => {
      if (s.tool === 'image') s.imgObj = restored[idx].imgObj;
      if (s.tool === 'video' && s.videoSrc) {
        const v = document.createElement('video');
        v.src = s.videoSrc; v.controls = true; v.playsInline = true; v.preload = 'metadata';
        s.videoObj = v;
      }
    });
    redrawBoard();
  }
});
document.getElementById('btnRedo')?.addEventListener('click', () => {
  if (S.redoStack.length > 0) {
    const nextState = S.redoStack.pop();
    S.undoStack.push(nextState);
    S.shapes = JSON.parse(JSON.stringify(nextState));
    S.shapes.forEach((s, idx) => {
      if (s.tool === 'image') s.imgObj = nextState[idx].imgObj;
      if (s.tool === 'video' && s.videoSrc) {
        const v = document.createElement('video');
        v.src = s.videoSrc; v.controls = true; v.playsInline = true; v.preload = 'metadata';
        s.videoObj = v;
      }
    });
    redrawBoard();
  }
});

/* --------------------------------------------------------
   17. Page navigation
   -------------------------------------------------------- */
document.getElementById('btnAddPage')?.addEventListener('click', () => {
  syncCurrentPage();
  S.pagesData.push({ shapes: [], undoStack: [], redoStack: [] });
  S.currentPageIndex = S.pagesData.length - 1;
  S.shapes = [];
  S.undoStack = [];
  S.redoStack = [];
  saveState();
  redrawBoard();
  updatePaginationUI();
});
document.getElementById('btnPrevPage')?.addEventListener('click', () => {
  if (S.currentPageIndex > 0) loadPage(S.currentPageIndex - 1);
});
document.getElementById('btnNextPage')?.addEventListener('click', () => {
  if (S.currentPageIndex < S.pagesData.length - 1) loadPage(S.currentPageIndex + 1);
});

/* --------------------------------------------------------
   18. Page image / thumbnails for import-export
   -------------------------------------------------------- */
function renderShapesToCanvas(targetCtx, pageShapes, scaleMultiplier, width, height) {
  targetCtx.save();
  drawBackground(targetCtx, width, height);
  targetCtx.scale(scaleMultiplier, scaleMultiplier);
  pageShapes.forEach(stroke => {
    if (['image','text','line','rect','circle','triangle','pentagon','hexagon','heptagon','octagon','cylinder','cube','cuboid'].includes(stroke.tool)) {
      targetCtx.save();
      if (stroke.tool === 'image' && stroke.imgObj) {
        targetCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
      } else if (stroke.tool === 'text') {
        targetCtx.font = `${Math.max(14, stroke.size * 5)}px sans-serif`;
        targetCtx.fillStyle = stroke.color || '#172033';
        targetCtx.fillText(stroke.text, stroke.x, stroke.y + stroke.size * 4);
      } else {
        targetCtx.globalCompositeOperation = 'source-over';
        targetCtx.lineCap = 'round'; targetCtx.lineJoin = 'round';
        targetCtx.strokeStyle = stroke.color; targetCtx.lineWidth = stroke.size;
        drawShapePath(targetCtx, stroke);
      }
      targetCtx.restore();
    }
  });
  targetCtx.restore();

  const inkCanvas = document.createElement('canvas');
  inkCanvas.width = width; inkCanvas.height = height;
  const inkCtx = inkCanvas.getContext('2d');
  inkCtx.scale(scaleMultiplier, scaleMultiplier);

  pageShapes.forEach(stroke => {
    if (!['pen','marker','highlighter','eraser','glitter','textpen','chinese'].includes(stroke.tool)) return;
    inkCtx.save();
    if (stroke.tool === 'chinese') {
      drawCalligraphicStroke(inkCtx, stroke.points, stroke.size, stroke.color);
    } else {
      if (stroke.tool === 'highlighter') {
        inkCtx.globalAlpha = 0.35; inkCtx.globalCompositeOperation = 'source-over';
        inkCtx.lineWidth = stroke.size;
      } else {
        inkCtx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
        const eraserSize = stroke.isPalm ? (S.PALM_ERASER_RADIUS * 2) : stroke.size;
        inkCtx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;
      }
      inkCtx.lineCap = 'round'; inkCtx.lineJoin = 'round';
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
        inkCtx.lineWidth = stroke.size; inkCtx.stroke();
        inkCtx.save(); inkCtx.strokeStyle = 'white'; inkCtx.lineWidth = stroke.size * 0.4;
        inkCtx.setLineDash([1, stroke.size * 1.5]); inkCtx.stroke(); inkCtx.restore();
      } else if (stroke.tool === 'marker') {
        drawRainbowStroke(inkCtx, stroke.points, stroke.size);
      } else {
        inkCtx.stroke();
      }
    }
    inkCtx.restore();
  });

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(inkCanvas, 0, 0);
  targetCtx.restore();
}

function generatePageImage(pageShapes, scaleForThumb = 0.15, quality = 0.75) {
  const cssW = window.innerWidth, cssH = window.innerHeight;
  const physicalW = cssW * scaleForThumb, physicalH = cssH * scaleForThumb;
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = physicalW; tempCanvas.height = physicalH;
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

  S.pagesData.forEach((page, index) => {
    const thumbUrl = generatePageImage(page.shapes, 0.15, 0.5);
    const card = document.createElement('div');
    card.className = 'page-card selected';
    card.dataset.index = index;
    card.style.cssText = 'border:3px solid #5d35ff;border-radius:12px;background:white;cursor:pointer;overflow:hidden;position:relative;box-shadow:0 4px 12px rgba(0,0,0,0.08);';
    card.innerHTML = `
      <div style="padding:10px 14px;background:#f0f4f8;border-bottom:1px solid #e0e4e8;font-size:14px;font-weight:700;color:#334155;display:flex;justify-content:space-between;align-items:center;">
        <span>Page ${index + 1}</span>
        <div class="check-icon" style="height:20px;width:20px;background:#5d35ff;color:white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;">✓</div>
      </div>
      <div style="height:140px;width:100%;display:flex;justify-content:center;align-items:center;background:#e2e8f0;">
        <img src="${thumbUrl}" style="max-width:100%;max-height:100%;object-fit:contain;pointer-events:none;" />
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

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('closeModalBtn')?.addEventListener('click', closePagePicker);
  document.getElementById('cancelExportBtn')?.addEventListener('click', closePagePicker);
  document.getElementById('confirmExportBtn')?.addEventListener('click', () => {
    const cards = document.querySelectorAll('.page-card.selected');
    const selectedIndices = Array.from(cards).map(c => parseInt(c.dataset.index));
    if (selectedIndices.length === 0) { alert("Please select at least one page to export."); return; }
    const cb = pendingExportCallback;
    closePagePicker();
    if (cb) cb(selectedIndices);
  });
});

/* --------------------------------------------------------
   19. Video overlay
   -------------------------------------------------------- */
function mountOpenXVideoOverlay() {
  let wrap = document.getElementById('openx-video-overlay');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'openx-video-overlay';
    wrap.style.cssText = 'position:absolute;left:0;top:0;z-index:9999;display:none;pointer-events:none;';
    const host = canvas?.parentElement || document.body;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.appendChild(wrap);
  }
  const active = S.shapes.find(s => s.tool === 'video');
  if (!active || !active.videoObj) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  wrap.innerHTML = '';

  const panel = document.createElement('div');
  panel.style.cssText = 'position:relative;display:flex;flex-direction:column;gap:6px;pointer-events:auto;background:#090914;border:2px solid #8b5cf6;border-radius:12px;padding:6px;box-sizing:border-box;';
  const v = active.videoObj;
  v.controls = true; v.playsInline = true; v.preload = 'metadata';
  v.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;background:#000;border-radius:7px;';
  panel.appendChild(v);

  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;';
  const mkBtn = (label, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.style.cssText = 'padding:5px 9px;border:1px solid #777;border-radius:7px;background:#29263b;color:#fff;cursor:pointer;font-size:12px;';
    b.addEventListener('click', fn);
    return b;
  };
  controls.appendChild(mkBtn('↶ 5s', () => { v.currentTime = Math.max(0, (v.currentTime || 0) - 5); }));
  controls.appendChild(mkBtn('▶ / ❚❚', () => { if (v.paused) v.play().catch(()=>{}); else v.pause(); }));
  controls.appendChild(mkBtn('10s ↷', () => { v.currentTime = Math.min(Number.isFinite(v.duration) ? v.duration : (v.currentTime||0)+10, (v.currentTime||0)+10); }));
  controls.appendChild(mkBtn('⛶ Fullscreen', () => { (panel.requestFullscreen || v.requestFullscreen).call(panel.requestFullscreen ? panel : v); }));
  controls.appendChild(mkBtn('🗑 Delete video', () => {
    const index = S.shapes.indexOf(active);
    if (index >= 0) {
      try { active.videoObj?.pause(); } catch(_) {}
      try { if (active.videoSrc?.startsWith('blob:')) URL.revokeObjectURL(active.videoSrc); } catch(_) {}
      S.shapes.splice(index, 1);
      S.selectedShapes = [];
      saveState();
      redrawBoard();
      wrap.style.display = 'none';
    }
  }));
  panel.appendChild(controls);

  const resize = document.createElement('div');
  resize.title = 'Resize video';
  resize.style.cssText = 'position:absolute;right:-7px;bottom:-7px;width:18px;height:18px;border:2px solid #fff;border-radius:5px;background:#8b5cf6;cursor:nwse-resize;touch-action:none;';
  panel.appendChild(resize);
  const dragbar = document.createElement('div');
  dragbar.title = 'Drag to move video';
  dragbar.textContent = '⋮⋮  Move video';
  dragbar.style.cssText = 'position:absolute;left:8px;top:8px;z-index:2;padding:3px 7px;border-radius:6px;background:rgba(0,0,0,.72);color:#fff;font:12px sans-serif;cursor:move;user-select:none;touch-action:none;';
  panel.appendChild(dragbar);
  wrap.appendChild(panel);

  let action = null;
  const begin = (kind, e) => {
    e.preventDefault(); e.stopPropagation();
    action = { kind, startX: e.clientX, startY: e.clientY, x: active.x, y: active.y, w: active.w, h: active.h };
    (kind === 'move' ? dragbar : resize).setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!action) return;
    const dx = e.clientX - action.startX, dy = e.clientY - action.startY;
    if (action.kind === 'move') {
      active.x = Math.max(0, action.x + dx);
      active.y = Math.max(0, action.y + dy);
    } else {
      const ratio = Math.max(.2, action.h / Math.max(1, action.w));
      active.w = Math.max(160, action.w + dx);
      active.h = Math.max(90, action.h + dy);
      if (e.shiftKey) active.h = Math.max(90, active.w * ratio);
    }
    redrawBoard();
  };
  const end = () => { if (action) { action = null; saveState(); redrawBoard(); } };
  dragbar.addEventListener('pointerdown', e => begin('move', e));
  resize.addEventListener('pointerdown', e => begin('resize', e));
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);

  window.updateOpenXVideoOverlay = function () {
    const current = S.shapes.find(s => s.tool === 'video');
    if (!current || !current.videoObj) { wrap.style.display = 'none'; return; }
    wrap.style.display = 'block';
    wrap.style.left = Math.round(current.x) + 'px';
    wrap.style.top  = Math.round(current.y) + 'px';
    panel.style.width  = Math.round(Math.max(160, current.w)) + 'px';
    panel.style.height = Math.round(Math.max(110, current.h + 42)) + 'px';
    v.style.width  = '100%';
    v.style.height = Math.round(Math.max(70, current.h)) + 'px';
  };
  window.updateOpenXVideoOverlay();
}

/* --------------------------------------------------------
   20. Export the module surface so other files can use it
   -------------------------------------------------------- */
window.redrawBoard        = redrawBoard;
window.drawShapePath      = drawShapePath;
window.drawCalligraphicStroke = drawCalligraphicStroke;
window.drawRainbowStroke  = drawRainbowStroke;
window.getShapeBounds     = getShapeBounds;
window.getSelectionBounds = getSelectionBounds;
window.deleteSelectedShapes = deleteSelectedShapes;
window.handleScreenAutoAdjust = handleScreenAutoAdjust;
window.createStickyNote   = createStickyNote;
window.handleToolAction   = handleToolAction;
window.setToolSize        = setToolSize;
window.updateToolIcons    = updateToolIcons;
window.updateSizePreview  = updateSizePreview;
window.closePopovers      = closePopovers;
window.updateTheme        = updateTheme;
window.renderShapesToCanvas = renderShapesToCanvas;
window.generatePageImage  = generatePageImage;
window.openPagePicker     = openPagePicker;
window.closePagePicker    = closePagePicker;
window.mountOpenXVideoOverlay = mountOpenXVideoOverlay;
window.normalizeShapePath = drawShapePath; // alias used by old code
window.__canvas = { canvas, ctx, bgCanvas, bgCtx, draftCanvas, draftCtx };