// ============================================================================
// --- AUTH REMOVED / PROFILE & DIGITAL CARD POPULATOR ---
// ============================================================================

// Authentication and license validation have been removed.
// These variables remain only for compatibility with the existing profile UI
// and canvas code that safely checks them.
let currentUser = null;
let currentLicenseDoc = null;

// ============================================================================
// --- PROFILE MODAL & DIGITAL CARD POPULATOR ---
// ============================================================================

const btnOpenProfile = document.getElementById('btnOpenProfile');
const btnAppExit = document.getElementById('btnAppExit');
const profileModal = document.getElementById('profileModal');
const closeProfileModal = document.getElementById('closeProfileModal');
const cardFlipScene = document.getElementById('cardFlipScene');

const cardProfileNum = document.getElementById('cardProfileNum');
const cardHolderName = document.getElementById('cardHolderName');
const cardExpiryDate = document.getElementById('cardExpiryDate');

// --- PROFILE CARD POPULATOR (UPDATED FOR REAL LICENSE & USER DATA) ---
function populateProfileCard() {
  if (currentUser) {
    const namePart = currentUser.displayName || currentUser.email.split('@')[0];
    if (cardHolderName) cardHolderName.textContent = namePart;
  }

  if (currentLicenseDoc) {
    if (currentLicenseDoc.activeCode) {
      let code = currentLicenseDoc.activeCode.replace(/[^A-Z0-9]/g, '');
      if (code.length >= 16) {
        if (cardProfileNum) cardProfileNum.textContent = `${code.substr(0,4)} ${code.substr(4,4)} ${code.substr(8,4)} ${code.substr(12,4)}`;
      } else {
        if (cardProfileNum) cardProfileNum.textContent = code.padEnd(16, '0').match(/.{1,4}/g).join(' ');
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

const openProfileHandler = (e) => {
  e.stopPropagation();
  document.getElementById('mainMenuDropdown')?.classList.add('hidden');
  populateProfileCard();
  if (profileModal) {
    profileModal.classList.remove('hidden');
    profileModal.style.display = 'flex';
  }
};

btnOpenProfile?.addEventListener('click', openProfileHandler);
document.getElementById('menuItemProfile')?.addEventListener('click', openProfileHandler);

closeProfileModal?.addEventListener('click', () => {
  profileModal.classList.add('hidden');
  profileModal.style.display = 'none';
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



