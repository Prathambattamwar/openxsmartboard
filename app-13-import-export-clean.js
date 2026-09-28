// OPENX SPLIT PART: app-13-import-export-clean.js

// Clean import/export/theme rebuild

// =========================================================
// OPENX IMPORT / EXPORT / THEME — CLEAN REBUILD
// Old V3 UI logic removed. Buttons are cloned to remove old listeners.
// =========================================================
(() => {
  const $ = id => document.getElementById(id);

  // -----------------------------------------------------------------------
  // UI COLOR LAYER
  // -----------------------------------------------------------------------
  // Separate from the canvas theme. This feature never changes
  // smartboard_bgColor or smartboard_bgPattern.
  function ensureUIColorStyles(){
    if(document.getElementById('openxCleanUIColorStyles')) return;
    const style=document.createElement('style');
    style.id='openxCleanUIColorStyles';
    style.textContent=`
      /* ================================================================
         OPENX UI COLOR — FULL INTERFACE THEME LAYER
         Board/canvas background + layout are deliberately NOT touched.
         This layer recolors the application chrome: toolbars, menus,
         popovers, panels, modals, controls, AI window, page navigator,
         stylus UI and utility surfaces.
         ================================================================ */
      :root{
        --openx-ui-accent:#5d35ff;
        --openx-ui-strong:#5d35ff;
        --openx-ui-panel-1:#f0edff;
        --openx-ui-panel-2:#e2dcff;
        --openx-ui-panel-3:#f7f6ff;
        --openx-ui-button:#f5f2ff;
        --openx-ui-hover:#e8e2ff;
        --openx-ui-active:#d9d0ff;
        --openx-ui-border:#9d8df0;
        --openx-ui-border-soft:#c8bff4;
        --openx-ui-text:#111827;
        --openx-ui-muted:#5f6675;
        --openx-ui-soft:rgba(93,53,255,.13);
        --openx-ui-shadow:rgba(93,53,255,.28);
        --openx-ui-gradient:linear-gradient(145deg,var(--openx-ui-panel-1),var(--openx-ui-panel-2));
        --tb-bg:var(--openx-ui-gradient);
        --tb-border:var(--openx-ui-border);
        --tb-text:var(--openx-ui-text);
        --tb-hover:linear-gradient(145deg,var(--openx-ui-hover),var(--openx-ui-panel-2));
        --panel-bg:var(--openx-ui-panel-1);
        --text:var(--openx-ui-text);
      }

      /* Main UI surfaces */
      .toolbar-container,
      .dropdown-menu,
      .popover,
      .horizontal-popover,
      .page-card,
      .sim-modal-content,
      .profile-modal-content,
      .openx-stylus-panel,
      .openx-more-menu,
      .openx-more-subpanel,
      .openx-submenu,
      .openx-clean-flyout,
      .openx-clean-theme-card,
      .openx-float-window,
      .openx-ai-window,
      .openx-periodic-panel{
        background:var(--openx-ui-gradient)!important;
        color:var(--openx-ui-text)!important;
        border-color:var(--openx-ui-border)!important;
        box-shadow:0 15px 35px rgba(0,0,0,.32),inset 0 1px 2px rgba(255,255,255,.78),0 0 24px var(--openx-ui-shadow)!important;
      }

      /* Nested surfaces that normally carry hard-coded neutrals */
      .connected-tools,
      .openx-stylus-body,
      .openx-stylus-left,
      .openx-stylus-controls,
      .openx-stylus-tray,
      .openx-more-section,
      .openx-more-grid,
      .openx-more-subgrid,
      .page-display-wrapper,
      .page-display-number,
      .page-nav,
      .page-controls{
        background:var(--openx-ui-panel-3)!important;
        color:var(--openx-ui-text)!important;
        border-color:var(--openx-ui-border-soft)!important;
      }

      /* Every primary control in the OpenX chrome */
      .toolbar-container .tool,
      .toolbar-container button,
      .dropdown-menu .menu-btn,
      .dropdown-menu button,
      .popover button,
      .horizontal-popover button,
      .openx-more-menu button,
      .openx-more-subpanel button,
      .openx-stylus-panel button,
      .openx-float-window button,
      .sim-tab-btn,
      .sim-subject-header,
      .sim-item,
      .page-card,
      .page-nav button,
      .openx-panel-tool,
      .openx-browser-home,
      .openx-browser-result-card,
      .openx-clean-ui-swatch,
      .openx-clean-ui-custom{
        color:var(--openx-ui-text)!important;
        background:var(--openx-ui-button)!important;
        border-color:var(--openx-ui-border-soft)!important;
      }

      /* IMPORTANT: UI Color must NEVER recolor existing icons.
         Keep SVG currentColor-based icons on their original OpenX icon color.
         Icons with explicit fill/stroke values are also left untouched. */
      .toolbar-container .tool > .icon-box,
      .toolbar-container .tool > .icon-box svg,
      .toolbar-container .tool > svg,
      #stylus-popover .tool > svg,
      #shapes-popover .tool > svg,
      #eraser-popover .tool > svg,
      .dropdown-menu button > svg,
      .popover button > svg,
      .horizontal-popover button > svg,
      .openx-more-menu button > svg,
      .openx-more-subpanel button > svg,
      .openx-stylus-panel button > svg,
      .openx-float-window button > svg {
        color:var(--tb-icon)!important;
      }

      /* Keep icon-only glyphs on their original OpenX icon color. */
      .openx-more-icon{color:var(--tb-icon)!important}

      /* Text and labels */
      .toolbar-container .tool-label,
      .menu-section-title,
      .menu-btn,
      .openx-more-section,
      .openx-more-section h3,
      .openx-subpanel-title,
      .openx-stylus-header,
      .openx-stylus-body,
      .openx-stylus-tool,
      .sim-chapter-title,
      .sim-tab-btn,
      .sim-subject-header,
      .sim-item,
      .profile-modal-content,
      .page-display-number,
      .page-controls,
      .openx-clean-label,
      .openx-clean-custom,
      .openx-clean-theme-head,
      .openx-clean-theme-foot,
      .openx-clean-ui-preview,
      .openx-browser-answer,
      .openx-browser-status,
      .openx-panel-row,
      .openx-panel-head{
        color:var(--openx-ui-text)!important;
      }

      /* Hover / selected / active state uses the chosen UI color */
      .toolbar-container .tool:hover:not(.disabled),
      .toolbar-container .tool.active,
      .toolbar-container .tool.selected,
      .toolbar-container .tool[aria-pressed="true"],
      .dropdown-menu .menu-btn:hover,
      .dropdown-menu .menu-btn:focus-visible,
      .dropdown-menu button:hover,
      .dropdown-menu button:focus-visible,
      .popover button:hover,
      .horizontal-popover button:hover,
      .openx-more-menu button:hover:not(:disabled),
      .openx-more-subpanel button:hover:not(:disabled),
      .openx-stylus-tool:hover,
      .openx-stylus-tool.active,
      .openx-stylus-tool.selected,
      .sim-tab-btn:hover,
      .sim-tab-btn.active,
      .sim-item:hover,
      .page-nav button:hover:not(:disabled),
      .page-card.active,
      .openx-panel-tool:hover,
      .openx-browser-home:hover,
      .openx-clean-ui-swatch:hover,
      .openx-clean-ui-swatch.selected{
        background:var(--openx-ui-active)!important;
        color:var(--openx-ui-accent)!important;
        border-color:var(--openx-ui-accent)!important;
        box-shadow:inset 0 0 0 1px var(--openx-ui-accent),0 0 16px var(--openx-ui-shadow)!important;
      }

      /* Primary action buttons */
      #btnAddPage,
      #openxCleanThemeApply,
      #openxCleanThemeClose,
      .openx-primary-action,
      .openx-ai-send{
        background:var(--openx-ui-accent)!important;
        border-color:var(--openx-ui-accent)!important;
        color:#fff!important;
        box-shadow:0 8px 20px var(--openx-ui-shadow)!important;
      }
      #openxCleanThemeApply:hover,
      .openx-ai-send:hover{filter:brightness(1.06)}

      /* Inputs / toggles / range controls */
      input:not([type="color"]), select, textarea{
        background:var(--openx-ui-panel-3)!important;
        color:var(--openx-ui-text)!important;
        border-color:var(--openx-ui-border-soft)!important;
      }
      input[type="range"]{accent-color:var(--openx-ui-accent)!important}
      input[type="checkbox"]{accent-color:var(--openx-ui-accent)!important}
      ::selection{background:var(--openx-ui-accent)!important;color:#fff!important}

      /* Common separators and arrows */
      .popover-divider,
      .connected-tools .tool:first-child,
      .openx-clean-theme-head,
      .openx-clean-theme-foot,
      .openx-stylus-header,
      .openx-ai-inputrow,
      .sim-modal-content > div,
      .sim-tab-btn{border-color:var(--openx-ui-border-soft)!important}
      .popover-arrow{background:var(--openx-ui-panel-2)!important;border-color:var(--openx-ui-border)!important}

      /* Theme dialog stays in the same selected UI color */
      .openx-clean-theme-card,
      .openx-clean-theme-head,
      .openx-clean-theme-body,
      .openx-clean-theme-foot,
      .openx-clean-grid button,
      .openx-clean-custom{
        color:var(--openx-ui-text)!important;
        background:var(--openx-ui-button)!important;
        border-color:var(--openx-ui-border-soft)!important;
      }
      .openx-clean-theme-body .openx-clean-label{color:var(--openx-ui-muted)!important}
      .openx-clean-theme-foot button{background:var(--openx-ui-button)!important;color:var(--openx-ui-text)!important;border-color:var(--openx-ui-border-soft)!important}
      .openx-clean-theme-foot #openxCleanThemeApply{background:var(--openx-ui-accent)!important;color:#fff!important;border-color:var(--openx-ui-accent)!important}
      .openx-clean-theme-head button:hover{background:var(--openx-ui-active)!important;color:var(--openx-ui-accent)!important}

      /* Stylus panel */
      .openx-stylus-panel .openx-stylus-header,
      .openx-stylus-panel .openx-stylus-body{background:var(--openx-ui-gradient)!important}
      .openx-stylus-color-preview{border-color:var(--openx-ui-accent)!important;box-shadow:0 0 0 3px var(--openx-ui-soft),0 0 18px var(--openx-ui-shadow)!important}
      .custom-spectrum-picker{border-color:var(--openx-ui-border)!important}

      /* Main menu / More / geometry */
      #mainMenuDropdown,
      #moreDropdownMenu,
      #exportDropdownMenu,
      #geometryToolsDropdownMenu,
      #stylus-popover,
      #shapes-popover,
      #eraser-popover{
        background:var(--openx-ui-gradient)!important;
        border-color:var(--openx-ui-border)!important;
      }
      #mainMenuDropdown .menu-btn,
      #exportDropdownMenu .menu-btn,
      #geometryToolsDropdownMenu .menu-btn,
      #moreDropdownMenu .openx-more-tile,
      #moreDropdownMenu .menu-btn{
        background:var(--openx-ui-button)!important;
      }

      /* Page navigation */
      .page-nav button,
      #btnPrevPage,
      #btnNextPage,
      #btnAddPage{
        border-color:var(--openx-ui-border-soft)!important;
      }
      #btnPrevPage:hover:not(:disabled),#btnNextPage:hover:not(:disabled){color:var(--openx-ui-accent)!important}

      /* Simulation UI */
      .sim-modal-content,
      .sim-subject-header,
      .sim-tab-btn,
      .sim-item,
      #sidePanel,
      .sketchfab-card{
        background:var(--openx-ui-gradient)!important;
        border-color:var(--openx-ui-border-soft)!important;
        color:var(--openx-ui-text)!important;
      }
      .sim-subject-header:hover,.sim-tab-btn.active{background:var(--openx-ui-active)!important;color:var(--openx-ui-accent)!important}
      .sim-item:hover{background:var(--openx-ui-active)!important;color:var(--openx-ui-accent)!important}

      /* AI floating window / browser utility */
      .openx-ai-window{--panel-bg:var(--openx-ui-panel-1);--text:var(--openx-ui-text)!important}
      .openx-ai-header{background:linear-gradient(135deg,var(--openx-ui-accent),color-mix(in srgb,var(--openx-ui-accent) 72%,#000))!important}
      .openx-ai-msg.user,.openx-ai-send{background:var(--openx-ui-accent)!important}
      .openx-ai-msg.bot{background:var(--openx-ui-active)!important;color:var(--openx-ui-text)!important}
      .openx-ai-input{background:var(--openx-ui-panel-3)!important;border-color:var(--openx-ui-border-soft)!important;color:var(--openx-ui-text)!important}
      .openx-browser-section,.openx-browser-head,.openx-browser-results,.openx-browser-result-card{border-color:var(--openx-ui-border-soft)!important}

      /* Instant radial hub */
      #openxInstant,
      #openxInstantCore,
      #openxInstantRing,
      .openx-instant-item,
      .openx-instant-panel,
      #openxInstantSettings,
      #openxInstantBrowser{
        --openx-instant-color:var(--openx-ui-accent)!important;
      }
      .openx-instant-item,
      .openx-instant-panel,
      #openxInstantSettings,
      #openxInstantBrowser{
        border-color:var(--openx-ui-border)!important;
        box-shadow:0 10px 26px var(--openx-ui-shadow)!important;
      }
      .openx-instant-item:hover{background:var(--openx-ui-active)!important;color:var(--openx-ui-accent)!important}

      /* Periodic table shell; element category colors remain intact */
      .openx-periodic-header{background:var(--openx-ui-gradient)!important;border-color:var(--openx-ui-border-soft)!important}
      .openx-periodic-title,.openx-periodic-sub{color:var(--openx-ui-text)!important}
      .openx-periodic-close{background:var(--openx-ui-button)!important;border-color:var(--openx-ui-border-soft)!important;color:var(--openx-ui-text)!important}
      .openx-periodic-close:hover{background:var(--openx-ui-active)!important;color:var(--openx-ui-accent)!important}

      /* Preserve danger semantics */
      .openx-clean-theme-card .openx-clean-grid button[data-layout],
      .openx-clean-theme-card .openx-clean-grid button[data-bg]{
        color:var(--openx-ui-text)!important;
        border-color:var(--openx-ui-border-soft)!important;
      }
      #btnDirectExit,
      #btnDirectExit .tool-label,
      .danger,
      .danger:hover{ }

      /* UI palette picker */
      .openx-clean-ui-section{margin-top:28px}
      .openx-clean-ui-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;width:100%}
      .openx-clean-ui-swatch{min-height:48px;padding:7px 6px;display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid var(--openx-ui-border-soft)!important;border-radius:10px;background:var(--openx-ui-button)!important;color:var(--openx-ui-text)!important;font:600 12px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;cursor:pointer;transition:transform .14s ease,border-color .14s ease,box-shadow .14s ease,background .14s ease}
      .openx-clean-ui-swatch:hover{transform:translateY(-1px)}
      .openx-clean-ui-swatch .openx-ui-dot{width:14px;height:14px;flex:0 0 14px;border-radius:50%;background:var(--ui-swatch);border:1px solid rgba(15,23,42,.16);box-shadow:0 1px 4px rgba(0,0,0,.18)}
      .openx-clean-ui-custom{min-height:48px;padding:7px 10px;display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--openx-ui-border-soft)!important;border-radius:10px;background:var(--openx-ui-button)!important;color:var(--openx-ui-text)!important;cursor:pointer;font:600 12px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .openx-clean-ui-custom input{width:30px;height:30px;padding:0;border:0;background:transparent!important;cursor:pointer}
      .openx-clean-ui-preview{margin-top:10px;display:flex;align-items:center;gap:9px;font-size:12px;color:var(--openx-ui-muted)!important}
      .openx-clean-ui-preview-dot{width:13px;height:13px;border-radius:50%;display:inline-block;border:1px solid rgba(15,23,42,.18)}
      @media (max-width:620px){.openx-clean-ui-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    `;
    document.head.appendChild(style);
  }

  function normalizeUIColor(value){
    return /^#[0-9a-f]{6}$/i.test(String(value||'')) ? String(value) : '#5d35ff';
  }
  function hexToRgb(hex){
    const m=normalizeUIColor(hex).slice(1).match(/../g).map(v=>parseInt(v,16));
    return {r:m[0],g:m[1],b:m[2]};
  }
  function mixColor(a,b,amount){
    const x=hexToRgb(a), y=hexToRgb(b), t=Math.max(0,Math.min(1,amount));
    const c=[0,1,2].map(k=>Math.round(x[['r','g','b'][k]]*(1-t)+y[['r','g','b'][k]]*t));
    return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  function uiRgba(hex,alpha){
    const m=normalizeUIColor(hex).slice(1).match(/../g);
    return 'rgba('+parseInt(m[0],16)+','+parseInt(m[1],16)+','+parseInt(m[2],16)+','+alpha+')';
  }
  function rgbToHue({r,g,b}){
    r/=255; g/=255; b/=255;
    const max=Math.max(r,g,b), min=Math.min(r,g,b), d=max-min;
    let h=0;
    if(d===0) h=0;
    else if(max===r) h=((g-b)/d)%6;
    else if(max===g) h=(b-r)/d+2;
    else h=(r-g)/d+4;
    h=Math.round(h*60);
    if(h<0) h+=360;
    return h;
  }
  // Capture the original icon color before the UI palette is applied.
  // UI Color changes surfaces/controls, never the existing icon appearance.
  function freezeOriginalIconColors(){
    if(document.documentElement.dataset.openxIconsFrozen === '1') return;
    const selectors = [
      '.toolbar-container .tool svg',
      '#stylus-popover .tool svg',
      '#shapes-popover .tool svg',
      '#eraser-popover .tool svg',
      '.dropdown-menu button svg',
      '.popover button svg',
      '.horizontal-popover button svg',
      '.openx-more-menu button svg',
      '.openx-more-subpanel button svg',
      '.openx-stylus-panel button svg',
      '.openx-float-window button svg',
      '.openx-instant-item svg',
      '.openx-more-icon'
    ].join(',');
    document.querySelectorAll(selectors).forEach(el=>{
      const cs=getComputedStyle(el);
      const c=cs.color;
      if(c && c !== 'rgba(0, 0, 0, 0)') el.style.setProperty('color',c,'important');
    });
    document.documentElement.dataset.openxIconsFrozen='1';
  }

  function applyUIColor(color){
    color=normalizeUIColor(color);
    const root=document.documentElement;

    /* Build a DARK full-interface palette from the selected hue.
       The original OpenX chrome is dark, so UI Color changes the hue of the
       whole chrome while preserving the existing dark visual character.
       The canvas/background theme remains completely independent. */
    const base=h=>h;
    const panel1=`hsl(${rgbToHue(hexToRgb(color))}, 30%, 11%)`;
    const panel2=`hsl(${rgbToHue(hexToRgb(color))}, 34%, 15%)`;
    const panel3=`hsl(${rgbToHue(hexToRgb(color))}, 26%, 9%)`;
    const button=`hsl(${rgbToHue(hexToRgb(color))}, 34%, 17%)`;
    const hover=`hsl(${rgbToHue(hexToRgb(color))}, 50%, 22%)`;
    const active=`hsl(${rgbToHue(hexToRgb(color))}, 62%, 27%)`;
    const border=`hsl(${rgbToHue(hexToRgb(color))}, 62%, 31%)`;
    const borderSoft=`hsl(${rgbToHue(hexToRgb(color))}, 42%, 23%)`;
    const soft=uiRgba(color,.16);
    const shadow=uiRgba(color,.34);

    root.style.setProperty('--openx-ui-accent',color,'important');
    root.style.setProperty('--openx-ui-strong',color,'important');
    root.style.setProperty('--openx-ui-panel-1',panel1,'important');
    root.style.setProperty('--openx-ui-panel-2',panel2,'important');
    root.style.setProperty('--openx-ui-panel-3',panel3,'important');
    root.style.setProperty('--openx-ui-button',button,'important');
    root.style.setProperty('--openx-ui-hover',hover,'important');
    root.style.setProperty('--openx-ui-active',active,'important');
    root.style.setProperty('--openx-ui-border',border,'important');
    root.style.setProperty('--openx-ui-border-soft',borderSoft,'important');
    root.style.setProperty('--openx-ui-text','#f8fafc','important');
    // Icon color variables are intentionally NOT changed by UI Color.
    root.style.setProperty('--openx-ui-muted','hsl('+rgbToHue(hexToRgb(color))+',18%,68%)','important');
    root.style.setProperty('--openx-ui-soft',soft,'important');
    root.style.setProperty('--openx-ui-shadow',shadow,'important');
    root.style.setProperty('--openx-ui-gradient',`linear-gradient(145deg,${panel1},${panel2})`,'important');

    /* These are UI chrome variables. The board's currentBgColor and
       currentBgPattern are deliberately left unchanged. */
    root.style.setProperty('--tb-bg',`linear-gradient(145deg,${panel1},${panel2})`,'important');
    root.style.setProperty('--tb-border',border,'important');
    root.style.setProperty('--tb-text','#f8fafc','important');
    root.style.setProperty('--tb-hover',`linear-gradient(145deg,${hover},${panel2})`,'important');
    root.style.setProperty('--panel-bg',panel1,'important');
    root.style.setProperty('--text','#f8fafc','important');

    root.dataset.openxUiColor=color;
    document.documentElement.classList.add('openx-ui-color-active');

    document.querySelectorAll('#openxCleanUIColor .openx-clean-ui-swatch').forEach(btn=>{
      btn.classList.toggle('selected',normalizeUIColor(btn.dataset.uiColor)===color);
    });
    const custom=document.getElementById('openxCleanThemeUIColor');
    if(custom) custom.value=color;
    const dot=document.getElementById('openxCleanUIColorPreviewDot');
    const label=document.getElementById('openxCleanUIColorPreviewText');
    if(dot){dot.style.background=color;dot.style.boxShadow='0 0 0 4px '+soft+',0 0 14px '+shadow;}
    if(label) label.textContent='Interface color: '+color.toUpperCase();
  }

  function ready(){
    ensureUIColorStyles();
    // Freeze the existing icon appearance BEFORE applying the selected UI palette.
    freezeOriginalIconColors();
    try { applyUIColor(normalizeUIColor(localStorage.getItem('openx-ui-color') || '#5d35ff')); } catch(_) { applyUIColor('#5d35ff'); }
    // Remove old UI if present, then create fresh UI.
    ['openxMenuFlyout','openxThemeModal','openxCleanFlyout','openxCleanThemeModal'].forEach(id => {
      const el=$(id); if(el) el.remove();
    });

    const fly=document.createElement('div');
    fly.id='openxCleanFlyout'; fly.className='openx-clean-flyout hidden';
    fly.innerHTML='<div class="openx-clean-head"><span id="openxCleanFlyTitle"></span><button type="button" id="openxCleanFlyClose">×</button></div><div id="openxCleanFlyOptions" class="openx-clean-options"></div>';
    document.body.appendChild(fly);

    const modal=document.createElement('div');
    modal.id='openxCleanThemeModal'; modal.className='openx-clean-modal hidden';
    modal.innerHTML=`<div class="openx-clean-theme-card" role="dialog" aria-modal="true">
      <div class="openx-clean-theme-head"><b>🎨 Theme</b><button type="button" id="openxCleanThemeClose">×</button></div>
      <div class="openx-clean-theme-body">
        <div class="openx-clean-label">Layout</div>
        <div class="openx-clean-grid" id="openxCleanLayouts">
          <button type="button" data-layout="plain">Plain</button><button type="button" data-layout="grid">Grid</button><button type="button" data-layout="lines">Lines</button>
        </div>
        <div class="openx-clean-label">Background</div>
        <div class="openx-clean-grid" id="openxCleanColors">
          <button type="button" data-bg="#ffffff" style="background:#fff;color:#111">White</button><button type="button" data-bg="#f8fafc" style="background:#f8fafc;color:#111">Light</button><button type="button" data-bg="#121212">Dark</button><button type="button" data-bg="#0f172a">Navy</button>
        </div>
        <div class="openx-clean-custom"><span>Custom color</span><input id="openxCleanCustomColor" type="color" value="#ffffff"></div>

        <div class="openx-clean-ui-section" id="openxCleanUIColor">
          <div class="openx-clean-label">UI Color</div>
          <div class="openx-clean-ui-grid" role="group" aria-label="Choose interface color">
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#5d35ff" style="--ui-swatch:#5d35ff" title="Purple"><span class="openx-ui-dot"></span><span>Purple</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#2563eb" style="--ui-swatch:#2563eb" title="Blue"><span class="openx-ui-dot"></span><span>Blue</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#0891b2" style="--ui-swatch:#0891b2" title="Cyan"><span class="openx-ui-dot"></span><span>Cyan</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#0f766e" style="--ui-swatch:#0f766e" title="Teal"><span class="openx-ui-dot"></span><span>Teal</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#16a34a" style="--ui-swatch:#16a34a" title="Green"><span class="openx-ui-dot"></span><span>Green</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#f59e0b" style="--ui-swatch:#f59e0b" title="Amber"><span class="openx-ui-dot"></span><span>Amber</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#ea580c" style="--ui-swatch:#ea580c" title="Orange"><span class="openx-ui-dot"></span><span>Orange</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#db2777" style="--ui-swatch:#db2777" title="Pink"><span class="openx-ui-dot"></span><span>Pink</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#dc2626" style="--ui-swatch:#dc2626" title="Red"><span class="openx-ui-dot"></span><span>Red</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#64748b" style="--ui-swatch:#64748b" title="Slate"><span class="openx-ui-dot"></span><span>Slate</span></button>
            <label class="openx-clean-ui-custom" title="Custom UI color"><span>Custom</span><input id="openxCleanThemeUIColor" type="color" value="#5d35ff" aria-label="Custom UI color"></label>
          </div>
          <div class="openx-clean-ui-preview"><span class="openx-clean-ui-preview-dot" id="openxCleanUIColorPreviewDot"></span><span id="openxCleanUIColorPreviewText">Interface color: #5D35FF</span></div>
        </div>
      </div>
      <div class="openx-clean-theme-foot"><button type="button" id="openxCleanThemeCancel">Cancel</button><button type="button" id="openxCleanThemeApply">Apply</button></div>
    </div>`;
    document.body.appendChild(modal);

    const title=$('openxCleanFlyTitle'), opts=$('openxCleanFlyOptions');
    let mode=null, pendingLayout=null, pendingBg=null, pendingUIColor=null, uiColorSnapshot=null;
    const uiStorageKey='openx-ui-color';
    const importItems=[['🖼 Image','image'],['📄 PDF','pdf'],['📊 PPT','ppt'],['🎬 Video','video'],['📓 Notebook','notebook']];
    const exportItems=[['🖼 Image','image'],['📄 PDF','pdf'],['📊 PPT','ppt'],['📝 Editable PDF','editable-pdf']];

    function closeFly(){fly.classList.add('hidden');mode=null;}
    function openFly(kind,anchor){
      mode=kind; title.textContent=kind==='import'?'📥 Import':'📤 Export';
      const list=kind==='import'?importItems:exportItems;
      opts.innerHTML='';
      list.forEach(([label,type])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.type=type;opts.appendChild(b);});
      const r=anchor.getBoundingClientRect();
      fly.style.left=Math.min(window.innerWidth-260,Math.max(8,r.right+8))+'px';
      fly.style.top=Math.min(window.innerHeight-300,Math.max(8,r.top))+'px';
      fly.classList.remove('hidden');
    }
    function closeTheme(restoreUIColor=false){
      if(restoreUIColor && uiColorSnapshot) applyUIColor(uiColorSnapshot);
      modal.classList.add('hidden');
    }
    function openTheme(){
      pendingLayout=localStorage.getItem('smartboard_bgPattern')||'plain';
      pendingBg=localStorage.getItem('smartboard_bgColor')||'#ffffff';
      try{pendingUIColor=normalizeUIColor(localStorage.getItem(uiStorageKey)||document.documentElement.dataset.openxUiColor||'#5d35ff');}
      catch(_){pendingUIColor='#5d35ff';}
      uiColorSnapshot=pendingUIColor;
      $('openxCleanCustomColor').value=/^#[0-9a-f]{6}$/i.test(pendingBg)?pendingBg:'#ffffff';
      refreshTheme(); modal.classList.remove('hidden');
    }
    function refreshTheme(){
      document.querySelectorAll('#openxCleanLayouts button').forEach(b=>b.classList.toggle('selected',b.dataset.layout===pendingLayout));
      document.querySelectorAll('#openxCleanColors button').forEach(b=>b.classList.toggle('selected',b.dataset.bg.toLowerCase()===String(pendingBg).toLowerCase()));
      document.querySelectorAll('#openxCleanUIColor .openx-clean-ui-swatch').forEach(b=>b.classList.toggle('selected',normalizeUIColor(b.dataset.uiColor)===normalizeUIColor(pendingUIColor)));
      applyUIColor(normalizeUIColor(pendingUIColor||'#5d35ff'));
    }

    // Clone only the three main buttons: this deletes all old click listeners.
    ['openxImportMenuBtn','openxExportMenuBtn','openxThemeMenuBtn'].forEach(id=>{
      const old=$(id); if(!old) return;
      const clean=old.cloneNode(true); old.replaceWith(clean);
      clean.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();
        if(id==='openxImportMenuBtn') openFly('import',clean);
        else if(id==='openxExportMenuBtn') openFly('export',clean);
        else openTheme();
      });
    });

    opts.addEventListener('click', e => {
      const b = e.target.closest('button[data-type]'); 
      if(!b) return;
      const type = b.dataset.type;
      const selectedMode = mode;
      closeFly();

      if (selectedMode === 'import') {
        // IMPORT FIX: Directly click the hidden file inputs correctly
        const map = {
          image: 'imageInput', 
          pdf: 'pdfImportInput', 
          ppt: 'pptImportInput', 
          video: 'videoImportInput', 
          notebook: 'projectInput'
        };
        const inputId = map[type];
        if (inputId && document.getElementById(inputId)) {
            document.getElementById(inputId).click();
        }
      } else {
        // EXPORT FIX: Directly trigger the functions that already exist in your app.js
        if (type === 'pdf' || type === 'editable-pdf') {
            document.getElementById('btnExportPDF')?.click();
        } else if (type === 'image') {
            if (typeof exportImages === 'function') {
                exportImages();
            } else {
                alert("Export image function is loading, please try again.");
            }
        } else if (type === 'ppt') {
            if (typeof exportPpt === 'function') {
                exportPpt();
            } else {
                alert("PPT Export library is loading.");
            }
        }
      }
    });
    
    $('openxCleanFlyClose').onclick=closeFly;
    $('openxCleanThemeClose').onclick=()=>closeTheme(true);
    $('openxCleanThemeCancel').onclick=()=>closeTheme(true);
    modal.addEventListener('click',e=>{if(e.target===modal)closeTheme(true);});
    $('openxCleanLayouts').addEventListener('click',e=>{const b=e.target.closest('button[data-layout]');if(b){pendingLayout=b.dataset.layout;refreshTheme();}});
    $('openxCleanColors').addEventListener('click',e=>{const b=e.target.closest('button[data-bg]');if(b){pendingBg=b.dataset.bg;refreshTheme();}});
    $('openxCleanCustomColor').addEventListener('input',e=>{pendingBg=e.target.value;refreshTheme();});
    $('openxCleanUIColor').addEventListener('click',e=>{
      const b=e.target.closest('button[data-ui-color]');
      if(!b) return;
      pendingUIColor=normalizeUIColor(b.dataset.uiColor);
      applyUIColor(pendingUIColor);
      refreshTheme();
    });
    $('openxCleanThemeUIColor').addEventListener('input',e=>{
      pendingUIColor=normalizeUIColor(e.target.value);
      applyUIColor(pendingUIColor);
      refreshTheme();
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && !modal.classList.contains('hidden')) closeTheme(true);
    });
    $('openxCleanThemeApply').onclick=()=>{
      try{
        localStorage.setItem('smartboard_bgPattern',pendingLayout||'plain');
        localStorage.setItem('smartboard_bgColor',pendingBg||'#ffffff');
        if(typeof currentBgPattern!=='undefined') currentBgPattern=pendingLayout||'plain';
        if(typeof currentBgColor!=='undefined') currentBgColor=pendingBg||'#ffffff';
        // Existing canvas theme logic is unchanged.
        if(typeof updateTheme==='function') updateTheme(pendingBg||'#ffffff');
        const chosenUI=normalizeUIColor(pendingUIColor||'#5d35ff');
        localStorage.setItem(uiStorageKey,chosenUI);
        uiColorSnapshot=chosenUI;
        // updateTheme owns canvas-derived toolbar variables, so apply the
        // interface accent again after it runs. --tb-bg remains untouched.
        applyUIColor(chosenUI);
        if(typeof redrawBoard==='function') redrawBoard();
      }catch(err){console.error('Theme apply error',err);}
      closeTheme();
    };
    document.addEventListener('click',e=>{if(!fly.contains(e.target)&&!e.target.closest('#openxImportMenuBtn,#openxExportMenuBtn'))closeFly();});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();




