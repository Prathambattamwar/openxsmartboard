    // GEOMETRY TOOLS MENU
    // =========================================================
    const btnGeometryTools = document.getElementById('btnGeometryTools');
    const geometryToolsDropdownMenu = document.getElementById('geometryToolsDropdownMenu');

    btnGeometryTools?.addEventListener('click', (event) => {
      event.stopPropagation();
      geometryToolsDropdownMenu?.classList.toggle('hidden');

      // Keep the More menu independent from the new Geometry Tools menu.
      document.getElementById('moreDropdownMenu')?.classList.add('hidden');
      document.getElementById('exportDropdownMenu')?.classList.add('hidden');
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.geometry-tools-container')) {
        geometryToolsDropdownMenu?.classList.add('hidden');
      }
    });

    // =========================================================
    // GEOMETRY TOOLS DROPDOWN ACTIVATORS
    // =========================================================
    document.getElementById('btnGeoCompass')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
      
      isCompassVisible = true;
      compass.x = window.innerWidth / 2;
      compass.y = window.innerHeight / 2;
      if (compCanvas) {
        compCanvas.style.display = 'block';
        compCanvas.style.pointerEvents = 'none';
        resizeCompass();
        renderCompass();
      }
    });

    document.getElementById('btnGeoProtractor')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
      
      if (protContainer) {
        protContainer.style.display = 'block';
        protPosX = window.innerWidth / 2;
        protPosY = window.innerHeight / 2;
        protRot = 0;
        protWidth = Math.min(550, window.innerWidth * 0.8);
        updateProt();
        updateArms();
      }
    });

    document.getElementById('btnGeoRuler')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
      
      rulerVisible = true;
      if (rW2) {
        rSt.cm = 15;
        rSt.angle = 0;
        rSt.x = Math.round((window.innerWidth - rWpx()) / 2);
        rSt.y = Math.round((window.innerHeight - RH) / 2);
        rW2.style.display = 'block';
        if (typeof window.__redrawRuler === 'function') window.__redrawRuler();
        rTransform();
      }
    });

    /* ===== OPENX SCREENSHOT-STYLE STYLUS PANEL ===== */
    (() => {
      const modal = document.getElementById('openxStylusModal');
      const opener = document.getElementById('btnStylusGroup');
      const closeBtn = document.getElementById('openxStylusClose');
      const title = document.getElementById('openxStylusTitle');
      const size = document.getElementById('openxStylusSize');
      const preview = document.getElementById('openxStylusColorPreview');
      const tray = document.getElementById('openxStylusTray');
      const colorsBox = document.getElementById('openxStylusColors');
      if (!modal || !opener || !size || !preview || !tray || !colorsBox) return;

    // --- 1 & 2: INJECT CSS TO REDUCE HEIGHT & MOVE TO BOTTOM ---
      if (!document.getElementById('stylus-panel-override')) {
        const style = document.createElement('style');
        style.id = 'stylus-panel-override';
        style.innerHTML = `
        .openx-stylus-panel {
            width: min(896px, 96vw) !important;
          }
          #openxStylusModal {
            top: auto !important;
            bottom: 85px !important; 
            left: 50% !important; 
            transform: translateX(-50%) scale(0.70) !important; 
            transform-origin: bottom center !important;
          }
          #openxStylusColors {
            display: block !important;
            box-sizing: border-box !important;
            width: 145px !important;
            min-width: 0 !important;
            max-width: 145px !important;
            height: 176px !important;
            min-height: 176px !important;
            max-height: 176px !important;
            padding: 6px !important;
            overflow: hidden !important;
          }
          .custom-spectrum-picker {
            display: block !important;
            box-sizing: border-box !important;
            width: 100% !important;
            max-width: 100% !important;
            height: 164px !important;
            min-height: 164px !important;
            max-height: 164px !important;
            margin: 0 !important;
            border-radius: 8px;
            cursor: crosshair;
            box-shadow: inset 0 2px 5px rgba(0,0,0,0.5);
            border: 2px solid #475569;
            touch-action: none;
          }
        `;
        document.head.appendChild(style);
      }
    // Puraane 12 colours hatao
      colorsBox.innerHTML = ''; 
      
      // --- 3: CREATE CIRCULAR/GRADIENT COLOR MIX PALETTE ---
      const spectrumCanvas = document.createElement('canvas');
      spectrumCanvas.className = 'custom-spectrum-picker';
      spectrumCanvas.width = 140;
      spectrumCanvas.height = 176; // Reduced from 220 for the shorter stylus palette
      const sCtx = spectrumCanvas.getContext('2d');
      
      // Horizontal Hue Gradient (Rainbow Spectrum)
      const gradH = sCtx.createLinearGradient(0, 0, spectrumCanvas.width, 0);
      gradH.addColorStop(0, '#ff0000');
      gradH.addColorStop(0.17, '#ffff00');
      gradH.addColorStop(0.33, '#00ff00');
      gradH.addColorStop(0.5, '#00ffff');
      gradH.addColorStop(0.67, '#0000ff');
      gradH.addColorStop(0.83, '#ff00ff');
      gradH.addColorStop(1, '#ff0000');
      sCtx.fillStyle = gradH;
      sCtx.fillRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);

      // Vertical White to Black Gradient (Lightness/Brightness mix)
      const gradV = sCtx.createLinearGradient(0, 0, 0, spectrumCanvas.height);
      gradV.addColorStop(0, 'rgba(255,255,255,1)');
      gradV.addColorStop(0.5, 'rgba(255,255,255,0)');
      gradV.addColorStop(0.5, 'rgba(0,0,0,0)');
      gradV.addColorStop(1, 'rgba(0,0,0,1)');
      sCtx.fillStyle = gradV;
      sCtx.fillRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);

      colorsBox.appendChild(spectrumCanvas);

      // Logic to Pick Color from the Spectrum Canvas
      let isPicking = false;
      const pickColor = (e) => {
        const rect = spectrumCanvas.getBoundingClientRect();
        // Convert the displayed palette coordinates back to the canvas bitmap.
        const scaleY = spectrumCanvas.height / Math.max(1, rect.height);
        const scaleX = spectrumCanvas.width / Math.max(1, rect.width);
        
        let x = (e.clientX - rect.left) * scaleX;
        let y = (e.clientY - rect.top) * scaleY;
        
        x = Math.max(0, Math.min(x, spectrumCanvas.width - 1));
        y = Math.max(0, Math.min(y, spectrumCanvas.height - 1));

        const pixel = sCtx.getImageData(x, y, 1, 1).data;
        const hex = '#' + [pixel[0], pixel[1], pixel[2]].map(v => v.toString(16).padStart(2, '0')).join('');
        
        currentColor = hex; 
        toolColors[currentTool] = hex; 
        if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = hex; 
        if (typeof window.updateSizePreview === 'function') window.updateSizePreview(); 
        refresh();
      };

      spectrumCanvas.addEventListener('pointerdown', (e) => {
        isPicking = true;
        pickColor(e);
        try { spectrumCanvas.setPointerCapture(e.pointerId); } catch(err){}
      });
      spectrumCanvas.addEventListener('pointermove', (e) => {
        if (isPicking) pickColor(e);
      });
      spectrumCanvas.addEventListener('pointerup', (e) => {
        isPicking = false;
        try { spectrumCanvas.releasePointerCapture(e.pointerId); } catch(err){}
      });

      // Native picker fallback (hidden but functional for preview click)
      const picker = document.createElement('input');
      picker.type = 'color'; 
      picker.value = toolColors[currentTool] || '#000000'; 
      picker.style.cssText='position:absolute;opacity:0;width:1px;height:1px;pointer-events:none';
      colorsBox.appendChild(picker);

      const refresh = () => {
        const c = toolColors[currentTool] || '#000000';
        preview.style.background = currentTool === 'marker'
          ? 'linear-gradient(90deg,#ff3030 0%,#ff9f00 16%,#ffe600 32%,#35d05f 48%,#00cfff 64%,#3478ff 80%,#b45cff 100%)'
          : c;
        picker.value = c;
        size.max = toolMaxSizes[currentTool] || 100; size.value = toolSizes[currentTool] || 3;
        title.textContent = tray.querySelector('.openx-stylus-tool.active')?.dataset.openxName || currentTool;
      };
      
      const open = () => { 
        if (typeof window.closePopovers === 'function') window.closePopovers(); 
        document.getElementById('stylus-popover')?.classList.add('hidden');
        modal.classList.remove('hidden'); 
        modal.setAttribute('aria-hidden','false'); 
        refresh(); 
    };
      const close = () => { modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); };

      // Capture phase prevents the old horizontal stylus popover from opening.
      opener.addEventListener('pointerdown', e => { e.preventDefault(); e.stopImmediatePropagation(); open(); }, true);
      opener.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
      closeBtn?.addEventListener('click', close);
      modal.addEventListener('pointerdown', e => { if (e.target === modal) close(); });
      
      tray.addEventListener('click', e => {
        const b = e.target.closest('.openx-stylus-tool'); if (!b) return;
        currentTool = b.dataset.openxTool; currentColor = toolColors[currentTool] || '#000000'; currentSize = toolSizes[currentTool] || 4;
        tray.querySelectorAll('.openx-stylus-tool').forEach(x => x.classList.toggle('active', x === b));
        document.querySelectorAll('.horizontal-popover .tool').forEach(x => x.classList.toggle('active', x.dataset.tool === currentTool));
        refresh();
      });

      // Jaise hi canvas par first touch hoga, panel band ho jayega
      document.getElementById('board').addEventListener('pointerdown', () => {
        if (!modal.classList.contains('hidden')) {
          close();
        }
      });
      
      size.addEventListener('input', () => { setToolSize(currentTool, Number(size.value)); currentSize = Number(size.value); updateSizePreview(); });
      
      preview.addEventListener('click', () => picker.click());
      picker.addEventListener('input', () => { currentColor = picker.value; toolColors[currentTool] = currentColor; if (mainColorPicker) mainColorPicker.value = currentColor; updateSizePreview(); refresh(); });
    })();


