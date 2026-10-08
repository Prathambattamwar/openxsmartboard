// OPENX SPLIT PART: app-13-import-export-clean.js

// Clean import/export/theme rebuild

// =========================================================
// OPENX IMPORT / EXPORT / THEME — CLEAN REBUILD
// Old V3 UI logic removed. Buttons are cloned to remove old listeners.
// =========================================================
(() => {
  const $ = id => document.getElementById(id);
  function ensureUIColorStyles(){
    if(document.getElementById('openxCleanUIColorStyles')) return;
    const style=document.createElement('style');
    style.id='openxCleanUIColorStyles';
    style.textContent=`
      /*
       * OPENX UI COLOR ENGINE
       * The selected color controls interface surfaces, borders, hover,
       * active states and primary actions. The board/canvas theme is untouched.
       * No SVG/icon fill/stroke rules are defined here.
       */
      :root{
        --openx-ui-accent:#5d35ff;
        --openx-ui-rgb:93,53,255;
        --ui-accent:#5d35ff;
        --ui-accent-hover:rgba(93,53,255,.18);
        --ui-accent-soft:rgba(93,53,255,.12);
        --ui-accent-border:rgba(93,53,255,.52);
        --ui-accent-shadow:rgba(93,53,255,.30);
        --ui-accent-text:#5d35ff;
        --tb-border:rgba(93,53,255,.36);
        --tb-hover:rgba(93,53,255,.16);
        --tb-active:#5d35ff;
        --openx-ui-icon-color:#ffffff;
        --openx-ui-icon-rgb:255,255,255;
      }

      .openx-clean-ui-section{margin-top:28px}
      .openx-clean-ui-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;width:100%}
      .openx-clean-ui-swatch{
        min-height:48px;padding:7px 6px;display:flex;align-items:center;justify-content:center;gap:7px;
        border:1px solid #d7deea;border-radius:10px;background:#f8fafc;color:#0f172a;
        font:600 12px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
        cursor:pointer;transition:transform .14s ease,border-color .14s ease,box-shadow .14s ease
      }
      .openx-clean-ui-swatch:hover,.openx-clean-icon-swatch:hover{transform:translateY(-1px)}
      .openx-clean-ui-swatch.selected{
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 0 0 2px rgba(var(--openx-ui-rgb),.14),0 0 18px rgba(var(--openx-ui-rgb),.18)!important;
        background:#fff!important
      }
      .openx-clean-icon-swatch{
        min-height:48px;padding:7px 6px;display:flex;align-items:center;justify-content:center;gap:7px;
        border:1px solid #d7deea;border-radius:10px;background:#f8fafc;color:#0f172a;
        font:600 12px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
        cursor:pointer;transition:transform .14s ease,border-color .14s ease,box-shadow .14s ease
      }
      .openx-clean-icon-swatch.selected{
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 0 0 2px rgba(var(--openx-ui-rgb),.14),0 0 18px rgba(var(--openx-ui-rgb),.18)!important;
      }
      .openx-clean-icon-swatch .openx-ui-dot{background:var(--icon-swatch)}
      .openx-clean-ui-swatch .openx-ui-dot{
        width:14px;height:14px;flex:0 0 14px;border-radius:50%;background:var(--ui-swatch);
        border:1px solid rgba(15,23,42,.16);box-shadow:0 1px 4px rgba(0,0,0,.18)
      }
      .openx-clean-ui-custom{
        min-height:48px;padding:7px 10px;display:flex;align-items:center;justify-content:center;gap:8px;
        border:1px solid #d7deea;border-radius:10px;background:#fff;color:#0f172a;cursor:pointer;
        font:600 12px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif
      }
      .openx-clean-ui-custom input{width:30px;height:30px;padding:0;border:0;background:transparent;cursor:pointer}
      .openx-clean-ui-preview{margin-top:10px;display:flex;align-items:center;gap:9px;font-size:12px;color:#64748b}
      .openx-clean-ui-preview-dot{width:13px;height:13px;border-radius:50%;display:inline-block;border:1px solid rgba(15,23,42,.18)}

      /* Main dark-glass interface surfaces. */
      html.openx-ui-color-active .toolbar-container,
      html.openx-ui-color-active .popover,
      html.openx-ui-color-active .dropdown-menu,
      html.openx-ui-color-active .page-card,
      html.openx-ui-color-active .sim-modal-content,
      html.openx-ui-color-active .profile-modal-content,
      html.openx-ui-color-active .openx-clean-flyout,
      html.openx-ui-color-active .openx-clean-theme-card,
      html.openx-ui-color-active .openx-float-window,
      html.openx-ui-color-active .openx-ai-window,
      html.openx-ui-color-active .openx-more-menu,
      html.openx-ui-color-active .openx-more-subpanel,
      html.openx-ui-color-active .openx-submenu,
      html.openx-ui-color-active .openx-stylus-panel,
      html.openx-ui-color-active .openx-periodic-panel,
      html.openx-ui-color-active #mainMenuDropdown,
      html.openx-ui-color-active #moreDropdownMenu,
      html.openx-ui-color-active #exportDropdownMenu,
      html.openx-ui-color-active #geometryToolsDropdownMenu,
      html.openx-ui-color-active #stylus-popover,
      html.openx-ui-color-active #shapes-popover,
      html.openx-ui-color-active #eraser-popover,
      html.openx-ui-color-active #openxInstantSettings,
      html.openx-ui-color-active #openxInstantBrowser{
        background:var(--tb-bg)!important;
        border-color:rgba(var(--openx-ui-rgb),.42)!important;
        box-shadow:
          0 16px 38px rgba(0,0,0,.34),
          inset 0 1px 0 rgba(255,255,255,.05),
          0 0 22px rgba(var(--openx-ui-rgb),.10)!important;
      }

      /* Secondary interface controls/tiles. */
      html.openx-ui-color-active .dropdown-menu button,
      html.openx-ui-color-active .popover button,
      html.openx-ui-color-active .horizontal-popover button,
      html.openx-ui-color-active .openx-more-menu button,
      html.openx-ui-color-active .openx-more-subpanel button,
      html.openx-ui-color-active .openx-stylus-panel button,
      html.openx-ui-color-active .openx-float-window button,
      html.openx-ui-color-active .openx-ai-window .openx-ai-controls button,
      html.openx-ui-color-active .page-nav button,
      html.openx-ui-color-active .sim-tab-btn,
      html.openx-ui-color-active .sim-item,
      html.openx-ui-color-active .sim-subject-header,
      html.openx-ui-color-active .openx-panel-tool,
      html.openx-ui-color-active .openx-browser-home,
      html.openx-ui-color-active .openx-browser-result-card,
      html.openx-ui-color-active .openx-map-toolbar button{
        background:
          linear-gradient(180deg,rgba(var(--openx-ui-rgb),.10),rgba(var(--openx-ui-rgb),.035)),
          rgba(18,24,38,.92)!important;
        border-color:rgba(var(--openx-ui-rgb),.25)!important;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.035),0 5px 16px rgba(0,0,0,.18)!important;
      }

      /* Hover/active/selected state. */
      html.openx-ui-color-active .dropdown-menu button:hover,
      html.openx-ui-color-active .popover button:hover,
      html.openx-ui-color-active .horizontal-popover button:hover,
      html.openx-ui-color-active .openx-more-menu button:hover,
      html.openx-ui-color-active .openx-more-subpanel button:hover,
      html.openx-ui-color-active .openx-stylus-panel button:hover,
      html.openx-ui-color-active .openx-float-window button:hover,
      html.openx-ui-color-active .page-nav button:hover:not(:disabled),
      html.openx-ui-color-active .sim-tab-btn.active,
      html.openx-ui-color-active .sim-item:hover,
      html.openx-ui-color-active .openx-panel-tool:hover,
      html.openx-ui-color-active .openx-map-toolbar button:hover{
        background:
          linear-gradient(180deg,rgba(var(--openx-ui-rgb),.30),rgba(var(--openx-ui-rgb),.12)),
          rgba(18,24,38,.94)!important;
        border-color:var(--openx-ui-accent)!important;
        box-shadow:
          inset 0 0 0 1px rgba(var(--openx-ui-rgb),.22),
          0 0 18px rgba(var(--openx-ui-rgb),.16)!important;
      }

      /* TOOLBAR BUTTONS: no dark fill behind the icon.
       * The toolbar itself remains themed; only the individual .tool button
       * stays transparent. The .icon-box provides the visible icon surface.
       */
      html.openx-ui-color-active .toolbar-container .tool,
      html.openx-ui-color-active .toolbar-container .tool:hover,
      html.openx-ui-color-active .toolbar-container .tool.active,
      html.openx-ui-color-active .toolbar-container .tool.selected,
      html.openx-ui-color-active .toolbar-container .tool:focus,
      html.openx-ui-color-active .toolbar-container .tool:active{
        background:transparent!important;
        border-color:transparent!important;
        box-shadow:none!important;
      }

      /* Primary actions use the exact selected color. */
      html.openx-ui-color-active #openxCleanThemeApply,
      html.openx-ui-color-active #openxThemeApply,
      html.openx-ui-color-active .openx-primary-action,
      html.openx-ui-color-active .openx-ai-send,
      html.openx-ui-color-active .openx-ai-msg.user,
      html.openx-ui-color-active #searchBtn,
      html.openx-ui-color-active #btnExportPDF,
      html.openx-ui-color-active .openx-map-toolbar button.primary,
      html.openx-ui-color-active .openx-float-keypad .eq{
        background:linear-gradient(145deg,var(--openx-ui-accent),rgba(var(--openx-ui-rgb),.78))!important;
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 8px 22px rgba(var(--openx-ui-rgb),.28)!important;
      }

      /* Accent elements that were hard-coded to blue/purple. */
      html.openx-ui-color-active .openx-mindmap-root,
      html.openx-ui-color-active .openx-mindmap-handle,
      html.openx-ui-color-active .openx-update-now{
        background:linear-gradient(145deg,var(--openx-ui-accent),rgba(var(--openx-ui-rgb),.76))!important;
        border-color:var(--openx-ui-accent)!important;
      }
      html.openx-ui-color-active .openx-mindmap-node.is-selected{
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 0 0 3px rgba(var(--openx-ui-rgb),.28),0 10px 25px rgba(15,23,42,.22)!important;
      }
      html.openx-ui-color-active .sim-item::before{color:var(--openx-ui-accent)!important}
      html.openx-ui-color-active .sketchfab-card:hover{border-color:var(--openx-ui-accent)!important}

      /* UNIFIED ICON BUTTON BACKGROUNDS
       * Every toolbar icon container uses exactly the same theme-derived
       * background. The SVG/icon artwork itself is intentionally NOT recolored.
       */
      html.openx-ui-color-active .neon-toolbar .tool .icon-box,
      html.openx-ui-color-active .toolbar-profile-left .icon-box,
      html.openx-ui-color-active .toolbar-bottom .icon-box,
      html.openx-ui-color-active .toolbar-right .icon-box{
        background:var(--openx-ui-icon-bg)!important;
        border:1px solid rgba(var(--openx-ui-rgb),.78)!important;
        box-shadow:
          inset 0 1px 1px rgba(255,255,255,.18),
          0 5px 14px rgba(var(--openx-ui-rgb),.22)!important;
      }

      /* Active state keeps the SAME fill as every other icon button.
       * Selection is shown through the accent border/glow only.
       */
      html.openx-ui-color-active .neon-toolbar .tool.active .icon-box{
        background:var(--openx-ui-icon-bg)!important;
        border-color:var(--openx-ui-accent)!important;
        box-shadow:
          0 0 0 1px rgba(var(--openx-ui-rgb),.18),
          0 8px 20px rgba(var(--openx-ui-rgb),.30),
          inset 0 2px 4px rgba(255,255,255,.22)!important;
      }

      /* ICON COLOR: independently control the artwork color without changing
       * button/icon-box backgrounds. */
      html.openx-ui-color-active .toolbar-container .tool{
        color:var(--openx-ui-icon-color)!important;
      }
      html.openx-ui-color-active .toolbar-container .tool > .icon-box > svg,
      html.openx-ui-color-active .toolbar-container .tool > svg{
        stroke:var(--openx-ui-icon-color)!important;
      }
      html.openx-ui-color-active .toolbar-container .tool > .icon-box > svg *{
        stroke:var(--openx-ui-icon-color)!important;
      }
      /* Profile is a filled glyph, so recolor its fill instead of its stroke. */
      html.openx-ui-color-active #btnOpenProfile .icon-box > svg,
      html.openx-ui-color-active #btnOpenProfile .icon-box > svg *{
        fill:var(--openx-ui-icon-color)!important;
        stroke:none!important;
      }
      /* Existing SVG/CSS icon artwork that uses currentColor follows the same value. */
      html.openx-ui-color-active .toolbar-container .tool .openx-new-icon{
        color:var(--openx-ui-icon-color)!important;
      }
      html.openx-ui-color-active .toolbar-container .tool .openx-new-icon *{
        stroke:var(--openx-ui-icon-color)!important;
        fill:currentColor!important;
      }

      /* Keep icon controls (range/checkbox) in sync with the UI accent, not the icon color. */
      html.openx-ui-color-active input[type="range"],
      html.openx-ui-color-active input[type="checkbox"]{accent-color:var(--openx-ui-accent)!important}
      html.openx-ui-color-active input[type="range"]::-webkit-slider-thumb{border-color:var(--openx-ui-accent)!important}
      html.openx-ui-color-active input[type="range"]::-moz-range-thumb{border-color:var(--openx-ui-accent)!important}

      /* ================================================================
       * CLEAN THEME DIALOG
       * ================================================================ */
      .openx-clean-modal{
        position:fixed!important;inset:0!important;padding:20px!important;
        display:flex!important;align-items:center!important;justify-content:center!important;
        background:rgba(2,6,23,.52)!important;
        backdrop-filter:blur(7px)!important;-webkit-backdrop-filter:blur(7px)!important;
        z-index:2147483647!important;
      }
      .openx-clean-modal.hidden{display:none!important}
      .openx-clean-theme-card{
        width:min(520px,96vw)!important;max-height:min(90vh,760px)!important;
        display:flex!important;flex-direction:column!important;
        overflow:hidden!important;position:relative!important;
        background:rgba(15,23,42,.98)!important;
        color:#f8fafc!important;
        border:1px solid rgba(var(--openx-ui-rgb),.34)!important;
        border-top:3px solid var(--openx-ui-accent)!important;
        border-radius:20px!important;
        box-shadow:0 30px 90px rgba(0,0,0,.48),0 0 45px rgba(var(--openx-ui-rgb),.12)!important;
      }
      .openx-clean-theme-head{
        min-height:64px!important;padding:0 18px 0 22px!important;
        display:flex!important;align-items:center!important;justify-content:space-between!important;
        border-bottom:1px solid rgba(148,163,184,.15)!important;
        background:linear-gradient(180deg,rgba(var(--openx-ui-rgb),.10),transparent)!important;
        font-size:18px!important;
      }
      .openx-clean-theme-head b{font-size:18px!important;font-weight:800!important;letter-spacing:-.2px!important}
      .openx-clean-theme-head button{
        width:34px!important;height:34px!important;border-radius:10px!important;
        border:1px solid rgba(148,163,184,.18)!important;
        background:rgba(148,163,184,.08)!important;color:#f8fafc!important;
        font-size:22px!important;line-height:1!important;cursor:pointer!important;
        transition:background .15s ease,border-color .15s ease,transform .15s ease!important;
      }
      .openx-clean-theme-head button:hover{
        background:rgba(var(--openx-ui-rgb),.20)!important;
        border-color:rgba(var(--openx-ui-rgb),.55)!important;
        transform:scale(1.03)!important;
      }
      .openx-clean-theme-body{
        padding:20px 22px!important;overflow:auto!important;min-height:0!important;
      }
      .openx-clean-label{
        margin:0 0 10px!important;font-size:12px!important;
        font-weight:800!important;letter-spacing:.08em!important;text-transform:uppercase!important;
        color:#cbd5e1!important;
      }
      .openx-clean-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important}
      .openx-clean-grid button{
        min-height:48px!important;padding:10px 12px!important;
        border:1px solid rgba(148,163,184,.22)!important;border-radius:12px!important;
        background:rgba(30,41,59,.72)!important;color:#f8fafc!important;
        font-weight:750!important;cursor:pointer!important;
        transition:transform .14s ease,background .14s ease,border-color .14s ease,box-shadow .14s ease!important;
      }
      .openx-clean-grid button:hover{
        transform:translateY(-1px)!important;
        background:rgba(var(--openx-ui-rgb),.12)!important;
        border-color:rgba(var(--openx-ui-rgb),.45)!important;
      }
      .openx-clean-grid button.selected{
        outline:2px solid var(--openx-ui-accent)!important;outline-offset:1px!important;
        border-color:var(--openx-ui-accent)!important;
        background:linear-gradient(180deg,rgba(var(--openx-ui-rgb),.28),rgba(var(--openx-ui-rgb),.14))!important;
        box-shadow:0 0 20px rgba(var(--openx-ui-rgb),.12)!important;
      }
      .openx-clean-custom{
        min-height:52px!important;margin-top:10px!important;padding:9px 11px!important;
        border:1px solid rgba(148,163,184,.20)!important;border-radius:12px!important;
        background:rgba(30,41,59,.56)!important;color:#e2e8f0!important;
      }
      .openx-clean-custom input{
        width:54px!important;height:34px!important;padding:2px!important;
        border:1px solid rgba(148,163,184,.20)!important;border-radius:9px!important;
        background:rgba(2,6,23,.35)!important;cursor:pointer!important;
      }
      .openx-clean-ui-section{
        margin-top:22px!important;padding-top:20px!important;
        border-top:1px solid rgba(148,163,184,.15)!important;
      }
      .openx-clean-ui-grid{
        display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:9px!important;
      }
      .openx-clean-ui-swatch,.openx-clean-icon-swatch,.openx-clean-ui-custom{
        min-height:52px!important;height:52px!important;width:100%!important;
        position:relative!important;overflow:hidden!important;
        border:1px solid rgba(255,255,255,.20)!important;border-radius:14px!important;
        cursor:pointer!important;
        background:var(--ui-swatch,var(--icon-swatch,rgba(30,41,59,.72)))!important;color:#fff!important;
        display:flex!important;align-items:flex-end!important;justify-content:flex-start!important;
        padding:8px 9px!important;
        font:800 11px/1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important;
        letter-spacing:.1px!important;text-shadow:0 1px 2px rgba(0,0,0,.45)!important;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -8px 18px rgba(0,0,0,.10),0 5px 14px rgba(0,0,0,.16)!important;
        transform:translateY(0) scale(1)!important;
        transition:transform .16s cubic-bezier(.2,.75,.25,1),border-color .16s ease,box-shadow .16s ease,filter .16s ease!important;
      }
      .openx-clean-ui-swatch::before,.openx-clean-icon-swatch::before,.openx-clean-ui-custom::before{
        content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;
        background:linear-gradient(135deg,rgba(255,255,255,.22),transparent 34%,rgba(255,255,255,.04) 62%,rgba(0,0,0,.15))!important;
        opacity:.9!important;
      }
      .openx-clean-ui-swatch::after,.openx-clean-icon-swatch::after{
        content:""!important;position:absolute!important;left:9px!important;right:9px!important;top:8px!important;height:1px!important;
        background:rgba(255,255,255,.38)!important;border-radius:99px!important;opacity:.45!important;
      }
      .openx-clean-ui-swatch .openx-ui-dot,.openx-clean-icon-swatch .openx-ui-dot{
        width:11px!important;height:11px!important;flex:0 0 11px!important;border-radius:50%!important;
        position:relative!important;z-index:2!important;background:var(--ui-swatch,var(--icon-swatch))!important;
        border:1px solid rgba(255,255,255,.72)!important;box-shadow:0 0 0 2px rgba(255,255,255,.12),0 2px 5px rgba(0,0,0,.26)!important;
      }
      .openx-clean-ui-swatch span:last-child,.openx-clean-icon-swatch span:last-child,.openx-clean-ui-custom span{
        position:relative!important;z-index:2!important;margin-left:5px!important;
      }
      .openx-clean-ui-swatch:hover,.openx-clean-icon-swatch:hover,.openx-clean-ui-custom:hover{
        transform:translateY(-2px) scale(1.015)!important;border-color:rgba(255,255,255,.50)!important;
        filter:saturate(1.06) brightness(1.03)!important;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 0 -8px 18px rgba(0,0,0,.08),0 9px 20px rgba(0,0,0,.22)!important;
      }
      .openx-clean-ui-swatch:active,.openx-clean-icon-swatch:active,.openx-clean-ui-custom:active{
        transform:translateY(0) scale(.985)!important;
      }
      .openx-clean-ui-swatch.selected,.openx-clean-icon-swatch.selected,.openx-clean-ui-custom.selected{
        outline:2px solid var(--openx-ui-accent)!important;outline-offset:2px!important;
        border-color:rgba(255,255,255,.92)!important;
        box-shadow:0 0 0 1px rgba(255,255,255,.22),0 0 0 4px rgba(var(--openx-ui-rgb),.11),0 10px 24px rgba(var(--openx-ui-rgb),.24)!important;
      }
      .openx-clean-ui-custom{
        align-items:center!important;justify-content:center!important;padding:0!important;
        background:linear-gradient(135deg,#ff5f6d 0%,#ffc371 24%,#47cf73 48%,#5d8bff 72%,#a855f7 100%)!important;
        font-size:12px!important;
      }
      .openx-clean-ui-custom::before{
        background:linear-gradient(135deg,rgba(255,255,255,.30),transparent 36%,rgba(0,0,0,.10))!important;
      }
      .openx-clean-ui-custom input{
        position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
        opacity:0!important;cursor:pointer!important;pointer-events:none!important;
      }
      .openx-clean-custom input{opacity:0!important;pointer-events:none!important;width:0!important;height:0!important;position:absolute!important;}
      .openx-clean-ui-preview{
        margin-top:11px!important;min-height:38px!important;padding:8px 10px!important;
        display:flex!important;align-items:center!important;gap:9px!important;
        border:1px solid rgba(var(--openx-ui-rgb),.24)!important;border-radius:10px!important;
        background:rgba(var(--openx-ui-rgb),.08)!important;color:#cbd5e1!important;
        font-size:12px!important;font-weight:700!important;
      }
      .openx-clean-ui-preview-dot{
        width:14px!important;height:14px!important;flex:0 0 14px!important;border-radius:50%!important;
        background:var(--openx-ui-accent)!important;border:1px solid rgba(255,255,255,.38)!important;
        box-shadow:0 0 0 4px rgba(var(--openx-ui-rgb),.10),0 0 15px rgba(var(--openx-ui-rgb),.26)!important;
      }
      .openx-clean-theme-foot{
        display:flex!important;justify-content:flex-end!important;gap:9px!important;
        padding:14px 22px!important;border-top:1px solid rgba(148,163,184,.15)!important;
        background:rgba(2,6,23,.22)!important;
      }
      .openx-clean-theme-foot button{
        min-width:92px!important;min-height:42px!important;padding:10px 17px!important;
        border-radius:11px!important;border:1px solid rgba(148,163,184,.20)!important;
        background:rgba(148,163,184,.08)!important;color:#e2e8f0!important;
        font-weight:800!important;cursor:pointer!important;
      }
      .openx-clean-theme-foot button:hover{background:rgba(148,163,184,.14)!important}
      .openx-clean-theme-foot #openxCleanThemeApply{
        background:linear-gradient(135deg,var(--openx-ui-accent),rgba(var(--openx-ui-rgb),.78))!important;
        border-color:var(--openx-ui-accent)!important;color:#fff!important;
        box-shadow:0 8px 20px rgba(var(--openx-ui-rgb),.25)!important;
      }
      /* CUSTOM SPECTRUM COLOR PICKER — app-local, no native browser popup */
      .openx-custom-picker{
        position:fixed!important;
        width:164px!important;
        padding:8px!important;
        border:1px solid rgba(255,255,255,.28)!important;
        border-radius:12px!important;
        background:rgba(8,12,24,.98)!important;
        box-shadow:0 18px 42px rgba(0,0,0,.48),0 0 24px rgba(var(--openx-ui-rgb),.16)!important;
        z-index:2147483647!important;
        opacity:1!important;
      }
      .openx-custom-picker.hidden{display:none!important}
      .openx-custom-picker-title{
        font-size:10px!important;font-weight:800!important;letter-spacing:.08em!important;text-transform:uppercase!important;
        color:#cbd5e1!important;margin:1px 2px 7px!important;
      }
      .openx-custom-spectrum{
        position:relative!important;width:148px!important;height:138px!important;
        border-radius:8px!important;overflow:hidden!important;cursor:crosshair!important;
        border:1px solid rgba(255,255,255,.24)!important;
        box-shadow:inset 0 0 0 1px rgba(0,0,0,.35),0 3px 10px rgba(0,0,0,.28)!important;
        background:
          linear-gradient(to bottom,rgba(255,255,255,1) 0%,rgba(255,255,255,0) 48%,rgba(0,0,0,0) 52%,rgba(0,0,0,1) 100%),
          linear-gradient(to right,#ff0000 0%,#ffff00 16.66%,#00ff00 33.33%,#00ffff 50%,#0000ff 66.66%,#ff00ff 83.33%,#ff0000 100%)!important;
      }
      .openx-custom-spectrum::after{
        content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;
        background:linear-gradient(to bottom,rgba(255,255,255,1) 0%,transparent 50%,rgba(0,0,0,1) 100%)!important;
      }
      .openx-custom-picker-cross{
        position:absolute!important;width:12px!important;height:12px!important;border:2px solid #fff!important;
        border-radius:50%!important;box-shadow:0 0 0 1px rgba(0,0,0,.65),0 1px 4px rgba(0,0,0,.65)!important;
        transform:translate(-50%,-50%)!important;pointer-events:none!important;z-index:3!important;
      }
      .openx-custom-picker-value{
        margin-top:7px!important;display:flex!important;align-items:center!important;gap:7px!important;
        padding:6px 7px!important;border-radius:8px!important;
        border:1px solid rgba(255,255,255,.12)!important;background:rgba(255,255,255,.045)!important;
        color:#e2e8f0!important;font:700 10px/1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important;
      }
      .openx-custom-picker-value-dot{
        width:12px!important;height:12px!important;flex:0 0 12px!important;border-radius:50%!important;
        border:1px solid rgba(255,255,255,.55)!important;box-shadow:0 1px 4px rgba(0,0,0,.35)!important;
      }

      @media (max-width:620px){
        .openx-clean-ui-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}
        .openx-clean-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
      }
      @media (max-width:460px){
        .openx-clean-theme-body{padding:17px!important}
        .openx-clean-ui-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
      }
    `;
    document.head.appendChild(style);
  }
  function normalizeUIColor(value){return /^#[0-9a-f]{6}$/i.test(String(value||''))?String(value):'#7c3aed'}
  function hexToRgbString(hex){const h=normalizeUIColor(hex).slice(1);return `${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)}`}
  function syncToolbarIconColors(color){
    const safe=normalizeUIColor(color);
    const selector='.toolbar-container .tool > .icon-box > svg, .toolbar-container .tool > svg';
    document.querySelectorAll(selector).forEach(svg=>{
      svg.style.setProperty('stroke',safe,'important');
      const btn=svg.closest('.tool');
      if(btn) btn.style.setProperty('color',safe,'important');
      if(btn && btn.id==='btnOpenProfile'){
        svg.style.setProperty('fill',safe,'important');
        svg.style.setProperty('stroke','none','important');
        svg.querySelectorAll('*').forEach(node=>{
          node.style.setProperty('fill',safe,'important');
          node.style.setProperty('stroke','none','important');
        });
      } else {
        svg.querySelectorAll('*').forEach(node=>node.style.setProperty('stroke',safe,'important'));
      }
    });
  }

  function syncToolbarIconBackgrounds(color){
    const safe=normalizeUIColor(color);
    const rgb=hexToRgbString(safe);
    const iconBg=`linear-gradient(145deg,rgba(${rgb},.72),rgba(${rgb},.40))`;
    const iconSelector='.neon-toolbar .tool .icon-box, .toolbar-profile-left .icon-box, .toolbar-bottom .icon-box, .toolbar-right .icon-box';

    // Keep every icon button on one identical fill. Active state changes only
    // the border/glow so the button backgrounds never look mismatched.
    document.querySelectorAll(iconSelector).forEach(box=>{
      const tool=box.closest('.tool');
      const active=!!tool && tool.classList.contains('active');

      box.style.setProperty('background',iconBg,'important');
      box.style.setProperty('border',`1px solid rgba(${rgb},${active?'.95':'.78'})`,'important');
      box.style.setProperty('box-shadow',active
        ? `0 0 0 1px rgba(${rgb},.18), 0 8px 20px rgba(${rgb},.30), inset 0 2px 4px rgba(255,255,255,.22)`
        : `inset 0 1px 1px rgba(255,255,255,.18), 0 5px 14px rgba(${rgb},.22)`,
        'important');
    });
  }

  let toolbarIconObserverStarted=false;
  function ensureToolbarIconObserver(){
    if(toolbarIconObserverStarted || typeof MutationObserver==='undefined') return;
    toolbarIconObserverStarted=true;
    const refresh=()=>{
      const color=normalizeUIColor(document.documentElement.dataset.openxUiColor || localStorage.getItem('openx-ui-color') || '#5d35ff');
      syncToolbarIconBackgrounds(color);
      syncToolbarIconColors(normalizeUIColor(document.documentElement.dataset.openxUiIconColor || localStorage.getItem('openx-ui-icon-color') || '#ffffff'));
    };
    const observer=new MutationObserver(mutations=>{
      if(mutations.some(m=>m.type==='attributes' && m.attributeName==='class')) refresh();
    });
    document.querySelectorAll('.neon-toolbar .tool').forEach(tool=>observer.observe(tool,{attributes:true,attributeFilter:['class']}));
    refresh();
  }

  function applyUIColor(color){
    color=normalizeUIColor(color);

    const root=document.documentElement;
    const rgb=hexToRgbString(color);

    // Sync BOTH theme-variable generations used by the existing UI.
    // !important is intentional because styles.css declares --tb-* as important.
    const vars={
      '--openx-ui-accent':color,
      '--openx-ui-rgb':rgb,
      '--ui-accent':color,
      '--ui-accent-hover':`rgba(${rgb},.18)`,
      '--ui-accent-soft':`rgba(${rgb},.12)`,
      '--ui-accent-border':`rgba(${rgb},.52)`,
      '--ui-accent-shadow':`rgba(${rgb},.30)`,
      '--ui-accent-text':color,
      '--tb-bg':`linear-gradient(145deg,rgba(${rgb},.34),rgba(${rgb},.18)),rgba(11,16,28,.96)`,
      '--tb-border':`rgba(${rgb},.48)`,
      '--tb-hover':`linear-gradient(145deg,rgba(${rgb},.38),rgba(${rgb},.16))`,
      '--tb-active':color,
      '--openx-ui-panel-bg':`linear-gradient(145deg,rgba(${rgb},.19),rgba(${rgb},.055)),rgba(11,16,28,.94)`,
      '--openx-ui-control-bg':`linear-gradient(180deg,rgba(${rgb},.10),rgba(${rgb},.035)),rgba(18,24,38,.92)`,
      '--openx-ui-active-bg':`linear-gradient(180deg,rgba(${rgb},.30),rgba(${rgb},.12)),rgba(18,24,38,.94)`,
      '--openx-ui-icon-bg':`linear-gradient(145deg,rgba(${rgb},.72),rgba(${rgb},.40))`,
      '--openx-ui-icon-color':normalizeUIColor(document.documentElement.dataset.openxUiIconColor || localStorage.getItem('openx-ui-icon-color') || '#ffffff'),
      '--openx-ui-icon-rgb':hexToRgbString(normalizeUIColor(document.documentElement.dataset.openxUiIconColor || localStorage.getItem('openx-ui-icon-color') || '#ffffff'))
    };

    Object.entries(vars).forEach(([name,value])=>{
      root.style.setProperty(name,value,'important');
    });

    root.dataset.openxUiColor=color;
    root.classList.add('openx-ui-color-active');
    syncToolbarIconBackgrounds(color);
    syncToolbarIconColors(normalizeUIColor(root.dataset.openxUiIconColor || localStorage.getItem('openx-ui-icon-color') || '#ffffff'));
    ensureToolbarIconObserver();

    document.querySelectorAll('#openxCleanUIColor .openx-clean-ui-swatch')
      .forEach(btn=>btn.classList.toggle('selected',normalizeUIColor(btn.dataset.uiColor)===color));

    const customTile=document.querySelector('#openxCleanUIColor .openx-clean-ui-custom');
    const isPreset=document.querySelector(`#openxCleanUIColor .openx-clean-ui-swatch[data-ui-color="${color}"]`);
    if(customTile) customTile.classList.toggle('selected',!isPreset);

    const custom=document.getElementById('openxCleanThemeUIColor');
    if(custom) custom.value=color;

    const dot=document.getElementById('openxCleanUIColorPreviewDot');
    const label=document.getElementById('openxCleanUIColorPreviewText');
    if(dot){
      dot.style.background=color;
      dot.style.boxShadow=`0 0 0 4px rgba(${rgb},.14),0 0 16px rgba(${rgb},.24)`;
    }
    if(label) label.textContent='Interface color: '+color.toUpperCase();
  }

  function ready(){
    ensureUIColorStyles();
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
        <div class="openx-clean-custom" id="openxCleanBackgroundCustom" title="Custom board background color"><span>Custom color</span><input id="openxCleanCustomColor" type="color" value="#ffffff" aria-label="Custom board background color"></div>

        <div class="openx-clean-ui-section" id="openxCleanUIColor">
          <div class="openx-clean-label">UI Color</div>
          <div class="openx-clean-ui-grid" role="group" aria-label="Choose interface color">
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#5d35ff" style="--ui-swatch:#5d35ff" title="Purple"><span class="openx-ui-dot"></span><span>Purple</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#2563eb" style="--ui-swatch:#2563eb" title="Blue"><span class="openx-ui-dot"></span><span>Blue</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#06b6d4" style="--ui-swatch:#06b6d4" title="Cyan"><span class="openx-ui-dot"></span><span>Cyan</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#0f766e" style="--ui-swatch:#0f766e" title="Teal"><span class="openx-ui-dot"></span><span>Teal</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#16a34a" style="--ui-swatch:#16a34a" title="Green"><span class="openx-ui-dot"></span><span>Green</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#f59e0b" style="--ui-swatch:#f59e0b" title="Amber"><span class="openx-ui-dot"></span><span>Amber</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#ea580c" style="--ui-swatch:#ea580c" title="Orange"><span class="openx-ui-dot"></span><span>Orange</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#db2777" style="--ui-swatch:#db2777" title="Pink"><span class="openx-ui-dot"></span><span>Pink</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#dc2626" style="--ui-swatch:#dc2626" title="Red"><span class="openx-ui-dot"></span><span>Red</span></button>
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#64748b" style="--ui-swatch:#64748b" title="Slate"><span class="openx-ui-dot"></span><span>Slate</span></button>
            <button type="button" class="openx-clean-ui-custom" id="openxCleanThemeUIColorTile" title="Custom UI color"><span>Custom</span><input id="openxCleanThemeUIColor" type="color" value="#5d35ff" aria-label="Custom UI color"></button>
          </div>
          <div class="openx-clean-ui-preview"><span class="openx-clean-ui-preview-dot" id="openxCleanUIColorPreviewDot"></span><span id="openxCleanUIColorPreviewText">Interface color: #5D35FF</span></div>
        </div>

        <div class="openx-clean-ui-section" id="openxCleanIconColor">
          <div class="openx-clean-label">Icon Color</div>
          <div class="openx-clean-ui-grid" role="group" aria-label="Choose icon color">
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#ffffff" style="--icon-swatch:#ffffff" title="White"><span class="openx-ui-dot"></span><span>White</span></button>
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#e2e8f0" style="--icon-swatch:#e2e8f0" title="Silver"><span class="openx-ui-dot"></span><span>Silver</span></button>
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#0f172a" style="--icon-swatch:#0f172a" title="Black"><span class="openx-ui-dot"></span><span>Black</span></button>
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#38bdf8" style="--icon-swatch:#38bdf8" title="Sky"><span class="openx-ui-dot"></span><span>Sky</span></button>
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#22d3ee" style="--icon-swatch:#22d3ee" title="Cyan"><span class="openx-ui-dot"></span><span>Cyan</span></button>
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#a78bfa" style="--icon-swatch:#a78bfa" title="Lavender"><span class="openx-ui-dot"></span><span>Lavender</span></button>
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#facc15" style="--icon-swatch:#facc15" title="Yellow"><span class="openx-ui-dot"></span><span>Yellow</span></button>
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#4ade80" style="--icon-swatch:#4ade80" title="Green"><span class="openx-ui-dot"></span><span>Green</span></button>
            <button type="button" class="openx-clean-icon-swatch" data-icon-color="#fb7185" style="--icon-swatch:#fb7185" title="Pink"><span class="openx-ui-dot"></span><span>Pink</span></button>
            <button type="button" class="openx-clean-ui-custom" id="openxCleanThemeIconColorTile" title="Custom icon color"><span>Custom</span><input id="openxCleanThemeIconColor" type="color" value="#ffffff" aria-label="Custom icon color"></button>
          </div>
          <div class="openx-clean-ui-preview"><span class="openx-clean-ui-preview-dot" id="openxCleanIconColorPreviewDot"></span><span id="openxCleanIconColorPreviewText">Icon color: #FFFFFF</span></div>
        </div>
      </div>
      <div class="openx-clean-theme-foot"><button type="button" id="openxCleanThemeCancel">Cancel</button><button type="button" id="openxCleanThemeApply">Apply</button></div>
    </div>`;
    document.body.appendChild(modal);

    // App-local spectrum picker used by every Theme custom-color control.
    const spectrumPicker=document.createElement('div');
    spectrumPicker.id='openxCustomSpectrumPicker';
    spectrumPicker.className='openx-custom-picker hidden';
    spectrumPicker.innerHTML=`<div class="openx-custom-picker-title">Custom Color</div>
      <div class="openx-custom-spectrum"><div class="openx-custom-picker-cross"></div></div>
      <div class="openx-custom-picker-value"><span class="openx-custom-picker-value-dot"></span><span class="openx-custom-picker-value-text">#FFFFFF</span></div>`;
    document.body.appendChild(spectrumPicker);
    const spectrum=spectrumPicker.querySelector('.openx-custom-spectrum');
    const cross=spectrumPicker.querySelector('.openx-custom-picker-cross');
    const valueDot=spectrumPicker.querySelector('.openx-custom-picker-value-dot');
    const valueText=spectrumPicker.querySelector('.openx-custom-picker-value-text');
    let spectrumTarget=null;

    function hsvToHex(h,s,v){
      h=((h%360)+360)%360; s=Math.max(0,Math.min(1,s)); v=Math.max(0,Math.min(1,v));
      const c=v*s, x=c*(1-Math.abs((h/60)%2-1)), m=v-c;
      let r=0,g=0,b=0;
      if(h<60){r=c;g=x;} else if(h<120){r=x;g=c;} else if(h<180){g=c;b=x;} else if(h<240){g=x;b=c;} else if(h<300){r=x;b=c;} else {r=c;b=x;}
      const n=z=>Math.round((z+m)*255).toString(16).padStart(2,'0');
      return '#'+n(r)+n(g)+n(b);
    }
    function hexToHsv(hex){
      const h=normalizeUIColor(hex).slice(1);
      let r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255;
      const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
      let hue=0;
      if(d){
        if(max===r) hue=60*(((g-b)/d)%6);
        else if(max===g) hue=60*((b-r)/d+2);
        else hue=60*((r-g)/d+4);
      }
      if(hue<0)hue+=360;
      const sat=max===0?0:d/max;
      return {h:hue,s:sat,v:max};
    }
    function setSpectrumMarker(hex){
      const hsv=hexToHsv(hex);
      const w=spectrum.clientWidth||148,h=spectrum.clientHeight||138;
      let y;
      if(hsv.v>=.999)y=(hsv.s*.5)*h;
      else y=(.5+(1-hsv.v)*.5)*h;
      const x=(hsv.h/360)*w;
      cross.style.left=Math.max(2,Math.min(w-2,x))+'px';
      cross.style.top=Math.max(2,Math.min(h-2,y))+'px';
    }
    function openSpectrum(kind,anchor,initial){
      spectrumTarget={kind,anchor};
      const safe=normalizeUIColor(initial);
      valueDot.style.background=safe; valueText.textContent=safe.toUpperCase();
      spectrumPicker.classList.remove('hidden');
      const r=anchor.getBoundingClientRect();
      const pw=spectrumPicker.offsetWidth||164, ph=spectrumPicker.offsetHeight||195;
      let left=r.left;
      if(left+pw>window.innerWidth-8) left=window.innerWidth-pw-8;
      if(left<8)left=8;
      let top=r.bottom+8;
      if(top+ph>window.innerHeight-8) top=r.top-ph-8;
      if(top<8)top=8;
      spectrumPicker.style.left=left+'px';
      spectrumPicker.style.top=top+'px';
      setSpectrumMarker(safe);
    }
    function closeSpectrum(){spectrumTarget=null;spectrumPicker.classList.add('hidden');}
    function pickSpectrum(e){
      if(!spectrumTarget)return;
      const r=spectrum.getBoundingClientRect();
      const x=Math.max(0,Math.min(r.width,e.clientX-r.left));
      const y=Math.max(0,Math.min(r.height,e.clientY-r.top));
      const h=(x/Math.max(1,r.width))*360;
      const t=y/Math.max(1,r.height);
      const s=Math.min(1,t*2);
      const v=1-Math.max(0,(t-.5)*2);
      const color=hsvToHex(h,s,v);
      valueDot.style.background=color; valueText.textContent=color.toUpperCase();
      cross.style.left=x+'px'; cross.style.top=y+'px';
      if(spectrumTarget.kind==='ui'){
        pendingUIColor=color; applyUIColor(color);
      }else if(spectrumTarget.kind==='icon'){
        pendingIconColor=color; applyUIIconColor(color);
      }else if(spectrumTarget.kind==='bg'){
        pendingBg=color;
        const bgInput=$('openxCleanCustomColor'); if(bgInput)bgInput.value=color;
        if(typeof updateTheme==='function')updateTheme(color);
        if(typeof redrawBoard==='function')redrawBoard();
      }
    }
    let spectrumDragging=false;
    spectrum.addEventListener('pointerdown',e=>{spectrumDragging=true;spectrum.setPointerCapture?.(e.pointerId);pickSpectrum(e);});
    spectrum.addEventListener('pointermove',e=>{if(spectrumDragging)pickSpectrum(e);});
    spectrum.addEventListener('pointerup',()=>{spectrumDragging=false;});
    spectrum.addEventListener('pointercancel',()=>{spectrumDragging=false;});
    document.addEventListener('pointerdown',e=>{
      if(!spectrumPicker.classList.contains('hidden') && !spectrumPicker.contains(e.target) && !e.target.closest('.openx-clean-custom,.openx-clean-ui-custom')) closeSpectrum();
    });

    // Apply the saved UI color immediately so the toolbar/interface is themed
    // before the Theme dialog is opened.
    applyUIColor(normalizeUIColor(localStorage.getItem('openx-ui-color')||'#5d35ff'));
    applyUIIconColor(normalizeUIColor(localStorage.getItem('openx-ui-icon-color')||'#ffffff'));

    const title=$('openxCleanFlyTitle'), opts=$('openxCleanFlyOptions');
    let mode=null, pendingLayout=null, pendingBg=null, pendingUIColor=null, uiColorSnapshot=null, pendingIconColor=null, iconColorSnapshot=null;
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
    function applyUIIconColor(color){
      const safe=normalizeUIColor(color);
      document.documentElement.dataset.openxUiIconColor=safe;
      document.documentElement.style.setProperty('--openx-ui-icon-color',safe,'important');
      document.documentElement.style.setProperty('--openx-ui-icon-rgb',hexToRgbString(safe),'important');
      syncToolbarIconColors(safe);
      document.querySelectorAll('#openxCleanIconColor .openx-clean-icon-swatch')
        .forEach(btn=>btn.classList.toggle('selected',normalizeUIColor(btn.dataset.iconColor)===safe));
      const custom=document.getElementById('openxCleanThemeIconColor');
      const isPreset=document.querySelector(`#openxCleanIconColor .openx-clean-icon-swatch[data-icon-color="${safe}"]`);
      const customTile=document.querySelector('#openxCleanIconColor .openx-clean-ui-custom');
      if(customTile) customTile.classList.toggle('selected',!isPreset);
      if(custom) custom.value=safe;
      const dot=document.getElementById('openxCleanIconColorPreviewDot');
      const label=document.getElementById('openxCleanIconColorPreviewText');
      if(dot){dot.style.background=safe;dot.style.boxShadow=`0 0 0 4px rgba(${hexToRgbString(safe)},.14),0 0 16px rgba(${hexToRgbString(safe)},.24)`;}
      if(label) label.textContent='Icon color: '+safe.toUpperCase();
    }

    function closeTheme(restoreUIColor=false){
      closeSpectrum();
      if(restoreUIColor&&uiColorSnapshot) applyUIColor(uiColorSnapshot);
      if(restoreUIColor&&iconColorSnapshot) applyUIIconColor(iconColorSnapshot);
      modal.classList.add('hidden');
    }
    function openTheme(){
      pendingLayout=localStorage.getItem('smartboard_bgPattern')||'plain';
      pendingBg=localStorage.getItem('smartboard_bgColor')||'#ffffff';
      pendingUIColor=normalizeUIColor(localStorage.getItem('openx-ui-color')||'#5d35ff');
      pendingIconColor=normalizeUIColor(localStorage.getItem('openx-ui-icon-color')||'#ffffff');
      uiColorSnapshot=pendingUIColor;
      iconColorSnapshot=pendingIconColor;
      $('openxCleanCustomColor').value=/^#[0-9a-f]{6}$/i.test(pendingBg)?pendingBg:'#ffffff';
      refreshTheme(); modal.classList.remove('hidden');
    }
    function refreshTheme(){
      document.querySelectorAll('#openxCleanLayouts button').forEach(b=>b.classList.toggle('selected',b.dataset.layout===pendingLayout));
      document.querySelectorAll('#openxCleanColors button').forEach(b=>b.classList.toggle('selected',b.dataset.bg.toLowerCase()===String(pendingBg).toLowerCase()));
      applyUIColor(normalizeUIColor(pendingUIColor||'#5d35ff'));
      applyUIIconColor(normalizeUIColor(pendingIconColor||'#ffffff'));
    }

    // Clone only the three main buttons: this deletes all old click listeners.
    ['openxImportMenuBtn','openxExportMenuBtn','openxThemeMenuBtn'].forEach(id=>{
      const old=$(id); if(!old) return;
      const clean=old.cloneNode(true);
      clean.removeAttribute('onclick');
      old.replaceWith(clean);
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
    // Open the app-local spectrum picker instead of the browser-native color dialog.
    $('openxCleanBackgroundCustom').addEventListener('click',e=>{
      e.preventDefault(); e.stopPropagation();
      openSpectrum('bg',$('openxCleanBackgroundCustom'),pendingBg||'#ffffff');
    });
    $('openxCleanThemeUIColorTile').addEventListener('click',e=>{
      e.preventDefault(); e.stopPropagation();
      openSpectrum('ui',$('openxCleanThemeUIColorTile'),pendingUIColor||'#5d35ff');
    });
    $('openxCleanThemeIconColorTile').addEventListener('click',e=>{
      e.preventDefault(); e.stopPropagation();
      openSpectrum('icon',$('openxCleanThemeIconColorTile'),pendingIconColor||'#ffffff');
    });
    $('openxCleanIconColor').addEventListener('click',e=>{
      const b=e.target.closest('button[data-icon-color]');
      if(!b) return;
      pendingIconColor=normalizeUIColor(b.dataset.iconColor);
      applyUIIconColor(pendingIconColor);
      refreshTheme();
    });
    $('openxCleanThemeIconColor').addEventListener('input',e=>{
      pendingIconColor=normalizeUIColor(e.target.value);
      applyUIIconColor(pendingIconColor);
      refreshTheme();
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.classList.contains('hidden'))closeTheme(true)});
    $('openxCleanThemeApply').onclick=()=>{
      try{
        localStorage.setItem('smartboard_bgPattern',pendingLayout||'plain');
        localStorage.setItem('smartboard_bgColor',pendingBg||'#ffffff');
        if(typeof currentBgPattern!=='undefined') currentBgPattern=pendingLayout||'plain';
        if(typeof currentBgColor!=='undefined') currentBgColor=pendingBg||'#ffffff';
        if(typeof updateTheme==='function') updateTheme(pendingBg||'#ffffff');
        const chosenUI=normalizeUIColor(pendingUIColor||'#5d35ff');
        localStorage.setItem('openx-ui-color',chosenUI);
        uiColorSnapshot=chosenUI;
        applyUIColor(chosenUI);
        const chosenIcon=normalizeUIColor(pendingIconColor||'#ffffff');
        localStorage.setItem('openx-ui-icon-color',chosenIcon);
        document.documentElement.dataset.openxUiIconColor=chosenIcon;
        iconColorSnapshot=chosenIcon;
        applyUIIconColor(chosenIcon);
        if(typeof redrawBoard==='function') redrawBoard();
      }catch(err){console.error('Theme apply error',err);}
      closeTheme();
    };
    document.addEventListener('click',e=>{if(!fly.contains(e.target)&&!e.target.closest('#openxImportMenuBtn,#openxExportMenuBtn'))closeFly();});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();




