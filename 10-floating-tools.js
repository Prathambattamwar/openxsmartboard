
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
