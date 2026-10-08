    // OPENX IMPORT / EXPORT / THEME FINAL WORKING PATCH
    // Keeps the existing OpenX buttons and menu UI unchanged.
    // =========================================================
    (() => {
      const byId = id => document.getElementById(id);
      const closeMainMenu = () => byId('mainMenuDropdown')?.classList.add('hidden');
      const showBusy = (on, text = 'Processing... Please wait.') => {
        const loader = byId('export-loader');
        if (!loader) return;
        loader.style.display = on ? 'flex' : 'none';
        const node = loader.childNodes[3];
        if (node && node.nodeType === Node.TEXT_NODE) node.textContent = `\n    ${text}\n    `;
      };

      function addImageShapeFromDataUrl(src, width, height, offsetIndex = 0) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const maxW = Math.max(220, Math.min(700, window.innerWidth * 0.62));
            const maxH = Math.max(180, Math.min(520, window.innerHeight * 0.62));
            const scale = Math.min(maxW / img.width, maxH / img.height, 1);
            const w = Math.max(20, img.width * scale);
            const h = Math.max(20, img.height * scale);
            shapes.push({
              tool: 'image', imgObj: img, imgSrc: src,
              x: Math.max(20, window.innerWidth / 2 - w / 2 + (offsetIndex % 5) * 24),
              y: Math.max(20, window.innerHeight / 2 - h / 2 + (offsetIndex % 5) * 24),
              w, h
            });
            resolve();
          };
          img.onerror = () => reject(new Error('Unable to load imported image.'));
          img.src = src;
        });
      }

      function pageHasContent(page) {
        return !!(page && Array.isArray(page.shapes) && page.shapes.length);
      }

      // Imports must never destroy existing pages. Only the untouched initial blank
      // page is reused; otherwise imported pages are inserted immediately after
      // the currently selected page.
      function insertImportedPages(importedPages) {
        if (!Array.isArray(importedPages) || !importedPages.length) return;
        const initialBlank = pagesData.length === 1 && !pageHasContent(pagesData[0]);
        if (initialBlank) {
          pagesData.splice(0, 1, ...importedPages);
          currentPageIndex = 0;
        } else {
          const insertAt = Math.min(currentPageIndex + 1, pagesData.length);
          pagesData.splice(insertAt, 0, ...importedPages);
          currentPageIndex = insertAt;
        }
        loadPage(currentPageIndex, { saveCurrent: false });
      }

      async function importPdf(file) {
        if (!window.pdfjsLib) throw new Error('PDF import library could not be loaded.');
        showBusy(true, 'Importing PDF pages...');
        try {
          const pdf = await window.pdfjsLib.getDocument({data: new Uint8Array(await file.arrayBuffer())}).promise;
          const maxPages = Math.min(pdf.numPages, 50);
          const importedPages = [];
          for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
            const page = await pdf.getPage(pageNo);
            const viewport = page.getViewport({scale: 1.5});
            const c = document.createElement('canvas');
            c.width = Math.ceil(viewport.width);
            c.height = Math.ceil(viewport.height);
            await page.render({canvasContext: c.getContext('2d'), viewport}).promise;
            const src = c.toDataURL('image/png');
            const img = await new Promise((resolve, reject) => {
              const i = new Image();
              i.onload = () => resolve(i);
              i.onerror = () => reject(new Error(`Unable to decode PDF page ${pageNo}.`));
              i.src = src;
            });
            importedPages.push({
              shapes: [createImportedSlideShape(src, img.width, img.height, 'pdf')],
              undoStack: [], redoStack: []
            });
          }
          insertImportedPages(importedPages);
          if (pdf.numPages > maxPages) alert(`Imported first ${maxPages} of ${pdf.numPages} pages.`);
        } finally { showBusy(false); }
      }

     
      // =========================================================
      // OPENX PPTX IMPORT — TRUE SLIDE RENDERING
      // Renders the original PPTX slide instead of extracting/rebuilding text.
      // =========================================================
      let openxPptxRendererPromise = null;

      async function getOpenXPptxRenderer() {
        if (!openxPptxRendererPromise) {
          openxPptxRendererPromise = import('https://cdn.jsdelivr.net/npm/pptx-svg@0.6.5/dist/index.js')
            .then(async mod => {
              if (!mod?.PptxRenderer) throw new Error('PPTX renderer library loaded without PptxRenderer.');
              const renderer = new mod.PptxRenderer({ logLevel: 'error' });
              await renderer.init();
              return renderer;
            })
            .catch(err => { openxPptxRendererPromise = null; throw err; });
        }
        return openxPptxRendererPromise;
      }

      function svgToDataUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }

      function getSvgAspectRatio(svg) {
        try {
          const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
          const vb = (root.getAttribute('viewBox') || '').trim().split(/[ ,]+/).map(Number);
          if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) return { width: vb[2], height: vb[3] };
          const w = parseFloat(root.getAttribute('width')), h = parseFloat(root.getAttribute('height'));
          if (w > 0 && h > 0) return { width: w, height: h };
        } catch (_) {}
        return { width: 16, height: 9 };
      }

      function fitImportedPageToCanvas(sourceWidth, sourceHeight) {
        const cw = Math.max(1, window.innerWidth), ch = Math.max(1, window.innerHeight);
        const sw = Math.max(1, Number(sourceWidth) || 16), sh = Math.max(1, Number(sourceHeight) || 9);
        const scale = Math.min(cw / sw, ch / sh), w = sw * scale, h = sh * scale;
        return { x: (cw - w) / 2, y: (ch - h) / 2, w, h };
      }

      function createImportedSlideShape(src, sourceWidth, sourceHeight, kind) {
        const fit = fitImportedPageToCanvas(sourceWidth, sourceHeight);
        return { tool: 'image', imgObj: null, imgSrc: src, x: fit.x, y: fit.y, w: fit.w, h: fit.h, sourceWidth, sourceHeight, fitCanvas: true, importedDocumentType: kind || 'document', lockedImport: true };
      }

      async function importPptx(file) {
        showBusy(true, 'Rendering PowerPoint slides...');
        try {
          const renderer = await getOpenXPptxRenderer();
          const loaded = await renderer.loadPptx(await file.arrayBuffer());
          const slideCount = Number(loaded?.slideCount || renderer.getSlideCount?.() || 0);
          if (!slideCount) throw new Error('No slides found in this PPTX.');
          const importedPages = [];
          for (let i = 0; i < slideCount; i++) {
            if (typeof renderer.isSlideHidden === 'function' && renderer.isSlideHidden(i)) continue;
            const svg = renderer.renderSlideSvg(i);
            if (!svg || typeof svg !== 'string') throw new Error(`Unable to render PowerPoint slide ${i + 1}.`);
            const meta = getSvgAspectRatio(svg);
            importedPages.push({ shapes: [createImportedSlideShape(svgToDataUrl(svg), meta.width, meta.height, 'pptx')], undoStack: [], redoStack: [] });
          }
          if (!importedPages.length) throw new Error('The PPTX contains no visible slides.');
          insertImportedPages(importedPages);
        } finally { showBusy(false); }
      }

    async function importVideo(file) {
        showBusy(true,'Importing video...');
        try {
          const url=URL.createObjectURL(file);
          const video=document.createElement('video');
          video.controls=true; video.playsInline=true; video.preload='metadata'; video.src=url;
          await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('Unable to read this video.'));});
          const w=Math.min(760,video.videoWidth||640), h=Math.min(520,Math.round(w*(video.videoHeight||360)/(video.videoWidth||640)));
          shapes.push({tool:'video',videoObj:video,videoSrc:url,x:Math.max(20,window.innerWidth/2-w/2),y:Math.max(20,window.innerHeight/2-h/2),w,h});
          saveState(); redrawBoard();
          if(typeof mountOpenXVideoOverlay==='function') mountOpenXVideoOverlay();
        } finally { showBusy(false); }
      }

      function mountOpenXVideoOverlay(){
        let wrap=document.getElementById('openx-video-overlay');
        if(!wrap){
          wrap=document.createElement('div');
          wrap.id='openx-video-overlay';
          wrap.style.cssText='position:absolute;left:0;top:0;z-index:9999;display:none;pointer-events:none;';
          const host=canvas?.parentElement || document.body;
          if(getComputedStyle(host).position==='static') host.style.position='relative';
          host.appendChild(wrap);
        }
        const active=shapes.find(s=>s.tool==='video');
        if(!active || !active.videoObj){ wrap.style.display='none'; return; }
        wrap.style.display='block';
        wrap.innerHTML='';

        const panel=document.createElement('div');
        panel.style.cssText='position:relative;display:flex;flex-direction:column;gap:6px;pointer-events:auto;background:#090914;border:2px solid #8b5cf6;border-radius:12px;padding:6px;box-sizing:border-box;';
        const v=active.videoObj;
        v.controls=true; v.playsInline=true; v.preload='metadata';
        v.style.cssText='display:block;width:100%;height:100%;object-fit:contain;background:#000;border-radius:7px;';
        panel.appendChild(v);

        const controls=document.createElement('div');
        controls.style.cssText='display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;';
        const makeBtn=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:5px 9px;border:1px solid #777;border-radius:7px;background:#29263b;color:#fff;cursor:pointer;font-size:12px;';b.addEventListener('click',fn);return b;};
        controls.appendChild(makeBtn('↶ 5s',()=>{v.currentTime=Math.max(0,(v.currentTime||0)-5);}));
        controls.appendChild(makeBtn('▶ / ❚❚',()=>{if(v.paused)v.play().catch(()=>{});else v.pause();}));
        controls.appendChild(makeBtn('10s ↷',()=>{v.currentTime=Math.min(Number.isFinite(v.duration)?v.duration:(v.currentTime||0)+10,(v.currentTime||0)+10);}));
        controls.appendChild(makeBtn('⛶ Fullscreen',()=>{if(panel.requestFullscreen)panel.requestFullscreen();else if(v.requestFullscreen)v.requestFullscreen();}));
        controls.appendChild(makeBtn('🗑 Delete video',()=>{
          const index=shapes.indexOf(active);
          if(index>=0){
            try{ if(active.videoObj) active.videoObj.pause(); }catch{}
            try{ if(active.videoSrc && active.videoSrc.startsWith('blob:')) URL.revokeObjectURL(active.videoSrc); }catch{}
            shapes.splice(index,1);
            selectedShapes=[];
            saveState();
            redrawBoard();
            wrap.style.display='none';
          }
        }));
        panel.appendChild(controls);

        const resize=document.createElement('div');
        resize.title='Resize video';
        resize.style.cssText='position:absolute;right:-7px;bottom:-7px;width:18px;height:18px;border:2px solid #fff;border-radius:5px;background:#8b5cf6;cursor:nwse-resize;touch-action:none;';
        panel.appendChild(resize);
        const dragbar=document.createElement('div');
        dragbar.title='Drag to move video';
        dragbar.textContent='⋮⋮  Move video';
        dragbar.style.cssText='position:absolute;left:8px;top:8px;z-index:2;padding:3px 7px;border-radius:6px;background:rgba(0,0,0,.72);color:#fff;font:12px sans-serif;cursor:move;user-select:none;touch-action:none;';
        panel.appendChild(dragbar);
        wrap.appendChild(panel);

        let action=null;
        const begin=(kind,e)=>{
          e.preventDefault(); e.stopPropagation();
          action={kind,startX:e.clientX,startY:e.clientY,x:active.x,y:active.y,w:active.w,h:active.h};
          (kind==='move'?dragbar:resize).setPointerCapture?.(e.pointerId);
        };
        const move=e=>{
          if(!action)return;
          const dx=e.clientX-action.startX, dy=e.clientY-action.startY;
          if(action.kind==='move'){
            active.x=Math.max(0,action.x+dx); active.y=Math.max(0,action.y+dy);
          }else{
            const ratio=Math.max(.2,action.h/Math.max(1,action.w));
            active.w=Math.max(160,action.w+dx);
            active.h=Math.max(90,action.h+dy);
            if(e.shiftKey) active.h=Math.max(90,active.w*ratio);
          }
          redrawBoard();
        };
        const end=()=>{if(action){action=null;saveState();redrawBoard();}};
        dragbar.addEventListener('pointerdown',e=>begin('move',e));
        resize.addEventListener('pointerdown',e=>begin('resize',e));
        window.addEventListener('pointermove',move);
        window.addEventListener('pointerup',end,{once:false});

        window.updateOpenXVideoOverlay=function(){
          const current=shapes.find(s=>s.tool==='video');
          if(!current || !current.videoObj){wrap.style.display='none';return;}
          wrap.style.display='block';
          wrap.style.left=Math.round(current.x)+'px';
          wrap.style.top=Math.round(current.y)+'px';
          panel.style.width=Math.round(Math.max(160,current.w))+'px';
          panel.style.height=Math.round(Math.max(110,current.h+42))+'px';
          v.style.width='100%';
          v.style.height=Math.round(Math.max(70,current.h))+'px';
        };
        window.updateOpenXVideoOverlay();
      }

      function renderPageToDataUrl(pageIndex, mime = 'image/png', quality = 0.92) {
        const temp = document.createElement('canvas');
        temp.width = Math.max(1, Math.round(window.innerWidth * 1.25));
        temp.height = Math.max(1, Math.round(window.innerHeight * 1.25));
        const scale = temp.width / Math.max(1, window.innerWidth);
        renderShapesToCanvas(temp.getContext('2d'), pagesData[pageIndex].shapes, scale, temp.width, temp.height);
        return temp.toDataURL(mime, quality);
      }

      function exportImages() {
        openPagePicker(indices => {
          indices.forEach((idx, n) => {
            const a = document.createElement('a');
            a.download = `openx-page-${idx + 1}.png`;
            a.href = renderPageToDataUrl(idx, 'image/png');
            setTimeout(() => a.click(), n * 150);
          });
        });
      }

      function exportPpt() {
        if (!window.PptxGenJS) { alert('PowerPoint export library is unavailable.'); return; }
        openPagePicker(async indices => {
          showBusy(true, 'Creating PowerPoint...');
          try {
            const pptx = new window.PptxGenJS();
            pptx.layout = 'LAYOUT_WIDE';
            pptx.author = 'OpenX Smartboard';
            for (const idx of indices) {
              const slide = pptx.addSlide();
              slide.background = { color: 'FFFFFF' };
              slide.addImage({ data: renderPageToDataUrl(idx, 'image/png'), x: 0, y: 0, w: 13.333, h: 7.5 });
            }
            await pptx.writeFile({ fileName: `openx-smartboard-${Date.now()}.pptx` });
          } catch (err) {
            console.error('PPT export failed:', err);
            alert('PowerPoint export failed. Please try again.');
          } finally { showBusy(false); }
        });
      }

      // Public bridge for the clean Export flyout.
      // exportImages/exportPpt are scoped to this IIFE, so typeof exportImages
      // from another IIFE cannot see them.
      window.OpenXExport = window.OpenXExport || {};
      window.OpenXExport.image = exportImages;
      window.OpenXExport.ppt = exportPpt;

      function exportPdfViaExisting() {
        byId('btnExportPDF')?.click();
      }

      // One capture handler overrides old placeholder menu handlers without changing UI.
      document.addEventListener('click', async e => {
        const importBtn = e.target.closest('[data-openx-import]');
        if (importBtn) {
          e.preventDefault(); e.stopImmediatePropagation();
          closeMainMenu();
          const type = importBtn.dataset.openxImport;
          if (type === 'image') byId('imageInput')?.click();
          if (type === 'pdf') byId('pdfImportInput')?.click();
          if (type === 'ppt') byId('pptImportInput')?.click();
          if (type === 'video') byId('videoImportInput')?.click();
          return;
        }

        const exportBtn = e.target.closest('[data-openx-export]');
        if (exportBtn) {
          e.preventDefault(); e.stopImmediatePropagation();
          closeMainMenu();
          const type = exportBtn.dataset.openxExport;
          if (type === 'image') exportImages();
          else if (type === 'ppt') exportPpt();
          else exportPdfViaExisting();
          return;
        }
      }, true);

      byId('pdfImportInput')?.addEventListener('change', async e => {
        const file = e.target.files?.[0]; e.target.value = '';
        if (!file) return;
        try { await importPdf(file); }
        catch (err) { console.error(err); alert(`PDF import failed: ${err.message}`); }
      });

      byId('pptImportInput')?.addEventListener('change', async e => {
        const file = e.target.files?.[0]; e.target.value = '';
        if (!file) return;
        if (/\.ppt$/i.test(file.name)) { alert('Legacy .ppt files are not supported by browsers. Please save the file as .pptx and import it again.'); return; }
        try { await importPptx(file); }
        catch (err) { console.error(err); alert(`PPTX import failed: ${err.message}`); }
      });

      byId('videoImportInput')?.addEventListener('change', async e => {
        const file = e.target.files?.[0]; e.target.value = '';
        if (!file) return;
        try { await importVideo(file); }
        catch (err) { console.error(err); alert(`Video import failed: ${err.message}`); }
      });

      // Reliable theme persistence for every existing Theme / Background button.
      document.querySelectorAll('[data-layout]').forEach(btn => {
        btn.addEventListener('click', e => {
          const layout = btn.dataset.layout;
          if (!['plain','grid','lines'].includes(layout)) return;
          e.stopPropagation();
          currentBgPattern = layout;
          localStorage.setItem('smartboard_bgPattern', layout);
          redrawBoard();
        }, true);
      });
      document.querySelectorAll('[data-bg]').forEach(btn => {
        btn.addEventListener('click', e => {
          const bg = btn.dataset.bg;
          if (!bg) return;
          e.stopPropagation();
          currentBgColor = bg;
          localStorage.setItem('smartboard_bgColor', bg);
          updateTheme(bg); redrawBoard();
        }, true);
      });
    })();




    // =========================================================
