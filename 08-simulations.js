        { name: "Rate of Reaction", url: "https://www.youtube.com/embed/5M4WRT8j4QE" },
        { name: "Osmosis and Osmotic Pressure", url: "https://www.youtube.com/embed/_80RXj38_EQ" },
        { name: "Haloalkanes and Haloarenes", url: "https://www.youtube.com/embed/-uXGT0qUArg" },
        { name: "Acid, Base and Salts", url: "https://www.youtube.com/embed/7lOLYCMl5cQ" },
        { name: "Structure of Atom", url: "https://www.youtube.com/embed/UJ3BMz48lEE" }
      ]
    }
  }
};


// -----------------------------------------
// 3. e-Book Library Data
// -----------------------------------------
const eBooksData = {
  maharashtra: {
    title: "Maharashtra State Board",
    chapters: {
      "Classes 1 to 12": [
        { name: "Class 1 to 12 Books", url: "https://books.ebalbharati.in/ebook.aspx" }
      ]
    }
  },
  ncert: {
    title: "NCERT",
    chapters: {
      "All Classes": [
        { name: "NCERT Textbooks ↗", url: "https://www.ncert.nic.in/textbook.php", external: true }
      ]
    }
  }
};


// -----------------------------------------
// UI logic & App State variables
// -----------------------------------------
let currentMode = '3d'; // Default active tab is '3d'
let viewerAPI = null;   // Sketchfab Viewer API instance

// ============================================================================
// --- SIMULATIONS MODAL OPEN / CLOSE HANDLERS ---
// ============================================================================
const btnOpenSimulations = document.getElementById('btnOpenSimulations');
const simulationsModal = document.getElementById('simulationsModal');
const closeSimModalBtn = document.getElementById('closeSimModalBtn');

function openSimModal(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  // Close other open popovers and dropdowns
  if (typeof closePopovers === 'function') closePopovers();
  document.getElementById('moreDropdownMenu')?.classList.add('hidden');
  document.getElementById('mainMenuDropdown')?.classList.add('hidden');

  if (simulationsModal) {
    simulationsModal.classList.remove('hidden');
    // Ensure the active tab (3D Models by default) is loaded
    if (typeof switchMode === 'function') {
      switchMode(currentMode || '3d');
    }
  }
}

function closeSimModal(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  if (simulationsModal) {
    simulationsModal.classList.add('hidden');
  }
  // Pause 3D animation if it is running
  if (typeof pauseAnimation === 'function') {
    pauseAnimation();
  }
}

// Open modal on click / touch
btnOpenSimulations?.addEventListener('click', openSimModal);

// Close modal when clicking the '×' button
closeSimModalBtn?.addEventListener('click', closeSimModal);

// Close modal when tapping the dark backdrop outside the window
simulationsModal?.addEventListener('click', (e) => {
  if (e.target === simulationsModal) {
    closeSimModal(e);
  }
});

// Expose globally as a fallback
window.openSimModal = openSimModal;
window.closeSimModal = closeSimModal;

document.addEventListener("DOMContentLoaded", () => {
  // Initialize the first tab explicitly upon load
  switchMode('3d');

  // Search input hit enter event listener
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && currentMode === '3d') {
        performSketchfabSearch();
      }
    });
  }
});

// -----------------------------------------
// Core Functions
// -----------------------------------------

// Switch between content modes (3D Models, 2D PhET, Videos, e-Books)
window.switchMode = function(mode) {
  currentMode = mode;

  // Update UI Tab indicators safely
  const tabs = ['tab-3d', 'tab-phet', 'tab-videos', 'tab-ebooks'];
  tabs.forEach(tabId => {
    const el = document.getElementById(tabId);
    if(el) el.classList.toggle('active', tabId === `tab-${mode}`);
  });

  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const container = document.getElementById("simTree");

  if(searchInput) searchInput.value = "";

  if (mode === '3d') {
    if(searchInput) searchInput.placeholder = "Search 3D models (e.g. Heart)...";
    if(searchBtn) searchBtn.classList.remove('hidden');
    if(container) container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 24px; font-size: 0.9rem;">Type a query like <i>Human heart</i>, <i>Brain</i>, or <i>Skeleton</i> and press Search.</p>';
  } else {
    if(searchInput) searchInput.placeholder = "Search resources...";
    if(searchBtn) searchBtn.classList.add('hidden');
    renderTree();
  }
};

window.onSearchInput = function(event) {
  if (currentMode === '3d') {
    if (event.key === 'Enter') {
      performSketchfabSearch();
    }
  } else {
    filterSimulations();
  }
};

window.toggleSidebar = function() {
  const sidePanel = document.getElementById("sidePanel");
  if (sidePanel) {
    sidePanel.classList.toggle("closed");
  }
};

// Render static tree data for PhET, Videos, and eBooks
function renderTree() {
  const container = document.getElementById("simTree");
  if (!container) return;

  container.innerHTML = "";

  let activeData;
  if (currentMode === 'phet') activeData = phetData;
  else if (currentMode === 'videos') activeData = videoData;
  else if (currentMode === 'ebooks') activeData = eBooksData;
  else return;

  for (const [subjKey, subject] of Object.entries(activeData)) {
    const subjHeader = document.createElement("div");
    subjHeader.className = "subject-header";
    subjHeader.innerHTML = `<span>${subject.title}</span> <span class="material-symbols-outlined" style="font-size: 1.2rem;">⌄</span>`;

    const subjContent = document.createElement("div");
    subjContent.id = `subj-${subjKey}`;
    subjContent.classList.add("hidden");

    for (const [chapterName, sims] of Object.entries(subject.chapters)) {
      const chapTitle = document.createElement("div");
      chapTitle.className = "chapter-title";
      chapTitle.innerText = chapterName;
      subjContent.appendChild(chapTitle);

      if (sims.length === 0) {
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
