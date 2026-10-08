    const sizePopover = document.getElementById('size-popover');
    const colorPopover = document.getElementById('color-popover');
    const sizePicker = document.getElementById('sizePicker');
    const sizeValueDisplay = document.getElementById('sizeValue');
    const sizePreviewCircle = document.getElementById('sizePreviewCircle');

    let tapCounts = {};
    let tapTimers = {};

    function closePopovers() {
      if(sizePopover) sizePopover.classList.add('hidden');
      if(colorPopover) colorPopover.classList.add('hidden');
      document.getElementById('stylus-popover')?.classList.add('hidden');
      document.getElementById('shapes-popover')?.classList.add('hidden');
      document.getElementById('eraser-popover')?.classList.add('hidden');
    }

    function positionPopover(popover, targetBtn) {
      popover.style.visibility = 'hidden'; 
      popover.classList.remove('hidden');
      
      requestAnimationFrame(() => {
        const rect = targetBtn.getBoundingClientRect();
        popover.style.left = `${rect.left + (rect.width / 2)}px`;
        popover.style.top = `${rect.top - popover.offsetHeight - 15}px`; 
        popover.style.transform = 'translateX(-50%)';
        popover.style.visibility = 'visible';
      });
    }

    function updateSizePreview() {
      if (sizePreviewCircle) {
        sizePreviewCircle.style.width = `${toolSizes[currentTool]}px`;
        sizePreviewCircle.style.height = `${toolSizes[currentTool]}px`;
        sizePreviewCircle.style.backgroundColor = toolColors[currentTool];
      }
    }

    const sizePreviewContainer = document.querySelector('.size-preview');
    if (sizePreviewContainer) {
      sizePreviewContainer.addEventListener('click', () => {
        if (currentTool === 'eraser' || currentTool === 'select') return;
        if (sizePopover) sizePopover.classList.add('hidden');
        if (colorPopover) {
          const activeBtn = document.querySelector('.tool.active');
          if (activeBtn) positionPopover(colorPopover, activeBtn);
        }
      });
    }

    sizePicker?.addEventListener('input', (e) => {
      let val = parseInt(e.target.value);
      let threshold = 1;
      let steps = [1];

      if (['pen', 'line', 'rect', 'circle', 'text'].includes(currentTool)) {
          for(let i=3; i<=30; i+=3) steps.push(i);
          threshold = 1;
      } else if (['marker', 'highlighter'].includes(currentTool)) {
          for(let i=6; i<=60; i+=6) steps.push(i);
          threshold = 2;
      } else {
          for(let i=5; i<=100; i+=5) steps.push(i);
          threshold = 2;
      }

      for (let step of steps) {
          if (Math.abs(val - step) <= threshold) {
              val = step;
              e.target.value = val; 
              break;
          }
      }

      setToolSize(currentTool, val);
      if (sizeValueDisplay) sizeValueDisplay.textContent = `${val}px`;
      updateSizePreview();
    });

    const mainColorPicker = document.getElementById('colorPicker');
    if (mainColorPicker) {
      mainColorPicker.addEventListener('input', (e) => {
        currentColor = e.target.value;
        if (currentTool && currentTool !== 'eraser' && currentTool !== 'select') {
          toolColors[currentTool] = currentColor;
          updateToolIcons();
        }
        updateSizePreview();
      });
    }

    function handleToolAction(selectedTool) {
      if (selectedTool === 'sticky') {
        createStickyNote();
        return;
      }
      if (selectedTool === 'image') {
        document.getElementById('imageInput')?.click();
        return;
      }
      if (selectedTool === 'text') {
        currentTool = 'text';
        const textVal = prompt("Enter Text:");
        if (textVal) {
          shapes.push({
            tool: 'text',
            text: textVal,
            x: window.innerWidth / 2 - 50,
            y: window.innerHeight / 2,
            color: toolColors.text,
            size: toolSizes.text,
            w: textVal.length * toolSizes.text * 3,
            h: toolSizes.text * 5
          });
          saveState();
          redrawBoard();
        }
        document.getElementById('moreDropdownMenu')?.classList.add('hidden');
        return;
      }
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.tool-trigger');
      if (trigger) {
        handleToolAction(trigger.dataset.tool);
      }
    });

    // ===== SELECT: direct original behavior (no submenu) =====
    const btnSelect = document.getElementById('btnSelect');
    btnSelect?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      closePopovers();
      currentTool = 'select';
      selectedShapes = [];
      lassoBox = null;
      // FIX: Saare main toolbar buttons se active state hatao
      document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
      btnSelect.classList.add('active');
      redrawBoard();
    }, true);

    // ===== ERASER TOOL SUITE =====
    const btnEraserMenu = document.getElementById('btnEraserMenu');
    const eraserPopover = document.getElementById('eraser-popover');
    const btnNormalEraser = document.getElementById('btnNormalEraser');
    const btnSelectedEraser = document.getElementById('btnSelectedEraser');
    const btnClearAll = document.getElementById('btnClearAll');

    function activateEraserMode(mode) {
      closePopovers();
      currentTool = mode;
      selectedShapes = [];
      lassoBox = null;
      selectedEraserLasso = null;
      // FIX: Saare main toolbar buttons se active state hatao
      document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
      btnEraserMenu?.classList.add('active');
      [btnNormalEraser, btnSelectedEraser].forEach(btn => btn?.classList.remove('active'));
      (mode === 'eraser' ? btnNormalEraser : btnSelectedEraser)?.classList.add('active');
      redrawBoard();
    }

    btnEraserMenu?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      closePopovers();
      eraserPopover?.classList.toggle('hidden');
    }, true);

    btnNormalEraser?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      activateEraserMode('eraser');
    }, true);

    btnSelectedEraser?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      activateEraserMode('selected-eraser');
    }, true);

    btnClearAll?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      closePopovers();
      shapes = [];
      selectedShapes = [];
      selectedEraserLasso = null;
      lassoBox = null;
      isDragging = false;
      isResizing = false;
      resizeShape = null;
      selectionResizeState = null;
      selectionMenu.style.display = 'none';
      saveState();
      syncCurrentPage();
      redrawBoard();
    }, true);

    document.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.openx-eraser-container')) eraserPopover?.classList.add('hidden');
    });

    document.querySelectorAll('.tool:not(#btnOpenSimulations):not(#btnOpenProfile):not(#btnAppExit):not(#btnSelect):not(#btnEraserMenu):not(#btnNormalEraser):not(#btnSelectedEraser):not(#btnClearAll)').forEach(button => {
      button.oncontextmenu = (e) => e.preventDefault();

      button.addEventListener('pointerdown', (e) => {
        const targetBtn = e.currentTarget; 
        const selectedTool = targetBtn.dataset.tool;
        if (!selectedTool) return;

        if (['sticky', 'image', 'text'].includes(selectedTool)) {
          handleToolAction(selectedTool);
          return;
        }

        const isStylusGroup = targetBtn.id === 'btnStylusGroup';
        const isShapesGroup = targetBtn.id === 'btnShapesGroup';
        const isSubTool = targetBtn.closest('.horizontal-popover');
        
        let toolName = selectedTool;

        if (isStylusGroup || isShapesGroup) {
            e.stopPropagation();
            const popoverId = isStylusGroup ? 'stylus-popover' : 'shapes-popover';
            const otherPopoverId = isStylusGroup ? 'shapes-popover' : 'stylus-popover';
            
            tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
            clearTimeout(tapTimers[toolName]);

            if (tapCounts[toolName] === 1) {
                closePopovers();
                document.getElementById(otherPopoverId)?.classList.add('hidden');
                document.getElementById(popoverId)?.classList.remove('hidden');
                document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
                targetBtn.classList.add('active');
            } else if (tapCounts[toolName] === 2) {
                closePopovers();
                if (sizePicker && sizePopover) {
                    sizePicker.max = toolMaxSizes[currentTool] || 50;
                    sizePicker.value = toolSizes[currentTool];
                    if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[currentTool]}px`;
                    updateSizePreview();
                    positionPopover(sizePopover, targetBtn);
                }
            } else if (tapCounts[toolName] >= 3) {
                closePopovers();
                if (colorPopover) positionPopover(colorPopover, targetBtn);
                tapCounts[toolName] = 0;
            }

            tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
            return;
        }

        if (isSubTool) {
            e.stopPropagation();
            tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
            clearTimeout(tapTimers[toolName]);
            
            let groupBtn = null;
            if (['pen', 'formula', 'highlighter', 'marker', 'glitter', 'textpen', 'chinese'].includes(toolName)) groupBtn = document.getElementById('btnStylusGroup');
            if (['line', 'circle', 'rect', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'cylinder', 'cube', 'cuboid'].includes(toolName)) groupBtn = document.getElementById('btnShapesGroup');

            if (tapCounts[toolName] === 1) {
                closePopovers();
                document.querySelectorAll('.horizontal-popover .tool').forEach(btn => btn.classList.remove('active'));
                targetBtn.classList.add('active');
                
                if (groupBtn) {
                    // FIX: Yahan se innerHTML wali line hata di gayi hai taaki icon gayab na ho
                    groupBtn.dataset.tool = toolName;
                    document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
                    groupBtn.classList.add('active');
                }

                currentTool = toolName;
                currentColor = toolColors[currentTool] || '#000000';
                currentSize = toolSizes[currentTool] || 4;
                if (mainColorPicker) mainColorPicker.value = currentColor;
                updateSizePreview();
            } else if (tapCounts[toolName] === 2) {
                closePopovers();
                if (sizePicker && sizePopover) {
                    sizePicker.max = toolMaxSizes[currentTool] || 50;
                    sizePicker.value = toolSizes[currentTool];
                    if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[currentTool]}px`;
                    updateSizePreview();
                    positionPopover(sizePopover, groupBtn || targetBtn);
                }
            } else if (tapCounts[toolName] >= 3) {
                closePopovers();
                if (colorPopover) positionPopover(colorPopover, groupBtn || targetBtn);
                tapCounts[toolName] = 0;
            }

            tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
            return;
        }

        tapCounts[toolName] = (tapCounts[toolName] || 0) + 1;
        clearTimeout(tapTimers[toolName]);

        if (tapCounts[toolName] === 1) {
            closePopovers();
            document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)').forEach(btn => btn.classList.remove('active'));
            targetBtn.classList.add('active');
            currentTool = toolName;
            currentColor = toolColors[currentTool] || '#000000';
            currentSize = toolSizes[currentTool] || 4;
            if (mainColorPicker) mainColorPicker.value = currentColor;
            updateSizePreview();
        } else if (tapCounts[toolName] === 2) {
            closePopovers();
            if (sizePicker && sizePopover) {
                sizePicker.max = toolMaxSizes[currentTool] || 50;
                sizePicker.value = toolSizes[currentTool];
                if (sizeValueDisplay) sizeValueDisplay.textContent = `${toolSizes[currentTool]}px`;
                updateSizePreview();
                positionPopover(sizePopover, targetBtn);
            }
        } else if (tapCounts[toolName] >= 3) {
            closePopovers();
            if (toolName !== 'eraser' && toolName !== 'select' && colorPopover) {
                positionPopover(colorPopover, targetBtn);
            }
            tapCounts[toolName] = 0;
        }
        tapTimers[toolName] = setTimeout(() => { tapCounts[toolName] = 0; }, 400);
      });
    });

    document.getElementById('selBtnDelete').addEventListener('click', () => {
      deleteSelectedShapes();
    });

