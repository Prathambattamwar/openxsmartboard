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
    let recognizedText = result?.[0] === 'SUCCESS'
      ? result?.[1]?.[0]?.[1]?.[0]
      : '';

    // Browser/CORS-safe fallback: recognize the same stroke data through
    // the Tesseract.js library already loaded by index.html.
    if (typeof recognizedText !== 'string' || !recognizedText.trim()) {
      if (window.Tesseract && canvas) {
        const off = document.createElement('canvas');
        const pad = 24;
        off.width = Math.max(1, Math.ceil(width + pad * 2));
        off.height = Math.max(1, Math.ceil(height + pad * 2));
        const octx = off.getContext('2d');
        octx.fillStyle = '#ffffff';
        octx.fillRect(0, 0, off.width, off.height);
        octx.strokeStyle = validStrokes[0].color || '#000000';
        octx.fillStyle = validStrokes[0].color || '#000000';
        octx.lineCap = 'round';
        octx.lineJoin = 'round';
        for (const stroke of validStrokes) {
          if (!stroke.points || stroke.points.length < 1) continue;
          octx.beginPath();
          stroke.points.forEach((p, i) => {
            const x = Number(p.x) - minX + pad;
            const y = Number(p.y) - minY + pad;
            if (i === 0) octx.moveTo(x, y); else octx.lineTo(x, y);
          });
          octx.lineWidth = Math.max(2, Number(stroke.size) || 3);
          octx.stroke();
        }
        try {
          const langSelect = document.getElementById('textPenInputLang');
          const langMap = { en:'eng', hi:'hin', mr:'mar', gu:'guj', bn:'ben', ne:'nep', ta:'tam', te:'tel', kn:'kan', ml:'mal', pa:'pan', ur:'urd', or:'ori', as:'asm', sa:'san', mai:'eng', bho:'eng' };
          const tessLang = langMap[langSelect?.value || 'en'] || 'eng';
          const tess = await window.Tesseract.recognize(off, tessLang, { logger: () => {} });
          recognizedText = tess?.data?.text || '';
        } catch (tessErr) {
          console.warn('Tesseract Text Pen fallback failed:', tessErr);
        }
      }
    }

    if (typeof recognizedText !== 'string' || !recognizedText.trim()) {
      console.warn('Text Pen: no text recognized from handwriting.');
      return;
    }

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

