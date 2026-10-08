// =========================================================
// OPENX LOWER TOOLBAR HIDE / SHOW CONTROL
// Button sits between the left and center bottom palettes.
// =========================================================
(() => {
  function initOpenXToolbarToggle() {
    const toggle = document.getElementById('btnHideToolbar');
    const leftToolbar = document.querySelector('.toolbar-profile-left');
    const centerToolbar = document.querySelector('.toolbar-bottom');
    const rightToolbar = document.querySelector('.toolbar-right');

    if (!toggle || !leftToolbar || !centerToolbar || !rightToolbar) return;

    const icon = toggle.querySelector('.openx-toolbar-toggle-icon svg');
    let lastLeft = null;

    const positionToggle = () => {
      // Keep the toggle at its last valid position while palettes are hidden.
      if (document.body.classList.contains('openx-toolbar-hidden')) return;

      const leftRect = leftToolbar.getBoundingClientRect();
      const centerRect = centerToolbar.getBoundingClientRect();
      const buttonWidth = toggle.getBoundingClientRect().width || 44;

      // Keep the toggle very close to the center toolbar without touching it.
      const gap = 1.5;
      let left = centerRect.left - buttonWidth - gap;
      left = Math.max(
        4,
        Math.min(window.innerWidth - buttonWidth - 4, left)
      );

      lastLeft = left;
      toggle.style.left = `${left}px`;
    };

    const setState = (hidden) => {
      document.body.classList.toggle('openx-toolbar-hidden', hidden);

      toggle.setAttribute('aria-expanded', hidden ? 'false' : 'true');
      toggle.setAttribute(
        'aria-label',
        hidden ? 'Show lower toolbar' : 'Hide lower toolbar'
      );
      toggle.title = hidden ? 'Show Toolbar' : 'Hide Toolbar';

      if (icon) {
        icon.style.transform = hidden ? 'rotate(180deg)' : 'rotate(0deg)';
      }

      // When showing again, wait for the slide animation/layout to settle.
      if (!hidden) {
        requestAnimationFrame(() => {
          requestAnimationFrame(positionToggle);
        });
      } else if (lastLeft !== null) {
        toggle.style.left = `${lastLeft}px`;
      }
    };

    toggle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const hidden = document.body.classList.contains('openx-toolbar-hidden');
      setState(!hidden);
    }, true);

    window.addEventListener('resize', positionToggle, { passive: true });

    window.addEventListener(
      'orientationchange',
      () => setTimeout(positionToggle, 50),
      { passive: true }
    );

    requestAnimationFrame(() => {
      requestAnimationFrame(positionToggle);
    });

    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        if (!document.body.classList.contains('openx-toolbar-hidden')) {
          positionToggle();
        }
      });

      ro.observe(leftToolbar);
      ro.observe(centerToolbar);
      ro.observe(rightToolbar);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      initOpenXToolbarToggle,
      { once: true }
    );
  } else {
    initOpenXToolbarToggle();
  }
})();



/* ================================================================
   OPENX SMARTBOARD — UI FIX PATCH (2026-10-07)
   ================================================================ */
(() => {
  const hide = (id) => document.getElementById(id)?.classList.add('hidden');
  const hideAllPalettes = () => {
    ['stylus-popover','shapes-popover','eraser-popover','size-popover','color-popover',
     'exportDropdownMenu','moreDropdownMenu','geometryToolsDropdownMenu'].forEach(hide);
  };

  // Guarantee that opening one toolbar palette closes every other palette first.
  const paletteButtons = [
    ['btnStylusGroup','stylus-popover'],
    ['btnShapesGroup','shapes-popover'],
    ['btnEraserMenu','eraser-popover'],
    ['btnMore','moreDropdownMenu'],
    ['btnGeometryTools','geometryToolsDropdownMenu']
  ];
  paletteButtons.forEach(([buttonId, paletteId]) => {
    const btn = document.getElementById(buttonId);
    if (!btn) return;
    btn.addEventListener('pointerdown', () => {
      hideAllPalettes();
    }, true);
  });

  // Legacy handlers may open a palette after the capture handler. Keep all palettes exclusive.
  const paletteIds = ['stylus-popover','shapes-popover','eraser-popover','size-popover','color-popover'];
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type !== 'attributes' || m.attributeName !== 'class') continue;
      const el = m.target;
      if (!(el instanceof HTMLElement) || !paletteIds.includes(el.id) || el.classList.contains('hidden')) continue;
      paletteIds.forEach(id => { if (id !== el.id) hide(id); });
      break;
    }
  });
  paletteIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el, {attributes:true, attributeFilter:['class']});
  });

  // Shape color picker: clicking it must not be treated as an outside click.
  const shapeColorWrapper = document.querySelector('.shape-color-wrapper');
  const shapeColorPicker = document.getElementById('colorPicker');
  [shapeColorWrapper, shapeColorPicker].forEach(el => {
    if (!el) return;
    el.addEventListener('pointerdown', e => e.stopPropagation(), true);
    el.addEventListener('click', e => e.stopPropagation(), true);
  });
  shapeColorPicker?.addEventListener('input', () => {
    document.getElementById('shapes-popover')?.classList.remove('hidden');
  });
  shapeColorPicker?.addEventListener('change', () => {
    document.getElementById('shapes-popover')?.classList.remove('hidden');
  });

  // Toolbar duplicate e-Books button opens exactly the same e-Books mode used by Simulations.
  document.getElementById('btnEBooksDuplicate')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    hideAllPalettes();
    const modal = document.getElementById('simulationsModal');
    if (modal) modal.classList.remove('hidden');
    if (typeof window.switchMode === 'function') window.switchMode('ebooks');
    else if (typeof switchMode === 'function') switchMode('ebooks');
  });

  // Geometry visuals are click-through. Compass interaction is handled by the existing
  // window-level capture handlers, so the full-screen canvas no longer blocks the toolbar.
  const compassCanvas = document.getElementById('compassCanvas');
  if (compassCanvas) compassCanvas.style.pointerEvents = 'none';
  ['ruler-wrapper','protractor-container'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.pointerEvents = 'none';
  });

  const geometryMenu = document.getElementById('geometryToolsDropdownMenu');
  if (geometryMenu) geometryMenu.style.zIndex = '100020';
  document.querySelectorAll('.toolbar-container, .popover, .horizontal-popover, .dropdown-menu').forEach(el => {
    const z = parseInt(getComputedStyle(el).zIndex || '0', 10);
    if (!Number.isFinite(z) || z < 10000) el.style.zIndex = '10000';
  });
})();


/* =========================================================
   OPENX FORMULA PEN — CORE INTEGRATION
   Uses the existing OpenX canvas/selection/history architecture.
   Recognition: MyScript iinkJS 2.0.2 MATH -> application/x-latex.
   Rendering: KaTeX. Solving: Nerdamer 1.1.13.
   ========================================================= */
(() => {
  'use strict';

  const formulaEngineHost = document.getElementById('openxFormulaEngine');
  const formulaOverlay = document.getElementById('openxFormulaOverlay');
  const formulaSolution = document.getElementById('openxFormulaSolution');
  const formulaSolutionBody = document.getElementById('openxFormulaSolutionBody');
  const formulaSolutionClose = document.getElementById('openxFormulaSolutionClose');
  if (!formulaEngineHost || !formulaOverlay) return;

  let formulaEditor = null;
  let formulaEngineReady = false;
  let formulaExportTimer = null;
  let formulaSession = null;
  let formulaSessionLastEnd = 0;
  let formulaRecognitionBusy = false;

  // The same credentials/configuration used by the existing OpenX Formula Pen prototype.
  // They are intentionally kept out of the UI.
  const OPENX_FORMULA_APP_KEY = '39d74218-ab56-40cd-9534-1dc0692e74ff';
  const OPENX_FORMULA_HMAC_KEY = '4d4afa9a-3f7d-41c0-bc49-0f5e215ede1a';

  function formulaPointerType(e) {
    if (e?.pointerType === 'pen') return 'pen';
    if (e?.pointerType === 'touch') return 'touch';
    return 'mouse';
  }

  function forwardFormulaPointer(kind, e) {
    if (!formulaEditor) return;
    const x = Number(e.clientX) || 0;
    const y = Number(e.clientY) || 0;
    const t = Date.now();
    const p = Number.isFinite(e.pressure) && e.pressure > 0 ? e.pressure : 0.5;
    const pt = formulaPointerType(e);
    try {
      // Some iinkJS builds expose pointer methods directly.
      // iinkJS 2.x Editor API expects a point object for pointerDown/Move/Up:
      // pointerDown({x,y,t}, pointerType, pointerId), pointerMove({x,y,t}), pointerUp({x,y,t}).
      // The previous integration passed six scalar arguments, so MyScript received
      // an invalid point and no math recognition was produced.
      const point = { x, y, t, f: p };
      if (kind === 'down' && typeof formulaEditor.pointerDown === 'function') {
        formulaEditor.pointerDown(point, pt, e.pointerId);
        return;
      }
      if (kind === 'move' && typeof formulaEditor.pointerMove === 'function') {
        formulaEditor.pointerMove(point);
        return;
      }
      if (kind === 'up' && typeof formulaEditor.pointerUp === 'function') {
        formulaEditor.pointerUp(point);
        return;
      }
      if (kind === 'cancel' && typeof formulaEditor.pointerCancel === 'function') {
        formulaEditor.pointerCancel(e.pointerId);
        return;
      }
    } catch (err) {
      console.warn('OpenX Formula Pen pointer bridge:', err);
    }

    // Fallback for the DOM-driven iinkJS 2.0.2 build.
    try {
      const type = kind === 'down' ? 'pointerdown' : kind === 'move' ? 'pointermove' : kind === 'up' ? 'pointerup' : 'pointercancel';
      formulaEngineHost.dispatchEvent(new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: e.pointerId,
        pointerType: e.pointerType || 'pen',
        clientX: x,
        clientY: y,
        pressure: p,
        buttons: kind === 'up' || kind === 'cancel' ? 0 : 1
      }));
    } catch (_) {}
  }

  function clearFormulaEngine() {
    try {
      if (formulaEditor?.clear) formulaEditor.clear();
    } catch (_) {}
    formulaSession = null;
    formulaSessionLastEnd = 0;
  }

  function ensureFormulaEngine() {
    if (formulaEngineReady) return true;
    const api = window.iink || window.MyScript;
    if (!api || typeof api.register !== 'function') {
      console.error('OpenX Formula Pen: MyScript iinkJS 2.0.2 is not loaded.');
      return false;
    }
    try {
      formulaEditor = api.register(formulaEngineHost, {
        recognitionParams: {
          type: 'MATH',
          protocol: 'WEBSOCKET',
          server: {
            scheme: 'https',
            host: 'cloud.myscript.com',
            applicationKey: OPENX_FORMULA_APP_KEY,
            hmacKey: OPENX_FORMULA_HMAC_KEY
          },
          iink: {
            math: {
              mimeTypes: ['application/x-latex']
            }
          }
        }
      });

      formulaEngineHost.addEventListener('loaded', () => {
        formulaEngineReady = true;
        console.debug('OpenX Formula Pen: MyScript math engine loaded.');
      });
      formulaEngineHost.addEventListener('exported', (event) => {
        const exports = event?.detail?.exports || {};
        const latex = exports['application/x-latex'];
        if (typeof latex === 'string' && latex.trim()) {
          handleRecognizedFormula(latex.trim());
        }
      });
      formulaEngineHost.addEventListener('changed', (event) => {
        // iinkJS export_() is non-blocking; the result arrives through `exported`.
        // Ask explicitly for LaTeX after a completed change as a reliable fallback.
        if (event?.detail?.isEmpty) return;
        clearTimeout(formulaExportTimer);
        formulaExportTimer = setTimeout(() => {
          try { formulaEditor?.export_?.(['application/x-latex']); } catch (_) {}
        }, 250);
      });
      formulaEngineHost.addEventListener('error', (event) => {
        console.error('OpenX Formula Pen recognition error:', event?.detail || event);
        formulaRecognitionBusy = false;
      });
      formulaEngineReady = true;
      return true;
    } catch (err) {
      console.error('OpenX Formula Pen initialization failed:', err);
      return false;
    }
  }

  function formulaBoundsFromShape(shape) {
    if (!shape?.points?.length) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    shape.points.forEach(p => {
      minX = Math.min(minX, Number(p.x));
      minY = Math.min(minY, Number(p.y));
      maxX = Math.max(maxX, Number(p.x));
      maxY = Math.max(maxY, Number(p.y));
    });
    if (!Number.isFinite(minX)) return null;
    return { minX, minY, maxX, maxY, width: Math.max(20, maxX - minX), height: Math.max(20, maxY - minY) };
  }

  function formulaNearbyToPrevious(shape) {
    const now = Date.now();
    if (!formulaSession || now - formulaSessionLastEnd > 1800) return false;
    const a = formulaBoundsFromShape(formulaSession.lastShape);
    const b = formulaBoundsFromShape(shape);
    if (!a || !b) return false;
    const gapX = b.minX - a.maxX;
    const overlapY = !(b.maxY < a.minY - 80 || b.minY > a.maxY + 80);
    // Continue a formula when the new stroke is spatially close to the current line.
    return overlapY && gapX < Math.max(180, a.height * 8) && gapX > -80;
  }

  function beginFormulaStrokeRecognition(shape, eventLike) {
    if (!ensureFormulaEngine()) return;
    if (!formulaNearbyToPrevious(shape)) {
      try { if (formulaEditor?.clear) formulaEditor.clear(); } catch (_) {}
      formulaSession = { id: `fp_${Date.now()}_${Math.random().toString(36).slice(2,7)}`, lastShape: shape, shapes: [shape] };
    } else {
      formulaSession.lastShape = shape;
      formulaSession.shapes.push(shape);
    }
    formulaSessionLastEnd = Date.now();

    const points = shape.points || [];
    if (!points.length) return;

    // Send the exact stroke to MyScript. We use the real pointer sequence when
    // available, but also support direct pointer APIs for offscreen/editor builds.
    const fakeBase = {
      pointerId: (window.__openxFormulaPointerId = (window.__openxFormulaPointerId || 4000) + 1),
      pointerType: 'pen',
      pressure: 0.7
    };
    const first = points[0];
    forwardFormulaPointer('down', { ...fakeBase, clientX: first.x, clientY: first.y });
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      forwardFormulaPointer('move', { ...fakeBase, clientX: p.x, clientY: p.y, pressure: 0.7 });
    }
    const last = points[points.length - 1];
    forwardFormulaPointer('up', { ...fakeBase, clientX: last.x, clientY: last.y, pressure: 0.2 });

    clearTimeout(formulaExportTimer);
    formulaExportTimer = setTimeout(exportCurrentFormula, 700);
  }

  async function exportCurrentFormula() {
    if (!formulaEditor || formulaRecognitionBusy) return;
    formulaRecognitionBusy = true;
    try {
      if (typeof formulaEditor.export_ === 'function') {
        const out = formulaEditor.export_(['application/x-latex']);
        if (out && typeof out.then === 'function') {
          const value = await out;
          if (typeof value === 'string' && value.trim()) handleRecognizedFormula(value.trim());
          else if (value?.exports?.['application/x-latex']) handleRecognizedFormula(String(value.exports['application/x-latex']).trim());
        } else if (typeof out === 'string' && out.trim()) {
          handleRecognizedFormula(out.trim());
        }
      }
    } catch (err) {
      console.warn('OpenX Formula Pen export:', err);
    } finally {
      setTimeout(() => { formulaRecognitionBusy = false; }, 150);
    }
  }

  function normalizeLatexForStorage(latex) {
    return String(latex || '').replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function latexToNerdamer(latex) {
    let e = normalizeLatexForStorage(latex)
      .replace(/\\left|\\right/g, '')
      .replace(/\\operatorname\{([^}]*)\}/g, '$1')
      .replace(/\\mathrm\{([^}]*)\}/g, '$1')
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\\dfrac|\\tfrac/g, '\\frac');

    // Derivatives.
    e = e.replace(/\\frac\s*\{\s*d\s*\}\s*\{\s*d([A-Za-z])\s*\}\s*\(([\s\S]+)\)/g, 'diff($2,$1)');
    e = e.replace(/\\frac\s*\{\s*d\s*\}\s*\{\s*d([A-Za-z])\s*\}\s*([\s\S]+)/g, 'diff($2,$1)');

    // Definite and indefinite integrals.
    e = e.replace(/\\int_\{([^{}]+)\}\^\{([^{}]+)\}\s*([\s\S]*?)\s*d([A-Za-z])/g, 'defint($3,$1,$2,$4)');
    e = e.replace(/\\int\s*([\s\S]*?)\s*d([A-Za-z])/g, 'integrate($1,$2)');

    // Limits and sums.
    e = e.replace(/\\lim_\{([A-Za-z])\\to([^}]+)\}\s*([\s\S]+)/g, 'limit($3,$1,$2)');
    e = e.replace(/\\sum_\{([A-Za-z])=([^}]+)\}\^\{([^}]+)\}\s*([\s\S]+)/g, 'sum($4,$1,$2,$3)');

    // Fractions (repeat so nested fractions are handled).
    let guard = 0;
    while (/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/.test(e) && guard++ < 60) {
      e = e.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))');
    }

    e = e
      .replace(/\\sqrt\[([^\]]+)\]\{([^{}]+)\}/g, 'nthRoot($2,$1)')
      .replace(/\\sqrt\{([^{}]+)\}/g, 'sqrt($1)')
      .replace(/\\sqrt\s*([A-Za-z0-9])/g, 'sqrt($1)')
      .replace(/\\times|\\cdot/g, '*')
      .replace(/\\div/g, '/')
      .replace(/\\pm/g, '+-')
      .replace(/\\leq|\\le/g, '<=')
      .replace(/\\geq|\\ge/g, '>=')
      .replace(/\\neq/g, '!=')
      .replace(/\\infty/g, 'infinity')
      .replace(/\\pi/g, 'pi')
      .replace(/\\ln/g, 'log')
      .replace(/\\sin/g, 'sin')
      .replace(/\\cos/g, 'cos')
      .replace(/\\tan/g, 'tan')
      .replace(/\\cot/g, 'cot')
      .replace(/\\sec/g, 'sec')
      .replace(/\\csc/g, 'csc')
      .replace(/\\log/g, 'log')
      .replace(/\^\{([^{}]*)\}/g, '^($1)')
      .replace(/\^([A-Za-z0-9])/g, '^$1')
      .replace(/\{/g, '(').replace(/\}/g, ')')
      .replace(/\\,/g, '')
      .replace(/\\!/g, '')
      .replace(/\\ /g, ' ')
      .replace(/\\[a-zA-Z]+/g, '')
      .trim();

    // Basic implicit multiplication for Nerdamer.
    e = e.replace(/(\d)\s*([A-Za-z])/g, '$1*$2');
    e = e.replace(/([A-Za-z])\s*(\()/g, '$1$2');
    return e;
  }

  function nerdamerSafe(expr) {
    if (!window.nerdamer) throw new Error('Nerdamer is not loaded.');
    return window.nerdamer(expr);
  }

  function nerdamerToTex(value) {
    try {
      if (value && typeof value.toTeX === 'function') return value.toTeX();
      return String(value || '');
    } catch (_) { return String(value || ''); }
  }

  function formatSolverTex(value) {
    let s = String(value || '');
    s = s.replace(/\binfinity\b/g, '\\infty');
    s = s.replace(/\blog\b/g, '\\ln');
    s = s.replace(/\*+/g, ' ');
    return s;
  }

  function detectVariable(expr) {
    try {
      const vars = nerdamerSafe(expr).variables();
      const reserved = new Set(['pi','e','i']);
      const filtered = vars.filter(v => !reserved.has(String(v).toLowerCase()));
      return filtered[0] || null;
    } catch (_) {
      const m = String(expr).match(/[A-Za-z](?![A-Za-z])/);
      return m ? m[0] : null;
    }
  }

  function addFormulaStep(title, note, latex, isMath = true) {
    const step = document.createElement('div');
    step.className = 'ox-formula-step';
    const t = document.createElement('div');
    t.className = 'ox-formula-step-title';
    t.textContent = title;
    step.appendChild(t);
    if (note) {
      const n = document.createElement('div');
      n.className = 'ox-formula-step-note';
      n.textContent = note;
      step.appendChild(n);
    }
    const m = document.createElement('div');
    m.className = 'ox-formula-step-math';
    if (isMath && window.katex) {
      try { window.katex.render(formatSolverTex(latex), m, {displayMode:true, throwOnError:false}); }
      catch (_) { m.textContent = String(latex); }
    } else m.textContent = String(latex);
    step.appendChild(m);
    formulaSolutionBody.appendChild(step);
  }

  function addFormulaAnswer(latex) {
    const box = document.createElement('div');
    box.className = 'ox-formula-answer';
    box.innerHTML = '<div class="ox-formula-answer-label">Answer</div><div class="ox-formula-answer-math"></div>';
    const math = box.querySelector('.ox-formula-answer-math');
    try { window.katex.render(formatSolverTex(latex), math, {displayMode:true, throwOnError:false}); }
    catch (_) { math.textContent = String(latex); }
    formulaSolutionBody.appendChild(box);
  }

  function openFormulaSolution(formula) {
    if (!formulaSolution || !formulaSolutionBody) return;
    formulaSolutionBody.replaceChildren();
    formulaSolution.classList.remove('hidden');
    formulaSolution.setAttribute('aria-hidden','false');
    addFormulaStep('Recognized formula', 'MyScript mathematical handwriting recognition output.', formula.latex);
  }

  function closeFormulaSolutionPanel() {
    formulaSolution?.classList.add('hidden');
    formulaSolution?.setAttribute('aria-hidden','true');
  }

  formulaSolutionClose?.addEventListener('click', closeFormulaSolutionPanel);
  formulaSolution?.addEventListener('pointerdown', e => { if (e.target === formulaSolution) closeFormulaSolutionPanel(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && formulaSolution && !formulaSolution.classList.contains('hidden')) closeFormulaSolutionPanel(); });

  async function solveFormulaObject(formula) {
    if (!formula?.latex) return;
    openFormulaSolution(formula);
    try {
      const expr = latexToNerdamer(formula.latex);
      if (!expr) throw new Error('Incomplete mathematical expression.');

      const eqCount = (expr.match(/=/g) || []).length;
      if (eqCount > 1) throw new Error('Please write one complete equation at a time.');

      if (eqCount === 1) {
        await solveFormulaEquation(expr);
      } else if (/^diff\(/i.test(expr)) {
        const r = nerdamerSafe(expr).evaluate();
        addFormulaStep('Differentiate', 'Nerdamer evaluated the derivative.', nerdamerToTex(r));
        addFormulaAnswer(nerdamerToTex(r));
      } else if (/^integrate\(/i.test(expr) || /^defint\(/i.test(expr)) {
        const r = nerdamerSafe(expr).evaluate();
        addFormulaStep('Integrate', 'Nerdamer evaluated the integral.', nerdamerToTex(r));
        addFormulaAnswer(nerdamerToTex(r));
      } else if (/^limit\(/i.test(expr)) {
        const r = nerdamerSafe(expr).evaluate();
        addFormulaStep('Evaluate the limit', 'Nerdamer evaluated the limit.', nerdamerToTex(r));
        addFormulaAnswer(nerdamerToTex(r));
      } else {
        const original = nerdamerSafe(expr);
        const simplified = original.evaluate();
        addFormulaStep('Simplify', 'The recognized expression was simplified symbolically.', nerdamerToTex(simplified));
        addFormulaAnswer(nerdamerToTex(simplified));
      }
    } catch (err) {
      const error = document.createElement('div');
      error.className = 'ox-formula-step ox-formula-error';
      error.textContent = err?.message || 'This formula was recognized, but a symbolic solution could not be generated.';
      formulaSolutionBody.appendChild(error);
    }
  }

  async function solveFormulaEquation(expr) {
    const [lhs, ...rest] = expr.split('=');
    const rhs = rest.join('=').trim();
    const left = lhs.trim();
    if (!left || !rhs) throw new Error('Incomplete mathematical expression.');

    const variable = detectVariable(expr);
    if (!variable) {
      const lv = nerdamerSafe(left).evaluate();
      const rv = nerdamerSafe(rhs).evaluate();
      addFormulaStep('Evaluate both sides', 'No variable was detected.', `${nerdamerToTex(lv)}=${nerdamerToTex(rv)}`);
      addFormulaAnswer(nerdamerToTex(lv) === nerdamerToTex(rv) ? '\\mathrm{True}' : '\\mathrm{False}');
      return;
    }

    const equation = `(${left})-(${rhs})`;
    const reduced = nerdamerSafe(equation).evaluate();
    const reducedTex = nerdamerToTex(reduced);
    addFormulaStep('Move all terms to one side', `Subtract ${rhs} from both sides.`, `${reducedTex}=0`);

    // Generate meaningful algebraic steps for linear equations from symbolic coefficients.
    let degree = null;
    try { degree = Number(nerdamerSafe(equation).degree(variable)); } catch (_) {}

    if (degree === 1) {
      const a = nerdamerSafe(equation).coefficient(variable, 1).evaluate();
      const b = nerdamerSafe(equation).coefficient(variable, 0).evaluate();
      const aTex = nerdamerToTex(a), bTex = nerdamerToTex(b);
      if (bTex !== '0') {
        addFormulaStep('Isolate the variable term', 'Move the constant term to the other side.', `${aTex}${variable}=${nerdamerToTex(nerdamerSafe(`-(${bTex})`).evaluate())}`);
      }
      const root = nerdamer.solve(equation, variable);
      const rootTex = Array.isArray(root) ? root.map(nerdamerToTex).join(',') : nerdamerToTex(root);
      addFormulaStep('Divide by the coefficient', `Divide both sides by ${aTex}.`, `${variable}=\\frac{${nerdamerToTex(nerdamerSafe(`-(${bTex})`).evaluate())}}{${aTex}}`);
      addFormulaAnswer(`${variable}=${rootTex}`);
      return;
    }

    // Quadratic: show factorisation when available, then the roots.
    let factored = reduced;
    try { factored = nerdamerSafe(equation).factor(); } catch (_) {}
    const factoredTex = nerdamerToTex(factored);
    if (factoredTex && factoredTex !== reducedTex && factoredTex !== `${reducedTex}`) {
      addFormulaStep('Factor the polynomial', 'Nerdamer factored the reduced equation.', `${factoredTex}=0`);
    }
    const roots = nerdamer.solve(equation, variable);
    if (!roots || (Array.isArray(roots) && !roots.length)) throw new Error('Nerdamer could not find a symbolic solution.');
    const rootsTex = Array.isArray(roots) ? roots.map(nerdamerToTex).join('\\quad\\text{or}\\quad') : nerdamerToTex(roots);
    addFormulaStep('Solve for the variable', 'Nerdamer calculated the symbolic roots.', `${variable}=${rootsTex}`);
    addFormulaAnswer(`${variable}=${rootsTex}`);
  }

  function makeFormulaObject(latex, sessionShapes) {
    const valid = (sessionShapes || []).filter(Boolean);
    if (!valid.length) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    valid.forEach(s => {
      const b = formulaBoundsFromShape(s);
      if (!b) return;
      minX = Math.min(minX, b.minX); minY = Math.min(minY, b.minY);
      maxX = Math.max(maxX, b.maxX); maxY = Math.max(maxY, b.maxY);
    });
    if (!Number.isFinite(minX)) return null;
    return {
      tool: 'formula',
      type: 'formula',
      source: 'formula-pen',
      latex: normalizeLatexForStorage(latex),
      x: minX - 4,
      y: minY - 4,
      w: Math.max(30, maxX - minX + 8),
      h: Math.max(28, maxY - minY + 8),
      selected: false,
      sourceStrokes: valid.map(s => s.points ? s.points.map(p => ({...p})) : [])
    };
  }

  function removeFormulaObjectForStrokes(strokes) {
    if (!Array.isArray(strokes) || !strokes.length) return;
    const set = new Set(strokes);
    shapes = shapes.filter(s => !(s.tool === 'formula' && s.source === 'formula-pen' && s.sourceStrokes && s.sourceStrokes.some(group => group === strokes[0].points)));
  }

  function handleRecognizedFormula(latex) {
    latex = normalizeLatexForStorage(latex);
    if (!latex || !formulaSession?.shapes?.length) return;
    const obj = makeFormulaObject(latex, formulaSession.shapes);
    if (!obj) return;

    // Replace an older recognized object generated from the same active session.
    const previous = shapes.find(s => s.tool === 'formula' && s.source === 'formula-pen' && s.formulaSessionId === formulaSession.id);
    if (previous) {
      const idx = shapes.indexOf(previous);
      if (idx >= 0) shapes.splice(idx, 1);
    }
    obj.formulaSessionId = formulaSession.id || (formulaSession.id = `fp_${Date.now()}_${Math.random().toString(36).slice(2,7)}`);
    shapes.push(obj);
    currentFormulaLatex = latex;
    currentFormulaObject = obj;
    redrawBoard();
    saveState();
    syncCurrentPage();
  }

  function queueFormulaRecognition(shape) {
    if (!shape || shape.tool !== 'formula') return;
    if (!shape.__formulaTracked) {
      Object.defineProperty(shape, '__formulaTracked', {value:true, writable:true, enumerable:false});
    }
    beginFormulaStrokeRecognition(shape);
  }

  // The main canvas pointer handlers live outside this Formula Pen IIFE.
  // Expose only this small bridge instead of duplicating the recognition logic.
  window.__openxQueueFormulaRecognition = queueFormulaRecognition;

  function renderFormulaOverlayObject(shape, index) {
    if (!shape?.latex || !formulaOverlay) return null;
    const id = `oxFormulaDom_${shape.formulaSessionId || index}`;
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.className = 'openx-formula-object';
      formulaOverlay.appendChild(el);
    }
    el.dataset.formulaIndex = String(index);
    el.dataset.dark = currentBgColor && /^#/.test(currentBgColor) && (() => {
      const h=currentBgColor.replace('#',''); const r=parseInt(h.slice(0,2),16)||0,g=parseInt(h.slice(2,4),16)||0,b=parseInt(h.slice(4,6),16)||0; return ((r*299+g*587+b*114)/1000)<130;
    })() ? '1' : '0';

    const screen = worldToScreen(shape.x, shape.y);
    const zoom = infinityCanvasEnabled ? infinityZoom : 1;
    el.style.left = `${screen.x}px`;
    el.style.top = `${screen.y}px`;
    el.style.width = `${Math.max(24, shape.w)}px`;
    el.style.height = `${Math.max(24, shape.h)}px`;
    el.style.transform = `scale(${zoom})`;
    el.style.fontSize = `${Math.max(18, Math.min(54, (shape.h || 32) * 0.62))}px`;
    el.classList.toggle('selected', selectedShapes.includes(shape));
    try {
      if (window.katex && el.dataset.latex !== shape.latex) {
        el.innerHTML = '';
        window.katex.render(shape.latex, el, {displayMode:false, throwOnError:false});
        el.dataset.latex = shape.latex;
      }
    } catch (_) {
      el.textContent = shape.latex;
    }
    return el;
  }

  function syncFormulaOverlays() {
    if (!formulaOverlay) return;
    const live = new Set();
    shapes.forEach((shape, index) => {
      if (shape.tool === 'formula' && shape.source === 'formula-pen' && shape.latex) {
        const el = renderFormulaOverlayObject(shape, index);
        if (el) live.add(el.id);
      }
    });
    [...formulaOverlay.children].forEach(el => { if (!live.has(el.id)) el.remove(); });
  }

  function syncFormulaSelectionAction() {
    const menu = document.getElementById('floatingSelectionMenu');
    if (!menu) return;
    let btn = document.getElementById('selBtnFormulaSolve');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'selBtnFormulaSolve';
      btn.type = 'button';
      btn.textContent = '✨ Solve';
      btn.style.cssText = 'background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:800;cursor:pointer;font-size:13px;box-shadow:0 2px 4px rgba(0,0,0,.2);margin-right:8px;';
      menu.insertBefore(btn, menu.firstChild);
      btn.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        const formula = selectedShapes.find(s => s.tool === 'formula' && s.source === 'formula-pen');
        if (formula) solveFormulaObject(formula);
      });
    }
    btn.style.display = (currentTool === 'select' && selectedShapes.length === 1 && selectedShapes[0]?.tool === 'formula' && selectedShapes[0]?.source === 'formula-pen') ? 'inline-flex' : 'none';
  }

  // Formula-specific state exposed for the existing canvas lifecycle.
  let currentFormulaLatex = '';
  let currentFormulaObject = null;
  window.currentFormulaLatex = '';
  window.currentFormulaObject = null;

  // Wrap the existing redraw function once so formula overlays and Solve action
  // remain synchronized with the normal OpenX renderer/selection UI.
  if (typeof redrawBoard === 'function' && !window.__openxFormulaRedrawWrapped) {
    const originalRedrawBoard = redrawBoard;
    redrawBoard = function() {
      originalRedrawBoard();
      syncFormulaOverlays();
      syncFormulaSelectionAction();
    };
    window.__openxFormulaRedrawWrapped = true;
  }

  // When Formula Pen becomes active, prepare the math engine without changing the
  // main canvas or toolbar.
  document.querySelectorAll('[data-openx-tool="formula"], .horizontal-popover [data-tool="formula"], [data-tool="formula"]').forEach(btn => {
    btn.addEventListener('click', () => {
      ensureFormulaEngine();
    }, true);
  });

  // Initialize the engine lazily and re-sync after fonts/KaTeX load.
  setTimeout(() => { if (currentTool === 'formula') ensureFormulaEngine(); syncFormulaOverlays(); syncFormulaSelectionAction(); }, 500);
  window.addEventListener('resize', () => { syncFormulaOverlays(); });

  // Keep Formula Pen independent from Text Pen OCR.
  // Formula strokes are never added to pendingOCRStrokes.
})();
