* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  user-select: none;
  -webkit-user-select: none;
}

body, html {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background-color: #121212;
}

/* --- IFP TOUCH-LOCK CANVAS ARCHITECTURE --- */
#board, #bgBoard, #draftBoard {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: block;
  touch-action: none;
  overscroll-behavior: none;
  -webkit-touch-callout: none;
  -webkit-user-drag: none;
}

/* --- SVG ICON STYLING --- */
.tool svg {
  width: 20px;
  height: 20px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}

/* --- UNIFIED FLOATING TOOLBAR (METALLIC) --- */
.toolbar-container {
  z-index: 10000;
  border-radius: 16px;
  backdrop-filter: blur(12px);
  box-shadow: 0 15px 35px rgba(0,0,0,0.35), inset 0 2px 3px rgba(255,255,255,0.7), inset 0 -2px 5px rgba(0,0,0,0.2) !important;
  
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  width: max-content !important;
  
  /* FIXED UNIFORM MEDIUM HEIGHT FOR ALL BOTTOM BARS */
  height: 56px !important;
  padding: 0 14px !important;
  gap: 8px !important;
}

.toolbar-bottom {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
}

.toolbar-right {
  position: fixed;
  bottom: 20px;
  right: 20px;
}

.toolbar-profile-left {
  position: fixed !important;
  left: 20px !important;
  bottom: 20px !important;
  transform: none !important;
  z-index: 10000;
}

.tool-group {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  gap: 4px !important;
}

.divider {
  width: 1px !important;
  height: 24px !important;
  background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(0,0,0,0.3), rgba(255,255,255,0)) !important;
  margin: 0 4px !important;
  flex-shrink: 0 !important;
}

/* --- TOOL BUTTONS --- */
.tool {
  background: transparent;
  border: none;
  border-radius: 10px;
  padding: 0 12px;
  height: 38px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.15s ease;
  outline: none !important;
  -webkit-tap-highlight-color: transparent;
}

.tool:focus, .tool:active {
  outline: none !important;
}

.tool:hover, .tool.active {
  background: var(--tb-hover) !important;
  box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.25), inset 0 -1px 1px rgba(255, 255, 255, 0.4) !important;
}

.tool.disabled {
  opacity: 0.4;
  pointer-events: none;
}

/* --- MULTI-TAP POPOVERS (METALLIC) --- */
.popover {
  position: fixed;
  z-index: 10001;
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(255,255,255,0.7);
  border: 1px solid var(--tb-border, #94a3b8);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  pointer-events: auto;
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
  box-shadow: 2px 2px 3px rgba(0,0,0,0.1);
}

.size-preview {
  position: relative;
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  cursor: pointer;
}

.size-preview-circle {
  border-radius: 50%;
  transition: width 0.05s, height 0.05s, background-color 0.1s;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.5);
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

/* --- COLOR PALETTE GRID --- */
.color-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.color-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(0,0,0,0.2);
  cursor: pointer;
  transition: transform 0.1s;
  box-shadow: 0 2px 4px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.3);
  -webkit-tap-highlight-color: transparent;
}

.color-btn:hover {
  transform: scale(1.1);
}

/* --- DROPDOWN MENUS --- */
.export-menu-container, .more-menu-container {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.35), inset 0 1px 2px rgba(255,255,255,0.7);
  border: 1px solid var(--tb-border, #94a3b8);
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 10002;
}

.menu-section-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.menu-option-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.menu-btn {
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
  transition: background 0.15s ease;
  border: 1px solid var(--tb-border, transparent);
  -webkit-tap-highlight-color: transparent;
}

/* --- STICKY NOTES --- */
.sticky-note {
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 12px;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.3), inset 0 1px 3px rgba(255,255,255,0.6);
  display: flex;
  flex-direction: column;
  padding: 10px 12px;
  cursor: move;
  touch-action: none;
  border: 1px solid rgba(0, 0, 0, 0.15);
}

.sticky-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.sticky-title {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: rgba(0, 0, 0, 0.5);
}

.sticky-delete {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.5);
  line-height: 1;
  padding: 2px;
}

.sticky-delete:hover {
  color: rgba(0, 0, 0, 0.9);
}

.sticky-textarea {
  flex: 1;
  background: transparent;
  border: none;
  resize: none;
  outline: none;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.4;
  color: #1e293b;
}

/* --- CUSTOM SLIDER STYLING (METALLIC) --- */
input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  background: transparent;
}
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  height: 24px;
  width: 24px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #ffffff, #94a3b8 70%);
  border: 1px solid #64748b;
  cursor: pointer;
  margin-top: -10px;
  box-shadow: 0 3px 6px rgba(0,0,0,0.3);
}
input[type="range"]::-webkit-slider-runnable-track {
  width: 100%;
  height: 6px;
  cursor: pointer;
  background: inset 0 1px 3px rgba(0,0,0,0.4);
  background-color: #cbd5e1;
  border: 1px solid #94a3b8;
  border-radius: 3px;
}

/* --- UTILITIES --- */
.hidden {
  display: none !important;
}

/* --- CONNECTED PROFILE & EXIT TOOLBAR BUTTONS --- */
.connected-tools {
  display: flex;
  background: rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.2);
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.15);
}

.connected-tools .tool {
  border-radius: 0 !important;
  margin: 0 !important;
}

.connected-tools .tool:first-child {
  border-right: 1px solid rgba(0, 0, 0, 0.2);
}

/* Multitouch toggle switch dynamic styling states */
#multitouchToggle:not(:checked) + #multitouchSlider {
  background-color: #cbd5e1 !important;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.3);
}
#multitouchToggle:not(:checked) ~ #multitouchCircle {
  transform: translateX(-20px);
}

/* --- ORBIT & LICENSE KEY ANIMATION STYLES --- */
.orbit__path {
  fill: none;
  stroke: rgba(255, 255, 255, 0.2);
  stroke-width: 1.5;
  stroke-dasharray: 3 6;
  transition: stroke 0.4s ease, stroke-dasharray 0.4s ease;
}
.orbit-container.verified .orbit__path {
  stroke: #20e6a0;
  stroke-dasharray: none;
}
.orbit-container.verified .orbit__hub {
  background: #20e6a0;
  border-color: #20e6a0;
  box-shadow: 0 0 24px #20e6a0;
}
.key-box {
  width: 30px;
  height: 44px;
  background-color: #0e111a;
  border: 1.5px solid #232a3d;
  border-radius: 8px;
  color: #ffffff;
  font-size: 1.1rem;
  font-weight: 600;
  text-align: center;
  text-transform: uppercase;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background-color 0.15s, color 0.2s;
}
.key-box:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(88, 76, 244, 0.35);
  background-color: #141926;
  transform: translateY(-2px);
}
.key-box.error {
  border-color: #ff68a0;
  box-shadow: 0 0 0 3px rgba(255, 104, 160, 0.2);
}

.status-message.success { color: #20e6a0; }
.status-message.error { color: #ff68a0; }

@media (max-width: 600px) {
  #keyInputsContainer { gap: 4px !important; }
  .input-group { gap: 3px !important; }
  .key-box { width: 22px !important; height: 36px !important; font-size: 0.95rem !important; border-radius: 6px !important; }
  .hyphen { font-size: 1rem !important; margin: 0 1px !important; }
}

/* =========================================================
   OPENX LICENSE — BLACK HOLE / VACUUM ACTIVATION
   ========================================================= */
#orbitContainer {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  isolation: isolate;
  overflow: visible;
}

#orbitHub {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 56px;
  height: 56px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle at 45% 40%, #7c3aed 0%, #4c1d95 22%, #17052b 55%, #000000 100%);
  border: 1px solid rgba(167, 139, 250, 0.8);
  box-shadow: 0 0 12px rgba(139, 92, 246, 0.9), 0 0 32px rgba(124, 58, 237, 0.65), 0 0 65px rgba(124, 58, 237, 0.3), inset 0 0 20px #000000;
  z-index: 10;
  transition: background 0.3s ease, box-shadow 0.3s ease;
}

#orbitHub::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 22px;
  height: 22px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: #000000;
  box-shadow: 0 0 12px #000000, 0 0 25px rgba(124, 58, 237, 0.55);
}

#orbitContainer::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 88px;
  height: 88px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 1px solid rgba(139, 92, 246, 0.3);
  box-shadow: 0 0 20px rgba(139, 92, 246, 0.18), inset 0 0 20px rgba(139, 92, 246, 0.08);
  pointer-events: none;
  z-index: 1;
}

#orbitContainer::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 104px;
  height: 104px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 1px solid transparent;
  border-top-color: rgba(168, 85, 247, 0.9);
  border-right-color: rgba(124, 58, 237, 0.35);
  pointer-events: none;
  z-index: 2;
  animation: openxBlackHoleRotate 3s linear infinite;
}

@keyframes openxBlackHoleRotate {
  from { transform: translate(-50%, -50%) rotate(0deg); }
  to { transform: translate(-50%, -50%) rotate(360deg); }
}

#orbitContainer.vacuum-active #orbitHub {
  animation: openxBlackHoleVacuum 0.8s ease-in-out infinite;
  box-shadow: 0 0 18px rgba(139, 92, 246, 1), 0 0 40px rgba(124, 58, 237, 0.8), 0 0 85px rgba(124, 58, 237, 0.4), inset 0 0 25px #000000;
}

#orbitContainer.vacuum-active::before {
  animation: openxGravityPulse 0.9s ease-in-out infinite;
}

#orbitContainer.vacuum-active::after {
  animation: openxBlackHoleRotate 0.7s linear infinite;
}

@keyframes openxBlackHoleVacuum {
  0% { transform: translate(-50%, -50%) scale(1); }
  50% { transform: translate(-50%, -50%) scale(1.16); }
  100% { transform: translate(-50%, -50%) scale(1); }
}

@keyframes openxGravityPulse {
  0% { transform: translate(-50%, -50%) scale(1); opacity: 0.3; }
  50% { transform: translate(-50%, -50%) scale(1.18); opacity: 0.9; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 0.3; }
}

.openx-flying-license-digit {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border-radius: 8px;
  background: linear-gradient(145deg, rgba(54, 30, 100, 0.98), rgba(9, 5, 20, 0.98));
  border: 1px solid rgba(167, 139, 250, 0.95);
  color: #ffffff;
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 17px;
  font-weight: 700;
  text-align: center;
  box-shadow: 0 0 10px rgba(139, 92, 246, 0.95), 0 0 24px rgba(139, 92, 246, 0.65), 0 0 45px rgba(124, 58, 237, 0.25);
  text-shadow: 0 0 8px #ffffff, 0 0 15px rgba(167, 139, 250, 0.9);
  pointer-events: none;
  user-select: none;
  z-index: 9999999;
  will-change: left, top, transform, opacity;
}

#orbitContainer.verified #orbitHub {
  background: radial-gradient(circle, #22c55e 0%, #15803d 30%, #052e16 62%, #000000 100%);
  border-color: rgba(74, 222, 128, 0.95);
  box-shadow: 0 0 18px rgba(34, 197, 94, 1), 0 0 45px rgba(34, 197, 94, 0.7), 0 0 80px rgba(34, 197, 94, 0.35);
}

#orbitContainer.error-state #orbitHub {
  background: radial-gradient(circle, #ef4444 0%, #991b1b 30%, #350606 62%, #000000 100%);
  border-color: rgba(248, 113, 113, 0.95);
  box-shadow: 0 0 18px rgba(239, 68, 68, 1), 0 0 45px rgba(239, 68, 68, 0.7), 0 0 80px rgba(239, 68, 68, 0.35);
  animation: openxBlackHoleError 0.45s ease-in-out;
}

@keyframes openxBlackHoleError {
  0% { transform: translate(-50%, -50%); }
  25% { transform: translate(calc(-50% - 6px), -50%); }
  50% { transform: translate(calc(-50% + 6px), -50%); }
  75% { transform: translate(calc(-50% - 4px), -50%); }
  100% { transform: translate(-50%, -50%); }
}

/* =========================================================
   PREMIUM GEOMETRY INSTRUMENTS UI (NEW)
   ========================================================= */
svg.prot-svg { width: 100%; height: 100%; display: block; pointer-events: none; filter: drop-shadow(0 8px 24px rgba(0,0,0,0.2)); }
.on-prot-btn { position: absolute; border-radius: 50%; display: flex; justify-content: center; align-items: center; box-shadow: 0 3px 8px rgba(0,0,0,0.3); cursor: pointer; z-index: 10; border: 2px solid rgba(255,255,255,0.8); transition: transform 0.1s, box-shadow 0.1s; width: 28px; height: 28px; transform: translate(-50%, -50%); }
.on-prot-btn:hover { transform: translate(-50%, -50%) scale(1.12); box-shadow: 0 5px 14px rgba(0,0,0,0.4); }
.on-prot-btn:active { transform: translate(-50%, -50%) scale(0.9); }

#ruler-canvas { position: absolute; top: 52px; left: 0; display: block; cursor: crosshair; image-rendering: crisp-edges; }
#rot-knob { position: absolute; width: 22px; height: 22px; border-radius: 50%; background: linear-gradient(145deg, #5b8def, #2979ff); border: 2px solid #fff; top: 4px; cursor: crosshair; box-shadow: 0 3px 10px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center; z-index: 210; }
#rot-knob svg { width: 10px; height: 10px; fill: #fff; pointer-events: none; }
#rot-stem { position: absolute; width: 2px; height: 20px; background: #1558c0; border-radius: 2px; top: 32px; z-index: 210; }
#ruler-resize-handle { cursor: ew-resize; }
.ruler-cbtn { position: absolute; width: 22px; height: 22px; border-radius: 50%; background: linear-gradient(145deg, #5b8def, #2979ff); border: 2px solid #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 10px rgba(0,0,0,0.3); z-index: 210; touch-action: none; }
.ruler-cbtn svg { width: 10px; height: 10px; fill: #fff; pointer-events: none; }
#ruler-close-btn { background: linear-gradient(145deg, #ff6b6b, #c0392b) !important; }

.geo-node:hover { transform: scale(1.15); }
.geo-node:active { transform: scale(0.95); }
.geo-node svg { width: 14px; height: 14px; stroke: #fff; stroke-width: 2.5; fill: none; pointer-events: none; }

.geo-node.close { background: linear-gradient(145deg, #ef4444, #991b1b); border-color: #f87171; }
.geo-node.move { background: linear-gradient(145deg, #cbd5e1, #64748b); border-color: #f1f5f9; cursor: move; }
.geo-node.rotate { background: linear-gradient(145deg, #cbd5e1, #64748b); border-color: #f1f5f9; cursor: grab; }
.geo-node.resize { background: linear-gradient(145deg, #cbd5e1, #64748b); border-color: #f1f5f9; cursor: ew-resize; }
.geo-node.draw { background: linear-gradient(145deg, #22c55e, #15803d); border-color: #86efac; cursor: crosshair; }

.geo-badge {
  position: absolute;
  background: linear-gradient(145deg, #334155, #0f172a);
  color: #f8fafc;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.2);
  border: 1px solid #475569;
}


.ruler-ticks {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none;
  background-image: 
    linear-gradient(90deg, #334155 1px, transparent 1px),
    linear-gradient(90deg, #64748b 1px, transparent 1px);
  background-size: 37.8px 100%, 3.78px 100%;
  background-repeat: repeat-x;
  background-position: 0 0, 0 0;
}
.ruler-tick-mask {
  position: absolute; top: 20px; left: 0; width: 100%; height: calc(100% - 20px);
  background: linear-gradient(to bottom, transparent, rgba(226,232,240,1) 30%);
}
.ruler-draw-edge {
  position: absolute; top: -10px; left: 0; width: 100%; height: 20px;
  cursor: crosshair; z-index: 5;
}
.ruler-draw-edge:hover::after {
  content: ''; position: absolute; top: 10px; left: 0; width: 100%; height: 2px;
  background: #22c55e; box-shadow: 0 0 8px #22c55e;
}


.prot-center-mark {
  position: absolute; bottom: -1px; left: 150px; width: 2px; height: 15px; background: #0f172a; transform: translateX(-50%);
}


.compass-leg {
  position: absolute; bottom: 0; left: -8px; width: 16px; height: 180px;
  background: linear-gradient(90deg, #94a3b8, #cbd5e1, #64748b);
  border-radius: 8px; border: 1px solid #475569;
  transform-origin: top center;
  box-shadow: 0 5px 15px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.8);
}
.compass-needle {
  position: absolute; bottom: -15px; left: 6px; width: 4px; height: 20px; 
  background: linear-gradient(to right, #cbd5e1, #ffffff, #94a3b8);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}
.compass-pencil {
  position: absolute; bottom: -15px; left: 4px; width: 8px; height: 20px; 
  background: linear-gradient(to right, #fcd34d, #fef08a, #d97706);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}
.compass-pencil::after {
  content: ''; position: absolute; bottom: 0; left: 2px; width: 4px; height: 5px; background: #334155;
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}
.compass-hinge {
  position: absolute; top: -12px; left: -12px; width: 24px; height: 24px;
  background: radial-gradient(circle at 30% 30%, #f8fafc, #94a3b8);
  border-radius: 50%; border: 2px solid #475569; z-index: 2;
  box-shadow: 0 4px 10px rgba(0,0,0,0.5), inset 0 -2px 4px rgba(0,0,0,0.3);
}

.geometry-tools-container {
  position: relative;
}

.geometry-menu-btn {
  width: 100%;
  min-width: 0;
  display: grid !important;
  grid-template-columns: 20px 1fr auto;
  align-items: center;
  gap: 9px;
  text-align: left !important;
}

.geometry-menu-btn svg {
  width: 18px;
  height: 18px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.geometry-menu-btn small {
  font-size: 10px;
  font-weight: 700;
  opacity: 0.55;
  white-space: nowrap;
}

/* --- HORIZONTAL POPOVERS FOR STYLUS AND SHAPES --- */
.horizontal-popover {
  position: absolute;
  bottom: calc(100% + 15px);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: row;
  gap: 4px;
  background: var(--tb-bg);
  border: 1px solid var(--tb-border);
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 15px 35px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.7);
  z-index: 10005;
}
.horizontal-popover::after {
  content: '';
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 12px;
  height: 12px;
  background: var(--tb-bg);
  border-right: 1px solid var(--tb-border);
  border-bottom: 1px solid var(--tb-border);
  box-shadow: 2px 2px 3px rgba(0,0,0,0.1);
}

.tool .openx-new-icon {
  width: 20px !important;
  height: 20px !important;
  display: block !important;
  flex: 0 0 20px !important;
  max-width: 20px !important;
  max-height: 20px !important;
  overflow: visible;
  pointer-events: none !important;
  color: currentColor !important;
  transform-origin: center;
}

.tool .openx-new-icon *,
.tool .openx-new-icon path,
.tool .openx-new-icon rect,
.tool .openx-new-icon circle,
.tool .openx-new-icon polygon,
.tool .openx-new-icon polyline,
.tool .openx-new-icon line,
.tool .openx-new-icon text {
  stroke: currentColor !important;
}

.tool .openx-new-icon.openx-icon-more,
.tool .openx-new-icon.openx-icon-marker,
.tool .openx-new-icon.openx-icon-profile,
.tool .openx-new-icon.openx-icon-save,
.tool .openx-new-icon.openx-icon-select,
.tool .openx-new-icon.openx-icon-shapes,
.tool .openx-new-icon.openx-icon-simulations,
.tool .openx-new-icon.openx-icon-undo,
.tool .openx-new-icon.openx-icon-redo,
.tool .openx-new-icon.openx-icon-delete,
.tool .openx-new-icon.openx-icon-eraser,
.tool .openx-new-icon.openx-icon-exit,
.tool .openx-new-icon.openx-icon-geometry,
.tool .openx-new-icon.openx-icon-highlighter,
.tool .openx-new-icon.openx-icon-pen {
  fill: currentColor !important;
}

.tool .openx-icon-pen { transform: scale(0.96); }
.tool .openx-icon-highlighter { transform: scale(0.94); }
.tool .openx-icon-simulations { transform: scale(0.95); }

/* =========================================================
   OPENX PULL-DOWN ROUGH PAGE (METALLIC STRIP)
   ========================================================= */
#roughPagePanel {
  position: fixed;
  top: 28px;
  left: 0;
  width: 100vw;
  height: 0;
  overflow: hidden;
  z-index: 9000;
  background: #f5f1e7;
  box-shadow: 0 14px 30px rgba(0,0,0,.22);
  border-bottom: 1px solid rgba(71, 60, 42, .18);
  pointer-events: none;
  touch-action: none;
}

#roughPagePanel.is-open {
  pointer-events: auto;
}

#roughPageCanvas {
  position: absolute;
  inset: -28px 0 0 0;
  width: 100vw;
  height: 100vh;
  display: block;
  background: #f5f1e7;
  touch-action: none;
  overscroll-behavior: none;
}

#roughPageStrip {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 28px;
  z-index: 9002;
  background: linear-gradient(180deg, #e2e8f0 0%, #cbd5e1 42%, #94a3b8 58%, #cbd5e1 100%);
  box-shadow: 0 6px 12px rgba(0,0,0,.3), inset 0 1px 2px rgba(255,255,255,.8), inset 0 -1px 2px rgba(0,0,0,.4);
  border-top: 1px solid #f8fafc;
  border-bottom: 1px solid #475569;
  pointer-events: none;
}

#roughPageRing {
  position: fixed;
  left: 50%;
  top: 28px;
  width: 52px;
  height: 52px;
  transform: translateX(-50%);
  border: 7px solid #e2e8f0;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 34%, #ffffff 0%, #cbd5e1 55%, #94a3b8 100%);
  box-shadow: 0 6px 12px rgba(0,0,0,.4), inset 0 2px 4px rgba(255,255,255,.9), inset 0 -2px 4px rgba(0,0,0,.3);
  cursor: grab;
  touch-action: none;
  pointer-events: auto;
  transition: top .16s cubic-bezier(.2,.8,.2,1), transform .12s ease, box-shadow .12s ease;
}

#roughPageRing::before {
  content: "";
  position: absolute;
  left: 50%;
  top: -23px;
  width: 2px;
  height: 23px;
  transform: translateX(-50%);
  background: linear-gradient(#ffffff, #94a3b8);
  box-shadow: 1px 0 1px rgba(0,0,0,.35);
}

#roughPageRing:active,
#roughPageRing.dragging {
  cursor: grabbing;
  transform: translateX(-50%) scale(.96);
  box-shadow: 0 3px 8px rgba(0,0,0,.4), inset 0 1px 2px rgba(255,255,255,.8);
}

@media (max-width: 700px) {
  #roughPageStrip { height: 24px; }
  #roughPagePanel { top: 24px; }
  #roughPageRing { top: 24px; width: 46px; height: 46px; border-width: 6px; }
}


/* ===== OPENX STYLUS PANEL — 6 TOOL FINAL UI ===== */
.openx-stylus-modal {
    position: fixed; inset: 0; z-index: 12000; display: flex;
    align-items: center; justify-content: center;
    background: transparent;
    padding: 18px;
    pointer-events: none;
}
.openx-stylus-modal.hidden { display: none; }
.openx-stylus-panel {
    pointer-events: auto;
    width: min(640px, 96vw); background: linear-gradient(145deg, #eef2f7 0%, #c7d0dc 100%);
    border: 1px solid #8c98a6; border-radius: 0 0 14px 14px;
    box-shadow: 0 25px 60px rgba(0,0,0,0.5), inset 0 2px 4px rgba(255,255,255,0.8);
    overflow: hidden; font-family: Arial, sans-serif;
}
.openx-stylus-header{height:30px;background:linear-gradient(to bottom,#202a35,#05080c);color:#f4f6f8;display:flex;align-items:center;justify-content:space-between;padding:0 10px 0 14px;font-size:16px;text-shadow:0 1px #000;box-shadow:inset 0 -1px 2px rgba(0,0,0,.6)}
.openx-stylus-header button{border:0;background:transparent;color:#d7dee6;font-size:28px;line-height:1;font-weight:900;cursor:pointer;padding:0 0 3px 10px;text-shadow:0 1px #000}
.openx-stylus-body{display:grid;grid-template-columns:minmax(0,1fr) 145px;gap:14px;padding:12px}
.openx-stylus-left{min-width:0}.openx-stylus-controls{height:82px;display:flex;align-items:center;gap:16px;padding:0 12px}
.openx-stylus-controls input{appearance:none;flex:1;height:8px;border-radius:10px;background:#68727d;box-shadow:inset 0 1px 3px rgba(0,0,0,.72),0 1px rgba(255,255,255,.65);outline:none;border:1px solid #3b434c}
.openx-stylus-controls input::-webkit-slider-thumb{appearance:none;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff,#c8d0d8 52%,#8d98a3 100%);border:1px solid #697582;box-shadow:0 3px 6px rgba(0,0,0,.45);cursor:pointer}
.openx-stylus-controls input::-moz-range-thumb{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff,#c8d0d8 52%,#8d98a3 100%);border:1px solid #697582;box-shadow:0 3px 6px rgba(0,0,0,.45);cursor:pointer}
.openx-stylus-color-preview{width:55px;height:55px;border-radius:50%;border:4px solid #cbd3dc;box-shadow:inset 0 0 0 1px rgba(0,0,0,.5),0 3px 8px rgba(0,0,0,.4);background:#e91aa9;cursor:pointer;flex:0 0 auto}
.openx-stylus-tray{height:134px;border-radius:12px;border:1px solid #7f8b98;background:linear-gradient(145deg,#f7f9fb,#d2dae3);box-shadow:inset 0 2px 8px rgba(0,0,0,.25),0 1px 2px rgba(255,255,255,.7);display:flex;align-items:flex-end;justify-content:space-evenly;padding:8px 10px;overflow:hidden}
.openx-stylus-tool{width:58px;height:118px;border:0;background:transparent;position:relative;cursor:pointer;border-radius:8px;display:flex;align-items:flex-end;justify-content:center;padding:0;transition:background .2s,box-shadow .2s,transform .15s}.openx-stylus-tool:hover{background:rgba(148,163,184,.16)}.openx-stylus-tool:active{transform:translateY(1px)}

/* --- NAYA ACTIVE TOOL STYLE (Pop-up effect) --- */
.openx-stylus-tool.active {
    background: #ffffff;
    box-shadow: 0 8px 15px rgba(0,0,0,0.15), inset 0 0 0 2px #a2add0;
    border-radius: 10px;
    transform: translateY(-8px);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.openx-stylus-tool {
    transition: transform 0.2s ease, background 0.2s ease;
}
.openx-stylus-tool:hover {
    background: rgba(255,255,255,0.5);
}

/* --- COMMON PEN ART BASE --- */
.openx-tool-art {
    display: flex;
    position: relative;
    justify-content: center;
    align-items: flex-end;
    height: 100px; 
    width: 40px;
    filter: drop-shadow(0px 4px 4px rgba(0,0,0,0.35));
    flex: 0 0 auto;
}

/* 1. Pen — Realistic Pencil */
.pencil-art { width: 22px; height: 60px; background: linear-gradient(90deg, #050505, #2a2a2a 40%, #444 50%, #111 80%, #000); }
.pencil-art:before { content: ""; position: absolute; bottom: 60px; width: 22px; height: 26px; background: linear-gradient(90deg, #d4a373, #faedcb 50%, #ccd5ae); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.pencil-art:after { content: ""; position: absolute; bottom: 60px; width: 22px; height: 26px; background: #0f0f0f; clip-path: polygon(50% 0, 62% 28%, 38% 28%); }

/* 2. Brush — Wet Paint Brush with Drip */
.brush-art { width: 22px; height: 45px; background: linear-gradient(90deg, #0a0a0a, #333 50%, #000); border-radius: 0 0 4px 4px; }
.brush-art:before { content: ""; position: absolute; bottom: 45px; width: 22px; height: 18px; background: linear-gradient(90deg, #94a3b8, #f1f5f9 50%, #64748b); border-top: 2px solid #1e293b; border-bottom: 2px solid #1e293b; box-sizing: border-box; }
.brush-art:after { content: ""; position: absolute; bottom: 63px; left: -2px; width: 26px; height: 24px; background: #0f0f0f; border-radius: 10px 10px 4px 4px; }

/* 3. Highlighter — Marker */
.highlighter-art { width: 22px; height: 50px; background: linear-gradient(90deg, #cbd5e1, #ffffff 50%, #94a3b8); border-radius: 2px 2px 0 0; }
.highlighter-art:before { content: ""; position: absolute; bottom: 50px; width: 22px; height: 16px; background: linear-gradient(90deg, #111, #333 50%, #000); clip-path: polygon(15% 0, 85% 0, 100% 100%, 0 100%); }
.highlighter-art:after { content: ""; position: absolute; bottom: 66px; left: 4px; width: 14px; height: 18px; background: linear-gradient(90deg, #333, #666 50%, #222); clip-path: polygon(0 30%, 100% 0, 100% 100%, 0 100%); }

/* 4. Chinese Pen — Calligraphy Brush */
.chinese-pen-art { width: 24px; height: 55px; background: radial-gradient(ellipse at 40% 50%, #555, #000); border-radius: 50% 50% 15% 15% / 80% 80% 10% 10%; }
.chinese-pen-art:before { content: ""; position: absolute; bottom: 53px; width: 18px; height: 32px; background: linear-gradient(90deg, #5c3a21, #9c683c 50%, #4a2d18); border-radius: 50% 50% 50% 50% / 100% 100% 0 0; }

/* 5. Text Pen — Striped Silver Cylinder */
.textpen-art { width: 22px; height: 75px; background: linear-gradient(90deg, #94a3b8, #f8fafc 45%, #ffffff 55%, #64748b); border-radius: 5px 5px 0 0; }
/* 1. Kaali patti (stripes) ko thoda upar shift kar diya */
.textpen-art:before { 
    content: ""; 
    position: absolute; 
    bottom: 45px; /* Pehle yeh 35px tha, ab upar khisak gaya hai */
    width: 22px; 
    height: 8px; 
    border-top: 2.5px solid #1e293b; 
    border-bottom: 2.5px solid #1e293b; 
}

/* 2. TEXT ko niche ki khali jagah mein perfectly fit kiya */
.textpen-art:after { 
    content: "TEXT"; 
    position: absolute; 
    bottom: 2px; 
    left: 50%; 
    transform: translateX(-50%); 
    font-family: "Arial Black", Arial, sans-serif; 
    font-size: 10px; /* Bada aur bold text */
    font-weight: 900; 
    color: #0f172a; 
    writing-mode: vertical-rl; 
    text-orientation: upright; 
    letter-spacing: -2px; 
}

/* 6. Magic Pen — Star Wand */
.magic-art { width: 8px; height: 65px; background: linear-gradient(90deg, #111, #555 50%, #000); border-radius: 4px; }
.magic-art:before { content: "★"; position: absolute; left: -18px; bottom: 50px; color: #f59e0b; font-size: 38px; text-shadow: 0 0 6px #fde047; }
.magic-art:after { content: "★"; position: absolute; left: 8px; bottom: 65px; color: #fbbf24; font-size: 24px; text-shadow: 0 0 5px #fef08a; }


/* --- COLOR PALETTE RESTORE CODE --- */
.openx-stylus-colors {
    border-radius: 12px;
    background: linear-gradient(145deg, #2c3137, #15181d);
    border: 1px solid #252a31;
    box-shadow: inset 0 2px 8px rgba(0,0,0,.55);
    padding: 8px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-auto-rows: 40px;
    gap: 4px;
    align-content: start;
}
.openx-color-swatch {
    border: 0;
    border-radius: 4px;
    cursor: pointer;
    box-shadow: inset 0 1px 2px rgba(255,255,255,.3), 0 2px 4px rgba(0,0,0,.5);
}
.openx-color-swatch.active {
    outline: 3px solid #cbd5e1;
    outline-offset: -4px;
    box-shadow: 0 0 10px rgba(255,255,255,.5);
}
.openx-color-swatch.picker {
    grid-column: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(145deg, #475569, #1e293b);
    font-size: 23px;
    color: #f1f5f9;
    border: 1px solid #0f172a;
    margin-top: 2px;
}

/* Mobile Screen Adjustments */
@media(max-width:620px){
    .openx-stylus-body{grid-template-columns:1fr 118px}
    .openx-stylus-tool{width:45px}
    .openx-stylus-colors{grid-auto-rows:34px}
    .openx-stylus-tray{gap:2px}
    .openx-stylus-controls{padding:0 4px}
    .openx-stylus-color-preview{width:46px;height:46px}
}

/* ===== OpenX More Menu: METALLIC ===== */
#moreDropdownMenu.openx-more-menu {
  position: fixed !important;
  left: 50% !important;
  bottom: 108px !important;
  top: auto !important;
  transform: translateX(-50%) !important;
  width: min(520px, calc(100vw - 20px)) !important;
  overflow: visible !important;
  padding: 20px 24px !important;
  border-radius: 20px !important;
  background: linear-gradient(145deg, #f8fafc, #cbd5e1) !important;
  border: 1px solid #94a3b8 !important;
  box-shadow: 0 25px 70px rgba(0,0,0,.45), inset 0 2px 4px rgba(255,255,255,0.8) !important;
  z-index: 99999 !important;
  color: #1e293b !important;
  gap: 18px !important;
}
#moreDropdownMenu.openx-more-menu.hidden { display: none !important; }
#moreDropdownMenu .openx-more-arrow {
  position: absolute;
  left: 50%;
  bottom: -12px;
  width: 24px;
  height: 24px;
  background: #cbd5e1;
  border-right: 1px solid #94a3b8;
  border-bottom: 1px solid #94a3b8;
  transform: translateX(-50%) rotate(45deg);
  z-index: -1;
  box-shadow: 3px 3px 6px rgba(0,0,0,0.15);
}
.openx-more-section h3 { margin: 0 0 18px; font-size: 24px; color:#0f172a; text-shadow: 0 1px 1px rgba(255,255,255,0.5); }
.openx-more-grid {
  display: grid !important;
  grid-template-columns: repeat(4, minmax(80px, 1fr)) !important;
  gap: 16px 12px !important;
}
.openx-more-tile {
  border: 1px solid transparent !important;
  background: transparent !important;
  color: #334155 !important;
  min-height: 104px !important;
  padding: 8px 4px !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 9px !important;
  border-radius: 14px !important;
  font-size: 15px !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
}
.openx-more-tile:hover { 
  background: linear-gradient(145deg, #e2e8f0, #94a3b8) !important; 
  border: 1px solid #cbd5e1 !important;
  box-shadow: inset 0 1px 3px rgba(255,255,255,0.6), 0 4px 10px rgba(0,0,0,0.15) !important;
}
.openx-more-icon { font-size: 38px !important; line-height: 1 !important; color: #475569 !important; text-shadow: 0 1px 2px rgba(255,255,255,0.6) !important;}
.openx-more-subpanel {
  position: fixed !important;
  left: 50% !important;
  bottom: 108px !important;
  transform: translateX(-50%) !important;
  width: min(620px, calc(100vw - 40px)) !important;
  padding: 24px !important;
  background: linear-gradient(145deg, #f8fafc, #cbd5e1) !important;
  border-radius: 18px !important;
  box-shadow: 0 25px 70px rgba(0,0,0,.45), inset 0 2px 4px rgba(255,255,255,0.8) !important;
  border: 1px solid #94a3b8 !important;
  z-index: 100000 !important;
}
.openx-subpanel-title { font-size: 21px; font-weight: 700; margin-bottom: 16px; color:#0f172a; text-shadow: 0 1px 1px rgba(255,255,255,0.5); }
.openx-more-subgrid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
@media (max-width: 820px) { .openx-more-grid { grid-template-columns: repeat(3, minmax(76px, 1fr)) !important; } }
@media (max-width: 560px) { #moreDropdownMenu.openx-more-menu { bottom: 84px !important; padding:20px !important; } .openx-more-grid { grid-template-columns: repeat(3, minmax(70px, 1fr)) !important; gap:12px !important; } .openx-more-tile { min-height:90px !important; font-size:13px !important; } }

/* Mind map editing text fix */
.openx-utility-content [contenteditable="true"] {
    user-select: text !important;
    -webkit-user-select: text !important;
    pointer-events: auto !important;
    cursor: text !important;
}

/* Final More utilities */
.openx-final-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}.openx-final-head h2{margin:0; color:#f1f5f9; text-shadow:0 1px 2px rgba(0,0,0,0.8);}.openx-final-head button{border:0;background:none;font-size:28px;cursor:pointer; color:#cbd5e1;}
.openx-sport{position:relative;width:min(900px,80vw);aspect-ratio:1.8;background:#159447;border-radius:16px;overflow:hidden;box-shadow:inset 0 5px 15px rgba(0,0,0,0.5);border:2px solid #64748b;}
.openx-sport svg{width:100%;height:100%;display:block}
.openx-sport-label{position:absolute;left:16px;top:14px;color:#fff;font-weight:800;text-shadow:0 2px 5px #000}
.openx-calc-final{width:min(420px,86vw);margin:auto;padding:22px;border-radius:24px;background:linear-gradient(165deg,#475569,#1e293b);box-shadow:0 25px 60px rgba(0,0,0,.55), inset 0 2px 3px rgba(255,255,255,0.2);border:1px solid #0f172a;}
.openx-final-display{width:100%;box-sizing:border-box;background:#0f172a;color:#38bdf8;border:1px solid #000;border-radius:14px;padding:18px;font-size:30px;text-align:right;margin-bottom:16px;box-shadow:inset 0 5px 10px rgba(0,0,0,0.8), 0 1px 1px rgba(255,255,255,0.1); text-shadow:0 0 8px rgba(56,189,248,0.5);}
.openx-final-keypad{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.openx-final-keypad button{min-height:48px;border:1px solid #0f172a;border-radius:12px;background:linear-gradient(145deg,#64748b,#334155);color:#f8fafc;font-weight:700;font-size:16px;cursor:pointer;box-shadow:0 4px 6px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2);transition:all 0.1s;}
.openx-final-keypad button:active{transform:translateY(2px);box-shadow:0 1px 2px rgba(0,0,0,0.4), inset 0 2px 4px rgba(0,0,0,0.5);}
.openx-final-keypad button.op{background:linear-gradient(145deg,#f97316,#ea580c);border-color:#c2410c;}
.openx-timer-final{width:min(380px,86vw);margin:auto;text-align:center;padding:28px;border-radius:26px;background:linear-gradient(145deg,#cbd5e1,#64748b);box-shadow:0 25px 60px rgba(0,0,0,.5), inset 0 2px 4px rgba(255,255,255,0.7);border:1px solid #475569;}
.openx-timer-final label{font-weight:800;color:#1e293b;text-shadow:0 1px 1px rgba(255,255,255,0.6);}
.openx-timer-final input{width:75px;padding:8px;border-radius:8px;border:1px solid #475569;text-align:center;background:#94a3b8;color:#0f172a;font-weight:700;box-shadow:inset 0 2px 4px rgba(0,0,0,0.3), 0 1px 1px rgba(255,255,255,0.5);}
.openx-timer-final #finalTimerDisplay{margin:20px 0;padding:18px;border-radius:16px;background:#0f172a;color:#38bdf8;font:800 56px/1 monospace;box-shadow:inset 0 5px 15px rgba(0,0,0,0.8), 0 1px 1px rgba(255,255,255,0.3);text-shadow:0 0 15px rgba(56,189,248,0.6);}
.openx-timer-final button{padding:12px 26px;border-radius:10px;border:1px solid #0f172a;background:linear-gradient(145deg,#475569,#1e293b);color:#f8fafc;font-weight:800;cursor:pointer;margin:0 5px;box-shadow:0 5px 10px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2);transition:all 0.1s;}
.openx-timer-final button:active{transform:translateY(3px);box-shadow:0 1px 2px rgba(0,0,0,0.4), inset 0 2px 6px rgba(0,0,0,0.6);}

/* ===== OPENX FINAL VISIBILITY + EXACT UI FIX ===== */
#themeLayoutSub,#themeColorSub{color:#1e293b!important}
#themeLayoutSub .menu-btn,#themeColorSub .menu-btn{display:flex!important;align-items:center;justify-content:center;min-height:48px;background:linear-gradient(145deg, #f8fafc, #cbd5e1)!important;color:#1e293b!important;border:1px solid #94a3b8!important;opacity:1!important;visibility:visible!important;font-weight:800!important;box-shadow:0 2px 4px rgba(0,0,0,0.1), inset 0 1px 2px rgba(255,255,255,0.8)!important;}
#themeLayoutSub .menu-btn:hover,#themeColorSub .menu-btn:hover{background:linear-gradient(145deg, #e2e8f0, #94a3b8)!important;box-shadow:inset 0 2px 4px rgba(0,0,0,0.15)!important;}
#themeLayoutSub .custom-color-label{gap:8px}
#themeLayoutSub.hidden,#themeColorSub.hidden{display:none!important}
#themeLayoutSub:not(.hidden),#themeColorSub:not(.hidden){display:block!important}
.openx-more-subpanel{color:#1e293b!important}
.openx-more-subpanel .openx-more-subgrid{color:#1e293b!important}
#roughBoardToggle::after{content:'OFF';font-size:11px;font-weight:900;color:#64748b;margin-top:3px}
#roughBoardToggle.active::after{content:'ON';color:#3b82f6}
#openxExactSportsBg{position:fixed;inset:0;z-index:0;pointer-events:none;background:#fff}
#openxExactSportsBg.hidden{display:none!important}
#openxExactSportsBg iframe{width:100%;height:100%;border:0;display:block}
.openx-board-widget{position:fixed;z-index:90000;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92vw);height:min(760px,88vh);border:0;border-radius:24px;overflow:hidden;background:transparent;box-shadow:0 24px 70px rgba(0,0,0,.38)}
.openx-board-widget iframe{width:100%;height:100%;border:0;display:block;background:transparent}
.openx-board-widget .openx-widget-close{position:absolute;right:12px;top:10px;z-index:2;width:34px;height:34px;border-radius:50%;border:1px solid #64748b;background:linear-gradient(145deg, #e2e8f0, #94a3b8);color:#0f172a;font-size:22px;font-weight:800;cursor:pointer;box-shadow:0 2px 5px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.7);}

/* Direct whiteboard widgets: no fullscreen overlay */
#openxExactOverlay{display:none!important;pointer-events:none!important}
.openx-board-widget.openx-direct-widget{position:fixed!important;z-index:10050!important;width:min(430px,92vw)!important;height:560px!important;left:50%;top:50%;transform:translate(-50%,-50%)!important;border-radius:22px!important;overflow:hidden!important;background:#fff!important;box-shadow:0 25px 70px rgba(0,0,0,.45)!important;border:1px solid rgba(0,0,0,.12)!important}
.openx-board-widget.openx-direct-widget[data-kind="scientific"]{width:min(520px,94vw)!important;height:650px!important}
.openx-board-widget.openx-direct-widget[data-kind="timer"]{width:min(430px,92vw)!important;height:500px!important}
.openx-direct-widget iframe{position:absolute!important;left:0!important;right:0!important;bottom:0!important;top:42px!important;width:100%!important;height:calc(100% - 42px)!important;border:0!important;background:transparent!important}
.openx-widget-handle{height:42px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;padding:0 10px 0 16px!important;background:linear-gradient(145deg,#e2e8f0,#94a3b8)!important;color:#0f172a!important;font:800 13px/1 system-ui,sans-serif!important;letter-spacing:.4px!important;text-transform:uppercase!important;cursor:grab!important;user-select:none!important;position:relative!important;z-index:5!important;border-bottom:1px solid #64748b!important;box-shadow:inset 0 1px 2px rgba(255,255,255,0.8)!important;}
.openx-widget-handle:active{cursor:grabbing!important}
.openx-direct-widget .openx-widget-close{position:static!important;width:30px!important;height:30px!important;border-radius:50%!important;border:1px solid #64748b!important;background:linear-gradient(145deg, #cbd5e1, #94a3b8)!important;color:#0f172a!important;font-size:21px!important;line-height:1!important;cursor:pointer!important;box-shadow:0 2px 4px rgba(0,0,0,0.2), inset 0 1px 2px rgba(255,255,255,0.6)!important;}

/* FINAL FIX: exact whiteboard widgets stay fixed-size and draggable */
.openx-board-widget.openx-direct-widget.openx-is-dragging{
  transform:none!important;
}
.openx-board-widget.openx-direct-widget{
  resize:none!important;
  min-width:0!important;
  min-height:0!important;
  max-width:94vw!important;
  max-height:88vh!important;
}
.openx-board-widget.openx-direct-widget iframe{
  overflow:hidden!important;
}

/* CLEAN DIRECT WIDGETS: only the original supplied UI is visible */
.openx-clean-widget{
  position:fixed!important;z-index:999999!important;
  left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;
  margin:0!important;padding:0!important;border:0!important;background:transparent!important;
  border-radius:0!important;box-shadow:none!important;overflow:visible!important;resize:none!important;
}
.openx-clean-widget[data-kind="calculator"]{width:430px!important;height:650px!important;}
.openx-clean-widget[data-kind="scientific"]{width:520px!important;height:720px!important;}
.openx-clean-widget[data-kind="timer"]{width:460px!important;height:520px!important;}
.openx-clean-widget.dragging{transform:none!important;}
.openx-clean-widget-frame{
  display:block!important;width:100%!important;height:100%!important;
  border:0!important;background:transparent!important;overflow:hidden!important;
  border-radius:0!important;box-shadow:none!important;
}
.openx-clean-drag-strip{
  position:absolute!important;left:0!important;top:0!important;width:100%!important;height:12px!important;
  background:transparent!important;cursor:grab!important;z-index:1000000!important;
}
.openx-clean-drag-strip:active{cursor:grabbing!important;}
@media(max-width:600px){
 .openx-clean-widget[data-kind="calculator"]{width:94vw!important;height:82vh!important;}
 .openx-clean-widget[data-kind="scientific"]{width:96vw!important;height:86vh!important;}
 .openx-clean-widget[data-kind="timer"]{width:92vw!important;height:70vh!important;}
}


/* =========================================================
   INTERACTIVE WHITEBOARD OBJECTS
   ========================================================= */
.openx-board-object{
  position:fixed!important;
  z-index:100500!important;
  margin:0!important;padding:0!important;border:0!important;
  background:transparent!important;
  box-shadow:none!important;
  overflow:visible!important;
  touch-action:none!important;
}
.openx-board-object-inner{
  position:absolute!important;left:0!important;top:0!important;
  transform-origin:top left!important;
  overflow:hidden!important;background:transparent!important;
}
.openx-board-object-frame{
  display:block!important;width:100%!important;height:100%!important;
  border:0!important;background:transparent!important;
  pointer-events:auto!important;
}
.openx-object-controls{
  display:none;
  position:absolute;left:50%;top:-40px;transform:translateX(-50%);
  z-index:100501;gap:7px;align-items:center;
  background:linear-gradient(145deg,#334155,#0f172a);padding:5px;border-radius:11px;
  border:1px solid #475569;
  box-shadow:0 10px 25px rgba(0,0,0,.45), inset 0 1px 2px rgba(255,255,255,0.2);
}
.openx-board-object.selected .openx-object-controls{display:flex;}
.openx-object-controls button{
  width:30px;height:30px;border:1px solid #1e293b;border-radius:8px;
  background:linear-gradient(145deg,#cbd5e1,#94a3b8);color:#0f172a;font-size:20px;font-weight:800;
  cursor:pointer;line-height:1;box-shadow:0 2px 4px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.7);
}
.openx-object-drag{cursor:grab!important;}
.openx-object-drag:active{cursor:grabbing!important;}
.openx-object-resize{
  display:none;position:absolute;right:-9px;bottom:-9px;
  width:22px;height:22px;border-radius:6px;
  background:linear-gradient(145deg,#e2e8f0,#94a3b8);border:3px solid #3b82f6;
  cursor:nwse-resize;z-index:100502;
  box-shadow:0 4px 12px rgba(0,0,0,.4), inset 0 1px 2px rgba(255,255,255,0.8);
}
.openx-board-object.selected .openx-object-resize{display:block;}
.openx-board-object.selected:after{
  content:"";position:absolute;inset:-3px;border:2px dashed #3b82f6;
  border-radius:10px;pointer-events:none;z-index:100500;
}

/* FINAL CONTROL FIX: controls always visible, no selection border/side border */
.openx-object-controls{display:flex!important;}
.openx-object-resize{display:block!important;}
.openx-board-object:after{display:none!important;}
.openx-board-object,.openx-board-object-inner,.openx-board-object-frame{outline:none!important;border:0!important;box-shadow:none!important;}

/* FINAL: remove all black iframe/background area; show only original widget */
.openx-board-object{background:transparent!important;overflow:visible!important;}
.openx-board-object-inner{background:transparent!important;overflow:visible!important;}
.openx-board-object-frame{background:transparent!important;overflow:hidden!important;}
/* Permanent object controls */
.openx-object-controls{display:flex!important;}
.openx-object-resize{display:block!important;}
.openx-board-object:after{display:none!important;}

/* Planets: full whiteboard view, matching Periodic Table behavior */
#openxUtilityModal .openx-planets-board{
  width:min(100vw, 100%);
  height:min(100vh, 100%);
  background:linear-gradient(145deg,#1e293b,#0f172a);
  display:flex;
  flex-direction:column;
  overflow:hidden;
}
#openxUtilityModal .openx-planets-head{
  height:58px;
  min-height:58px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:0 22px;
  font-weight:800;
  font-size:20px;
  letter-spacing:.4px;
  background:linear-gradient(145deg,#334155,#1e293b);
  border-bottom:1px solid #0f172a;
  color:#f8fafc;
  box-shadow:0 4px 10px rgba(0,0,0,0.5);
  z-index:10;
}
#openxUtilityModal .openx-planets-close{
  width:38px;height:38px;border:1px solid #0f172a;border-radius:50%;
  font-size:28px;line-height:1;cursor:pointer;
  background:linear-gradient(145deg,#64748b,#475569);color:#f8fafc;
  box-shadow:0 2px 4px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.3);
}
#openxUtilityModal .openx-planets-frame{
  width:100%;
  flex:1;
  min-height:0;
  border:0;
  display:block;
  background:#000;
}
/* =========================================================
   OPENX FLOATING UTILITIES — CALCULATOR / SCIENTIFIC / TIMER
   ========================================================= */
.openx-floating-utility {
  position: fixed;
  z-index: 10000020;
  width: 340px;
  min-width: 260px;
  min-height: 180px;
  resize: both;
  overflow: hidden;
  border-radius: 18px;
  background: linear-gradient(145deg, #26313d, #101720);
  border: 1px solid rgba(203,213,225,.42);
  box-shadow: 0 22px 60px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.12);
  color: #f8fafc;
  display: flex;
  flex-direction: column;
}
.openx-floating-utility.is-minimized { resize: none; min-height: 0 !important; }
.openx-floating-utility.is-minimized .openx-floating-body { display: none; }
.openx-floating-header {
  height: 46px;
  flex: 0 0 46px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px 0 15px;
  cursor: grab;
  touch-action: none;
  user-select: none;
  background: linear-gradient(145deg, #4b5563, #1f2937 55%, #111827);
  border-bottom: 1px solid rgba(255,255,255,.12);
}
.openx-floating-header:active { cursor: grabbing; }
.openx-floating-title { font-size: 14px; font-weight: 800; letter-spacing: .25px; }
.openx-floating-controls { display: flex; gap: 5px; }
.openx-floating-controls button {
  width: 30px; height: 30px; border: 0; border-radius: 8px; cursor: pointer;
  background: rgba(255,255,255,.1); color: #fff; font-size: 17px; line-height: 1;
}
.openx-floating-controls button:hover { background: rgba(255,255,255,.2); }
.openx-floating-controls .openx-float-close:hover { background: #dc2626; }
.openx-floating-body { flex: 1; min-height: 0; padding: 14px; overflow: auto; }
.openx-float-display {
  width: 100%; height: 58px; margin-bottom: 12px; padding: 0 14px; border-radius: 12px;
  border: 1px solid #334155; background: #070b10; color: #7dd3fc; font-size: 27px;
  font-weight: 700; text-align: right; outline: none;
}
.openx-float-keypad { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.openx-floating-utility.scientific .openx-float-keypad { grid-template-columns: repeat(5, 1fr); }
.openx-float-keypad button, .openx-timer-controls button {
  min-height: 44px; border: 0; border-radius: 10px; cursor: pointer; font-weight: 800;
  background: linear-gradient(145deg,#334155,#1e293b); color:#f8fafc;
}
.openx-float-keypad button:hover, .openx-timer-controls button:hover { filter: brightness(1.18); }
.openx-float-keypad .op { background: linear-gradient(145deg,#475569,#334155); color:#fbbf24; }
.openx-float-keypad .eq { background: linear-gradient(145deg,#2563eb,#1d4ed8); color:#fff; }
.openx-float-keypad .danger { background: linear-gradient(145deg,#b91c1c,#7f1d1d); }
.openx-float-keypad .backspace { color:#fca5a5; }
.openx-timer-body { text-align:center; display:flex; flex-direction:column; align-items:center; gap:14px; padding-top:8px; }
.openx-timer-input { width:150px; padding:10px 12px; border-radius:10px; border:1px solid #475569; background:#0f172a; color:#fff; text-align:center; font-size:18px; }
.openx-timer-display { font-size: clamp(52px, 9vw, 86px); font-weight:900; letter-spacing:2px; line-height:1; color:#f8fafc; text-shadow:0 0 18px rgba(96,165,250,.28); }
.openx-timer-controls { display:flex; gap:10px; width:100%; }
.openx-timer-controls button { flex:1; padding:12px; }
@media (max-width:600px) {
  .openx-floating-utility { width:min(340px, calc(100vw - 24px)); min-width:230px; }
  .openx-floating-utility.scientific { width:min(430px, calc(100vw - 24px)); }
}


/* =========================================================
   OPENX INTERACTIVE MIND MAP
   ========================================================= */
.openx-mindmap-window{
  position:fixed; z-index:10000080; width:min(78vw,1120px); height:min(76vh,760px);
  min-width:560px; min-height:390px; resize:both; overflow:hidden; display:flex; flex-direction:column;
  border-radius:18px; color:#eef4fb; background:linear-gradient(145deg,#26313d,#101720);
  border:1px solid rgba(203,213,225,.45); box-shadow:0 26px 80px rgba(0,0,0,.6);
}
.openx-mindmap-window.is-minimized{height:48px!important;min-height:48px;resize:none}
.openx-mindmap-window.is-minimized .openx-mindmap-toolbar,
.openx-mindmap-window.is-minimized .openx-mindmap-canvas{display:none}
.openx-mindmap-header{
  height:48px;flex:0 0 48px;display:flex;align-items:center;justify-content:space-between;
  padding:0 9px 0 16px;cursor:grab;user-select:none;touch-action:none;
  background:linear-gradient(145deg,#4b5563,#1f2937 55%,#111827);border-bottom:1px solid rgba(255,255,255,.12)
}
.openx-mindmap-title{font-weight:900;letter-spacing:.3px;font-size:14px}
.openx-mindmap-actions{display:flex;gap:5px}
.openx-mindmap-actions button{
  width:30px;height:30px;border:0;border-radius:8px;background:rgba(255,255,255,.1);color:#fff;
  cursor:pointer;font-weight:800;font-size:16px
}
.openx-mindmap-actions button:hover{background:rgba(255,255,255,.22)}
.openx-mindmap-actions [data-mm-action="close"]:hover{background:#dc2626}
.openx-mindmap-toolbar{
  flex:0 0 48px;display:flex;align-items:center;gap:14px;padding:0 14px;
  background:#17202b;border-bottom:1px solid rgba(255,255,255,.08)
}
.openx-mindmap-toolbar button{
  border:0;border-radius:9px;padding:9px 13px;background:linear-gradient(145deg,#2563eb,#1d4ed8);
  color:white;font-weight:800;cursor:pointer
}
.openx-mindmap-hint{font-size:12px;color:#94a3b8}
.openx-mindmap-canvas{
  position:relative;flex:1;min-height:0;overflow:hidden;isolation:isolate;
  background-color:#edf3fa;
  background-image:radial-gradient(circle,rgba(71,85,105,.28) 1px,transparent 1.3px);
  background-size:20px 20px;
}
.openx-mindmap-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;overflow:visible}
.openx-mindmap-path{fill:none;stroke:#64748b;stroke-width:2.5;stroke-linecap:round;filter:drop-shadow(0 1px 1px rgba(0,0,0,.12))}
.openx-mindmap-node{
  position:absolute;z-index:2;min-width:128px;max-width:240px;padding:12px 19px;
  border-radius:13px;border:2px solid #64748b;background:#fff;color:#1e293b;
  box-shadow:0 8px 20px rgba(15,23,42,.18);font-size:14px;font-weight:800;
  text-align:center;cursor:grab;user-select:none;outline:none;line-height:1.25;
  touch-action:none
}
.openx-mindmap-node:active{cursor:grabbing}
.openx-mindmap-root{background:linear-gradient(145deg,#2563eb,#1d4ed8);border-color:#1e40af;color:white;min-width:155px}
.openx-mindmap-node.is-selected{border-color:#2563eb;box-shadow:0 0 0 3px rgba(59,130,246,.28),0 10px 25px rgba(15,23,42,.22)}
.openx-mindmap-node[contenteditable="true"]{cursor:text;user-select:text}
.openx-mindmap-handle{
  position:absolute;width:18px;height:18px;border-radius:50%;border:2px solid white;background:#2188ff;color:white;
  display:grid;place-items:center;padding:0;font-size:13px;line-height:1;cursor:pointer;z-index:5;
  box-shadow:0 1px 5px rgba(0,0,0,.25)
}
.openx-mindmap-handle.left{left:-11px;top:50%;transform:translateY(-50%)}
.openx-mindmap-handle.right{right:-11px;top:50%;transform:translateY(-50%)}
.openx-mindmap-handle.top{top:-11px;left:50%;transform:translateX(-50%)}
.openx-mindmap-handle.bottom{bottom:-11px;left:50%;transform:translateX(-50%)}
@media(max-width:700px){
  .openx-mindmap-window{width:calc(100vw - 20px);height:70vh;min-width:300px;min-height:320px}
  .openx-mindmap-hint{display:none}
}


/* OpenX low-bandwidth update prompt */
.openx-update-popup{position:fixed;right:22px;bottom:22px;z-index:2147483000;max-width:min(520px,calc(100vw - 32px));transition:.25s ease}
.openx-update-popup.hidden{display:none}
.openx-update-card{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center;padding:16px 18px;border-radius:16px;background:linear-gradient(145deg,#334155,#111827);color:#f8fafc;border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 55px rgba(0,0,0,.42)}
.openx-update-icon{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:26px;font-weight:900;background:#2563eb}
.openx-update-copy h3{margin:0 0 4px;font-size:15px}
.openx-update-copy p{margin:0;color:#cbd5e1;font-size:12px;line-height:1.4}
.openx-update-actions{grid-column:2;display:flex;justify-content:flex-end;gap:8px}
.openx-update-actions button{border:0;border-radius:9px;padding:8px 13px;font-weight:800;cursor:pointer}
.openx-update-later{background:rgba(255,255,255,.1);color:#e2e8f0}
.openx-update-now{background:#2563eb;color:#fff}
.openx-update-now:disabled{opacity:.65;cursor:wait}
@media(max-width:560px){.openx-update-popup{left:12px;right:12px;bottom:12px;max-width:none}.openx-update-card{grid-template-columns:auto 1fr}.openx-update-actions{grid-column:1/-1}}


/* OpenX AI More menu status */
.openx-ai-more-tile { position: relative; }
.openx-ai-status { margin-left:auto; font-size:11px; padding:3px 8px; border-radius:999px; background:rgba(148,163,184,.18); }


/* =========================================================
   OPENX MAIN MENU — SIDE FLYOUT + THEME MODAL
   Keeps the original icons/menu and prevents vertical expansion.
   ========================================================= */
#mainMenuDropdown { overflow-y:auto; }
.openx-main-menu-action span { font-size: 15px; opacity:.8; }
.openx-menu-flyout {
  position: fixed; z-index: 10020; width: 210px; padding: 10px;
  border-radius: 14px; border: 1px solid var(--tb-border, #64748b);
  background: var(--tb-bg, #334155); color: var(--tb-text, #fff);
  box-shadow: 0 18px 40px rgba(0,0,0,.35), inset 0 1px 2px rgba(255,255,255,.22);
  backdrop-filter: blur(14px);
}
.openx-flyout-title { font-size:12px; font-weight:800; text-transform:uppercase; letter-spacing:.7px; padding:6px 8px 8px; opacity:.8; }
.openx-flyout-options { display:flex; flex-direction:column; gap:5px; }
.openx-flyout-options .menu-btn { width:100%; text-align:left; padding:10px 12px; }
.openx-theme-overlay { position:fixed; inset:0; z-index:10030; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.45); backdrop-filter:blur(4px); }
.openx-theme-modal { width:min(680px,92vw); border-radius:18px; overflow:hidden; background:var(--tb-bg, #334155); color:var(--tb-text,#fff); border:1px solid var(--tb-border,#64748b); box-shadow:0 25px 70px rgba(0,0,0,.45); }
.openx-theme-header { display:flex; align-items:center; justify-content:space-between; padding:18px 22px; border-bottom:1px solid var(--tb-border,#64748b); }
.openx-theme-header h2 { margin:0; font-size:20px; }
.openx-theme-header button { border:0; background:transparent; color:inherit; font-size:28px; cursor:pointer; }
.openx-theme-tabs { display:flex; gap:6px; padding:14px 18px 0; }
.openx-theme-tab { border:0; border-bottom:3px solid transparent; background:transparent; color:inherit; padding:10px 14px; font-weight:700; cursor:pointer; opacity:.7; }
.openx-theme-tab.active { opacity:1; border-bottom-color:#5d35ff; }
.openx-theme-body { min-height:260px; padding:22px; }
.openx-theme-label { font-size:12px; font-weight:800; letter-spacing:.8px; margin-bottom:14px; opacity:.75; }
.openx-template-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
.openx-template-card { padding:10px; border:1px solid var(--tb-border,#64748b); border-radius:12px; background:rgba(255,255,255,.05); color:inherit; cursor:pointer; display:flex; flex-direction:column; gap:9px; text-align:left; }
.openx-template-card.selected { outline:3px solid rgba(93,53,255,.65); border-color:#5d35ff; }
.openx-preview { height:100px; border-radius:8px; border:1px solid rgba(255,255,255,.18); background-color:#fff; display:block; }
.openx-preview.grid { background-image:linear-gradient(rgba(0,0,0,.15) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.15) 1px,transparent 1px); background-size:18px 18px; }
.openx-preview.lines { background-image:repeating-linear-gradient(to bottom,#fff 0,#fff 20px,rgba(0,0,0,.16) 21px,#fff 22px); }
.openx-bg-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; }
.openx-bg-swatch,.openx-bg-custom { height:70px; border-radius:12px; border:2px solid rgba(255,255,255,.22); background:var(--swatch); cursor:pointer; position:relative; }
.openx-bg-swatch.selected,.openx-bg-custom.selected { outline:3px solid #5d35ff; outline-offset:2px; }
.openx-bg-custom { display:flex; align-items:center; justify-content:center; font-size:28px; font-weight:700; background:linear-gradient(135deg,#ff5f6d,#ffc371,#47cf73,#5d8bff,#a855f7); color:white; }
.openx-bg-custom input { position:absolute; opacity:0; inset:0; width:100%; height:100%; cursor:pointer; }
.openx-theme-footer { display:flex; justify-content:flex-end; gap:10px; padding:16px 22px; border-top:1px solid var(--tb-border,#64748b); }
.openx-theme-footer button { min-width:92px; padding:10px 18px; border-radius:9px; cursor:pointer; font-weight:700; border:1px solid var(--tb-border,#64748b); background:transparent; color:inherit; }
#openxThemeApply { background:#5d35ff; border-color:#5d35ff; color:#fff; }
@media (max-width:560px){ .openx-template-grid{grid-template-columns:1fr;} .openx-bg-grid{grid-template-columns:repeat(3,1fr);} }


/* OPENX CLICK FIX — force interactive flyouts and modal above all menus */
#openxMenuFlyout{pointer-events:auto!important;z-index:2147483000!important;}
#openxThemeModal{pointer-events:auto!important;z-index:2147483001!important;}
#openxMenuFlyout.hidden,#openxThemeModal.hidden{display:none!important;}
#openxMenuFlyout:not(.hidden),#openxThemeModal:not(.hidden){pointer-events:auto!important;}
#openxMenuFlyout button,#openxThemeModal button{pointer-events:auto!important;cursor:pointer!important;}


/* OPENX DIRECT CLICK REPAIR */
#mainMenuDropdown{pointer-events:auto!important;z-index:2147483000!important;}
#mainMenuDropdown #openxImportMenuBtn,#mainMenuDropdown #openxExportMenuBtn,#mainMenuDropdown #openxThemeMenuBtn{pointer-events:auto!important;position:relative!important;z-index:2147483001!important;cursor:pointer!important;}
#openxMenuFlyout{pointer-events:auto!important;z-index:2147483646!important;}
#openxMenuFlyout .menu-btn{pointer-events:auto!important;cursor:pointer!important;}
#openxThemeModal{pointer-events:auto!important;z-index:2147483647!important;}


/* OPENX CLEAN IMPORT / EXPORT / THEME REBUILD */
.openx-clean-flyout{position:fixed;width:245px;background:#fff;border:1px solid #cbd5e1;border-radius:14px;box-shadow:0 18px 45px rgba(15,23,42,.28);z-index:2147483000;padding:8px;pointer-events:auto;color:#0f172a}.openx-clean-flyout.hidden{display:none!important}.openx-clean-head{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;font-weight:800}.openx-clean-head button,.openx-clean-theme-head button{border:0;background:transparent;font-size:25px;cursor:pointer}.openx-clean-options{display:grid;gap:5px}.openx-clean-options button{width:100%;border:0;background:#f8fafc;border-radius:10px;padding:11px;text-align:left;font-weight:700;cursor:pointer}.openx-clean-options button:hover{background:#e2e8f0}.openx-clean-modal{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:20px}.openx-clean-modal.hidden{display:none!important}.openx-clean-theme-card{width:min(460px,96vw);background:#fff;border-radius:18px;box-shadow:0 25px 70px rgba(0,0,0,.35);overflow:hidden}.openx-clean-theme-head{display:flex;justify-content:space-between;align-items:center;padding:15px 18px;border-bottom:1px solid #e2e8f0;font-size:18px}.openx-clean-theme-body{padding:18px}.openx-clean-label{font-size:13px;font-weight:800;margin:12px 0 8px}.openx-clean-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}.openx-clean-grid button{padding:12px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;cursor:pointer;font-weight:700;color:#0f172a}.openx-clean-grid button.selected{outline:3px solid #5d35ff;border-color:#5d35ff}.openx-clean-custom{display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding:10px;border:1px solid #e2e8f0;border-radius:10px;font-weight:700}.openx-clean-custom input{width:58px;height:34px;border:0;background:transparent;cursor:pointer}.openx-clean-theme-foot{display:flex;justify-content:flex-end;gap:9px;padding:14px 18px;border-top:1px solid #e2e8f0}.openx-clean-theme-foot button{border:0;border-radius:10px;padding:10px 16px;font-weight:800;cursor:pointer;background:#e2e8f0}.openx-clean-theme-foot #openxCleanThemeApply{background:#5d35ff;color:#fff}


/* =========================================================
   OPENX "OBSIDIAN GLASS" - 56px ORIGINAL SIZE RESTORED
   Sleek dark mode colors, perfectly scaled to the original 56px height.
   No massive buttons. No weird black color picker boxes.
   ========================================================= */
:root {
  --tb-bg: rgba(18, 22, 31, 0.85) !important; 
  --tb-border: rgba(255, 255, 255, 0.08) !important; 
  --tb-text: #f8fafc !important;
  --tb-icon: #94a3b8 !important; 
  --tb-hover: rgba(255, 255, 255, 0.06) !important;
  --tb-active: #5d35ff !important;
}

/* 1. Original 56px Toolbar */
.toolbar-container {
  height: 56px !important; 
  padding: 0 14px !important;
  gap: 8px !important;
  background: var(--tb-bg) !important;
  border: 1px solid var(--tb-border) !important;
  backdrop-filter: blur(24px) saturate(180%) !important;
  -webkit-backdrop-filter: blur(24px) saturate(180%) !important;
  border-radius: 16px !important;
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.1) !important;
}

/* 2. Original 20px Icons */
.tool svg, .geometry-menu-btn svg {
  width: 20px !important;  
  height: 20px !important;
  stroke-width: 2 !important;
}

/* 3. Original 38px Buttons */
.tool, .menu-btn {
  background: transparent !important;
  border: none !important;
  color: var(--tb-icon) !important;
  height: 38px !important; 
  min-width: 38px !important; 
  border-radius: 10px !important;
  padding: 0 12px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  transition: all 0.2s ease !important; 
  box-shadow: none !important;
  position: relative !important;
}

.tool:hover, .menu-btn:hover {
  background: var(--tb-hover) !important;
  transform: translateY(-1px) !important;
  color: #ffffff !important;
}

/* 4. Elegant Active State */
.tool.active {
  background: linear-gradient(to top, rgba(93, 53, 255, 0.15), transparent) !important;
  color: #ffffff !important;
  transform: translateY(-2px) !important; 
  box-shadow: inset 0 -2px 0 var(--tb-active) !important; /* Sleek underline */
}
.tool.active::after { display: none !important; } 

/* 5. Fix Connected Groups (Left/Right bars) */
.connected-tools {
  height: 38px !important;
  border-radius: 10px !important;
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
}
.connected-tools .tool:first-child { border-right: 1px solid rgba(255,255,255,0.08) !important; }
.divider { height: 24px !important; width: 1px !important; background: rgba(255,255,255,0.1) !important; margin: 0 4px !important; }
#pageDisplay { font-size: 14px !important; font-weight: 600 !important; color: #fff !important; }

/* 6. Fixed Popovers (No more giant shapes bar!) */
.popover, .horizontal-popover {
  bottom: calc(100% + 15px) !important; 
  background: var(--tb-bg) !important;
  border: 1px solid var(--tb-border) !important;
  backdrop-filter: blur(24px) saturate(180%) !important;
  border-radius: 16px !important;
  padding: 6px !important;
  gap: 4px !important;
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.08) !important;
  transform-origin: bottom center !important;
}

/* YEH HAI FIX: Only show flex and animation when JS removes the '.hidden' class */
.popover:not(.hidden), .horizontal-popover:not(.hidden) {
  display: flex !important;
  align-items: center !important;
  animation: popIn 0.2s ease-out forwards !important;
}

@keyframes popIn {
  0% { opacity: 0; transform: translateX(-50%) scale(0.95) translateY(10px); }
  100% { opacity: 1; transform: translateX(-50%) scale(1) translateY(0); }
}
.horizontal-popover::after {
  content: '' !important; display: block !important; position: absolute !important;
  bottom: -6px !important; left: 50% !important; transform: translateX(-50%) rotate(45deg) !important;
  width: 12px !important; height: 12px !important;
  background: rgba(18, 22, 31, 0.95) !important;
  border-right: 1px solid rgba(255,255,255,0.08) !important; border-bottom: 1px solid rgba(255,255,255,0.08) !important;
}
.horizontal-popover .tool {
  height: 38px !important; min-width: 38px !important; border-radius: 10px !important;
}

/* 7. Color Picker Fix (Completely hides the ugly black box) */
.popover-divider { height: 24px !important; width: 1px !important; background: rgba(255,255,255,0.1) !important; margin: 0 4px !important; }
.shape-color-wrapper {
  position: relative; height: 38px; min-width: 38px; display: flex; align-items: center; justify-content: center;
  border-radius: 10px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08);
  cursor: pointer; transition: all 0.2s ease;
}
.shape-color-wrapper:hover { background: rgba(255,255,255,0.08); transform: translateY(-1px); }
.shape-color-icon {
  width: 20px; height: 20px; border-radius: 50%;
  background: conic-gradient(from 180deg, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff00ff, #ff0000);
  border: 2px solid #ffffff; box-shadow: 0 0 5px rgba(0,0,0,0.5); pointer-events: none;
}
.shape-color-picker {
  position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important;
  opacity: 0 !important; cursor: pointer !important; padding: 0 !important; border: none !important;
  background: transparent !important;
}

/* 8. More Menu & Overlays restored to normal scale */
#moreDropdownMenu.openx-more-menu, .openx-more-subpanel, .openx-theme-modal, .openx-menu-flyout {
  background: var(--tb-bg) !important; border: 1px solid var(--tb-border) !important;
  backdrop-filter: blur(24px) saturate(180%) !important; border-radius: 16px !important;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.08) !important;
}
.openx-more-tile { background: rgba(255, 255, 255, 0.02) !important; border: 1px solid rgba(255, 255, 255, 0.04) !important; border-radius: 12px !important; color: #94a3b8 !important; }
.openx-more-tile:hover { background: rgba(93, 53, 255, 0.1) !important; border-color: rgba(93, 53, 255, 0.4) !important; color: #ffffff !important; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2) !important; }
.openx-more-section h3, .openx-subpanel-title { color: #ffffff !important; font-weight: 700 !important; font-size: 20px !important; }
.openx-stylus-panel { background: rgba(13, 17, 26, 0.85) !important; border: 1px solid rgba(255,255,255,0.08) !important; border-radius: 16px !important; backdrop-filter: blur(24px) saturate(180%) !important; box-shadow: 0 24px 48px rgba(0, 0, 0, 0.7), inset 0 1px 1px rgba(255, 255, 255, 0.08) !important; }
.openx-stylus-header { background: transparent !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important; color: #fff !important; }
.openx-stylus-tray, .openx-stylus-colors { background: rgba(0,0,0,0.3) !important; border: 1px solid rgba(255,255,255,0.04) !important; border-radius: 12px !important; }
.openx-stylus-tool.active { background: rgba(255,255,255,0.06) !important; box-shadow: 0 4px 12px rgba(0,0,0,0.2), inset 0 0 0 1px rgba(255,255,255,0.08) !important; border-radius: 10px !important; transform: translateY(-2px) !important; }






/* =========================================================
   7. THE "WOW" FACTOR: SHAPES & STYLUS POPOVER (GLOWING GLASS)
   ========================================================= */
.horizontal-popover {
  background: rgba(13, 17, 26, 0.9) !important; /* Premium dark glass */
  border: 1px solid rgba(93, 53, 255, 0.6) !important; /* Glowing neon border */
  backdrop-filter: blur(40px) saturate(200%) !important;
  -webkit-backdrop-filter: blur(40px) saturate(200%) !important;
  border-radius: 24px !important; /* Rounder, modern shape */
  padding: 12px 16px !important; /* Much bigger inside */
  gap: 6px !important;
  
  /* Intense 3D glowing aura */
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.8), 
              0 0 30px rgba(93, 53, 255, 0.3), 
              inset 0 1px 3px rgba(255, 255, 255, 0.15) !important;
              
  /* Awesome bounce-in animation */
  transform-origin: bottom center !important;
  animation: popInBounce 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards !important;
  display: flex !important;
  align-items: center !important;
}

@keyframes popInBounce {
  0% { opacity: 0; transform: translateX(-50%) scale(0.8) translateY(20px); }
  100% { opacity: 1; transform: translateX(-50%) scale(1) translateY(0); }
}

/* Restore and Glow the Arrow pointing to the toolbar */
.horizontal-popover::after {
  content: '' !important;
  display: block !important;
  position: absolute !important;
  bottom: -9px !important;
  left: 50% !important;
  transform: translateX(-50%) rotate(45deg) !important;
  width: 16px !important;
  height: 16px !important;
  background: rgba(13, 17, 26, 0.95) !important;
  border-right: 1px solid rgba(93, 53, 255, 0.6) !important;
  border-bottom: 1px solid rgba(93, 53, 255, 0.6) !important;
  box-shadow: 4px 4px 12px rgba(93, 53, 255, 0.4) !important;
}

/* Bigger, Bolder Shape Buttons */
.horizontal-popover .tool {
  height: 52px !important; /* Significantly larger hit targets */
  min-width: 52px !important;
  border-radius: 16px !important;
}
.horizontal-popover .tool svg {
  width: 26px !important;
  height: 26px !important;
  stroke-width: 2 !important;
}

/* Beautiful Color Picker Integration */
.popover-divider {
  height: 36px !important;
  width: 2px !important;
  background: rgba(255, 255, 255, 0.1) !important;
  margin: 0 8px !important;
  border-radius: 2px !important;
}

.shape-color-wrapper {
  position: relative;
  height: 52px;
  min-width: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.shape-color-wrapper:hover {
  background: rgba(93, 53, 255, 0.15);
  border-color: rgba(93, 53, 255, 0.5);
  transform: translateY(-4px) scale(1.05);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4), 0 0 15px rgba(93, 53, 255, 0.4);
}

.shape-color-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  /* Stunning Rainbow Wheel */
  background: conic-gradient(from 180deg, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff00ff, #ff0000);
  border: 2px solid #ffffff;
  box-shadow: 0 0 10px rgba(0,0,0,0.6), inset 0 2px 4px rgba(0,0,0,0.5);
  pointer-events: none; /* Let clicks pass to the hidden input */
}

.shape-color-picker {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

/* =========================================================
   12. MAIN MENU VISIBILITY FIX (Strictly Hidden by Default)
   ========================================================= */

#mainMenuDropdown {
  display: none !important; /* Hidden by default on page load */
}

#mainMenuDropdown:not(.hidden) {
  display: flex !important;
  flex-direction: column !important;
  width: 240px !important;
  padding: 10px !important;
  background: rgba(13, 17, 26, 0.9) !important;
  border: 1px solid rgba(93, 53, 255, 0.4) !important;
  border-radius: 16px !important;
  backdrop-filter: blur(32px) saturate(180%) !important;
  -webkit-backdrop-filter: blur(32px) saturate(180%) !important;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.8), 
              0 0 20px rgba(93, 53, 255, 0.15) !important;
  gap: 4px !important;
  animation: menuHUDPop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards !important;
  transform-origin: bottom left !important;
  z-index: 2147483000 !important;
}

@keyframes menuHUDPop {
  0% { opacity: 0; transform: scale(0.9) translateY(15px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

/* Professional Left-Aligned Menu Items */
#mainMenuDropdown .menu-btn {
  width: 100% !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  text-align: left !important;
  padding: 10px 14px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  color: #cbd5e1 !important;
  background: transparent !important;
  border-radius: 10px !important;
  border: none !important;
  transition: all 0.2s ease !important;
  position: relative !important;
}

#mainMenuDropdown .menu-btn:hover {
  background: rgba(93, 53, 255, 0.15) !important;
  color: #ffffff !important;
  transform: translateX(4px) !important;
}

#mainMenuDropdown .menu-btn span {
  margin-left: auto !important;
  font-size: 12px !important;
  opacity: 0.6 !important;
}

#mainMenuDropdown > div[style*="height: 1px"] {
  height: 1px !important;
  background: rgba(255, 255, 255, 0.08) !important;
  margin: 6px 4px !important;
  border: none !important;
}

#mainMenuDropdown .menu-accordion {
  background: rgba(0, 0, 0, 0.25) !important;
  border-radius: 12px !important;
  padding: 4px !important;
  margin-top: 4px !important;
  border: 1px solid rgba(255, 255, 255, 0.04) !important;
}

#mainMenuDropdown .menu-accordion .menu-btn {
  margin-bottom: 0 !important;
}


/* =========================================================
   6. ABSOLUTE FIX FOR POP-UPS (Strictly Hidden by Default)
   ========================================================= */

/* Hide all popovers and dropdowns by default */
.popover, .horizontal-popover {
  display: none !important;
}

/* Force show them ONLY when JavaScript removes the .hidden class */
.popover:not(.hidden), .horizontal-popover:not(.hidden) {
  position: fixed !important;
  display: flex !important;
  align-items: center !important;
  bottom: calc(100% + 15px) !important; 
  background: rgba(18, 22, 31, 0.92) !important;
  border: 1px solid rgba(93, 53, 255, 0.5) !important;
  backdrop-filter: blur(24px) saturate(180%) !important;
  -webkit-backdrop-filter: blur(24px) saturate(180%) !important;
  border-radius: 16px !important;
  padding: 6px !important;
  gap: 4px !important;
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.6), 0 0 15px rgba(93, 53, 255, 0.2) !important;
  transform-origin: bottom center !important;
  animation: popIn 0.2s ease-out forwards !important;
  z-index: 10001 !important;
}

@keyframes popIn {
  0% { opacity: 0; transform: translateX(-50%) scale(0.95) translateY(10px); }
  100% { opacity: 1; transform: translateX(-50%) scale(1) translateY(0); }
}

.horizontal-popover::after {
  content: '' !important; 
  display: block !important; 
  position: absolute !important;
  bottom: -6px !important; 
  left: 50% !important; 
  transform: translateX(-50%) rotate(45deg) !important;
  width: 12px !important; 
  height: 12px !important;
  background: rgba(18, 22, 31, 0.95) !important;
  border-right: 1px solid rgba(93, 53, 255, 0.5) !important; 
  border-bottom: 1px solid rgba(93, 53, 255, 0.5) !important;
}

.horizontal-popover .tool {
  height: 38px !important; 
  min-width: 38px !important; 
  border-radius: 10px !important;
}


/* =========================================================
   10. POP-UP ICONS VISIBILITY FIX (Bright White/Grey Icons)
   ========================================================= */
.horizontal-popover .tool svg,
.horizontal-popover .tool svg *,
.horizontal-popover .tool .openx-new-icon {
  stroke: #f8fafc !important;
  color: #f8fafc !important;
  fill: none !important;
}

.horizontal-popover .tool:hover svg {
  stroke: #ffffff !important;
  color: #ffffff !important;
  filter: drop-shadow(0 0 6px rgba(93, 53, 255, 0.8));
}

.horizontal-popover .tool.active svg {
  stroke: #ffffff !important;
  color: #ffffff !important;
}


/* =========================================================
   OPENX FINAL TOOLBAR LAYOUT — ORIGINAL DESIGN PRESERVED
   Three independent floating palettes.
   Same visual height. Same bottom baseline. No stretching.
   Only uniform browser-supported zoom is used on smaller screens,
   so icons, labels and tiles keep their original proportions.
   ========================================================= */
:root { --openx-toolbar-bottom: 20px; }

/* Base: restore the original large floating palette look. */
.toolbar-container.neon-toolbar {
  position: fixed !important;
  bottom: var(--openx-toolbar-bottom) !important;
  height: 86px !important;
  width: max-content !important;
  padding: 10px 16px !important;
  gap: 8px !important;
  border-radius: 24px !important;
  background: rgba(20, 25, 45, 0.85) !important;
  border: 1px solid rgba(100, 200, 255, 0.25) !important;
  box-shadow: 0 15px 40px rgba(0,0,0,.6), inset 0 0 15px rgba(139,92,246,.15) !important;
  backdrop-filter: blur(24px) saturate(150%) !important;
  -webkit-backdrop-filter: blur(24px) saturate(150%) !important;
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  box-sizing: border-box !important;
}

/* Same baseline and independent positions. */
.toolbar-profile-left { left: 20px !important; right: auto !important; transform: none !important; z-index:10000 !important; }
.toolbar-right { left: auto !important; right: 20px !important; transform: none !important; z-index:10000 !important; }
.toolbar-bottom { left: 50% !important; right: auto !important; transform: translateX(-50%) !important; z-index:9999 !important; }
.toolbar-bottom.neon-toolbar { transform: translateX(-50%) !important; }

/* Restore the original tile proportions. */
.neon-toolbar .tool {
  height: 100% !important;
  width: auto !important;
  min-width: 64px !important;
  padding: 0 8px !important;
  display:flex !important;
  flex-direction:column !important;
  align-items:center !important;
  justify-content:center !important;
  gap:6px !important;
  background:transparent !important;
  box-shadow:none !important;
  box-sizing:border-box !important;
}
.neon-toolbar .icon-box {
  width:44px !important; height:44px !important; min-width:44px !important;
  border-radius:12px !important;
  background:rgba(30,41,59,.6) !important;
  border:1px solid rgba(255,255,255,.08) !important;
  display:flex !important; align-items:center !important; justify-content:center !important;
}
.neon-toolbar .tool svg { width:24px !important; height:24px !important; stroke:#a78bfa !important; }
.neon-toolbar .tool-label { font-size:12px !important; font-weight:600 !important; color:#cbd5e1 !important; white-space:nowrap !important; text-align:center !important; }
.page-display-wrapper { height:100% !important; display:flex !important; flex-direction:column !important; align-items:center !important; justify-content:center !important; gap:6px !important; padding:0 10px !important; }
.page-display-number { height:44px !important; display:flex !important; align-items:center !important; justify-content:center !important; font-size:16px !important; font-weight:800 !important; }

/* Active look remains unchanged. */
.neon-toolbar .tool.active .icon-box { background:linear-gradient(135deg,#0ea5e9 0%,#8b5cf6 100%) !important; box-shadow:0 8px 20px rgba(14,165,233,.4), inset 0 2px 4px rgba(255,255,255,.3) !important; }
.neon-toolbar .tool.active svg { stroke:#fff !important; }

/* Laptop: shrink ALL THREE palettes uniformly, keeping identical proportions. */
@media (max-width: 1600px) {
  :root { --openx-toolbar-bottom: 16px; }
  .toolbar-container.neon-toolbar { zoom: .80; }
}

/* Smaller desktop: a little more compact, still uniform. */
@media (max-width: 1450px) {
  .toolbar-container.neon-toolbar { zoom: .72; }
}

/* Wide interactive panels stay at the original 1:1 size. */
@media (min-width: 1601px) {
  .toolbar-container.neon-toolbar { zoom: 1; }
}


/* ================= OPENX INSTANT RADIAL MENU ================= */
#openxInstant{position:fixed;left:50%;top:50%;width:64px;height:64px;z-index:99990;touch-action:none;user-select:none;transform:translate(-50%,-50%)}
#openxInstantCore,.openx-instant-item{border:0;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#fff;font-family:inherit;box-shadow:0 12px 28px rgba(0,0,0,.35),inset 0 1px 2px rgba(255,255,255,.25);transition:transform .22s ease,opacity .22s ease,background .22s ease}
#openxInstantCore{position:absolute;inset:0;width:64px;height:64px;background:linear-gradient(145deg,#7c3aed,#312e81);font-size:27px;z-index:3}
#openxInstantCore.open{transform:rotate(45deg) scale(1.06);background:linear-gradient(145deg,#ef4444,#7f1d1d)}
.openx-instant-ring{position:absolute;left:32px;top:32px;width:0;height:0;overflow:visible;z-index:2}
.openx-instant-item{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px;font-size:21px;background:linear-gradient(145deg,#334155,#0f172a);border:1px solid rgba(255,255,255,.18);opacity:0;transform:translate(-50%,-50%) scale(.2)}
.openx-instant-item span{position:absolute;white-space:nowrap;top:63px;left:50%;transform:translateX(-50%);font-size:10px;font-weight:700;color:#fff;background:rgba(2,6,23,.85);padding:3px 7px;border-radius:8px;pointer-events:none;opacity:0;transition:.15s}
.openx-instant-item:hover{transform:translate(-50%,-50%) var(--pos) scale(1.12)!important;background:linear-gradient(145deg,#8b5cf6,#4338ca)}
.openx-instant-item:hover span{opacity:1}
.openx-instant-ring:not(.hidden) .openx-instant-item{opacity:1;transform:translate(-50%,-50%) var(--pos) scale(1);transition:transform .28s cubic-bezier(.2,1.4,.3,1),opacity .18s}
.openx-instant-ring.hidden .openx-instant-item{pointer-events:none}
.openx-instant-item.back{background:linear-gradient(145deg,#f59e0b,#b45309)}
@media(max-width:700px){#openxInstant{width:56px;height:56px}#openxInstantCore{width:56px;height:56px;font-size:23px}.openx-instant-ring{left:28px;top:28px}.openx-instant-item{width:48px;height:48px;margin:-24px;font-size:18px}}


/* =========================================================
   OPENX INSTANT — PREMIUM CENTER HUB FIX
   The Instant button itself stays at the exact center of its
   radial menu. No separate red lightning center.
   ========================================================= */
#openxInstant {
  position: fixed !important;
  width: 132px !important;
  height: 132px !important;
  z-index: 2147483646 !important;
  transform: translate(-50%, -50%);
  touch-action: none;
}

#openxInstantCore {
  position: absolute !important;
  left: 50% !important;
  top: 50% !important;
  width: 132px !important;
  height: 132px !important;
  min-width: 132px !important;
  min-height: 132px !important;
  border-radius: 50% !important;
  transform: translate(-50%, -50%) !important;
  border: 2px solid rgba(120, 210, 255, .85) !important;
  background:
    radial-gradient(circle at 50% 45%, rgba(44, 58, 76, .98) 0 42%, rgba(11, 17, 28, .98) 74%, rgba(4, 7, 13, 1) 100%) !important;
  box-shadow:
    0 0 0 6px rgba(7, 14, 24, .92),
    0 0 0 9px rgba(110, 185, 255, .36),
    0 0 28px rgba(74, 196, 255, .70),
    0 18px 30px rgba(0, 0, 0, .38) !important;
  padding: 0 !important;
  cursor: grab;
  overflow: hidden !important;
  isolation: isolate;
}

#openxInstantCore:active { cursor: grabbing; }

#openxInstantCore::before {
  content: "";
  position: absolute;
  inset: 9px;
  border-radius: 50%;
  border: 2px solid rgba(100, 220, 255, .85);
  box-shadow:
    inset 0 0 22px rgba(60, 190, 255, .20),
    0 0 15px rgba(80, 190, 255, .45);
  z-index: 0;
}

#openxInstantCore::after {
  content: "";
  position: absolute;
  inset: -16px;
  border-radius: 50%;
  border: 1px solid rgba(255,255,255,.18);
  box-shadow: inset 0 0 18px rgba(255,255,255,.10);
  z-index: -1;
}

.openx-instant-hub {
  position: absolute;
  inset: 17px;
  display: block;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(14,25,36,.98) 0 32%, rgba(18,28,40,.96) 33% 100%);
  overflow: hidden;
  z-index: 1;
}

.openx-hub-segment {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 35%;
  height: 46%;
  transform-origin: 0 0;
  clip-path: polygon(8% 0, 92% 10%, 100% 88%, 55% 100%, 0 57%);
  border: 1px solid rgba(150, 225, 255, .32);
  box-shadow: inset 0 0 18px rgba(0,0,0,.35);
  background: linear-gradient(145deg, rgba(74, 206, 255, .38), rgba(20, 48, 67, .18));
}

.openx-hub-segment.s1 { transform: rotate(0deg) translate(0,-100%); background: linear-gradient(145deg, rgba(55,205,255,.65), rgba(14,50,73,.10)); }
.openx-hub-segment.s2 { transform: rotate(60deg) translate(0,-100%); background: linear-gradient(145deg, rgba(128,235,180,.62), rgba(22,70,52,.10)); }
.openx-hub-segment.s3 { transform: rotate(120deg) translate(0,-100%); background: linear-gradient(145deg, rgba(255,198,98,.70), rgba(88,54,12,.10)); }
.openx-hub-segment.s4 { transform: rotate(180deg) translate(0,-100%); background: linear-gradient(145deg, rgba(255,142,83,.62), rgba(85,33,14,.10)); }
.openx-hub-segment.s5 { transform: rotate(240deg) translate(0,-100%); background: linear-gradient(145deg, rgba(114,210,255,.50), rgba(17,45,71,.10)); }
.openx-hub-segment.s6 { transform: rotate(300deg) translate(0,-100%); background: linear-gradient(145deg, rgba(91,239,190,.60), rgba(12,67,49,.10)); }

.openx-hub-mark {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 46px;
  height: 46px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff4c6;
  font-family: Arial, sans-serif;
  font-weight: 900;
  font-size: 30px;
  line-height: 1;
  text-shadow:
    0 0 4px #fff,
    0 0 10px #ffd36b,
    0 0 20px #ff9b4a;
  background: radial-gradient(circle, rgba(255,207,112,.18), rgba(8,14,23,.72) 68%);
  border: 2px solid rgba(255,218,137,.70);
  box-shadow:
    0 0 0 5px rgba(255,186,76,.10),
    0 0 16px rgba(255,172,67,.65),
    inset 0 0 10px rgba(255,238,170,.25);
}

#openxInstantCore.open {
  box-shadow:
    0 0 0 6px rgba(7, 14, 24, .92),
    0 0 0 10px rgba(125, 235, 255, .62),
    0 0 42px rgba(60, 210, 255, .92),
    0 18px 34px rgba(0, 0, 0, .42) !important;
}

/* Center the radial options around the hub */
.openx-instant-ring {
  position: absolute !important;
  left: 50% !important;
  top: 50% !important;
  width: 0 !important;
  height: 0 !important;
  overflow: visible !important;
  pointer-events: none;
  z-index: 2147483647;
}

.openx-instant-ring.hidden { display: none !important; }

.openx-instant-item {
  position: absolute !important;
  left: 0 !important;
  top: 0 !important;
  transform: translate(-50%, -50%) var(--pos) !important;
  pointer-events: auto !important;
}


/* =========================================================
   OPENX INSTANT FINAL — COMPACT CENTER X HUB
   ========================================================= */
#openxInstant {
  width: 59px !important;
  height: 59px !important;
}
#openxInstantCore {
  width: 59px !important;
  height: 59px !important;
  min-width: 59px !important;
  min-height: 59px !important;
  border-width: 2px !important;
  box-shadow:
    0 0 0 4px rgba(7,14,24,.92),
    0 0 0 6px rgba(110,185,255,.34),
    0 0 20px rgba(74,196,255,.58),
    0 10px 22px rgba(0,0,0,.35) !important;
}
#openxInstantCore::before { inset: 4px !important; }
.openx-instant-hub { inset: 8px !important; }
.openx-hub-mark {
  width: 22px !important;
  height: 22px !important;
  font-size: 14px !important;
  font-weight: 900 !important;
}
#openxInstantCore.open {
  box-shadow:
    0 0 0 4px rgba(7,14,24,.92),
    0 0 0 7px rgba(125,235,255,.52),
    0 0 30px rgba(60,210,255,.78),
    0 12px 26px rgba(0,0,0,.40) !important;
}

/* Instant radial options */
.openx-instant-item {
  width: 46px !important;
  height: 46px !important;
  border-radius: 50% !important;
  background: radial-gradient(circle at 35% 25%, #27384c, #0c1420 70%) !important;
  border: 1px solid rgba(150,200,255,.28) !important;
  color: #fff !important;
  box-shadow: 0 10px 22px rgba(0,0,0,.28), inset 0 1px rgba(255,255,255,.10) !important;
  display: grid !important;
  place-items: center !important;
  padding: 4px !important;
  text-align: center !important;
}
.openx-instant-item i {
  display: block;
  font-style: normal;
  font-size: 15px;
  line-height: 1;
}
.openx-instant-item span {
  display: block;
  font-size: 6px !important;
  line-height: 1.05;
  margin-top: 2px;
  max-width: 40px;
  white-space: normal;
}
.openx-instant-back {
  width: 31px !important;
  height: 31px !important;
  background: rgba(5,10,17,.92) !important;
  box-shadow: 0 0 18px rgba(85,195,255,.5) !important;
}
.openx-instant-back span { font-size: 5px !important; }

/* Tool Settings palette */
.openx-instant-panel {
  position: fixed;
  width: 300px;
  padding: 14px;
  border-radius: 18px;
  background: rgba(13,21,34,.96);
  border: 1px solid rgba(105,203,255,.48);
  box-shadow: 0 18px 45px rgba(0,0,0,.45), 0 0 28px rgba(54,191,255,.25);
  color: white;
  z-index: 2147483647;
  display: none;
  backdrop-filter: blur(16px);
}
.openx-instant-panel.show { display: block; }
.openx-panel-head, .openx-browser-head {
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:10px;
}
.openx-panel-close, .openx-browser-close {
  width:30px;
  height:30px;
  border:0;
  border-radius:50%;
  background:rgba(255,255,255,.10);
  color:#fff;
  font-size:22px;
  cursor:pointer;
}
.openx-panel-tool {
  padding:9px 10px;
  border-radius:10px;
  background:rgba(255,255,255,.07);
  font-size:12px;
  margin-bottom:12px;
}
.openx-panel-row {
  display:grid;
  grid-template-columns: 1fr auto;
  gap:8px;
  align-items:center;
  margin:12px 0;
  font-size:12px;
}
.openx-panel-row input[type="range"] { grid-column:1 / -1; width:100%; }
.openx-panel-row input[type="color"] {
  width:48px;
  height:32px;
  border:0;
  border-radius:8px;
  background:transparent;
  cursor:pointer;
}
.openx-panel-colors {
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin-top:12px;
}
.openx-panel-colors button {
  width:24px;
  height:24px;
  border-radius:50%;
  border:2px solid rgba(255,255,255,.35);
  cursor:pointer;
}

/* Browser palette on the Smartboard canvas */
.openx-browser-panel {
  position:fixed;
  left:50%;
  top:50%;
  transform:translate(-50%,-50%);
  width:min(760px, 86vw);
  height:min(560px, 72vh);
  padding:12px;
  border-radius:20px;
  background:rgba(10,17,28,.98);
  border:1px solid rgba(85,190,255,.55);
  box-shadow:0 24px 70px rgba(0,0,0,.55), 0 0 36px rgba(53,171,255,.24);
  z-index:2147483647;
  display:none;
  backdrop-filter:blur(16px);
}
.openx-browser-panel.show { display:flex; flex-direction:column; }
.openx-browser-search {
  display:flex;
  gap:8px;
}
.openx-browser-search input {
  flex:1;
  min-width:0;
  border:1px solid rgba(135,202,255,.38);
  background:rgba(255,255,255,.08);
  color:#fff;
  border-radius:12px;
  padding:11px 14px;
  outline:none;
}
.openx-browser-search button {
  border:0;
  border-radius:12px;
  padding:0 18px;
  color:#fff;
  background:linear-gradient(135deg,#2b9cff,#6b5cff);
  font-weight:700;
  cursor:pointer;
}
.openx-browser-status {
  font-size:11px;
  color:#a9c4dc;
  padding:8px 2px;
}
.openx-browser-panel iframe {
  flex:1;
  width:100%;
  border:1px solid rgba(255,255,255,.12);
  border-radius:12px;
  background:#fff;
}


/* =========================================================
   OPENX FIX PACK — INSTANT + BROWSER
   ========================================================= */
#openxInstant {
  display: block !important;
  pointer-events: auto !important;
}

.openx-browser-home {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 28px;
  text-align: center;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 12px;
  background: linear-gradient(145deg, rgba(255,255,255,.08), rgba(255,255,255,.025));
  color: #e8f4ff;
}
.openx-browser-home-icon { font-size: 52px; filter: drop-shadow(0 0 18px rgba(70,170,255,.45)); }
.openx-browser-home h2 { margin: 0; font-size: 24px; }
.openx-browser-home p { max-width: 540px; margin: 0; color: #a9c4dc; line-height: 1.55; font-size: 14px; }
.openx-browser-open-result {
  border: 0;
  border-radius: 12px;
  padding: 11px 18px;
  color: #fff;
  background: linear-gradient(135deg,#2b9cff,#6b5cff);
  font-weight: 800;
  cursor: pointer;
}
.openx-browser-open-result:disabled { opacity: .5; cursor: not-allowed; }


/* =========================================================
   OPENX INSTANT — EXACT SCREEN CENTER FIX
   Keep the X hub and radial menu on the same mathematical center.
   ========================================================= */
#openxInstant {
  left: 50% !important;
  top: 50% !important;
  transform: translate(-50%, -50%) !important;
}
#openxInstantCore {
  left: 50% !important;
  top: 50% !important;
  transform: translate(-50%, -50%) !important;
}
.openx-instant-ring {
  left: 50% !important;
  top: 50% !important;
}

/* =========================================================
   OPENX INSTANT — TRUE VIEWPORT CENTER (FINAL FIX)
   The host is a 0×0 mathematical anchor. The hub and radial
   menu are both positioned around that exact point, preventing
   the half-button offset seen in the previous build.
   ========================================================= */
#openxInstant {
  position: fixed !important;
  left: 50vw !important;
  top: 50vh !important;
  width: 0 !important;
  height: 0 !important;
  transform: none !important;
  overflow: visible !important;
}
#openxInstantCore {
  position: absolute !important;
  left: 0 !important;
  top: 0 !important;
  transform: translate(-50%, -50%) !important;
}
.openx-instant-ring {
  position: absolute !important;
  left: 0 !important;
  top: 0 !important;
  transform: none !important;
}

/* =========================================================
   OPENX INSTANT — MOVABLE TRUE-CENTER HUB
   Host is a mathematical anchor. The X and all 8 buttons share
   exactly the same center point, even after dragging.
   ========================================================= */
#openxInstant{
  position:fixed !important;
  width:0 !important;
  height:0 !important;
  left:50vw !important;
  top:50vh !important;
  transform:none !important;
  overflow:visible !important;
  touch-action:none !important;
}
#openxInstantCore{
  position:absolute !important;
  left:0 !important;
  top:0 !important;
  width:64px !important;
  height:64px !important;
  inset:auto !important;
  transform:translate(-50%,-50%) !important;
  touch-action:none !important;
  -webkit-user-select:none !important;
  user-select:none !important;
  cursor:grab !important;
  z-index:4 !important;
}
#openxInstantCore.open{
  transform:translate(-50%,-50%) rotate(45deg) scale(1.06) !important;
}
#openxInstantCore:active{cursor:grabbing !important;}
.openx-instant-ring{
  position:absolute !important;
  left:0 !important;
  top:0 !important;
  width:0 !important;
  height:0 !important;
  transform:none !important;
  overflow:visible !important;
  z-index:3 !important;
}
.openx-instant-item{
  transform:translate(-50%,-50%) var(--pos) scale(.2);
}
.openx-instant-ring:not(.hidden) .openx-instant-item{
  transform:translate(-50%,-50%) var(--pos) scale(1) !important;
}

/* OpenX in-app browser results */
.openx-browser-panel{height:min(650px,82vh) !important;}
.openx-browser-results{flex:1;min-height:0;overflow:auto;border:1px solid rgba(255,255,255,.12);border-radius:14px;background:rgba(255,255,255,.035);padding:12px;}
.openx-browser-results::-webkit-scrollbar{width:8px}.openx-browser-results::-webkit-scrollbar-thumb{background:rgba(123,181,230,.35);border-radius:8px}
.openx-browser-loading,.openx-browser-empty{height:100%;min-height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;color:#c9deef;padding:24px;}
.openx-browser-spinner{width:34px;height:34px;border:3px solid rgba(96,165,250,.22);border-top-color:#60a5fa;border-radius:50%;animation:openxBrowserSpin .8s linear infinite}@keyframes openxBrowserSpin{to{transform:rotate(360deg)}}
.openx-browser-answer{padding:18px;border-radius:14px;background:linear-gradient(145deg,rgba(59,130,246,.16),rgba(124,58,237,.08));border:1px solid rgba(96,165,250,.3);color:#eaf5ff;margin-bottom:14px}.openx-browser-answer h2{margin:7px 0 10px;font-size:22px}.openx-browser-answer p{margin:0;line-height:1.65;color:#d7e8f5}
.openx-browser-badge{display:inline-block;font-size:10px;font-weight:900;letter-spacing:.8px;color:#8ec5ff;background:rgba(59,130,246,.16);padding:5px 8px;border-radius:7px}.openx-browser-section{margin-top:14px}.openx-browser-section h3{color:#a8d4ff;margin:0 0 8px;font-size:14px}.openx-browser-result-card{padding:13px 14px;margin-bottom:8px;border-radius:12px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.09);color:#dceaf5}.openx-browser-result-card h4{margin:0 0 6px;color:#fff}.openx-browser-result-card p{margin:0 0 8px;line-height:1.5;color:#b8cce0}.openx-browser-result-card a,.openx-browser-source a{color:#75b8ff;font-weight:700;text-decoration:none}



/* ===== INSTANT MENU CENTERING FIX ===== */
.openx-instant-item {
  margin: 0 !important; /* Removes the old -29px margin causing the offset */
}

#openxInstantCore, .openx-instant-ring {
  left: 0 !important;
  top: 0 !important;
  margin: 0 !important;
  transform: translate(-50%, -50%) !important;
}
/* OPENX SELECT MENU — Select + Delete */
.openx-select-container { position: relative; }
#select-popover {
  position: absolute;
  bottom: 58px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: stretch;
  gap: 8px;
  padding: 9px;
  min-width: 212px;
  border-radius: 16px;
  background: linear-gradient(145deg, rgba(15,23,42,.98), rgba(30,41,59,.98));
  border: 1px solid rgba(148,163,184,.55);
  box-shadow: 0 16px 35px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.12);
  z-index: 10020;
}
#select-popover::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -7px;
  width: 13px;
  height: 13px;
  transform: translateX(-50%) rotate(45deg);
  background: #1e293b;
  border-right: 1px solid rgba(148,163,184,.45);
  border-bottom: 1px solid rgba(148,163,184,.45);
}
#select-popover.hidden { display: none !important; }
#select-popover .select-menu-option {
  position: relative;
  z-index: 1;
  min-width: 94px;
  height: 48px;
  padding: 0 12px;
  gap: 8px;
  border-radius: 11px;
  color: #e2e8f0 !important;
  background: rgba(255,255,255,.055) !important;
  border: 1px solid rgba(255,255,255,.08);
  box-shadow: none !important;
}
#select-popover .select-menu-option:hover,
#select-popover .select-menu-option.active {
  transform: translateY(-1px);
  background: rgba(99,102,241,.22) !important;
  border-color: rgba(129,140,248,.65);
}
#select-popover .delete-option { color: #fecaca !important; }
#select-popover .delete-option:hover { background: rgba(239,68,68,.18) !important; border-color: rgba(248,113,113,.65); }
#select-popover .select-menu-icon { width: 23px; height: 23px; display:flex; align-items:center; justify-content:center; flex:0 0 23px; }
#select-popover .select-menu-icon svg { width: 21px; height: 21px; fill: none !important; stroke: currentColor !important; stroke-width: 2 !important; }
#select-popover .tool-label { font-size: 13px; font-weight: 750; letter-spacing: .1px; }
.rainbow-pen-tool svg { width: 26px !important; height: 26px !important; stroke: none !important; fill: none !important; }


/* =========================================================
   OPENX V3 FINAL FIX — CLEAN SELECT + INSTANT SUBMENUS
   ========================================================= */
/* Select popup is anchored ONLY to the Select button, not the whole toolbar. */
.openx-select-container{position:relative !important;display:flex !important;align-items:center !important;}
.openx-select-container #select-popover{
  position:absolute !important;
  left:50% !important;
  bottom:calc(100% + 14px) !important;
  transform:translateX(-50%) !important;
  min-width:0 !important;
  width:max-content !important;
  display:flex !important;
  flex-direction:row !important;
  align-items:center !important;
  padding:6px !important;
  gap:4px !important;
  border-radius:14px !important;
  z-index:10050 !important;
}
.openx-select-container #select-popover.hidden{display:none !important;}
.openx-select-container #select-popover .select-menu-option{
  min-width:86px !important;height:42px !important;padding:0 10px !important;
  border-radius:10px !important;
}

/* Instant: one ring only. Switching Stylus/Shapes destroys every root item first. */
#openxInstantRing{isolation:isolate !important;}
#openxInstantRing.hidden{display:none !important;}
#openxInstantRing:not(.hidden){display:block !important;}
#openxInstantRing > .openx-instant-item{display:flex !important;}
/* No stale buttons may survive underneath a submenu. */
#openxInstantRing > .openx-instant-item[data-stale="true"]{display:none !important;}

/* =========================================================
   OPENX V4 — ERASER TOOL SUITE
   ========================================================= */
.openx-eraser-popover{
  min-width: 310px;
  padding: 10px !important;
  gap: 8px !important;
  align-items: stretch !important;
  border-radius: 18px !important;
}
.openx-eraser-popover .eraser-menu-option{
  width: 100%;
  height: 52px;
  padding: 0 14px !important;
  justify-content: flex-start !important;
  gap: 12px;
  border-radius: 12px !important;
}
.openx-eraser-popover .eraser-menu-option:hover,
.openx-eraser-popover .eraser-menu-option.active{
  transform: translateY(-1px);
}
.eraser-option-icon{
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: rgba(15,23,42,.10);
  border: 1px solid rgba(100,116,139,.38);
  box-shadow: inset 0 1px 2px rgba(255,255,255,.55);
  flex: 0 0 32px;
}
.eraser-option-icon svg{width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.openx-eraser-popover .tool-label{font-size:13px;font-weight:800;letter-spacing:.1px}
.openx-eraser-popover .clear-all-option .eraser-option-icon{background:rgba(239,68,68,.12);border-color:rgba(239,68,68,.35)}
.openx-eraser-popover .clear-all-option:hover{background:linear-gradient(145deg,#ef4444,#b91c1c)!important;color:#fff!important}
.openx-eraser-popover .clear-all-option:hover .eraser-option-icon{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.35)}
#btnEraserMenu.active .openx-eraser-main-icon{filter:drop-shadow(0 0 6px rgba(93,53,255,.35))}

/* =========================================================
   OPENX V5 — WORKING ERASER TOOL SUITE LAYOUT
   ========================================================= */
.openx-eraser-container { position: relative !important; }
.openx-eraser-popover {
  position: absolute !important;
  left: 50% !important;
  bottom: calc(100% + 14px) !important;
  transform: translateX(-50%) !important;
  flex-direction: column !important;
  align-items: stretch !important;
  justify-content: flex-start !important;
  width: min(320px, calc(100vw - 24px)) !important;
  min-width: min(320px, calc(100vw - 24px)) !important;
  max-width: calc(100vw - 24px) !important;
  padding: 10px !important;
  gap: 7px !important;
  overflow: visible !important;
}
.openx-eraser-popover:not(.hidden) { display: flex !important; }
.openx-eraser-popover .eraser-menu-option {
  width: 100% !important;
  min-width: 0 !important;
  height: 54px !important;
  display: flex !important;
  flex: 0 0 54px !important;
  align-items: center !important;
  justify-content: flex-start !important;
  padding: 0 14px !important;
  gap: 12px !important;
}
.openx-eraser-popover::after {
  left: 50% !important;
  bottom: -7px !important;
}
.openx-eraser-popover .eraser-menu-option.active {
  background: rgba(93,53,255,.16) !important;
  border-color: rgba(93,53,255,.55) !important;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 8px 18px rgba(93,53,255,.12) !important;
}
.openx-eraser-popover .eraser-menu-option:focus-visible {
  outline: 2px solid rgba(93,53,255,.85) !important;
  outline-offset: 2px !important;
}


/* =========================================================
   OPENX V8 — COMPACT PREMIUM ERASER PALETTE
   ========================================================= */
.openx-eraser-popover{
  width: 286px !important;
  min-width: 286px !important;
  max-width: calc(100vw - 24px) !important;
  padding: 8px !important;
  gap: 6px !important;
  border-radius: 18px !important;
  background: linear-gradient(145deg, rgba(35,42,56,.98), rgba(22,27,38,.98)) !important;
  border: 1px solid rgba(132,113,255,.42) !important;
  box-shadow: 0 18px 42px rgba(8,12,22,.38), inset 0 1px 0 rgba(255,255,255,.08) !important;
}
.openx-eraser-popover .eraser-menu-option{
  height: 46px !important;
  flex: 0 0 46px !important;
  border-radius: 12px !important;
  padding: 0 10px !important;
  gap: 10px !important;
  color: #e7eaf1 !important;
  background: rgba(255,255,255,.035) !important;
  border: 1px solid rgba(255,255,255,.055) !important;
  box-shadow: none !important;
}
.openx-eraser-popover .eraser-menu-option:hover{
  transform: translateY(-1px) !important;
  background: rgba(116,91,255,.14) !important;
  border-color: rgba(135,112,255,.36) !important;
}
.openx-eraser-popover .eraser-menu-option.active{
  background: linear-gradient(135deg, rgba(102,80,255,.28), rgba(75,57,184,.18)) !important;
  border-color: rgba(150,132,255,.55) !important;
  color: #fff !important;
}
.openx-eraser-popover .eraser-option-icon{
  width: 30px !important;
  height: 30px !important;
  flex-basis: 30px !important;
  border-radius: 9px !important;
  color: #c9c2ff !important;
  background: rgba(123,101,255,.13) !important;
  border-color: rgba(151,133,255,.28) !important;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08) !important;
}
.openx-eraser-popover .eraser-option-icon svg{width:18px !important;height:18px !important}
.openx-eraser-popover .tool-label{font-size:12px !important;font-weight:750 !important;}
.openx-eraser-popover .clear-all-option .eraser-option-icon{color:#ff9aa2 !important;background:rgba(239,68,68,.11) !important;}
.openx-eraser-popover .clear-all-option:hover{background:rgba(239,68,68,.14)!important;color:#fff!important;border-color:rgba(239,68,68,.32)!important}
.openx-eraser-popover::after{background:rgba(28,34,46,.98)!important;border-right-color:rgba(132,113,255,.35)!important;border-bottom-color:rgba(132,113,255,.35)!important;}
@media (max-width:600px){.openx-eraser-popover{width:250px!important;min-width:250px!important}.openx-eraser-popover .eraser-menu-option{height:44px!important;flex-basis:44px!important}}

/* =========================================================
   OPENX V9 — CLEAN ERASER TOOL MENU
   Final override: compact, readable, no overlapping labels.
   ========================================================= */
.openx-eraser-popover{
  width: 300px !important;
  min-width: 300px !important;
  padding: 10px !important;
  gap: 6px !important;
  border-radius: 18px !important;
  background:
    linear-gradient(180deg, rgba(45,51,65,.98), rgba(25,30,40,.99)) !important;
  border: 1px solid rgba(148,163,184,.22) !important;
  box-shadow:
    0 20px 50px rgba(2,6,23,.38),
    0 0 0 1px rgba(124,58,237,.10),
    inset 0 1px 0 rgba(255,255,255,.07) !important;
}
.openx-eraser-popover .openx-eraser-menu-head{
  display:flex !important;
  flex-direction:column !important;
  align-items:flex-start !important;
  justify-content:center !important;
  padding:4px 7px 8px !important;
  min-height:42px !important;
}
.openx-eraser-menu-title{
  color:#f8fafc !important;
  font-size:12px !important;
  line-height:1.15 !important;
  font-weight:800 !important;
  letter-spacing:.02em !important;
}
.openx-eraser-menu-hint{
  margin-top:3px !important;
  color:#94a3b8 !important;
  font-size:10px !important;
  line-height:1.2 !important;
  font-weight:600 !important;
}
.openx-eraser-popover .eraser-menu-option{
  position:relative !important;
  width:100% !important;
  height:58px !important;
  min-height:58px !important;
  flex:0 0 58px !important;
  display:flex !important;
  flex-direction:row !important;
  align-items:center !important;
  justify-content:flex-start !important;
  text-align:left !important;
  padding:0 12px !important;
  margin:0 !important;
  gap:12px !important;
  overflow:hidden !important;
  border-radius:13px !important;
  background:rgba(255,255,255,.045) !important;
  border:1px solid rgba(255,255,255,.065) !important;
  color:#f1f5f9 !important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.035) !important;
}
.openx-eraser-popover .eraser-menu-option:hover{
  transform:translateY(-1px) !important;
  background:rgba(124,58,237,.14) !important;
  border-color:rgba(167,139,250,.32) !important;
}
.openx-eraser-popover .eraser-menu-option.active{
  background:linear-gradient(135deg, rgba(124,58,237,.31), rgba(79,70,229,.16)) !important;
  border-color:rgba(167,139,250,.58) !important;
  box-shadow:0 7px 18px rgba(76,29,149,.15), inset 0 1px 0 rgba(255,255,255,.08) !important;
}
.openx-eraser-popover .eraser-option-icon{
  width:36px !important;
  height:36px !important;
  min-width:36px !important;
  flex:0 0 36px !important;
  display:grid !important;
  place-items:center !important;
  border-radius:11px !important;
  color:#d8d3ff !important;
  background:linear-gradient(145deg, rgba(139,92,246,.25), rgba(79,70,229,.11)) !important;
  border:1px solid rgba(167,139,250,.26) !important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08) !important;
}
.openx-eraser-popover .eraser-option-icon svg{
  width:20px !important;
  height:20px !important;
  display:block !important;
}
.openx-eraser-popover .eraser-option-copy{
  min-width:0 !important;
  flex:1 1 auto !important;
  display:flex !important;
  flex-direction:column !important;
  align-items:flex-start !important;
  justify-content:center !important;
  gap:3px !important;
  line-height:1 !important;
}
.openx-eraser-popover .eraser-option-copy strong{
  display:block !important;
  margin:0 !important;
  color:#f8fafc !important;
  font-size:12px !important;
  line-height:1.15 !important;
  font-weight:800 !important;
}
.openx-eraser-popover .eraser-option-copy small{
  display:block !important;
  margin:0 !important;
  color:#94a3b8 !important;
  font-size:10px !important;
  line-height:1.15 !important;
  font-weight:600 !important;
  white-space:nowrap !important;
}
.openx-eraser-divider{
  height:1px !important;
  min-height:1px !important;
  width:100% !important;
  margin:2px 0 !important;
  background:linear-gradient(90deg, transparent, rgba(148,163,184,.22), transparent) !important;
}
.openx-eraser-popover .clear-all-option{
  background:rgba(239,68,68,.055) !important;
  border-color:rgba(248,113,113,.13) !important;
}
.openx-eraser-popover .clear-all-option .eraser-option-icon{
  color:#ffb4bb !important;
  background:rgba(239,68,68,.12) !important;
  border-color:rgba(248,113,113,.22) !important;
}
.openx-eraser-popover .clear-all-option:hover{
  background:rgba(239,68,68,.16) !important;
  border-color:rgba(248,113,113,.32) !important;
}
.openx-eraser-popover .clear-all-option:hover .eraser-option-copy strong{color:#fff !important;}
.openx-eraser-popover .clear-all-option:hover .eraser-option-copy small{color:#fecdd3 !important;}
.openx-eraser-popover::after{
  width:12px !important;
  height:12px !important;
  bottom:-7px !important;
  background:rgba(25,30,40,.99) !important;
  border-right:1px solid rgba(148,163,184,.18) !important;
  border-bottom:1px solid rgba(148,163,184,.18) !important;
}
@media(max-width:600px){
  .openx-eraser-popover{width:min(300px,calc(100vw - 20px))!important;min-width:min(300px,calc(100vw - 20px))!important;}
}

/* =========================================================
   OPENX V10 — HORIZONTAL ERASER PALETTE
   Three clean side-by-side action cards.
   ========================================================= */
.openx-eraser-popover{
  width: 468px !important;
  min-width: 468px !important;
  max-width: calc(100vw - 24px) !important;
  display: none !important;
  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  grid-template-rows: auto auto !important;
  align-items: stretch !important;
  gap: 8px !important;
  padding: 10px !important;
  border-radius: 18px !important;
}
.openx-eraser-popover:not(.hidden){
  display: grid !important;
}
.openx-eraser-popover .openx-eraser-menu-head{
  grid-column: 1 / -1 !important;
  width: 100% !important;
  min-height: 28px !important;
  padding: 0 4px 2px !important;
  flex-direction: row !important;
  align-items: baseline !important;
  justify-content: space-between !important;
}
.openx-eraser-popover .openx-eraser-menu-title{
  font-size: 12px !important;
}
.openx-eraser-popover .openx-eraser-menu-hint{
  margin: 0 !important;
  font-size: 9px !important;
}
.openx-eraser-popover .eraser-menu-option{
  width: 100% !important;
  height: 104px !important;
  min-height: 104px !important;
  flex: none !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  text-align: center !important;
  padding: 10px 8px !important;
  gap: 7px !important;
  border-radius: 14px !important;
}
.openx-eraser-popover .eraser-menu-option:hover{
  transform: translateY(-2px) !important;
}
.openx-eraser-popover .eraser-option-icon{
  width: 38px !important;
  height: 38px !important;
  min-width: 38px !important;
  flex: 0 0 38px !important;
  border-radius: 12px !important;
}
.openx-eraser-popover .eraser-option-copy{
  width: 100% !important;
  flex: 0 0 auto !important;
  align-items: center !important;
  text-align: center !important;
  gap: 3px !important;
}
.openx-eraser-popover .eraser-option-copy strong{
  font-size: 11px !important;
}
.openx-eraser-popover .eraser-option-copy small{
  max-width: 100% !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  text-align: center !important;
  white-space: nowrap !important;
  font-size: 9px !important;
}
.openx-eraser-divider{
  display: none !important;
}
.openx-eraser-popover .clear-all-option{
  grid-column: auto !important;
  grid-row: 2 !important;
}
@media (max-width: 560px){
  .openx-eraser-popover{
    width: min(468px, calc(100vw - 18px)) !important;
    min-width: 0 !important;
    gap: 6px !important;
    padding: 8px !important;
  }
  .openx-eraser-popover .eraser-menu-option{
    height: 94px !important;
    min-height: 94px !important;
    padding: 8px 5px !important;
  }
  .openx-eraser-popover .eraser-option-icon{
    width: 34px !important;
    height: 34px !important;
    min-width: 34px !important;
    flex-basis: 34px !important;
  }
}
@media (max-width: 380px){
  .openx-eraser-popover{
    grid-template-columns: 1fr !important;
  }
  .openx-eraser-popover .openx-eraser-menu-head{grid-column:1!important;}
  .openx-eraser-popover .eraser-menu-option{
    height: 54px !important;
    min-height: 54px !important;
    flex-direction: row !important;
    justify-content: flex-start !important;
    text-align: left !important;
  }
  .openx-eraser-popover .eraser-option-copy{align-items:flex-start!important;text-align:left!important;}
  .openx-eraser-popover .eraser-option-copy small{text-align:left!important;}
}

/* =========================================================
   OPENX INSTANT — 20% SMALLER HUB + INNER ICON
   ========================================================= */
#openxInstant {
  width: 47px !important;   /* 59px × 0.80 */
  height: 47px !important;
}
#openxInstantCore {
  width: 47px !important;
  height: 47px !important;
  min-width: 47px !important;
  min-height: 47px !important;
}
.openx-instant-hub { inset: 6px !important; }
.openx-hub-mark {
  width: 18px !important;   /* 22px × 0.80 */
  height: 18px !important;
  font-size: 11px !important; /* 14px × 0.80 */
}
#openxInstantCore::before { inset: 3px !important; }
/* =========================================================
   PREMIUM SIMULATION & VIDEO TREE (PhET, Videos, eBooks)
   ========================================================= */
#simTree {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 10px;
}

/* The Main Category (e.g., "Physics", "Biology") */
.subject-header {
  background: linear-gradient(145deg, #334155, #1e293b);
  border: 1px solid #475569;
  border-radius: 12px;
  padding: 14px 18px;
  font-size: 16px;
  font-weight: 800;
  color: #f8fafc;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 4px 6px rgba(0,0,0,0.2), inset 0 1px 1px rgba(255,255,255,0.1);
  transition: background 0.2s ease;
}

.subject-header:hover {
  background: linear-gradient(145deg, #475569, #334155);
}

/* The Sub-Category (e.g., "Motion", "Sound & Waves") */
.chapter-title {
  font-size: 13px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 16px 0 8px 12px;
  border-bottom: 1px solid #334155; /* THIS IS YOUR SEPARATOR LINE */
  padding-bottom: 6px;
}

/* The Clickable Items (e.g., "Energy Skate Park") */
.sim-item {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 12px 16px;
  margin: 6px 0 6px 12px;
  color: #e2e8f0;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
}

/* Adds a cool little play arrow next to the videos/sims */
.sim-item::before {
  content: '▶';
  font-size: 10px;
  color: #5d35ff;
  margin-right: 12px;
  opacity: 0.8;
}

/* Glow effect when you hover over an item */
.sim-item:hover {
  background: rgba(93, 53, 255, 0.15);
  border-color: rgba(93, 53, 255, 0.5);
  transform: translateX(4px);
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
}


/* ================= OPENX INSTANT FINAL REPAIR ================= */
#openxInstant {
  position: fixed !important;
  z-index: 2147483000 !important;
  pointer-events: auto !important;
  width: 0 !important;
  height: 0 !important;
  overflow: visible !important;
  touch-action: none !important;
}
#openxInstantCore {
  position: absolute !important;
  z-index: 2147483001 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 64px !important;
  height: 64px !important;
  min-width: 64px !important;
  min-height: 64px !important;
  pointer-events: auto !important;
  touch-action: none !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  cursor: grab !important;
}
#openxInstantRing {
  pointer-events: none !important;
  z-index: 2147483002 !important;
}
#openxInstantRing:not(.hidden) {
  pointer-events: auto !important;
}
#openxInstantRing .openx-instant-item {
  pointer-events: auto !important;
  touch-action: manipulation !important;
}


/* OpenX Ai Junta launcher interaction fix */
.openx-ai-launcher{pointer-events:auto!important;z-index:2147483647!important;touch-action:none!important;cursor:grab!important}
.openx-ai-launcher:active{cursor:grabbing!important}
.openx-ai-launcher img{pointer-events:none!important}
.openx-ai-window,.openx-ai-controls,.openx-ai-controls button,.openx-ai-inputrow,.openx-ai-input,.openx-ai-send{pointer-events:auto!important}

/* =========================================================
   PREMIUM GEOMETRY TOOLS DROPDOWN (Attractive & Repositioned)
   ========================================================= */
#geometryToolsDropdownMenu {
  bottom: 85px !important; /* Pehle 50px tha, ab isko thoda upar shift kar diya */
  left: 50% !important; 
  transform: translateX(-50%) !important; /* Button ke bilkul center mein open hoga */
  width: 240px !important;
  padding: 14px !important;
  border-radius: 18px !important;
  background: linear-gradient(145deg, rgba(30,41,59,0.95), rgba(15,23,42,0.98)) !important;
  border: 1px solid rgba(148,163,184,0.3) !important;
  box-shadow: 0 20px 50px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.1) !important;
  backdrop-filter: blur(20px) saturate(180%) !important;
  gap: 8px !important;
  display: flex !important;
  flex-direction: column !important;
  z-index: 10050 !important;
}

#geometryToolsDropdownMenu.hidden {
  display: none !important;
}

/* Dropdown Arrow Pointing Downwards */
#geometryToolsDropdownMenu::after {
  content: '';
  position: absolute;
  bottom: -7px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 14px;
  height: 14px;
  background: rgba(15,23,42,0.98);
  border-right: 1px solid rgba(148,163,184,0.3);
  border-bottom: 1px solid rgba(148,163,184,0.3);
}

/* Section Title styling */
#geometryToolsDropdownMenu .menu-section-title {
  color: #94a3b8 !important;
  font-size: 11px !important;
  font-weight: 800 !important;
  letter-spacing: 1.5px !important;
  margin-bottom: 6px !important;
  text-transform: uppercase !important;
  text-align: center !important;
}

/* Attractive Buttons with Hover Effect */
.geometry-menu-btn {
  width: 100% !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  padding: 10px 14px !important;
  gap: 12px !important;
  border-radius: 12px !important;
  background: rgba(255,255,255,0.04) !important;
  border: 1px solid rgba(255,255,255,0.06) !important;
  color: #f8fafc !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
}

/* Hover Animation - Buttons pop out with a glowing purple/blue border */
.geometry-menu-btn:hover {
  transform: translateY(-2px) !important;
  background: linear-gradient(135deg, rgba(93,53,255,0.2), rgba(79,70,229,0.1)) !important;
  border-color: rgba(139,92,246,0.5) !important;
  box-shadow: 0 6px 15px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1) !important;
}

/* Icons styling to make them pop */
.geometry-menu-btn svg {
  width: 22px !important;
  height: 22px !important;
  stroke: #a78bfa !important; /* Premium purple tint */
  stroke-width: 2 !important;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5)) !important;
}

/* Hover over button makes the icon bright white and glow */
.geometry-menu-btn:hover svg {
  stroke: #ffffff !important;
  filter: drop-shadow(0 0 6px rgba(167,139,250,0.9)) !important;
}

/* =========================================================
   OPENX INSTANT — LEFT-SIDE DEFAULT POSITION
   The JS sets the initial left/top; this only prevents any
   older center-position transform from moving the hub back.
   ========================================================= */
#openxInstant {
  transform: none !important;
}


/* OPENX INSTANT — FINAL LEFT-SIDE STARTUP OVERRIDE */
#openxInstant {
  left: 66px !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
}
