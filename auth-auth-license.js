// OpenX Smartboard — Authentication & license session (classic script)
(() => {
  const fb = window.OpenXFirebase;
  if (!fb) throw new Error('OpenXFirebase is not initialized.');
  const { auth, db, provider, signInWithPopup, onAuthStateChanged, signOut,
    getDocs, updateDoc, doc, collection, query, where, onSnapshot } = fb;

  const authOverlay = document.getElementById('authOverlay');
  const authStepLogin = document.getElementById('authStepLogin');
  const authStepKey = document.getElementById('authStepKey');
  const authLoading = document.getElementById('authLoading');
  const btnGoogleLogin = document.getElementById('btnGoogleLogin');
  const btnLogout = document.getElementById('btnLogout');

  window.currentUser = null;
  window.currentLicenseDoc = null;
  let keyUnsubscribeListener = null;

  let myDeviceId = localStorage.getItem('smartboard_device_id');
  if (!myDeviceId) {
    myDeviceId = 'DEV_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    localStorage.setItem('smartboard_device_id', myDeviceId);
  }
  window.openxDeviceId = myDeviceId;

  function showLoading(show, text = 'Processing...') {
    if (!authLoading) return;
    if (show) {
      authLoading.classList.remove('hidden');
      document.getElementById('authLoadingText')?.replaceChildren(document.createTextNode(text));
      authStepLogin?.classList.add('hidden');
      authStepKey?.classList.add('hidden');
    } else {
      authLoading.classList.add('hidden');
    }
  }
  window.showOpenXAuthLoading = showLoading;

  function showError(msg) {
    const sm = document.getElementById('statusMessage');
    if (sm) {
      sm.textContent = msg;
      sm.className = 'status-message error';
    } else {
      alert(msg);
    }
  }
  window.showOpenXAuthError = showError;

  function requestUnlock() {
    if (typeof window.unlockApp === 'function') return window.unlockApp();
    window.__openxPendingUnlock = true;
  }

  async function verifyAndClaimKey(key, user) {
    try {
      const q = query(collection(db, 'users'), where('activeCode', '==', key));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        showError('Invalid license key. Please check and try again.');
        return false;
      }

      const docSnap = querySnapshot.docs[0];
      const keyDocId = docSnap.id;
      const licenseData = docSnap.data();
      const now = Date.now();

      if (licenseData.startsAt && now < licenseData.startsAt) {
        showError('This key is not active yet.');
        return false;
      }
      if (licenseData.expiresAt && now > licenseData.expiresAt) {
        showError('This license key has expired.');
        return false;
      }

      window.currentLicenseDoc = { id: keyDocId, ...licenseData };

      if (!licenseData.claimedByEmail) {
        await updateDoc(doc(db, 'users', keyDocId), {
          claimedByEmail: user.email,
          currentDeviceId: myDeviceId
        });
      } else if (licenseData.claimedByEmail !== user.email) {
        showError('This key has already been claimed by a different Google account.');
        return false;
      } else {
        await updateDoc(doc(db, 'users', keyDocId), { currentDeviceId: myDeviceId });
      }

      listenToKeySession(keyDocId);
      return true;
    } catch (error) {
      console.error('Database error:', error);
      showError('Network error. Please try again.');
      return false;
    }
  }

  function listenToKeySession(keyDocId) {
    if (keyUnsubscribeListener) keyUnsubscribeListener();
    keyUnsubscribeListener = onSnapshot(doc(db, 'users', keyDocId), (docSnap) => {
      if (!docSnap.exists()) {
        lockAppDueToSession('Your access key has been revoked by the admin.');
        return;
      }
      const data = docSnap.data();
      window.currentLicenseDoc = { id: keyDocId, ...data };
      const now = Date.now();
      if (data.expiresAt && now > data.expiresAt) {
        lockAppDueToSession('Your key license has expired.');
        return;
      }
      if (data.claimedByEmail && data.claimedByEmail !== window.currentUser?.email) {
        lockAppDueToSession('Key ownership has been modified.');
        return;
      }
      if (data.currentDeviceId && data.currentDeviceId !== myDeviceId) {
        lockAppDueToSession('Logged out: This key was used to log in on another device.');
      }
    });
  }
  window.listenToOpenXKeySession = listenToKeySession;

  function lockAppDueToSession(reason) {
    if (keyUnsubscribeListener) {
      keyUnsubscribeListener();
      keyUnsubscribeListener = null;
    }
    localStorage.removeItem('smartboard_access_key');
    document.body.classList.remove('openx-unlocked');
    if (authOverlay) authOverlay.style.display = 'flex';
    showLoading(false);
    authStepKey?.classList.remove('hidden');
    showError(reason);
  }
  window.lockOpenXSession = lockAppDueToSession;

  window.verifyAndClaimKey = verifyAndClaimKey;

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      window.currentUser = user;
      authStepLogin?.classList.add('hidden');
      btnLogout?.classList.remove('hidden');

      const savedKey = localStorage.getItem('smartboard_access_key');
      if (savedKey) {
        showLoading(true, 'Verifying license session...');
        const isValid = await verifyAndClaimKey(savedKey, user);
        if (isValid) requestUnlock();
        else {
          localStorage.removeItem('smartboard_access_key');
          showLoading(false);
          authStepKey?.classList.remove('hidden');
        }
      } else {
        showLoading(false);
        authStepKey?.classList.remove('hidden');
      }
    } else {
      window.currentUser = null;
      document.body.classList.remove('openx-unlocked');
      showLoading(false);
      authStepKey?.classList.add('hidden');
      btnLogout?.classList.add('hidden');
      authStepLogin?.classList.remove('hidden');
      if (keyUnsubscribeListener) {
        keyUnsubscribeListener();
        keyUnsubscribeListener = null;
      }
    }
  });

  btnGoogleLogin?.addEventListener('click', () => {
    showLoading(true, 'Authenticating with Google...');
    signInWithPopup(auth, provider).catch((error) => {
      console.error('Auth error:', error);
      showLoading(false);
      authStepLogin?.classList.remove('hidden');
      alert('Authentication failed: ' + error.message);
    });
  });

  btnLogout?.addEventListener('click', () => {
    if (keyUnsubscribeListener) {
      keyUnsubscribeListener();
      keyUnsubscribeListener = null;
    }
    localStorage.removeItem('smartboard_access_key');
    signOut(auth);
  });
})();
