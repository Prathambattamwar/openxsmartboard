// ============================================================================
// --- LOCAL PROFILE MODAL & DIGITAL CARD (NO AUTHENTICATION) ---
// ============================================================================

const btnOpenProfile = document.getElementById('btnOpenProfile');
const btnAppExit = document.getElementById('btnAppExit');
const profileModal = document.getElementById('profileModal');
const closeProfileModal = document.getElementById('closeProfileModal');
const cardFlipScene = document.getElementById('cardFlipScene');

const cardProfileNum = document.getElementById('cardProfileNum');
const cardHolderName = document.getElementById('cardHolderName');
const cardExpiryDate = document.getElementById('cardExpiryDate');

function getLocalProfileId() {
  const storageKey = 'openx_local_profile_id';
  let id = localStorage.getItem(storageKey);

  if (!id) {
    const source =
      (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
        ? globalThis.crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;

    id = source.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16).padEnd(16, '0');
    localStorage.setItem(storageKey, id);
  }

  return id;
}

function populateProfileCard() {
  const localName = localStorage.getItem('openx_profile_name') || 'OPENX USER';
  const profileId = getLocalProfileId();

  if (cardHolderName) {
    cardHolderName.textContent = localName.slice(0, 32).toUpperCase();
  }

  if (cardProfileNum) {
    cardProfileNum.textContent = profileId.match(/.{1,4}/g).join(' ');
  }

  if (cardExpiryDate) {
    cardExpiryDate.textContent = 'LOCAL';
  }
}

const openProfileHandler = (e) => {
  e?.stopPropagation?.();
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

