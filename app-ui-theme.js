/*
 * OpenX Smartboard — Full UI Palette + Toolbar + Icon Theme
 * Separate module. Does not modify board ink colors or canvas page background.
 */
(() => {
  'use strict';
  if (window.__openxUIThemeModuleLoadedV2) return;
  window.__openxUIThemeModuleLoadedV2 = true;

  const STORAGE_KEY = 'openx_ui_theme_v1';
  const UI_COLORS = {
    purple: { name: 'Purple', accent: '#5D35FF', gradient: 'linear-gradient(180deg,#7757ff 0%,#5d35ff 58%,#3217a8 100%)' },
    blue:   { name: 'Blue',   accent: '#2563EB', gradient: 'linear-gradient(180deg,#4386ff 0%,#2563eb 58%,#123a99 100%)' },
    cyan:   { name: 'Cyan',   accent: '#06B6D4', gradient: 'linear-gradient(180deg,#37d6e8 0%,#06b6d4 58%,#087b9b 100%)' },
    teal:   { name: 'Teal',   accent: '#0D9488', gradient: 'linear-gradient(180deg,#2dc9b7 0%,#0d9488 58%,#07574f 100%)' },
    green:  { name: 'Green',  accent: '#16A34A', gradient: 'linear-gradient(180deg,#3edb78 0%,#16a34a 58%,#08642c 100%)' },
    amber:  { name: 'Amber',  accent: '#D97706', gradient: 'linear-gradient(180deg,#ffbd35 0%,#d97706 58%,#8b4300 100%)' },
    orange: { name: 'Orange', accent: '#EA580C', gradient: 'linear-gradient(180deg,#ff8438 0%,#ea580c 58%,#a32e05 100%)' },
    pink:   { name: 'Pink',   accent: '#DB2777', gradient: 'linear-gradient(180deg,#ff5f9d 0%,#db2777 58%,#94134d 100%)' },
    red:    { name: 'Red',    accent: '#DC2626', gradient: 'linear-gradient(180deg,#ff5e5e 0%,#dc2626 58%,#941717 100%)' },
    slate:  { name: 'Slate',  accent: '#64748B', gradient: 'linear-gradient(180deg,#93a4ba 0%,#64748b 58%,#374151 100%)' }
  };

  const ICON_COLORS = [
    { name: 'White',    color: '#FFFFFF', gradient: 'linear-gradient(180deg,#ffffff,#dfe5ef)' },
    { name: 'Silver',   color: '#CBD5E1', gradient: 'linear-gradient(180deg,#e8edf4,#a8b3c3)' },
    { name: 'Black',    color: '#111827', gradient: 'linear-gradient(180deg,#263144,#080d18)' },
    { name: 'Sky',      color: '#38BDF8', gradient: 'linear-gradient(180deg,#70d9ff,#1599d5)' },
    { name: 'Cyan',     color: '#22D3EE', gradient: 'linear-gradient(180deg,#66edfa,#00a7c5)' },
    { name: 'Lavender', color: '#C4B5FD', gradient: 'linear-gradient(180deg,#e0d8ff,#9b7cf3)' },
    { name: 'Yellow',   color: '#FACC15', gradient: 'linear-gradient(180deg,#ffe76b,#d8a900)' },
    { name: 'Green',    color: '#4ADE80', gradient: 'linear-gradient(180deg,#8bf5b1,#21ad5d)' },
    { name: 'Pink',     color: '#F472B6', gradient: 'linear-gradient(180deg,#ffacd5,#e54891)' }
  ];

  const LEGACY_PRESET_MAP = {
    obsidian: 'purple', ocean: 'cyan', emerald: 'green', rose: 'pink', ivory: 'slate'
  };
  const isHex = value => /^#[0-9a-f]{6}$/i.test(String(value || ''));
  const safeHex = (value, fallback) => isHex(value) ? String(value).toUpperCase() : fallback;
  const rgb = hex => {
    const v = safeHex(hex, '#5D35FF').slice(1);
    return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
  };
  const rgba = (hex, alpha) => {
    const [r, g, b] = rgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  };
  const mixHex = (a, b, amountA) => {
    const A = rgb(a), B = rgb(b);
    const values = A.map((v, i) => Math.round(v * amountA + B[i] * (1 - amountA)));
    return '#' + values.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const contrast = hex => {
    const [r, g, b] = rgb(hex);
    return (r * 299 + g * 587 + b * 114) / 1000 > 155 ? '#111827' : '#FFFFFF';
  };

  function normalise(raw) {
    const requested = raw && typeof raw.preset === 'string' ? raw.preset : 'purple';
    const legacyMapped = LEGACY_PRESET_MAP[requested];
    let preset = UI_COLORS[requested] ? requested : (requested === 'custom' ? 'custom' : (legacyMapped || 'purple'));
    let accent = safeHex(raw && raw.accent, UI_COLORS[preset]?.accent || '#5D35FF');
    if (legacyMapped && raw && raw.accent && raw.accent.toUpperCase() !== UI_COLORS[legacyMapped].accent) preset = 'custom';
    if (preset !== 'custom' && !legacyMapped) accent = UI_COLORS[preset].accent;
    return {
      preset,
      accent,
      icon: safeHex(raw && raw.icon, '#FFFFFF')
    };
  }

  function readConfig() {
    try { return normalise(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')); }
    catch (_) { return normalise(null); }
  }

  function applyConfig(raw, persist = true) {
    const config = normalise(raw);
    const accent = config.accent;
    const icon = config.icon;
    const dark = mixHex(accent, '#090D18', 0.31);
    const deep = mixHex(accent, '#080D18', 0.19);
    const raised = mixHex(accent, '#151A29', 0.22);
    const chip = rgba(mixHex(accent, '#FFFFFF', 0.40), 0.20);
    const [ar, ag, ab] = rgb(accent);
    const [ir, ig, ib] = rgb(icon);
    const toolbarBg = `linear-gradient(180deg, ${rgba(accent, 0.78)} 0%, ${rgba(dark, 0.93)} 55%, ${rgba(deep, 0.97)} 100%)`;
    const palette = {
      surface: rgba(dark, 0.975),
      raised: rgba(raised, 0.985),
      border: rgba(mixHex(accent, '#FFFFFF', 0.23), 0.31),
      text: '#F7F8FF',
      muted: '#C3C7D8',
      hover: rgba(accent, 0.23),
      toolbarBg,
      toolbarSolid: dark,
      toolbarChip: chip,
      accentDark: mixHex(accent, '#080D18', 0.72)
    };

    const root = document.documentElement;
    const vars = {
      '--ox-ui-surface': palette.surface,
      '--ox-ui-raised': palette.raised,
      '--ox-ui-soft': rgba(accent, 0.085),
      '--ox-ui-border': palette.border,
      '--ox-ui-text': palette.text,
      '--ox-ui-muted': palette.muted,
      '--ox-ui-accent': accent,
      '--ox-ui-accent-contrast': contrast(accent),
      '--ox-ui-accent-soft': rgba(accent, 0.19),
      '--ox-ui-accent-border': rgba(accent, 0.72),
      '--ox-ui-accent-dark': palette.accentDark,
      '--ox-ui-icon': icon,
      '--ox-ui-icon-rgb': `${ir},${ig},${ib}`,
      '--ox-ui-hover': palette.hover,
      '--ox-ui-control': palette.raised,
      '--ox-ui-toolbar-bg': palette.toolbarBg,
      '--ox-ui-toolbar-solid': palette.toolbarSolid,
      '--ox-ui-toolbar-chip': palette.toolbarChip,
      '--ox-ui-toolbar-label': palette.text,
      '--ox-ui-toolbar-border': rgba(accent, 0.5),
      '--ox-ui-accent-rgb': `${ar},${ag},${ab}`
    };
    Object.entries(vars).forEach(([name, value]) => root.style.setProperty(name, value));

    // Legacy CSS variables are marked !important in styles.css, so set these inline as important too.
    const legacyVars = {
      '--tb-bg': palette.toolbarSolid,
      '--tb-border': rgba(accent, 0.48),
      '--tb-text': palette.text,
      '--tb-icon': icon,
      '--tb-hover': palette.hover,
      '--tb-active': accent
    };
    Object.entries(legacyVars).forEach(([name, value]) => root.style.setProperty(name, value, 'important'));
    root.dataset.openxUiPalette = config.preset;
    root.dataset.openxUiAccent = accent.slice(1).toLowerCase();
    if (document.body) document.body.dataset.openxUiThemeReady = '1';

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); }
      catch (err) { console.warn('[OpenX UI Theme] Could not persist preference:', err); }
    }
    return config;
  }

  const THEME_CSS = `
    :root {
      --ox-ui-surface: rgba(33,23,77,.98);
      --ox-ui-raised: rgba(43,31,98,.98);
      --ox-ui-soft: rgba(93,53,255,.10);
      --ox-ui-border: rgba(160,145,255,.30);
      --ox-ui-text: #f7f8ff;
      --ox-ui-muted: #c3c7d8;
      --ox-ui-accent: #5d35ff;
      --ox-ui-accent-contrast: #fff;
      --ox-ui-accent-soft: rgba(93,53,255,.19);
      --ox-ui-accent-border: rgba(93,53,255,.72);
      --ox-ui-accent-dark: #29165f;
      --ox-ui-icon: #ffffff;
      --ox-ui-hover: rgba(93,53,255,.23);
      --ox-ui-control: rgba(43,31,98,.98);
      --ox-ui-toolbar-bg: linear-gradient(180deg,rgba(93,53,255,.78) 0%,rgba(41,22,95,.93) 55%,rgba(8,13,24,.97) 100%);
      --ox-ui-toolbar-solid: #29165f;
      --ox-ui-toolbar-chip: rgba(118,87,255,.20);
      --ox-ui-toolbar-label: #f7f8ff;
    }

    /* Shared app panels and all popover/menu surfaces. */
    .popover, .horizontal-popover, .dropdown-menu, #mainMenuDropdown,
    .openx-more-menu, .openx-more-subpanel, .openx-menu-flyout,
    .openx-clean-flyout, .openx-floating-utility, .openx-floating-body,
    .openx-floating-controls, .openx-floating-header, .openx-ai-window,
    .openx-browser-panel, .openx-instant-panel, .openx-formula-solution-card,
    .openx-formula-solution-head, .openx-update-card, .sim-modal-content,
    .profile-modal-content, .page-card, .sketchfab-card, .openx-mindmap-toolbar,
    .openx-panel-head, .openx-eraser-popover, .openx-instant-hub,
    .openx-stylus-panel, .openx-clean-theme-card {
      background: var(--ox-ui-surface) !important;
      color: var(--ox-ui-text) !important;
      border-color: var(--ox-ui-border) !important;
    }

    /* The stylus modal is a full-screen positioning overlay, NOT a visible panel.
       The theme surface belongs on .openx-stylus-panel only. Putting a themed
       background on the outer modal paints a large colored rectangle around it. */
    #openxStylusModal.openx-stylus-modal {
      background: transparent !important;
      background-color: transparent !important;
      background-image: none !important;
      border: 0 !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      filter: none !important;
      outline: 0 !important;
      color: inherit !important;
    }
    #openxStylusModal.openx-stylus-modal::before,
    #openxStylusModal.openx-stylus-modal::after {
      content: none !important;
      display: none !important;
      background: transparent !important;
      box-shadow: none !important;
    }
    #openxStylusModal.openx-stylus-modal > .openx-stylus-panel {
      position: relative !important;
      border-radius: 16px !important;
      overflow: hidden !important;
      isolation: isolate;
    }
    .openx-more-tile, .openx-ai-more-tile, .openx-instant-item,
    .openx-clean-grid button, .openx-clean-options button, .openx-theme-tab,
    .openx-template-card, .menu-option-grid .menu-btn, .sim-subject-header,
    .sim-item, .sim-tab-btn, .openx-panel-row, .openx-panel-tool {
      background: var(--ox-ui-raised) !important;
      color: var(--ox-ui-text) !important;
      border-color: var(--ox-ui-border) !important;
    }
    .menu-section-title, .openx-subpanel-title, .openx-more-section h3,
    .openx-clean-label, .openx-theme-label, .openx-floating-title,
    .openx-formula-kicker, .openx-update-copy, .sim-chapter-title,
    .openx-stylus-header, .openx-panel-head, .page-display-number, #pageDisplay {
      color: var(--ox-ui-text) !important;
    }
    .openx-ai-window p, .openx-ai-window small, .openx-browser-panel small,
    .openx-ai-status, .openx-formula-step-note, .openx-clean-hint {
      color: var(--ox-ui-muted) !important;
    }
    .openx-browser-panel input, .openx-browser-panel select,
    .openx-browser-panel textarea, .openx-ai-window input,
    .openx-ai-window textarea, .openx-ai-window select {
      background: var(--ox-ui-raised) !important;
      color: var(--ox-ui-text) !important;
      border-color: var(--ox-ui-border) !important;
      accent-color: var(--ox-ui-accent) !important;
    }
    .openx-clean-flyout button:hover, .dropdown-menu .menu-btn:hover,
    #mainMenuDropdown .menu-btn:hover, .openx-more-tile:hover,
    .openx-ai-more-tile:hover, .openx-instant-item:hover,
    .openx-panel-tool:hover {
      background: var(--ox-ui-accent-soft) !important;
      border-color: var(--ox-ui-accent-border) !important;
      color: var(--ox-ui-text) !important;
    }

    /* All three floating toolbars: use a palette-tinted gradient across the WHOLE bar. */
    .toolbar-container.neon-toolbar,
    .toolbar-container.neon-toolbar[style],
    .toolbar-container.toolbar-bottom.neon-toolbar,
    .toolbar-container.toolbar-profile-left.neon-toolbar,
    .toolbar-container.toolbar-right.neon-toolbar {
      background: var(--ox-ui-toolbar-bg) !important;
      border: 1px solid var(--ox-ui-toolbar-border) !important;
      box-shadow: 0 15px 40px rgba(0,0,0,.48), inset 0 1px 1px rgba(255,255,255,.16), inset 0 -8px 24px var(--ox-ui-accent-soft) !important;
      backdrop-filter: blur(24px) saturate(165%) !important;
      -webkit-backdrop-filter: blur(24px) saturate(165%) !important;
      transition: background .22s ease, border-color .22s ease, box-shadow .22s ease !important;
    }
    .toolbar-container.neon-toolbar .icon-box {
      background: var(--ox-ui-toolbar-chip) !important;
      border: 1px solid var(--ox-ui-toolbar-border) !important;
      box-shadow: inset 0 1px 2px rgba(255,255,255,.10) !important;
      color: var(--ox-ui-icon) !important;
      transition: background .2s ease, border-color .2s ease !important;
    }
    .toolbar-container.neon-toolbar .tool,
    .toolbar-container.neon-toolbar .menu-btn,
    .toolbar-container.neon-toolbar .geometry-menu-btn {
      color: var(--ox-ui-toolbar-label) !important;
    }
    .toolbar-container.neon-toolbar .tool-label,
    .toolbar-container.neon-toolbar .page-display-number,
    .toolbar-container.neon-toolbar #pageDisplay {
      color: var(--ox-ui-toolbar-label) !important;
    }
    .toolbar-container.neon-toolbar .tool .icon-box,
    .toolbar-container.neon-toolbar .tool .icon-box *,
    .toolbar-container.neon-toolbar .tool > svg,
    .toolbar-container.neon-toolbar .geometry-menu-btn svg,
    .toolbar-container.neon-toolbar .infinity-glyph {
      color: var(--ox-ui-icon) !important;
    }
    .toolbar-container.neon-toolbar .tool svg:not(.formula-pen-svg),
    .toolbar-container.neon-toolbar .tool .icon-box svg:not(.formula-pen-svg),
    .toolbar-container.neon-toolbar .geometry-menu-btn svg {
      stroke: var(--ox-ui-icon) !important;
    }
    .toolbar-container.neon-toolbar .tool svg:not(.formula-pen-svg) :is(path,line,polyline,polygon,circle,rect,ellipse),
    .toolbar-container.neon-toolbar .geometry-menu-btn svg :is(path,line,polyline,polygon,circle,rect,ellipse) {
      stroke: var(--ox-ui-icon) !important;
    }
    .toolbar-container.neon-toolbar .tool svg:not(.formula-pen-svg)[fill="white"],
    .toolbar-container.neon-toolbar .tool svg:not(.formula-pen-svg)[fill="#fff"],
    .toolbar-container.neon-toolbar .tool svg:not(.formula-pen-svg)[fill="#ffffff"],
    .toolbar-container.neon-toolbar .tool svg:not(.formula-pen-svg) [fill="white"],
    .toolbar-container.neon-toolbar .tool svg:not(.formula-pen-svg) [fill="#fff"],
    .toolbar-container.neon-toolbar .tool svg:not(.formula-pen-svg) [fill="#ffffff"] {
      fill: var(--ox-ui-icon) !important;
    }
    .toolbar-container.neon-toolbar .tool.active .icon-box,
    .toolbar-container.neon-toolbar .tool:hover .icon-box,
    .toolbar-container.neon-toolbar .tool:focus-visible .icon-box {
      background: linear-gradient(180deg, var(--ox-ui-accent), var(--ox-ui-accent-dark)) !important;
      border-color: var(--ox-ui-accent-border) !important;
      box-shadow: 0 7px 18px var(--ox-ui-accent-soft), inset 0 1px 2px rgba(255,255,255,.25) !important;
    }
    .toolbar-container.neon-toolbar .tool.active svg:not(.formula-pen-svg),
    .toolbar-container.neon-toolbar .tool:hover svg:not(.formula-pen-svg) {
      stroke: var(--ox-ui-icon) !important;
    }
    .toolbar-container.neon-toolbar .divider {
      background: linear-gradient(to bottom, transparent, var(--ox-ui-toolbar-border), transparent) !important;
    }

    /* The hide/show toggle shares the toolbar palette too. */
    .openx-toolbar-toggle {
      background: var(--ox-ui-toolbar-bg) !important;
      color: var(--ox-ui-icon) !important;
      border-color: var(--ox-ui-toolbar-border) !important;
      box-shadow: 0 12px 28px rgba(0,0,0,.42), inset 0 1px 2px rgba(255,255,255,.14) !important;
    }
    .openx-toolbar-toggle-icon svg,
    .openx-toolbar-toggle svg,
    .openx-toolbar-toggle svg path {
      stroke: var(--ox-ui-icon) !important;
    }

    /* Launcher and floating controls that sit outside the three bars. */
    .openx-floating-controls button, .openx-toolbar-toggle,
    .openx-clean-flyout button, .openx-instant-item, .openx-panel-tool {
      border-color: var(--ox-ui-border) !important;
    }
    .openx-instant-ring, #openxInstantRing { border-color: var(--ox-ui-accent-border) !important; }
    #openxInstantCore {
      color: var(--ox-ui-accent-contrast) !important;
      background: linear-gradient(180deg, var(--ox-ui-accent), var(--ox-ui-accent-dark)) !important;
      border-color: var(--ox-ui-accent-border) !important;
    }
    #openxInstantRing .openx-instant-item { background: var(--ox-ui-surface) !important; color: var(--ox-ui-icon) !important; }
    #openxInstantRing .openx-instant-item:hover,
    #openxInstantRing .openx-instant-item.active { background: var(--ox-ui-accent-soft) !important; border-color: var(--ox-ui-accent-border) !important; }

    /* Instant > Stylus: keep the pen artwork visible but remove the colored tile behind it.
       These higher-specificity rules intentionally override the generic radial-item theme. */
    #openxInstantRing .openx-instant-item.openx-instant-stylus-item,
    #openxInstantRing .openx-instant-item.openx-instant-stylus-item:hover,
    #openxInstantRing .openx-instant-item.openx-instant-stylus-item:active,
    #openxInstantRing .openx-instant-item.openx-instant-stylus-item:focus,
    #openxInstantRing .openx-instant-item.openx-instant-stylus-item:focus-visible {
      background: transparent !important;
      background-color: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
      outline: none !important;
    }
    #openxInstantRing .openx-instant-item.openx-instant-stylus-item .openx-instant-art {
      background-color: transparent !important;
    }

    /* Theme editor styling modeled after the supplied reference. */
    #openxCleanThemeModal { background: rgba(3,5,15,.70) !important; backdrop-filter: blur(12px) !important; }
    #openxCleanThemeModal .openx-clean-theme-card {
      width: min(560px, 96vw) !important;
      max-height: 91vh !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
      color: #F7F5FF !important;
      background: linear-gradient(180deg, rgba(47,31,112,.98), rgba(24,19,65,.99)) !important;
      border: 1px solid rgba(117,83,255,.85) !important;
      border-radius: 22px !important;
      box-shadow: 0 28px 90px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.07) !important;
    }
    #openxCleanThemeModal .openx-clean-theme-head {
      flex: 0 0 auto !important; padding: 17px 22px !important;
      color: #fff !important; background: rgba(37,25,91,.40) !important;
      border-bottom: 1px solid rgba(180,170,255,.17) !important; font-size: 18px !important;
    }
    #openxCleanThemeModal .openx-clean-theme-head b { color: #fff !important; }
    #openxCleanThemeModal .openx-clean-theme-head button {
      width: 38px !important; height: 38px !important; border-radius: 11px !important;
      color: #fff !important; background: rgba(255,255,255,.045) !important;
      border: 1px solid rgba(255,255,255,.09) !important; font-size: 25px !important;
    }
    #openxCleanThemeModal .openx-clean-theme-body {
      min-height: 0 !important; overflow-y: auto !important; padding: 20px 22px !important;
      color: #fff !important; background: transparent !important;
    }
    #openxCleanThemeModal #openxUIThemeControlsV2 { display:block !important; margin:22px 0 0 !important; padding:20px 0 0 !important; border:0 !important; border-top:1px solid rgba(193,184,255,.16) !important; }
    #openxCleanThemeModal .openx-ui-section-title {
      font-size: 12px !important; letter-spacing: .055em !important; font-weight: 850 !important;
      color: #e7e4ff !important; margin: 1px 0 10px !important; text-transform: uppercase !important;
    }
    #openxCleanThemeModal .openx-ui-palette-grid {
      display: grid !important; grid-template-columns: repeat(4,minmax(0,1fr)) !important; gap: 8px !important;
    }
    #openxCleanThemeModal .openx-ui-palette-option {
      position: relative !important; min-width: 0 !important; min-height: 56px !important;
      display: flex !important; flex-direction: row !important; align-items: flex-end !important;
      justify-content: flex-start !important; gap: 7px !important; padding: 9px 10px !important;
      border: 1px solid rgba(255,255,255,.21) !important; border-radius: 15px !important;
      background: var(--ox-ui-swatch-bg) !important; color: #fff !important;
      font-size: 12px !important; font-weight: 800 !important; text-align: left !important;
      cursor: pointer !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.20), inset 0 -8px 18px rgba(0,0,0,.09) !important;
      text-shadow: 0 1px 3px rgba(0,0,0,.50) !important; transition: transform .13s ease, border-color .13s ease, box-shadow .13s ease !important;
    }
    #openxCleanThemeModal .openx-ui-palette-option:hover { transform: translateY(-1px) !important; }
    #openxCleanThemeModal .openx-ui-palette-option.selected {
      border: 2px solid #fff !important; outline: 2px solid var(--ox-ui-accent) !important; outline-offset: 0 !important;
      box-shadow: 0 0 0 2px rgba(93,53,255,.18), inset 0 1px 0 rgba(255,255,255,.35) !important;
    }
    #openxCleanThemeModal .openx-ui-radio-dot {
      display:inline-block !important; width:12px !important; height:12px !important; flex:0 0 12px !important;
      border-radius:50% !important; border:1px solid rgba(255,255,255,.75) !important;
      background:rgba(0,0,0,.08) !important; box-shadow:0 0 0 1px rgba(0,0,0,.14) !important;
    }
    #openxCleanThemeModal .openx-ui-palette-option.selected .openx-ui-radio-dot { background:#fff !important; box-shadow:inset 0 0 0 3px var(--ox-ui-accent) !important; }
    #openxCleanThemeModal .openx-ui-section-separator { height:1px !important; margin:20px 0 !important; background:rgba(193,184,255,.16) !important; }
    #openxCleanThemeModal .openx-ui-icon-grid { display:grid !important; grid-template-columns:repeat(4,minmax(0,1fr)) !important; gap:8px !important; }
    #openxCleanThemeModal .openx-ui-icon-option {
      position:relative !important; min-width:0 !important; min-height:56px !important;
      display:flex !important; align-items:flex-end !important; justify-content:flex-start !important; gap:7px !important;
      padding:9px 10px !important; border-radius:15px !important; border:1px solid rgba(255,255,255,.25) !important;
      background:var(--ox-icon-swatch-bg) !important; color:var(--ox-icon-label) !important;
      font-size:12px !important; font-weight:800 !important; cursor:pointer !important;
      text-shadow:0 1px 2px rgba(0,0,0,.14) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.22) !important;
      transition:transform .13s ease,border-color .13s ease !important;
    }
    #openxCleanThemeModal .openx-ui-icon-option:hover { transform:translateY(-1px) !important; }
    #openxCleanThemeModal .openx-ui-icon-option.selected { border:2px solid #fff !important; outline:2px solid var(--ox-ui-accent) !important; outline-offset:0 !important; }
    #openxCleanThemeModal .openx-ui-icon-dot { width:12px !important; height:12px !important; flex:0 0 12px !important; border-radius:50% !important; border:1px solid rgba(255,255,255,.8) !important; background:var(--ox-icon-color) !important; box-shadow:0 0 0 1px rgba(0,0,0,.13) !important; }
    #openxCleanThemeModal .openx-ui-color-row {
      display:flex !important; align-items:center !important; gap:9px !important; min-height:42px !important;
      margin-top:10px !important; padding:9px 11px !important; border:1px solid rgba(167,150,255,.18) !important;
      border-radius:12px !important; background:rgba(63,47,139,.22) !important; color:#f0edff !important;
      font-size:12px !important; font-weight:600 !important; cursor:pointer !important;
    }
    #openxCleanThemeModal .openx-ui-color-dot { width:15px !important; height:15px !important; flex:0 0 15px !important; border-radius:50% !important; background:var(--ox-color-dot) !important; border:1px solid rgba(255,255,255,.45) !important; box-shadow:0 0 0 3px rgba(255,255,255,.04) !important; }
    #openxCleanThemeModal .openx-ui-color-row strong { font-weight:800 !important; letter-spacing:.025em !important; }
    #openxCleanThemeModal .openx-ui-color-row input[type=color] { width:28px !important; height:26px !important; padding:0 !important; margin-left:auto !important; border:1px solid rgba(255,255,255,.18) !important; border-radius:7px !important; background:transparent !important; cursor:pointer !important; }
    #openxCleanThemeModal .openx-clean-theme-foot {
      flex:0 0 auto !important; padding:14px 22px 16px !important; background:rgba(20,15,57,.38) !important;
      border-top:1px solid rgba(193,184,255,.16) !important;
    }
    #openxCleanThemeModal .openx-clean-theme-foot button {
      min-width:88px !important; padding:11px 18px !important; border-radius:12px !important;
      font-size:13px !important; font-weight:800 !important; color:#e9e6ff !important;
      border:1px solid rgba(255,255,255,.10) !important; background:rgba(255,255,255,.055) !important;
    }
    #openxCleanThemeModal .openx-clean-theme-foot #openxCleanThemeApply {
      color:#fff !important; border-color:var(--ox-ui-accent) !important;
      background:linear-gradient(180deg,var(--ox-ui-accent),var(--ox-ui-accent-dark)) !important;
      box-shadow:0 6px 18px var(--ox-ui-accent-soft) !important;
    }
      margin-top:16px !important; padding-top:12px !important; border-top:1px solid rgba(193,184,255,.14) !important;
      color:#dfdcff !important; font-size:12px !important;
    }
    @media (max-width:520px) {
      #openxCleanThemeModal .openx-clean-theme-head { padding:14px 16px !important; }
      #openxCleanThemeModal .openx-clean-theme-body { padding:16px !important; }
      #openxCleanThemeModal .openx-ui-palette-grid, #openxCleanThemeModal .openx-ui-icon-grid { grid-template-columns:repeat(2,minmax(0,1fr)) !important; }
      #openxCleanThemeModal .openx-ui-palette-option, #openxCleanThemeModal .openx-ui-icon-option { min-height:50px !important; }
    }
  `;

  function installCSS() {
    let style = document.getElementById('openx-ui-theme-styles');
    if (!style) {
      style = document.createElement('style');
      style.id = 'openx-ui-theme-styles';
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = THEME_CSS;
  }

  function paletteMarkup() {
    const buttons = Object.entries(UI_COLORS).map(([key, item]) =>
      `<button type="button" class="openx-ui-palette-option" data-ui-preset="${key}" style="--ox-ui-swatch-bg:${item.gradient}" aria-pressed="false"><span class="openx-ui-radio-dot"></span><span>${item.name}</span></button>`
    ).join('');
    return buttons + `<button type="button" class="openx-ui-palette-option" data-ui-preset="custom" style="--ox-ui-swatch-bg:linear-gradient(180deg,#ff9eae 0%,#ffdc78 25%,#45d48b 50%,#36bff1 73%,#8b5cf6 100%)" aria-pressed="false"><span class="openx-ui-radio-dot"></span><span>Custom</span></button>`;
  }

  function iconMarkup() {
    const buttons = ICON_COLORS.map(item => {
      const labelColor = contrast(item.color);
      const darkShade = mixHex(item.color, '#111827', 0.78);
      return `<button type="button" class="openx-ui-icon-option" data-icon-color="${item.color}" style="--ox-icon-swatch-bg:${item.gradient};--ox-icon-label:${labelColor}" aria-pressed="false"><span class="openx-ui-icon-dot" style="--ox-icon-color:${item.color}"></span><span>${item.name}</span></button>`;
    }).join('');
    return buttons + `<button type="button" class="openx-ui-icon-option" data-icon-custom="1" style="--ox-icon-swatch-bg:linear-gradient(180deg,#ff9eae 0%,#ffdc78 25%,#45d48b 50%,#36bff1 73%,#8b5cf6 100%);--ox-icon-label:#ffffff" aria-pressed="false"><span class="openx-ui-icon-dot" style="--ox-icon-color:#ffffff"></span><span>Custom</span></button>`;
  }


  function wireThemeModal() {
    const modal = document.getElementById('openxCleanThemeModal');
    if (!modal) return;
    const body = modal.querySelector('.openx-clean-theme-body');
    const applyButton = modal.querySelector('#openxCleanThemeApply');
    if (!body || !applyButton) return;

    // Keep the original Layout and Background controls in their original, always-visible section.
    // UI palette controls are appended as an additional section below them; never collapse or remove old controls.
    if (!body.querySelector('#openxUIThemeControlsV2')) {
      const block = document.createElement('section');
      block.id = 'openxUIThemeControlsV2';
      block.innerHTML = `
        <div class="openx-ui-section-title">UI COLOR</div>
        <div class="openx-ui-palette-grid" id="openxUIPaletteGridV2">${paletteMarkup()}</div>
        <label class="openx-ui-color-row" for="openxUIAccentColorV2"><span class="openx-ui-color-dot" id="openxUIAccentDot" style="--ox-color-dot:#5D35FF"></span><span>Interface color: <strong id="openxUIAccentHex">#5D35FF</strong></span><input id="openxUIAccentColorV2" type="color" value="#5D35FF" aria-label="Custom interface color"></label>
        <div class="openx-ui-section-separator"></div>
        <div class="openx-ui-section-title">ICON COLOR</div>
        <div class="openx-ui-icon-grid" id="openxUIIconGridV2">${iconMarkup()}</div>
        <label class="openx-ui-color-row" for="openxUIIconColorV2"><span class="openx-ui-color-dot" id="openxUIIconDot" style="--ox-color-dot:#FFFFFF"></span><span>Icon color: <strong id="openxUIIconHex">#FFFFFF</strong></span><input id="openxUIIconColorV2" type="color" value="#FFFFFF" aria-label="Custom icon color"></label>
      `;
      body.appendChild(block);
    }

    if (modal.dataset.uiThemeV2Wired === '1') return;
    const accentInput = modal.querySelector('#openxUIAccentColorV2');
    const iconInput = modal.querySelector('#openxUIIconColorV2');
    const paletteGrid = modal.querySelector('#openxUIPaletteGridV2');
    const iconGrid = modal.querySelector('#openxUIIconGridV2');
    let pending = readConfig();

    function paintSelection() {
      if (accentInput) accentInput.value = pending.accent;
      if (iconInput) iconInput.value = pending.icon;
      const accentHex = modal.querySelector('#openxUIAccentHex');
      const iconHex = modal.querySelector('#openxUIIconHex');
      const accentDot = modal.querySelector('#openxUIAccentDot');
      const iconDot = modal.querySelector('#openxUIIconDot');
      if (accentHex) accentHex.textContent = pending.accent.toUpperCase();
      if (iconHex) iconHex.textContent = pending.icon.toUpperCase();
      if (accentDot) accentDot.style.setProperty('--ox-color-dot', pending.accent);
      if (iconDot) iconDot.style.setProperty('--ox-color-dot', pending.icon);
      paletteGrid?.querySelectorAll('[data-ui-preset]').forEach(button => {
        const selected = button.dataset.uiPreset === pending.preset;
        button.classList.toggle('selected', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      iconGrid?.querySelectorAll('[data-icon-color], [data-icon-custom]').forEach(button => {
        const color = button.dataset.iconColor;
        const selected = color ? color.toUpperCase() === pending.icon.toUpperCase() : !ICON_COLORS.some(item => item.color.toUpperCase() === pending.icon.toUpperCase());
        button.classList.toggle('selected', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    }

    paletteGrid?.addEventListener('click', event => {
      const button = event.target.closest('[data-ui-preset]');
      if (!button) return;
      const key = button.dataset.uiPreset;
      if (key === 'custom') {
        if (accentInput) {
          try { if (accentInput.showPicker) accentInput.showPicker(); else accentInput.click(); }
          catch (_) { accentInput.click(); }
        }
        return;
      }
      const item = UI_COLORS[key];
      if (!item) return;
      pending = { ...pending, preset: key, accent: item.accent };
      paintSelection();
    });

    iconGrid?.addEventListener('click', event => {
      const button = event.target.closest('[data-icon-color], [data-icon-custom]');
      if (!button) return;
      if (button.dataset.iconCustom) {
        if (iconInput) {
          try { if (iconInput.showPicker) iconInput.showPicker(); else iconInput.click(); }
          catch (_) { iconInput.click(); }
        }
        return;
      }
      pending.icon = safeHex(button.dataset.iconColor, '#FFFFFF');
      paintSelection();
    });

    accentInput?.addEventListener('input', () => {
      pending.preset = 'custom';
      pending.accent = safeHex(accentInput.value, '#5D35FF');
      paintSelection();
    });
    iconInput?.addEventListener('input', () => {
      pending.icon = safeHex(iconInput.value, '#FFFFFF');
      paintSelection();
    });

    // Apply the UI palette and preserve the existing board layout/paper controls.
    // Capture + stopImmediatePropagation prevents the legacy click handler from overwriting theme settings.
    applyButton.addEventListener('click', event => {
      pending = {
        preset: pending.preset || 'purple',
        accent: safeHex(accentInput?.value, pending.accent),
        icon: safeHex(iconInput?.value, pending.icon)
      };
      applyConfig(pending, true);
      try {
        const selectedLayout = modal.querySelector('#openxCleanLayouts button.selected');
        const selectedBg = modal.querySelector('#openxCleanColors button.selected');
        const customBg = modal.querySelector('#openxCleanCustomColor');
        const layout = selectedLayout?.dataset.layout || localStorage.getItem('smartboard_bgPattern') || 'plain';
        const bg = selectedBg?.dataset.bg || customBg?.value || localStorage.getItem('smartboard_bgColor') || '#ffffff';
        localStorage.setItem('smartboard_bgPattern', layout);
        localStorage.setItem('smartboard_bgColor', bg);
        if (typeof currentBgPattern !== 'undefined') currentBgPattern = layout;
        if (typeof currentBgColor !== 'undefined') currentBgColor = bg;
        if (typeof updateTheme === 'function') updateTheme(bg);
        if (typeof redrawBoard === 'function') redrawBoard();
      } catch (err) {
        console.warn('[OpenX UI Theme] Board background settings could not be applied:', err);
      }
      paintSelection();
      modal.classList.add('hidden');
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);

    const observer = new MutationObserver(() => {
      if (!modal.classList.contains('hidden')) {
        pending = readConfig();
        paintSelection();
      }
    });
    observer.observe(modal, { attributes: true, attributeFilter: ['class'] });
    modal.dataset.uiThemeV2Wired = '1';
    paintSelection();
  }

  function init() {
    installCSS();
    applyConfig(readConfig(), false);
    wireThemeModal();
    const observer = new MutationObserver(() => wireThemeModal());
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
  }

  installCSS();
  applyConfig(readConfig(), false);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
