// OpenX Smartboard — no-auth startup
// The original authentication/license overlay is intentionally bypassed.
function startOpenXWithoutAuth() {
  document.body.classList.add('openx-unlocked');
  const overlay = document.getElementById('authOverlay');
  if (overlay) {
    overlay.style.display = 'none';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.pointerEvents = 'none';
  }
  if (typeof handleScreenAutoAdjust === 'function') {
    handleScreenAutoAdjust();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startOpenXWithoutAuth, { once: true });
} else {
  startOpenXWithoutAuth();
}
