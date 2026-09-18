// OpenX Smartboard — no-auth split loader
// All feature files are concatenated and executed as ONE ES module so shared
// let/const/function scope remains identical across the split.
(() => {
  'use strict';
  const PARTS = [
    './01-ocr-profile.js',
    './02-canvas-foundation.js',
    './03-tools-selection.js',
    './04-simulations.js',
    './05-geometry.js',
    './06-stylus-menus-utilities.js',
    './07-instant-hub-actions.js'
  ];
  let started = false;
  function showLoaderError(error) {
    console.error('OpenX Smartboard loader failed:', error);
    const box=document.createElement('div');
    box.style.cssText='position:fixed;inset:20px;z-index:2147483647;padding:20px;background:#111827;color:#fff;border:1px solid #ef4444;border-radius:14px;font:14px/1.5 Arial,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:auto;white-space:pre-wrap';
    box.textContent='OpenX Smartboard failed to load\n\n'+(error instanceof Error?error.message:String(error));
    document.body.appendChild(box);
  }
  async function loadApp() {
    if (started) return;
    started=true;
    const base=new URL('./', document.currentScript?.src || location.href);
    try {
      const sourceParts=[];
      for (const part of PARTS) {
        const response=await fetch(new URL(part,base.href).href,{cache:'no-store'});
        if(!response.ok) throw new Error(`Failed to load ${part}: HTTP ${response.status}`);
        sourceParts.push(await response.text());
      }
      const blobUrl=URL.createObjectURL(new Blob([sourceParts.join('\n')],{type:'text/javascript'}));
      try { await import(blobUrl); } finally { URL.revokeObjectURL(blobUrl); }
    } catch(error) { showLoaderError(error); }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',loadApp,{once:true});
  else loadApp();
})();
