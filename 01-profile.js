// ============================================================================
// OPENX NO-AUTH SPLIT RUNTIME
// No-auth runtime.
// Chunks preserve original execution order and shared lexical scope.
// ============================================================================

// ============================================================================
// --- PROFILE MODAL & DIGITAL CARD POPULATOR ---
// ============================================================================

const btnOpenProfile = document.getElementById('btnOpenProfile');
const btnAppExit = document.getElementById('btnAppExit');
const profileModal = document.getElementById('profileModal');
const closeProfileModal = document.getElementById('closeProfileModal');
const cardFlipScene = document.getElementById('cardFlipScene');
const modalLogoutBtn = document.getElementById('modalLogoutBtn');

const cardProfileNum = document.getElementById('cardProfileNum');
const cardHolderName = document.getElementById('cardHolderName');
const cardExpiryDate = document.getElementById('cardExpiryDate');

// --- PROFILE CARD POPULATOR (UPDATED FOR REAL LICENSE & USER DATA) ---
function populateProfileCard() {
  const namePart = localStorage.getItem('openx_profile_name') || 'OpenX User';
  if (cardHolderName) cardHolderName.textContent = namePart;
  if (cardProfileNum) cardProfileNum.textContent = 'OPEN X SMARTBOARD';
  if (cardExpiryDate) cardExpiryDate.textContent = '—';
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

modalLogoutBtn?.addEventListener('click', () => {
  profileModal?.classList.add('hidden');
  if (profileModal) profileModal.style.display = 'none';
});

