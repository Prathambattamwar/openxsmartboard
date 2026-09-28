// OPENX SPLIT PART: app-13-import-export-clean.js

// Clean import/export/theme rebuild + dark/light UI mode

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
      }

      /* =========================================================
       * OPENX UI MODE — DARK / LIGHT
       * Changes interface chrome only. Canvas/background remains independent.
       * ========================================================= */
      :root{
        --openx-ui-mode-surface:rgba(20,25,45,.85);
        --openx-ui-mode-strong:rgba(11,16,28,.96);
        --openx-ui-mode-control:rgba(30,41,59,.72);
        --openx-ui-mode-text:#f8fafc;
        --openx-ui-mode-muted:#cbd5e1;
        --openx-ui-mode-border:rgba(148,163,184,.22);
        --openx-ui-mode-overlay:rgba(2,6,23,.64);
      }

      /* Light mode: keep the selected UI accent, change only the interface surfaces. */
      html.openx-ui-light-mode .toolbar-container.neon-toolbar,
      html.openx-ui-light-mode .toolbar-container,
      html.openx-ui-light-mode .dropdown-menu,
      html.openx-ui-light-mode .popover,
      html.openx-ui-light-mode .horizontal-popover,
      html.openx-ui-light-mode #mainMenuDropdown,
      html.openx-ui-light-mode #moreDropdownMenu,
      html.openx-ui-light-mode #exportDropdownMenu,
      html.openx-ui-light-mode #geometryToolsDropdownMenu,
      html.openx-ui-light-mode #stylus-popover,
      html.openx-ui-light-mode #shapes-popover,
      html.openx-ui-light-mode #eraser-popover,
      html.openx-ui-light-mode .page-card,
      html.openx-ui-light-mode .sim-modal-content,
      html.openx-ui-light-mode .profile-modal-content,
      html.openx-ui-light-mode .openx-clean-flyout,
      html.openx-ui-light-mode .openx-clean-theme-card,
      html.openx-ui-light-mode .openx-float-window,
      html.openx-ui-light-mode .openx-ai-window,
      html.openx-ui-light-mode .openx-more-menu,
      html.openx-ui-light-mode .openx-more-subpanel,
      html.openx-ui-light-mode .openx-submenu,
      html.openx-ui-light-mode .openx-stylus-panel,
      html.openx-ui-light-mode .openx-periodic-panel{
        background:
          linear-gradient(145deg,rgba(var(--openx-ui-rgb),.12),rgba(var(--openx-ui-rgb),.035)),
          rgba(255,255,255,.95)!important;
        color:var(--openx-ui-mode-text)!important;
        border-color:rgba(var(--openx-ui-rgb),.28)!important;
        box-shadow:0 16px 38px rgba(15,23,42,.14),inset 0 1px 0 rgba(255,255,255,.9),0 0 22px rgba(var(--openx-ui-rgb),.07)!important;
      }

      /* Light mode toolbar icon tiles. Artwork/SVG is intentionally untouched. */
      html.openx-ui-light-mode .neon-toolbar .icon-box{
        background:
          linear-gradient(145deg,rgba(var(--openx-ui-rgb),.16),rgba(var(--openx-ui-rgb),.06)),
          rgba(248,250,252,.98)!important;
        border-color:rgba(var(--openx-ui-rgb),.26)!important;
        box-shadow:inset 0 1px 1px rgba(255,255,255,.95),0 5px 14px rgba(var(--openx-ui-rgb),.10)!important;
      }
      html.openx-ui-light-mode .neon-toolbar .tool-label{color:#334155!important}

      /* Keep the active icon strongly accented in both modes. */
      html.openx-ui-light-mode .neon-toolbar .tool.active .icon-box{
        background:linear-gradient(135deg,var(--openx-ui-accent),rgba(var(--openx-ui-rgb),.84))!important;
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 8px 20px rgba(var(--openx-ui-rgb),.28),inset 0 2px 4px rgba(255,255,255,.28)!important;
      }

      /* Light mode secondary controls and text. */
      html.openx-ui-light-mode .toolbar-container .tool,
      html.openx-ui-light-mode .dropdown-menu button,
      html.openx-ui-light-mode .menu-btn,
      html.openx-ui-light-mode .popover button,
      html.openx-ui-light-mode .horizontal-popover button,
      html.openx-ui-light-mode .openx-more-menu button,
      html.openx-ui-light-mode .openx-more-subpanel button,
      html.openx-ui-light-mode .openx-stylus-panel button,
      html.openx-ui-light-mode .openx-float-window button,
      html.openx-ui-light-mode .page-nav button,
      html.openx-ui-light-mode .sim-tab-btn,
      html.openx-ui-light-mode .sim-item,
      html.openx-ui-light-mode .sim-subject-header,
      html.openx-ui-light-mode .openx-panel-tool,
      html.openx-ui-light-mode .openx-browser-home,
      html.openx-ui-light-mode .openx-browser-result-card{
        color:#0f172a!important;
        background:
          linear-gradient(180deg,rgba(var(--openx-ui-rgb),.075),rgba(var(--openx-ui-rgb),.022)),
          rgba(248,250,252,.96)!important;
        border-color:rgba(var(--openx-ui-rgb),.20)!important;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 5px 16px rgba(15,23,42,.08)!important;
      }
      html.openx-ui-light-mode .dropdown-menu button:hover,
      html.openx-ui-light-mode .menu-btn:hover,
      html.openx-ui-light-mode .popover button:hover,
      html.openx-ui-light-mode .horizontal-popover button:hover,
      html.openx-ui-light-mode .openx-more-menu button:hover,
      html.openx-ui-light-mode .openx-more-subpanel button:hover,
      html.openx-ui-light-mode .openx-stylus-panel button:hover,
      html.openx-ui-light-mode .openx-float-window button:hover,
      html.openx-ui-light-mode .openx-panel-tool:hover{
        background:linear-gradient(180deg,rgba(var(--openx-ui-rgb),.16),rgba(var(--openx-ui-rgb),.055)),#fff!important;
        border-color:var(--openx-ui-accent)!important;
      }
      html.openx-ui-light-mode .toolbar-container .tool:hover,
      html.openx-ui-light-mode .toolbar-container .tool.active,
      html.openx-ui-light-mode .toolbar-container .tool.selected{
        background:rgba(var(--openx-ui-rgb),.08)!important;
      }
      html.openx-ui-light-mode .toolbar-container .tool-label,
      html.openx-ui-light-mode .menu-section-title,
      html.openx-ui-light-mode .openx-clean-label{color:#334155!important}
      html.openx-ui-light-mode .openx-clean-grid button{
        background:rgba(248,250,252,.98)!important;color:#0f172a!important;
        border-color:rgba(100,116,139,.20)!important;
      }
      html.openx-ui-light-mode .openx-clean-grid button:hover{
        background:rgba(var(--openx-ui-rgb),.09)!important;border-color:rgba(var(--openx-ui-rgb),.42)!important;
      }
      html.openx-ui-light-mode .openx-clean-grid button.selected{
        background:linear-gradient(180deg,rgba(var(--openx-ui-rgb),.14),rgba(var(--openx-ui-rgb),.05))!important;
        border-color:var(--openx-ui-accent)!important;
      }
      html.openx-ui-light-mode .openx-clean-custom{
        background:rgba(248,250,252,.98)!important;color:#334155!important;border-color:rgba(100,116,139,.20)!important;
      }
      html.openx-ui-light-mode .openx-clean-theme-foot{
        background:rgba(248,250,252,.92)!important;border-top-color:rgba(100,116,139,.18)!important;
      }
      html.openx-ui-light-mode .openx-clean-theme-foot button{
        background:rgba(226,232,240,.78)!important;color:#0f172a!important;border-color:rgba(100,116,139,.20)!important;
      }
      html.openx-ui-light-mode .openx-clean-theme-foot #openxCleanThemeApply{
        background:linear-gradient(135deg,var(--openx-ui-accent),rgba(var(--openx-ui-rgb),.82))!important;color:#fff!important;border-color:var(--openx-ui-accent)!important;
      }

      /* Theme controls themselves. */
      .openx-clean-mode-section{margin-top:4px!important}
      .openx-clean-mode-label{margin:0 0 10px!important;font-size:12px!important;font-weight:800!important;letter-spacing:.08em!important;text-transform:uppercase!important;color:#64748b!important}
      .openx-clean-mode-toggle{display:grid!important;grid-template-columns:1fr 1fr!important;gap:9px!important}
      .openx-clean-mode-toggle button{min-height:48px!important;border:1px solid rgba(148,163,184,.24)!important;border-radius:12px!important;background:rgba(148,163,184,.08)!important;color:#334155!important;font-weight:800!important;cursor:pointer!important;transition:.14s ease!important}
      .openx-clean-mode-toggle button:hover{background:rgba(var(--openx-ui-rgb),.10)!important;border-color:rgba(var(--openx-ui-rgb),.38)!important;transform:translateY(-1px)!important}
      .openx-clean-mode-toggle button.selected{border-color:var(--openx-ui-accent)!important;background:linear-gradient(180deg,rgba(var(--openx-ui-rgb),.18),rgba(var(--openx-ui-rgb),.07))!important;box-shadow:0 0 0 1px rgba(var(--openx-ui-rgb),.18),0 8px 18px rgba(var(--openx-ui-rgb),.10)!important}
      html.openx-ui-light-mode .openx-clean-mode-toggle button{background:rgba(248,250,252,.98)!important;color:#0f172a!important;border-color:rgba(100,116,139,.20)!important}
      html.openx-ui-light-mode .openx-clean-mode-toggle button.selected{background:linear-gradient(180deg,rgba(var(--openx-ui-rgb),.13),rgba(var(--openx-ui-rgb),.045))!important;border-color:var(--openx-ui-accent)!important}

      .openx-clean-ui-section{margin-top:28px}
      .openx-clean-ui-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;width:100%}
      .openx-clean-ui-swatch{
        min-height:48px;padding:7px 6px;display:flex;align-items:center;justify-content:center;gap:7px;
        border:1px solid #d7deea;border-radius:10px;background:#f8fafc;color:#0f172a;
        font:600 12px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
        cursor:pointer;transition:transform .14s ease,border-color .14s ease,box-shadow .14s ease
      }
      .openx-clean-ui-swatch:hover{transform:translateY(-1px)}
      .openx-clean-ui-swatch.selected{
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 0 0 2px rgba(var(--openx-ui-rgb),.14),0 0 18px rgba(var(--openx-ui-rgb),.18)!important;
        background:#fff!important
      }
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
      html.openx-ui-color-active .toolbar-container .tool,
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
      html.openx-ui-color-active .toolbar-container .tool:hover,
      html.openx-ui-color-active .toolbar-container .tool.active,
      html.openx-ui-color-active .toolbar-container .tool.selected,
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

      /* Primary actions use the exact selected color. */
      html.openx-ui-color-active #btnAddPage,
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

      /* ICON CONTAINERS: tint the square behind each icon with the selected UI color.
       * The SVG/icon artwork itself is intentionally NOT recolored. */
      html.openx-ui-color-active .neon-toolbar .icon-box{
        background:
          linear-gradient(145deg,rgba(var(--openx-ui-rgb),.34),rgba(var(--openx-ui-rgb),.14)),
          rgba(30,41,59,.72)!important;
        border-color:rgba(var(--openx-ui-rgb),.42)!important;
        box-shadow:
          inset 0 1px 1px rgba(255,255,255,.10),
          0 5px 14px rgba(var(--openx-ui-rgb),.12)!important;
      }

      /* Active icon container uses the exact selected color, while the icon
       * remains governed by the existing SVG rules. */
      html.openx-ui-color-active .neon-toolbar .tool.active .icon-box{
        background:linear-gradient(135deg,var(--openx-ui-accent),rgba(var(--openx-ui-rgb),.82))!important;
        border-color:var(--openx-ui-accent)!important;
        box-shadow:
          0 8px 20px rgba(var(--openx-ui-rgb),.28),
          inset 0 2px 4px rgba(255,255,255,.22)!important;
      }

      /* Right-side page controls use the same selected-color icon tint. */
      html.openx-ui-color-active .toolbar-right .icon-box{
        background:
          linear-gradient(145deg,rgba(var(--openx-ui-rgb),.34),rgba(var(--openx-ui-rgb),.14)),
          rgba(30,41,59,.72)!important;
        border-color:rgba(var(--openx-ui-rgb),.42)!important;
      }

      /* Keep icon colors untouched. */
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
        display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important;
      }
      .openx-clean-ui-swatch,.openx-clean-ui-custom{
        min-height:62px!important;height:62px!important;width:100%!important;
        position:relative!important;overflow:hidden!important;
        border:1px solid rgba(255,255,255,.17)!important;border-radius:13px!important;
        cursor:pointer!important;
        background:var(--ui-swatch,rgba(30,41,59,.72))!important;color:#fff!important;
        display:flex!important;align-items:flex-end!important;justify-content:flex-start!important;
        padding:8px!important;
        font:800 11px/1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important;
        text-shadow:0 1px 2px rgba(0,0,0,.5)!important;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 5px 14px rgba(0,0,0,.18)!important;
        transition:transform .14s ease,border-color .14s ease,box-shadow .14s ease!important;
      }
      .openx-clean-ui-swatch::before{
        content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;
        background:linear-gradient(180deg,rgba(255,255,255,.16),transparent 42%,rgba(0,0,0,.20))!important;
      }
      .openx-clean-ui-swatch .openx-ui-dot{
        width:13px!important;height:13px!important;flex:0 0 13px!important;border-radius:50%!important;
        position:relative!important;z-index:2!important;background:var(--ui-swatch)!important;
        border:1px solid rgba(255,255,255,.55)!important;box-shadow:0 1px 4px rgba(0,0,0,.28)!important;
      }
      .openx-clean-ui-swatch span:last-child,.openx-clean-ui-custom span{
        position:relative!important;z-index:2!important;margin-left:5px!important;
      }
      .openx-clean-ui-swatch:hover,.openx-clean-ui-custom:hover{
        transform:translateY(-2px)!important;border-color:rgba(255,255,255,.40)!important;
      }
      .openx-clean-ui-swatch.selected,.openx-clean-ui-custom.selected{
        outline:3px solid var(--openx-ui-accent)!important;outline-offset:2px!important;
        border-color:#fff!important;
        box-shadow:0 0 0 1px var(--openx-ui-accent),0 8px 22px rgba(var(--openx-ui-rgb),.28)!important;
      }
      .openx-clean-ui-custom{
        align-items:center!important;justify-content:center!important;padding:0!important;
        background:conic-gradient(from 45deg,#ff5f6d,#ffc371,#47cf73,#5d8bff,#a855f7,#ff5f6d)!important;
        font-size:13px!important;
      }
      .openx-clean-ui-custom input{
        position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
        opacity:0!important;cursor:pointer!important;
      }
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
      '--openx-ui-active-bg':`linear-gradient(180deg,rgba(${rgb},.30),rgba(${rgb},.12)),rgba(18,24,38,.94)`
    };

    Object.entries(vars).forEach(([name,value])=>{
      root.style.setProperty(name,value,'important');
    });

    root.dataset.openxUiColor=color;
    root.classList.add('openx-ui-color-active');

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
        <div class="openx-clean-mode-section">
          <div class="openx-clean-mode-label">Interface Mode</div>
          <div class="openx-clean-mode-toggle" id="openxCleanModeToggle" role="group" aria-label="Choose interface mode">
            <button type="button" data-ui-mode="dark">🌙 Dark</button>
            <button type="button" data-ui-mode="light">☀️ Light</button>
          </div>
        </div>

        <div class="openx-clean-label" style="margin-top:18px!important">Layout</div>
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
            <button type="button" class="openx-clean-ui-swatch" data-ui-color="#06b6d4" style="--ui-swatch:#06b6d4" title="Cyan"><span class="openx-ui-dot"></span><span>Cyan</span></button>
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
    // Apply the saved UI color immediately so the toolbar/interface is themed
    // before the Theme dialog is opened.
    applyUIMode(normalizeUIMode(localStorage.getItem('openx-ui-mode')||'dark'));
    applyUIColor(normalizeUIColor(localStorage.getItem('openx-ui-color')||'#5d35ff'));

    const title=$('openxCleanFlyTitle'), opts=$('openxCleanFlyOptions');
    let mode=null, pendingLayout=null, pendingBg=null, pendingUIColor=null, pendingUIMode=null, uiColorSnapshot=null, uiModeSnapshot=null;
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
    function normalizeUIMode(value){return String(value||'').toLowerCase()==='light'?'light':'dark';}
    function applyUIMode(mode){
      mode=normalizeUIMode(mode);
      const root=document.documentElement;
      root.dataset.openxUiMode=mode;
      root.classList.toggle('openx-ui-light-mode',mode==='light');
      root.style.setProperty('--openx-ui-mode-surface',mode==='light'?'rgba(255,255,255,.94)':'rgba(20,25,45,.85)','important');
      root.style.setProperty('--openx-ui-mode-strong',mode==='light'?'#ffffff':'rgba(11,16,28,.96)','important');
      root.style.setProperty('--openx-ui-mode-control',mode==='light'?'rgba(248,250,252,.96)':'rgba(30,41,59,.72)','important');
      root.style.setProperty('--openx-ui-mode-text',mode==='light'?'#0f172a':'#f8fafc','important');
      root.style.setProperty('--openx-ui-mode-muted',mode==='light'?'#475569':'#cbd5e1','important');
      root.style.setProperty('--openx-ui-mode-border',mode==='light'?'rgba(100,116,139,.22)':'rgba(148,163,184,.22)','important');
      root.style.setProperty('--openx-ui-mode-overlay',mode==='light'?'rgba(15,23,42,.24)':'rgba(2,6,23,.64)','important');
      document.querySelectorAll('#openxCleanModeToggle button').forEach(btn=>btn.classList.toggle('selected',btn.dataset.uiMode===mode));
    }
    function closeTheme(restoreTheme=false){
      if(restoreTheme){
        if(uiColorSnapshot) applyUIColor(uiColorSnapshot);
        if(uiModeSnapshot) applyUIMode(uiModeSnapshot);
      }
      modal.classList.add('hidden');
    }
    function openTheme(){
      pendingLayout=localStorage.getItem('smartboard_bgPattern')||'plain';
      pendingBg=localStorage.getItem('smartboard_bgColor')||'#ffffff';
      pendingUIColor=normalizeUIColor(localStorage.getItem('openx-ui-color')||'#5d35ff');
      pendingUIMode=normalizeUIMode(localStorage.getItem('openx-ui-mode')||'dark');
      uiColorSnapshot=pendingUIColor;
      uiModeSnapshot=normalizeUIMode(localStorage.getItem('openx-ui-mode')||'dark');
      $('openxCleanCustomColor').value=/^#[0-9a-f]{6}$/i.test(pendingBg)?pendingBg:'#ffffff';
      refreshTheme(); modal.classList.remove('hidden');
    }
    function refreshTheme(){
      document.querySelectorAll('#openxCleanLayouts button').forEach(b=>b.classList.toggle('selected',b.dataset.layout===pendingLayout));
      document.querySelectorAll('#openxCleanColors button').forEach(b=>b.classList.toggle('selected',b.dataset.bg.toLowerCase()===String(pendingBg).toLowerCase()));
      document.querySelectorAll('#openxCleanModeToggle button').forEach(b=>b.classList.toggle('selected',b.dataset.uiMode===pendingUIMode));
      applyUIMode(normalizeUIMode(pendingUIMode||'dark'));
      applyUIColor(normalizeUIColor(pendingUIColor||'#5d35ff'));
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
    $('openxCleanModeToggle').addEventListener('click',e=>{
      const b=e.target.closest('button[data-ui-mode]');
      if(!b) return;
      pendingUIMode=normalizeUIMode(b.dataset.uiMode);
      applyUIMode(pendingUIMode);
      refreshTheme();
    });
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
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.classList.contains('hidden'))closeTheme(true)});
    $('openxCleanThemeApply').onclick=()=>{
      try{
        localStorage.setItem('smartboard_bgPattern',pendingLayout||'plain');
        localStorage.setItem('smartboard_bgColor',pendingBg||'#ffffff');
        if(typeof currentBgPattern!=='undefined') currentBgPattern=pendingLayout||'plain';
        if(typeof currentBgColor!=='undefined') currentBgColor=pendingBg||'#ffffff';
        if(typeof updateTheme==='function') updateTheme(pendingBg||'#ffffff');
        const chosenUI=normalizeUIColor(pendingUIColor||'#5d35ff');
        const chosenMode=normalizeUIMode(pendingUIMode||'dark');
        localStorage.setItem('openx-ui-color',chosenUI);
        localStorage.setItem('openx-ui-mode',chosenMode);
        uiColorSnapshot=chosenUI;
        uiModeSnapshot=chosenMode;
        applyUIMode(chosenMode);
        applyUIColor(chosenUI);
        if(typeof redrawBoard==='function') redrawBoard();
      }catch(err){console.error('Theme apply error',err);}
      closeTheme();
    };
    document.addEventListener('click',e=>{if(!fly.contains(e.target)&&!e.target.closest('#openxImportMenuBtn,#openxExportMenuBtn'))closeFly();});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();




