// ============================================================================
// PROFILE MODAL — AUTH-FREE LOCAL PROFILE
// ============================================================================

const btnOpenProfile = document.getElementById('btnOpenProfile');
const btnAppExit = document.getElementById('btnAppExit');
const profileModal = document.getElementById('profileModal');
const closeProfileModal = document.getElementById('closeProfileModal');

const cardFlipScene = document.getElementById('cardFlipScene');
const cardProfileNum = document.getElementById('cardProfileNum');
const cardHolderName = document.getElementById('cardHolderName');
const cardExpiryDate = document.getElementById('cardExpiryDate');

function populateProfileCard() {
  // Authentication/licensing has been removed. Keep the card functional
  // using a local display name and the existing card placeholders.
  const savedName = localStorage.getItem('openx_profile_name') || 'OpenX User';
  if (cardHolderName) cardHolderName.textContent = savedName;

  if (cardProfileNum && !cardProfileNum.textContent.trim()) {
    cardProfileNum.textContent = '8920 4112 0098 7654';
  }

  if (cardExpiryDate && !cardExpiryDate.textContent.trim()) {
    cardExpiryDate.textContent = '12/28';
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

