/* =========================================================
   OpenX Smartboard — profile-card.js
   Profile modal, flippable OpenX digital card, in-modal logout,
   exit-app prompt and the software-update panel.

   Depends on: state.js, firebase-auth.js
   ========================================================= */
import { S } from './state.js';
import { currentUser, currentLicenseDoc } from './firebase-auth.js';

/* ---------------- Card populator ---------------- */
function populateProfileCard() {
  if (currentUser) {
    const namePart = currentUser.displayName || currentUser.email.split('@')[0];
    const cardHolderName = document.getElementById('cardHolderName');
    if (cardHolderName) cardHolderName.textContent = namePart;
  }

  const cardProfileNum = document.getElementById('cardProfileNum');
  const cardExpiryDate = document.getElementById('cardExpiryDate');

  if (currentLicenseDoc) {
    if (currentLicenseDoc.activeCode) {
      let code = currentLicenseDoc.activeCode.replace(/[^A-Z0-9]/g, '');
      if (code.length >= 16) {
        if (cardProfileNum) {
          cardProfileNum.textContent =
            `${code.substr(0,4)} ${code.substr(4,4)} ${code.substr(8,4)} ${code.substr(12,4)}`;
        }
      } else {
        if (cardProfileNum) {
          cardProfileNum.textContent =
            code.padEnd(16, '0').match(/.{1,4}/g).join(' ');
        }
      }
    }
    if (currentLicenseDoc.expiresAt) {
      const expDate = new Date(currentLicenseDoc.expiresAt);
      const mm = String(expDate.getMonth() + 1).padStart(2, '0');
      const yy = String(expDate.getFullYear()).slice(-2);
      if (cardExpiryDate) cardExpiryDate.textContent = `${mm}/${yy}`;
    }
  } else {
    if (cardProfileNum) cardProfileNum.textContent = "OX92 4112 0098 7654";
    if (cardExpiryDate) cardExpiryDate.textContent = "12/28";
  }
}

/* ---------------- Wire up on DOM ready ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  const btnOpenProfile   = document.getElementById('btnOpenProfile');
  const btnAppExit       = document.getElementById('btnAppExit');
  const profileModal     = document.getElementById('profileModal');
  const closeProfileModal= document.getElementById('closeProfileModal');
  const cardFlipScene    = document.getElementById('cardFlipScene');
  const modalLogoutBtn   = document.getElementById('modalLogoutBtn');
  const menuItemProfile  = document.getElementById('menuItemProfile');

  const openProfileHandler = (e) => {
    e?.stopPropagation();
    document.getElementById('mainMenuDropdown')?.classList.add('hidden');
    populateProfileCard();
    if (profileModal) {
      profileModal.classList.remove('hidden');
      profileModal.style.display = 'flex';
    }
  };

  btnOpenProfile?.addEventListener('click', openProfileHandler);
  menuItemProfile?.addEventListener('click', openProfileHandler);

  closeProfileModal?.addEventListener('click', () => {
    profileModal?.classList.add('hidden');
    if (profileModal) profileModal.style.display = 'none';
  });

  cardFlipScene?.addEventListener('click', () => {
    cardFlipScene.classList.toggle('is-flipped');
  });

  btnAppExit?.addEventListener('click', () => {
    if (confirm("Are you sure you want to exit the application?")) {
      window.close();
      window.location.href = "about:blank";
    }
  });

  /* Logout by delegating to the auth-side button so that all session
     listeners / Firestore unsubscribes are handled in one place. */
  modalLogoutBtn?.addEventListener('click', () => {
    if (!confirm("Are you sure you want to log out?")) return;
    profileModal?.classList.add('hidden');
    if (profileModal) profileModal.style.display = 'none';

    const authLogout = document.getElementById('btnLogout');
    if (authLogout) {
      authLogout.click();
    } else {
      // Fallback: clear stored key and reload
      localStorage.removeItem('smartboard_access_key');
      window.location.reload();
    }
  });

  /* Digital-card flip when the whole scene is tapped (pointer) */
  const scene = document.getElementById('cardFlipScene');
  scene?.addEventListener('pointerdown', (e) => {
    // Preserve text selection and inner buttons
    if (e.target.closest('button, input, a')) return;
  });
});

/* Expose for HTML onclick and for index.html's inline version */
window.populateProfileCard = populateProfileCard;