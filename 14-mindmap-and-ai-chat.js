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


