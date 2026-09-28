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
      .openx-clean-ui-section{margin-top:28px}
      .openx-clean-ui-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;width:100%}
      .openx-clean-ui-swatch{min-height:48px;padding:7px 6px;display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid #d7deea;border-radius:10px;background:#f8fafc;color:#0f172a;font:600 12px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;cursor:pointer;transition:transform .14s ease,border-color .14s ease,box-shadow .14s ease,background .14s ease}
      .openx-clean-ui-swatch:hover{transform:translateY(-1px)}
      .openx-clean-ui-swatch .openx-ui-dot{width:14px;height:14px;flex:0 0 14px;border-radius:50%;background:var(--ui-swatch);border:1px solid rgba(15,23,42,.16);box-shadow:0 1px 4px rgba(0,0,0,.18)}
      .openx-clean-ui-swatch.selected{border-color:var(--openx-ui-accent,#5d35ff)!important;box-shadow:0 0 0 2px var(--openx-ui-soft,rgba(93,53,255,.12)),0 6px 16px var(--openx-ui-shadow,rgba(93,53,255,.18));background:var(--openx-ui-soft,rgba(93,53,255,.07))}
      .openx-clean-ui-custom{min-height:48px;padding:7px 10px;display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid #d7deea;border-radius:10px;background:#fff;color:#0f172a;cursor:pointer;font:600 12px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .openx-clean-ui-custom input{width:30px;height:30px;padding:0;border:0;background:transparent;cursor:pointer}
      .openx-clean-ui-preview{margin-top:10px;display:flex;align-items:center;gap:9px;font-size:12px;color:#64748b}
      .openx-clean-ui-preview-dot{width:13px;height:13px;border-radius:50%;display:inline-block;border:1px solid rgba(15,23,42,.18)}
      :root{--openx-ui-accent:#5d35ff;--openx-ui-hover:rgba(93,53,255,.14);--openx-ui-soft:rgba(93,53,255,.12);--openx-ui-border:rgba(93,53,255,.34);--openx-ui-shadow:rgba(93,53,255,.30);--openx-ui-strong:#5d35ff}

      /* ================================================================
         OPENX UI COLOR LAYER
         IMPORTANT: this changes accent/highlight styling only.
         The existing board background/theme variables are NOT changed.
         ================================================================ */
      .toolbar-container{
        border-color:var(--openx-ui-border)!important;
        box-shadow:0 15px 35px rgba(0,0,0,.35),inset 0 2px 3px rgba(255,255,255,.7),inset 0 -2px 5px rgba(0,0,0,.2),0 0 0 1px var(--openx-ui-border),0 0 24px var(--openx-ui-shadow)!important;
      }
      .toolbar-container .tool{
        transition:background .16s ease,border-color .16s ease,box-shadow .16s ease,color .16s ease,transform .12s ease!important;
      }
      .toolbar-container .tool:hover:not(.disabled),
      .toolbar-container .tool.active,
      .toolbar-container .tool.selected,
      .toolbar-container .tool[aria-pressed="true"]{
        background:var(--openx-ui-soft)!important;
        border-color:var(--openx-ui-accent)!important;
        color:var(--openx-ui-accent)!important;
        box-shadow:inset 0 0 0 1px var(--openx-ui-accent),0 0 18px var(--openx-ui-shadow)!important;
      }
      .toolbar-container .tool:hover:not(.disabled) .tool-label,
      .toolbar-container .tool.active .tool-label,
      .toolbar-container .tool.selected .tool-label{
        color:var(--openx-ui-accent)!important;
      }
      .toolbar-container .tool:hover:not(.disabled) svg,
      .toolbar-container .tool.active svg,
      .toolbar-container .tool.selected svg{
        filter:drop-shadow(0 0 5px var(--openx-ui-shadow));
      }
      .toolbar-container .tool:not(#btnDirectExit):hover:not(.disabled) svg,
      .toolbar-container .tool:not(#btnDirectExit).active svg,
      .toolbar-container .tool:not(#btnDirectExit).selected svg{
        stroke:currentColor!important;
      }
      #btnAddPage, #btnMainMenu.active, #btnSelect.active, #btnStylusGroup.active, #btnShapesGroup.active, #btnEraserMenu.active, #btnGeometryTools.active, #btnOpenSimulations.active, #btnUndo.active, #btnRedo.active, #btnMainExport.active, #btnMore.active{
        border-color:var(--openx-ui-accent)!important;
      }
      #btnAddPage:hover:not(.disabled){
        background:var(--openx-ui-soft)!important;
        color:var(--openx-ui-accent)!important;
        box-shadow:inset 0 0 0 1px var(--openx-ui-accent),0 0 18px var(--openx-ui-shadow)!important;
      }
      .dropdown-menu,.popover,.page-card,.profile-modal-content,.sim-modal-content{
        border-color:var(--openx-ui-border)!important;
      }
      .menu-btn:hover,.menu-btn:focus-visible,.geometry-menu-btn:hover,.geometry-menu-btn:focus-visible,
      .openx-more-tile:hover,.openx-more-tile:focus-visible,
      .openx-main-menu-action:hover,.openx-main-menu-action:focus-visible{
        background:var(--openx-ui-soft)!important;
        border-color:var(--openx-ui-accent)!important;
        color:var(--openx-ui-accent)!important;
        box-shadow:inset 0 0 0 1px var(--openx-ui-accent),0 0 14px var(--openx-ui-shadow)!important;
      }
      .menu-btn:hover svg,.menu-btn:focus-visible svg,.geometry-menu-btn:hover svg,.geometry-menu-btn:focus-visible svg,
      .openx-more-tile:hover svg,.openx-more-tile:focus-visible svg{stroke:currentColor!important}
      .menu-section-title,.openx-more-section h3,.openx-subpanel-title{
        text-shadow:0 0 10px var(--openx-ui-shadow);
      }
      .page-card.active{
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 0 0 2px var(--openx-ui-soft),0 8px 20px var(--openx-ui-shadow)!important;
      }
      .page-display-number{
        border-color:var(--openx-ui-border)!important;
        box-shadow:0 0 12px var(--openx-ui-shadow);
      }
      input[type="range"]{accent-color:var(--openx-ui-accent)!important;}
      .openx-stylus-tool.active,.openx-stylus-tool.selected{
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 0 0 2px var(--openx-ui-soft),0 0 18px var(--openx-ui-shadow)!important;
      }
      .openx-stylus-tool:hover{border-color:var(--openx-ui-border)!important}
      .openx-stylus-color-preview{box-shadow:0 0 0 2px var(--openx-ui-soft),0 0 18px var(--openx-ui-shadow)!important;border-color:var(--openx-ui-accent)!important}
      .openx-clean-theme-card{border-color:var(--openx-ui-border)!important;box-shadow:0 20px 55px rgba(0,0,0,.30),0 0 0 1px var(--openx-ui-border),0 0 28px var(--openx-ui-shadow)!important}
      .openx-clean-theme-head{border-bottom-color:var(--openx-ui-border)!important}
      .openx-clean-theme-head button:hover{color:var(--openx-ui-accent)!important;background:var(--openx-ui-soft)!important}
      .openx-clean-grid button.selected,.openx-clean-custom.selected{
        border-color:var(--openx-ui-accent)!important;
        box-shadow:0 0 0 2px var(--openx-ui-soft),0 0 14px var(--openx-ui-shadow)!important;
      }
      .openx-clean-theme-foot button:last-child{background:var(--openx-ui-accent)!important;border-color:var(--openx-ui-accent)!important;color:#fff!important;box-shadow:0 8px 18px var(--openx-ui-shadow)!important}
      .openx-clean-theme-foot button:last-child:hover{filter:brightness(1.05)}
      @media (max-width:620px){.openx-clean-ui-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    `;
    document.head.appendChild(style);
  }

  function normalizeUIColor(value){
    return /^#[0-9a-f]{6}$/i.test(String(value||'')) ? String(value) : '#5d35ff';
  }
  function uiRgba(hex,alpha){
    const m=normalizeUIColor(hex).slice(1).match(/../g);
    return 'rgba('+parseInt(m[0],16)+','+parseInt(m[1],16)+','+parseInt(m[2],16)+','+alpha+')';
  }
  function applyUIColor(color){
    color=normalizeUIColor(color);
    const root=document.documentElement;
    const hover=uiRgba(color,.14), soft=uiRgba(color,.12), border=uiRgba(color,.34), shadow=uiRgba(color,.30);
    root.style.setProperty('--openx-ui-accent',color,'important');
    root.style.setProperty('--openx-ui-hover',hover,'important');
    root.style.setProperty('--openx-ui-soft',soft,'important');
    root.style.setProperty('--openx-ui-border',border,'important');
    root.style.setProperty('--openx-ui-shadow',shadow,'important');

    // Keep the existing board-theme variables completely untouched.
    // The UI color layer above targets interface controls independently.
    root.dataset.openxUiColor=color;
    root.style.setProperty('--openx-ui-strong',color,'important');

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




