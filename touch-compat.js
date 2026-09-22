// OpenX Smartboard — Universal Android / Touch-Panel compatibility bridge
// Keeps the existing pointer-event application logic unchanged.
// On browsers/panels that expose touch events but fail to deliver pointer events,
// this bridge converts each touch contact into a synthetic pointer stream.
(() => {
  'use strict';

  const touchState = new Map();
  let nativeTouchPointerSeen = false;
  let lastNativeTouchPointerAt = 0;
  let nativeClickObservedAt = 0;

  let forceBridge = false;
  try {
    const ua = navigator.userAgent || '';
    const hasTouch = ('ontouchstart' in window) || Number(navigator.maxTouchPoints || 0) > 0;
    forceBridge = hasTouch && (/android/i.test(ua) || window.innerWidth >= 1024);
  } catch (_) {}

  const isCanvasTarget = (node) => {
    const el = node instanceof Element ? node : null;
    return !!el && !!el.closest('#board, #bgBoard, #draftBoard, #roughPageCanvas');
  };

  const closestClickable = (node) => {
    const el = node instanceof Element ? node : null;
    if (!el) return null;
    return el.closest('button, [role="button"], a, input, select, textarea, label');
  };

  function rememberNativePointer(e) {
    if (e && e.pointerType === 'touch') {
      nativeTouchPointerSeen = true;
      lastNativeTouchPointerAt = Date.now();
    }
  }

  // Capture before application listeners. A working browser will set this flag
  // on the native pointerdown that precedes touchstart.
  document.addEventListener('pointerdown', rememberNativePointer, true);
  document.addEventListener('pointermove', rememberNativePointer, true);
  document.addEventListener('pointerup', rememberNativePointer, true);
  document.addEventListener('pointercancel', rememberNativePointer, true);
  document.addEventListener('click', () => { nativeClickObservedAt = Date.now(); }, true);

  if (forceBridge) {
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(type => {
      document.addEventListener(type, (e) => {
        if ((e.pointerType === 'touch' || e.pointerType === 'pen')
            && !e.__openxSynthetic) {
          e.stopImmediatePropagation();
          e.stopPropagation();
        }
      }, true);
    });
  }

  function shouldBridge() {
    if (forceBridge) return true;
    if (nativeTouchPointerSeen) return false;
    if ('ontouchstart' in window) return true;
    return Number(navigator.maxTouchPoints || 0) > 0;
  }

  function createPointerEvent(type, touch, identifier, primary, target) {
    const init = {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
      detail: 0,
      screenX: touch.screenX,
      screenY: touch.screenY,
      clientX: touch.clientX,
      clientY: touch.clientY,
      pageX: touch.pageX,
      pageY: touch.pageY,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      metaKey: false,
      button: type === 'pointerup' || type === 'pointercancel' ? 0 : 0,
      buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
      pointerId: identifier + 1000,
      pointerType: (touch.touchType === 'stylus') ? 'pen' : 'touch',
      isPrimary: primary,
      pressure: type === 'pointerup' || type === 'pointercancel' ? 0 : 0.5,
      width: touch.radiusX ? Math.max(1, touch.radiusX * 2) : 1,
      height: touch.radiusY ? Math.max(1, touch.radiusY * 2) : 1,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0
    };

      let ev;
    if (typeof PointerEvent === 'function') {
      ev = new PointerEvent(type, init);
    } else {
      ev = new Event(type, { bubbles: true, cancelable: true });
      Object.keys(init).forEach((key) => {
        try { Object.defineProperty(ev, key, { value: init[key], enumerable: true }); } catch (_) {}
      });
    }
    try { Object.defineProperty(ev, '__openxSynthetic', { value: true, enumerable: false }); }
    catch (_) { ev.__openxSynthetic = true; }
    return ev;
  }   

  function firstTouch(list) {
    return list && list.length ? list[0] : null;
  }

  function touchStart(e) {
    if (!shouldBridge()) return;

    const target = e.target instanceof Element ? e.target : document.elementFromPoint(
      firstTouch(e.changedTouches)?.clientX || 0,
      firstTouch(e.changedTouches)?.clientY || 0
    );
    const touches = Array.from(e.changedTouches || []);

    touches.forEach((touch, index) => {
      const primary = touchState.size === 0 && index === 0;
      const actualTarget = target || document.body;
      touchState.set(touch.identifier, {
        target: actualTarget,
        startX: touch.clientX,
        startY: touch.clientY,
        lastX: touch.clientX,
        lastY: touch.clientY,
        primary
      });
      actualTarget.dispatchEvent(createPointerEvent('pointerdown', touch, touch.identifier, primary, actualTarget));
    });

    // Canvas drawing must not be converted into page scrolling.
    if (isCanvasTarget(target)) e.preventDefault();
  }

  function touchMove(e) {
    if (!shouldBridge() && touchState.size === 0) return;

    Array.from(e.changedTouches || []).forEach((touch) => {
      const state = touchState.get(touch.identifier);
      if (!state) return;
      state.lastX = touch.clientX;
      state.lastY = touch.clientY;
      state.target.dispatchEvent(createPointerEvent('pointermove', touch, touch.identifier, state.primary, state.target));
    });

    const target = e.target instanceof Element ? e.target : null;
    if (isCanvasTarget(target)) e.preventDefault();
  }

  function finishTouch(e, type) {
    if (!shouldBridge() && touchState.size === 0) return;

    Array.from(e.changedTouches || []).forEach((touch) => {
      const state = touchState.get(touch.identifier);
      if (!state) return;

      state.lastX = touch.clientX;
      state.lastY = touch.clientY;
      const wasCanvas = isCanvasTarget(state.target);
      state.target.dispatchEvent(createPointerEvent(type, touch, touch.identifier, state.primary, state.target));

      // Old Android/WebView configurations may not synthesize a click after a
      // touch when app code prevents the default action. For UI controls only,
      // provide a single explicit click when the gesture is a tap.
      if (type === 'pointerup' && !wasCanvas) {
        const moved = Math.hypot(state.lastX - state.startX, state.lastY - state.startY);
        if (moved < 14) {
          const clickable = closestClickable(state.target);
          if (clickable && clickable !== document.body) {
            // Delay briefly so a browser-provided compatibility click gets first chance.
            const scheduledAt = Date.now();
            setTimeout(() => {
              if (lastNativeTouchPointerAt > scheduledAt - 500) return;
              if (nativeClickObservedAt >= scheduledAt) return;
              try { clickable.click(); } catch (_) {}
            }, 60);
          }
        }
      }

      touchState.delete(touch.identifier);
    });

    const target = e.target instanceof Element ? e.target : null;
    if (isCanvasTarget(target)) e.preventDefault();
  }

  document.addEventListener('touchstart', touchStart, { capture: true, passive: false });
  document.addEventListener('touchmove', touchMove, { capture: true, passive: false });
  document.addEventListener('touchend', (e) => finishTouch(e, 'pointerup'), { capture: true, passive: false });
  document.addEventListener('touchcancel', (e) => finishTouch(e, 'pointercancel'), { capture: true, passive: false });

  // Reset the detector when the page becomes visible again after an Android
  // WebView resume, because some WebViews lose the first PointerEvent stream.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastNativeTouchPointerAt > 1500) {
      nativeTouchPointerSeen = false;
    }
  });

  window.__openxTouchCompat = true;
})();
