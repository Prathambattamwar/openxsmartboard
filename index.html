<!DOCTYPE html>

<html lang="en">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>OpenX Smartboard</title>
<link href="styles.css" rel="stylesheet"/>
<!-- Export / Import support libraries -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"></script>
<script type="text/javascript" src="https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js"></script>

<!-- Dynamic Theme Mapping & Popover Styles (METALLIC THEME APPLIED) -->
<style>
    :root {
      /* Metallic Silver/Steel Gradients */
      --tb-bg: linear-gradient(145deg, #e2e8f0, #94a3b8);
      --tb-border: #64748b;
      --tb-text: #0f172a;
      --tb-icon: #1e293b;
      --tb-hover: linear-gradient(145deg, #cbd5e1, #64748b);
    }
    
    .toolbar-container, .popover, .dropdown-menu, .page-card, .sim-modal-content, .profile-modal-content {
      background: var(--tb-bg) !important;
      border-color: var(--tb-border) !important;
      color: var(--tb-text) !important;
      /* Metallic 3D bevel and drop shadow */
      box-shadow: 0 15px 35px rgba(0,0,0,0.35), inset 0 2px 3px rgba(255,255,255,0.7), inset 0 -2px 5px rgba(0,0,0,0.2) !important;
    }

    .tool, .menu-section-title {
      color: var(--tb-icon) !important;
    }

    .tool:hover, .menu-btn:hover, .sim-tab-btn:hover {
      background: var(--tb-hover) !important;
      box-shadow: inset 0 1px 3px rgba(0,0,0,0.3) !important;
    }
    
    .menu-btn {
      background: transparent !important;
      border-color: var(--tb-border) !important;
      color: var(--tb-text) !important;
    }

    /* Force square with rounded corners for native color pickers */
    input[type="color"], 
    input[type="color"]::-webkit-color-swatch {
      border-radius: 8px !important;
    }

    /* Multi-Tap Popover Base */
    .popover {
      position: fixed;
      z-index: 10001;
      border-radius: 16px;
      border: 1px solid var(--tb-border);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
      pointer-events: auto;
      transform: translateX(-50%);
    }

    .popover-arrow {
      position: absolute;
      bottom: -7px;
      left: 50%;
      transform: translateX(-50%) rotate(45deg);
      width: 14px;
      height: 14px;
      background: var(--tb-bg);
      border-right: 1px solid var(--tb-border);
      border-bottom: 1px solid var(--tb-border);
      z-index: -1;
    }

    /* Color Grid Styles */
    .color-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }

    .color-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: none;
      cursor: pointer;
      transition: transform 0.1s;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    }

    .color-btn:hover {
      transform: scale(1.1);
    }

    /* Connected Profile & Exit Toolbar Group */
    .connected-tools {
      display: flex;
      background: rgba(0, 0, 0, 0.08);
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid var(--tb-border);
      box-shadow: inset 0 1px 3px rgba(0,0,0,0.15);
    }
    .connected-tools .tool {
      border-radius: 0 !important;
      margin: 0 !important;
    }
    .connected-tools .tool:first-child {
      border-right: 1px solid var(--tb-border);
    }

    /* Profile Modal & OpenX Card Styles */
    .profile-scene {
      width: 380px;
      height: 235px;
      perspective: 1200px;
      cursor: pointer;
      margin: 0 auto;
    }
    .profile-card-inner {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      transition: transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .profile-scene.is-flipped .profile-card-inner {
      transform: rotateY(180deg);
    }
    .p-card-face {
      position: absolute;
      inset: 0;
      border-radius: 16px;
      box-shadow: 0 15px 30px rgba(0,0,0,0.5);
      border: 1px solid rgba(255,255,255,0.25);
      overflow: hidden;
      color: #f9fafb;
      -webkit-backface-visibility: hidden;
      backface-visibility: hidden;
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .p-card-front {
      background: linear-gradient(135deg, #2b323c 0%, #1e232a 50%, #121519 100%);
    }
    .p-card-back {
      background: linear-gradient(135deg, #1e232a 0%, #121519 100%);
      transform: rotateY(180deg);
      padding: 0;
    }

    /* Simulations Modal Specific Styles */
    .sim-subject-header {
      padding: 12px;
      background: linear-gradient(145deg, #cbd5e1, #94a3b8);
      margin-top: 8px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 700;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: var(--tb-text);
      transition: all 0.2s;
      border: 1px solid #64748b;
      box-shadow: inset 0 1px 1px rgba(255,255,255,0.5);
    }
    .sim-subject-header:hover {
      filter: brightness(0.95);
    }
    .sim-chapter-title {
      font-size: 0.75rem;
      color: var(--tb-icon);
      margin: 12px 0 6px 12px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      font-weight: 700;
    }
    .sim-item {
      padding: 10px 12px 10px 24px;
      font-size: 0.9rem;
      color: var(--tb-text);
      cursor: pointer;
      border-radius: 8px;
      transition: all 0.15s;
      margin-bottom: 2px;
    }
    .sim-item:hover {
      background: linear-gradient(145deg, #64748b, #475569);
      color: white;
    }
    .sim-tab-btn {
      flex: 1;
      padding: 14px 4px;
      background: transparent;
      border: none;
      cursor: pointer;
      font-weight: 600;
      font-size: 14px;
      color: var(--tb-icon);
      border-bottom: 3px solid transparent;
      transition: all 0.2s;
    }
    .sim-tab-btn.active {
      color: var(--tb-text);
      border-bottom: 3px solid #334155;
    }

    /* Authentication Overlay Animations */
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes spin { 100% { transform: rotate(360deg); } }
  </style>
<!-- OpenX Smartboard PWA -->
<link href="./manifest.json" rel="manifest"/>
<meta content="#5d35ff" name="theme-color"/>
<meta content="yes" name="mobile-web-app-capable"/>
<meta content="yes" name="apple-mobile-web-app-capable"/>
<meta content="default" name="apple-mobile-web-app-status-bar-style"/>
<meta content="Open X Smartboard" name="apple-mobile-web-app-title"/>
<link href="./icon.png" rel="apple-touch-icon"/>
<script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
<style>
/* FINAL: each replacement SVG fills the existing toolbar button */
.tool > img.openx-new-icon {
  width: 34px !important;
  height: 34px !important;
  min-width: 34px !important;
  min-height: 34px !important;
  max-width: 34px !important;
  max-height: 34px !important;
  display: block !important;
  object-fit: contain !important;
  object-position: center !important;
  flex: 0 0 34px !important;
  pointer-events: none !important;
  user-select: none !important;
}

/* The wide Simulations artwork gets more horizontal space */
#btnOpenSimulations > img.openx-new-icon, #btnOpenSimulations > svg {
  width: 38px !important;
  height: 30px !important;
  min-width: 38px !important;
  min-height: 30px !important;
  max-width: 38px !important;
  max-height: 30px !important;
}

/* Do not add or change icon boundaries/boxes */
.tool { overflow: visible !important; }
</style>
<style id="openxPeriodicStyles">
/* OPENX CLASSIC PERIODIC TABLE — replaces the old neon UI */
.openx-periodic-modal{position:fixed;inset:0;z-index:10000050;background:rgba(8,15,25,.58);backdrop-filter:blur(7px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}
.openx-periodic-modal.hidden{display:none!important}
.openx-periodic-panel{width:min(1500px,99vw);height:99vh;max-height:99vh;background:#f7f7f5;border:1px solid #cfd3d7;border-radius:18px;box-shadow:0 30px 90px rgba(0,0,0,.42);overflow:hidden;display:flex;flex-direction:column;color:#15181c;font-family:"Segoe UI",Arial,sans-serif}
.openx-periodic-header{height:clamp(42px,6vh,52px);flex:0 0 clamp(42px,6vh,52px);display:flex;align-items:center;justify-content:center;padding:0 68px;border-bottom:1px solid #d9dde1;background:#fff;position:relative}
.openx-periodic-title{font-size:clamp(20px,2.1vw,34px);font-weight:850;letter-spacing:.2px;color:#101318;text-align:center}.openx-periodic-sub{display:none}.openx-periodic-close{position:absolute;right:14px;top:50%;transform:translateY(-50%);width:clamp(30px,4vw,36px);height:clamp(30px,4vw,36px);border-radius:10px;border:1px solid #c8cdd2;background:#fff;color:#20252b;font-size:25px;cursor:pointer;line-height:1;transition:.15s}.openx-periodic-close:hover{background:#f0f2f4;transform:scale(1.05)}
.openx-periodic-stage{flex:1;min-height:0;overflow:hidden;padding:clamp(6px,1vh,10px) clamp(8px,1.3vw,16px) clamp(6px,1vh,10px);box-sizing:border-box;background:linear-gradient(#fafafa,#f1f1ef);display:flex;align-items:flex-start;justify-content:center}
.openx-classic-wrap{width:min(1420px,100%);min-width:0;padding:0 2px 4px}
.openx-axis{display:grid;grid-template-columns:clamp(42px,4.5vw,62px) repeat(18,minmax(38px,1fr));gap:0;margin-bottom:1px;align-items:end}.openx-axis-corner{font-size:clamp(9px,1vw,13px);font-weight:700;line-height:1.35;padding:0 4px 5px;color:#333}.openx-group-head{height:clamp(28px,4.2vh,38px);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:4px}.openx-group-num{font-size:clamp(12px,1.45vw,17px);font-weight:750}.openx-group-roman{font-size:clamp(7px,.8vw,10px);font-weight:650;color:#333;margin-top:2px}
.openx-classic-grid{display:grid;grid-template-columns:clamp(42px,4.5vw,62px) repeat(18,minmax(38px,1fr));grid-template-rows:repeat(10,clamp(42px,7vh,68px));gap:1px;position:relative}.openx-period-num{grid-column:1;display:flex;align-items:center;justify-content:center;font-size:clamp(13px,1.7vw,19px);font-weight:700;color:#24282d}.openx-series-label{grid-column:1;display:flex;align-items:center;justify-content:flex-end;text-align:right;padding-right:10px;font-size:clamp(8px,.9vw,12px);font-weight:700;color:#30343a;line-height:1.25}
#openx-periodic-table{grid-column:2 / 20;grid-row:1 / 11;display:grid;grid-template-columns:repeat(18,minmax(38px,1fr));grid-template-rows:repeat(10,clamp(42px,7vh,68px));gap:1px;position:relative}
.openx-element,.openx-series-placeholder{border:1px solid rgba(24,28,32,.48);border-radius:0;display:flex;flex-direction:column;justify-content:center;align-items:center;cursor:pointer;position:relative;box-shadow:none;transition:transform .12s ease,box-shadow .12s ease,filter .12s ease;box-sizing:border-box;padding:clamp(2px,.35vw,4px);min-width:0;min-height:0;color:#14171b;font-family:inherit}.openx-element:hover{transform:scale(1.045);box-shadow:0 7px 16px rgba(0,0,0,.18);filter:saturate(1.06);z-index:30}
.openx-el-num{font-size:clamp(8px,.85vw,11px);position:absolute;top:4px;left:5px;font-weight:600;color:#24282d}.openx-el-symbol{font-size:clamp(17px,2vw,29px);font-weight:850;line-height:1;margin-top:5px}.openx-el-name{font-size:clamp(6px,.68vw,10px);font-weight:550;width:100%;text-align:center;line-height:1.12;margin-top:clamp(2px,.45vh,5px);color:#24282d;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.openx-series-placeholder{cursor:default;background:linear-gradient(135deg,#f0d8f0,#d9b4dc);font-size:clamp(8px,.9vw,12px);font-weight:800;color:#333}
.openx-legend{display:flex;flex-wrap:nowrap;gap:clamp(5px,1vw,16px);justify-content:center;align-items:center;margin-top:clamp(5px,1vh,10px);padding:clamp(4px,.8vh,8px) 4px 0;border-top:1px solid #d8d8d5}.openx-legend-item{display:flex;align-items:center;gap:5px;font-size:clamp(7px,.75vw,11px);font-weight:650;color:#333}.openx-legend-swatch{width:clamp(12px,1.6vw,20px);height:clamp(12px,1.6vw,20px);border:1px solid rgba(20,24,28,.45)}
.openx-element-info{position:absolute;inset:0;z-index:10000060;background:rgba(10,12,15,.5);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}.openx-element-info.hidden{display:none!important}.openx-info-card{width:min(430px,92vw);background:#fff;border:1px solid #c8cdd2;border-radius:18px;padding:26px;box-shadow:0 20px 55px rgba(0,0,0,.3);text-align:center;color:#16191d;position:relative}.openx-info-card h1{margin:8px 0 0;color:#111;font-size:48px}.openx-info-card h3{margin:5px 0 0;color:#4a5057;font-weight:600;font-size:18px}.openx-info-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:22px;text-align:left;background:#f4f5f6;padding:14px;border-radius:12px;border:1px solid #d7dbe0}.openx-info-grid div{font-size:14px}.openx-info-grid span{color:#6a7077;font-size:10px;display:block;margin-bottom:4px;text-transform:uppercase;letter-spacing:.8px}.openx-info-close{margin-top:20px;width:100%;padding:11px;background:#171a1f;color:#fff;border:0;border-radius:9px;font-weight:800;letter-spacing:1px;cursor:pointer}

/* ONE-SCREEN FIT: keep the complete table, series and legend visible without scrolling */
@media (max-height:820px){
  .openx-periodic-panel{height:100vh;max-height:100vh;border-radius:0}
  .openx-periodic-modal{padding:0}
  .openx-periodic-stage{padding:5px 8px}
  .openx-classic-grid,#openx-periodic-table{grid-template-rows:repeat(10,clamp(38px,6.65vh,56px))}
  .openx-group-head{height:clamp(24px,3.7vh,31px)}
  .openx-legend{margin-top:4px;padding-top:4px}
}
@media (max-width:1100px){
  .openx-periodic-stage{overflow:auto}
  .openx-classic-wrap{min-width:960px}
  .openx-legend{flex-wrap:wrap}
}
@media(max-width:900px){.openx-periodic-panel{width:100vw;height:100vh;border-radius:0}.openx-periodic-stage{padding:10px}.openx-classic-wrap{min-width:980px}.openx-classic-grid{grid-template-columns:52px repeat(18,52px);grid-template-rows:repeat(10,72px)}#openx-periodic-table{grid-template-columns:repeat(18,52px);grid-template-rows:repeat(10,72px)}.openx-axis{grid-template-columns:52px repeat(18,52px)}.openx-element,.openx-series-placeholder{padding:3px}.openx-el-symbol{font-size:24px}.openx-el-name{font-size:8px}.openx-periodic-title{font-size:22px}}
</style>
</head>
<body>
<!-- OpenX intro video temporarily disabled for bandwidth testing. -->
<!-- ========================================== -->
<!-- AUTHENTICATION & LICENSE OVERLAY           -->
<!-- ========================================== -->
<!-- <div id="authOverlay" style="position: fixed; inset: 0; background: #0f172a; z-index: 9999999; display: flex; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
<div style="background: rgba(255, 255, 255, 0.03); padding: 40px 20px; border-radius: 24px; text-align: center; max-width: 600px; width: 95%; border: 1px solid rgba(255, 255, 255, 0.08); box-shadow: 0 20px 40px rgba(0,0,0,0.5); backdrop-filter: blur(16px); animation: fadeIn 0.3s ease-out;"> -->
<!-- Step 1: Google Login -->
<!-- <div id="authStepLogin">
<img alt="OpenX Smartboard" src="./icon.png" style="width: 76px; height: 76px; object-fit: contain; border-radius: 18px; display: block; margin: 0 auto 20px auto;"/>
<h2 style="color: white; margin-bottom: 8px; font-size: 24px; font-weight: 700;">Welcome to OpenX</h2>
<p style="color: #94a3b8; margin-bottom: 32px; font-size: 15px;">Sign in to access your smartboard canvas.</p>
<button id="btnGoogleLogin" style="background: white; color: #0f172a; border: none; padding: 14px 24px; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; box-shadow: 0 4px 12px rgba(255,255,255,0.1); transition: transform 0.1s;">
<svg style="width: 22px; height: 22px;" viewbox="0 0 24 24">
<path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
<path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
<path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
<path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
</svg>
      Sign in with Google
    </button>
</div> -->
<!-- Step 2: License Key Input -->
<!-- <div class="hidden" id="authStepKey" style="width: 100%; display: flex; flex-direction: column; align-items: center;">
<div class="orbit-container" id="orbitContainer" style="margin-bottom: 20px; width: 120px; height: 120px; position: relative; display: flex; align-items: center; justify-content: center;">
<div class="orbit" id="orbitArea" style="position: relative; width: 120px; height: 120px;">
<svg class="orbit__ring" style="width: 120px; height: 120px; display: block;" viewbox="0 0 120 120">
<circle class="orbit__path" cx="60" cy="60" r="48"></circle>
</svg>
<div class="orbit__hub" id="orbitHub" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 48px; height: 48px; background: rgba(93, 53, 255, 0.15); border: 1px solid rgba(93, 53, 255, 0.35); border-radius: 14px; display: flex; align-items: center; justify-content: center; z-index: 2;">
<svg class="key-icon" fill="none" id="keyIcon" stroke="#818cf8" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" style="width: 22px; height: 22px;" viewbox="0 0 24 24"><path d="M21 2l-2 2m-1.5 1.5l1.5 1.5m-3 1.5l1.5 1.5M15 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm-3 6a3 3 0 1 1 6 0 3 3 0 0 1-6 0z"></path></svg>
<svg class="check-icon hidden" fill="none" id="checkIcon" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" style="width: 24px; height: 24px;" viewbox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
</div>
</div>
</div>
<h2 style="color: white; margin-bottom: 8px; font-size: 1.55rem; font-weight: 700;">Activate License</h2>
<p style="color: #94a3b8; font-size: 0.88rem; line-height: 1.45; max-width: 400px; margin-bottom: 24px;">
         Enter your access key. If this is a new key, it will be <strong>permanently bound</strong> to your current Google account.
        </p>
<form id="licenseForm" style="width: 100%; display: flex; flex-direction: column; align-items: center;">
<div class="key-inputs-container" id="keyInputsContainer" style="display: flex; align-items: center; justify-content: center; gap: 6px; margin-bottom: 20px; width: 100%; flex-wrap: wrap;">
<div class="input-group" style="display: flex; gap: 5px;"><input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/></div>
<span class="hyphen" style="color: #94a3b8; font-size: 1.1rem; font-weight: 700; padding: 0 1px;">-</span>
<div class="input-group" style="display: flex; gap: 5px;"><input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/></div>
<span class="hyphen" style="color: #94a3b8; font-size: 1.1rem; font-weight: 700; padding: 0 1px;">-</span>
<div class="input-group" style="display: flex; gap: 5px;"><input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/></div>
<span class="hyphen" style="color: #94a3b8; font-size: 1.1rem; font-weight: 700; padding: 0 1px;">-</span>
<div class="input-group" style="display: flex; gap: 5px;"><input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/> <input autocomplete="off" class="key-box" maxlength="1" type="text"/></div>
</div>
<div class="status-message" id="statusMessage" style="font-size: 0.88rem; min-height: 20px; margin-bottom: 16px; font-weight: 500;"></div>
<button class="primary-btn" disabled="" id="submitBtn" style="width: 100%; padding: 13px; border: none; border-radius: 12px; background-color: #5d35ff; color: #ffffff; font-size: 0.98rem; font-weight: 600; cursor: pointer; margin-bottom: 12px; box-shadow: 0 4px 12px rgba(93, 53, 255, 0.3);" type="submit">
<span class="btn-text">Unlock Smartboard</span>
</button>
</form>
</div> -->
<!-- Loading State -->
<!-- <div class="hidden" id="authLoading" style="color: #94a3b8; font-size: 15px; margin-top: 24px;">
<svg fill="none" height="28" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" style="animation: spin 1s linear infinite; margin: 0 auto 12px auto; display: block;" viewbox="0 0 24 24" width="28"><line x1="12" x2="12" y1="2" y2="6"></line><line x1="12" x2="12" y1="18" y2="22"></line><line x1="4.93" x2="7.76" y1="4.93" y2="7.76"></line><line x1="16.24" x2="19.07" y1="16.24" y2="19.07"></line><line x1="2" x2="6" y1="12" y2="12"></line><line x1="18" x2="22" y1="12" y2="12"></line><line x1="4.93" x2="7.76" y1="19.07" y2="16.24"></line><line x1="16.24" x2="19.07" y1="7.76" y2="4.93"></line></svg>
<span id="authLoadingText">Authenticating...</span>
</div>
<button class="hidden" id="btnLogout" style="background: transparent; color: #64748b; border: none; font-size: 13px; cursor: pointer; margin-top: 24px; transition: color 0.2s;">Sign out &amp; Use different account</button>
</div>
</div> -->
<!-- ========================================== -->
<!-- OPENX STYLUS PANEL (METALLIC + NEW PENS) -->
<!-- ========================================== -->
<div aria-hidden="true" class="openx-stylus-modal hidden" id="openxStylusModal">
<div aria-label="Stylus settings" aria-modal="true" class="openx-stylus-panel" role="dialog">
<div class="openx-stylus-header"><span id="openxStylusTitle">Pen</span><button aria-label="Close stylus panel" id="openxStylusClose" type="button">×</button></div>
<div class="openx-stylus-body">
<div class="openx-stylus-left">
<div class="openx-stylus-controls">
<input aria-label="Stylus thickness" id="openxStylusSize" max="100" min="1" type="range" value="3"/>

<!-- NEW: Text Pen Language Selector (Matches your dark metallic theme) -->
<select id="textPenInputLang" style="margin-left: 12px; padding: 6px 10px; border-radius: 8px; background: #202a35; color: #fff; border: 1px solid #68727d; outline: none; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 3px rgba(0,0,0,0.5);">
    <option value="en">English</option>
    <option value="hi">Hindi (हिन्दी)</option>
    <option value="mr">Marathi (मराठी)</option>
    <option value="gu">Gujarati (ગુજરાતી)</option>
    <option value="bn">Bengali (বাংলা)</option>
    <option value="ne">Nepali (नेपाली)</option>
    <option value="ta">Tamil (தமிழ்)</option>
    <option value="te">Telugu (తెలుగు)</option>
    <option value="kn">Kannada (ಕನ್ನಡ)</option>
    <option value="ml">Malayalam (മലയാളം)</option>
    <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
    <option value="ur">Urdu (اردو)</option>
    <option value="or">Odia (ଓଡ଼ିଆ)</option>
    <option value="as">Assamese (অসমীয়া)</option>
    <option value="sa">Sanskrit (संस्कृतम्)</option>
    <option value="mai">Maithili (मैथिली)</option>
    <option value="bho">Bhojpuri (भोजपुरी)</option>
</select>
<button aria-label="Current color" class="openx-stylus-color-preview" id="openxStylusColorPreview" type="button"></button>
</div>
<div aria-label="Stylus tools" class="openx-stylus-tray" id="openxStylusTray">
<!-- Exact required order: 1 Pen, 2 Rainbow Pen, 3 Highlighter, 4 Chinese Pen, 5 Text Pen, 6 Magic Pen -->
<button aria-label="Pen" class="openx-stylus-tool active" data-openx-name="Pen" data-openx-tool="pen" title="Pen" type="button"><span class="openx-tool-art pencil-art"></span></button>
<button aria-label="Rainbow Pen" class="openx-stylus-tool" data-openx-name="Rainbow Pen" data-openx-tool="marker" title="Rainbow Pen" type="button"><span class="openx-tool-art brush-art"></span></button>
<button aria-label="Highlighter" class="openx-stylus-tool" data-openx-name="Highlighter" data-openx-tool="highlighter" title="Highlighter" type="button"><span class="openx-tool-art highlighter-art"></span></button>
<button aria-label="Chinese Pen" class="openx-stylus-tool" data-openx-name="Chinese Pen" data-openx-tool="chinese" title="Chinese Pen" type="button"><span class="openx-tool-art chinese-pen-art"></span></button>
<button aria-label="Text Pen" class="openx-stylus-tool" data-openx-name="Text Pen" data-openx-tool="textpen" title="Text Pen" type="button"><span class="openx-tool-art textpen-art"></span></button>
<button aria-label="Magic Pen" class="openx-stylus-tool" data-openx-name="Magic Pen" data-openx-tool="glitter" title="Magic Pen" type="button"><span class="openx-tool-art magic-art"></span></button>
</div>
</div>
<div class="openx-stylus-colors" id="openxStylusColors"></div>
</div>
</div>
</div>
<!-- ========================================== -->
<canvas id="board"></canvas>
<!-- OPENX PULL-DOWN ROUGH PAGE -->
<div aria-hidden="true" id="roughPagePanel">
<canvas id="roughPageCanvas"></canvas>
</div>
<div aria-label="Pull down rough page" id="roughPageStrip">
<div aria-label="Pull rough page" id="roughPageRing" role="button"></div>
</div>
<input accept="image/*" class="hidden" id="imageInput" type="file">
<input accept="application/pdf,.pdf" class="hidden" id="pdfImportInput" type="file"/>
<input accept=".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation" class="hidden" id="pptImportInput" type="file"/>
<input accept="video/*" class="hidden" id="videoImportInput" type="file"/>
<input accept=".oxsb,application/json" class="hidden" id="projectInput" type="file"/>
<!-- ========================================== -->
<!-- DYNAMIC POPOVERS (Activated by Multi-Tap)  -->
<!-- ========================================== -->
<!-- Size Popover (Double Tap) -->
<div class="popover hidden" id="size-popover">
<div class="popover-arrow"></div>
<div class="size-preview" title="Tap to open Color Palette">
<div class="size-preview-circle" id="sizePreviewCircle"></div>
</div>
<input id="sizePicker" max="100" min="1" style="width: 140px; cursor: pointer;" type="range" value="4"/>
<span id="sizeValue" style="font-size: 16px; font-weight: 700; margin-top: 8px; text-align: center;">4px</span>
</div>
<!-- Color Popover (Triple Tap or Click Circle) -->
<div class="popover hidden" id="color-popover">
<div class="popover-arrow"></div>
<div style="font-size: 12px; font-weight: 700; margin-bottom: 12px; color: var(--tb-text); text-transform: uppercase;">Tool Color</div>
<div class="color-grid" id="colorGrid">
<!-- Color buttons dynamically injected by app.js -->
</div>
</div>
<!-- ========================================== -->
<!-- MAIN MENU & DIRECT EXIT (Bottom Left)      -->
<!-- ========================================== -->
<div aria-label="Main Menu" class="toolbar-container toolbar-profile-left neon-toolbar" style="position: relative; display: flex; gap: 8px; align-items: center;">
<button class="tool" id="btnOpenProfile" title="Profile"><div class="icon-box profile-avatar-box"><svg fill="white" stroke="none" viewbox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path></svg></div><span class="tool-label">Profile</span></button>
<button class="tool" id="btnMainMenu" title="Main Menu"><div class="icon-box"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><line x1="3" x2="21" y1="12" y2="12"></line><line x1="3" x2="21" y1="6" y2="6"></line><line x1="3" x2="21" y1="18" y2="18"></line></svg></div><span class="tool-label">Main Menu</span></button>
<button class="tool" id="btnDirectExit" title="Exit App"><div class="icon-box"><svg fill="none" height="24" stroke="#ef4444" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" x2="9" y1="12" y2="12"></line></svg></div><span class="tool-label">Exit</span></button><div class="dropdown-menu hidden" id="mainMenuDropdown" style="position: absolute; bottom: 65px; left: 0; width: 230px; z-index: 10005; max-height: 75vh; overflow-y: auto; text-align: left;">
<button class="menu-btn" id="menuItemProfile" style="text-align: left; padding: 10px;">👤 Profile</button>
<div style="height: 1px; background: var(--tb-border); margin: 4px 0;"></div>
<button class="menu-btn" id="menuItemNew" style="text-align: left; padding: 10px;">📄 New Board</button>
<button class="menu-btn" id="btnOpenDocMenu" style="text-align: left; padding: 10px;">📂 Open...</button>
<button class="menu-btn" id="btnSaveCurrentMenu" style="text-align: left; padding: 10px;">💾 Save</button>
<button class="menu-btn" id="btnSaveAllMenu" style="text-align: left; padding: 10px;">📝 Save As...</button>
<div style="height: 1px; background: var(--tb-border); margin: 4px 0;"></div>
<!-- Import / Export / Theme: fixed-size menu actions -->
<button class="menu-btn openx-main-menu-action" id="openxImportMenuBtn" style="text-align: left; padding: 10px; width: 100%; display: flex; justify-content: space-between;" type="button">📥 Import <span>▸</span></button>
<button class="menu-btn openx-main-menu-action" id="openxExportMenuBtn" style="text-align: left; padding: 10px; width: 100%; display: flex; justify-content: space-between;" type="button">📤 Export <span>▸</span></button>
<button class="menu-btn openx-main-menu-action" id="openxThemeMenuBtn" style="text-align: left; padding: 10px; width: 100%; display: flex; justify-content: space-between;" type="button">🎨 Theme <span>▸</span></button>
<!-- Settings Submenu -->
<div class="menu-accordion" style="width: 100%;">
<button class="menu-btn" onclick="this.nextElementSibling.classList.toggle('hidden')" style="text-align: left; padding: 10px; width: 100%; display: flex; justify-content: space-between;">⚙️ Settings <span>▾</span></button>
<div class="hidden" style="padding: 10px 15px;">
<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
<span style="font-size: 13px; font-weight: 600;">Multitouch</span>
<label style="position: relative; display: inline-block; width: 36px; height: 20px; cursor: pointer;">
<input checked="" id="mainMultitouchToggle" style="opacity: 0; width: 0; height: 0;" type="checkbox"/>
<span style="position: absolute; inset: 0; background-color: #5d35ff; border-radius: 24px;"></span>
</label>
</div>
<div style="display: flex; flex-direction: column; gap: 6px;">
<div style="display: flex; justify-content: space-between; align-items: center;">
<span style="font-size: 13px; font-weight: 600;">Palm Eraser</span>
<span id="mainPalmSizeDisplay" style="font-size: 13px; font-weight: 700; color: #5d35ff;">75px</span>
</div>
<input id="mainPalmSizePicker" max="100" min="40" style="width: 100%; cursor: pointer;" type="range" value="75"/>
</div>
</div>
</div>
</div></div>
<!-- ========================================== -->
<!-- MAIN TOOLBAR (Floating Bottom Center)      -->
<!-- ========================================== -->
<div class="toolbar-container toolbar-bottom neon-toolbar" style="position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; z-index: 10000;">
<div class="tool-group" style="position:relative;">
<button class="tool" id="btnSelect" data-tool="select" title="Select"><div class="icon-box"><svg viewbox="0 0 24 24"><path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"></path></svg></div><span class="tool-label">Select</span></button>
</div>
<div class="tool-group" style="position: relative;"><button class="tool active" id="btnStylusGroup" title="Stylus Tools"><div class="icon-box"><svg viewbox="0 0 24 24"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg></div><span class="tool-label">Stylus Tools</span></button><div class="horizontal-popover hidden" id="stylus-popover">
<button class="tool active" data-tool="pen" title="Pen"><svg fill="none" height="22" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="22"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg></button>
<button class="tool" data-tool="chinese" title="Chinese Pen"><svg fill="none" height="22" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="22"><path d="M12 19l7-7 3 3-7 7-3-3z"></path><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><path d="M2 2l7.586 7.586"></path><circle cx="11" cy="11" fill="currentColor" r="2"></circle></svg></button>
<button class="tool" data-tool="highlighter" title="Highlighter"><svg fill="none" height="22" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="22"><path d="M21 16l-9 9-9-9 9-9 9 9z"></path><path d="M16.5 11.5L21 7l-5-5-4.5 4.5"></path></svg></button>
<button class="tool" data-tool="textpen" title="Text Pen"><svg fill="none" height="22" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="22"><polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" x2="15" y1="20" y2="20"></line><line x1="12" x2="12" y1="4" y2="20"></line></svg></button>
<button class="tool" data-tool="glitter" title="Glitter Pen"><svg fill="none" height="22" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="22"><path d="M12 2l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"></path></svg></button>
<button class="tool rainbow-pen-tool" data-tool="marker" title="Rainbow Pen" aria-label="Rainbow Pen"><svg viewbox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="#ff4d4d" d="M4 17a8 8 0 0 1 16 0h-2a6 6 0 0 0-12 0z"></path><path fill="#ffb703" d="M6.5 17a5.5 5.5 0 0 1 11 0h-2a3.5 3.5 0 0 0-7 0z"></path><path fill="#22c55e" d="M9 17a3 3 0 0 1 6 0h-2a1 1 0 0 0-2 0z"></path><path fill="#3b82f6" d="M3 19h18v2H3z"></path></svg></button>
</div></div>
<div class="tool-group" style="position: relative;"><button class="tool" id="btnShapesGroup" title="Shapes"><div class="icon-box"><svg viewbox="0 0 24 24"><rect height="7" rx="1" width="7" x="3" y="3"></rect><circle cx="17.5" cy="6.5" r="3.5"></circle><path d="M14 14h7v7h-7z"></path><polygon points="6.5,14 10,21 3,21"></polygon></svg></div><span class="tool-label">Shapes</span></button><div class="horizontal-popover hidden" id="shapes-popover">
<button class="tool" data-tool="line" title="Line"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><line x1="4" x2="20" y1="20" y2="4"></line></svg></button>
<button class="tool" data-tool="circle" title="Circle"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><circle cx="12" cy="12" r="10"></circle></svg></button>
<button class="tool" data-tool="rect" title="Rectangle"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><rect height="18" rx="2" ry="2" width="18" x="3" y="3"></rect></svg></button>
<button class="tool" data-tool="triangle" title="Triangle"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><path d="M12 2L2 22h20L12 2z"></path></svg></button>
<button class="tool" data-tool="pentagon" title="Pentagon"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><path d="M12 2L2 9l4 13h12l4-13z"></path></svg></button>
<button class="tool" data-tool="hexagon" title="Hexagon"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><path d="M12 2L3 7v10l9 5 9-5V7z"></path></svg></button>
<button class="tool" data-tool="heptagon" title="Heptagon"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><path d="M12 2L4 7v8l6 7h4l6-7V7z"></path></svg></button>
<button class="tool" data-tool="octagon" title="Octagon"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><path d="M7.76 2L2 7.76v8.48L7.76 22h8.48L22 16.24V7.76L16.24 2H7.76z"></path></svg></button>
<button class="tool" data-tool="cylinder" title="Cylinder"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><path d="M12 5c-4.42 0-8 1.79-8 4s3.58 4 8 4 8-1.79 8-4-3.58-4-8-4z"></path><path d="M4 9v6c0 2.21 3.58 4 8 4s8-1.79 8-4V9"></path></svg></button>
<button class="tool" data-tool="cube" title="Cube"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" x2="12" y1="22.08" y2="12"></line></svg></button>
<button class="tool" data-tool="cuboid" title="Cuboid"><svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="24"><rect height="12" rx="1" width="14" x="3" y="8"></rect><path d="M7 4h14v12"></path><path d="M21 4l-4 4"></path><path d="M7 4l-4 4"></path><path d="M21 16l-4 4"></path></svg></button>
<!-- NEW: PREMIUM COLOR PICKER FOR SHAPES -->
<div class="popover-divider"></div>
<div class="shape-color-wrapper" title="Change Shape Color">
<div class="shape-color-icon"></div>
<!-- Using id="colorPicker" connects this directly to app.js! -->
<input class="shape-color-picker" id="colorPicker" type="color" value="#ffffff"/>
</div>
</div></div>
<div class="tool-group openx-eraser-container" style="position:relative;">
<button class="tool" id="btnEraserMenu" title="Eraser Tools" type="button">
  <div class="icon-box openx-eraser-main-icon"><svg viewbox="0 0 24 24"><path d="M7 21l-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"></path><path d="M22 21H7"></path><path d="m13.3 6.7 5.6 5.6"></path></svg></div><span class="tool-label">Eraser</span>
</button>
<div class="horizontal-popover hidden openx-eraser-popover" id="eraser-popover" role="menu" aria-label="Eraser tools">
  <div class="openx-eraser-menu-head" aria-hidden="true">
    <span class="openx-eraser-menu-title">Eraser tools</span>
    <span class="openx-eraser-menu-hint">Choose an erase mode</span>
  </div>
  <button class="tool eraser-menu-option" id="btnNormalEraser" type="button" role="menuitem" title="Eraser">
    <span class="eraser-option-icon"><svg viewBox="0 0 24 24"><path d="M7 21l-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"></path><path d="M22 21H7"></path><path d="m13.3 6.7 5.6 5.6"></path></svg></span>
    <span class="eraser-option-copy"><strong>Erase</strong><small>Erase by dragging</small></span>
  </button>
  <button class="tool eraser-menu-option" id="btnSelectedEraser" type="button" role="menuitem" title="Selected Eraser">
    <span class="eraser-option-icon"><svg viewBox="0 0 24 24"><path d="M4 5h16v14H4z" stroke-dasharray="2 2"></path><path d="M8 17l6-6 3 3-6 6H8z"></path></svg></span>
    <span class="eraser-option-copy"><strong>Selected erase</strong><small>Draw around an area</small></span>
  </button>
  <div class="openx-eraser-divider" aria-hidden="true"></div>
  <button class="tool eraser-menu-option clear-all-option" id="btnClearAll" type="button" role="menuitem" title="Clear All">
    <span class="eraser-option-icon"><svg viewBox="0 0 24 24"><path d="M4 7h16"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M6 7l1 13h10l1-13"></path><path d="M9 7V4h6v3"></path></svg></span>
    <span class="eraser-option-copy"><strong>Clear all</strong><small>Remove everything on this page</small></span>
  </button>
</div>
</div>
<!-- Exact Ruler + Compass Icon for Geometry Tools -->
  <div class="geometry-tools-container" style="position: relative;">
    <button class="tool" id="btnGeometryTools" title="Geometry Tools">
      <div class="icon-box">
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <!-- Ruler -->
          <rect x="3" y="4" width="5" height="16" rx="1"/>
          <line x1="8" y1="8" x2="5.5" y2="8"/>
          <line x1="8" y1="12" x2="5.5" y2="12"/>
          <line x1="8" y1="16" x2="5.5" y2="16"/>
          <!-- Compass -->
          <circle cx="16" cy="5" r="1.5"/>
          <line x1="16" y1="6.5" x2="12" y2="20"/>
          <line x1="16" y1="6.5" x2="20" y2="20"/>
          <line x1="13.5" y1="14" x2="18.5" y2="14"/>
        </svg>
      </div>
      <span class="tool-label">Geometry Tools</span>
    </button><div class="dropdown-menu geometry-tools-dropdown hidden" id="geometryToolsDropdownMenu" style="width: 220px; bottom: 50px; left: -90px;">
<div class="menu-section-title">Geometry Tools</div>
<button class="menu-btn geometry-menu-btn" id="btnGeoRuler" type="button">
  <!-- Original Scale / Ruler Icon -->
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="8" width="20" height="8" rx="1"></rect>
    <line x1="6" y1="8" x2="6" y2="11"></line>
    <line x1="10" y1="8" x2="10" y2="12"></line>
    <line x1="14" y1="8" x2="14" y2="11"></line>
    <line x1="18" y1="8" x2="18" y2="12"></line>
  </svg>
  <span>Scale</span>
</button>
<button class="menu-btn geometry-menu-btn" id="btnGeoProtractor" type="button">
  <!-- Original Protractor Icon -->
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 17A10 10 0 0 1 22 17Z"></path>
    <path d="M8 17A4 4 0 0 1 16 17"></path>
    <circle cx="12" cy="17" r="1" fill="currentColor"></circle>
  </svg>
  <span>Protractor</span>
</button>
<button class="menu-btn geometry-menu-btn" id="btnGeoCompass" type="button">
  <!-- Original Drawing Compass Icon -->
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="5" r="2"></circle>
    <line x1="10.5" y1="6.5" x2="6" y2="20"></line>
    <line x1="13.5" y1="6.5" x2="18" y2="20"></line>
    <line x1="8.5" y1="13" x2="15.5" y2="13"></line>
  </svg>
  <span>Compass</span>
</button>
</div></div>
<!-- Exact Atom Icon for Simulations -->
  <button class="tool" id="btnOpenSimulations" title="Simulations">
    <div class="icon-box">
      <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <!-- Atom Nucleus -->
        <circle cx="12" cy="12" r="1.5"/>
        <!-- 3 Intersecting Orbits -->
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(30 12 12)"/>
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(90 12 12)"/>
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(150 12 12)"/>
      </svg>
    </div>
    <span class="tool-label">Simulations</span>
  </button>
<button class="tool" id="btnUndo" title="Undo"><div class="icon-box"><svg viewbox="0 0 24 24"><path d="M3 7v6h6"></path><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13"></path></svg></div><span class="tool-label">Undo</span></button>
<button class="tool" id="btnRedo" title="Redo"><div class="icon-box"><svg viewbox="0 0 24 24"><path d="M21 7v6h-6"></path><path d="M3 17a9 9 0 019-9 9 9 0 016 2.3l3 2.7"></path></svg></div><span class="tool-label">Redo</span></button>

<div class="export-menu-container" style="position: relative;"><button class="tool" id="btnMainExport" title="Export / Save"><div class="icon-box"><svg viewbox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg></div><span class="tool-label">Export/Save</span></button><div class="dropdown-menu hidden" id="exportDropdownMenu" style="width: 220px; bottom: 50px; left: -80px;">
<div class="menu-section-title">Project File</div>
<button class="menu-btn" id="btnSaveCurrent" style="text-align: left;">Save Current Page (.oxsb)</button>
<button class="menu-btn" id="btnSaveAll" style="text-align: left;">Save Full Project (.oxsb)</button>
<button class="menu-btn" id="btnOpenDoc" style="text-align: left;">Open Existing Document</button>
<div class="menu-section-title" style="margin-top: 10px;">Document Export</div>
<button class="menu-btn" id="btnExportPDF" style="text-align: left; background: var(--tb-text) !important; color: var(--tb-bg) !important; border: none !important;">Export Selection to PDF</button>
</div></div>
  <!-- Replaced "Add AI" with the 3-dot "More" button -->
  <div class="more-menu-container" style="position: relative;">
    <button class="tool" id="btnMore" title="More Options">
      <div class="icon-box">
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
        </svg>
      </div>
      <span class="tool-label">More</span>
    </button>

    <div class="dropdown-menu hidden openx-more-menu" id="moreDropdownMenu">
      <div class="openx-more-arrow"></div>
      <section class="openx-more-section">
        <h3>Tools</h3>
        <div class="openx-more-grid">
          <button class="openx-more-tile tool-trigger" data-tool="text"><span class="openx-more-icon">T</span><span>Add Text</span></button>
          <button class="openx-more-tile" id="moreSticky"><span class="openx-more-icon">▣</span><span>Sticky Notes</span></button>
          <button class="openx-more-tile" id="moreImage"><span class="openx-more-icon">▧</span><span>Insert Image</span></button>
          <button class="openx-more-tile" data-openx-modal="periodic"><span class="openx-more-icon">⚛</span><span>Periodic Table</span></button>
          <button class="openx-more-tile" data-openx-modal="planets"><span class="openx-more-icon">♆</span><span>Planets</span></button>
          <button class="openx-more-tile" data-openx-modal="calculator"><span class="openx-more-icon">▦</span><span>Calculator</span></button>
          <button class="openx-more-tile" data-openx-modal="scientific"><span class="openx-more-icon">√</span><span>Scientific</span></button>
          <button class="openx-more-tile" data-openx-modal="mindmap"><span class="openx-more-icon">⌘</span><span>Mind Map</span></button>
          <button class="openx-more-tile" id="more3DWorld" type="button"><span class="openx-more-icon">🌐</span><span>3D World</span></button>
          <button class="openx-more-tile openx-toggle-row" id="roughBoardToggle"><span class="openx-more-icon">▤</span><span>Rough Board</span><i></i></button>
          <div id="roughBoardPositionOptions" class="rough-board-position-options" hidden>
            <button type="button" data-rough-position="top">Top</button>
            <button type="button" data-rough-position="left">Left</button>
            <button type="button" data-rough-position="right">Right</button>
          </div>
          <button class="openx-more-tile" data-openx-modal="timer"><span class="openx-more-icon">◷</span><span>Timer</span></button>
        </div>
      </section>
      <div class="openx-submenu hidden openx-more-subpanel" id="themeLayoutSub">
        <div class="openx-subpanel-title">Theme</div>
        <div class="openx-more-subgrid">
          <button class="menu-btn" data-layout="plain">Plain</button><button class="menu-btn" data-layout="grid">Grid</button><button class="menu-btn" data-layout="lines">Lines</button>
        </div>
      </div>
      <div class="openx-submenu hidden openx-more-subpanel" id="themeColorSub">
        <div class="openx-subpanel-title">Background Color</div>
        <div class="openx-more-subgrid">
          <button class="menu-btn" data-bg="#ffffff">White</button><button class="menu-btn" data-bg="#1e1e1e">Black</button><button class="menu-btn" data-bg="#1a4a28">Green</button><label class="menu-btn custom-color-label">Custom Color <input id="moreCustomBg" type="color" value="#ffffff"></label>
        </div>
      </div>
    </div>
    <!-- End of moreDropdownMenu -->
  </div>
</div>
</div>
</div>


<!-- ========================================== -->
<!-- PAGE CONTROLS (Floating Bottom Right)      -->
<!-- ========================================== -->
<div class="toolbar-container toolbar-right neon-toolbar" style="position: fixed; bottom: 20px; right: 20px; display: flex; align-items: center; z-index: 10000;">
  
  <button class="tool disabled" id="btnPrevPage" title="Previous Page">
    <div class="icon-box"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg></div>
    <span class="tool-label">Previous</span>
  </button>

  <!-- Perfectly aligned Page Display -->
  <div class="page-display-wrapper" style="min-width: 45px;">
    <div class="page-display-number">
      <span id="pageDisplay">1/1</span>
    </div>
    <span class="tool-label" style="opacity: 0.6;">Page</span>
  </div>

  <button class="tool disabled" id="btnNextPage" title="Next Page">
    <div class="icon-box"><svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg></div>
    <span class="tool-label">Next</span>
  </button>

  <div class="divider" style="width: 1px; height: 30px; background: rgba(255,255,255,0.1); margin: 0 4px;"></div>

  <button class="tool" id="btnAddPage" title="Add Page">
    <div class="icon-box"><svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></div>
    <span class="tool-label">Add</span>
  </button>

</div>
<!-- ========================================== -->

<!-- ========================================== -->
<!-- PREMIUM SIMULATIONS MODAL OVERLAY          -->
<!-- ========================================== -->
<style>
  /* Sidebar toggle animation style */
  #sidePanel.closed {
    transform: translateX(-100%);
    position: absolute;
    height: 100%;
  }
  /* Model grid styles */
  .sketchfab-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .sketchfab-card { background: var(--tb-bg); border: 1px solid var(--tb-border); border-radius: 8px; overflow: hidden; cursor: pointer; transition: transform 0.2s; }
  .sketchfab-card:hover { transform: translateY(-2px); border-color: #5d35ff; }
  .sketchfab-card img { width: 100%; height: 90px; object-fit: cover; background: #000; }
  .sketchfab-card h4 { font-size: 0.8rem; padding: 8px; margin: 0; color: var(--tb-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>

<div class="hidden" id="simulationsModal" style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999999; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(8px);">
  <div class="sim-modal-content" style="border-radius: 20px; width: 95vw; height: 90vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.3); border: 1px solid var(--tb-border);">
    
    <!-- Top SmartBoard Controls -->
    <div style="height: 60px; display: flex; align-items: center; padding: 0 24px; border-bottom: 1px solid var(--tb-border); justify-content: space-between;">
      <div style="display: flex; align-items: center; gap: 16px;">
        <h2 style="margin: 0; font-size: 20px; font-weight: 700; display: flex; align-items: center; gap: 10px;">
          <svg style="width:24px;height:24px;stroke:#5d35ff;fill:none;stroke-width:2;" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 17 22 12"></polyline></svg>
          Interactive Learning Suite
        </h2>
        <div style="width: 1px; height: 24px; background-color: var(--tb-border);"></div>
        <span id="active-sim-title" style="color: var(--tb-icon); font-size: 0.95rem; font-weight: 500;">No simulation loaded</span>
        
        <!-- Sketchfab 3D Controls -->
        <div id="sketchfabControls" class="hidden" style="display: flex; gap: 8px; margin-left: 16px;">
          <button onclick="playAnimation()" style="background: #5d35ff; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 4px;">▶ Play</button>
          <button onclick="pauseAnimation()" style="background: rgba(0,0,0,0.1); color: var(--tb-text); border: 1px solid var(--tb-border); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 4px;">⏸ Pause</button>
        </div>
      </div>
      <button id="closeSimModalBtn" style="background: none; border: none; font-size: 32px; cursor: pointer; color: var(--tb-icon); line-height: 1;">×</button>
    </div>

    <div style="display: flex; flex: 1; overflow: hidden; position: relative;">
      
      <!-- Collapsible Side Panel -->
      <div id="sidePanel" style="width: 320px; border-right: 1px solid var(--tb-border); display: flex; flex-direction: column; background: rgba(0,0,0,0.02); z-index: 10; transition: transform 0.3s ease;">
        
        <!-- Toggle Tabs -->
        <div style="display: flex; border-bottom: 1px solid var(--tb-border);">
          <button class="sim-tab-btn active" id="tab-3d" onclick="switchMode('3d')">3D Models</button>
          <button class="sim-tab-btn" id="tab-phet" onclick="switchMode('phet')">2D PhET</button>
          <button class="sim-tab-btn" id="tab-videos" onclick="switchMode('videos')">Videos</button>
          <button class="sim-tab-btn" id="tab-ebooks" onclick="switchMode('ebooks')">e-Books</button>
        </div>
        
        <!-- Search UI -->
        <div style="padding: 12px; border-bottom: 1px solid var(--tb-border); display: flex; gap: 8px;">
          <input id="searchInput" oninput="onSearchInput(event)" placeholder="Search 3D models..." style="flex: 1; padding: 10px 14px; background: var(--tb-bg); border: 1px solid var(--tb-border); border-radius: 8px; color: var(--tb-text); outline: none; font-family: inherit; font-size: 14px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);" type="text">
          <button id="searchBtn" onclick="performSketchfabSearch()" style="background: #5d35ff; color: white; border: none; border-radius: 8px; padding: 0 12px; cursor: pointer; font-weight: 600;">Search</button>
        </div>
        
        <!-- Content Tree -->
        <div id="simTree" style="flex: 1; overflow-y: auto; padding: 12px;">
          <!-- Dynamically injected via JavaScript -->
        </div>
      </div>

      <!-- Main SmartBoard Stage Area -->
      <div style="flex: 1; background: #0f172a; display: flex; flex-direction: column; position: relative;">
        <button onclick="toggleSidebar()" style="position: absolute; top: 16px; left: 16px; z-index: 20; background: rgba(0,0,0,0.5); color: white; border: none; border-radius: 8px; padding: 8px 12px; cursor: pointer; backdrop-filter: blur(4px); font-size: 13px; font-weight: 600; display: flex; gap: 6px; align-items: center; border: 1px solid rgba(255,255,255,0.1);">
          <svg style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          Menu
        </button>
        
        <div id="whiteboardPlaceholder" style="flex: 1; display: flex; justify-content: center; align-items: center; color: #64748b; font-size: 1.1rem; flex-direction: column; gap: 16px;">
          <svg style="width:64px;height:64px;stroke:#334155;fill:none;stroke-width:1;" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
          Select a 3D model, simulation, video, or e-book from the panel to launch
        </div>
        
        <iframe allow="fullscreen; autoplay; xr-spatial-tracking" allowfullscreen="" class="hidden" id="phetIframe" style="width: 100%; height: 100%; border: none; background: #000;"></iframe>
      </div>
      
    </div>
  </div>
</div>
<!-- ========================================== -->
<!-- USER PROFILE MODAL (OpenX Digital Card)    -->
<!-- ========================================== -->
<div class="hidden" id="profileModal" style="position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 999999; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(8px);">
<div class="profile-modal-content" style="border-radius: 20px; width: 460px; max-width: 95vw; padding: 28px; box-shadow: 0 25px 50px rgba(0,0,0,0.4); border: 1px solid var(--tb-border); display: flex; flex-direction: column; gap: 20px; position: relative;">
<div style="display: flex; justify-content: space-between; align-items: center;">
<h3 style="margin: 0; font-size: 18px; font-weight: 700;">User Profile &amp; Settings</h3>
<button id="closeProfileModal" style="background: none; border: none; font-size: 28px; cursor: pointer; color: var(--tb-icon); line-height: 1;">×</button>
</div>
<!-- 3D OpenX Card Container -->
<div class="profile-scene" id="cardFlipScene" title="Click to flip card">
<div class="profile-card-inner">
<!-- CARD FRONT -->
<div class="p-card-face p-card-front">
<div style="display: flex; justify-content: space-between; align-items: flex-start;">
<div>
<div style="font-size: 24px; font-weight: 800; color: #fff; display: flex; align-items: baseline;">Open<span style="font-size: 30px; font-family: Impact, sans-serif;">X</span></div>
<div style="font-size: 8px; font-weight: 800; letter-spacing: 2.5px; color: #e2e8f0; margin-top: 2px;">SMART BOARD</div>
</div>
<div style="width: 40px; height: 30px; background: linear-gradient(135deg, #fde047, #ca8a04); border-radius: 5px;"></div>
</div>
<div>
<div style="font-size: 8px; text-transform: uppercase; letter-spacing: 1px; color: #9ca3af; margin-bottom: 2px;">Profile Number</div>
<div id="cardProfileNum" style="font-family: monospace; font-size: 18px; font-weight: 700; letter-spacing: 2px; color: #fff;">8920 4112 0098 7654</div>
</div>
<div style="display: flex; justify-content: space-between; align-items: flex-end;">
<div>
<div style="font-size: 8px; text-transform: uppercase; letter-spacing: 1px; color: #9ca3af;">Card Holder</div>
<div id="cardHolderName" style="font-size: 13px; font-weight: 600; text-transform: uppercase;">User Name</div>
</div>
<div>
<div style="font-size: 8px; text-transform: uppercase; letter-spacing: 1px; color: #9ca3af;">Expires</div>
<div id="cardExpiryDate" style="font-family: monospace; font-size: 13px; font-weight: 700;">12/28</div>
</div>
</div>
</div>
<!-- CARD BACK -->
<div class="p-card-face p-card-back">
<div style="width: 100%; height: 40px; background: #000; margin-top: 20px;"></div>
<div style="padding: 0 20px;">
<div style="font-size: 8px; color: #9ca3af; margin-bottom: 4px;">SECURITY PIN &amp; VERIFICATION</div>
<div style="display: flex; justify-content: space-between; align-items: center;">
<div style="background: #e5e7eb; padding: 6px 12px; border-radius: 4px; color: #111; font-family: monospace; font-weight: 800; letter-spacing: 2px;">8492</div>
<div style="font-size: 9px; color: #9ca3af; max-width: 180px; line-height: 1.2;">Authorized Access. Property of OpenX Systems.</div>
</div>
</div>
<div style="padding: 0 20px 15px 20px; text-align: right; font-size: 8px; color: #64748b;">Click card to flip back</div>
</div>
</div>
</div>
<!-- Settings Controls -->
<div style="display: flex; flex-direction: column; gap: 14px; border-top: 1px solid var(--tb-border); padding-top: 16px;">
<!-- Multitouch Toggle -->
<div style="display: flex; justify-content: space-between; align-items: center;">
<span style="font-size: 14px; font-weight: 600;">Multitouch Mode</span>
<label style="position: relative; display: inline-block; width: 44px; height: 24px; cursor: pointer;">
<input checked="" id="multitouchToggle" style="opacity: 0; width: 0; height: 0;" type="checkbox">
<span id="multitouchSlider" style="position: absolute; inset: 0; background-color: #5d35ff; border-radius: 24px; transition: 0.3s;"></span>
<span id="multitouchCircle" style="position: absolute; height: 18px; width: 18px; left: 23px; bottom: 3px; background-color: white; border-radius: 50%; transition: 0.3s;"></span>
</input></label>
</div>
<!-- Palm Eraser Size Slider -->
<div style="display: flex; flex-direction: column; gap: 6px;">
<div style="display: flex; justify-content: space-between; align-items: center;">
<span style="font-size: 14px; font-weight: 600;">Palm Eraser Size</span>
<span id="palmSizeDisplay" style="font-size: 14px; font-weight: 700; color: #5d35ff;">75px</span>
</div>
<input id="palmSizePicker" max="100" min="40" style="width: 100%; cursor: pointer;" type="range" value="75"/>
</div>
</div>
<!-- OpenX Software Update -->
<div id="openxSoftwareUpdateSettings" style="border-top: 1px solid var(--tb-border); padding-top: 16px; display: flex; flex-direction: column; gap: 10px;">
<div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
<div>
<div style="font-size:14px; font-weight:700;">Software Update</div>
<div id="openxCurrentVersionText" style="font-size:12px; color:#64748b; margin-top:3px;">Current version: Checking...</div>
</div>
<span id="openxUpdateStatusBadge" style="font-size:11px; padding:5px 9px; border-radius:999px; background:#e2e8f0; color:#475569;">Checking</span>
</div>
<div id="openxUpdateStatusText" style="font-size:12px; color:#64748b; line-height:1.4;">Automatic update check runs every 6 hours.</div>
<div style="display:flex; gap:8px; flex-wrap:wrap;">
<button id="openxSettingsCheckUpdate" style="flex:1; min-width:150px; background:#eef2ff; color:#3730a3; border:1px solid #c7d2fe; padding:10px 12px; border-radius:9px; font-weight:700; cursor:pointer;" type="button">Check for Updates</button>
<button disabled="" id="openxSettingsApplyUpdate" style="flex:1; min-width:170px; background:#94a3b8; color:white; border:0; padding:10px 12px; border-radius:9px; font-weight:700; cursor:not-allowed;" type="button">Update to Latest Version</button>
</div>
</div>
<!-- Modal Footer (Logout Button) -->
<button id="modalLogoutBtn" style="background: #ef4444; color: white; border: none; padding: 12px; border-radius: 10px; font-weight: 600; cursor: pointer; transition: filter 0.2s;">
        Log Out Session
      </button>
</div>
</div>
<!-- OPENX INSTANT RADIAL MENU -->
<div id="openxInstant" class="openx-instant-auth-locked" aria-label="Instant tools">
  <button id="openxInstantCore" type="button" title="Instant" aria-label="Instant">
  <span class="openx-instant-hub">
    <span class="openx-hub-segment s1"></span>
    <span class="openx-hub-segment s2"></span>
    <span class="openx-hub-segment s3"></span>
    <span class="openx-hub-segment s4"></span>
    <span class="openx-hub-segment s5"></span>
    <span class="openx-hub-segment s6"></span>
    <span class="openx-hub-mark">X</span>
  </span>
</button>
  <div id="openxInstantRing" class="openx-instant-ring hidden"></div>
</div>

<script src="./app.js" type="module"></script>
<!-- OpenX Smartboard: low-bandwidth 6-hour update system -->
<script>
(() => {
  const UPDATE_INTERVAL = 6 * 60 * 60 * 1000; // one lightweight check every 6 hours
  const VERSION_URL = './version.json';
  const VERSION_KEY = 'openx-app-version';
  const PENDING_KEY = 'openx-pending-version';
  let registration = null;
  let checking = false;

  const popup = () => document.getElementById('openxUpdatePopup');
  function setSettingsStatus(text, state = 'neutral', latestVersion = null) {
    const status = document.getElementById('openxUpdateStatusText');
    const badge = document.getElementById('openxUpdateStatusBadge');
    const current = document.getElementById('openxCurrentVersionText');
    const apply = document.getElementById('openxSettingsApplyUpdate');
    const currentVersion = localStorage.getItem(VERSION_KEY) || 'Unknown';

    if (status) status.textContent = text;
    if (current) current.textContent = 'Current version: ' + currentVersion;
    if (badge) {
      badge.textContent = state === 'available' ? 'Update available' : state === 'latest' ? 'Up to date' : state === 'checking' ? 'Checking' : 'Ready';
      const styles = {
        available: ['#fef3c7', '#92400e'],
        latest: ['#dcfce7', '#166534'],
        checking: ['#e2e8f0', '#475569'],
        neutral: ['#e2e8f0', '#475569']
      }[state] || ['#e2e8f0', '#475569'];
      badge.style.background = styles[0];
      badge.style.color = styles[1];
    }
    if (apply) {
      const pending = latestVersion || localStorage.getItem(PENDING_KEY);
      apply.disabled = !pending;
      apply.style.background = pending ? '#2563eb' : '#94a3b8';
      apply.style.cursor = pending ? 'pointer' : 'not-allowed';
    }
  }


  async function getLatestVersion() {
    const response = await fetch(VERSION_URL + '?t=' + Date.now(), {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Unable to check OpenX version');
    const data = await response.json();
    return String(data.version || 'unknown');
  }

  function showUpdate(version) {
    const box = popup();
    if (!box) return;
    box.querySelector('[data-openx-version]').textContent = version;
    box.classList.remove('hidden');
    box.setAttribute('aria-hidden', 'false');
  }

  function hideUpdate() {
    const box = popup();
    if (!box) return;
    box.classList.add('hidden');
    box.setAttribute('aria-hidden', 'true');
  }

  async function checkForUpdate(manual = false) {
    if (checking) return;
    checking = true;
    if (manual) setSettingsStatus('Checking the latest OpenX version...', 'checking');
    try {
      const latestVersion = await getLatestVersion();
      const currentVersion = localStorage.getItem(VERSION_KEY);

      if (!currentVersion) {
        localStorage.setItem(VERSION_KEY, latestVersion);
        localStorage.removeItem(PENDING_KEY);
        setSettingsStatus('OpenX is up to date. Automatic checks continue every 6 hours.', 'latest');
        return;
      }

      if (latestVersion !== currentVersion) {
        localStorage.setItem(PENDING_KEY, latestVersion);
        showUpdate(latestVersion);
        setSettingsStatus('Version ' + latestVersion + ' is available. You can update now.', 'available', latestVersion);
      } else {
        localStorage.removeItem(PENDING_KEY);
        setSettingsStatus('OpenX is already up to date.', 'latest');
      }
    } catch (error) {
      console.warn('OpenX update check skipped:', error);
      if (manual) setSettingsStatus('Unable to check right now. Please try again.', 'neutral');
    } finally {
      checking = false;
    }
  }
  async function applyUpdate() {
    const targetVersion = localStorage.getItem(PENDING_KEY);
    if (!targetVersion) return;

    const button = document.getElementById('openxUpdateNow');
    if (button) {
      button.disabled = true;
      button.textContent = 'Updating...';
    }

    try {
      if (registration) await registration.update();

      // Download the latest app files once, only after the user chooses Update.
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        const controller = navigator.serviceWorker.controller;
        const ready = new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('Update preparation timed out')), 30000);
          const handler = event => {
            if (event.data?.type === 'OPENX_UPDATE_READY' && event.data.version === targetVersion) {
              clearTimeout(timer);
              navigator.serviceWorker.removeEventListener('message', handler);
              resolve();
            }
            if (event.data?.type === 'OPENX_UPDATE_FAILED' && event.data.version === targetVersion) {
              clearTimeout(timer);
              navigator.serviceWorker.removeEventListener('message', handler);
              reject(new Error('Update download failed'));
            }
          };
          navigator.serviceWorker.addEventListener('message', handler);
        });

        controller.postMessage({
          type: 'OPENX_PREPARE_UPDATE',
          version: targetVersion
        });
        await ready;
      }

      // Mark the version only after the latest files have been prepared successfully.
      setSettingsStatus('Latest files are ready. Restarting OpenX...', 'checking', targetVersion);
      localStorage.setItem(VERSION_KEY, targetVersion);
      localStorage.removeItem(PENDING_KEY);
      window.location.reload();
    } catch (error) {
      console.error('OpenX update failed:', error);
      if (button) {
        button.disabled = false;
        button.textContent = 'Try Again';
      }
    }
  }

  window.addEventListener('load', async () => {
    try {
      if ('serviceWorker' in navigator) {
        registration = await navigator.serviceWorker.register('./sw.js', {
          scope: './',
          updateViaCache: 'none'
        });
        // Checking sw.js itself is tiny; this does not download the full app.
        registration.update().catch(() => {});
      }

      document.getElementById('openxUpdateNow')?.addEventListener('click', applyUpdate);
      document.getElementById('openxUpdateLater')?.addEventListener('click', hideUpdate);
      document.getElementById('openxSettingsCheckUpdate')?.addEventListener('click', () => checkForUpdate(true));
      document.getElementById('openxSettingsApplyUpdate')?.addEventListener('click', applyUpdate);

      setSettingsStatus('Automatic update check runs every 6 hours.', 'neutral');
      await checkForUpdate();
      setInterval(checkForUpdate, UPDATE_INTERVAL);
      console.log('OpenX low-bandwidth 6-hour update system enabled');
    } catch (error) {
      console.error('OpenX PWA update system failed:', error);
    }
  });
})();
</script>
<div aria-hidden="true" class="openx-periodic-modal hidden" id="openxPeriodicModal">
<div aria-label="Periodic Table" aria-modal="true" class="openx-periodic-panel" role="dialog">
  <div class="openx-periodic-header"><div><div class="openx-periodic-title">Periodic Table of the Elements</div><div class="openx-periodic-sub">Tap any element to view its details</div></div><button aria-label="Close" class="openx-periodic-close" id="openxPeriodicClose">×</button></div>
  <div class="openx-periodic-stage">
    <div class="openx-classic-wrap">
      <div class="openx-axis" id="openxPeriodicAxis"></div>
      <div class="openx-classic-grid">
        <div class="openx-period-num" style="grid-row:1">1</div><div class="openx-period-num" style="grid-row:2">2</div><div class="openx-period-num" style="grid-row:3">3</div><div class="openx-period-num" style="grid-row:4">4</div><div class="openx-period-num" style="grid-row:5">5</div><div class="openx-period-num" style="grid-row:6">6</div><div class="openx-period-num" style="grid-row:7">7</div>
        <div class="openx-series-label" style="grid-row:9">Lanthanide<br>Series<br><span style="font-weight:500">(57–71)</span></div>
        <div class="openx-series-label" style="grid-row:10">Actinide<br>Series<br><span style="font-weight:500">(89–103)</span></div>
        <div id="openx-periodic-table"></div>
      </div>
      <div class="openx-legend" id="openxPeriodicLegend"></div>
    </div>
  </div>
  <div class="openx-element-info hidden" id="openxElementInfo"><div class="openx-info-card"><h1 id="openx-c-symbol"></h1><h3 id="openx-c-name"></h3><div class="openx-info-grid"><div><span>Atomic Number</span><b id="openx-c-num"></b></div><div><span>Atomic Mass</span><b id="openx-c-mass"></b></div><div><span>Category</span><b id="openx-c-group"></b></div><div><span>Phase / State</span><b id="openx-c-state"></b></div></div><button class="openx-info-close" id="openxElementClose">CLOSE</button></div></div>
</div>
</div>
<div class="openx-utility-modal hidden" id="openxUtilityModal"><div class="openx-utility-panel"><button class="openx-utility-close">×</button><div id="openxUtilityContent"></div></div></div>
<script id="openxPeriodicScript">
(()=>{
  const elementsData = [
            { num: 1, symbol: "H", name: "Hydrogen", mass: "1.008", group: "Non-metal", state: "Gas", col: 1, row: 1 },
            { num: 2, symbol: "He", name: "Helium", mass: "4.0026", group: "Noble Gas", state: "Gas", col: 18, row: 1 },
            { num: 3, symbol: "Li", name: "Lithium", mass: "6.94", group: "Alkali Metal", state: "Solid", col: 1, row: 2 },
            { num: 4, symbol: "Be", name: "Beryllium", mass: "9.0122", group: "Alkaline Earth", state: "Solid", col: 2, row: 2 },
            { num: 5, symbol: "B", name: "Boron", mass: "10.81", group: "Metalloid", state: "Solid", col: 13, row: 2 },
            { num: 6, symbol: "C", name: "Carbon", mass: "12.011", group: "Non-metal", state: "Solid", col: 14, row: 2 },
            { num: 7, symbol: "N", name: "Nitrogen", mass: "14.007", group: "Non-metal", state: "Gas", col: 15, row: 2 },
            { num: 8, symbol: "O", name: "Oxygen", mass: "15.999", group: "Non-metal", state: "Gas", col: 16, row: 2 },
            { num: 9, symbol: "F", name: "Fluorine", mass: "18.998", group: "Halogen", state: "Gas", col: 17, row: 2 },
            { num: 10, symbol: "Ne", name: "Neon", mass: "20.180", group: "Noble Gas", state: "Gas", col: 18, row: 2 },
            { num: 11, symbol: "Na", name: "Sodium", mass: "22.990", group: "Alkali Metal", state: "Solid", col: 1, row: 3 },
            { num: 12, symbol: "Mg", name: "Magnesium", mass: "24.305", group: "Alkaline Earth", state: "Solid", col: 2, row: 3 },
            { num: 13, symbol: "Al", name: "Aluminum", mass: "26.982", group: "Post-transition", state: "Solid", col: 13, row: 3 },
            { num: 14, symbol: "Si", name: "Silicon", mass: "28.085", group: "Metalloid", state: "Solid", col: 14, row: 3 },
            { num: 15, symbol: "P", name: "Phosphorus", mass: "30.974", group: "Non-metal", state: "Solid", col: 15, row: 3 },
            { num: 16, symbol: "S", name: "Sulfur", mass: "32.06", group: "Non-metal", state: "Solid", col: 16, row: 3 },
            { num: 17, symbol: "Cl", name: "Chlorine", mass: "35.45", group: "Halogen", state: "Gas", col: 17, row: 3 },
            { num: 18, symbol: "Ar", name: "Argon", mass: "39.95", group: "Noble Gas", state: "Gas", col: 18, row: 3 },
            { num: 19, symbol: "K", name: "Potassium", mass: "39.098", group: "Alkali Metal", state: "Solid", col: 1, row: 4 },
            { num: 20, symbol: "Ca", name: "Calcium", mass: "40.078", group: "Alkaline Earth", state: "Solid", col: 2, row: 4 },
            { num: 21, symbol: "Sc", name: "Scandium", mass: "44.956", group: "Transition Metal", state: "Solid", col: 3, row: 4 },
            { num: 22, symbol: "Ti", name: "Titanium", mass: "47.867", group: "Transition Metal", state: "Solid", col: 4, row: 4 },
            { num: 23, symbol: "V", name: "Vanadium", mass: "50.942", group: "Transition Metal", state: "Solid", col: 5, row: 4 },
            { num: 24, symbol: "Cr", name: "Chromium", mass: "51.996", group: "Transition Metal", state: "Solid", col: 6, row: 4 },
            { num: 25, symbol: "Mn", name: "Manganese", mass: "54.938", group: "Transition Metal", state: "Solid", col: 7, row: 4 },
            { num: 26, symbol: "Fe", name: "Iron", mass: "55.845", group: "Transition Metal", state: "Solid", col: 8, row: 4 },
            { num: 27, symbol: "Co", name: "Cobalt", mass: "58.933", group: "Transition Metal", state: "Solid", col: 9, row: 4 },
            { num: 28, symbol: "Ni", name: "Nickel", mass: "58.693", group: "Transition Metal", state: "Solid", col: 10, row: 4 },
            { num: 29, symbol: "Cu", name: "Copper", mass: "63.546", group: "Transition Metal", state: "Solid", col: 11, row: 4 },
            { num: 30, symbol: "Zn", name: "Zinc", mass: "65.38", group: "Transition Metal", state: "Solid", col: 12, row: 4 },
            { num: 31, symbol: "Ga", name: "Gallium", mass: "69.723", group: "Post-transition", state: "Solid", col: 13, row: 4 },
            { num: 32, symbol: "Ge", name: "Germanium", mass: "72.630", group: "Metalloid", state: "Solid", col: 14, row: 4 },
            { num: 33, symbol: "As", name: "Arsenic", mass: "74.922", group: "Metalloid", state: "Solid", col: 15, row: 4 },
            { num: 34, symbol: "Se", name: "Selenium", mass: "78.971", group: "Non-metal", state: "Solid", col: 16, row: 4 },
            { num: 35, symbol: "Br", name: "Bromine", mass: "79.904", group: "Halogen", state: "Liquid", col: 17, row: 4 },
            { num: 36, symbol: "Kr", name: "Krypton", mass: "83.798", group: "Noble Gas", state: "Gas", col: 18, row: 4 },
            { num: 37, symbol: "Rb", name: "Rubidium", mass: "85.468", group: "Alkali Metal", state: "Solid", col: 1, row: 5 },
            { num: 38, symbol: "Sr", name: "Strontium", mass: "87.62", group: "Alkaline Earth", state: "Solid", col: 2, row: 5 },
            { num: 39, symbol: "Y", name: "Yttrium", mass: "88.906", group: "Transition Metal", state: "Solid", col: 3, row: 5 },
            { num: 40, symbol: "Zr", name: "Zirconium", mass: "91.224", group: "Transition Metal", state: "Solid", col: 4, row: 5 },
            { num: 41, symbol: "Nb", name: "Niobium", mass: "92.906", group: "Transition Metal", state: "Solid", col: 5, row: 5 },
            { num: 42, symbol: "Mo", name: "Molybdenum", mass: "95.95", group: "Transition Metal", state: "Solid", col: 6, row: 5 },
            { num: 43, symbol: "Tc", name: "Technetium", mass: "(98)", group: "Transition Metal", state: "Solid", col: 7, row: 5 },
            { num: 44, symbol: "Ru", name: "Ruthenium", mass: "101.07", group: "Transition Metal", state: "Solid", col: 8, row: 5 },
            { num: 45, symbol: "Rh", name: "Rhodium", mass: "102.91", group: "Transition Metal", state: "Solid", col: 9, row: 5 },
            { num: 46, symbol: "Pd", name: "Palladium", mass: "106.42", group: "Transition Metal", state: "Solid", col: 10, row: 5 },
            { num: 47, symbol: "Ag", name: "Silver", mass: "107.87", group: "Transition Metal", state: "Solid", col: 11, row: 5 },
            { num: 48, symbol: "Cd", name: "Cadmium", mass: "112.41", group: "Transition Metal", state: "Solid", col: 12, row: 5 },
            { num: 49, symbol: "In", name: "Indium", mass: "114.82", group: "Post-transition", state: "Solid", col: 13, row: 5 },
            { num: 50, symbol: "Sn", name: "Tin", mass: "118.71", group: "Post-transition", state: "Solid", col: 14, row: 5 },
            { num: 51, symbol: "Sb", name: "Antimony", mass: "121.76", group: "Metalloid", state: "Solid", col: 15, row: 5 },
            { num: 52, symbol: "Te", name: "Tellurium", mass: "127.60", group: "Metalloid", state: "Solid", col: 16, row: 5 },
            { num: 53, symbol: "I", name: "Iodine", mass: "126.90", group: "Halogen", state: "Solid", col: 17, row: 5 },
            { num: 54, symbol: "Xe", name: "Xenon", mass: "131.29", group: "Noble Gas", state: "Gas", col: 18, row: 5 },
            { num: 55, symbol: "Cs", name: "Cesium", mass: "132.91", group: "Alkali Metal", state: "Solid", col: 1, row: 6 },
            { num: 56, symbol: "Ba", name: "Barium", mass: "137.33", group: "Alkaline Earth", state: "Solid", col: 2, row: 6 },
            { num: 72, symbol: "Hf", name: "Hafnium", mass: "178.49", group: "Transition Metal", state: "Solid", col: 4, row: 6 },
            { num: 73, symbol: "Ta", name: "Tantalum", mass: "180.95", group: "Transition Metal", state: "Solid", col: 5, row: 6 },
            { num: 74, symbol: "W", name: "Tungsten", mass: "183.84", group: "Transition Metal", state: "Solid", col: 6, row: 6 },
            { num: 75, symbol: "Re", name: "Rhenium", mass: "186.21", group: "Transition Metal", state: "Solid", col: 7, row: 6 },
            { num: 76, symbol: "Os", name: "Osmium", mass: "190.23", group: "Transition Metal", state: "Solid", col: 8, row: 6 },
            { num: 77, symbol: "Ir", name: "Iridium", mass: "192.22", group: "Transition Metal", state: "Solid", col: 9, row: 6 },
            { num: 78, symbol: "Pt", name: "Platinum", mass: "195.08", group: "Transition Metal", state: "Solid", col: 10, row: 6 },
            { num: 79, symbol: "Au", name: "Gold", mass: "196.97", group: "Transition Metal", state: "Solid", col: 11, row: 6 },
            { num: 80, symbol: "Hg", name: "Mercury", mass: "200.59", group: "Transition Metal", state: "Liquid", col: 12, row: 6 },
            { num: 81, symbol: "Tl", name: "Thallium", mass: "204.38", group: "Post-transition", state: "Solid", col: 13, row: 6 },
            { num: 82, symbol: "Pb", name: "Lead", mass: "207.2", group: "Post-transition", state: "Solid", col: 14, row: 6 },
            { num: 83, symbol: "Bi", name: "Bismuth", mass: "208.98", group: "Post-transition", state: "Solid", col: 15, row: 6 },
            { num: 84, symbol: "Po", name: "Polonium", mass: "(209)", group: "Post-transition", state: "Solid", col: 16, row: 6 },
            { num: 85, symbol: "At", name: "Astatine", mass: "(210)", group: "Metalloid", state: "Solid", col: 17, row: 6 },
            { num: 86, symbol: "Rn", name: "Radon", mass: "(222)", group: "Noble Gas", state: "Gas", col: 18, row: 6 },
            { num: 87, symbol: "Fr", name: "Francium", mass: "(223)", group: "Alkali Metal", state: "Solid", col: 1, row: 7 },
            { num: 88, symbol: "Ra", name: "Radium", mass: "(226)", group: "Alkaline Earth", state: "Solid", col: 2, row: 7 },
            { num: 104, symbol: "Rf", name: "Rutherfordium", mass: "(267)", group: "Transition Metal", state: "Synthetic", col: 4, row: 7 },
            { num: 105, symbol: "Db", name: "Dubnium", mass: "(268)", group: "Transition Metal", state: "Synthetic", col: 5, row: 7 },
            { num: 106, symbol: "Sg", name: "Seaborgium", mass: "(269)", group: "Transition Metal", state: "Synthetic", col: 6, row: 7 },
            { num: 107, symbol: "Bh", name: "Bohrium", mass: "(270)", group: "Transition Metal", state: "Synthetic", col: 7, row: 7 },
            { num: 108, symbol: "Hs", name: "Hassium", mass: "(277)", group: "Transition Metal", state: "Synthetic", col: 8, row: 7 },
            { num: 109, symbol: "Mt", name: "Meitnerium", mass: "(278)", group: "Transition Metal", state: "Synthetic", col: 9, row: 7 },
            { num: 110, symbol: "Ds", name: "Darmstadtium", mass: "(281)", group: "Transition Metal", state: "Synthetic", col: 10, row: 7 },
            { num: 111, symbol: "Rg", name: "Roentgenium", mass: "(282)", group: "Transition Metal", state: "Synthetic", col: 11, row: 7 },
            { num: 112, symbol: "Cn", name: "Copernicium", mass: "(285)", group: "Transition Metal", state: "Synthetic", col: 12, row: 7 },
            { num: 113, symbol: "Nh", name: "Nihonium", mass: "(286)", group: "Post-transition", state: "Synthetic", col: 13, row: 7 },
            { num: 114, symbol: "Fl", name: "Flerovium", mass: "(289)", group: "Post-transition", state: "Synthetic", col: 14, row: 7 },
            { num: 115, symbol: "Mc", name: "Moscovium", mass: "(290)", group: "Post-transition", state: "Synthetic", col: 15, row: 7 },
            { num: 116, symbol: "Lv", name: "Livermorium", mass: "(293)", group: "Post-transition", state: "Synthetic", col: 16, row: 7 },
            { num: 117, symbol: "Ts", name: "Tennessine", mass: "(294)", group: "Halogen", state: "Synthetic", col: 17, row: 7 },
            { num: 118, symbol: "Og", name: "Oganesson", mass: "(294)", group: "Noble Gas", state: "Synthetic", col: 18, row: 7 },
            { num: 57, symbol: "La", name: "Lanthanum", mass: "138.91", group: "Lanthanide", state: "Solid", col: 4, row: 9 },
            { num: 58, symbol: "Ce", name: "Cerium", mass: "140.12", group: "Lanthanide", state: "Solid", col: 5, row: 9 },
            { num: 59, symbol: "Pr", name: "Praseodymium", mass: "140.91", group: "Lanthanide", state: "Solid", col: 6, row: 9 },
            { num: 60, symbol: "Nd", name: "Neodymium", mass: "144.24", group: "Lanthanide", state: "Solid", col: 7, row: 9 },
            { num: 61, symbol: "Pm", name: "Promethium", mass: "(145)", group: "Lanthanide", state: "Solid", col: 8, row: 9 },
            { num: 62, symbol: "Sm", name: "Samarium", mass: "150.36", group: "Lanthanide", state: "Solid", col: 9, row: 9 },
            { num: 63, symbol: "Eu", name: "Europium", mass: "151.96", group: "Lanthanide", state: "Solid", col: 10, row: 9 },
            { num: 64, symbol: "Gd", name: "Gadolinium", mass: "157.25", group: "Lanthanide", state: "Solid", col: 11, row: 9 },
            { num: 65, symbol: "Tb", name: "Terbium", mass: "158.93", group: "Lanthanide", state: "Solid", col: 12, row: 9 },
            { num: 66, symbol: "Dy", name: "Dysprosium", mass: "162.50", group: "Lanthanide", state: "Solid", col: 13, row: 9 },
            { num: 67, symbol: "Ho", name: "Holmium", mass: "164.93", group: "Lanthanide", state: "Solid", col: 14, row: 9 },
            { num: 68, symbol: "Er", name: "Erbium", mass: "167.26", group: "Lanthanide", state: "Solid", col: 15, row: 9 },
            { num: 69, symbol: "Tm", name: "Thulium", mass: "168.93", group: "Lanthanide", state: "Solid", col: 16, row: 9 },
            { num: 70, symbol: "Yb", name: "Ytterbium", mass: "173.05", group: "Lanthanide", state: "Solid", col: 17, row: 9 },
            { num: 71, symbol: "Lu", name: "Lutetium", mass: "174.97", group: "Lanthanide", state: "Solid", col: 18, row: 9 },
            { num: 89, symbol: "Ac", name: "Actinium", mass: "(227)", group: "Actinide", state: "Solid", col: 4, row: 10 },
            { num: 90, symbol: "Th", name: "Thorium", mass: "232.04", group: "Actinide", state: "Solid", col: 5, row: 10 },
            { num: 91, symbol: "Pa", name: "Protactinium", mass: "231.04", group: "Actinide", state: "Solid", col: 6, row: 10 },
            { num: 92, symbol: "U", name: "Uranium", mass: "238.03", group: "Actinide", state: "Solid", col: 7, row: 10 },
            { num: 93, symbol: "Np", name: "Neptunium", mass: "(237)", group: "Actinide", state: "Solid", col: 8, row: 10 },
            { num: 94, symbol: "Pu", name: "Plutonium", mass: "(244)", group: "Actinide", state: "Solid", col: 9, row: 10 },
            { num: 95, symbol: "Am", name: "Americium", mass: "(243)", group: "Actinide", state: "Solid", col: 10, row: 10 },
            { num: 96, symbol: "Cm", name: "Curium", mass: "(247)", group: "Actinide", state: "Solid", col: 11, row: 10 },
            { num: 97, symbol: "Bk", name: "Berkelium", mass: "(247)", group: "Actinide", state: "Solid", col: 12, row: 10 },
            { num: 98, symbol: "Cf", name: "Californium", mass: "(251)", group: "Actinide", state: "Solid", col: 13, row: 10 },
            { num: 99, symbol: "Es", name: "Einsteinium", mass: "(252)", group: "Actinide", state: "Solid", col: 14, row: 10 },
            { num: 100, symbol: "Fm", name: "Fermium", mass: "(257)", group: "Actinide", state: "Solid", col: 15, row: 10 },
            { num: 101, symbol: "Md", name: "Mendelevium", mass: "(258)", group: "Actinide", state: "Solid", col: 16, row: 10 },
            { num: 102, symbol: "No", name: "Nobelium", mass: "(259)", group: "Actinide", state: "Solid", col: 17, row: 10 },
            { num: 103, symbol: "Lr", name: "Lawrencium", mass: "(266)", group: "Actinide", state: "Solid", col: 18, row: 10 }
        ];

  const catColors = {
    "Alkali Metal": "#fff0a8",
    "Alkaline Earth": "#ffd59b",
    "Transition Metal": "#b9d8ec",
    "Lanthanide": "#f0c2db",
    "Actinide": "#efb7c8",
    "Non-metal": "#c8f4b4",
    "Metalloid": "#e4efb8",
    "Post-transition": "#e7e7e7",
    "Halogen": "#c7e9f2",
    "Noble Gas": "#dcc4f0"
  };

  const modal=document.getElementById('openxPeriodicModal'), table=document.getElementById('openx-periodic-table'), info=document.getElementById('openxElementInfo');
  let built=false;
  function build(){
    if(built)return; built=true;
    const axis=document.getElementById('openxPeriodicAxis');
    const roman=['IA','IIA','IIIB','IVB','VB','VIB','VIIB','VIIIB','', '', 'IB','IIB','IIIA','IVA','VA','VIA','VIIA','VIIIA'];
    axis.innerHTML='<div class="openx-axis-corner">Group →<br>Period ↓</div>'+Array.from({length:18},(_,i)=>`<div class="openx-group-head"><div class="openx-group-num">${i+1}</div><div class="openx-group-roman">${roman[i]}</div></div>`).join('');
    const legend=document.getElementById('openxPeriodicLegend');
    const legendNames=['Alkali Metal','Alkaline Earth','Transition Metal','Lanthanide','Actinide','Non-metal','Metalloid','Post-transition','Halogen','Noble Gas'];
    legend.innerHTML=legendNames.map(name=>`<div class="openx-legend-item"><span class="openx-legend-swatch" style="background:${catColors[name]}"></span>${name==='Non-metal'?'Non-metals':name==='Post-transition'?'Post-transition Metals':name==='Alkali Metal'?'Alkali Metals':name==='Alkaline Earth'?'Alkaline Earth Metals':name==='Transition Metal'?'Transition Metals':name==='Lanthanide'?'Lanthanides':name==='Actinide'?'Actinides':name==='Metalloid'?'Metalloids':name==='Halogen'?'Halogens':'Noble Gases'}</div>`).join('');
    [{row:6,label:'57–71'},{row:7,label:'89–103'}].forEach(x=>{const ph=document.createElement('div');ph.className='openx-series-placeholder';ph.style.gridColumn='3';ph.style.gridRow=String(x.row);ph.textContent=x.label;table.appendChild(ph);});
    elementsData.forEach(el=>{
      const d=document.createElement('button');
      d.type='button'; d.className='openx-element';
      d.style.gridColumn=el.col; d.style.gridRow=el.row;
      d.style.backgroundColor=catColors[el.group] || '#eee';
      d.innerHTML=`<span class="openx-el-num">${el.num}</span><span class="openx-el-symbol">${el.symbol}</span><span class="openx-el-name">${el.name}</span>`;
      d.addEventListener('click',()=>showElement(el)); table.appendChild(d);
    });
  }
  function showElement(el){document.getElementById('openx-c-symbol').textContent=el.symbol;document.getElementById('openx-c-name').textContent=el.name;document.getElementById('openx-c-num').textContent=el.num;document.getElementById('openx-c-mass').textContent=el.mass;document.getElementById('openx-c-group').textContent=el.group;document.getElementById('openx-c-state').textContent=el.state;info.classList.remove('hidden');}
  function open(){build();modal.classList.remove('hidden');modal.setAttribute('aria-hidden','false');const more=document.getElementById('moreDropdownMenu');if(more)more.classList.add('hidden');}
  function close(){modal.classList.add('hidden');modal.setAttribute('aria-hidden','true');info.classList.add('hidden');}
  document.querySelectorAll('[data-openx-modal="periodic"]').forEach(b=>b.addEventListener('click',open));document.getElementById('openxPeriodicClose').addEventListener('click',close);document.getElementById('openxElementClose').addEventListener('click',()=>info.classList.add('hidden'));modal.addEventListener('click',e=>{if(e.target===modal)close();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.classList.contains('hidden')){if(!info.classList.contains('hidden'))info.classList.add('hidden');else close();}});
})();
</script>
<style>
#openxExactOverlay{position:fixed;inset:0;background:rgba(5,8,12,.72);backdrop-filter:blur(7px);z-index:100000;display:none;align-items:center;justify-content:center;padding:24px}#openxExactOverlay.show{display:flex}#openxExactFrame{width:min(96vw,1000px);height:min(90vh,720px);border:0;border-radius:22px;background:#121519;box-shadow:0 30px 90px rgba(0,0,0,.65)}#openxExactClose{position:fixed;top:22px;right:28px;width:42px;height:42px;border-radius:50%;border:1px solid #87909d;background:#d8dbe0;color:#1e232a;font-size:24px;font-weight:800;cursor:pointer;z-index:100001}</style>
<div aria-hidden="true" id="openxExactOverlay"><button aria-label="Close" id="openxExactClose">×</button><iframe id="openxExactFrame" title="OpenX Tool"></iframe></div>
<script>
  (()=>{const O=document.getElementById('openxExactOverlay'),F=document.getElementById('openxExactFrame'),C=document.getElementById('openxExactClose');const EXACT={calculator:`...`,scientific:`...`,timer:`...`};function decode64(s){const bin=atob(s);const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));return new TextDecoder().decode(bytes)}function open(k){F.removeAttribute('src');F.srcdoc=decode64(EXACT[k]);O.classList.add('show');O.setAttribute('aria-hidden','false')}function close(){O.classList.remove('show');F.srcdoc='';O.setAttribute('aria-hidden','true')}C.onclick=close;O.addEventListener('click',e=>{if(e.target===O)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&O.classList.contains('show'))close()});document.querySelectorAll('[data-layout]').forEach(b=>{if(EXACT[b.dataset.layout])b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();open(b.dataset.layout)},true)});document.querySelectorAll('[data-openx-modal]').forEach(b=>{const k=b.dataset.openxModal;if(EXACT[k])b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();open(k)},true)});})();
</script>
<!-- OpenX Planets: supplied Solar System source -->
<template id="openxSolarSystemSource">
<!DOCTYPE html>

<html lang="en">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Ultimate 3D Solar System Experience</title>
<style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        body {
            background-color: #010105;
            color: #fff;
            overflow: hidden;
            height: 100vh;
        }

        #canvas-container {
            width: 100vw;
            height: 100vh;
            position: absolute;
            top: 0;
            left: 0;
            z-index: 1;
        }

        /* Futuristic Glassmorphism HUD */
        .hud-header {
            position: absolute;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 10;
            background: rgba(15, 15, 35, 0.6);
            backdrop-filter: blur(15px);
            border: 1px solid rgba(0, 243, 255, 0.3);
            padding: 12px 35px;
            border-radius: 50px;
            text-align: center;
            letter-spacing: 2px;
            text-transform: uppercase;
            font-size: 14px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), 0 0 15px rgba(0, 243, 255, 0.2);
        }

        .hud-header span {
            color: #00f3ff;
            font-weight: bold;
            text-shadow: 0 0 10px rgba(0, 243, 255, 0.8);
        }

        /* Planet Info Card */
        #info-card {
            position: absolute;
            top: 100px;
            left: 30px;
            z-index: 10;
            width: 340px;
            background: rgba(10, 10, 25, 0.85);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(0, 243, 255, 0.4);
            border-radius: 18px;
            padding: 25px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.7), 0 0 25px rgba(0, 243, 255, 0.15);
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        #info-card h2 {
            color: #00f3ff;
            font-size: 28px;
            margin-bottom: 10px;
            text-shadow: 0 0 12px rgba(0, 243, 255, 0.6);
        }

        #info-card p {
            font-size: 14px;
            line-height: 1.6;
            color: #cbd5e1;
            margin-bottom: 15px;
        }

        .stats {
            font-size: 12px;
            color: #38bdf8;
            border-top: 1px solid rgba(255, 255, 255, 0.15);
            padding-top: 12px;
            font-weight: 500;
        }

        /* Controls Hint */
        .controls-hint {
            position: absolute;
            bottom: 25px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 10;
            background: rgba(10, 10, 25, 0.75);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.15);
            padding: 10px 25px;
            border-radius: 30px;
            font-size: 13px;
            color: #cbd5e1;
            letter-spacing: 1px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.5);
        }

        /* Planet Selector Menu */
        .planet-menu {
            position: absolute;
            right: 30px;
            top: 100px;
            z-index: 10;
            display: flex;
            flex-direction: column;
            gap: 8px;
            max-height: 80vh;
            overflow-y: auto;
            padding-right: 5px;
        }

        .planet-menu::-webkit-scrollbar {
            width: 4px;
        }
        .planet-menu::-webkit-scrollbar-thumb {
            background: rgba(0, 243, 255, 0.3);
            border-radius: 4px;
        }

        .planet-btn {
            background: rgba(15, 15, 35, 0.6);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #fff;
            padding: 10px 20px;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s ease;
            text-align: left;
            font-size: 13px;
            font-weight: 600;
        }

        .planet-btn:hover {
            background: rgba(0, 243, 255, 0.25);
            border-color: #00f3ff;
            transform: translateX(-6px);
            box-shadow: 0 0 20px rgba(0, 243, 255, 0.4);
        }
    </style>
</head>
<body>
<div class="hud-header">Cinematic <span>Solar System</span> Command</div>
<div id="info-card">
<h2 id="planet-title">Sun</h2>
<p id="planet-desc">The star at the center of our Solar System, providing gravity, light, and heat to all orbiting bodies.</p>
<div class="stats" id="planet-stats">Type: Yellow Dwarf Star | Temp: 5,500°C</div>
</div>
<div class="planet-menu" id="menu"></div>
<div class="controls-hint">Click Planets to Inspect • Drag to Rotate • Scroll to Zoom</div>
<div id="canvas-container"></div>
<!-- Three.js Library -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
<script>
        // Scene Setup
        const container = document.getElementById('canvas-container');
        const scene = new THREE.Scene();

        // Camera Setup
        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 3000);
        camera.position.set(0, 45, 100);

        // Renderer Setup
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        // Orbit Controls
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.maxDistance = 400;
        controls.minDistance = 8;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0x333333);
        scene.add(ambientLight);

        const sunLight = new THREE.PointLight(0xffffff, 2.2, 800, 0.3);
        sunLight.position.set(0, 0, 0);
        scene.add(sunLight);

        // Deep Space Starfield
        const starsGeometry = new THREE.BufferGeometry();
        const starsCount = 4000;
        const starPositions = new Float32Array(starsCount * 3);
        for(let i = 0; i < starsCount * 3; i++) {
            starPositions[i] = (Math.random() - 0.5) * 1500;
        }
        starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, transparent: true, opacity: 0.8 });
        const starField = new THREE.Points(starsGeometry, starsMaterial);
        scene.add(starField);

        // Robust Procedural Texture Builder using HTML5 Canvas
        function createAdvancedTexture(planetName) {
            const canvas = document.createElement('canvas');
            canvas.width = 1024;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');

            switch(planetName) {
                case 'Sun':
                    let grad = ctx.createLinearGradient(0, 0, 0, 512);
                    grad.addColorStop(0, '#ff8800');
                    grad.addColorStop(0.5, '#ffcc00');
                    grad.addColorStop(1, '#ff3300');
                    ctx.fillStyle = grad;
                    ctx.fillRect(0, 0, 1024, 512);
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
                    for(let i=0; i<40; i++) {
                        ctx.beginPath();
                        ctx.arc(Math.random()*1024, Math.random()*512, Math.random()*50, 0, Math.PI*2);
                        ctx.fill();
                    }
                    break;
                case 'Mercury':
                    ctx.fillStyle = '#6e6e6e';
                    ctx.fillRect(0, 0, 1024, 512);
                    ctx.fillStyle = '#424242';
                    for(let i=0; i<300; i++) {
                        ctx.beginPath();
                        ctx.arc(Math.random()*1024, Math.random()*512, Math.random()*12, 0, Math.PI*2);
                        ctx.fill();
                    }
                    break;
                case 'Venus':
                    ctx.fillStyle = '#c68b39';
                    ctx.fillRect(0, 0, 1024, 512);
                    ctx.fillStyle = '#e5aa55';
                    for(let i=0; i<25; i++) {
                        ctx.fillRect(0, Math.random()*512, 1024, Math.random()*30);
                    }
                    break;
                case 'Earth':
                    ctx.fillStyle = '#0f2c59'; // Ocean
                    ctx.fillRect(0, 0, 1024, 512);
                    ctx.fillStyle = '#2d6a4f'; // Landmasses
                    for(let i=0; i<50; i++) {
                        ctx.beginPath();
                        ctx.ellipse(Math.random()*1024, Math.random()*512, 60+Math.random()*80, 40+Math.random()*50, Math.random()*Math.PI, 0, Math.PI*2);
                        ctx.fill();
                    }
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'; // Clouds
                    for(let i=0; i<30; i++) {
                        ctx.fillRect(Math.random()*1024, Math.random()*512, Math.random()*150, Math.random()*25);
                    }
                    break;
                case 'Mars':
                    ctx.fillStyle = '#9e3311';
                    ctx.fillRect(0, 0, 1024, 512);
                    ctx.fillStyle = '#5c1d07';
                    for(let i=0; i<60; i++) {
                        ctx.fillRect(Math.random()*1024, Math.random()*512, Math.random()*40, Math.random()*20);
                    }
                    // Polar Caps
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, 1024, 25);
                    ctx.fillRect(0, 487, 1024, 25);
                    break;
                case 'Jupiter':
                    ctx.fillStyle = '#b07d43';
                    ctx.fillRect(0, 0, 1024, 512);
                    const jColors = ['#d4a373', '#8c5822', '#e59866', '#6e4723', '#f4a261'];
                    jColors.forEach(col => {
                        ctx.fillStyle = col;
                        ctx.fillRect(0, Math.random()*512, 1024, 15 + Math.random()*35);
                    });
                    // Great Red Spot
                    ctx.fillStyle = '#78281f';
                    ctx.beginPath();
                    ctx.ellipse(600, 320, 60, 35, 0, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'Saturn':
                    ctx.fillStyle = '#e5c185';
                    ctx.fillRect(0, 0, 1024, 512);
                    ctx.fillStyle = '#bfa165';
                    for(let i=0; i<20; i++) {
                        ctx.fillRect(0, Math.random()*512, 1024, Math.random()*20);
                    }
                    break;
                case 'Uranus':
                    ctx.fillStyle = '#64dfdf';
                    ctx.fillRect(0, 0, 1024, 512);
                    ctx.fillStyle = '#48cae4';
                    for(let i=0; i<15; i++) {
                        ctx.fillRect(0, Math.random()*512, 1024, Math.random()*30);
                    }
                    break;
                case 'Neptune':
                    ctx.fillStyle = '#1d3557';
                    ctx.fillRect(0, 0, 1024, 512);
                    ctx.fillStyle = '#457b9d';
                    for(let i=0; i<20; i++) {
                        ctx.fillRect(0, Math.random()*512, 1024, Math.random()*25);
                    }
                    break;
            }

            return new THREE.CanvasTexture(canvas);
        }

        // Planets Database
        const planetData = [
            { name: "Sun", size: 9, distance: 0, speed: 0, desc: "The glowing star at the center of our solar system, providing vital energy.", stats: "Type: Yellow Dwarf Star | Temp: 5,500°C" },
            { name: "Mercury", size: 2.0, distance: 16, speed: 0.035, desc: "The smallest planet with extreme temperature shifts and a rocky cratered surface.", stats: "Distance: 57.9M km | Moons: 0" },
            { name: "Venus", size: 3.0, distance: 25, speed: 0.025, desc: "A scorching hot world wrapped in a dense, toxic carbon dioxide atmosphere.", stats: "Distance: 108.2M km | Moons: 0" },
            { name: "Earth", size: 3.3, distance: 36, speed: 0.018, desc: "Our magnificent home planet, uniquely harboring vast oceans and abundant life.", stats: "Distance: 149.6M km | Moons: 1" },
            { name: "Mars", size: 2.4, distance: 48, speed: 0.014, desc: "The iconic Red Planet, featuring massive canyons, ancient volcanoes, and polar ice.", stats: "Distance: 227.9M km | Moons: 2" },
            { name: "Jupiter", size: 6.0, distance: 64, speed: 0.009, desc: "The colossal gas giant renowned for its striking cloud bands and Great Red Spot.", stats: "Distance: 778.5M km | Moons: 95" },
            { name: "Saturn", size: 5.0, distance: 82, speed: 0.006, desc: "Famous for its breathtaking system of brilliant icy rings orbiting the gas giant.", stats: "Distance: 1.4B km | Moons: 146" },
            { name: "Uranus", size: 3.8, distance: 100, speed: 0.004, desc: "An ice giant that spins completely on its side with a unique pale cyan hue.", stats: "Distance: 2.9B km | Moons: 28" },
            { name: "Neptune", size: 3.7, distance: 118, speed: 0.003, desc: "A windy, deep-blue ice giant at the outer edges of our planetary neighborhood.", stats: "Distance: 4.5B km | Moons: 16" }
        ];

        const planets = [];
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        const menuContainer = document.getElementById('menu');

        // Build Solar System Objects
        planetData.forEach((data) => {
            const pivot = new THREE.Group();
            scene.add(pivot);

            // Glowing Orbit Lines
            if (data.distance > 0) {
                const orbitPoints = [];
                const segments = 128;
                for (let i = 0; i <= segments; i++) {
                    const theta = (i / segments) * Math.PI * 2;
                    orbitPoints.push(new THREE.Vector3(Math.cos(theta) * data.distance, 0, Math.sin(theta) * data.distance));
                }
                const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
                const orbitMat = new THREE.LineBasicMaterial({ color: 0x00f3ff, transparent: true, opacity: 0.18 });
                const orbitLine = new THREE.Line(orbitGeo, orbitMat);
                scene.add(orbitLine);
            }

            // Planet Mesh & Material
            const geometry = new THREE.SphereGeometry(data.size, 32, 32);
            const texture = createAdvancedTexture(data.name);
            
            let material;
            if (data.name === 'Sun') {
                material = new THREE.MeshBasicMaterial({ map: texture });
            } else {
                material = new THREE.MeshStandardMaterial({ 
                    map: texture,
                    roughness: 0.75,
                    metalness: 0.15
                });
            }

            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.x = data.distance;

            // Saturn Detailed Rings
            if (data.name === 'Saturn') {
                const ringGeo = new THREE.RingGeometry(6.5, 10.5, 64);
                const ringMat = new THREE.MeshStandardMaterial({ 
                    color: 0xdeb887, 
                    side: THREE.DoubleSide, 
                    transparent: true, 
                    opacity: 0.9 
                });
                const ring = new THREE.Mesh(ringGeo, ringMat);
                ring.rotation.x = Math.PI / 2;
                mesh.add(ring);
            }

            pivot.add(mesh);
            planets.push({ mesh, pivot, speed: data.speed, data });

            // Sidebar Menu Buttons
            const btn = document.createElement('button');
            btn.className = 'planet-btn';
            btn.innerText = data.name;
            btn.onclick = () => focusOnPlanet(mesh, data);
            menuContainer.appendChild(btn);
        });

        // Smooth Camera Focus Function
        function focusOnPlanet(mesh, data) {
            updateInfoCard(data);
            const targetPos = new THREE.Vector3();
            mesh.getWorldPosition(targetPos);

            const offset = data.size * 4 + 7;
            const finalCamPos = new THREE.Vector3(
                targetPos.x + offset,
                targetPos.y + offset / 2,
                targetPos.z + offset
            );

            let progress = 0;
            const startCamPos = camera.position.clone();
            const startTarget = controls.target.clone();

            function animateTransition() {
                progress += 0.06;
                camera.position.lerpVectors(startCamPos, finalCamPos, progress);
                controls.target.lerpVectors(startTarget, targetPos, progress);
                controls.update();

                if (progress < 1) {
                    requestAnimationFrame(animateTransition);
                }
            }
            animateTransition();
        }

        function updateInfoCard(data) {
            document.getElementById('planet-title').innerText = data.name;
            document.getElementById('planet-desc').innerText = data.desc;
            document.getElementById('planet-stats').innerText = data.stats;
            
            const card = document.getElementById('info-card');
            card.style.transform = 'scale(1.04)';
            setTimeout(() => card.style.transform = 'scale(1)', 200);
        }

        // Raycasting for Clickable Planets
        window.addEventListener('click', (event) => {
            if (event.target.closest('#info-card') || event.target.closest('.planet-menu')) return;

            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObjects(planets.map(p => p.mesh));

            if (intersects.length > 0) {
                const clickedMesh = intersects[0].object;
                const matchedPlanet = planets.find(p => p.mesh === clickedMesh);
                if (matchedPlanet) {
                    focusOnPlanet(matchedPlanet.mesh, matchedPlanet.data);
                }
            }
        });

        // Main Animation Loop
        function animate() {
            requestAnimationFrame(animate);

            planets.forEach(planet => {
                planet.pivot.rotation.y += planet.speed * 0.4;
                planet.mesh.rotation.y += 0.01; // Self rotation
            });

            controls.update();
            renderer.render(scene, camera);
        }

        animate();

        // Window Resizing
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    </script>




<!-- OpenX 3D World in-app viewer -->
<div id="openx3DWorldOverlay" class="openx-3d-world-overlay hidden" aria-hidden="true">
  <div class="openx-3d-world-frame">
    <button id="close3DWorld" class="openx-3d-world-close" type="button" aria-label="Close 3D World">×</button>
    <iframe id="openx3DWorldFrame" title="OpenX 3D World" allow="fullscreen; autoplay" allowfullscreen></iframe>
  </div>
</div>

</body></html></template> <!-- ADD THIS MISSING TAG HERE! -->
<!-- OpenX update prompt -->
<div aria-hidden="true" aria-label="OpenX update available" aria-modal="true" class="openx-update-popup hidden" id="openxUpdatePopup" role="dialog">
<div class="openx-update-card">
<div class="openx-update-icon">↑</div>
<div class="openx-update-copy">
<h3>OpenX Update Available</h3>
<p>Version <strong data-openx-version=""></strong> is ready. Update when you are ready.</p>
</div>
<div class="openx-update-actions">
<button class="openx-update-later" id="openxUpdateLater" type="button">Later</button>
<button class="openx-update-now" id="openxUpdateNow" type="button">Update Now</button>
</div>
</div>
</div>
<!-- OPENX IMPORT / EXPORT SIDE FLYOUTS -->
<div aria-hidden="true" class="openx-menu-flyout hidden" id="openxMenuFlyout">
<div class="openx-flyout-title" id="openxFlyoutTitle">Import</div>
<div class="openx-flyout-options" id="openxFlyoutOptions"></div>
</div>
<!-- OPENX THEME MODAL -->
<div aria-hidden="true" class="openx-theme-overlay hidden" id="openxThemeModal">
<section aria-label="Theme" aria-modal="true" class="openx-theme-modal" role="dialog">
<div class="openx-theme-header">
<h2>Theme</h2>
<button aria-label="Close Theme" id="openxThemeClose" type="button">×</button>
</div>
<div class="openx-theme-tabs">
<button class="openx-theme-tab active" data-openx-theme-tab="template" type="button">Template</button>
<button class="openx-theme-tab" data-openx-theme-tab="background" type="button">Background</button>
</div>
<div class="openx-theme-body">
<div class="openx-theme-pane" data-openx-theme-pane="template">
<div class="openx-theme-label">LAYOUT</div>
<div class="openx-template-grid">
<button class="openx-template-card" data-openx-theme-layout="plain" type="button"><span class="openx-preview plain"></span><b>Plain</b></button>
<button class="openx-template-card" data-openx-theme-layout="grid" type="button"><span class="openx-preview grid"></span><b>Grid</b></button>
<button class="openx-template-card" data-openx-theme-layout="lines" type="button"><span class="openx-preview lines"></span><b>Lines</b></button>
</div>
</div>
<div class="openx-theme-pane hidden" data-openx-theme-pane="background">
<div class="openx-theme-label">BACKGROUND</div>
<div class="openx-bg-grid">
<button class="openx-bg-swatch" data-openx-theme-bg="#ffffff" style="--swatch:#ffffff" title="White" type="button"></button>
<button class="openx-bg-swatch" data-openx-theme-bg="#121212" style="--swatch:#121212" title="Black" type="button"></button>
<button class="openx-bg-swatch" data-openx-theme-bg="#1a4a28" style="--swatch:#1a4a28" title="Green" type="button"></button>
<button class="openx-bg-swatch" data-openx-theme-bg="#1f3b63" style="--swatch:#1f3b63" title="Blue" type="button"></button>
<button class="openx-bg-swatch" data-openx-theme-bg="#5b2c6f" style="--swatch:#5b2c6f" title="Purple" type="button"></button>
<button class="openx-bg-swatch" data-openx-theme-bg="#7b341e" style="--swatch:#7b341e" title="Orange" type="button"></button>
<label class="openx-bg-custom" title="Custom color">＋<input id="openxThemeCustomColor" type="color" value="#121212"/></label>
</div>
</div>
</div>
<div class="openx-theme-footer">
        <button id="openxThemeCancel" type="button">Cancel</button>
        <button id="openxThemeApply" type="button">OK</button>
      </div>
    </section>
  </div>

  <!-- OpenX Utility Click Conflict Fix -->
  <style>
  #openxFixOverlay{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.72);backdrop-filter:blur(7px)}
  #openxFixOverlay.show{display:flex}
  #openxFixPanel{position:relative;width:min(1100px,94vw);height:min(820px,90vh);background:#111827;border:1px solid #64748b;border-radius:18px;overflow:hidden;box-shadow:0 30px 100px rgba(0,0,0,.65)}
  #openxFixFrame{width:100%;height:100%;border:0;background:#fff}
  #openxFixClose{position:absolute;right:14px;top:12px;z-index:3;width:38px;height:38px;border-radius:50%;border:1px solid #64748b;background:#e5e7eb;color:#111827;font-size:24px;font-weight:800;cursor:pointer}
  </style>
  
  <div aria-hidden="true" id="openxFixOverlay">
    <div id="openxFixPanel">
      <button aria-label="Close" id="openxFixClose" type="button">×</button>
      <iframe id="openxFixFrame" title="OpenX Utility"></iframe>
    </div>
  </div>
  
  <script>
  (function(){
    const overlay=document.getElementById('openxFixOverlay');
    const frame=document.getElementById('openxFixFrame');
    const closeBtn=document.getElementById('openxFixClose');

    function closeFix(){overlay.classList.remove('show');overlay.setAttribute('aria-hidden','true');frame.srcdoc='';}
    function openFix(source){frame.srcdoc=source;overlay.classList.add('show');overlay.setAttribute('aria-hidden','false');}

    const baseHead=`<!doctype html><html><head><meta charset="utf-8"><style>
    *{box-sizing:border-box}body{margin:0;min-height:100vh;background:#f8fafc;font-family:Arial,sans-serif;color:#111827}
    .wrap{max-width:620px;margin:0 auto;padding:70px 24px 30px}.title{text-align:center;font-weight:800;font-size:25px;margin-bottom:22px}
    .display{width:100%;height:76px;border:1px solid #cbd5e1;border-radius:14px;background:#fff;font-size:34px;text-align:right;padding:14px;margin-bottom:14px;outline:none}
    .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.grid button,.actions button{border:0;border-radius:12px;padding:17px 8px;font-size:20px;font-weight:700;cursor:pointer;background:#e2e8f0;color:#0f172a}.grid button.op{background:#334155;color:white}.grid button.eq{background:#2563eb;color:white}.sci{grid-template-columns:repeat(5,1fr);margin-bottom:10px}.timer{text-align:center;padding-top:80px}.timer input{width:130px;font-size:22px;padding:10px;text-align:center;border:1px solid #94a3b8;border-radius:10px}.time{font-size:82px;font-weight:800;margin:28px 0}.actions{display:flex;justify-content:center;gap:12px}.actions button{padding:13px 28px}.actions button.primary{background:#2563eb;color:white}
    </style></head><body>`;
    
    function calc(scientific){
      const sci=scientific?`<div class="grid sci">${['sin','cos','tan','log','√','(',')','^','π','e'].map(x=>`<button data-k="${x}">${x}</button>`).join('')}</div>`:'';
      const keys=['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
      return baseHead+`<div class="wrap"><div class="title">${scientific?'Scientific Calculator':'Calculator'}</div>${sci}<input id="d" class="display" readonly value="0"><div class="grid">${keys.map(x=>`<button class="${['÷','×','−','+'].includes(x)?'op':x==='='?'eq':''}" data-k="${x}">${x}</button>`).join('')}</div></div><script>
      let expr='';const d=document.getElementById('d');function render(){d.value=expr||'0'}
      document.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;let k=b.dataset.k;if(k==='C'){expr='';render();return}if(k==='±'){expr=expr.startsWith('-')?expr.slice(1):'-'+expr;render();return}if(k==='√'){expr+='Math.sqrt(';render();return}if(k==='sin'||k==='cos'||k==='tan'||k==='log'){expr+='Math.'+(k==='log'?'log10':k)+'(';render();return}if(k==='π'){expr+='Math.PI';render();return}if(k==='e'){expr+='Math.E';render();return}if(k==='÷')k='/';if(k==='×')k='*';if(k==='−')k='-';if(k==='^')k='**';if(k==='='){try{expr=String(Function('return ('+expr+')')())}catch(err){expr='Error'}render();return}expr+=(k==='%'?'/100':k);render()});
      <\/script>
<!-- OpenX 3D World in-app viewer -->
<div id="openx3DWorldOverlay" class="openx-3d-world-overlay hidden" aria-hidden="true">
  <div class="openx-3d-world-frame">
    <button id="close3DWorld" class="openx-3d-world-close" type="button" aria-label="Close 3D World">×</button>
    <iframe id="openx3DWorldFrame" title="OpenX 3D World" allow="fullscreen; autoplay" allowfullscreen></iframe>
  </div>
</div>

</body></html>`;
    }
    
    function timer(){
      return baseHead+`<div class="wrap timer"><div class="title">Timer</div><label>Minutes<br><input id="mins" type="number" min="1" max="999" value="5"></label><div id="time" class="time">05:00</div><div class="actions"><button id="start" class="primary">Start</button><button id="reset">Reset</button></div></div><script>
      let id=null,sec=300;const m=document.getElementById('mins'),t=document.getElementById('time');function draw(){t.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}function set(){sec=Math.max(1,parseInt(m.value||5,10))*60;draw()}m.onchange=set;document.getElementById('start').onclick=()=>{if(id){clearInterval(id);id=null;start.textContent='Start';return}start.textContent='Pause';id=setInterval(()=>{if(sec<=0){clearInterval(id);id=null;start.textContent='Start';return}sec--;draw()},1000)};document.getElementById('reset').onclick=()=>{if(id)clearInterval(id);id=null;start.textContent='Start';set()};
      <\/script>
<!-- OpenX 3D World in-app viewer -->
<div id="openx3DWorldOverlay" class="openx-3d-world-overlay hidden" aria-hidden="true">
  <div class="openx-3d-world-frame">
    <button id="close3DWorld" class="openx-3d-world-close" type="button" aria-label="Close 3D World">×</button>
    <iframe id="openx3DWorldFrame" title="OpenX 3D World" allow="fullscreen; autoplay" allowfullscreen></iframe>
  </div>
</div>

</body></html>`;
    }
    
    function mindmap(){
      return baseHead+`<style>#map{position:relative;height:calc(100vh - 130px);overflow:hidden;background:radial-gradient(circle,#dbeafe,#eff6ff 60%)}.node{position:absolute;padding:13px 20px;background:white;border:2px solid #64748b;border-radius:14px;box-shadow:0 8px 20px #0002;cursor:grab;font-weight:700;min-width:120px;text-align:center;user-select:none}.center{background:#2563eb;color:white;border-color:#1d4ed8}.toolbar{text-align:center;margin:14px}.toolbar button{padding:10px 16px;border:0;border-radius:9px;background:#334155;color:white;font-weight:700;cursor:pointer}svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.line{stroke:#64748b;stroke-width:2}</style><div class="toolbar"><button id="add">+ Add Idea</button></div><div id="map"><svg id="svg"></svg><div class="node center" contenteditable="true" style="left:42%;top:42%">Main Idea</div><div class="node" contenteditable="true" style="left:12%;top:18%">Idea 1</div><div class="node" contenteditable="true" style="left:70%;top:20%">Idea 2</div><div class="node" contenteditable="true" style="left:16%;top:70%">Idea 3</div><div class="node" contenteditable="true" style="left:70%;top:70%">Idea 4</div></div><script>
      const map=document.getElementById('map'),svg=document.getElementById('svg');function lines(){svg.innerHTML='';let a=[...map.querySelectorAll('.node')],c=a[0].getBoundingClientRect(),r=map.getBoundingClientRect();a.slice(1).forEach(n=>{let q=n.getBoundingClientRect(),l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('class','line');l.setAttribute('x1',c.left+c.width/2-r.left);l.setAttribute('y1',c.top+c.height/2-r.top);l.setAttribute('x2',q.left+q.width/2-r.left);l.setAttribute('y2',q.top+q.height/2-r.top);svg.appendChild(l)})}function bind(n){let drag=false,dx,dy;n.addEventListener('pointerdown',e=>{if(e.target.isContentEditable)return;drag=true;let q=n.getBoundingClientRect();dx=e.clientX-q.left;dy=e.clientY-q.top;n.setPointerCapture(e.pointerId)});n.addEventListener('pointermove',e=>{if(!drag)return;let r=map.getBoundingClientRect();n.style.left=Math.max(0,e.clientX-r.left-dx)+'px';n.style.top=Math.max(0,e.clientY-r.top-dy)+'px';lines()});n.addEventListener('pointerup',()=>drag=false);n.addEventListener('input',lines)}map.querySelectorAll('.node').forEach(bind);add.onclick=()=>{let n=document.createElement('div');n.className='node';n.contentEditable='true';n.textContent='New Idea';n.style.left='45%';n.style.top='20%';map.appendChild(n);bind(n);lines();n.focus()};window.onresize=lines;setTimeout(lines,30);
      <\/script>
<!-- OpenX 3D World in-app viewer -->
<div id="openx3DWorldOverlay" class="openx-3d-world-overlay hidden" aria-hidden="true">
  <div class="openx-3d-world-frame">
    <button id="close3DWorld" class="openx-3d-world-close" type="button" aria-label="Close 3D World">×</button>
    <iframe id="openx3DWorldFrame" title="OpenX 3D World" allow="fullscreen; autoplay" allowfullscreen></iframe>
  </div>
</div>

</body></html>`;
    }

    closeBtn.addEventListener('click',closeFix);
    overlay.addEventListener('click',e=>{if(e.target===overlay)closeFix()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeFix()});

    document.addEventListener('click',function(e){
      const btn=e.target.closest('[data-openx-modal]');
      if(!btn)return;
      const key=btn.dataset.openxModal;
      if(!['planets','calculator','scientific','timer','mindmap'].includes(key))return;
      e.preventDefault();e.stopImmediatePropagation();

      document.getElementById('moreDropdownMenu')?.classList.add('hidden');

      if(key==='planets'){
        const template = document.getElementById('openxSolarSystemSource');
        if(template) openFix(template.innerHTML);
        else alert('Solar System source was not found.');
      } else if(key==='calculator') openFix(calc(false));
      else if(key==='scientific') openFix(calc(true));
      else if(key==='timer') openFix(timer());
      else openFix(mindmap());
    },true);
  })();
  </script>
  
  <!-- OpenX update prompt -->
  <div aria-hidden="true" aria-label="OpenX update available" aria-modal="true" class="openx-update-popup hidden" id="openxUpdatePopup" role="dialog">
    <div class="openx-update-card">
      <div class="openx-update-icon">↑</div>
      <div class="openx-update-copy">
        <h3>OpenX Update Available</h3>
        <p>Version <strong data-openx-version=""></strong> is ready. Update when you are ready.</p>
      </div>
      <div class="openx-update-actions">
        <button class="openx-update-later" id="openxUpdateLater" type="button">Later</button>
        <button class="openx-update-now" id="openxUpdateNow" type="button">Update Now</button>
      </div>
    </div>
  </div>

<!-- ========================================== -->
<!-- PREMIUM GEOMETRY INSTRUMENTS -->
<!-- ========================================== -->

<!-- Compass Layer -->
<canvas id="compassCanvas" style="position:absolute; top:0; left:0; width:100%; height:100%; z-index:50000; touch-action:none; pointer-events:none; display:none;"></canvas>

<!-- Ruler -->
<div id="ruler-wrapper" style="position:absolute; z-index:50002; display:none; touch-action:none; pointer-events:none;">
    <div id="rot-stem" style="pointer-events:auto;"></div>
    <div id="rot-knob" style="pointer-events:auto;"><svg width="12" height="12" viewBox="0 0 16 16"><path d="M8 2a6 6 0 1 0 6 6h-2a4 4 0 1 1-1.17-2.83L9 7h4V3l-1.46 1.46A5.97 5.97 0 0 0 8 2z"/></svg></div>
    <canvas id="ruler-canvas" style="pointer-events:auto;"></canvas>
    
    <div id="ruler-reset-btn" class="ruler-cbtn" title="Reset rotation" style="pointer-events:auto; width:26px; height:26px;"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg></div>
    <div id="ruler-move-btn" class="ruler-cbtn" title="Move" style="pointer-events:auto; width:26px; height:26px;"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M10 9h4V6h3l-5-5-5 5h3v3zm-1 1H6V7l-5 5 5-5v-3h3v-4zm14 2l-5-5v3h-3v4h3v3l5-5zm-9 3h-4v3H7l5 5 5-5h-3v-3z"/></svg></div>
    <div id="ruler-close-btn" class="ruler-cbtn" title="Close" style="pointer-events:auto; width:26px; height:26px;"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></div>
    <div id="ruler-resize-handle" class="ruler-cbtn" title="Resize" style="pointer-events:auto; width:26px; height:26px;"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M9 5L3.5 12L9 19M15 5L20.5 12L15 19" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
</div>

<!-- Protractor -->
<div id="protractor-container" style="position:absolute; left:50%; top:50%; width:550px; transform-origin:50% 88.88%; transform:translate(-50%, -88.88%); z-index:50001; display:none; touch-action:none; pointer-events:none;">
    <div class="prot-wrapper" style="position:relative; width:100%; aspect-ratio:800/450; pointer-events:none;">
        <svg id="prot-svg" class="prot-svg" viewBox="0 0 800 450" style="pointer-events:none;"></svg>
        <div class="on-prot-btn" id="prot-btn-rotate" title="Rotate" style="background:linear-gradient(135deg,#5b8def,#7c6dea); top:-4%; left:50%; pointer-events:auto; width:30px; height:30px;"><svg width="16" height="16" fill="white" viewBox="0 0 24 24"><path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16" stroke="white" stroke-width="2" fill="none"/></svg></div>
        <div class="on-prot-btn" id="prot-btn-reset" title="Reset" style="background:linear-gradient(135deg,#22c55e,#16a34a); top:97%; left:20%; pointer-events:auto; width:30px; height:30px;"><svg width="16" height="16" fill="white" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" stroke="white" stroke-width="2" fill="none"/><polyline points="3 3 3 8 8 8" stroke="white" stroke-width="2" fill="none"/></svg></div>
        <div class="on-prot-btn" id="prot-btn-move" title="Move" style="background:linear-gradient(135deg,#5b8def,#2979ff); top:70%; left:50%; pointer-events:auto; width:30px; height:30px;"><svg width="16" height="16" fill="white" viewBox="0 0 24 24"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M19 9l3 3-3 3M9 19l3 3-3 3M2 12h20M12 2v20" stroke="white" stroke-width="2" fill="none"/></svg></div>
        <div class="on-prot-btn" id="prot-btn-flip" title="Flip" style="background:linear-gradient(135deg,#7c6dea,#5b8def); top:70%; left:75%; pointer-events:auto; width:30px; height:30px;"><svg width="16" height="16" fill="white" viewBox="0 0 24 24"><path d="M21 8L3 8M21 16L3 16M17 4l4 4-4 4M7 20l-4-4 4-4" stroke="white" stroke-width="2" fill="none"/></svg></div>
        <div class="on-prot-btn" id="prot-btn-delete" title="Close" style="background:linear-gradient(135deg,#ef4444,#c0392b); top:50%; left:50%; pointer-events:auto; width:30px; height:30px;"><svg width="16" height="16" fill="white" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" stroke="white" stroke-width="2"/><line x1="6" y1="6" x2="18" y2="18" stroke="white" stroke-width="2"/></svg></div>
        <div class="on-prot-btn" id="prot-btn-resize" title="Resize" style="background:linear-gradient(135deg,#5b8def,#2979ff); border:none; top:97%; left:80%; pointer-events:auto; width:30px; height:30px;"><svg width="16" height="16" fill="white" viewBox="0 0 24 24" style="transform:rotate(-45deg);"><path d="M9 5L3.5 12L9 19M15 5L20.5 12L15 19" stroke="white" stroke-width="2" fill="none"/></svg></div>
    </div>
</div>


<!-- OpenX 3D World in-app viewer -->
<div id="openx3DWorldOverlay" class="openx-3d-world-overlay hidden" aria-hidden="true">
  <div class="openx-3d-world-frame">
    <button id="close3DWorld" class="openx-3d-world-close" type="button" aria-label="Close 3D World">×</button>
    <iframe id="openx3DWorldFrame" title="OpenX 3D World" allow="fullscreen; autoplay" allowfullscreen></iframe>
  </div>
</div>

</body>
</html>