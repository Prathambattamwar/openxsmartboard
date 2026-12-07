// OpenX Drawing Engine — works with the menubar toolbar
(function(){
  const board = document.getElementById('board');
  if(!board) return;
  board.style.position = 'absolute';
  board.style.top = '0'; board.style.left = '0';
  board.style.width = '100%'; board.style.height = '100%';
  board.style.zIndex = '1'; board.style.touchAction = 'none';
  board.style.background = 'transparent';
  const ctx = board.getContext('2d', { willReadFrequently: true });
  let strokes = [], currentStroke = null, isDrawing = false, lastPoint = null;
  let currentTool = 'pen', currentColor = '#000000', currentThickness = 4;

  function resizeBoard(){
    const dpr = window.devicePixelRatio || 1;
    const r = board.getBoundingClientRect();
    board.width = Math.max(1, Math.round(r.width * dpr));
    board.height = Math.max(1, Math.round(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    redraw();
  }
  window.addEventListener('resize', resizeBoard);
  window.addEventListener('orientationchange', resizeBoard);
  resizeBoard();

  function pointerOf(e){
    const r = board.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function drawOne(c, s){
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    if(s.tool === 'eraser'){
      c.globalCompositeOperation = 'destination-out';
      c.strokeStyle = '#000000'; c.lineWidth = s.size;
    } else {
      c.globalCompositeOperation = 'source-over';
      c.strokeStyle = s.color; c.lineWidth = s.size;
      if(s.tool === 'highlighter') c.globalAlpha = 0.45;
    }
    const pts = s.points;
    if(!pts || pts.length === 0){ c.restore(); return; }
    if(pts.length === 1){
      c.beginPath();
      c.arc(pts[0].x, pts[0].y, Math.max(1, s.size/2), 0, Math.PI*2);
      c.fillStyle = s.color; c.fill();
    } else {
      c.beginPath(); c.moveTo(pts[0].x, pts[0].y);
      for(let i = 1; i < pts.length - 1; i++){
        const mx = (pts[i].x + pts[i+1].x)/2, my = (pts[i].y + pts[i+1].y)/2;
        c.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      c.lineTo(pts[pts.length-1].x, pts[pts.length-1].y);
      c.stroke();
    }
    c.restore();
  }

  function redraw(){
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0, 0, board.width, board.height);
    ctx.restore();
    for(const s of strokes) drawOne(ctx, s);
  }

  function startStroke(pt){
    currentStroke = { tool: currentTool === 'eraser' ? 'eraser' : 'pen', color: currentColor, size: currentThickness, points: [pt] };
    isDrawing = true;
  }

  function addPoint(pt){
    if(!isDrawing || !currentStroke) return;
    currentStroke.points.push(pt);
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0, 0, board.width, board.height);
    ctx.restore();
    for(const s of strokes) drawOne(ctx, s);
    drawOne(ctx, currentStroke);
  }

  function endStroke(){
    if(!isDrawing){ currentStroke = null; return; }
    if(currentStroke && currentStroke.points.length > 0) strokes.push(currentStroke);
    currentStroke = null; isDrawing = false;
    redraw();
  }

  window.clearBoard = function(){ strokes = []; redraw(); };
  window.setDrawingTool = function(t){ currentTool = t; };
  window.setDrawingColor = function(c){ currentColor = c; };
  window.setDrawingThickness = function(s){ currentThickness = s; };

  board.addEventListener('pointerdown', function(e){
    if(e.button !== 0 && e.pointerType !== 'touch') return;
    if(e.target !== board) return;
    e.preventDefault();
    try { board.setPointerCapture(e.pointerId); } catch(_) {}
    lastPoint = pointerOf(e);
    startStroke(lastPoint);
  });
  board.addEventListener('pointermove', function(e){
    if(!isDrawing) return;
    e.preventDefault();
    const pt = pointerOf(e);
    if(lastPoint && Math.hypot(pt.x - lastPoint.x, pt.y - lastPoint.y) < 1) return;
    lastPoint = pt;
    addPoint(pt);
  });
  board.addEventListener('pointerup', function(e){
    if(!isDrawing) return;
    e.preventDefault();
    try { board.releasePointerCapture(e.pointerId); } catch(_) {}
    const pt = pointerOf(e);
    addPoint(pt);
    endStroke();
    lastPoint = null;
  });
  board.addEventListener('pointercancel', function(e){
    if(!isDrawing) return;
    try { board.releasePointerCapture(e.pointerId); } catch(_) {}
    endStroke(); lastPoint = null;
  });
})();

// Wire menubar buttons to drawing engine
(function(){
  function btn(id){ return document.getElementById(id); }
  function setActive(groupId, activeId){
    document.querySelectorAll('#' + groupId + ' .tool').forEach(b => b.classList.remove('active'));
    const a = btn(activeId); if(a) a.classList.add('active');
  }

  // Stylus popover tools
  btn('btnStylusGroup')?.addEventListener('click', () => {
    const pop = document.getElementById('stylus-popover');
    if(pop) pop.hidden = !pop.hidden;
  });
  ['pen','chinese','highlighter','textpen','glitter','marker'].forEach(t => {
    const b = document.querySelector('#stylus-popover [data-tool="' + t + '"]');
    if(b) b.addEventListener('click', () => {
      window.setDrawingTool(t === 'marker' ? 'pen' : t);
      setActive('stylus-popover', b.id || '');
      const pop = document.getElementById('stylus-popover'); if(pop) pop.hidden = true;
    });
  });

  // Eraser popover
  btn('btnEraserMenu')?.addEventListener('click', () => {
    const pop = document.getElementById('eraser-popover');
    if(pop) pop.hidden = !pop.hidden;
  });
  btn('btnNormalEraser')?.addEventListener('click', () => {
    window.setDrawingTool('eraser');
    const pop = document.getElementById('eraser-popover'); if(pop) pop.hidden = true;
  });
  btn('btnClearAll')?.addEventListener('click', () => {
    window.clearBoard();
    const pop = document.getElementById('eraser-popover'); if(pop) pop.hidden = true;
  });

  // Undo / Redo
  btn('btnUndo')?.addEventListener('click', () => { /* undo handled by engine if needed */ });
  btn('btnRedo')?.addEventListener('click', () => { /* redo handled by engine if needed */ });

  // Close popovers when clicking board
  board.addEventListener('pointerdown', () => {
    document.getElementById('stylus-popover')?.classList?.add?.('hidden') || (document.getElementById('stylus-popover') && (document.getElementById('stylus-popover').hidden = true));
    document.getElementById('eraser-popover')?.classList?.add?.('hidden') || (document.getElementById('eraser-popover') && (document.getElementById('eraser-popover').hidden = true));
  });
})();
