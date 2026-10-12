/*
 * OpenX Smartboard — Whole UI Theme + Icon Color
 * Separate, auth-free module. Canvas/page background remains controlled by the
 * existing Layout/Background section; this module themes the application chrome.
 */
(() => {
  'use strict';

  if (window.__openxUIThemeModuleLoaded) return;
  window.__openxUIThemeModuleLoaded = true;

  const STORAGE_KEY = 'openx_ui_theme_v1';
  const PRESETS = {
    obsidian: {
      name: 'Obsidian', surface: 'rgba(17,22,31,.96)', raised: 'rgba(24,30,43,.97)',
      soft: 'rgba(255,255,255,.045)', border: 'rgba(167,181,207,.20)',
      text: '#f3f6fc', muted: '#a4b0c6', accent: '#6d5bff', icon: '#aab7d0',
      hover: 'rgba(109,91,255,.15)'
    },
    ocean: {
      name: 'Ocean', surface: 'rgba(12,32,47,.97)', raised: 'rgba(17,47,67,.97)',
      soft: 'rgba(91,205,235,.07)', border: 'rgba(100,192,219,.25)',
      text: '#eafaff', muted: '#9dc2d2', accent: '#22b8cf', icon: '#73d8e6',
      hover: 'rgba(34,184,207,.16)'
    },
    emerald: {
      name: 'Emerald', surface: 'rgba(15,37,29,.97)', raised: 'rgba(22,52,40,.97)',
      soft: 'rgba(95,230,166,.06)', border: 'rgba(104,204,157,.24)',
      text: '#edfff5', muted: '#a6c9b7', accent: '#27c78b', icon: '#78d9ad',
      hover: 'rgba(39,199,139,.16)'
    },
    rose: {
      name: 'Rose', surface: 'rgba(42,22,35,.97)', raised: 'rgba(59,29,47,.97)',
      soft: 'rgba(251,113,133,.07)', border: 'rgba(235,143,162,.25)',
      text: '#fff1f4', muted: '#d2a8b5', accent: '#fb7185', icon: '#f6a0b0',
      hover: 'rgba(251,113,133,.16)'
    },
    slate: {
      name: 'Slate', surface: 'rgba(31,38,51,.97)', raised: 'rgba(43,52,68,.97)',
      soft: 'rgba(226,232,240,.06)', border: 'rgba(169,184,207,.23)',
      text: '#f4f7fb', muted: '#b0bccd', accent: '#60a5fa', icon: '#a9c8fb',
      hover: 'rgba(96,165,250,.15)'
    },
    ivory: {
      name: 'Ivory', surface: 'rgba(255,255,255,.98)', raised: 'rgba(246,248,252,.99)',
      soft: 'rgba(19,31,49,.035)', border: 'rgba(83,101,126,.22)',
      text: '#172033', muted: '#5f6c80', accent: '#5d35ff', icon: '#4a5870',
      hover: 'rgba(93,53,255,.09)'
    }
  };

  const validHex = (value, fallback) => /^#[0-9a-f]{6}$/i.test(String(value || '')) ? value : fallback;
  const clampConfig = raw => {
    const preset = PRESETS[raw?.preset] ? raw.preset : 'obsidian';
    const defaults = PRESETS[preset];
    return {
      preset,
      accent: validHex(raw?.accent, defaults.accent),
      icon: validHex(raw?.icon, defaults.icon)
    };
  };

  function readConfig() {
    try { return clampConfig(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')); }
    catch (_) { return clampConfig(null); }
  }

  function rgb(hex) {
    const clean = validHex(hex, '#6d5bff').slice(1);
    return [0, 2, 4].map(i => parseInt(clean.slice(i, i + 2), 16));
  }

  function contrastFor(hex) {
    const [r, g, b] = rgb(hex);
    const lum = (r * 299 + g * 587 + b * 114) / 1000;
    return lum > 155 ? '#111827' : '#ffffff';
  }

  function applyConfig(raw, persist = true) {
    const config = clampConfig(raw);
    const palette = PRESETS[config.preset];
    const root = document.documentElement;
    const [ar, ag, ab] = rgb(config.accent);
    const [ir, ig, ib] = rgb(config.icon);

    const vars = {
      '--ox-ui-surface': palette.surface,
      '--ox-ui-raised': palette.raised,
      '--ox-ui-soft': palette.soft,
      '--ox-ui-border': palette.border,
      '--ox-ui-text': palette.text,
      '--ox-ui-muted': palette.muted,
      '--ox-ui-accent': config.accent,
      '--ox-ui-accent-contrast': contrastFor(config.accent),
      '--ox-ui-accent-soft': `rgba(${ar},${ag},${ab},.16)`,
      '--ox-ui-accent-border': `rgba(${ar},${ag},${ab},.52)`,
      '--ox-ui-icon': config.icon,
      '--ox-ui-icon-rgb': `${ir},${ig},${ib}`,
      '--ox-ui-hover': palette.hover,
      '--ox-ui-control': config.preset === 'ivory' ? '#f8fafc' : palette.raised
    };
    Object.entries(vars).forEach(([name, value]) => root.style.setProperty(name, value));
    root.dataset.openxUiPalette = config.preset;
    if (document.body) document.body.dataset.openxUiThemeReady = '1';

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); }
      catch (err) { console.warn('[OpenX UI Theme] Could not persist preference:', err); }
    }
    return config;
  }

  const THEME_CSS = `
    :root {
      --ox-ui-surface: rgba(17,22,31,.96);
      --ox-ui-raised: rgba(24,30,43,.97);
      --ox-ui-soft: rgba(255,255,255,.045);
      --ox-ui-border: rgba(167,181,207,.20);
      --ox-ui-text: #f3f6fc;
      --ox-ui-muted: #a4b0c6;
      --ox-ui-accent: #6d5bff;
      --ox-ui-accent-contrast: #fff;
      --ox-ui-accent-soft: rgba(109,91,255,.16);
      --ox-ui-accent-border: rgba(109,91,255,.52);
      --ox-ui-icon: #aab7d0;
      --ox-ui-hover: rgba(109,91,255,.15);
      --ox-ui-control: rgba(24,30,43,.97);
    }

    /* Major application surfaces */
    .toolbar-container, .popover, .horizontal-popover, .dropdown-menu,
    #mainMenuDropdown, .openx-more-menu, .openx-more-subpanel,
    .openx-menu-flyout, .openx-clean-flyout, .openx-clean-theme-card,
    .openx-theme-modal, .openx-stylus-panel, .openx-stylus-modal,
    .openx-floating-utility, .openx-floating-body, .openx-floating-controls,
    .openx-floating-header, .openx-ai-window, .openx-browser-panel,
    .openx-instant-panel, .openx-formula-solution-card, .openx-formula-solution-head,
    .openx-update-card, .sim-modal-content, .profile-modal-content, .page-card,
    .sketchfab-card, .openx-mindmap-toolbar, .openx-panel-head {
      background: var(--ox-ui-surface) !important;
      color: var(--ox-ui-text) !important;
      border-color: var(--ox-ui-border) !important;
    }

    /* Secondary UI cards, rows and controls */
    .openx-more-tile, .openx-ai-more-tile, .openx-instant-item,
    .openx-clean-grid button, .openx-clean-custom, .openx-clean-options button,
    .openx-theme-tab, .openx-template-card, .openx-bg-swatch,
    .menu-option-grid .menu-btn, .sim-subject-header, .sim-item,
    .sim-tab-btn, .openx-panel-row, .openx-panel-tool, .openx-select-container,
    .openx-browser-panel input, .openx-browser-panel select,
    .openx-browser-panel textarea, .openx-ai-window input,
    .openx-ai-window textarea, .openx-ai-window select,
    .openx-formula-solution-body, .openx-clean-theme-foot button {
      color: var(--ox-ui-text) !important;
      border-color: var(--ox-ui-border) !important;
    }
    .openx-more-tile, .openx-ai-more-tile, .openx-instant-item,
    .openx-clean-grid button, .openx-clean-options button,
    .openx-theme-tab, .openx-template-card, .menu-option-grid .menu-btn,
    .openx-panel-row, .openx-panel-tool {
      background: var(--ox-ui-raised) !important;
    }
    .openx-clean-custom, .openx-panel-head, .openx-floating-header,
    .openx-stylus-header, .openx-clean-theme-head, .openx-clean-theme-foot,
    .openx-theme-header, .openx-theme-footer {
      border-color: var(--ox-ui-border) !important;
    }

    /* Theme all toolbar button labels, active states and icon glyphs */
    .toolbar-container .tool, .toolbar-container .menu-btn,
    .toolbar-container .geometry-menu-btn, .connected-tools .tool,
    .popover .tool, .horizontal-popover .tool, .dropdown-menu .menu-btn,
    #mainMenuDropdown .menu-btn, .openx-more-tile, .openx-ai-more-tile,
    .openx-instant-item, .openx-panel-tool, .openx-toolbar-toggle,
    .openx-floating-controls button, .openx-clean-flyout button {
      color: var(--ox-ui-icon) !important;
    }
    .toolbar-container .tool:hover, .toolbar-container .tool.active,
    .toolbar-container .menu-btn:hover, .toolbar-container .menu-btn.active,
    .connected-tools .tool:hover, .connected-tools .tool.active,
    .popover .tool:hover, .popover .tool.active,
    .horizontal-popover .tool:hover, .horizontal-popover .tool.active,
    #mainMenuDropdown .menu-btn:hover, .openx-more-tile:hover,
    .openx-ai-more-tile:hover, .openx-instant-item:hover,
    .openx-panel-tool:hover, .openx-toolbar-toggle:hover {
      color: var(--ox-ui-accent) !important;
      background: var(--ox-ui-accent-soft) !important;
      border-color: var(--ox-ui-accent-border) !important;
    }
    .toolbar-container .tool.active {
      box-shadow: inset 0 -2px 0 var(--ox-ui-accent) !important;
    }

    /* SVG line icons inherit the configurable icon color. */
    .toolbar-container svg, .popover svg, .horizontal-popover svg,
    .dropdown-menu svg, #mainMenuDropdown svg, .openx-more-tile svg,
    .openx-ai-more-tile svg, .openx-instant-item svg,
    .openx-panel-tool svg, .openx-floating-controls svg,
    .openx-clean-flyout svg, .openx-clean-theme-card svg,
    .openx-stylus-panel svg, .openx-ai-window svg,
    .openx-browser-panel svg, .openx-formula-solution-card svg,
    .openx-toolbar-toggle svg {
      color: var(--ox-ui-icon) !important;
      stroke: var(--ox-ui-icon) !important;
    }
    .toolbar-container svg path, .toolbar-container svg line,
    .toolbar-container svg polyline, .toolbar-container svg polygon,
    .toolbar-container svg circle, .toolbar-container svg rect,
    .popover svg path, .popover svg line, .popover svg polyline,
    .popover svg polygon, .popover svg circle, .popover svg rect,
    .horizontal-popover svg path, .horizontal-popover svg line,
    .horizontal-popover svg polyline, .horizontal-popover svg polygon,
    .horizontal-popover svg circle, .horizontal-popover svg rect,
    .dropdown-menu svg path, .dropdown-menu svg line,
    .dropdown-menu svg polyline, .dropdown-menu svg polygon,
    .dropdown-menu svg circle, .dropdown-menu svg rect,
    #mainMenuDropdown svg path, #mainMenuDropdown svg line,
    #mainMenuDropdown svg polyline, #mainMenuDropdown svg polygon,
    #mainMenuDropdown svg circle, #mainMenuDropdown svg rect,
    .openx-more-tile svg *, .openx-ai-more-tile svg *,
    .openx-instant-item svg *, .openx-floating-controls svg *,
    .openx-clean-flyout svg *, .openx-clean-theme-card svg *,
    .openx-stylus-panel svg *, .openx-ai-window svg *,
    .openx-browser-panel svg *, .openx-toolbar-toggle svg * {
      stroke: var(--ox-ui-icon) !important;
    }
    .toolbar-container svg [fill="white"], .toolbar-container svg [fill="#fff"],
    .toolbar-container svg [fill="#ffffff"], .popover svg [fill="white"],
    .popover svg [fill="#fff"], .popover svg [fill="#ffffff"],
    .horizontal-popover svg [fill="white"], .horizontal-popover svg [fill="#fff"],
    .horizontal-popover svg [fill="#ffffff"], .dropdown-menu svg [fill="white"],
    .dropdown-menu svg [fill="#fff"], .dropdown-menu svg [fill="#ffffff"],
    #mainMenuDropdown svg [fill="white"], #mainMenuDropdown svg [fill="#fff"],
    #mainMenuDropdown svg [fill="#ffffff"] {
      fill: var(--ox-ui-icon) !important;
    }

    /* Also recolor inline-styled SVG icon strokes inside floating utility panels. */
    :is(.toolbar-container, .popover, .horizontal-popover, .dropdown-menu,
        #mainMenuDropdown, .openx-more-menu, .openx-more-subpanel,
        .openx-clean-flyout, .openx-clean-theme-card, .openx-stylus-panel,
        .openx-stylus-modal, .openx-floating-utility, .openx-floating-controls,
        .openx-ai-window, .openx-ai-launcher, .openx-browser-panel,
        .openx-instant-hub, .openx-instant-panel, .openx-instant-item,
        .openx-mindmap-toolbar, .openx-formula-solution-card,
        .openx-eraser-popover, .openx-panel-tool, .geometry-menu-btn) svg {
      color: var(--ox-ui-icon) !important;
      stroke: var(--ox-ui-icon) !important;
    }
    :is(.toolbar-container, .popover, .horizontal-popover, .dropdown-menu,
        #mainMenuDropdown, .openx-more-menu, .openx-more-subpanel,
        .openx-clean-flyout, .openx-clean-theme-card, .openx-stylus-panel,
        .openx-stylus-modal, .openx-floating-utility, .openx-floating-controls,
        .openx-ai-window, .openx-ai-launcher, .openx-browser-panel,
        .openx-instant-hub, .openx-instant-panel, .openx-instant-item,
        .openx-mindmap-toolbar, .openx-formula-solution-card,
        .openx-eraser-popover, .openx-panel-tool, .geometry-menu-btn) svg
        :is(path, line, polyline, polygon, circle, rect, ellipse) {
      stroke: var(--ox-ui-icon) !important;
    }
    :is(.toolbar-container, .popover, .horizontal-popover, .dropdown-menu,
        #mainMenuDropdown, .openx-more-menu, .openx-more-subpanel,
        .openx-clean-flyout, .openx-clean-theme-card, .openx-stylus-panel,
        .openx-stylus-modal, .openx-floating-utility, .openx-floating-controls,
        .openx-ai-window, .openx-ai-launcher, .openx-browser-panel,
        .openx-instant-hub, .openx-instant-panel, .openx-instant-item,
        .openx-mindmap-toolbar, .openx-formula-solution-card,
        .openx-eraser-popover, .openx-panel-tool, .geometry-menu-btn) svg
        :is([fill="white"], [fill="#fff"], [fill="#ffffff"], [fill="#FFFFFF"]) {
      fill: var(--ox-ui-icon) !important;
    }

    /* Floating Instant hub follows the selected accent without changing board ink. */
    #openxInstantCore {
      color: var(--ox-ui-accent-contrast) !important;
      background: linear-gradient(145deg, var(--ox-ui-accent), var(--ox-ui-accent-border)) !important;
      border-color: var(--ox-ui-accent-border) !important;
    }
    #openxInstantCore.open {
      background: linear-gradient(145deg, var(--ox-ui-accent), var(--ox-ui-surface)) !important;
    }
    #openxInstantRing .openx-instant-item {
      background: var(--ox-ui-surface) !important;
      color: var(--ox-ui-icon) !important;
      border: 1px solid var(--ox-ui-border) !important;
    }
    #openxInstantRing .openx-instant-item:hover,
    #openxInstantRing .openx-instant-item.active {
      background: var(--ox-ui-accent-soft) !important;
      color: var(--ox-ui-accent) !important;
      border-color: var(--ox-ui-accent-border) !important;
    }
    .openx-instant-ring, #openxInstantRing {
      border-color: var(--ox-ui-accent-border) !important;
    }

    /* Common text and field colors across panels */
    .menu-section-title, .openx-subpanel-title, .openx-more-section h3,
    .openx-clean-label, .openx-theme-label, .openx-floating-title,
    .openx-formula-kicker, .openx-update-copy, .sim-chapter-title,
    .openx-stylus-header, .openx-floating-header, .openx-panel-head,
    .page-display-number, #pageDisplay {
      color: var(--ox-ui-text) !important;
    }
    .openx-ai-window p, .openx-ai-window small, .openx-browser-panel small,
    .openx-ai-status, .openx-formula-step-note, .openx-clean-hint {
      color: var(--ox-ui-muted) !important;
    }
    .openx-clean-grid button.selected, .openx-theme-tab.active,
    .openx-template-card.selected, .openx-bg-swatch.selected,
    .openx-clean-theme-foot #openxCleanThemeApply,
    .openx-clean-theme-foot button:last-child {
      background: var(--ox-ui-accent) !important;
      color: var(--ox-ui-accent-contrast) !important;
      border-color: var(--ox-ui-accent) !important;
    }
    .openx-clean-grid button.selected { outline-color: var(--ox-ui-accent) !important; }
    .openx-clean-theme-foot #openxCleanThemeApply { box-shadow: 0 5px 16px var(--ox-ui-accent-soft) !important; }
    .openx-clean-theme-head, .openx-clean-theme-body, .openx-clean-theme-foot {
      color: var(--ox-ui-text) !important;
    }
    .openx-clean-theme-card input[type="color"], .openx-browser-panel input,
    .openx-browser-panel select, .openx-browser-panel textarea,
    .openx-ai-window input, .openx-ai-window textarea, .openx-ai-window select {
      background-color: var(--ox-ui-raised) !important;
      color: var(--ox-ui-text) !important;
      border-color: var(--ox-ui-border) !important;
      accent-color: var(--ox-ui-accent) !important;
    }
    .openx-clean-theme-card { max-height: 88vh !important; display: flex !important; flex-direction: column !important; }
    .openx-clean-theme-body { overflow-y: auto !important; min-height: 0 !important; }
    .openx-clean-theme-head, .openx-clean-theme-foot { flex: 0 0 auto !important; }
    .openx-clean-theme-card button:focus-visible,
    .toolbar-container button:focus-visible,
    .popover button:focus-visible, .dropdown-menu button:focus-visible {
      outline: 2px solid var(--ox-ui-accent) !important;
      outline-offset: 2px !important;
    }

    /* Theme editor controls */
    .openx-ui-theme-block { margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--ox-ui-border); }
    .openx-ui-palette-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
    .openx-ui-palette-option { min-width:0; display:flex; align-items:center; gap:7px; padding:9px 8px; border:1px solid var(--ox-ui-border); border-radius:10px; background:var(--ox-ui-raised); color:var(--ox-ui-text); font-size:12px; font-weight:750; cursor:pointer; text-align:left; }
    .openx-ui-palette-option.selected { border-color:var(--ox-ui-accent) !important; outline:2px solid var(--ox-ui-accent) !important; outline-offset:0; }
    .openx-ui-palette-dot { width:20px; height:20px; flex:0 0 20px; border-radius:50%; border:1px solid var(--ox-ui-border); background:var(--ui-swatch); box-shadow:inset 0 0 0 3px rgba(255,255,255,.08); }
    .openx-ui-color-row { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:9px; padding:9px 10px; border:1px solid var(--ox-ui-border); border-radius:10px; color:var(--ox-ui-text); font-size:13px; font-weight:750; background:var(--ox-ui-soft); }
    .openx-ui-color-row input[type="color"] { width:42px; height:30px; padding:2px; border:1px solid var(--ox-ui-border); border-radius:7px; background:transparent; cursor:pointer; }
    .openx-ui-theme-hint { color:var(--ox-ui-muted); font-size:11px; line-height:1.4; margin:8px 2px 0; }
    @media(max-width:520px) { .openx-ui-palette-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  `;

  function installCSS() {
    if (document.getElementById('openx-ui-theme-styles')) return;
    const style = document.createElement('style');
    style.id = 'openx-ui-theme-styles';
    style.textContent = THEME_CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function getPaletteMarkup() {
    return Object.entries(PRESETS).map(([key, p]) =>
      `<button type="button" class="openx-ui-palette-option" data-ui-preset="${key}" aria-pressed="false">` +
      `<span class="openx-ui-palette-dot" style="--ui-swatch:${p.surface};"></span><span>${p.name}</span></button>`
    ).join('');
  }

  function wireThemeModal() {
    const modal = document.getElementById('openxCleanThemeModal');
    if (!modal || modal.dataset.uiThemeWired === '1') return;
    const body = modal.querySelector('.openx-clean-theme-body');
    const applyButton = modal.querySelector('#openxCleanThemeApply');
    if (!body || !applyButton) return;

    if (!body.querySelector('#openxUIThemeControls')) {
      const block = document.createElement('section');
      block.className = 'openx-ui-theme-block';
      block.id = 'openxUIThemeControls';
      block.innerHTML = `
        <div class="openx-clean-label">Whole UI Theme</div>
        <div class="openx-ui-palette-grid" id="openxUIPaletteGrid">${getPaletteMarkup()}</div>
        <label class="openx-ui-color-row" for="openxUIAccentColor"><span>Accent / active color</span><input id="openxUIAccentColor" type="color" value="#6d5bff"></label>
        <label class="openx-ui-color-row" for="openxUIIconColor"><span>Icon color</span><input id="openxUIIconColor" type="color" value="#aab7d0"></label>
        <p class="openx-ui-theme-hint">Changes toolbar, menus, panels, buttons, text, borders and SVG icon colors. Board paper/background stays controlled by the Background options above.</p>
      `;
      body.appendChild(block);
    }

    const presetGrid = modal.querySelector('#openxUIPaletteGrid');
    const accentInput = modal.querySelector('#openxUIAccentColor');
    const iconInput = modal.querySelector('#openxUIIconColor');
    let pending = readConfig();

    function syncControls() {
      pending = readConfig();
      if (accentInput) accentInput.value = pending.accent;
      if (iconInput) iconInput.value = pending.icon;
      presetGrid?.querySelectorAll('[data-ui-preset]').forEach(button => {
        const selected = button.dataset.uiPreset === pending.preset;
        button.classList.toggle('selected', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    }

    presetGrid?.addEventListener('click', event => {
      const button = event.target.closest('[data-ui-preset]');
      if (!button || !PRESETS[button.dataset.uiPreset]) return;
      pending = { preset: button.dataset.uiPreset, accent: PRESETS[button.dataset.uiPreset].accent, icon: PRESETS[button.dataset.uiPreset].icon };
      if (accentInput) accentInput.value = pending.accent;
      if (iconInput) iconInput.value = pending.icon;
      presetGrid.querySelectorAll('[data-ui-preset]').forEach(option => {
        const selected = option === button;
        option.classList.toggle('selected', selected);
        option.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    });

    accentInput?.addEventListener('input', () => { pending.accent = accentInput.value; });
    iconInput?.addEventListener('input', () => { pending.icon = iconInput.value; });

    // Capture phase runs before the legacy Apply handler that closes the modal
    // and applies the board-paper background. We keep those existing actions intact.
    applyButton.addEventListener('click', () => {
      pending = {
        preset: pending.preset || 'obsidian',
        accent: accentInput?.value || pending.accent,
        icon: iconInput?.value || pending.icon
      };
      applyConfig(pending, true);
      syncControls();
    }, true);

    const observer = new MutationObserver(() => {
      if (!modal.classList.contains('hidden')) syncControls();
    });
    observer.observe(modal, { attributes: true, attributeFilter: ['class'] });
    modal.dataset.uiThemeWired = '1';
    syncControls();
  }

  function init() {
    installCSS();
    applyConfig(readConfig(), false);
    wireThemeModal();
    // Future versions may recreate the theme modal, so safely re-bind if needed.
    const bodyObserver = new MutationObserver(() => wireThemeModal());
    bodyObserver.observe(document.body || document.documentElement, { childList: true, subtree: false });
  }

  installCSS();
  applyConfig(readConfig(), false);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
