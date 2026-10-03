// ===== OPENX CODING COMPILER — LIVE MODULE HANDLER =====
(() => {
  'use strict';
  const COMPILER_FILE = 'OpenX_Compiler (1).html';
  const $ = id => document.getElementById(id);

  function hideMoreMenu() {
    const menu = $('moreDropdownMenu');
    if (menu) menu.classList.add('hidden');
  }

  function closeCodingCompiler(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const overlay = $('openxCodingCompilerOverlay');
    const frame = $('openxCodingCompilerFrame');
    if (!overlay) return;
    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');
    if (frame) frame.src = 'about:blank';
  }

  function openCodingCompiler(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const overlay = $('openxCodingCompilerOverlay');
    const frame = $('openxCodingCompilerFrame');
    if (!overlay || !frame) {
      console.error('[OpenX] Coding Compiler overlay is missing from the live DOM.');
      return;
    }
    hideMoreMenu();
    frame.src = new URL(COMPILER_FILE, document.baseURI).href;
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
  }

  // Delegation is intentional: this remains reliable regardless of script/body order.
  document.addEventListener('click', e => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;
    const compilerButton = target.closest('#moreCodingCompiler');
    if (compilerButton) {
      openCodingCompiler(e);
      return;
    }
    const closeButton = target.closest('#closeCodingCompiler');
    if (closeButton) {
      closeCodingCompiler(e);
      return;
    }
    if (target.id === 'openxCodingCompilerOverlay') {
      closeCodingCompiler(e);
    }
  }, true);

  document.addEventListener('keydown', e => {
    const overlay = $('openxCodingCompilerOverlay');
    if (e.key === 'Escape' && overlay && !overlay.classList.contains('hidden')) {
      closeCodingCompiler(e);
    }
  }, true);

  window.openOpenXCodingCompiler = openCodingCompiler;
  window.closeOpenXCodingCompiler = closeCodingCompiler;
})();


// ===== OPENX 3D WORLD — LIVE VIEWER + EXIT FIX =====
// The 3D World viewer markup may live inside an inert <template> in index.html.
// Elements inside <template> are not rendered, so always create/use a LIVE
// overlay attached directly to <body> before opening the iframe.
(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const isLive = el => !!el && document.body && document.body.contains(el);

  function createLive3DWorldViewer() {
    let overlay = byId('openx3DWorldOverlay');
    let frame = byId('openx3DWorldFrame');

    // A matching node can exist inside <template>; it is not a live DOM node.
    if (!isLive(overlay) || !isLive(frame)) {
      overlay = document.createElement('div');
      overlay.id = 'openx3DWorldOverlay';
      overlay.className = 'openx-3d-world-overlay hidden';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = `
        <div class="openx-3d-world-frame">
          <button id="close3DWorld" class="openx-3d-world-close" type="button" aria-label="Close 3D World">×</button>
          <iframe id="openx3DWorldFrame" title="OpenX 3D World" allow="fullscreen; autoplay" allowfullscreen></iframe>
        </div>`;

      // Inline fallback styling guarantees the viewer is visible even when the
      // host page CSS is loaded later or is overridden by another module.
      Object.assign(overlay.style, {
        position: 'fixed',
        inset: '0',
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'stretch',
        width: '100vw',
        height: '100vh',
        zIndex: '2147482999',
        background: '#050816'
      });

      document.body.appendChild(overlay);
      frame = overlay.querySelector('#openx3DWorldFrame');

      overlay.addEventListener('click', e => {
        if (e.target === overlay) close3DWorldHost(e);
      }, true);
    }

    const shell = overlay.querySelector('.openx-3d-world-frame');
    const closeButton = overlay.querySelector('#close3DWorld');

    if (shell) {
      Object.assign(shell.style, {
        position: 'relative',
        flex: '1 1 auto',
        width: '100%',
        height: '100%',
        minWidth: '0',
        minHeight: '0',
        overflow: 'hidden',
        isolation: 'isolate'
      });
    }

    if (frame) {
      Object.assign(frame.style, {
        display: 'block',
        width: '100%',
        height: '100%',
        border: '0',
        position: 'relative',
        zIndex: '1'
      });
    }

    if (closeButton && shell) {
      Object.assign(closeButton.style, {
        position: 'absolute',
        top: '12px',
        right: '12px',
        width: '48px',
        height: '48px',
        minWidth: '48px',
        minHeight: '48px',
        margin: '0',
        padding: '0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        zIndex: '2147483647',
        pointerEvents: 'auto',
        cursor: 'pointer',
        border: '0',
        borderRadius: '12px',
        background: '#b53b3b',
        color: '#fff',
        fontSize: '30px',
        lineHeight: '1',
        fontWeight: '700',
        opacity: '1',
        visibility: 'visible',
        appearance: 'none',
        WebkitAppearance: 'none'
      });

      // Put the close button last so it is definitely painted above iframe.
      shell.appendChild(closeButton);

      if (!closeButton.__openx3DExitBound) {
        closeButton.__openx3DExitBound = true;
        const close = event => close3DWorldHost(event);
        closeButton.addEventListener('pointerdown', close, true);
        closeButton.addEventListener('pointerup', close, true);
        closeButton.addEventListener('click', close, true);
        closeButton.addEventListener('touchend', close, { capture: true, passive: false });
      }
    }

    return { overlay, frame, shell, closeButton };
  }

  function close3DWorldHost(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    }

    const overlay = byId('openx3DWorldOverlay');
    const frame = byId('openx3DWorldFrame');
    if (!isLive(overlay)) return;

    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');
    if (frame) frame.src = 'about:blank';
  }

  function open3DWorld(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const menu = byId('moreDropdownMenu');
    menu?.classList.add('hidden');

    const { overlay, frame } = createLive3DWorldViewer();
    if (!overlay || !frame) {
      console.error('[OpenX] Could not create the live 3D World viewer.');
      return;
    }

    const worldUrl = new URL('./3D World.html', document.baseURI).href;
    if (frame.src !== worldUrl) frame.src = worldUrl;

    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
  }

  // Capture-phase delegation ensures this works even when #more3DWorld was
  // created later or has another click listener attached to the same button.
  document.addEventListener('click', e => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    if (target.closest('#close3DWorld')) {
      close3DWorldHost(e);
      return;
    }

    if (target.closest('#more3DWorld')) {
      // Do NOT depend on the static/inert #openx3DWorldOverlay in index.html.
      // Build the live viewer here, then open it.
      open3DWorld(e);
      return;
    }

    if (target.id === 'openx3DWorldOverlay') {
      close3DWorldHost(e);
    }
  }, true);

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const overlay = byId('openx3DWorldOverlay');
    if (isLive(overlay) && !overlay.classList.contains('hidden')) close3DWorldHost(e);
  }, true);

  function init3DWorldViewer() {
    // Create the live host only once the document body exists. The actual
    // iframe is loaded only when the user clicks More > 3D World.
    if (!document.body) return;
    if (isLive(byId('openx3DWorldOverlay'))) return;
    // No need to create the full viewer until the first open.
    window.__openxOpen3DWorld = open3DWorld;
    window.__openxEnsure3DExitHotspot = () => {
      const viewer = createLive3DWorldViewer();
      return viewer?.shell || null;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init3DWorldViewer, { once: true });
  } else {
    init3DWorldViewer();
  }
})();


// ===== OPENX STANDALONE LEARNING MODULES — LIVE VIEWER FIX =====
// The module buttons can be parsed after this script and some versions of the
// host HTML place viewer markup inside an inert <template>. Use delegated
// capture-phase events and always create the viewer in the live <body>.
(() => {
  'use strict';

  const MODULES = {
    moreESP32Lab: {
      key: 'esp32',
      title: 'OpenX ESP32 Lab',
      file: './OpenX_ESP32_Lab.html'
    },
    moreDailyAffairs: {
      key: 'dailyAffairs',
      title: 'OpenX Daily Affairs',
      file: './OpenX_Daily_Affairs.html'
    },
    moreMolLab: {
      key: 'mollab',
      title: 'OpenX Mol Lab',
      file: './OpenX_MolLab.html'
    }
  };

  const byId = id => document.getElementById(id);
  const isLive = el => !!el && !!document.body && document.body.contains(el);

  function ensureModuleViewer(def) {
    const overlayId = `openxModuleOverlay_${def.key}`;
    const frameId = `openxModuleFrame_${def.key}`;

    let overlay = byId(overlayId);
    let frame = byId(frameId);

    if (!isLive(overlay) || !isLive(frame)) {
      overlay = document.createElement('div');
      overlay.id = overlayId;
      overlay.className = 'openx-module-overlay hidden';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.cssText = [
        'position:fixed',
        'inset:0',
        'display:flex',
        'align-items:stretch',
        'justify-content:stretch',
        'width:100vw',
        'height:100vh',
        'z-index:2147482998',
        'background:rgba(5,8,22,.96)',
        'backdrop-filter:blur(4px)'
      ].join(';');

      overlay.innerHTML = `
        <div class="openx-module-frame" style="position:relative;width:100%;height:100%;overflow:hidden;background:#050816;">
          <button class="openx-module-close" type="button" aria-label="Close ${def.title}" title="Close">×</button>
          <iframe id="${frameId}" title="${def.title}" allow="fullscreen; autoplay; clipboard-read; clipboard-write" allowfullscreen style="display:block;width:100%;height:100%;border:0;background:#fff;"></iframe>
        </div>`;

      document.body.appendChild(overlay);
      frame = overlay.querySelector(`#${frameId}`);

      const close = event => {
        if (event) {
          event.preventDefault();
          event.stopPropagation();
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
        }
        overlay.classList.add('hidden');
        overlay.setAttribute('aria-hidden', 'true');
        if (frame) frame.src = 'about:blank';
      };

      overlay.__openxClose = close;
      overlay.addEventListener('click', e => {
        if (e.target === overlay) close(e);
      }, true);

      const closeButton = overlay.querySelector('.openx-module-close');
      if (closeButton) {
        Object.assign(closeButton.style, {
          position: 'absolute',
          top: '14px',
          right: '14px',
          zIndex: '2147483647',
          width: '48px',
          height: '48px',
          padding: '0',
          margin: '0',
          border: '0',
          borderRadius: '12px',
          background: '#b53b3b',
          color: '#fff',
          fontSize: '30px',
          lineHeight: '1',
          fontWeight: '700',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box'
        });
        closeButton.addEventListener('pointerdown', close, true);
        closeButton.addEventListener('pointerup', close, true);
        closeButton.addEventListener('click', close, true);
        closeButton.addEventListener('touchend', close, { capture: true, passive: false });
      }
    }

    return { overlay, frame };
  }

  function openModule(def, event) {
    if (!document.body) return;
    event?.preventDefault();
    event?.stopPropagation();
    if (typeof event?.stopImmediatePropagation === 'function') event.stopImmediatePropagation();

    byId('moreDropdownMenu')?.classList.add('hidden');

    const { overlay, frame } = ensureModuleViewer(def);
    if (!overlay || !frame) {
      console.error(`[OpenX] Unable to create viewer for ${def.title}.`);
      return;
    }

    const moduleUrl = new URL(def.file, document.baseURI).href;
    if (frame.src !== moduleUrl) frame.src = moduleUrl;

    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
  }

  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const button = target.closest('#moreESP32Lab, #moreDailyAffairs, #moreMolLab');
    if (!button) return;

    const def = MODULES[button.id];
    if (def) openModule(def, event);
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    for (const def of Object.values(MODULES)) {
      const overlay = byId(`openxModuleOverlay_${def.key}`);
      if (isLive(overlay) && !overlay.classList.contains('hidden')) {
        overlay.__openxClose?.(event);
      }
    }
  }, true);
})();


// Parent-side fallback for any 3D World module that sends a close message.
window.addEventListener('message', event => {
  if (event?.data?.type !== 'OPENX_CLOSE_3D_WORLD') return;

  const overlay = document.getElementById('openx3DWorldOverlay');
  const frame = document.getElementById('openx3DWorldFrame');

  overlay?.classList.add('hidden');
  overlay?.setAttribute('aria-hidden', 'true');
  if (frame) frame.src = 'about:blank';
}, true);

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
  byId('more3DWorld')?.addEventListener('click', e => {
    e.stopPropagation();
    hideMore();
    const overlay = byId('openx3DWorldOverlay');
    const frame = byId('openx3DWorldFrame');
    if (!overlay || !frame) return;
    if (frame.getAttribute('src') !== './3D World.html') frame.setAttribute('src', './3D World.html');
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
    window.__openxEnsure3DExitHotspot?.();
  });
  // Circuit Lab is a standalone HTML module. The viewer is created in the live DOM
  // because this project contains a large <template> section; elements placed inside
  // that template are inert and cannot be found with document.getElementById().
  function ensureCircuitLabViewer() {
    let overlay = byId('openxCircuitLabOverlay');
    let frame = byId('openxCircuitLabFrame');

    // If the static viewer happens to be inside an inert template, create a real
    // viewer directly under <body>. This keeps Circuit Lab completely standalone.
    if (!overlay || !frame || !document.body.contains(overlay)) {
      overlay = document.createElement('div');
      overlay.id = 'openxCircuitLabOverlay';
      overlay.className = 'openx-circuit-lab-overlay hidden';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = `
        <div class="openx-circuit-lab-frame">
          <button id="closeCircuitLab" class="openx-circuit-lab-close" type="button" aria-label="Close Circuit Lab">×</button>
          <iframe id="openxCircuitLabFrame" title="OpenX Circuit Lab" allow="fullscreen" allowfullscreen></iframe>
        </div>`;
      document.body.appendChild(overlay);
      frame = overlay.querySelector('#openxCircuitLabFrame');

      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeCircuitLab();
      });
      overlay.querySelector('#closeCircuitLab')?.addEventListener('click', closeCircuitLab);
    }
    return { overlay, frame };
  }

  function closeCircuitLab() {
    const overlay = byId('openxCircuitLabOverlay');
    const frame = byId('openxCircuitLabFrame');
    if (!overlay) return;
    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');
    if (frame) frame.src = 'about:blank';
  }

  byId('moreCircuitLab')?.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    hideMore();

    const { overlay, frame } = ensureCircuitLabViewer();
    // Resolve relative to the current OpenX page so this also works on Firebase Hosting.
    const circuitLabUrl = new URL('./circuit-lab.html', document.baseURI).href;
    if (frame.src !== circuitLabUrl) frame.src = circuitLabUrl;
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
  });

  // Close an already-existing static viewer too, if one is ever moved outside the template.
  byId('closeCircuitLab')?.addEventListener('click', closeCircuitLab);
  byId('openxCircuitLabOverlay')?.addEventListener('click', e => {
    if (e.target?.id === 'openxCircuitLabOverlay') closeCircuitLab();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && byId('openxCircuitLabOverlay') && !byId('openxCircuitLabOverlay').classList.contains('hidden')) {
      closeCircuitLab();
    }
  });
  byId('close3DWorld')?.addEventListener('click', () => {
    const overlay = byId('openx3DWorldOverlay');
    const frame = byId('openx3DWorldFrame');
    overlay?.classList.add('hidden');
    overlay?.setAttribute('aria-hidden', 'true');
    if (frame) frame.setAttribute('src', 'about:blank');
  });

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


// ===== OPENX FINAL EXACT UI INTEGRATION OVERRIDE =====
(() => {
  const EXACT = {
  "calculator": "PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4KPGhlYWQ+CiAgICA8bWV0YSBjaGFyc2V0PSJVVEYtOCI+CiAgICA8bWV0YSBuYW1lPSJ2aWV3cG9ydCIgY29udGVudD0id2lkdGg9ZGV2aWNlLXdpZHRoLCBpbml0aWFsLXNjYWxlPTEuMCI+CiAgICA8dGl0bGU+M0QgTWV0YWxsaWMgU3RhbmRhcmQgQ2FsY3VsYXRvcjwvdGl0bGU+CiAgICA8c3R5bGU+CiAgICAgICAgQGltcG9ydCB1cmwoJ2h0dHBzOi8vZm9udHMuZ29vZ2xlYXBpcy5jb20vY3NzMj9mYW1pbHk9SW50ZXI6d2dodEA0MDA7NjAwOzcwMCZkaXNwbGF5PXN3YXAnKTsKCiAgICAgICAgKiB7CiAgICAgICAgICAgIGJveC1zaXppbmc6IGJvcmRlci1ib3g7CiAgICAgICAgICAgIG1hcmdpbjogMDsKICAgICAgICAgICAgcGFkZGluZzogMDsKICAgICAgICAgICAgZm9udC1mYW1pbHk6ICdJbnRlcicsIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWY7CiAgICAgICAgfQoKICAgICAgICBib2R5IHsKICAgICAgICAgICAgZGlzcGxheTogZmxleDsKICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7CiAgICAgICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7CiAgICAgICAgICAgIG1pbi1oZWlnaHQ6IDEwMHZoOwogICAgICAgICAgICBiYWNrZ3JvdW5kOiAjMTIxNTE5OwogICAgICAgICAgICBjb2xvcjogI2ZmZjsKICAgICAgICB9CgogICAgICAgIC8qIFRpdGFuaXVtIEdyZXkgTWV0YWxsaWMgQm9keSAqLwogICAgICAgIC5jYWxjdWxhdG9yIHsKICAgICAgICAgICAgd2lkdGg6IDM0MHB4OwogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTY1ZGVnLCAjM2Q0MzRkIDAlLCAjMmEyZTM2IDUwJSwgIzFlMjEyNiAxMDAlKTsKICAgICAgICAgICAgcGFkZGluZzogMjRweDsKICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMjhweDsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDMwcHggNjBweCByZ2JhKDAsIDAsIDAsIDAuNyksCiAgICAgICAgICAgICAgICBpbnNldCAwIDFweCAycHggcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjI1KSwKICAgICAgICAgICAgICAgIGluc2V0IDAgLTJweCA0cHggcmdiYSgwLCAwLCAwLCAwLjgpOwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjNGE1MTVkOwogICAgICAgICAgICBwb3NpdGlvbjogcmVsYXRpdmU7CiAgICAgICAgfQoKICAgICAgICAuaGVhZGVyIHsKICAgICAgICAgICAgZGlzcGxheTogZmxleDsKICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuOwogICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyOwogICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAyMHB4OwogICAgICAgICAgICBwYWRkaW5nOiAwIDRweDsKICAgICAgICB9CgogICAgICAgIC5oZWFkZXIgaDIgewogICAgICAgICAgICBmb250LXNpemU6IDAuOTVyZW07CiAgICAgICAgICAgIGNvbG9yOiAjOTRhM2I4OwogICAgICAgICAgICBmb250LXdlaWdodDogNjAwOwogICAgICAgICAgICBsZXR0ZXItc3BhY2luZzogMC44cHg7CiAgICAgICAgIHRleHQtdHJhbnNmb3JtOiB1cHBlcmNhc2U7CiAgICAgICAgfQoKICAgICAgICAuY2xvc2UtYnRuIHsKICAgICAgICAgICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7CiAgICAgICAgICAgIGJvcmRlcjogbm9uZTsKICAgICAgICAgICAgZm9udC1zaXplOiAxLjRyZW07CiAgICAgICAgICAgIGNvbG9yOiAjNjQ3NDhiOwogICAgICAgICAgICBjdXJzb3I6IHBvaW50ZXI7CiAgICAgICAgIHRyYW5zaXRpb246IGNvbG9yIDAuMnMgZWFzZTsKICAgICAgICB9CgogICAgICAgIC5jbG9zZS1idG46aG92ZXIgewogICAgICAgICAgICBjb2xvcjogI2VmNDQ0NDsKICAgICAgICB9CgogICAgICAgIC8qIEN5YmVycHVuayBJbnNldCBEaXNwbGF5ICovCiAgICAgICAgLmRpc3BsYXkgewogICAgICAgICAgICB3aWR0aDogMTAwJTsKICAgICAgICAgICAgaGVpZ2h0OiA4NXB4OwogICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAyMnB4OwogICAgICAgICAgICBiYWNrZ3JvdW5kOiAjMGQxMTE3OwogICAgICAgICAgICBib3JkZXItcmFkaXVzOiAxNnB4OwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjMjEyNjJkOwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIGluc2V0IDAgNnB4IDEycHggcmdiYSgwLCAwLCAwLCAwLjgpLAogICAgICAgICAgICAgICAgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wOCk7CiAgICAgICAgICAgIGRpc3BsYXk6IGZsZXg7CiAgICAgICAgICAgIGFsaWduLWl0ZW1zOiBmbGV4LWVuZDsKICAgICAgICAgICAgcG9zaXRpb246IHJlbGF0aXZlOwogICAgICAgICAgICBvdmVyZmxvdzogaGlkZGVuOwogICAgICAgIH0KCiAgICAgICAgLmRpc3BsYXkgaW5wdXQgewogICAgICAgICAgICB3aWR0aDogMTAwJTsKICAgICAgICAgICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7CiAgICAgICAgICAgIGJvcmRlcjogbm9uZTsKICAgICAgICAgICAgb3V0bGluZTogbm9uZTsKICAgICAgICAgICAgdGV4dC1hbGlnbjogcmlnaHQ7CiAgICAgICAgICAgIHBhZGRpbmc6IDE2cHggMjBweDsKICAgICAgICAgICAgZm9udC1zaXplOiAyLjVyZW07CiAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7CiAgICAgICAgICAgIGNvbG9yOiAjMzhiZGY4OwogICAgICAgICAgICB0ZXh0LXNoYWRvdzogMCAwIDEycHggcmdiYSg1NiwgMTg5LCAyNDgsIDAuNCk7CiAgICAgICAgIGxldHRlci1zcGFjaW5nOiAxcHg7CiAgICAgICAgfQoKICAgICAgICAvKiA0LUNvbHVtbiBLZXlwYWQgTGF5b3V0ICovCiAgICAgICAgLmtleXBhZCB7CiAgICAgICAgICAgIGRpc3BsYXk6IGdyaWQ7CiAgICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KDQsIDFmcik7CiAgICAgICAgIGdhcDogMTJweDsKICAgICAgICB9CgogICAgICAgIGJ1dHRvbiB7CiAgICAgICAgICAgIGhlaWdodDogNThweDsKICAgICAgICAgICAgYm9yZGVyOiBub25lOwogICAgICAgICAgICBib3JkZXItcmFkaXVzOiAxNHB4OwogICAgICAgICAgICBmb250LXNpemU6IDEuMTVyZW07CiAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7CiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjsKICAgICAgICAgICAgcG9zaXRpb246IHJlbGF0aXZlOwogICAgICAgICAgICB0cmFuc2l0aW9uOiBhbGwgMC4xcyBlYXNlOwogICAgICAgICAgICB1c2VyLXNlbGVjdDogbm9uZTsKICAgICAgICB9CgogICAgICAgIC8qIFN0YW5kYXJkIE51bWJlciBLZXlzIChEYXJrIE1ldGFsbGljKSAqLwogICAgICAgIC5idG4tbnVtIHsKICAgICAgICAgICAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDE0NWRlZywgIzMzMzg0MiwgIzIzMjcyZSk7CiAgICAgICAgICAgIGNvbG9yOiAjZjFmNWY5OwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIDAgNHB4IDAgIzE2MTgxZCwKICAgICAgICAgICAgICAgIDAgNXB4IDEwcHggcmdiYSgwLCAwLCAwLCAwLjQpLAogICAgICAgICAgICAgICAgaW5zZXQgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4xNSk7CiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICMzYjQyNGU7CiAgICAgICAgfQoKICAgICAgICAuYnRuLW51bTphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMTYxODFkLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC42KTsKICAgICAgICB9CgogICAgICAgIC8qIEZ1bmN0aW9uL1V0aWxpdHkgS2V5cyAoKy8tLCAlKSAqLwogICAgICAgIC5idG4tdXRpbCB7CiAgICAgICAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxNDVkZWcsICMxZTI5M2IsICMwZjE3MmEpOwogICAgICAgICAgICBjb2xvcjogIzM4YmRmODsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDRweCAwICMwODBkMWEsCiAgICAgICAgICAgICAgICAwIDVweCAxMHB4IHJnYmEoMCwgMCwgMCwgMC40KSwKICAgICAgICAgICAgICAgIGluc2V0IDAgMXB4IDFweCByZ2JhKDU2LCAxODksIDI0OCwgMC4yKTsKICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgIzFlM2E1ZjsKICAgICAgICB9CgogICAgICAgIC5idG4tdXRpbDphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMDgwZDFhLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC44KTsKICAgICAgICB9CgogICAgICAgIC8qIE9wZXJhdG9yIEtleXMgKE1ldGFsbGljIEFtYmVyKSAqLwogICAgICAgIC5idG4tb3AgewogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTQ1ZGVnLCAjZjk3MzE2LCAjZWE1ODBjKTsKICAgICAgICAgICAgY29sb3I6ICNmZmZmZmY7CiAgICAgICAgICAgIGJveC1zaGFkb3c6IAogICAgICAgICAgICAgICAgMCA0cHggMCAjOWEzNDEyLAogICAgICAgICAgICAgICAgMCA1cHggMTJweCByZ2JhKDI0OSwgMTE1LCAyMiwgMC4zKSwKICAgICAgICAgICAgICAgIGluc2V0IDAgMXB4IDFweCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNCk7CiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICNmYjkyM2M7CiAgICAgICAgICAgIGZvbnQtc2l6ZTogMS4zcmVtOwogICAgICAg fQoKICAgICAgICAuYnRuLW9wOmFjdGl2ZSB7CiAgICAgICAgICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWSg0cHgpOwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIDAgMCAwICM5YTM0MTIsCiAgICAgICAgICAgICAgICBpbnNldCAwIDJweCA0cHggcmdiYSgwLCAwLCAwLCAwLjQpOwogICAgICAgIH0KCiAgICAgICAgLyogRXF1YWxzIEtleSAoRWxlY3RyaWMgQmx1ZSApICovCiAgICAgICAgLmJ0bi1lcXVhbHMgewogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTQ1ZGVnLCAjMDI4NGM3LCAjMDM2OWExKTsKICAgICAgICAgICAgY29sb3I6ICNmZmZmZmY7CiAgICAgICAgICAgIGJveC1zaGFkb3c6IAogICAgICAgICAgICAgICAgMCA0cHggMCAjMDc1OTg1LAogICAgICAgICAgICAgICAgMCA1cHggMTJweCByZ2JhKDIsIDEzMiwgMTk5LCAwLjMpLAogICAgICAgICAgICAgICAgaW5zZXQgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC40KTsKICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgIzM4YmRmODsKICAgICAgICAgICAgZm9udC1zaXplOiAxLjNyZW07CiAgICAgICAgfQoKICAgICAgICAuYnRuLWVxdWFsczphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMDc1OTg1LAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC40KTsKICAgICAgICB9CgogICAgICAgIC8qIENsZWFyIEtleSAoQ3JpbXNvbiBBY2NlbnQpICovCiAgICAgICAgLmJ0bi1jbGVhciB7CiAgICAgICAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxNDVkZWcsICNlZjQ0NDQsICNkYzI2MjYpOwogICAgICAgICAgICBjb2xvcjogI2ZmZmZmZjsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDRweCAwICM5OTFiMWIsCiAgICAgICAgICAgICAgICAwIDVweCAxMnB4IHJnYmEoMjM5LCA2OCwgNjgsIDAuMyksCiAgICAgICAgICAgICAgICBpbnNldCAwIDFweCAxcHggcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjQpOwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjZjg3MTcxOwogICAgICAgIH0KCiAgICAgICAgLmJ0bi1jbGVhcjphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjOTkxYjFiLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC40KTsKICAgICAgICB9CgogICAgICAgIC8qIERvdWJsZS13aWR0aCBaZXJvIEtleSAqLwogICAgICAgIC5zcGFuLTIgewogICAgICAgICAgICBncmlkLWNvbHVtbjogc3BhbiAyOwogICAgICAgIH0KICAgIDwvc3R5bGU+CjwvaGVhZD4KPGJvZHk+CgogICAgPGRpdiBjbGFzcz0iY2FsY3VsYXRvciI+CiAgICAgICAgPGRpdiBjbGFzcz0iaGVhZGVyIj4KICAgICAgICAgICAgJCgyPlNjaWVudGlmaWMgQ2FsY3VsYXRvcjwvaDI+CiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9ImNsb3NlLWJ0biI+JnRpbWVzOzwvYnV0dG9uPgogICAgICAgIDwvZGl2PgogICAgICAgIAogICAgICAgIDxkaXYgY2xhc3M9ImRpc3BsYXkiPgogICAgICAgICAgICA8aW5wdXQgdHlwZT0idGV4dCIgcmVhZG9ubHkgdmFsdWU9IjAiPgogICAgICAgIDwvZGl2PgoKICAgICAgICA8ZGl2IGNsYXNzPSJrZXlwYWQiPgogICAgICAgICAgICA<button class=\"btn-clear\">C</button><button class=\"btn-util\" data-action=\"backspace\" title=\"Backspace\">⌫</button><button class=\"btn-util\">%</button><button class=\"btn-op\">&divide;</button><button class=\"btn-num\">7</button><button class=\"btn-num\">8</button><button class=\"btn-num\">9</button><button class=\"btn-op\">&times;</button><button class=\"btn-num\">4</button><button class=\"btn-num\">5</button><button class=\"btn-num\">6</button><button class=\"btn-op\">&minus;</button><button class=\"btn-num\">1</button><button class=\"btn-num\">2</button><button class=\"btn-num\">3</button><button class=\"btn-op\">+</button><button class=\"btn-num span-2\">0</button><button class=\"btn-num\">.</button><button class=\"btn-equals\">=</button></div></div><script>document.addEventListener('DOMContentLoaded',()=>{const display=document.querySelector('.display input')||document.querySelector('input');document.querySelectorAll('[data-action=\"backspace\"]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(!display)return;const v=display.value==='0'?'':String(display.value||'');display.value=v.slice(0,-1)||'0';},true));});</script></body></html>",
  "scientific": "PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4K...="
  };
})();

