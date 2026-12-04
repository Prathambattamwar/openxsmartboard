    // --- FIREBASE AUTHENTICATION & LICENSE VALIDATION ---
    import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
    import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
    import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

    // --- GOOGLE HANDWRITING API TEXT PEN OCR ---
    let pendingOCRStrokes = [];
    let ocrTimeout = null;
    let textPenProcessing = false;

    async function processTextPen() {
      if (textPenProcessing || pendingOCRStrokes.length === 0) return;

      const strokesToProcess = pendingOCRStrokes.splice(0);
      const validStrokes = strokesToProcess.filter(
        stroke => stroke && Array.isArray(stroke.points) && stroke.points.length > 0
      );
      if (!validStrokes.length) return;

      let minX = Infinity, minY = Infinity;
      let maxX = -Infinity, maxY = -Infinity;

      const ink = validStrokes.map(stroke => {
        const xs = [], ys = [], ts = [];
        stroke.points.forEach((point, index) => {
          const x = Number(point.x);
          const y = Number(point.y);
          if (!Number.isFinite(x) || !Number.isFinite(y)) return;
          xs.push(Math.round(x));
          ys.push(Math.round(y));
          ts.push(index * 20);
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        });
        return [xs, ys, ts];
      }).filter(stroke => stroke[0].length > 0);

      if (!ink.length || !Number.isFinite(minX) || !Number.isFinite(minY)) return;

      const padding = 20;
      const textX = Math.max(0, minX - padding);
      const textY = Math.max(0, minY - padding);
      const width = Math.max(1, maxX - minX + padding * 2);
      const height = Math.max(1, maxY - minY + padding * 2);

      const payload = {
        app_version: 0.4,
        api_level: '537.36',
        device: navigator.userAgent || 'Mozilla/5.0',
        input_type: 0,
        options: 'enable_pre_space',
        requests: [{
          writing_guide: {
            writing_area: {
              width: Math.max(1, canvas.width),
              height: Math.max(1, canvas.height)
            }
          },
          pre_context: '',
          max_num_results: 1,
          max_completions: 0,
          language: (() => {
            const langSelect = document.getElementById('textPenInputLang');
            return langSelect ? langSelect.value : 'en';
          })(),
          ink
        }]
      };

      textPenProcessing = true;
      try {
        const response = await fetch(
          'https://www.google.com/inputtools/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }
        );
        if (!response.ok) throw new Error(`Google Handwriting API HTTP ${response.status}`);

        const result = await response.json();
        const recognizedText = result?.[0] === 'SUCCESS'
          ? result?.[1]?.[0]?.[1]?.[0]
          : '';

        if (typeof recognizedText !== 'string' || !recognizedText.trim()) return;

        const text = recognizedText.trim();
        shapes = shapes.filter(shape => !validStrokes.includes(shape));

        // 1. Original handwriting ka exact area calculate karein
        const originalWidth = maxX - minX;
        const originalHeight = Math.max(16, maxY - minY); 
        
        const newTextHeight = Math.max(18, Math.min(72, originalHeight * 0.75));
        const size = newTextHeight / 5;
        const exactInsideX = minX;
        const exactInsideY = minY + (originalHeight - newTextHeight) / 2;

        shapes.push({
          tool: 'text',
          text,
          x: exactInsideX, 
          y: exactInsideY,
          color: validStrokes[0].color || '#000000',
          size: size,
          w: newTextHeight * 3, // rough width
          h: newTextHeight
        });

        saveState();
        redrawBoard();
    } catch (error) {
        console.error('Smartboard Text Pen recognition failed:', error);
        // Restore strokes if recognition fails so the user's handwriting is not lost.
        pendingOCRStrokes.unshift(...validStrokes);
      } finally {
        textPenProcessing = false; // <--- YEH LINE ZAROORI HAI, varna text pen dobara nahi chalega
        if (pendingOCRStrokes.length) {
          clearTimeout(ocrTimeout);
          // Timeout increased to 2.5 seconds
          ocrTimeout = setTimeout(processTextPen, 2500);
        }
      }
    }

    // --- FORMULA PEN RECOGNITION (EXACT POSITION + MATH SYMBOLS) ---
    let pendingFormulaStrokes = [];
    let formulaTimeout = null;
    let formulaPenProcessing = false;

    async function processFormulaPen() {
      if (formulaPenProcessing || pendingFormulaStrokes.length === 0) return;

      const strokesToProcess = pendingFormulaStrokes.splice(0);
      const validStrokes = strokesToProcess.filter(
        stroke => stroke && Array.isArray(stroke.points) && stroke.points.length > 0
      );
      if (!validStrokes.length) return;

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      validStrokes.forEach(stroke => {
        stroke.points.forEach(pt => {
          if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return;
          minX = Math.min(minX, pt.x);
          minY = Math.min(minY, pt.y);
          maxX = Math.max(maxX, pt.x);
          maxY = Math.max(maxY, pt.y);
        });
      });
      if (!Number.isFinite(minX) || !Number.isFinite(minY)) return;

      // Render only the handwritten formula strokes onto a crisp offscreen canvas
      const pad = 24;
      const cropW = Math.max(60, Math.ceil(maxX - minX + pad * 2));
      const cropH = Math.max(60, Math.ceil(maxY - minY + pad * 2));
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = cropW;
      tempCanvas.height = cropH;
      const tCtx = tempCanvas.getContext('2d');

      tCtx.fillStyle = '#ffffff';
      tCtx.fillRect(0, 0, cropW, cropH);
      tCtx.strokeStyle = '#000000';
      tCtx.lineCap = 'round';
      tCtx.lineJoin = 'round';

      validStrokes.forEach(stroke => {
        const pts = stroke.points;
        tCtx.lineWidth = Math.max(3, stroke.size || 3);
        tCtx.beginPath();
        tCtx.moveTo(pts[0].x - minX + pad, pts[0].y - minY + pad);
        for (let i = 1; i < pts.length; i++) {
          tCtx.lineTo(pts[i].x - minX + pad, pts[i].y - minY + pad);
        }
        tCtx.stroke();
      });

      const image = tempCanvas.toDataURL('image/png');
      formulaPenProcessing = true;

      try {
        const response = await fetch('https://api.openclase.com/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image,
            prompt: 'Transcribe this handwritten math formula into clean, single-line Unicode math notation using proper symbols (², ³, ⁿ, √, ∫, ∑, π, θ, α, β, ÷, ×, ±, ≤, ≥, ≠, ∞, →). Return ONLY the formula text with no explanation, no markdown, and no LaTeX backslashes.'
          })
        });

        if (!response.ok) throw new Error(`Formula OCR HTTP ${response.status}`);

        // Read SSE stream from /api/analyze
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let fullText = '';
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let boundary = buffer.indexOf('\n');
          while (boundary !== -1) {
            const line = buffer.slice(0, boundary).trim();
            buffer = buffer.slice(boundary + 1);
            boundary = buffer.indexOf('\n');
            if (!line.startsWith('data: ')) continue;
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') continue;
            try {
              const parsed = JSON.parse(dataStr);
              const token = parsed.choices?.[0]?.delta?.content || '';
              if (token) fullText += token;
            } catch (_) {}
          }
        }

        const formulaText = fullText.replace(/[`$*]/g, '').trim();
        if (!formulaText) return;

        // Remove original handwritten strokes
        shapes = shapes.filter(shape => !validStrokes.includes(shape));

        // Exact position math: match redrawBoard()'s `y + size * 4` baseline
        const originalHeight = Math.max(24, maxY - minY);
        const targetFontSize = Math.max(18, Math.min(72, originalHeight * 0.75));
        const size = targetFontSize / 5;

        ctx.save();
        ctx.font = `${Math.max(14, size * 5)}px sans-serif`;
        const measuredWidth = Math.max(24, ctx.measureText(formulaText).width);
        ctx.restore();

        const exactX = minX;
        const exactY = minY + (originalHeight - targetFontSize) / 2;

        shapes.push({
          tool: 'text',
          text: formulaText,
          x: exactX,
          y: exactY,
          color: validStrokes[0].color || currentColor || '#ffffff',
          size: size,
          w: measuredWidth,
          h: targetFontSize
        });

        saveState();
        syncCurrentPage();
        redrawBoard();
      } catch (error) {
        console.error('Formula Pen recognition failed:', error);
        pendingFormulaStrokes.unshift(...validStrokes);
      } finally {
        formulaPenProcessing = false;
        if (pendingFormulaStrokes.length) {
          clearTimeout(formulaTimeout);
          formulaTimeout = setTimeout(processFormulaPen, 1800);
        }
      }
    }

    const firebaseConfig = {
      apiKey: "AIzaSyBo1BSDC-5om7ekOilj8QEH7OTbfRU0dY4",
      authDomain: "openx-smartboard-352af.firebaseapp.com",
      databaseURL: "https://openx-smartboard-352af-default-rtdb.firebaseio.com",
      projectId: "openx-smartboard-352af",
      storageBucket: "openx-smartboard-352af.firebasestorage.app",
      messagingSenderId: "36487598722",
      appId: "1:36487598722:web:05fb94e4b789c415d99a9b",
      measurementId: "G-S9LQVHB153"
    };

    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);
    const provider = new GoogleAuthProvider();

    // Device Identification Logic
    let myDeviceId = localStorage.getItem('smartboard_device_id');
    if (!myDeviceId) {
      myDeviceId = 'DEV_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
      localStorage.setItem('smartboard_device_id', myDeviceId);
    }

    // UI Elements for Auth
    const authOverlay = document.getElementById('authOverlay');
    const authStepLogin = document.getElementById('authStepLogin');
    const authStepKey = document.getElementById('authStepKey');
    const authLoading = document.getElementById('authLoading');
    const btnGoogleLogin = document.getElementById('btnGoogleLogin');
    const btnLogout = document.getElementById('btnLogout');

    let currentUser = null;
    let keyUnsubscribeListener = null;
    let currentLicenseDoc = null; // Stores active license info for the digital card
    let lastLicenseVerificationFailure = null;

    // Offline authorization cache: Firebase is authoritative whenever online.
    // Offline access is limited to 7 days from the last successful server check.
    const OFFLINE_LICENSE_CACHE_KEY = 'openx_offline_license_v1';
    const OFFLINE_LICENSE_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

    function saveOfflineLicenseCache(key, user, keyDocId, licenseData) {
      try {
        localStorage.setItem(OFFLINE_LICENSE_CACHE_KEY, JSON.stringify({
          key,
          uid: user.uid,
          email: user.email || '',
          deviceId: myDeviceId,
          licenseDocId: keyDocId,
          startsAt: Number(licenseData.startsAt || 0),
          expiresAt: Number(licenseData.expiresAt || 0),
          verifiedAt: Date.now()
        }));
      } catch (error) {
        console.warn('Could not save OptenX offline license cache:', error);
      }
    }

    function readOfflineLicenseCache(key, user) {
      try {
        const raw = localStorage.getItem(OFFLINE_LICENSE_CACHE_KEY);
        if (!raw) return null;
        const record = JSON.parse(raw);
        const now = Date.now();
        if (!record || record.key !== key || record.uid !== user.uid ||
            record.email !== (user.email || '') || record.deviceId !== myDeviceId ||
            !record.licenseDocId || !Number.isFinite(record.verifiedAt)) return null;
        if (now - record.verifiedAt > OFFLINE_LICENSE_GRACE_MS) return null;
        if (record.startsAt && now < record.startsAt) return null;
        if (record.expiresAt && now >= record.expiresAt) return null;
        return record;
      } catch (error) {
        console.warn('Could not read OptenX offline license cache:', error);
        return null;
      }
    }

    function unlockFromOfflineLicense(key, user) {
      const cached = readOfflineLicenseCache(key, user);
      if (!cached) return false;
      currentLicenseDoc = {
        id: cached.licenseDocId,
        startsAt: cached.startsAt || null,
        expiresAt: cached.expiresAt || null,
        claimedByEmail: cached.email,
        currentDeviceId: cached.deviceId,
        offlineAuthorized: true
      };
      showLoading(false);
      unlockApp();
      return true;
    }

    function showLoading(show, text = 'Processing...') {
      if (show) {
        authLoading.classList.remove('hidden');
        document.getElementById('authLoadingText').innerText = text;
        authStepLogin.classList.add('hidden');
        authStepKey.classList.add('hidden');
      } else {
        authLoading.classList.add('hidden');
      }
    }

    function showError(msg) {
      const sm = document.getElementById('statusMessage');
      if (sm) {
        sm.textContent = msg;
        sm.className = "status-message error";
      } else {
        alert(msg);
      }
    }

    // Check Auth State
   const OTP_SESSION_STORAGE_KEY = 'openx_otp_user_v1';
    const OTP_API_URL = 'https://api.openclase.com/api/send-otp';
    let pendingOtpRecord = null;

    async function findLinkedLicenseByEmail(email) {
      if (!email) return null;
      const normalized = email.trim().toLowerCase();
      try {
        let q = query(collection(db, "users"), where("claimedByEmail", "==", normalized));
        let snap = await getDocs(q);
        if (!snap.empty) return snap.docs[0].data().activeCode || null;

        if (email.trim() !== normalized) {
          q = query(collection(db, "users"), where("claimedByEmail", "==", email.trim()));
          snap = await getDocs(q);
          if (!snap.empty) return snap.docs[0].data().activeCode || null;
        }
      } catch (err) {
        console.warn("Linked license lookup failed:", err);
      }
      return null;
    }

    async function handleAuthenticatedUser(user) {
      currentUser = user;
      authStepLogin.classList.add('hidden');
      btnLogout.classList.remove('hidden');

      let savedKey = localStorage.getItem('smartboard_access_key');

      // If no local key is cached, check if this account already owns a linked key in Firestore
      if (!savedKey && navigator.onLine) {
        showLoading(true, 'Checking linked license...');
        const linkedKey = await findLinkedLicenseByEmail(user.email);
        if (linkedKey) {
          savedKey = linkedKey;
          localStorage.setItem('smartboard_access_key', linkedKey);
        }
      }

      if (savedKey && !navigator.onLine) {
        if (unlockFromOfflineLicense(savedKey, user)) return;
        showLoading(false);
        authStepKey.classList.remove('hidden');
        showError('Offline license verification is unavailable or its 7-day offline window has ended. Connect to the internet to verify your license.');
        return;
      }

      if (savedKey) {
        showLoading(true, 'Verifying license session...');
        const isValid = await verifyAndClaimKey(savedKey, user);
        if (isValid) {
          unlockApp();
        } else if (lastLicenseVerificationFailure === 'network' && unlockFromOfflineLicense(savedKey, user)) {
          // Offline fallback succeeded
        } else {
          localStorage.removeItem('smartboard_access_key');
          showLoading(false);
          authStepKey.classList.remove('hidden');
        }
      } else {
        showLoading(false);
        authStepKey.classList.remove('hidden');
      }
    }

    function resetToLoginScreen() {
      currentUser = null;
      document.body.classList.remove('openx-unlocked');
      authOverlay.style.display = 'flex';
      showLoading(false);
      authStepKey.classList.add('hidden');
      btnLogout.classList.add('hidden');
      authStepLogin.classList.remove('hidden');
      if (keyUnsubscribeListener) {
        keyUnsubscribeListener();
        keyUnsubscribeListener = null;
      }
    }

    // Check Auth State (supports both Firebase Google Auth and Email OTP session)
    onAuthStateChanged(auth, async (user) => {
      // 1. Real Google Sign-In
      if (user && !user.isAnonymous) {
        localStorage.removeItem(OTP_SESSION_STORAGE_KEY);
        await handleAuthenticatedUser(user);
        return;
      }

      // 2. Email OTP Sign-In (backed by Firebase Anonymous Auth)
      const rawOtpUser = localStorage.getItem(OTP_SESSION_STORAGE_KEY);
      if (rawOtpUser) {
        try {
          const otpUser = JSON.parse(rawOtpUser);
          if (otpUser?.email) {
            if (!user) {
              await signInAnonymously(auth);
              return; // onAuthStateChanged will re-fire with the anonymous user
            }
            otpUser.uid = user.uid;
            await handleAuthenticatedUser(otpUser);
            return;
          }
        } catch (_) {
          localStorage.removeItem(OTP_SESSION_STORAGE_KEY);
        }
      }

      resetToLoginScreen();
    });

    // Email OTP Login Handlers
    const otpEmailInput = document.getElementById('otpEmailInput');
    const btnSendOtp = document.getElementById('btnSendOtp');
    const otpVerifyGroup = document.getElementById('otpVerifyGroup');
    const otpCodeInput = document.getElementById('otpCodeInput');
    const btnVerifyOtp = document.getElementById('btnVerifyOtp');
    const otpStatusMsg = document.getElementById('otpStatusMsg');

    btnSendOtp?.addEventListener('click', async () => {
      const email = (otpEmailInput?.value || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (otpStatusMsg) { otpStatusMsg.textContent = 'Please enter a valid email address.'; otpStatusMsg.style.color = '#f87171'; }
        return;
      }

      const otp = String(Math.floor(100000 + Math.random() * 900000));
      btnSendOtp.disabled = true;
      btnSendOtp.textContent = 'Sending OTP...';
      if (otpStatusMsg) { otpStatusMsg.textContent = ''; }

      try {
        const res = await fetch(OTP_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp })
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Failed to send OTP');

        pendingOtpRecord = { email, otp, expiresAt: Date.now() + 5 * 60 * 1000 };
        otpVerifyGroup?.classList.remove('hidden');
        otpCodeInput?.focus();
        if (otpStatusMsg) { otpStatusMsg.textContent = `OTP sent to ${email}. Valid for 5 minutes.`; otpStatusMsg.style.color = '#4ade80'; }
        btnSendOtp.textContent = 'Resend OTP';
      } catch (err) {
        if (otpStatusMsg) { otpStatusMsg.textContent = err.message || 'Could not send OTP. Try again.'; otpStatusMsg.style.color = '#f87171'; }
        btnSendOtp.textContent = 'Send OTP to Email';
      } finally {
        btnSendOtp.disabled = false;
      }
    });

    btnVerifyOtp?.addEventListener('click', async () => {
      const enteredOtp = (otpCodeInput?.value || '').trim();
      if (!pendingOtpRecord) {
        if (otpStatusMsg) { otpStatusMsg.textContent = 'Please request an OTP first.'; otpStatusMsg.style.color = '#f87171'; }
        return;
      }
      if (Date.now() > pendingOtpRecord.expiresAt) {
        pendingOtpRecord = null;
        if (otpStatusMsg) { otpStatusMsg.textContent = 'OTP expired. Please request a new one.'; otpStatusMsg.style.color = '#f87171'; }
        return;
      }
      if (enteredOtp !== pendingOtpRecord.otp) {
        if (otpStatusMsg) { otpStatusMsg.textContent = 'Incorrect OTP. Please try again.'; otpStatusMsg.style.color = '#f87171'; }
        return;
      }

      const email = pendingOtpRecord.email;
      pendingOtpRecord = null;
      btnVerifyOtp.disabled = true;
      btnVerifyOtp.textContent = 'Verifying...';
      try {
        const cred = await signInAnonymously(auth);
        const otpUser = {
          uid: cred.user.uid,
          email,
          displayName: email.split('@')[0],
          authMethod: 'otp'
        };
        localStorage.setItem(OTP_SESSION_STORAGE_KEY, JSON.stringify(otpUser));
        if (otpStatusMsg) otpStatusMsg.textContent = '';
        if (otpCodeInput) otpCodeInput.value = '';
        otpVerifyGroup?.classList.add('hidden');
        await handleAuthenticatedUser(otpUser);
      } catch (err) {
        console.error('Anonymous auth failed:', err);
        if (otpStatusMsg) {
          otpStatusMsg.textContent = 'Auth error: Enable Anonymous Sign-In in Firebase Console.';
          otpStatusMsg.style.color = '#f87171';
        }
      } finally {
        btnVerifyOtp.disabled = false;
        btnVerifyOtp.textContent = 'Verify OTP & Continue';
      }
    });


    // Refresh the authoritative server license as soon as connectivity returns.
    window.addEventListener('online', async () => {
      const savedKey = localStorage.getItem('smartboard_access_key');
      if (!currentUser || !savedKey) return;
      const wasUnlocked = document.body.classList.contains('openx-unlocked');
      const isValid = await verifyAndClaimKey(savedKey, currentUser);
      if (isValid) {
        unlockApp();
      } else if (wasUnlocked && lastLicenseVerificationFailure !== 'network') {
        lockAppDueToSession('The server no longer validates this license.');
      } else if (wasUnlocked && !readOfflineLicenseCache(savedKey, currentUser)) {
        lockAppDueToSession('Could not refresh the license. Connect to the internet to continue.');
      }
    });

    // Check expiry/grace when returning to the app, even if it remained open offline.
    window.addEventListener('focus', () => {
      const savedKey = localStorage.getItem('smartboard_access_key');
      if (!savedKey || !currentUser || !document.body.classList.contains('openx-unlocked')) return;
      if (!readOfflineLicenseCache(savedKey, currentUser)) {
        lockAppDueToSession('Offline license verification window ended or the license expired. Connect to the internet to verify.');
      }
    });

    setInterval(() => {
      const savedKey = localStorage.getItem('smartboard_access_key');
      if (!savedKey || !currentUser || !document.body.classList.contains('openx-unlocked')) return;
      if (!readOfflineLicenseCache(savedKey, currentUser)) {
        lockAppDueToSession('Offline license verification window ended or the license expired. Connect to the internet to verify.');
      }
    }, 60 * 1000);

    // Google Login Event
    btnGoogleLogin?.addEventListener('click', () => {
      showLoading(true, 'Authenticating with Google...');
      signInWithPopup(auth, provider).catch((error) => {
        console.error("Auth error:", error);
        showLoading(false);
        authStepLogin.classList.remove('hidden');
        alert("Authentication failed: " + error.message);
      });
    });

    // Logout Event
    btnLogout?.addEventListener('click', () => {
      localStorage.removeItem('smartboard_access_key');
      localStorage.removeItem(OFFLINE_LICENSE_CACHE_KEY);
      localStorage.removeItem(OTP_SESSION_STORAGE_KEY);
      signOut(auth).catch(() => {});
      resetToLoginScreen();
    });

    // First-Come First-Serve Claim & Active Session Enforcement
    async function verifyAndClaimKey(key, user) {
      lastLicenseVerificationFailure = null;
      try {
        const q = query(collection(db, "users"), where("activeCode", "==", key));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
          lastLicenseVerificationFailure = 'invalid';
          showError("Invalid license key. Please check and try again.");
          return false;
        }

        const docSnap = querySnapshot.docs[0];
        const keyDocId = docSnap.id;
        const licenseData = docSnap.data();
        const now = Date.now();

        if (licenseData.startsAt && now < licenseData.startsAt) {
          lastLicenseVerificationFailure = 'not-active';
          showError("This key is not active yet.");
          return false;
        }

        if (licenseData.expiresAt && now > licenseData.expiresAt) {
          lastLicenseVerificationFailure = 'expired';
          showError("This license key has expired.");
          return false;
        }

        currentLicenseDoc = { id: keyDocId, ...licenseData };

        // First-Come First-Serve Claiming Logic
        const userEmail = (user.email || '').trim().toLowerCase();
    const claimedEmail = (licenseData.claimedByEmail || '').trim().toLowerCase();

    if (!claimedEmail) {
      await updateDoc(doc(db, "users", keyDocId), {
        claimedByEmail: userEmail,
        currentDeviceId: myDeviceId
      });
    } else if (claimedEmail !== userEmail) {
      lastLicenseVerificationFailure = 'ownership';
      showError("This key has already been claimed by a different account.");
      return false;
    } else {
      await updateDoc(doc(db, "users", keyDocId), {
        currentDeviceId: myDeviceId
      });
    }

        saveOfflineLicenseCache(key, user, keyDocId, licenseData);
        listenToKeySession(keyDocId);
        return true;
      } catch (error) {
        lastLicenseVerificationFailure = 'network';
        console.error("Database error:", error);
        showError("Network error. Please try again.");
        return false;
      }
    }

    // Real-Time Listener for Concurrent Session Eviction
    function listenToKeySession(keyDocId) {
      if (keyUnsubscribeListener) keyUnsubscribeListener();

      keyUnsubscribeListener = onSnapshot(doc(db, "users", keyDocId), (docSnap) => {
        // Cached Firestore snapshots cannot prove current server revocation state.
        if (docSnap.metadata?.fromCache) return;
        if (!docSnap.exists()) {
          lockAppDueToSession("Your access key has been revoked by the admin.");
          return;
        }

        const data = docSnap.data();
        currentLicenseDoc = { id: keyDocId, ...data };
        const now = Date.now();

        if (data.expiresAt && now > data.expiresAt) {
          lockAppDueToSession("Your key license has expired.");
          return;
        }

        if (data.claimedByEmail && data.claimedByEmail.toLowerCase() !== (currentUser?.email || '').toLowerCase()) {
      lockAppDueToSession("Key ownership has been modified.");
      return;
    }

        if (data.currentDeviceId && data.currentDeviceId !== myDeviceId) {
          lockAppDueToSession("Logged out: This key was used to log in on another device.");
        }
      });
    }

    function lockAppDueToSession(reason) {
      if (keyUnsubscribeListener) {
        keyUnsubscribeListener();
        keyUnsubscribeListener = null;
      }
      localStorage.removeItem('smartboard_access_key');
      localStorage.removeItem(OFFLINE_LICENSE_CACHE_KEY);
      document.body.classList.remove('openx-unlocked');
      authOverlay.style.display = 'flex';
      showLoading(false);
      authStepKey.classList.remove('hidden');
      showError(reason);
    }

    function unlockApp() {
      // Keep the Instant hub locked/hidden until the Smartboard is actually unlocked.
      document.body.classList.add('openx-unlocked');
      authOverlay.style.display = 'none';
      handleScreenAutoAdjust();
    }

    // =======================================================
    // 2-4-4-4 ORBIT ANIMATION LOGIC
    // =======================================================
    document.addEventListener("DOMContentLoaded", () => {
      const boxes = Array.from(document.querySelectorAll(".key-box"));
      const orbitHub = document.getElementById("orbitHub");
      const orbitContainer = document.getElementById("orbitContainer");
      const keyIcon = document.getElementById("keyIcon");
      const checkIcon = document.getElementById("checkIcon");
      const submitBtn = document.getElementById("submitBtn");
      const btnText = submitBtn?.querySelector(".btn-text");
      const statusMessage = document.getElementById("statusMessage");
      const licenseForm = document.getElementById("licenseForm");
      const keyInputsContainer = document.getElementById("keyInputsContainer");

      let isVerifying = false;
      if (boxes.length > 0) boxes[0].focus();

      boxes.forEach((box, index) => {
        box.addEventListener("input", (e) => {
          const val = e.target.value.toUpperCase();
          box.value = val;
          clearErrorState();
          if (val && index < boxes.length - 1) boxes[index + 1].focus();
          checkCompletion();
        });

        box.addEventListener("keydown", (e) => {
          if (e.key === "Backspace") {
            if (!box.value && index > 0) {
              boxes[index - 1].focus();
              boxes[index - 1].value = "";
            } else {
              box.value = "";
            }
            clearErrorState();
            checkCompletion();
          } else if (e.key === "ArrowLeft" && index > 0) {
            boxes[index - 1].focus();
          } else if (e.key === "ArrowRight" && index < boxes.length - 1) {
            boxes[index + 1].focus();
          }
        });

        box.addEventListener("paste", (e) => {
          e.preventDefault();
          const raw = (e.clipboardData || window.clipboardData).getData("text").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
          if (!raw) return;
          const chars = raw.slice(0, 14).split("");
          chars.forEach((c, i) => { if (boxes[i]) boxes[i].value = c; });
          boxes[Math.min(chars.length, boxes.length - 1)].focus();
          checkCompletion();
        });
      });

    function checkCompletion() {
      const fullKey = boxes.map((b) => b.value).join("");

      if (fullKey.length === 14) {
        submitBtn.removeAttribute("disabled");
      } else {
        submitBtn.setAttribute("disabled", "true");
      }
    }

      function clearErrorState() {
        boxes.forEach((b) => b.classList.remove("error", "success", "box-ghost"));
        orbitContainer?.classList.remove("verified");
        keyIcon?.classList.remove("hidden");
        checkIcon?.classList.add("hidden");
        if (statusMessage) {
          statusMessage.textContent = "";
          statusMessage.className = "status-message";
        }
      }
    async function triggerVerification(fullKey) {
        isVerifying = true;
        submitBtn.setAttribute("disabled", "true");
        if (btnText) btnText.textContent = "Verifying Key...";

        const formattedKey = `${fullKey.slice(0, 2)}-${fullKey.slice(2, 6)}-${fullKey.slice(6, 10)}-${fullKey.slice(10, 14)}`;
        const isValid = await verifyAndClaimKey(formattedKey, currentUser);
        isVerifying = false;

        if (isValid) {
          localStorage.setItem('smartboard_access_key', formattedKey);

          boxes.forEach((b) => {
            b.classList.remove("error");
            b.classList.add("success");
          });
          keyIcon?.classList.add("hidden");
          checkIcon?.classList.remove("hidden");
          if (statusMessage) {
            statusMessage.textContent = "License activated successfully!";
            statusMessage.className = "status-message success";
          }

          setTimeout(() => unlockApp(), 700);
        } else {
          boxes.forEach((b) => {
            b.classList.remove("success");
            b.classList.add("error");
          });

          if (keyInputsContainer) {
            keyInputsContainer.classList.remove("shake");
            void keyInputsContainer.offsetWidth; // force reflow to replay shake
            keyInputsContainer.classList.add("shake");
          }

          if (btnText) btnText.textContent = "Unlock Smartboard";
          submitBtn.removeAttribute("disabled");
        }
      }

       licenseForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        const fullKey = boxes.map((b) => b.value).join("");
        if (fullKey.length === 14 && !isVerifying) triggerVerification(fullKey);
      });
    });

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

    modalLogoutBtn?.addEventListener('click', () => {
      if (confirm("Are you sure you want to log out?")) {
        localStorage.removeItem('smartboard_access_key');
        localStorage.removeItem(OFFLINE_LICENSE_CACHE_KEY);
        localStorage.removeItem(OTP_SESSION_STORAGE_KEY);
        signOut(auth).catch(() => {});
        profileModal.classList.add('hidden');
        profileModal.style.display = 'none';
        resetToLoginScreen();
      }
    });

    // ============================================================================
    // --- CANVAS & SMARTBOARD ENGINE ---
    // ============================================================================

    let PALM_ERASER_RADIUS = 50; 
    const CLUSTER_PROXIMITY_RADIUS = 75; 

    let isMultitouchEnabled = true;
    const multitouchToggle = document.getElementById('mainMultitouchToggle');
    multitouchToggle?.addEventListener('change', (e) => {
      isMultitouchEnabled = e.target.checked;
    });

    const palmSizePicker = document.getElementById('mainPalmSizePicker');
    const palmSizeDisplay = document.getElementById('mainPalmSizeDisplay');

    function setPalmEraserSize(value) {
      PALM_ERASER_RADIUS = Math.max(30, Math.min(75, parseInt(value, 10) || 50));
      [palmSizePicker].forEach(picker => {
        if (picker) picker.value = PALM_ERASER_RADIUS;
      });
      [palmSizeDisplay].forEach(display => {
        if (display) display.textContent = `${PALM_ERASER_RADIUS}px`;
      });
    }

    palmSizePicker?.addEventListener('input', (e) => setPalmEraserSize(e.target.value));
    setPalmEraserSize(50);


    const SWIPE_COLORS = ['#000000', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#ffffff'];

    let currentTool = 'pen';

    const toolColors = {
      pen: '#000000', marker: '#ef4444', highlighter: '#eab308', eraser: '#ffffff',
      glitter: '#a855f7', textpen: '#000000', chinese: '#000000', formulapen: '#000000',
      line: '#000000', rect: '#000000', square: '#000000', circle: '#000000', text: '#000000',
      triangle: '#000000', pentagon: '#000000', hexagon: '#000000', heptagon: '#000000', octagon: '#000000', nonagon: '#000000', decagon: '#000000', polygon: '#000000', diamond: '#000000', rhombus: '#000000', kite: '#000000',
      cylinder: '#000000', cube: '#000000', cuboid: '#000000', pyramid: '#000000', cone: '#000000', 'hexagonal-prism': '#000000', torus: '#000000', hemisphere: '#000000', sphere: '#000000', ellipsoid: '#000000'
    };

    const toolMaxSizes = {
      // All six stylus nibs share the requested 1–16 range.
      pen: 16, marker: 16, highlighter: 16, glitter: 16, textpen: 16, chinese: 16, formulapen: 16,
      eraser: 100,
      line: 30, rect: 30, square: 30, circle: 30, text: 30,
      triangle: 30, pentagon: 30, hexagon: 30, heptagon: 30, octagon: 30, nonagon: 30, decagon: 30, polygon: 30, diamond: 30, rhombus: 30, kite: 30, cylinder: 30, cube: 30, cuboid: 30, pyramid: 30, cone: 30, 'hexagonal-prism': 30, torus: 30, hemisphere: 30, sphere: 30, ellipsoid: 30
    };

    const toolSizes = {
      pen: 3, marker: 3, highlighter: 16, eraser: 40, glitter: 4, textpen: 3, chinese: 2, formulapen: 3,
      line: 3, rect: 3, square: 3, circle: 3, text: 3,
      triangle: 3, pentagon: 3, hexagon: 3, heptagon: 3, octagon: 3, nonagon: 3, decagon: 3, polygon: 3, diamond: 3, rhombus: 3, kite: 3, cylinder: 3, cube: 3, cuboid: 3, pyramid: 3, cone: 3, 'hexagonal-prism': 3, torus: 3, hemisphere: 3, sphere: 3, ellipsoid: 3
    };

    let currentSize = toolSizes.pen;
    let currentColor = toolColors.pen;
    let markerManuallyChanged = false;

    let currentBgColor = localStorage.getItem('smartboard_bgColor') || '#121212'; 
    let currentBgPattern = localStorage.getItem('smartboard_bgPattern') || 'grid'; 

    let shapes = []; 
    let selectedShapes = [];
    let selectedEraserLasso = null; // freehand dotted boundary for Selected Eraser
    let isDragging = false;
    let isResizing = false;
    let resizeShape = null;
    let selectionResizeState = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let lassoBox = null;

    let activeGeometryTools = [];
    let draggingGeometryTool = null;
    let unitSystem = localStorage.getItem('smartboard_unit') || 'cm'; 

    const activePointers = new Map(); 
    const activeErasers = new Map(); 

    let undoStack = [];
    let redoStack = [];

    let needsDraftRender = false;

    let pagesData = [{ shapes: [], undoStack: [], redoStack: [] }];
    let currentPageIndex = 0;

    // =======================================================
    // OPENX INFINITY CANVAS — WORLD / VIEWPORT STATE
    // Shapes are stored in world coordinates. The viewport only
    // changes how that world is displayed, so drawing never gets
    // clipped to a fixed page.
    // =======================================================
    let infinityCanvasEnabled = false;
    let infinityPanX = 0;
    let infinityPanY = 0;
    let infinityZoom = 1;
    const INFINITY_MIN_ZOOM = 0.25;
    const INFINITY_MAX_ZOOM = 4;
    let savedInfinityViewport = { x: 0, y: 0, zoom: 1 };
    const infinityPointers = new Map();
    let infinityGesture = null;

    function clampInfinityZoom(value) {
      return Math.max(INFINITY_MIN_ZOOM, Math.min(INFINITY_MAX_ZOOM, value));
    }

    function worldToScreen(x, y) {
      return {
        x: x * infinityZoom + infinityPanX,
        y: y * infinityZoom + infinityPanY
      };
    }

    function screenToWorld(clientX, clientY) {
      return {
        x: (clientX - infinityPanX) / infinityZoom,
        y: (clientY - infinityPanY) / infinityZoom
      };
    }

    function setViewportTransforms() {
      if (typeof canvas === 'undefined' || !canvas) return;
      const dpr = getEffectiveDpr();
      const z = infinityCanvasEnabled ? infinityZoom : 1;
      const px = infinityCanvasEnabled ? infinityPanX : 0;
      const py = infinityCanvasEnabled ? infinityPanY : 0;
      const tx = dpr * z;
      const ty = dpr * z;
      const dx = dpr * px;
      const dy = dpr * py;
      bgCtx?.setTransform(tx, 0, 0, ty, dx, dy);
      ctx?.setTransform(tx, 0, 0, ty, dx, dy);
      draftCtx?.setTransform(tx, 0, 0, ty, dx, dy);
    }

    function drawInfiniteBackground(targetCtx, w, h) {
      targetCtx.fillStyle = currentBgColor;
      targetCtx.fillRect(0, 0, w, h);

      let hex = currentBgColor.replace('#', '');
      if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
      const r = parseInt(hex.substring(0, 2), 16) || 255;
      const g = parseInt(hex.substring(2, 4), 16) || 255;
      const b = parseInt(hex.substring(4, 6), 16) || 255;
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      targetCtx.strokeStyle = brightness > 130 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.15)';
      targetCtx.lineWidth = 1;

      const spacing = Math.max(8, 40 * infinityZoom);
      const offsetX = ((infinityPanX % spacing) + spacing) % spacing;
      const offsetY = ((infinityPanY % spacing) + spacing) % spacing;

      targetCtx.beginPath();
      if (currentBgPattern === 'grid') {
        for (let x = offsetX; x <= w; x += spacing) {
          targetCtx.moveTo(x, 0); targetCtx.lineTo(x, h);
        }
        for (let y = offsetY; y <= h; y += spacing) {
          targetCtx.moveTo(0, y); targetCtx.lineTo(w, y);
        }
      } else if (currentBgPattern === 'lines') {
        for (let y = offsetY; y <= h; y += spacing) {
          targetCtx.moveTo(0, y); targetCtx.lineTo(w, y);
        }
      }
      targetCtx.stroke();
    }

    function updateInfinityButton() {
      const btn = document.getElementById('btnInfinityCanvas');
      if (!btn) return;
      btn.classList.toggle('active', infinityCanvasEnabled);
      btn.setAttribute('aria-pressed', String(infinityCanvasEnabled));
      btn.title = infinityCanvasEnabled ? 'Infinity Canvas: ON' : 'Infinity Canvas: OFF';
    }

    // Freeze the exact visible Infinity viewport into normal screen-space when
    // Infinity Canvas is turned OFF. This prevents the board from jumping back
    // to the original top-left/fixed-page position.
    function bakeInfinityViewportIntoFixedCanvas() {
      if (!infinityCanvasEnabled) return;

      // The renderer currently shows: screen = world * zoom + pan.
      // Normal mode shows: screen = fixed-coordinate.
      // Therefore OFF must permanently convert every world coordinate into
      // the exact screen coordinate that was visible at the moment of OFF.
      const z = Number.isFinite(infinityZoom) && infinityZoom > 0 ? infinityZoom : 1;
      const px = Number.isFinite(infinityPanX) ? infinityPanX : 0;
      const py = Number.isFinite(infinityPanY) ? infinityPanY : 0;

      const tx = x => Number.isFinite(x) ? (x * z + px) : x;
      const ty = y => Number.isFinite(y) ? (y * z + py) : y;
      const scale = v => Number.isFinite(v) ? (v * z) : v;

      const bakeShape = shape => {
        if (!shape || typeof shape !== 'object') return;

        // Point/anchor coordinates.
        ['x', 'x1', 'x2', 'cx'].forEach(key => {
          if (Number.isFinite(shape[key])) shape[key] = tx(shape[key]);
        });
        ['y', 'y1', 'y2', 'cy'].forEach(key => {
          if (Number.isFinite(shape[key])) shape[key] = ty(shape[key]);
        });

        // Size values must scale too, otherwise a zoomed stroke/shape would
        // change thickness/size when the transform is removed.
        ['w', 'h', 'radius', 'size'].forEach(key => {
          if (Number.isFinite(shape[key])) shape[key] = scale(shape[key]);
        });

        // Freehand tools store their geometry as points.
        if (Array.isArray(shape.points)) {
          shape.points.forEach(point => {
            if (!point || typeof point !== 'object') return;
            if (Number.isFinite(point.x)) point.x = tx(point.x);
            if (Number.isFinite(point.y)) point.y = ty(point.y);
          });
        }

        // Keep any nested point collections used by future/extended tools
        // visually locked to the same frozen viewport without touching angles
        // or unrelated numeric properties.
        if (Array.isArray(shape.path)) {
          shape.path.forEach(point => {
            if (!point || typeof point !== 'object') return;
            if (Number.isFinite(point.x)) point.x = tx(point.x);
            if (Number.isFinite(point.y)) point.y = ty(point.y);
          });
        }
      };

      shapes.forEach(bakeShape);

      // Old undo snapshots use world coordinates. They must not be restored
      // after OFF, otherwise the board can jump back to its pre-freeze state.
      undoStack = [];
      redoStack = [];
      saveState();
    }

    function toggleInfinityCanvas(force) {
      const next = typeof force === 'boolean' ? force : !infinityCanvasEnabled;
      if (next === infinityCanvasEnabled) return;

      if (next) {
        const page = pagesData[currentPageIndex];
        const vp = page?.infinityViewport || savedInfinityViewport;
        infinityPanX = Number.isFinite(vp?.x) ? vp.x : 0;
        infinityPanY = Number.isFinite(vp?.y) ? vp.y : 0;
        infinityZoom = clampInfinityZoom(Number.isFinite(vp?.zoom) ? vp.zoom : 1);
        infinityCanvasEnabled = true;
        document.body.classList.add('openx-infinity-canvas');
      } else {
        // IMPORTANT: do not reset to the original fixed page. First bake the
        // currently visible world viewport into screen-space, then switch the
        // renderer back to the normal fixed canvas. What the user sees at the
        // exact moment of OFF therefore stays exactly where it is.
        bakeInfinityViewportIntoFixedCanvas();

        infinityCanvasEnabled = false;
        infinityPanX = 0;
        infinityPanY = 0;
        infinityZoom = 1;
        savedInfinityViewport = { x: 0, y: 0, zoom: 1 };
        if (pagesData[currentPageIndex]) {
          pagesData[currentPageIndex].infinityViewport = { x: 0, y: 0, zoom: 1 };
          pagesData[currentPageIndex].shapes = JSON.parse(JSON.stringify(shapes));
          pagesData[currentPageIndex].undoStack = [...undoStack];
          pagesData[currentPageIndex].redoStack = [...redoStack];
        }
        document.body.classList.remove('openx-infinity-canvas');
        document.body.classList.remove('infinity-panning');
        infinityPointers.clear();
        infinityGesture = null;
      }
      updateInfinityButton();
      setViewportTransforms();
      redrawBoard();
    }

    function beginInfinityTwoFingerGesture() {
      const pts = [...infinityPointers.values()];
      if (pts.length < 2) return;
      const a = pts[0], b = pts[1];
      infinityGesture = {
        startCenterX: (a.x + b.x) / 2,
        startCenterY: (a.y + b.y) / 2,
        startDistance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        startPanX: infinityPanX,
        startPanY: infinityPanY,
        startZoom: infinityZoom
      };
      document.body.classList.add('infinity-panning');
    }

    function updateInfinityTwoFingerGesture() {
      if (!infinityGesture || infinityPointers.size < 2) return;
      const pts = [...infinityPointers.values()];
      const a = pts[0], b = pts[1];
      const centerX = (a.x + b.x) / 2;
      const centerY = (a.y + b.y) / 2;
      const distance = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const nextZoom = clampInfinityZoom(infinityGesture.startZoom * (distance / infinityGesture.startDistance));

      // Keep the world point under the gesture center stable while zooming.
      const worldAtStart = {
        x: (infinityGesture.startCenterX - infinityGesture.startPanX) / infinityGesture.startZoom,
        y: (infinityGesture.startCenterY - infinityGesture.startPanY) / infinityGesture.startZoom
      };
      infinityZoom = nextZoom;
      infinityPanX = centerX - worldAtStart.x * infinityZoom;
      infinityPanY = centerY - worldAtStart.y * infinityZoom;
      setViewportTransforms();
      redrawBoard();
    }

    document.getElementById('btnInfinityCanvas')?.addEventListener('click', () => toggleInfinityCanvas());

    // --- NEW SELECTION UI (Translate + Delete) ---
    // YAHAN SE MISSING THA: Pehle menu ka div create karna zaroori hai
    const selectionMenu = document.createElement('div');
    selectionMenu.id = 'floatingSelectionMenu';
    selectionMenu.style.position = 'absolute';
    selectionMenu.style.display = 'none';
    selectionMenu.style.zIndex = '10000';
    selectionMenu.style.padding = '8px';
    selectionMenu.style.background = 'linear-gradient(145deg, #0f172a, #1e293b)';
    selectionMenu.style.border = '1px solid #475569';
    selectionMenu.style.borderRadius = '12px';
    selectionMenu.style.boxShadow = '0 10px 25px rgba(0,0,0,0.5)';
    selectionMenu.style.display = 'flex';
    selectionMenu.style.alignItems = 'center';

    selectionMenu.innerHTML = `
      <select id="selTranslateLang" style="background:#0f172a; color:white; border:1px solid #475569; border-radius:8px; padding:7px 10px; font-size:13px; font-weight:600; margin-right:8px; outline:none; cursor:pointer;">
          <option value="hi">To Hindi</option>
          <option value="mr">To Marathi</option>
          <option value="en">To English</option>
          <option value="gu">To Gujarati</option>
          <option value="bn">To Bengali</option>
          <option value="ne">To Nepali </option>
          <option value="ta">To Tamil</option>
          <option value="te">To Telugu</option>
          <option value="kn">To Kannada</option>
          <option value="ml">To Malayalam</option>
          <option value="pa">To Punjabi</option>
          <option value="ur">To Urdu</option>
          <option value="or">To Odia</option>
          <option value="as">To Assamese</option>
          <option value="sa">To Sanskrit</option>
      </select>
      <button id="selBtnTranslate" style="background:#3b82f6; color:white; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; font-size:13px; box-shadow:0 2px 4px rgba(0,0,0,0.2); margin-right:8px;">Translate</button>
      <button id="selBtnDelete" style="background:#ef4444; color:white; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; font-size:13px; box-shadow:0 2px 4px rgba(0,0,0,0.2);">Delete</button>
    `;
    document.body.appendChild(selectionMenu);

    // --- ROBUST TRANSLATION LOGIC (WITH FALLBACK) ---
    const selBtnTrans = document.getElementById('selBtnTranslate');
    const handleTranslation = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const textShapes = selectedShapes.filter(s => s.tool === 'text');
      if (textShapes.length === 0) return;

      const targetLang = document.getElementById('selTranslateLang').value;
      selBtnTrans.innerText = "⏳...";

      try {
        for (let shape of textShapes) {
          let translatedText = "";
          try {
            // Primary API: Google Translate
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(shape.text)}`;
            const response = await fetch(url);
            const data = await response.json();
            translatedText = data[0].map(item => item[0]).join('');
          } catch (err1) {
            console.warn("Google API blocked, trying fallback...");
            // Fallback API: MyMemory (Free & No CORS block)
            const fbUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(shape.text)}&langpair=Autodetect|${targetLang}`;
            const fbRes = await fetch(fbUrl);
            const fbData = await fbRes.json();
            translatedText = fbData.responseData.translatedText;
          }
          
          if(translatedText) {
             shape.text = translatedText;
             // Recalculate Width for exact fit
             ctx.font = `${Math.max(14, shape.size * 5)}px sans-serif`;
             shape.w = ctx.measureText(shape.text).width;
          }
        }
        saveState();
        redrawBoard();
      } catch (err) {
        console.error("Translation Failed Completely:", err);
        alert("Translation failed. Check your internet connection.");
      } finally {
        selBtnTrans.innerText = "Translate";
      }
    };

    selBtnTrans.addEventListener('pointerdown', handleTranslation);
    selBtnTrans.addEventListener('click', handleTranslation);

    // Tri-Layer Canvas Setup
    const canvas = document.getElementById('board');
    const ctx = canvas.getContext('2d');
    canvas.style.backgroundColor = 'transparent'; 
    canvas.style.zIndex = '1';

    const bgCanvas = document.createElement('canvas');
    bgCanvas.id = 'bgBoard';
    bgCanvas.style.position = 'absolute';
    bgCanvas.style.top = '0';
    bgCanvas.style.left = '0';
    bgCanvas.style.zIndex = '0'; 
    bgCanvas.style.touchAction = 'none';
    bgCanvas.style.pointerEvents = 'none';
    canvas.parentNode.insertBefore(bgCanvas, canvas);
    const bgCtx = bgCanvas.getContext('2d');

    const draftCanvas = document.createElement('canvas');
    draftCanvas.id = 'draftBoard';
    draftCanvas.style.position = 'absolute';
    draftCanvas.style.top = '0';
    draftCanvas.style.left = '0';
    draftCanvas.style.zIndex = '2'; 
    draftCanvas.style.touchAction = 'none';
    draftCanvas.style.pointerEvents = 'none'; 
    canvas.parentNode.appendChild(draftCanvas);

    const draftCtx = draftCanvas.getContext('2d');

    // =======================================================
    // OPENX PULL-DOWN ROUGH PAGE
    // Separate off-white working canvas. Main board stays intact.
    // =======================================================
    const roughPanel = document.getElementById('roughPagePanel');
    const roughCanvas = document.getElementById('roughPageCanvas');
    const roughStrip = document.getElementById('roughPageStrip');
    const roughRing = document.getElementById('roughPageRing');
    const roughCtx = roughCanvas ? roughCanvas.getContext('2d') : null;

    let roughPanelHeight = 28;
    let roughDragging = false;
    let roughDragPointerId = null;
    let roughDrawStroke = null;
    let roughHistory = [];
    let roughRedoHistory = [];

    function resizeRoughPageCanvas() {
      if (!roughCanvas || !roughCtx) return;
      const dpr = window.devicePixelRatio || 1;
      const snapshot = roughCanvas.width ? roughCanvas.toDataURL() : null;
      roughCanvas.width = Math.round(window.innerWidth * dpr);
      roughCanvas.height = Math.round(window.innerHeight * dpr);
      roughCanvas.style.width = `${window.innerWidth}px`;
      roughCanvas.style.height = `${window.innerHeight}px`;
      roughCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (snapshot) {
        const img = new Image();
        img.onload = () => roughCtx.drawImage(img, 0, 0, window.innerWidth, window.innerHeight);
        img.src = snapshot;
      }
    }

    function setRoughPanelHeight(distance, animate = false) {
      if (!roughPanel || !roughRing) return;
      const position = document.body?.dataset?.roughBoardPosition || 'top';
      const min = 28;
      const viewportSize = position === 'top' ? window.innerHeight : window.innerWidth;
      const max = Math.max(min, viewportSize - 24);
      roughPanelHeight = Math.max(min, Math.min(max, distance));
      const openSize = Math.max(0, roughPanelHeight - min);
      roughPanel.style.transition = animate
        ? (position === 'top' ? 'height .22s cubic-bezier(.2,.8,.2,1)' : 'width .22s cubic-bezier(.2,.8,.2,1)')
        : 'none';
      roughRing.style.transition = animate ? '' : 'none';
      if (position === 'top') {
        roughPanel.style.top='28px'; roughPanel.style.bottom='auto'; roughPanel.style.left='0'; roughPanel.style.right='auto';
        roughPanel.style.width='100vw'; roughPanel.style.height=`${openSize}px`;
        roughRing.style.left='50%'; roughRing.style.right='auto'; roughRing.style.top=`${roughPanelHeight}px`;
        roughRing.style.transform='translateX(-50%)';
      } else if (position === 'left') {
        roughPanel.style.top='0'; roughPanel.style.bottom='auto'; roughPanel.style.left='28px'; roughPanel.style.right='auto';
        roughPanel.style.width=`${openSize}px`; roughPanel.style.height='100vh';
        roughRing.style.left=`${roughPanelHeight}px`; roughRing.style.right='auto'; roughRing.style.top='50%';
        roughRing.style.transform='translate(-50%, -50%)';
      } else {
        roughPanel.style.top='0'; roughPanel.style.bottom='auto'; roughPanel.style.left='auto'; roughPanel.style.right='28px';
        roughPanel.style.width=`${openSize}px`; roughPanel.style.height='100vh';
        roughRing.style.left='auto'; roughRing.style.right=`${roughPanelHeight}px`; roughRing.style.top='50%';
        roughRing.style.transform='translate(50%, -50%)';
      }
      roughPanel.classList.toggle('is-open', roughPanelHeight > min + 8);
      roughPanel.setAttribute('aria-hidden', roughPanelHeight <= min + 8 ? 'true' : 'false');
      if (!animate) requestAnimationFrame(() => { if (roughPanel) roughPanel.style.transition=''; if (roughRing) roughRing.style.transition=''; });
    }

    function roughSnapshot() {
      if (!roughCanvas) return;
      roughHistory.push(roughCanvas.toDataURL());
      if (roughHistory.length > 40) roughHistory.shift();
      roughRedoHistory = [];
    }

    function restoreRoughSnapshot(data) {
      if (!roughCanvas || !roughCtx) return;
      roughCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!data) return;
      const img = new Image();
      img.onload = () => {
        roughCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        roughCtx.drawImage(img, 0, 0, window.innerWidth, window.innerHeight);
      };
      img.src = data;
    }

    function roughUndo() {
      if (!roughCanvas || roughHistory.length === 0) return;
      roughRedoHistory.push(roughCanvas.toDataURL());
      restoreRoughSnapshot(roughHistory.pop());
    }

    function roughRedo() {
      if (!roughCanvas || roughRedoHistory.length === 0) return;
      roughHistory.push(roughCanvas.toDataURL());
      restoreRoughSnapshot(roughRedoHistory.pop());
    }

    function getRoughCoordinates(e) {
      const rect = roughCanvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function drawRoughStroke(stroke, preview = false) {
      if (!roughCtx || !stroke || !stroke.points?.length) return;
      const pts = stroke.points;
      roughCtx.save();
      roughCtx.lineCap = 'round';
      roughCtx.lineJoin = 'round';

      if (stroke.tool === 'eraser') {
        roughCtx.globalCompositeOperation = 'destination-out';
        roughCtx.lineWidth = stroke.size;
      } else {
        roughCtx.globalCompositeOperation = 'source-over';
        roughCtx.strokeStyle = stroke.color;
        roughCtx.lineWidth = stroke.size;
        if (stroke.tool === 'highlighter') roughCtx.globalAlpha = 0.35;
      }

      const start = pts[0];
      const end = pts[pts.length - 1];

      if (stroke.tool === 'line') {
        roughCtx.beginPath(); roughCtx.moveTo(start.x, start.y); roughCtx.lineTo(end.x, end.y); roughCtx.stroke();
      } else if (stroke.tool === 'rect') {
        roughCtx.strokeRect(Math.min(start.x,end.x), Math.min(start.y,end.y), Math.abs(end.x-start.x), Math.abs(end.y-start.y));
      } else if (stroke.tool === 'circle') {
        const cx = (start.x + end.x) / 2, cy = (start.y + end.y) / 2;
        const r = Math.max(Math.abs(end.x-start.x), Math.abs(end.y-start.y)) / 2;
        roughCtx.beginPath(); roughCtx.arc(cx, cy, r, 0, Math.PI*2); roughCtx.stroke();
      } else if (['square','triangle','pentagon','hexagon','heptagon','octagon','nonagon','decagon','polygon','diamond','rhombus','kite','cylinder','cube','cuboid','pyramid','cone','hexagonal-prism','torus','hemisphere','sphere','ellipsoid'].includes(stroke.tool)) {
        const geometry = {
          tool: stroke.tool,
          x: Math.min(start.x, end.x), y: Math.min(start.y, end.y),
          w: Math.abs(end.x - start.x), h: Math.abs(end.y - start.y),
          color: stroke.color, size: stroke.size
        };
        drawShapePath(roughCtx, geometry);
      } else {
        roughCtx.beginPath();
        roughCtx.moveTo(pts[0].x, pts[0].y);
        for (let i=1; i<pts.length-1; i++) {
          const midX=(pts[i].x+pts[i+1].x)/2, midY=(pts[i].y+pts[i+1].y)/2;
          roughCtx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        roughCtx.lineTo(end.x, end.y);
        roughCtx.stroke();
      }
      roughCtx.restore();
    }

    function redrawRoughPreview() {
      if (!roughDrawStroke || !['line','rect','circle'].includes(roughDrawStroke.tool)) return;
      const current = roughCanvas.toDataURL();
      const base = roughDrawStroke.baseSnapshot;
      restoreRoughSnapshot(base);
      setTimeout(() => {
        if (roughDrawStroke) drawRoughStroke(roughDrawStroke, true);
      }, 0);
    }

    roughRing?.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      roughDragging = true;
      roughDragPointerId = e.pointerId;
      roughRing.classList.add('dragging');
      try { roughRing.setPointerCapture(e.pointerId); } catch(_) {}
    });

    roughRing?.addEventListener('pointermove', (e) => {
      if (!roughDragging || e.pointerId !== roughDragPointerId) return;
      e.preventDefault();
      const position = document.body?.dataset?.roughBoardPosition || 'top';
      const distance = position === 'top' ? e.clientY : (position === 'left' ? e.clientX : window.innerWidth - e.clientX);
      setRoughPanelHeight(distance, false);
    });

    function endRoughDrag(e) {
      if (!roughDragging) return;
      if (e && e.pointerId !== roughDragPointerId) return;
      roughDragging = false;
      roughRing?.classList.remove('dragging');
      const openThreshold = Math.min(((document.body?.dataset?.roughBoardPosition || 'top') === 'top' ? window.innerHeight : window.innerWidth) * 0.28, 220);
      setRoughPanelHeight(roughPanelHeight > openThreshold ? Math.max(openThreshold, roughPanelHeight) : 28, true);
      try { roughRing?.releasePointerCapture(roughDragPointerId); } catch(_) {}
      roughDragPointerId = null;
    }
    roughRing?.addEventListener('pointerup', endRoughDrag);
    roughRing?.addEventListener('pointercancel', endRoughDrag);

    roughCanvas?.addEventListener('pointerdown', (e) => {
      if (roughPanelHeight <= 36 || !roughCtx) return;
      e.preventDefault();
      e.stopPropagation();

      const tool = e.pointerType === 'eraser' ? 'eraser' : currentTool;
      // The rough board is a dedicated scratch canvas. Select belongs to the main
      // board, so fall back to a normal pen here instead of entering main-board
      // selection state with invalid coordinates.
      const roughTool = tool === 'select' ? 'pen' : tool;
      const p = getRoughCoordinates(e);

      // Save the pre-stroke bitmap so Undo restores the exact previous rough page.
      roughSnapshot();

      const previewCanvas = document.createElement('canvas');
      previewCanvas.width = roughCanvas.width;
      previewCanvas.height = roughCanvas.height;
      const previewCtx = previewCanvas.getContext('2d');
      previewCtx.drawImage(roughCanvas, 0, 0);

      roughDrawStroke = {
        pointerId: e.pointerId,
        tool: roughTool,
        color: toolColors[roughTool] || currentColor || '#000000',
        size: toolSizes[roughTool] || currentSize || 4,
        points: [p],
        lastRenderedIndex: 1,
        baseCanvas: previewCanvas
      };

      // Draw an initial dot for freehand tools so taps also leave a mark.
      if (!['line', 'rect', 'square', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(roughTool)) {
        if (roughTool === 'chinese') {
          drawCalligraphicStroke(roughCtx, roughDrawStroke.points, roughDrawStroke.size, roughDrawStroke.color);
        } else {
          roughCtx.save();
          roughCtx.globalCompositeOperation = roughTool === 'eraser' ? 'destination-out' : 'source-over';
          roughCtx.fillStyle = roughDrawStroke.color;
          if (roughTool === 'highlighter') roughCtx.globalAlpha = 0.35;
          roughCtx.beginPath();
          roughCtx.arc(p.x, p.y, Math.max(1, roughDrawStroke.size / 2), 0, Math.PI * 2);
          roughCtx.fill();
          roughCtx.restore();
        }
      }

      try { roughCanvas.setPointerCapture(e.pointerId); } catch(_) {}
    });

    function restoreRoughPreviewBase(stroke) {
      if (!roughCtx || !roughCanvas || !stroke?.baseCanvas) return;
      roughCtx.save();
      roughCtx.setTransform(1, 0, 0, 1, 0, 0);
      roughCtx.clearRect(0, 0, roughCanvas.width, roughCanvas.height);
      roughCtx.drawImage(stroke.baseCanvas, 0, 0);
      roughCtx.restore();
    }

    roughCanvas?.addEventListener('pointermove', (e) => {
      if (!roughDrawStroke) return;
      e.preventDefault();
      
      // Fast drawing ke liye Coalesced Events capture karna
      const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (let i = 0; i < events.length; i++) {
        roughDrawStroke.points.push(getRoughCoordinates(events[i]));
      }

      if (['line','rect','square','circle','triangle','pentagon','hexagon','heptagon','octagon','nonagon','decagon','polygon','diamond','rhombus','kite','cylinder','cube','cuboid','pyramid','cone','hexagonal-prism','torus','hemisphere','sphere','ellipsoid'].includes(roughDrawStroke.tool)) {
        restoreRoughPreviewBase(roughDrawStroke);
        drawRoughStroke(roughDrawStroke, true);
      } else if (roughDrawStroke.tool === 'chinese') {
        // Sync Calligraphic Pen logic with Main Board
        if (roughDrawStroke.points.length >= 2) {
          roughCtx.save();
          drawCalligraphicStroke(roughCtx, roughDrawStroke.points, roughDrawStroke.size, roughDrawStroke.color);
          roughCtx.restore();
        }
      } else {
        // Smooth Bezier Curve logic for Pen, Marker, Glitter, Eraser
        if (roughDrawStroke.points.length >= 3) {
          roughCtx.save();
          roughCtx.globalCompositeOperation = roughDrawStroke.tool === 'eraser' ? 'destination-out' : 'source-over';
          roughCtx.lineCap = 'round';
          roughCtx.lineJoin = 'round';
          roughCtx.strokeStyle = roughDrawStroke.color;
          roughCtx.lineWidth = roughDrawStroke.size;
          
          if (roughDrawStroke.tool === 'highlighter') roughCtx.globalAlpha = 0.35;

          roughCtx.beginPath();
          let idx = roughDrawStroke.lastRenderedIndex;
          
          if (idx === 1) {
            roughCtx.moveTo(roughDrawStroke.points[0].x, roughDrawStroke.points[0].y);
            const midX = (roughDrawStroke.points[1].x + roughDrawStroke.points[2].x) / 2;
            const midY = (roughDrawStroke.points[1].y + roughDrawStroke.points[2].y) / 2;
            roughCtx.quadraticCurveTo(roughDrawStroke.points[1].x, roughDrawStroke.points[1].y, midX, midY);
            roughDrawStroke.lastRenderedIndex = 2;
          }
          
          while (roughDrawStroke.lastRenderedIndex < roughDrawStroke.points.length - 1) {
            idx = roughDrawStroke.lastRenderedIndex;
            const p0 = roughDrawStroke.points[idx];
            const p1 = roughDrawStroke.points[idx+1];
            
            const prevMidX = (roughDrawStroke.points[idx-1].x + p0.x) / 2;
            const prevMidY = (roughDrawStroke.points[idx-1].y + p0.y) / 2;
            const nextMidX = (p0.x + p1.x) / 2;
            const nextMidY = (p0.y + p1.y) / 2;
            
            roughCtx.moveTo(prevMidX, prevMidY);
            roughCtx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
            
            roughDrawStroke.lastRenderedIndex++;
          }
          
          if (roughDrawStroke.tool === 'glitter') {
              roughCtx.lineWidth = roughDrawStroke.size; roughCtx.stroke();
              roughCtx.save(); roughCtx.strokeStyle = 'white'; roughCtx.lineWidth = roughDrawStroke.size * 0.4;
              roughCtx.setLineDash([1, roughDrawStroke.size * 1.5]); roughCtx.stroke(); roughCtx.restore();
          } else {
              roughCtx.stroke();
          }
          roughCtx.restore();
        }
      }
    });

    function endRoughDrawing(e) {
      if (!roughDrawStroke) return;
      e?.preventDefault();
      if (['line','rect','square','circle','triangle','pentagon','hexagon','heptagon','octagon','nonagon','decagon','polygon','diamond','rhombus','kite','cylinder','cube','cuboid','pyramid','cone','hexagonal-prism','torus','hemisphere','sphere','ellipsoid'].includes(roughDrawStroke.tool)) {
        const finishedStroke = roughDrawStroke;
        restoreRoughPreviewBase(finishedStroke);
        drawRoughStroke(finishedStroke);
      }
      roughDrawStroke = null;
      try { roughCanvas?.releasePointerCapture(e.pointerId); } catch(_) {}
    }
    roughCanvas?.addEventListener('pointerup', endRoughDrawing);
    roughCanvas?.addEventListener('pointercancel', endRoughDrawing);
    roughCanvas?.addEventListener('pointerout', (e) => {
      if (e.buttons === 0) endRoughDrawing(e);
    });

    window.addEventListener('resize', resizeRoughPageCanvas);
    resizeRoughPageCanvas();
    setRoughPanelHeight(28, false);

    document.getElementById('btnUndo')?.addEventListener('click', (e) => {
      if (roughPanelHeight > 36) { e.stopImmediatePropagation(); roughUndo(); }
    }, true);
    document.getElementById('btnRedo')?.addEventListener('click', (e) => {
      if (roughPanelHeight > 36) { e.stopImmediatePropagation(); roughRedo(); }
    }, true);
    document.getElementById('btnClear')?.addEventListener('pointerdown', (e) => {
      if (roughPanelHeight > 36) {
        e.stopImmediatePropagation();
        roughSnapshot();
        roughCtx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
        return;
      }

      // The trash button acts as Delete whenever a selection exists.
      if (selectedShapes.length > 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
        deleteSelectedShapes();
        return;
      }

      // With no selection it keeps its original Clear Canvas meaning.
      if (shapes.length > 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
        shapes = [];
        selectedShapes = [];
        saveState();
        redrawBoard();
      }
    }, true);


    function setToolSize(tool, size) {
      let max = toolMaxSizes[tool] || 50;
      toolSizes[tool] = Math.max(1, Math.min(max, size));

      if (currentTool === tool) {
          currentSize = toolSizes[tool];
      }
    }

    function updateToolIcons() {
      document.querySelectorAll('.tool[data-tool]').forEach(btn => {
        const tool = btn.dataset.tool;
        if (toolColors[tool] && tool !== 'eraser' && tool !== 'select') {
          btn.style.color = toolColors[tool];
          const svg = btn.querySelector('svg');
          if (svg) svg.style.stroke = toolColors[tool];
        }
      });
    }

    // ===== OPENX ADAPTIVE STYLUS INK COLORS =====
    // Default behavior: keep all six stylus inks readable against the canvas.
    function applyAdaptiveStylusColors(hex) {
      if (!hex || typeof hex !== 'string') return;
      let value = hex.replace('#', '');
      if (value.length === 3) value = value.split('').map(ch => ch + ch).join('');
      if (value.length < 6) return;

      const r = parseInt(value.slice(0, 2), 16);
      const g = parseInt(value.slice(2, 4), 16);
      const b = parseInt(value.slice(4, 6), 16);
      if (![r, g, b].every(Number.isFinite)) return;

      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      const darkCanvas = brightness < 130;

      const darkCanvasColors = {
        pen: '#ffffff', marker: '#ff4d6d', highlighter: '#ffe600',
        chinese: '#ffffff', textpen: '#ffffff', glitter: '#d8b4fe', formulapen: '#ffffff'
      };
      const lightCanvasColors = {
        pen: '#111827', marker: '#ef4444', highlighter: '#d4a500',
        chinese: '#111827', textpen: '#111827', glitter: '#7c3aed', formulapen: '#111827'
      };

      const palette = darkCanvas ? darkCanvasColors : lightCanvasColors;
      Object.keys(palette).forEach(tool => { toolColors[tool] = palette[tool]; });

      if (['pen','marker','highlighter','chinese','textpen','glitter','formulapen'].includes(currentTool)) {
        currentColor = toolColors[currentTool];
        if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = currentColor;
      }
      if (typeof updateSizePreview === 'function') updateSizePreview();
      if (typeof updateToolIcons === 'function') updateToolIcons();
    }

    function updateTheme(hex) {
      let r = parseInt(hex.substring(1,3), 16) || 255;
      let g = parseInt(hex.substring(3,5), 16) || 255;
      let b = parseInt(hex.substring(5,7), 16) || 255;
      let brightness = (r * 299 + g * 587 + b * 114) / 1000;
      let isDark = brightness < 130;
      applyAdaptiveStylusColors(hex);
      let bgR = isDark ? Math.min(255, r + 25) : Math.max(0, r - 15);
      let bgG = isDark ? Math.min(255, g + 25) : Math.max(0, g - 15);
      let bgB = isDark ? Math.min(255, b + 25) : Math.max(0, b - 15);
      
      document.documentElement.style.setProperty('--tb-bg', `rgba(${bgR}, ${bgG}, ${bgB}, 0.85)`);
      document.documentElement.style.setProperty('--tb-border', isDark ? `rgba(255,255,255,0.15)` : `rgba(0,0,0,0.1)`);
      document.documentElement.style.setProperty('--tb-text', isDark ? '#f8fafc' : '#1e293b');
      document.documentElement.style.setProperty('--tb-icon', isDark ? '#cbd5e1' : '#475569');
      document.documentElement.style.setProperty('--tb-hover', isDark ? `rgba(255,255,255,0.15)` : `rgba(0,0,0,0.06)`);
    }

    function drawBackground(targetCtx, w, h) {
      targetCtx.fillStyle = currentBgColor;
      targetCtx.fillRect(0, 0, w, h);
      
      let hex = currentBgColor.replace('#', '');
      if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
      const r = parseInt(hex.substring(0,2), 16) || 255;
      const g = parseInt(hex.substring(2,4), 16) || 255;
      const b = parseInt(hex.substring(4,6), 16) || 255;
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      
      targetCtx.strokeStyle = brightness > 130 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)';
      targetCtx.lineWidth = 1;

      if (currentBgPattern === 'grid') {
        const spacing = 40;
        targetCtx.beginPath();
        for (let x = 0; x <= w; x += spacing) { targetCtx.moveTo(x, 0); targetCtx.lineTo(x, h); }
        for (let y = 0; y <= h; y += spacing) { targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); }
        targetCtx.stroke();
      } else if (currentBgPattern === 'lines') {
        const spacing = 40;
        targetCtx.beginPath();
        for (let y = spacing; y <= h; y += spacing) { targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); }
        targetCtx.stroke();
      }
    }

    document.addEventListener("DOMContentLoaded", () => {
      updateTheme(currentBgColor);
      updateToolIcons();

      document.getElementById('menuItemProfile')?.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('mainMenuDropdown')?.classList.add('hidden');
        const profileModal = document.getElementById('profileModal');
        if (profileModal) {
          if (typeof currentUser !== 'undefined' && currentUser) {
            const namePart = currentUser.displayName || currentUser.email.split('@')[0];
            const cardHolderName = document.getElementById('cardHolderName');
            if (cardHolderName) cardHolderName.textContent = namePart;
          }
          profileModal.classList.remove('hidden');
          profileModal.style.display = 'flex';
        }
      });

      document.getElementById('menuItemNew')?.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('mainMenuDropdown')?.classList.add('hidden');
        if (confirm("Create a new board? Unsaved changes will be lost.")) {
          shapes = [];
          selectedShapes = [];
          lassoBox = null;
          isDragging = false;
          isResizing = false;
          pagesData = [{ shapes: [], undoStack: [], redoStack: [] }];
          currentPageIndex = 0;
          saveState();
          redrawBoard();
          updatePaginationUI();
        }
      });

      document.getElementById('btnSaveCurrentMenu')?.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('mainMenuDropdown')?.classList.add('hidden');
        document.getElementById('btnSaveCurrent')?.click();
      });

      document.getElementById('btnSaveAllMenu')?.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('mainMenuDropdown')?.classList.add('hidden');
        document.getElementById('btnSaveAll')?.click();
      });

     // --- NEW IMPORT / EXPORT FLYOUT LOGIC (FIXED) ---
    const importMenuBtn = document.getElementById('openxImportMenuBtn');
    const exportMenuBtn = document.getElementById('openxExportMenuBtn');
    const menuFlyout = document.getElementById('openxMenuFlyout');
    const flyoutTitle = document.getElementById('openxFlyoutTitle');
    const flyoutOptions = document.getElementById('openxFlyoutOptions');

    // Handle Import Menu
    if (importMenuBtn) {
      importMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        flyoutTitle.textContent = 'Import';
        // Restored all your missing options!
        flyoutOptions.innerHTML = `
          <button class="menu-btn" id="flyoutImportImage" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">🖼️ Image</button>
          <button class="menu-btn" id="flyoutImportPDF" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📄 PDF Document</button>
          <button class="menu-btn" id="flyoutImportPPT" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📊 PPT / Slides</button>
          <button class="menu-btn" id="flyoutImportVideo" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">🎬 Video</button>
        `;
        menuFlyout.classList.remove('hidden');
        document.getElementById('mainMenuDropdown')?.classList.add('hidden');

        // Correctly binding to IMPORT hidden inputs
        document.getElementById('flyoutImportImage').onclick = () => { document.getElementById('imageInput')?.click(); menuFlyout.classList.add('hidden'); };
        document.getElementById('flyoutImportPDF').onclick = () => { document.getElementById('pdfImportInput')?.click(); menuFlyout.classList.add('hidden'); };
        document.getElementById('flyoutImportPPT').onclick = () => { document.getElementById('pptImportInput')?.click(); menuFlyout.classList.add('hidden'); };
        document.getElementById('flyoutImportVideo').onclick = () => { document.getElementById('videoImportInput')?.click(); menuFlyout.classList.add('hidden'); };
      });
    }

    // Handle Export Menu
    if (exportMenuBtn) {
      exportMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        flyoutTitle.textContent = 'Export';
        flyoutOptions.innerHTML = `
          <button class="menu-btn" id="flyoutExportImage" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">🖼️ Save as Image</button>
          <button class="menu-btn" id="flyoutExportPDF" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📄 Save as PDF</button>
          <button class="menu-btn" id="flyoutExportPPT" style="width:100%; text-align:left; display:flex; gap:10px; align-items:center;">📊 Save as PPT</button>
        `;
        menuFlyout.classList.remove('hidden');
        document.getElementById('mainMenuDropdown')?.classList.add('hidden');

        // Correctly binding to EXPORT actions
        document.getElementById('flyoutExportImage').onclick = () => { 
            menuFlyout.classList.add('hidden');
            const link = document.createElement('a');
            link.download = `smartboard-export-${Date.now()}.png`;
            const mergedCanvas = document.createElement('canvas');
            mergedCanvas.width = canvas.width;
            mergedCanvas.height = canvas.height;
            const mCtx = mergedCanvas.getContext('2d');
            mCtx.drawImage(bgCanvas, 0, 0);
            mCtx.drawImage(canvas, 0, 0);
            link.href = mergedCanvas.toDataURL('image/png');
            link.click();
        };
        
        document.getElementById('flyoutExportPDF').onclick = () => { 
            menuFlyout.classList.add('hidden');
            // Triggers the proper Select Pages to Export modal
            document.getElementById('btnExportPDF')?.click(); 
        };
        
        document.getElementById('flyoutExportPPT').onclick = () => {
            menuFlyout.classList.add('hidden');
            window.OpenXExport?.ppt?.();
        };
      });
    }

    // Close flyout when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#openxMenuFlyout') && !e.target.closest('.openx-main-menu-action')) {
        menuFlyout?.classList.add('hidden');
      }
    });

      const customBgInput = document.getElementById('bg-custom');
      if (customBgInput && currentBgColor.startsWith('#')) {
        customBgInput.value = currentBgColor.slice(0, 7);
      }

      const colorGrid = document.getElementById('colorGrid');
      if (colorGrid) {
        colorGrid.innerHTML = '';
        SWIPE_COLORS.forEach(color => {
          const btn = document.createElement('button');
          btn.className = 'color-btn';
          btn.style.backgroundColor = color;
          if (color === '#ffffff') btn.style.border = '1px solid #cbd5e1';
          btn.addEventListener('click', () => {
            toolColors[currentTool] = color;
            currentColor = color; 
            updateToolIcons();
            const cPicker = document.getElementById('colorPicker');
            if (cPicker) cPicker.value = color;
            document.getElementById('color-popover').classList.add('hidden');
          });
          colorGrid.appendChild(btn);
        });
        
        const rainbowBtn = document.createElement('button');
        rainbowBtn.className = 'color-btn';
        rainbowBtn.style.background = 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)';
        rainbowBtn.title = "Custom Color";
        rainbowBtn.addEventListener('click', () => {
          document.getElementById('color-popover').classList.add('hidden');
          document.getElementById('colorPicker')?.click();
        });
        colorGrid.appendChild(rainbowBtn);
      }

      const loader = document.createElement('div');
      loader.id = 'export-loader';
      loader.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.6);z-index:999999;display:none;justify-content:center;align-items:center;color:white;font-size:24px;font-weight:bold;backdrop-filter:blur(4px);flex-direction:column;';
      loader.innerHTML = `
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite; margin-bottom: 16px;"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>
        Processing... Please wait.
        <style>@keyframes spin { 100% { transform: rotate(360deg); } }</style>
      `;
      document.body.appendChild(loader);

      const modalOverlay = document.createElement('div');
      modalOverlay.id = 'page-picker-modal';
      modalOverlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.6);z-index:999998;display:none;justify-content:center;align-items:center;backdrop-filter:blur(4px);';
      modalOverlay.innerHTML = `
        <div style="background:#0b1220; border:1px solid #26364d; border-radius:12px; width:92vw; max-width:1240px; height:min(68vh, 700px); min-height:440px; display:flex; flex-direction:column; box-shadow:0 24px 80px rgba(0,0,0,.55); overflow:hidden; color:#e5edf8;">
          <div style="padding:12px 18px; border-bottom:1px solid #26364d; display:flex; justify-content:space-between; align-items:center; background:#0f1a2c; gap:12px; flex-wrap:wrap;">
            <h2 style="margin:0; font-size:20px; color:#f8fafc; font-weight:700;">Export PDF</h2>
            <div style="display:flex; gap:12px; align-items:center;">
              <input id="exportFileNameInput" aria-label="Export file name" value="openx-smartboard.pdf" style="width:178px;padding:8px 10px;background:#0b1220;border:1px solid #334155;border-radius:6px;color:#e5edf8;font:inherit;"><select id="exportPageMode" aria-label="Pages to export" style="padding:9px 11px;background:#0b1220;border:1px solid #334155;border-radius:6px;color:#e5edf8;font:inherit;"><option value="current">Current Page</option><option value="all">All Pages</option><option value="select" selected>Select Pages</option></select><label style="display:flex;align-items:center;gap:6px;font-size:12px;color:#cbd5e1;white-space:nowrap;">Resolution <select id="exportResolution" aria-label="Export resolution" style="padding:8px 9px;background:#0b1220;border:1px solid #334155;border-radius:6px;color:#e5edf8;font:inherit;"><option value="standard">Standard</option><option value="hd" selected>HD</option><option value="ultra">Ultra</option></select></label><label style="display:flex;align-items:center;gap:6px;font-size:12px;color:#cbd5e1;white-space:nowrap;">Quality <select id="exportQuality" aria-label="Export quality" style="padding:8px 9px;background:#0b1220;border:1px solid #334155;border-radius:6px;color:#e5edf8;font:inherit;"><option value="low">Low</option><option value="medium">Medium</option><option value="high" selected>High</option></select></label><button id="selectAllBtn" style="padding:9px 13px; background:#16243a; border:1px solid #334155; border-radius:6px; cursor:pointer; font-weight:600; color:#93c5fd; font-family:inherit;">Select All / None</button>
              <button id="closeModalBtn" style="background:none; border:none; font-size:32px; cursor:pointer; color:#94a3b8; line-height:1; padding:0; height:32px; width:32px; display:flex; align-items:center; justify-content:center;">&times;</button>
            </div>
          </div>
          <div id="pageGrid" style="padding:16px 20px; display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:16px; overflow-y:auto; flex:1; min-height:0; background:#f8f9fa;">
          </div>
          <div style="padding:12px 18px; border-top:1px solid #26364d; display:flex; justify-content:space-between; align-items:center; gap:12px; background:#0f1a2c;"><span style="font-size:13px;color:#94a3b8;">Choose the pages to include in your file.</span><div style="display:flex;gap:10px;">
            <button id="cancelExportBtn" style="padding:12px 24px; border:1px solid #cbd5e1; background:#0b1220; border-radius:6px; cursor:pointer; font-weight:600; color:#cbd5e1; font-family:inherit; font-size:15px;">Cancel</button>
            <button id="confirmExportBtn" style="padding:12px 32px; border:none; background:#2563eb; border-radius:6px; cursor:pointer; font-weight:600; color:white; font-family:inherit; font-size:15px; box-shadow:0 4px 12px rgba(93, 53, 255, 0.3);">Export Selected</button>
          </div>
        </div>
      `;
      document.body.appendChild(modalOverlay);

      document.getElementById('closeModalBtn').onclick = closePagePicker;
      document.getElementById('cancelExportBtn').onclick = closePagePicker;
      
      document.getElementById('confirmExportBtn').onclick = () => {
        const cards = document.querySelectorAll('.page-card.selected');
        let selectedIndices = Array.from(cards).map(c => parseInt(c.dataset.index));
      const mode = document.getElementById('exportPageMode')?.value || 'select';
      if (mode === 'all') selectedIndices = Array.from(document.querySelectorAll('#pageGrid .page-card')).map(c => parseInt(c.dataset.index));
      if (mode === 'current') selectedIndices = [Math.max(0, Math.min(pagesData.length - 1, (typeof currentPageIndex === 'number' ? currentPageIndex : 0)))];
      const rawName = (document.getElementById('exportFileNameInput')?.value || `openx-smartboard.${pagePickerFormat === 'ppt' ? 'pptx' : pagePickerFormat}`).trim();
      exportFileName = rawName.replace(/\.(pdf|pptx?)$/i, '') || 'openx-smartboard';
        if (selectedIndices.length === 0) {
          alert("Please select at least one page to export.");
          return;
        }
        const callback = pendingExportCallback;
        closePagePicker();
        if(callback) callback(selectedIndices);
      };

      const exportMenu = document.getElementById('exportDropdownMenu');
      const btnMore = document.getElementById('btnMore');
      const moreMenu = document.getElementById('moreDropdownMenu');

      if (btnMore && moreMenu) {
        btnMore.addEventListener('click', (e) => {
          e.stopPropagation();
          moreMenu.classList.toggle('hidden');
          if (exportMenu) exportMenu.classList.add('hidden');
          closePopovers();
        });
      }

      const btnStylusGroup = document.getElementById('btnStylusGroup');
      const stylusPopover = document.getElementById('stylus-popover');
      const btnShapesGroup = document.getElementById('btnShapesGroup');
      const shapesPopover = document.getElementById('shapes-popover');

      btnStylusGroup?.addEventListener('click', (e) => { e.stopPropagation(); closePopovers(); stylusPopover.classList.toggle('hidden'); shapesPopover?.classList.add('hidden'); });
      btnShapesGroup?.addEventListener('click', (e) => { e.stopPropagation(); const wasOpen = !!shapesPopover && !shapesPopover.classList.contains('hidden'); closePopovers(); stylusPopover?.classList.add('hidden'); if (!wasOpen && shapesPopover) { shapesPopover.classList.remove('hidden', 'stage-mode'); openxShapeStage = 'shapes'; requestAnimationFrame(() => { if (typeof renderOpenXShapeWheel === 'function') renderOpenXShapeWheel(); }); } });

      window.addEventListener('click', (e) => {
        if (!e.target.closest('.export-menu-container')) exportMenu?.classList.add('hidden');
        if (!e.target.closest('.more-menu-container')) moreMenu?.classList.add('hidden');
        if (!e.target.closest('.geometry-tools-container')) document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
        
        if (!e.target.closest('#btnStylusGroup') && !e.target.closest('#stylus-popover')) stylusPopover?.classList.add('hidden');
        if (!e.target.closest('#btnShapesGroup') && !e.target.closest('#shapes-popover')) shapesPopover?.classList.add('hidden');

        if (!e.target.closest('.tool') && !e.target.closest('.popover') && !e.target.closest('#simulationsModal') && !e.target.closest('#profileModal')) {
           closePopovers();
        }
      });

      const setBg = (color) => { 
        currentBgColor = color; 
        localStorage.setItem('smartboard_bgColor', color); 
        updateTheme(color);
        redrawBoard(); 
      };
      document.getElementById('bg-white')?.addEventListener('click', () => setBg('#ffffff'));
      document.getElementById('bg-black')?.addEventListener('click', () => setBg('#1e1e1e'));
      document.getElementById('bg-green')?.addEventListener('click', () => setBg('#1a4a28'));
      document.getElementById('bg-custom')?.addEventListener('input', (e) => setBg(e.target.value));

      const setPat = (pat) => { 
        currentBgPattern = pat; 
        localStorage.setItem('smartboard_bgPattern', pat); 
        redrawBoard(); 
      };
      document.getElementById('pat-plain')?.addEventListener('click', () => setPat('plain'));
      document.getElementById('pat-grid')?.addEventListener('click', () => setPat('grid'));
      document.getElementById('pat-lines')?.addEventListener('click', () => setPat('lines'));
    });

    function getEffectiveDpr() {
      const rawDpr = window.devicePixelRatio || 1;
      const isAndroidIFP = /Android/i.test(navigator.userAgent) && Math.max(window.innerWidth, window.innerHeight) >= 1200;
      // Lock large Android panels to 1x (crisp 1080p, 4x less GPU load); allow up to 2x on phones/desktops
      if (isAndroidIFP) return 1;
      return Math.max(1, Math.min(rawDpr, 2));
    }

    function handleScreenAutoAdjust() {
      const dpr = getEffectiveDpr();
      const w = window.innerWidth;
      const h = window.innerHeight;

      [bgCanvas, canvas, draftCanvas].forEach(c => {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
      });

      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draftCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      [bgCtx, ctx, draftCtx].forEach(c => {
        c.imageSmoothingEnabled = true;
        c.imageSmoothingQuality = 'high';
      });

      // Imported PPT/PDF pages always fit the complete document page inside the current OpenX canvas.
      if (Array.isArray(shapes)) {
        shapes.forEach(shape => {
          if (shape?.tool === 'image' && shape.fitCanvas && shape.sourceWidth && shape.sourceHeight) {
            const fit = fitImportedPageToCanvas(shape.sourceWidth, shape.sourceHeight);
            shape.x = fit.x; shape.y = fit.y; shape.w = fit.w; shape.h = fit.h;
          }
        });
      }

      redrawBoard();
    }

    function initCanvas() {
      handleScreenAutoAdjust();
      undoStack = [];
      redoStack = [];
      saveState();
    }

    window.addEventListener('resize', handleScreenAutoAdjust);
    window.addEventListener('orientationchange', handleScreenAutoAdjust);
    initCanvas();

    function getCoordinates(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return infinityCanvasEnabled ? screenToWorld(sx, sy) : { x: sx, y: sy };
    }

    function syncCurrentPage() {
      pagesData[currentPageIndex].shapes = shapes.map(cloneShapeLightweight);
      pagesData[currentPageIndex].undoStack = [...undoStack];
      pagesData[currentPageIndex].redoStack = [...redoStack];
      pagesData[currentPageIndex].infinityViewport = { x: infinityPanX, y: infinityPanY, zoom: infinityZoom };
    }

    function loadPage(index, options = {}) {
      // Normal navigation saves the page we are leaving. Import replacement must
      // skip that save because the imported page has already been inserted into
      // pagesData and would otherwise be overwritten by the old canvas contents.
      if (options.saveCurrent !== false && pagesData[currentPageIndex]) {
        syncCurrentPage();
      }

      currentPageIndex = Math.max(0, Math.min(index, pagesData.length - 1));
      const page = pagesData[currentPageIndex] || { shapes: [], undoStack: [], redoStack: [] };
      const pageViewport = page.infinityViewport || { x: 0, y: 0, zoom: 1 };
      if (infinityCanvasEnabled) {
        infinityPanX = Number.isFinite(pageViewport.x) ? pageViewport.x : 0;
        infinityPanY = Number.isFinite(pageViewport.y) ? pageViewport.y : 0;
        infinityZoom = clampInfinityZoom(Number.isFinite(pageViewport.zoom) ? pageViewport.zoom : 1);
      } else {
        infinityPanX = 0; infinityPanY = 0; infinityZoom = 1;
      }
      shapes = JSON.parse(JSON.stringify(page.shapes || []));

      shapes.forEach(s => {
        if (s.tool === 'image' && s.imgSrc) {
          const img = new Image();
          img.onload = () => redrawBoard();
          img.onerror = () => console.warn('Unable to restore imported image.');
          img.src = s.imgSrc;
          s.imgObj = img;
        }
        if (s.tool === 'video' && s.videoSrc) {
          const v = document.createElement('video');
          v.src = s.videoSrc;
          v.controls = true;
          v.playsInline = true;
          v.preload = 'metadata';
          s.videoObj = v;
          v.addEventListener('loadedmetadata', () => {
            if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();
          }, { once: true });
        }
      });

      undoStack = [...(page.undoStack || [])];
      redoStack = [...(page.redoStack || [])];
      redrawBoard();
      updatePaginationUI();
      if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();
    }

    function updatePaginationUI() {
      const pageDisplay = document.getElementById('pageDisplay');
      if (pageDisplay) pageDisplay.textContent = `${currentPageIndex + 1}/${pagesData.length}`;
      
      const prevBtn = document.getElementById('btnPrevPage');
      const nextBtn = document.getElementById('btnNextPage');
      
      if (prevBtn) {
        if (currentPageIndex === 0) prevBtn.classList.add('disabled');
        else prevBtn.classList.remove('disabled');
      }
      if (nextBtn) {
        if (currentPageIndex === pagesData.length - 1) nextBtn.classList.add('disabled');
        else nextBtn.classList.remove('disabled');
      }
    }

    document.getElementById('btnAddPage')?.addEventListener('click', () => {
      syncCurrentPage();
      pagesData.push({ shapes: [], undoStack: [], redoStack: [], infinityViewport: { x: 0, y: 0, zoom: 1 } });
      currentPageIndex = pagesData.length - 1;
      
      shapes = [];
      undoStack = [];
      redoStack = [];
      saveState();
      redrawBoard();
      updatePaginationUI();
    });

    document.getElementById('btnPrevPage')?.addEventListener('click', () => {
      if (currentPageIndex > 0) loadPage(currentPageIndex - 1);
    });

    document.getElementById('btnNextPage')?.addEventListener('click', () => {
      if (currentPageIndex < pagesData.length - 1) loadPage(currentPageIndex + 1);
    });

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


    // OpenX circular shape picker: arc items, 2D/3D modes and a central colour palette.
    const OPENX_2D_SHAPES = [
      ['square','Square'], ['triangle','Triangle'], ['circle','Circle'], ['pentagon','Pentagon'],
      ['hexagon','Hexagon'], ['heptagon','Heptagon'], ['octagon','Octagon'], ['nonagon','Nonagon'],
      ['decagon','Decagon'], ['polygon','Polygon'], ['line','Line'], ['diamond','Diamond'],
      ['rhombus','Rhombus'], ['kite','Kite']
    ];
    const OPENX_3D_SHAPES = [
      ['cube','Cube'], ['pyramid','Pyramid'], ['cylinder','Cylinder'], ['cone','Cone'],
      ['hexagonal-prism','Hexagonal Prism'], ['torus','Torus'], ['hemisphere','Hemisphere'],
      ['sphere','Sphere'], ['ellipsoid','Ellipsoid']
    ];
    const OPENX_SHAPE_COLORS = ['#000000','#ffffff','#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899'];
    let openxShapeMode = '2d';
    let openxShapeStage = 'mode';
    let openxShapeColor = '#000000';
    const shapeWheel = document.getElementById('shapes-popover');
    const shapeWheelArc = document.getElementById('shape-wheel-arc');
    const shapeWheelSelected = document.getElementById('shape-wheel-selected');
    const shapeWheelSwatches = document.getElementById('shape-wheel-swatches');
    const shapeWheelClose = document.getElementById('shape-wheel-close');
    const OPENX_3D_TOOLS = new Set(['cube','cuboid','pyramid','cylinder','cone','hexagonal-prism','torus','hemisphere','sphere','ellipsoid']);
    const OPENX_SHAPE_TOOLS = new Set([...OPENX_2D_SHAPES.map(s => s[0]), ...OPENX_3D_SHAPES.map(s => s[0])]);

    function openxShapeSvg(tool) {
      const stroke = 'currentColor';
      // Unique, recognizable thumbnails for each 3D shape.
      const threeDIcons = {
        cube: `<path d="M16 3 27 9.5 16 16 5 9.5 16 3Z M5 9.5V22l11 7 11-7V9.5 M16 16V29 M5 9.5 16 16 27 9.5"/>`,
        pyramid: `<path d="M16 3 29 26H3L16 3Z M16 3V19 M3 26 16 19 29 26"/>`,
        cylinder: `<ellipse cx="16" cy="7" rx="10.5" ry="4"/><path d="M5.5 7v18c0 2.3 21 2.3 21 0V7"/><path d="M5.5 25c0 5.3 21 5.3 21 0"/>`,
        cone: `<ellipse cx="16" cy="26" rx="11" ry="3.5"/><path d="M16 3 5 26 M16 3 27 26"/>`,
        'hexagonal-prism': `<path d="M9 3h14l7 8-7 8H9l-7-8 7-8Z M9 16h14l7 8-7 6H9l-7-6 7-8Z M2 11v13 M30 11v13 M9 3v13 M23 3v13"/>`,
        torus: `<ellipse cx="16" cy="16" rx="13" ry="9"/><ellipse cx="16" cy="16" rx="6" ry="3.5"/><path d="M4 12c3 5 21 7 24 0 M4 20c4-5 20-7 24 0" opacity=".75"/>`,
        hemisphere: `<path d="M4 22a12 12 0 0 1 24 0Z"/><ellipse cx="16" cy="22" rx="12" ry="4"/><path d="M16 10v12" opacity=".6"/>`,
        sphere: `<circle cx="16" cy="16" r="12"/><ellipse cx="16" cy="16" rx="5.5" ry="12"/><path d="M5 11c6 3 16 3 22 0M5 21c6-3 16-3 22 0" opacity=".7"/>`,
        ellipsoid: `<ellipse cx="16" cy="16" rx="14" ry="8"/><ellipse cx="16" cy="16" rx="6" ry="8"/><path d="M3 13c7 4 19 4 26 0M3 19c7-4 19-4 26 0" opacity=".7"/>`
      };
      if (threeDIcons[tool]) {
        return `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${threeDIcons[tool]}</g></svg>`;
      }
      if (tool === 'line') return `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 27 27 5" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
      if (tool === 'square') return `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="5" width="22" height="22" fill="none" stroke="${stroke}" stroke-width="2"/></svg>`;
      if (tool === 'circle') return `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" fill="none" stroke="${stroke}" stroke-width="2"/></svg>`;
      const sides = {triangle:3,pentagon:5,hexagon:6,heptagon:7,octagon:8,nonagon:9,decagon:10,polygon:6};
      if (sides[tool]) {
        const pts = Array.from({length:sides[tool]},(_,i)=>`${(16+11*Math.cos(i*2*Math.PI/sides[tool]-Math.PI/2)).toFixed(2)},${(16+11*Math.sin(i*2*Math.PI/sides[tool]-Math.PI/2)).toFixed(2)}`).join(' ');
        return `<svg viewBox="0 0 32 32" aria-hidden="true"><polygon points="${pts}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/></svg>`;
      }
      const ptsByTool = {
        diamond:'16,3 28,16 16,29 4,16', rhombus:'10,4 28,16 22,28 4,16', kite:'16,3 27,13 17,29 5,14'
      };
      return `<svg viewBox="0 0 32 32" aria-hidden="true"><polygon points="${ptsByTool[tool] || '5,5 27,27'}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/></svg>`;
    }

    function renderOpenXShapeWheel() {
      if (!shapeWheelArc) return;
      const list = openxShapeMode === '2d' ? OPENX_2D_SHAPES : OPENX_3D_SHAPES;
      shapeWheelArc.innerHTML = '';
      const title = document.getElementById('shape-wheel-section-title');
      if (title) title.innerHTML = `${openxShapeMode.toUpperCase()} SHAPES <span>${list.length} tools</span>`;
      list.forEach(([tool,label]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'shape-wheel-item' + (currentTool === tool ? ' active' : '');
        button.dataset.shapeTool = tool;
        button.title = label;
        button.setAttribute('aria-label', label);
        button.innerHTML = `${openxShapeSvg(tool)}<span>${label}</span>`;
        button.addEventListener('click', (event) => {
          event.preventDefault(); event.stopPropagation();
          currentTool = tool;
          currentColor = openxShapeColor || '#000000';
          toolColors[tool] = currentColor;
          currentSize = toolSizes[tool] || 3;
          if (mainColorPicker) mainColorPicker.value = currentColor;
          document.querySelectorAll('.toolbar-bottom .tool').forEach(btn => btn.classList.remove('active'));
          document.getElementById('btnShapesGroup')?.classList.add('active');
          document.querySelectorAll('.shape-wheel-item').forEach(btn => btn.classList.toggle('active', btn === button));
          if (shapeWheelSelected) shapeWheelSelected.textContent = OPENX_3D_TOOLS.has(tool) ? `${label} selected · Select + drag to rotate` : `${label} selected`;
          updateSizePreview();
          shapeWheel?.classList.add('hidden');
          document.getElementById('btnShapesGroup')?.setAttribute('aria-label', `Shapes — ${label}`);
        });
        shapeWheelArc.appendChild(button);
      });
    }

    function setOpenXShapeColor(color) {
      if (!/^#[0-9a-f]{6}$/i.test(color)) return;
      openxShapeColor = color;
      currentColor = color;
      if (currentTool && OPENX_SHAPE_TOOLS.has(currentTool)) toolColors[currentTool] = color;
      if (mainColorPicker) mainColorPicker.value = color;
      shapeWheelSwatches?.querySelectorAll('button').forEach(btn => btn.classList.toggle('active', btn.dataset.color === color));
      if (shapeWheel) shapeWheel.style.setProperty('--shape-current-color', color);
      updateToolIcons();
      updateSizePreview();
    }

    if (shapeWheelSwatches) {
      shapeWheelSwatches.innerHTML = '';
      OPENX_SHAPE_COLORS.forEach(color => {
        const swatch = document.createElement('button');
        swatch.type = 'button'; swatch.className = 'shape-wheel-swatch';
        swatch.dataset.color = color; swatch.style.background = color;
        swatch.setAttribute('aria-label', `Shape colour ${color}`); swatch.title = color;
        if (color === '#ffffff') swatch.style.borderColor = 'rgba(148,163,184,.8)';
        swatch.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); setOpenXShapeColor(color); });
        shapeWheelSwatches.appendChild(swatch);
      });
    }
    shapeWheel?.querySelectorAll('[data-shape-mode]').forEach(button => {
      // Keep the shape palette alive while switching between 2D and 3D.
      button.addEventListener('pointerdown', e => e.stopPropagation());
      button.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        openxShapeMode = button.dataset.shapeMode;
        openxShapeStage = 'shapes';
        shapeWheel?.classList.remove('hidden', 'stage-mode');
        shapeWheel.querySelectorAll('[data-shape-mode]').forEach(tab => {
          const active = tab === button;
          tab.classList.toggle('active', active);
          tab.setAttribute('aria-selected', String(active));
        });
        renderOpenXShapeWheel();
      });
    });
    shapeWheelClose?.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); shapeWheel?.classList.add('hidden'); });
    shapeWheel?.addEventListener('pointerdown', e => e.stopPropagation());
    shapeWheel?.addEventListener('click', e => e.stopPropagation());
    shapeWheel?.classList.remove('stage-mode');
    renderOpenXShapeWheel();
    setOpenXShapeColor(currentColor || '#000000');
    const customShapeColor = document.getElementById('colorPicker');
    customShapeColor?.addEventListener('input', e => setOpenXShapeColor(e.target.value));
    const spectrum = document.getElementById('shape-spectrum');
    const crosshair = document.getElementById('shape-spectrum-crosshair');
    const chooseSpectrumColor = (event) => {
      if (!spectrum) return;
      const rect = spectrum.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      const hue = Math.round(x * 360) % 360;
      const sat = Math.round(100 * (1 - y * .35));
      const light = Math.round(100 - y * 100);
      const l = Math.max(0, Math.min(100, light));
      const c = (1 - Math.abs(2*l/100 - 1)) * sat/100;
      const hh = hue / 60, xx = c * (1 - Math.abs(hh % 2 - 1));
      let rgb = hh < 1 ? [c,xx,0] : hh < 2 ? [xx,c,0] : hh < 3 ? [0,c,xx] : hh < 4 ? [0,xx,c] : hh < 5 ? [xx,0,c] : [c,0,xx];
      const m = l/100 - c/2;
      const hex = '#' + rgb.map(v => Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
      setOpenXShapeColor(hex);
      if (crosshair) { crosshair.style.left = `${x*100}%`; crosshair.style.top = `${y*100}%`; }
      spectrum.setAttribute('aria-valuetext', hex);
    };
    let spectrumDragging = false;
    spectrum?.addEventListener('pointerdown', e => { spectrumDragging = true; spectrum.setPointerCapture?.(e.pointerId); chooseSpectrumColor(e); e.preventDefault(); });
    spectrum?.addEventListener('pointermove', e => { if (spectrumDragging) chooseSpectrumColor(e); });
    spectrum?.addEventListener('pointerup', () => { spectrumDragging = false; });
    spectrum?.addEventListener('pointercancel', () => { spectrumDragging = false; });
    shapeWheel?.querySelectorAll('[data-shape-mode]').forEach(button => {
      button.addEventListener('click', () => {
        shapeWheel.querySelectorAll('[data-shape-mode]').forEach(tab => {
          const active = tab.dataset.shapeMode === openxShapeMode;
          tab.classList.toggle('active', active);
          tab.setAttribute('aria-selected', String(active));
        });
      });
    });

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
      openOpenXTextEntry();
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
            if (['pen', 'highlighter', 'marker', 'glitter', 'textpen', 'chinese'].includes(toolName)) groupBtn = document.getElementById('btnStylusGroup');
            if (['line', 'circle', 'rect', 'square', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(toolName)) groupBtn = document.getElementById('btnShapesGroup');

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

    const btnMainExport = document.getElementById('btnMainExport');
    const exportDropdownMenu = document.getElementById('exportDropdownMenu');

    if (btnMainExport && exportDropdownMenu) {
      btnMainExport.addEventListener('click', (e) => {
        e.stopPropagation();
        exportDropdownMenu.classList.toggle('hidden');
        document.getElementById('moreDropdownMenu')?.classList.add('hidden');
        closePopovers();
      });
    }

    const imageInput = document.getElementById('imageInput');
    if (imageInput) {
      imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const maxWidth = 300;
            const scale = maxWidth / img.width;
            shapes.push({
              tool: 'image',
              imgObj: img,
              imgSrc: event.target.result,
              x: window.innerWidth / 2 - maxWidth / 2,
              y: window.innerHeight / 2 - (img.height * scale) / 2,
              w: maxWidth,
              h: img.height * scale
            });
            saveState();
            redrawBoard();
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
        document.getElementById('moreDropdownMenu')?.classList.add('hidden');
      });
    }

    // --- DYNAMIC CALLIGRAPHIC CHINESE PEN RENDERER ---
    function drawCalligraphicStroke(targetCtx, points, baseSize, color) {
      if (!points || points.length === 0) return;
      targetCtx.save();
      targetCtx.strokeStyle = color;
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';

      if (points.length === 1) {
        targetCtx.beginPath();
        targetCtx.arc(points[0].x, points[0].y, baseSize / 2, 0, Math.PI * 2);
        targetCtx.fillStyle = color;
        targetCtx.fill();
        targetCtx.restore();
        return;
      }

      let lastWidth = baseSize;

      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];

        // Teri math: Calculate distance
        const distance = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
        
        // Saved points mein time nahi hota, isliye standard 16ms (60fps) assume kiya hai taaki speed sahi nikle
        const time = 16; 
        const speed = distance / time;

        // Tera exact logic aur formula (baseSize ke according scale kiya hua taaki size slider chale)
        let targetWidth = 30 / (speed + 1.5) + 2;
        let currentWidth = lastWidth * 0.6 + targetWidth * 0.4;

        if (currentWidth > 40) currentWidth = 40;
        if (currentWidth < 2) currentWidth = 2;

        // Size slider ke hisab se width adjust ki hai
        let finalWidth = currentWidth * (baseSize / 10);

        targetCtx.lineWidth = finalWidth;
        targetCtx.beginPath();
        targetCtx.moveTo(p1.x, p1.y);
        targetCtx.lineTo(p2.x, p2.y);
        targetCtx.stroke();

        lastWidth = currentWidth;
      }
      targetCtx.restore();
    }

    function drawRainbowStroke(targetCtx, pts, size) {
      if (!pts || !pts.length) return;
      targetCtx.save();
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      targetCtx.lineWidth = size;

      if (pts.length === 1) {
        targetCtx.fillStyle = '#ff3b30';
        targetCtx.beginPath();
        targetCtx.arc(pts[0].x, pts[0].y, size / 2, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.restore();
        return;
      }

      // A single anti-aliased, smoothed path prevents the segmented/brush-like look.
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of pts) {
        minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
      }
      const dx = maxX - minX, dy = maxY - minY;
      const grad = targetCtx.createLinearGradient(minX, minY, maxX || minX + 1, (Math.abs(dx) + Math.abs(dy) < 1) ? minY + 1 : maxY);
      const stops = [
        [0.00, '#ff3b30'], [0.16, '#ff9500'], [0.32, '#ffcc00'],
        [0.48, '#34c759'], [0.64, '#00c7be'], [0.80, '#007aff'], [1.00, '#af52de']
      ];
      stops.forEach(([stop, color]) => grad.addColorStop(stop, color));
      targetCtx.strokeStyle = grad;

      targetCtx.beginPath();
      targetCtx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 2) {
        targetCtx.lineTo(pts[1].x, pts[1].y);
      } else {
        for (let i = 1; i < pts.length - 1; i++) {
          const p = pts[i], n = pts[i + 1];
          targetCtx.quadraticCurveTo(p.x, p.y, (p.x + n.x) / 2, (p.y + n.y) / 2);
        }
        const last = pts[pts.length - 1];
        targetCtx.lineTo(last.x, last.y);
      }
      targetCtx.stroke();
      targetCtx.restore();
    }
    function renderShapesToCanvas(targetCtx, pageShapes, scaleMultiplier, width, height) {
      targetCtx.save();
      drawBackground(targetCtx, width, height);
      targetCtx.scale(scaleMultiplier, scaleMultiplier);
      
      pageShapes.forEach(stroke => {
        if (['image', 'text', 'line', 'rect', 'square', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(stroke.tool)) {
          targetCtx.save();
          if (stroke.tool === 'image' && stroke.imgObj) {
            targetCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
          } else if (stroke.tool === 'text') {
            targetCtx.font = `${Math.max(14, stroke.size * 5)}px sans-serif`;
            targetCtx.fillStyle = stroke.color || '#172033';
            targetCtx.fillText(stroke.text, stroke.x, stroke.y + stroke.size * 4);
          } else {
            targetCtx.globalCompositeOperation = 'source-over';
            targetCtx.lineCap = 'round';
            targetCtx.lineJoin = 'round';
            targetCtx.strokeStyle = stroke.color;
            targetCtx.lineWidth = stroke.size;
            drawShapePath(targetCtx, stroke);
          }
          targetCtx.restore();
        }
      });
      targetCtx.restore();

      const inkCanvas = document.createElement('canvas');
      inkCanvas.width = width;
      inkCanvas.height = height;
      const inkCtx = inkCanvas.getContext('2d');
      inkCtx.scale(scaleMultiplier, scaleMultiplier);

      pageShapes.forEach(stroke => {
    if (['pen', 'marker', 'highlighter', 'eraser', 'glitter', 'textpen', 'chinese', 'formulapen'].includes(stroke.tool)) {
            inkCtx.save();
          if (stroke.tool === 'chinese') {
            drawCalligraphicStroke(inkCtx, stroke.points, stroke.size, stroke.color);
          } else {
            if (stroke.tool === 'highlighter') {
              inkCtx.globalAlpha = 0.35;
              inkCtx.globalCompositeOperation = 'source-over'; 
              inkCtx.lineWidth = stroke.size;
            } else {
              inkCtx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
              const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
              inkCtx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;
            }
            inkCtx.lineCap = 'round';
            inkCtx.lineJoin = 'round';
            inkCtx.strokeStyle = stroke.color;
            
            inkCtx.beginPath();
            const pts = stroke.points;
            if (pts && pts.length > 0) {
              inkCtx.moveTo(pts[0].x, pts[0].y);
              for (let i = 1; i < pts.length - 1; i++) {
                const mid = { x: (pts[i].x + pts[i+1].x) / 2, y: (pts[i].y + pts[i+1].y) / 2 };
                inkCtx.quadraticCurveTo(pts[i].x, pts[i].y, mid.x, mid.y);
              }
              inkCtx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
            }
            if (stroke.tool === 'glitter') {
                inkCtx.lineWidth = stroke.size; inkCtx.stroke();
                inkCtx.save(); inkCtx.strokeStyle = 'white'; inkCtx.lineWidth = stroke.size * 0.4;
                inkCtx.setLineDash([1, stroke.size * 1.5]); inkCtx.stroke(); inkCtx.restore();
            } else if (stroke.tool === 'marker') {
                drawRainbowStroke(inkCtx, stroke.points, stroke.size);
            } else {
                inkCtx.stroke();
            }
          }
          inkCtx.restore();
        }
      });

      targetCtx.save();
      targetCtx.setTransform(1, 0, 0, 1, 0, 0);
      targetCtx.drawImage(inkCanvas, 0, 0);
      targetCtx.restore();
    }

    function generatePageImage(pageShapes, scaleForThumb = 0.15, quality = 0.92) {
      // Stable opaque thumbnail canvas prevents fractional canvas sizing from
      // producing clipped or empty-looking page previews.
      const cssW = Math.max(1, window.innerWidth);
      const cssH = Math.max(1, window.innerHeight);
      const thumbW = 640;
      const thumbH = Math.max(360, Math.round(thumbW * cssH / cssW));
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = thumbW; tempCanvas.height = thumbH;
      const tCtx = tempCanvas.getContext('2d', { alpha: false });
      tCtx.fillStyle = '#ffffff'; tCtx.fillRect(0, 0, thumbW, thumbH);
      renderShapesToCanvas(tCtx, Array.isArray(pageShapes) ? pageShapes : [], thumbW / cssW, thumbW, thumbH);
      return tempCanvas.toDataURL('image/jpeg', quality);
    }

    function getOpenXExportSettings() {
      const resolution = document.getElementById('exportResolution')?.value || 'hd';
      const qualityName = document.getElementById('exportQuality')?.value || 'high';
      const scale = resolution === 'ultra' ? 2 : (resolution === 'standard' ? 0.75 : 1.25);
      const quality = qualityName === 'low' ? 0.62 : (qualityName === 'medium' ? 0.82 : 0.96);
      return { resolution, qualityName, scale, quality };
    }

    let pendingExportCallback = null;
    let pagePickerFormat = 'pdf';
    let exportFileName = 'optenx-smartboard';

    function openPagePicker(callback, format = 'pdf') {
      syncCurrentPage();
      pendingExportCallback = callback;
      pagePickerFormat = format;
      const title = document.querySelector('#page-picker-modal h2');
      if (title) title.textContent = `Export ${format.toUpperCase()}`;
      const confirmBtn = document.getElementById('confirmExportBtn');
      if (confirmBtn) confirmBtn.textContent = `Export ${format.toUpperCase()}`;
      const fileNameInput = document.getElementById('exportFileNameInput');
      if (fileNameInput) fileNameInput.value = `optenx-smartboard.${format === 'ppt' ? 'pptx' : format}`;
      const modeSelect = document.getElementById('exportPageMode');
      if (modeSelect) modeSelect.value = 'select';
      const modal = document.getElementById('page-picker-modal');
      const grid = document.getElementById('pageGrid');
      grid.innerHTML = '';
      
      pagesData.forEach((page, index) => {
        const thumbUrl = generatePageImage(page.shapes, 0.15, 0.92); 
        
        const card = document.createElement('div');
        card.className = 'page-card selected'; 
        card.dataset.index = index;
        card.style.cssText = 'border:2px solid #5d35ff; border-radius:10px; background:#ffffff; cursor:pointer; overflow:hidden; position:relative; box-shadow:0 3px 12px rgba(15,23,42,0.10); transition:transform 0.12s,border-color 0.12s; min-width:0;';
        
        card.innerHTML = `
          <div style="padding:10px 14px; background:#f0f4f8; border-bottom:1px solid #e0e4e8; font-size:14px; font-weight:700; color:#334155; display:flex; justify-content:space-between; align-items:center;">
            <span>Page ${index + 1}</span>
            <div class="check-icon" style="height:20px; width:20px; background:#5d35ff; color:white; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px;">✓</div>
          </div>
          <div style="height:140px; width:100%; display:flex; justify-content:center; align-items:center; background:#e2e8f0; position:relative;">
            <img src="${thumbUrl}" style="max-width:100%; max-height:100%; object-fit:contain; pointer-events:none;" />
          </div>
        `;
        
        card.addEventListener('click', () => {
          card.classList.toggle('selected');
          if (card.classList.contains('selected')) {
            card.style.borderColor = '#5d35ff';
            card.querySelector('.check-icon').style.background = '#5d35ff';
            card.querySelector('.check-icon').style.color = 'white';
          } else {
            card.style.borderColor = 'transparent';
            card.querySelector('.check-icon').style.background = '#cbd5e1';
            card.querySelector('.check-icon').style.color = 'transparent';
          }
        });
        grid.appendChild(card);
      });
      
      document.getElementById('selectAllBtn').onclick = () => {
        const cards = grid.querySelectorAll('.page-card');
        const allSelected = Array.from(cards).every(c => c.classList.contains('selected'));
        
        cards.forEach(card => {
           if (allSelected) {
             card.classList.remove('selected');
             card.style.borderColor = 'transparent';
             card.querySelector('.check-icon').style.background = '#cbd5e1';
             card.querySelector('.check-icon').style.color = 'transparent';
           } else {
             card.classList.add('selected');
             card.style.borderColor = '#5d35ff';
             card.querySelector('.check-icon').style.background = '#5d35ff';
             card.querySelector('.check-icon').style.color = 'white';
           }
        });
      };

      if (modeSelect) modeSelect.onchange = () => {
        const cards = Array.from(grid.querySelectorAll('.page-card'));
        const mode = modeSelect.value;
        cards.forEach((card, i) => {
          const selected = mode === 'all' || (mode === 'current' && i === Math.max(0, (typeof currentPageIndex === 'number' ? currentPageIndex : 0))) || mode === 'select';
          card.classList.toggle('selected', selected);
          card.style.borderColor = selected ? '#60a5fa' : 'transparent';
          const check = card.querySelector('.check-icon');
          if (check) { check.style.background = selected ? '#2563eb' : '#334155'; check.style.color = selected ? '#fff' : 'transparent'; }
        });
      };
      // Thumbnails follow the reference palette: compact horizontal cards, swipe/scroll to see every page.
      grid.style.cssText = 'padding:20px;display:flex;flex-direction:row;align-items:flex-start;gap:16px;overflow:auto;flex:1;background:#0b1220;';
      grid.querySelectorAll('.page-card').forEach(card => { card.style.cssText += 'flex:0 0 220px;border-radius:8px;background:#111c2e;border-color:#2563eb;'; const head=card.firstElementChild; if(head) head.style.cssText='padding:10px 12px;background:#111c2e;border-bottom:1px solid #26364d;font-size:13px;font-weight:700;color:#e5edf8;display:flex;justify-content:space-between;align-items:center;'; const preview=card.children[1]; if(preview) preview.style.cssText='height:118px;width:100%;display:flex;justify-content:center;align-items:center;background:#fff;position:relative;padding:8px;box-sizing:border-box;'; });
      modal.style.display = 'flex';
    }

    function closePagePicker() {
      document.getElementById('page-picker-modal').style.display = 'none';
      pendingExportCallback = null;
    }

    function downloadFile(filename, content) {
      const blob = new Blob([content], { type: 'application/octet-stream' });
      const link = document.createElement('a');
      link.download = filename;
      link.href = URL.createObjectURL(blob);
      link.click();
    }

    document.getElementById('btnSaveCurrent')?.addEventListener('click', () => {
      let fileName = prompt("Enter a file name for this page:", `smartboard-page-${currentPageIndex + 1}`);
      if (!fileName) return; 
      if (!fileName.endsWith('.oxsb')) fileName += '.oxsb';

      syncCurrentPage();
      const singlePageData = {
        version: "1.1",
        pages: [{
          shapes: pagesData[currentPageIndex].shapes.map(s => {
            if (s.tool === 'image') return { ...s, imgObj: null };
        if (s.tool === 'video') return { ...s, videoObj: null };
            return s;
          })
        }]
      };
      downloadFile(fileName, JSON.stringify(singlePageData));
    });

    document.getElementById('btnSaveAll')?.addEventListener('click', () => {
      openPagePicker((exportIndices) => {
        let fileName = prompt("Enter a file name for this project:", "smartboard-document");
        if (!fileName) return; 
        if (!fileName.endsWith('.oxsb')) fileName += '.oxsb';

        const exportPages = exportIndices.map(idx => ({
          shapes: pagesData[idx].shapes.map(s => {
            if (s.tool === 'image') return { ...s, imgObj: null };
        if (s.tool === 'video') return { ...s, videoObj: null };
            return s;
          })
        }));

        downloadFile(fileName, JSON.stringify({ version: "1.1", pages: exportPages }));
      });
    });

    const btnOpenDoc = document.getElementById('btnOpenDoc');
    const projectInput = document.getElementById('projectInput');
    if (btnOpenDoc && projectInput) {
      btnOpenDoc.addEventListener('click', () => projectInput.click());
      projectInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target.result);
            if (data.pages && Array.isArray(data.pages)) {
              pagesData = data.pages.map(p => ({
                // app.js mein projectInput.addEventListener ke andar ye change karein:
    shapes: p.shapes.map(s => {
      if (s.tool === 'image' && s.imgSrc) {
        const img = new Image();
        // YEH LINE MISSING THI: Image load hone ke baad board ko wapas draw karna zaroori hai
        img.onload = () => redrawBoard(); 
        img.src = s.imgSrc;
        return { ...s, imgObj: img };
      }
      return s;
    }),
                undoStack: [], redoStack: []
              }));
              loadPage(0);
            }
          } catch (err) { alert("Invalid board document file."); }
        };
        reader.readAsText(file);
      });
    }

    document.getElementById('btnExportPDF')?.addEventListener('click', async () => {
      openPagePicker((exportIndices) => {
        let fileName = `${exportFileName || 'optenx-smartboard'}.pdf`;

        if (!window.jspdf) {
          alert("PDF library is missing. Check your internet connection.");
          return;
        }
        
        const loader = document.getElementById('export-loader');
        if(loader) loader.style.display = 'flex';

        setTimeout(() => {
          try {
            const { jsPDF } = window.jspdf;
            
            const { scale: resolutionScale, quality } = getOpenXExportSettings();
        const MAX_EXPORT_WIDTH = 3840;
        const cssW = window.innerWidth;
        const cssH = window.innerHeight;
        const dpr = window.devicePixelRatio || 1;
        let exportScale = Math.max(0.5, dpr * resolutionScale);
        if ((cssW * exportScale) > MAX_EXPORT_WIDTH) exportScale = MAX_EXPORT_WIDTH / cssW;

        const exportWidth = cssW * exportScale;
            const exportHeight = cssH * exportScale;

            const pdf = new jsPDF('landscape', 'px', [exportWidth, exportHeight]);
            
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = exportWidth;
            tempCanvas.height = exportHeight;
            const tCtx = tempCanvas.getContext('2d');

            exportIndices.forEach((pageIdx, step) => {
              renderShapesToCanvas(tCtx, pagesData[pageIdx].shapes, exportScale, exportWidth, exportHeight);
              const imgData = tempCanvas.toDataURL('image/jpeg', quality);
              if (step > 0) pdf.addPage([exportWidth, exportHeight], 'landscape');
              pdf.addImage(imgData, 'JPEG', 0, 0, exportWidth, exportHeight);
            });

            pdf.save(fileName);

          } catch (error) {
            console.error("PDF Export failed:", error);
            alert("An error occurred. The board might be too large for the device memory.");
          } finally {
            if(loader) loader.style.display = 'none';
          }
        }, 50);
      });
    });

    function cloneShapeLightweight(s) {
      if (s.points) return { ...s, points: s.points.map(p => ({ x: p.x, y: p.y })) };
      return { ...s };
    }

    function saveState() {
      undoStack.push(shapes.map(cloneShapeLightweight));
      if (undoStack.length > 25) undoStack.shift();
      redoStack = [];
    }

    document.getElementById('btnUndo')?.addEventListener('click', () => {
      if (undoStack.length > 1) {
        redoStack.push(undoStack.pop());
        const restoredState = undoStack[undoStack.length - 1];
        shapes = JSON.parse(JSON.stringify(restoredState));
        
        shapes.forEach((s, idx) => {
          if (s.tool === 'image') s.imgObj = restoredState[idx].imgObj;
          if (s.tool === 'video' && s.videoSrc) { const v=document.createElement('video'); v.src=s.videoSrc; v.controls=true; v.playsInline=true; v.preload='metadata'; s.videoObj=v; }
        });
        redrawBoard();
      }
    });

    document.getElementById('btnRedo')?.addEventListener('click', () => {
      if (redoStack.length > 0) {
        const nextState = redoStack.pop();
        undoStack.push(nextState);
        shapes = JSON.parse(JSON.stringify(nextState));
        
        shapes.forEach((s, idx) => {
          if (s.tool === 'image') s.imgObj = nextState[idx].imgObj;
        if (s.tool === 'video' && s.videoSrc) { const v=document.createElement('video'); v.src=s.videoSrc; v.controls=true; v.playsInline=true; v.preload='metadata'; s.videoObj=v; }
        });
        redrawBoard();
      }
    });

    function getClusters(pointersMap, radius) {
      const pointers = Array.from(pointersMap.entries()).map(([id, data]) => {
        const lastPt = data.points[data.points.length - 1];
        return { id, x: lastPt.x, y: lastPt.y, data };
      });

      const clusters = [];
      const visited = new Set();

      for (let i = 0; i < pointers.length; i++) {
        if (visited.has(pointers[i].id)) continue;
        const cluster = [pointers[i]];
        visited.add(pointers[i].id);
        let queue = [pointers[i]];
        
        while (queue.length > 0) {
          const current = queue.shift();
          for (let j = 0; j < pointers.length; j++) {
            if (!visited.has(pointers[j].id)) {
              const dist = Math.hypot(current.x - pointers[j].x, current.y - pointers[j].y);
              if (dist <= radius) {
                visited.add(pointers[j].id);
                cluster.push(pointers[j]);
                queue.push(pointers[j]);
              }
            }
          }
        }
        clusters.push(cluster);
      }
      return clusters;
    }

    function processEraserClusters() {
      if (activePointers.size === 0 && activeErasers.size === 0) return;
      const clusters = getClusters(activePointers, CLUSTER_PROXIMITY_RADIUS);
      const currentEraserIds = new Set();

      clusters.forEach(cluster => {
        // AFTER:
if (cluster.length >= 3) {
          const cx = cluster.reduce((sum, p) => sum + p.x, 0) / cluster.length;
          const cy = cluster.reduce((sum, p) => sum + p.y, 0) / cluster.length;
          const clusterId = cluster.map(p => p.id).sort().join('_');
          currentEraserIds.add(clusterId);

          cluster.forEach(p => p.data.isInvalidated = true);

          let eStroke = activeErasers.get(clusterId);
          if (!eStroke) {
            eStroke = { tool: 'eraser', isPalm: true, color: '#000000', size: 4, points: [] };
            activeErasers.set(clusterId, eStroke);
          }
          eStroke.points.push({ x: cx, y: cy });
          
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.arc(cx, cy, PALM_ERASER_RADIUS, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          scheduleDraftRender();
        }
      });

      for (const [eId, eStroke] of activeErasers.entries()) {
        if (!currentEraserIds.has(eId)) {
          if (eStroke.points.length > 0) {
            shapes.push({
              tool: 'eraser',
              isPalm: true,
              points: [...eStroke.points],
              color: '#000000',
              size: 4
            });
          }
          activeErasers.delete(eId);
        }
      }
    }

    function drawShapePath(targetCtx, stroke) {
      const threeDTools = new Set(['cube','cuboid','pyramid','cylinder','cone','hexagonal-prism','torus','hemisphere','sphere','ellipsoid']);
      let x1, y1, x2, y2;
      if (stroke.x !== undefined && stroke.w !== undefined) {
        x1 = stroke.x; y1 = stroke.y; x2 = stroke.x + stroke.w; y2 = stroke.y + stroke.h;
      } else if (stroke.x !== undefined && stroke.radius !== undefined) {
        x1 = stroke.x - stroke.radius; y1 = stroke.y - stroke.radius; x2 = stroke.x + stroke.radius; y2 = stroke.y + stroke.radius;
      } else {
        x1 = stroke.x1; y1 = stroke.y1; x2 = stroke.x2; y2 = stroke.y2;
      }
      const w = x2 - x1, h = y2 - y1;
      const cx = x1 + w/2, cy = y1 + h/2;
      const minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
      const minY = Math.min(y1, y2), maxY = Math.max(y1, y2);

      if (threeDTools.has(stroke.tool)) {
        drawOpenX3DObject(targetCtx, stroke, minX, minY, Math.max(24, Math.abs(w)), Math.max(24, Math.abs(h)));
        return;
      }

      targetCtx.beginPath();
      if (stroke.tool === 'line') {
        targetCtx.moveTo(x1, y1); targetCtx.lineTo(x2, y2);
      } else if (['rect','square'].includes(stroke.tool)) {
        const side = stroke.tool === 'square' ? Math.min(Math.abs(w), Math.abs(h)) : null;
        targetCtx.rect(minX, minY, side || Math.abs(w), side || Math.abs(h));
      } else if (stroke.tool === 'circle') {
        if (stroke.radius) targetCtx.arc(stroke.x, stroke.y, stroke.radius, 0, Math.PI * 2);
        else targetCtx.ellipse(cx, cy, Math.abs(w/2), Math.abs(h/2), 0, 0, Math.PI * 2);
      } else if (stroke.tool === 'triangle') {
        targetCtx.moveTo(cx, minY); targetCtx.lineTo(maxX, maxY); targetCtx.lineTo(minX, maxY); targetCtx.closePath();
      } else if (['pentagon','hexagon','heptagon','octagon','nonagon','decagon','polygon'].includes(stroke.tool)) {
        const sides = {pentagon:5,hexagon:6,heptagon:7,octagon:8,nonagon:9,decagon:10,polygon:6}[stroke.tool];
        for (let i=0;i<sides;i++) {
          const a = i * Math.PI * 2 / sides - Math.PI / 2;
          const px = cx + Math.abs(w/2) * Math.cos(a), py = cy + Math.abs(h/2) * Math.sin(a);
          if (!i) targetCtx.moveTo(px,py); else targetCtx.lineTo(px,py);
        }
        targetCtx.closePath();
      } else if (stroke.tool === 'diamond') {
        targetCtx.moveTo(cx,minY); targetCtx.lineTo(maxX,cy); targetCtx.lineTo(cx,maxY); targetCtx.lineTo(minX,cy); targetCtx.closePath();
      } else if (stroke.tool === 'rhombus') {
        targetCtx.moveTo(minX + Math.abs(w)*.3,minY); targetCtx.lineTo(maxX,minY + Math.abs(h)*.5); targetCtx.lineTo(maxX - Math.abs(w)*.3,maxY); targetCtx.lineTo(minX, minY + Math.abs(h)*.5); targetCtx.closePath();
      } else if (stroke.tool === 'kite') {
        targetCtx.moveTo(cx,minY); targetCtx.lineTo(maxX,minY + Math.abs(h)*.38); targetCtx.lineTo(cx,maxY); targetCtx.lineTo(minX,minY + Math.abs(h)*.42); targetCtx.closePath();
      }
      targetCtx.stroke();
    }

    // A compact 3D mesh renderer: vertices and faces are genuine 3D geometry,
    // projected onto the Smartboard canvas after X/Y/Z rotation.
    function drawOpenX3DObject(ctx3d, shape, x, y, width, height) {
      const tool = shape.tool;
      const vertices = [], faces = [];
      const addV = (a,b,c) => { vertices.push([a,b,c]); return vertices.length-1; };
      const addFace = indices => faces.push(indices);
      const ring = (count, radius, yy, zScale=1) => Array.from({length:count},(_,i)=>addV(radius*Math.cos(i*2*Math.PI/count), yy, zScale*radius*Math.sin(i*2*Math.PI/count)));
      if (tool === 'cube' || tool === 'cuboid') {
        const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]; v.forEach(p=>addV(...p));
        [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]].forEach(addFace);
      } else if (tool === 'pyramid') {
        [[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1],[0,-1.25,0]].forEach(p=>addV(...p));
        [[0,3,2,1],[0,1,4],[1,2,4],[2,3,4],[3,0,4]].forEach(addFace);
      } else if (tool === 'cone') {
        const base=ring(24,1,0); const tip=addV(0,-1.35,0);
        for(let i=0;i<24;i++) addFace([base[i],base[(i+1)%24],tip]); addFace([...base].reverse());
      } else if (tool === 'cylinder' || tool === 'hexagonal-prism') {
        const n=tool==='hexagonal-prism'?6:28, top=ring(n,1,-.85), bottom=ring(n,1,.85);
        for(let i=0;i<n;i++) addFace([top[i],top[(i+1)%n],bottom[(i+1)%n],bottom[i]]);
        addFace([...top]); addFace([...bottom].reverse());
      } else if (tool === 'sphere' || tool === 'ellipsoid' || tool === 'hemisphere') {
        const latSteps=tool==='hemisphere'?8:14, lonSteps=28;
        const rows=[];
        for(let lat=0;lat<=latSteps;lat++) {
          const theta=tool==='hemisphere' ? (lat/latSteps)*(Math.PI/2) : (lat/latSteps)*Math.PI;
          const row=[];
          for(let lon=0;lon<lonSteps;lon++) {
            const phi=lon/lonSteps*Math.PI*2;
            row.push(addV(Math.sin(theta)*Math.cos(phi), -Math.cos(theta), Math.sin(theta)*Math.sin(phi)));
          }
          rows.push(row);
        }
        for(let r=0;r<latSteps;r++) for(let c=0;c<lonSteps;c++) addFace([rows[r][c],rows[r][(c+1)%lonSteps],rows[r+1][(c+1)%lonSteps],rows[r+1][c]]);
        if(tool==='hemisphere') addFace([...rows[rows.length-1]].reverse());
      } else if (tool === 'torus') {
        const major=30, minor=12, rows=[];
        for(let i=0;i<major;i++) {
          const u=i/major*Math.PI*2, row=[];
          for(let j=0;j<minor;j++) {
            const v=j/minor*Math.PI*2, r=.68+.28*Math.cos(v);
            row.push(addV(r*Math.cos(u), .28*Math.sin(v), r*Math.sin(u)));
          }
          rows.push(row);
        }
        for(let i=0;i<major;i++) for(let j=0;j<minor;j++) addFace([rows[i][j],rows[(i+1)%major][j],rows[(i+1)%major][(j+1)%minor],rows[i][(j+1)%minor]]);
      }
      const rx = shape.rotationX ?? -0.38, ry = shape.rotationY ?? 0.55, rz = shape.rotationZ ?? 0;
      const sx = width * .43, sy = height * .43, sz = Math.min(width,height) * .43;
      const projected = vertices.map(v => {
        let [vx,vy,vz]=v;
        let cy=Math.cos(rx), syx=Math.sin(rx); [vy,vz]=[vy*cy-vz*syx,vy*syx+vz*cy];
        let cx=Math.cos(ry), sxr=Math.sin(ry); [vx,vz]=[vx*cx+vz*sxr,-vx*sxr+vz*cx];
        let cz=Math.cos(rz), szr=Math.sin(rz); [vx,vy]=[vx*cz-vy*szr,vx*szr+vy*cz];
        const scale = 1 / Math.max(.58, 1 + vz*.12);
        return {x:x+width/2+vx*sx*scale, y:y+height/2+vy*sy*scale-vz*sz*.18, z:vz};
      });
      const ordered=faces.map(face=>({face,depth:face.reduce((sum,i)=>sum+projected[i].z,0)/face.length})).sort((a,b)=>a.depth-b.depth);
      ctx3d.save();
      ordered.forEach(({face,depth})=>{
        ctx3d.beginPath(); face.forEach((index,i)=>{const p=projected[index]; if(i===0)ctx3d.moveTo(p.x,p.y);else ctx3d.lineTo(p.x,p.y);}); ctx3d.closePath();
        const baseColor=shape.color || '#000000';
        ctx3d.globalAlpha = tool==='torus' ? .16 : Math.max(.07,Math.min(.24,.15-depth*.035));
        ctx3d.fillStyle=baseColor; ctx3d.fill();
        ctx3d.globalAlpha=.95; ctx3d.strokeStyle=baseColor; ctx3d.lineWidth=Math.max(1,shape.size||2); ctx3d.stroke();
      });
      ctx3d.restore();
    }

    function getShapeBounds(shape) {
      if (!shape) return null;
      if (shape.tool === 'line') {
        return { minX: Math.min(shape.x1, shape.x2), minY: Math.min(shape.y1, shape.y2), maxX: Math.max(shape.x1, shape.x2), maxY: Math.max(shape.y1, shape.y2) };
      }
      if (shape.tool === 'circle') {
        return { minX: shape.x - shape.radius, minY: shape.y - shape.radius, maxX: shape.x + shape.radius, maxY: shape.y + shape.radius };
      }
      if (['rect','square','image','video','text','triangle','pentagon','hexagon','heptagon','octagon','nonagon','decagon','polygon','diamond','rhombus','kite','cylinder','cube','cuboid','pyramid','cone','hexagonal-prism','torus','hemisphere','sphere','ellipsoid'].includes(shape.tool)) {
        const w = shape.w || (shape.tool === 'text' ? Math.max(20, (shape.text?.length || 1) * (shape.size || 4) * 3) : 0);
        const h = shape.h || (shape.tool === 'text' ? Math.max(20, (shape.size || 4) * 5) : 0);
        return { minX: Math.min(shape.x, shape.x + w), minY: Math.min(shape.y, shape.y + h), maxX: Math.max(shape.x, shape.x + w), maxY: Math.max(shape.y, shape.y + h) };
      }
      if (shape.points?.length) {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        shape.points.forEach(pt => { minX = Math.min(minX, pt.x); minY = Math.min(minY, pt.y); maxX = Math.max(maxX, pt.x); maxY = Math.max(maxY, pt.y); });
        return { minX, minY, maxX, maxY };
      }
      return null;
    }

    function getSelectionBounds(list = selectedShapes) {
      if (!list?.length) return null;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      list.forEach(shape => {
        const b = getShapeBounds(shape);
        if (!b) return;
        minX = Math.min(minX, b.minX); minY = Math.min(minY, b.minY);
        maxX = Math.max(maxX, b.maxX); maxY = Math.max(maxY, b.maxY);
      });
      if (!Number.isFinite(minX)) return null;
      return { minX, minY, maxX, maxY, width: Math.max(1, maxX-minX), height: Math.max(1, maxY-minY) };
    }

    function pointInsideSelection(x, y, padding = 10) {
      const b = getSelectionBounds();
      return !!b && x >= b.minX-padding && x <= b.maxX+padding && y >= b.minY-padding && y <= b.maxY+padding;
    }

    function getResizeHandleAtPosition(x, y) {
      const b = getSelectionBounds();
      if (!b) return null;

      const midX = (b.minX + b.maxX) / 2;
      const midY = (b.minY + b.maxY) / 2;

      // 4 corners + vertical (top/bottom) + horizontal (left/right)
      const handles = {
        nw: { x: b.minX, y: b.minY },
        ne: { x: b.maxX, y: b.minY },
        sw: { x: b.minX, y: b.maxY },
        se: { x: b.maxX, y: b.maxY },
        t:  { x: midX,   y: b.minY },
        b:  { x: midX,   y: b.maxY },
        l:  { x: b.minX, y: midY },
        r:  { x: b.maxX, y: midY }
      };

      for (const [corner, pt] of Object.entries(handles)) {
        if (Math.hypot(x - pt.x, y - pt.y) <= 18) {
          return { corner, bounds: b };
        }
      }
      return null;
    }

    function cloneSelectionGeometry(shape) {
      return {
        shape,
        x:shape.x, y:shape.y, w:shape.w, h:shape.h, radius:shape.radius,
        x1:shape.x1, y1:shape.y1, x2:shape.x2, y2:shape.y2,
        size:shape.size,
        points:shape.points ? shape.points.map(p => ({...p})) : null
      };
    }

    function beginSelectionResize(handleInfo, pointerX, pointerY) {
      const b = handleInfo.bounds;
      const midX = (b.minX + b.maxX) / 2;
      const midY = (b.minY + b.maxY) / 2;

      // The stationary anchor point depends on which handle is dragged
      const anchors = {
        nw: { x: b.maxX, y: b.maxY },
        ne: { x: b.minX, y: b.maxY },
        sw: { x: b.maxX, y: b.minY },
        se: { x: b.minX, y: b.minY },
        t:  { x: midX,   y: b.maxY },
        b:  { x: midX,   y: b.minY },
        l:  { x: b.maxX, y: midY },
        r:  { x: b.minX, y: midY }
      };

      selectionResizeState = {
        corner: handleInfo.corner,
        bounds: { ...b },
        anchor: anchors[handleInfo.corner],
        startPointer: { x: pointerX, y: pointerY },
        items: selectedShapes.map(cloneSelectionGeometry)
      };
    }

    function resizeSelectedGroup(pointerX, pointerY) {
      const state = selectionResizeState;
      if (!state) return;

      const { bounds: b, anchor, corner } = state;
      const midX = (b.minX + b.maxX) / 2;
      const midY = (b.minY + b.maxY) / 2;

      const startHandles = {
        nw: { x: b.minX, y: b.minY },
        ne: { x: b.maxX, y: b.minY },
        sw: { x: b.minX, y: b.maxY },
        se: { x: b.maxX, y: b.maxY },
        t:  { x: midX,   y: b.minY },
        b:  { x: midX,   y: b.maxY },
        l:  { x: b.minX, y: midY },
        r:  { x: b.maxX, y: midY }
      };

      const startPt = startHandles[corner];
      const baseDx = startPt.x - anchor.x;
      const baseDy = startPt.y - anchor.y;
      const currDx = pointerX - anchor.x;
      const currDy = pointerY - anchor.y;

      let sx = 1;
      let sy = 1;

      // Pure vertical resize
      if (corner === 't' || corner === 'b') {
        sy = Math.abs(baseDy) > 0.001 ? Math.max(0.08, currDy / baseDy) : 1;
        sx = 1;
      }
      // Pure horizontal resize
      else if (corner === 'l' || corner === 'r') {
        sx = Math.abs(baseDx) > 0.001 ? Math.max(0.08, currDx / baseDx) : 1;
        sy = 1;
      }
      // Corner resize (proportional scale)
      else {
        const rawSx = Math.abs(baseDx) > 0.001 ? currDx / baseDx : 1;
        const rawSy = Math.abs(baseDy) > 0.001 ? currDy / baseDy : 1;
        const scale = Math.max(0.08, Math.min(20, Math.min(Math.abs(rawSx), Math.abs(rawSy))));
        sx = scale;
        sy = scale;
      }

      state.items.forEach(orig => {
        const s = orig.shape;
        const tx = v => anchor.x + (v - anchor.x) * sx;
        const ty = v => anchor.y + (v - anchor.y) * sy;

        if (s.tool === 'line') {
          s.x1 = tx(orig.x1);
          s.y1 = ty(orig.y1);
          s.x2 = tx(orig.x2);
          s.y2 = ty(orig.y2);
        } else if (s.tool === 'circle') {
          s.x = tx(orig.x);
          s.y = ty(orig.y);
          s.radius = Math.max(2, Math.abs(orig.radius || 1) * Math.max(sx, sy));
        } else if (orig.points) {
          s.points = orig.points.map(pt => ({ x: tx(pt.x), y: ty(pt.y) }));
        } else {
          if (orig.x != null) s.x = tx(orig.x);
          if (orig.y != null) s.y = ty(orig.y);
          if (orig.w != null) s.w = Math.max(5, Math.abs(orig.w) * sx);
          if (orig.h != null) s.h = Math.max(5, Math.abs(orig.h) * sy);

          // Text shapes (both Text Pen OCR and Add Text) render from `size`,
          // not from their selection-box w/h. Scale the font size as well so
          // resizing the selection actually changes the visible text.
          if (s.tool === 'text' && orig.size != null) {
            const textScale = Math.max(0.08, Math.min(20, Math.sqrt(Math.abs(sx * sy))));
            s.size = Math.max(1, Math.abs(orig.size) * textScale);
          }
        }
      });
    }

    function pointInPolygon(point, polygon) {
      if (!polygon || polygon.length < 3) return false;
      let inside = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x, yi = polygon[i].y;
        const xj = polygon[j].x, yj = polygon[j].y;
        const intersect = ((yi > point.y) !== (yj > point.y)) &&
          (point.x < (xj - xi) * (point.y - yi) / ((yj - yi) || 1e-9) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    }

    function segmentsIntersect(a, b, c, d) {
      const cross = (p,q,r) => (q.x-p.x)*(r.y-p.y) - (q.y-p.y)*(r.x-p.x);
      const c1 = cross(a,b,c), c2 = cross(a,b,d), c3 = cross(c,d,a), c4 = cross(c,d,b);
      if (((c1 > 0 && c2 < 0) || (c1 < 0 && c2 > 0)) && ((c3 > 0 && c4 < 0) || (c3 < 0 && c4 > 0))) return true;
      return false;
    }

    function segmentTouchesPolygon(a, b, polygon) {
      for (let i=0;i<polygon.length;i++) {
        const c=polygon[i], d=polygon[(i+1)%polygon.length];
        if (segmentsIntersect(a,b,c,d)) return true;
      }
      return false;
    }

    function shapeRepresentativePoints(shape) {
      const b = getShapeBounds(shape);
      if (!b) return [];
      return [
        {x:(b.minX+b.maxX)/2,y:(b.minY+b.maxY)/2},
        {x:b.minX,y:b.minY},{x:b.maxX,y:b.minY},
        {x:b.maxX,y:b.maxY},{x:b.minX,y:b.maxY}
      ];
    }

    function eraseInsideSelectedBoundary(polygon) {
      if (!polygon || polygon.length < 3) return;
      const nextShapes = [];
      const strokeTools = new Set(['pen','marker','highlighter','glitter','textpen','chinese']);

      for (const shape of shapes) {
        if (strokeTools.has(shape.tool) && Array.isArray(shape.points) && shape.points.length) {
          const chunks = [];
          let chunk = [];
          for (let i=0;i<shape.points.length;i++) {
            const pt = shape.points[i];
            const inside = pointInPolygon(pt, polygon);
            const crossed = i>0 && segmentTouchesPolygon(shape.points[i-1], pt, polygon);
            if (inside || crossed) {
              if (chunk.length >= 2) chunks.push(chunk);
              chunk = [];
              continue;
            }
            chunk.push({...pt});
          }
          if (chunk.length >= 2) chunks.push(chunk);
          for (const points of chunks) nextShapes.push({...shape, points});
          continue;
        }

        const reps = shapeRepresentativePoints(shape);
        const remove = reps.some(pt => pointInPolygon(pt, polygon));
        if (!remove) nextShapes.push(shape);
      }

      shapes = nextShapes;
      selectedShapes = selectedShapes.filter(shape => shapes.includes(shape));
    }

    function getShapeAtPosition(x, y) {
      for (let i = shapes.length - 1; i >= 0; i--) {
        const s = shapes[i];
        const b = getShapeBounds(s);
        if (!b) continue;
        const padding = ['pen','marker','highlighter','glitter','textpen','chinese','line'].includes(s.tool) ? 15 : 0;
        if (x >= b.minX-padding && x <= b.maxX+padding && y >= b.minY-padding && y <= b.maxY+padding) return [s];
      }
      return [];
    }

    function deleteSelectedShapes() {
      if (!selectedShapes.length) return false;
      const selected = new Set(selectedShapes);
      shapes = shapes.filter(s => !selected.has(s));
      selectedShapes = [];
      lassoBox = null;
      isDragging = false;
      isResizing = false;
      resizeShape = null;
      selectionResizeState = null;
      selectionMenu.style.display = 'none';
      saveState();
      redrawBoard();
      return true;
    }

    let boardRafId = 0;
    function scheduleBoardRedraw() {
      if (boardRafId) return;
      boardRafId = requestAnimationFrame(() => {
        boardRafId = 0;
        redrawBoard();
      });
    }

    function redrawBoard() {
      const dpr = getEffectiveDpr();
      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      // Background is always screen-space so it covers the whole visible display.
      bgCtx.save();
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.clearRect(0, 0, viewportW, viewportH);
      if (infinityCanvasEnabled) drawInfiniteBackground(bgCtx, viewportW, viewportH);
      else drawBackground(bgCtx, viewportW, viewportH);
      bgCtx.restore();

      // All board objects are world-space. In Infinity mode the viewport transform
      // is applied here; in normal mode it is simply the identity viewport.
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, viewportW, viewportH);
      ctx.restore();

      const z = infinityCanvasEnabled ? infinityZoom : 1;
      const px = infinityCanvasEnabled ? infinityPanX : 0;
      const py = infinityCanvasEnabled ? infinityPanY : 0;
      const worldTransform = [dpr * z, 0, 0, dpr * z, dpr * px, dpr * py];
      bgCtx.setTransform(...worldTransform);
      ctx.setTransform(...worldTransform);

      shapes.forEach(stroke => {
        if (['image', 'text', 'line', 'rect', 'square', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(stroke.tool)) {
          bgCtx.save();
          if (stroke.tool === 'image' && stroke.imgObj) {
            bgCtx.drawImage(stroke.imgObj, stroke.x, stroke.y, stroke.w, stroke.h);
          } else if (stroke.tool === 'text') {
            bgCtx.font = `${Math.max(14, stroke.size * 5)}px sans-serif`;
            bgCtx.fillStyle = stroke.color || '#172033';
            bgCtx.fillText(stroke.text, stroke.x, stroke.y + stroke.size * 4);
          } else {
            bgCtx.globalCompositeOperation = 'source-over';
            bgCtx.lineCap = 'round';
            bgCtx.lineJoin = 'round';
            bgCtx.strokeStyle = stroke.color;
            bgCtx.lineWidth = stroke.size;
            drawShapePath(bgCtx, stroke);
          }
          bgCtx.restore();
        } 
          else if (['pen', 'marker', 'highlighter', 'eraser', 'glitter', 'textpen', 'chinese', 'formulapen'].includes(stroke.tool)) {
            ctx.save();
          if (stroke.tool === 'chinese') {
            drawCalligraphicStroke(ctx, stroke.points, stroke.size, stroke.color);
          } else {
            if (stroke.tool === 'highlighter') {
              ctx.globalAlpha = 0.35;
              ctx.globalCompositeOperation = 'source-over'; 
              ctx.lineWidth = stroke.size;
            } else {
              ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
              const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
              ctx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;
            }
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = stroke.color;
            
            ctx.beginPath();
            const pts = stroke.points;
            if (pts && pts.length > 0) {
              ctx.moveTo(pts[0].x, pts[0].y);
              for (let i = 1; i < pts.length - 1; i++) {
                const mid = { x: (pts[i].x + pts[i+1].x) / 2, y: (pts[i].y + pts[i+1].y) / 2 };
                ctx.quadraticCurveTo(pts[i].x, pts[i].y, mid.x, mid.y);
              }
              ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
            }
            if (stroke.tool === 'glitter') {
                ctx.lineWidth = stroke.size; ctx.stroke();
                ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
                ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
            } else if (stroke.tool === 'marker') {
                drawRainbowStroke(ctx, stroke.points, stroke.size);
            } else {
                ctx.stroke();
            }
          }
          ctx.restore();
        }
      });

      // --- FINAL SINGLE UNIFIED BOUNDING BOX FOR MULTIPLE SELECTED SHAPES ---
      if (selectedShapes.length > 0) {
        ctx.save();
        ctx.strokeStyle = '#5d35ff'; 
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

        selectedShapes.forEach(stroke => {
          let sx1, sy1, sx2, sy2;
          if (stroke.tool === 'line') {
            sx1 = Math.min(stroke.x1, stroke.x2); sx2 = Math.max(stroke.x1, stroke.x2);
            sy1 = Math.min(stroke.y1, stroke.y2); sy2 = Math.max(stroke.y1, stroke.y2);
          } else if (stroke.tool === 'circle') {
            sx1 = stroke.x - stroke.radius; sx2 = stroke.x + stroke.radius;
            sy1 = stroke.y - stroke.radius; sy2 = stroke.y + stroke.radius;
          } else if (['rect', 'square', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(stroke.tool)) {
            sx1 = stroke.x; sx2 = stroke.x + (stroke.w || 100);
            sy1 = stroke.y; sy2 = stroke.y + (stroke.h || 40);
          } else if (stroke.points && stroke.points.length > 0) {
            sx1 = Infinity; sy1 = Infinity; sx2 = -Infinity; sy2 = -Infinity;
            stroke.points.forEach(p => {
              sx1 = Math.min(sx1, p.x); sy1 = Math.min(sy1, p.y);
              sx2 = Math.max(sx2, p.x); sy2 = Math.max(sy2, p.y);
            });
          }
          if (sx1 !== undefined) {
            minX = Math.min(minX, sx1);
            minY = Math.min(minY, sy1);
            maxX = Math.max(maxX, sx2);
            maxY = Math.max(maxY, sy2);
          }
        });

        if (minX !== Infinity) {
          // One box encompasses all selected items, with four proportional resize handles.
          ctx.strokeRect(minX - 8, minY - 8, (maxX - minX) + 16, (maxY - minY) + 16);
          ctx.setLineDash([]);
          const handleSize = 12;
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#5d35ff';

          const midX = (minX + maxX) / 2;
          const midY = (minY + maxY) / 2;

          // 4 Corners + 2 Vertical (Top/Bottom) + 2 Horizontal (Left/Right)
          const allHandles = [
            [minX, minY], // Upper-left
            [maxX, minY], // Upper-right
            [minX, maxY], // Lower-left
            [maxX, maxY], // Lower-right
            [midX, minY], // Vertical (top edge)
            [midX, maxY], // Vertical (bottom edge)
            [minX, midY], // Horizontal (left edge)
            [maxX, midY]  // Horizontal (right edge)
          ];

          allHandles.forEach(([hx, hy]) => {
            ctx.fillRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
            ctx.strokeRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
          });
        }
        ctx.restore();
      }

      if (selectedEraserLasso?.points?.length) {
        // Selected Eraser preview: smooth freehand dotted path. Do NOT draw a
        // diagonal line back to the starting point while the user is still drawing.
        const pts = selectedEraserLasso.points;
        ctx.save();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 7]);
        ctx.lineDashOffset = -2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(239,68,68,.18)';
        ctx.shadowBlur = 3;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        if (pts.length === 2) {
          ctx.lineTo(pts[1].x, pts[1].y);
        } else {
          for (let i = 1; i < pts.length - 1; i++) {
            const midX = (pts[i].x + pts[i + 1].x) / 2;
            const midY = (pts[i].y + pts[i + 1].y) / 2;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
          }
          if (pts.length > 2) {
            const last = pts[pts.length - 1];
            ctx.lineTo(last.x, last.y);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      if (lassoBox && lassoBox.points) {
        const pts = lassoBox.points;
        ctx.save();
        ctx.strokeStyle = '#5d35ff';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        if (pts.length === 2) {
          ctx.lineTo(pts[1].x, pts[1].y);
        } else {
          for (let i = 1; i < pts.length - 1; i++) {
            const midX = (pts[i].x + pts[i + 1].x) / 2;
            const midY = (pts[i].y + pts[i + 1].y) / 2;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
          }
          if (pts.length > 2) {
            const last = pts[pts.length - 1];
            ctx.lineTo(last.x, last.y);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Restore the live drawing transform after all retained objects are rendered.
      setViewportTransforms();

      if (typeof window.updateOpenXVideoOverlay === 'function') window.updateOpenXVideoOverlay();

      // --- POSITION AND DISPLAY SELECTION FLOATING MENU ---
      const menu = document.getElementById('floatingSelectionMenu');
      if (menu) {
        if (selectedShapes.length > 0 && currentTool === 'select' && !isDragging && !isResizing && !lassoBox) {
          let minX = Infinity, maxY = -Infinity;
          
          selectedShapes.forEach(s => {
            let sx1, sy2;
            if (s.tool === 'line') { sx1 = Math.min(s.x1, s.x2); sy2 = Math.max(s.y1, s.y2); }
            else if (s.tool === 'circle') { sx1 = s.x - s.radius; sy2 = s.y + s.radius; }
            else if (['rect', 'square', 'image', 'text', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(s.tool)) {
                sx1 = s.x; sy2 = s.y + (s.h || 40);
            } else if (s.points && s.points.length > 0) {
                sx1 = s.points[0].x; sy2 = s.points[0].y;
                s.points.forEach(p => { sx1 = Math.min(sx1, p.x); sy2 = Math.max(sy2, p.y); });
            }
            if (sx1 !== undefined) minX = Math.min(minX, sx1);
            if (sy2 !== undefined) maxY = Math.max(maxY, sy2);
          });
          
          if (minX !== Infinity) {
            const menuPoint = worldToScreen(minX, maxY);
            menu.style.display = 'flex';
            menu.style.left = `${menuPoint.x}px`;
            menu.style.top = `${menuPoint.y + 20}px`;
          } else {
            menu.style.display = 'none';
          }
        } else {
          menu.style.display = 'none';
        }
      }
    }

    function renderDraftLayer() {
      if (needsDraftRender) {
        const dpr = getEffectiveDpr();
        const z = infinityCanvasEnabled ? infinityZoom : 1;
        const px = infinityCanvasEnabled ? infinityPanX : 0;
        const py = infinityCanvasEnabled ? infinityPanY : 0;
        draftCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draftCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        draftCtx.setTransform(dpr * z, 0, 0, dpr * z, dpr * px, dpr * py);
        
        activePointers.forEach(stroke => {
          if (!stroke.isInvalidated) {
            if (stroke.tool === 'highlighter') {
              draftCtx.save();
              draftCtx.globalAlpha = 0.35;
              draftCtx.lineCap = 'round';
              draftCtx.lineJoin = 'round';
              draftCtx.strokeStyle = stroke.color;
              draftCtx.lineWidth = stroke.size;
              draftCtx.beginPath();
              draftCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
              for (let i = 1; i < stroke.points.length - 1; i++) {
                const mid = { x: (stroke.points[i].x + stroke.points[i+1].x) / 2, y: (stroke.points[i].y + stroke.points[i+1].y) / 2 };
                draftCtx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, mid.x, mid.y);
              }
              if (stroke.tool === 'glitter') {
                ctx.lineWidth = stroke.size; ctx.stroke();
                ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
                ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
            } else if (stroke.tool === 'marker') {
                drawRainbowStroke(draftCtx, stroke.points, stroke.size);
            } else {
                  draftCtx.stroke();
              }
              draftCtx.restore();
            } else if (['line', 'rect', 'square', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(stroke.tool)) {
              draftCtx.save();
              draftCtx.lineCap = 'round';
              draftCtx.lineJoin = 'round';
              draftCtx.strokeStyle = stroke.color;
              draftCtx.lineWidth = stroke.size;
              
              const pts = stroke.points;
              if (pts.length >= 2) {
                 const start = pts[0];
                 const curr = pts[pts.length - 1];
                 
                 draftCtx.beginPath();
                 drawShapePath(draftCtx, { tool: stroke.tool, x1: start.x, y1: start.y, x2: curr.x, y2: curr.y, color: stroke.color, size: stroke.size });
              }
              draftCtx.restore();
            }
          }
        });

        activeErasers.forEach(eStroke => {
          if (eStroke.points.length > 0) {
            const pt = eStroke.points[eStroke.points.length - 1];
            draftCtx.globalCompositeOperation = 'source-over';
            draftCtx.beginPath();
            draftCtx.arc(pt.x, pt.y, PALM_ERASER_RADIUS, 0, Math.PI * 2);
            draftCtx.fillStyle = 'rgba(150, 150, 150, 0.5)';
            draftCtx.fill();
            draftCtx.lineWidth = 2;
            draftCtx.strokeStyle = '#999';
            draftCtx.stroke();
          }
        });
        
        needsDraftRender = false;
        setViewportTransforms();
      }
      draftRafId = 0;
    }

    let draftRafId = 0;
    function scheduleDraftRender() {
      needsDraftRender = true;
      if (!draftRafId) {
        draftRafId = requestAnimationFrame(renderDraftLayer);
      }
    }

    let normalEraserCursor = null;

    function ensureNormalEraserCursor() {
      if (normalEraserCursor) return normalEraserCursor;

      normalEraserCursor = document.createElement('div');
      normalEraserCursor.id = 'normalEraserCursor';
      Object.assign(normalEraserCursor.style, {
        position: 'fixed',
        width: '30px',
        height: '30px',
        border: '2px solid #64748b',
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: '2147483647',
        display: 'none',
        transform: 'translate(-50%, -50%)',
        boxSizing: 'border-box'
      });
      document.body.appendChild(normalEraserCursor);
      return normalEraserCursor;
    }

    function showNormalEraserCursor(clientX, clientY, size) {
      const cursor = ensureNormalEraserCursor();
      cursor.style.width = `${size}px`;
      cursor.style.height = `${size}px`;
      cursor.style.left = `${clientX}px`;
      cursor.style.top = `${clientY}px`;
      cursor.style.display = 'block';
    }

    function hideNormalEraserCursor() {
      if (normalEraserCursor) normalEraserCursor.style.display = 'none';
    }

    function pointToSegmentDistanceForErase(px, py, ax, ay, bx, by) {
      const dx = bx - ax;
      const dy = by - ay;
      if (dx === 0 && dy === 0) return Math.hypot(px - ax, py - ay);

      const t = Math.max(0, Math.min(1,
        ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)
      ));
      return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    }

    function eraseStrokeDataAtCircle(points, x, y, radius) {
      if (!points || points.length === 0) return [];

      const r2 = radius * radius;
      const outside = (p) => {
        const dx = p.x - x, dy = p.y - y;
        return (dx * dx + dy * dy) > r2;
      };

      const pieces = [];
      let piece = [];
      const addPoint = (p) => {
        const last = piece[piece.length - 1];
        if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 0.001) {
          piece.push({ ...p });
        }
      };
      const flush = () => {
        if (piece.length) pieces.push(piece);
        piece = [];
      };

      if (points.length === 1) return outside(points[0]) ? [[{ ...points[0] }]] : [];

      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i], b = points[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const fx = a.x - x, fy = a.y - y;
        const A = dx * dx + dy * dy;

        if (A === 0) {
          if (outside(a)) addPoint(a); else flush();
          continue;
        }

        const B = 2 * (fx * dx + fy * dy);
        const C = fx * fx + fy * fy - r2;
        const disc = B * B - 4 * A * C;
        let cuts = [0, 1];

        if (disc > 0) {
          const root = Math.sqrt(disc);
          const t1 = (-B - root) / (2 * A);
          const t2 = (-B + root) / (2 * A);
          if (t1 > 0 && t1 < 1) cuts.push(t1);
          if (t2 > 0 && t2 < 1) cuts.push(t2);
          cuts.sort((m, n) => m - n);
        }

        for (let j = 0; j < cuts.length - 1; j++) {
          const t0 = cuts[j], t1 = cuts[j + 1];
          const mid = (t0 + t1) / 2;
          const mx = a.x + dx * mid, my = a.y + dy * mid;
          const isOutside = ((mx - x) ** 2 + (my - y) ** 2) > r2;
          const p0 = { x: a.x + dx * t0, y: a.y + dy * t0 };
          const p1 = { x: a.x + dx * t1, y: a.y + dy * t1 };

          if (isOutside) {
            addPoint(p0);
            addPoint(p1);
          } else {
            flush();
          }
        }
      }

      if (outside(points[points.length - 1])) addPoint(points[points.length - 1]);
      flush();
      return pieces;
    }

    function eraseNormalAt(x, y, size) {
      const radius = Math.max(2, size / 2);
      const nextShapes = [];

      shapes.forEach(shape => {
        if (!['pen', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(shape.tool) || !shape.points) {
          nextShapes.push(shape);
          return;
        }

        const hitRadius = radius + ((shape.size || 1) / 2);
        const chunks = eraseStrokeDataAtCircle(shape.points, x, y, hitRadius);

        chunks.forEach(points => {
          if (points.length) nextShapes.push({ ...shape, points });
        });
      });

      shapes = nextShapes;
      selectedShapes = selectedShapes.filter(shape => shapes.includes(shape));
    }

    function eraseNormalAlongPath(from, to, size) {
      if (!from) {
        eraseNormalAt(to.x, to.y, size);
        return;
      }

      const radius = Math.max(2, size / 2);
      const distance = Math.hypot(to.x - from.x, to.y - from.y);
      const step = Math.max(1, radius * 0.35);
      const count = Math.max(1, Math.ceil(distance / step));

      for (let i = 0; i <= count; i++) {
        const t = i / count;
        eraseNormalAt(
          from.x + (to.x - from.x) * t,
          from.y + (to.y - from.y) * t,
          size
        );
      }
    }

    function commitActiveStrokesBeforeInfinityPan() {
      let committed = false;
      activePointers.forEach((stroke) => {
        if (stroke.isInvalidated || !Array.isArray(stroke.points) || stroke.points.length < 2) return;
        if (['pen', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese'].includes(stroke.tool)) {
          shapes.push({
            tool: stroke.tool,
            points: [...stroke.points],
            color: stroke.color,
            size: stroke.size,
            isPalm: false
          });
          committed = true;
        }
      });
      activePointers.clear();
      if (committed) {
        saveState();
        syncCurrentPage();
      }
      scheduleDraftRender();
      redrawBoard();
    }

    canvas.addEventListener('pointerdown', (e) => {
      // --- MULTITOUCH TOGGLE FIX ---
      if (!isMultitouchEnabled && !e.isPrimary) {
        return;
      }
      
      e.preventDefault();
      closePopovers();

      // Infinity Canvas navigation is TOUCH-ONLY and requires exactly two
      // fingers. Mouse/stylus never starts an Infinity pan/zoom gesture.
      if (infinityCanvasEnabled && e.pointerType === 'touch') {
        infinityPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (infinityPointers.size === 2) {
          commitActiveStrokesBeforeInfinityPan();
          try { canvas.setPointerCapture(e.pointerId); } catch(err) {}
          beginInfinityTwoFingerGesture();
          return;
        }

        // A third touch never affects the viewport.
        if (infinityPointers.size > 2) return;
      }
       
      try { canvas.setPointerCapture(e.pointerId); } catch(err) {}

      const coords = getCoordinates(e.clientX, e.clientY);
      const tool = e.pointerType === 'eraser' ? 'eraser' : currentTool;

      if (tool === 'selected-eraser') {
        selectedEraserLasso = { pointerId: e.pointerId, points: [coords] };
        redrawBoard();
        return;
      }

      if (tool === 'delete') {
        const hit = getShapeAtPosition(coords.x, coords.y);
        if (hit.length) {
          const doomed = new Set(hit);
          shapes = shapes.filter(shape => !doomed.has(shape));
          selectedShapes = [];
          saveState();
          redrawBoard();
        }
        return;
      }

      if (tool === 'select') {
        const handleInfo = getResizeHandleAtPosition(coords.x, coords.y);
        if (handleInfo) {
          isResizing = true;
          resizeShape = handleInfo;
          beginSelectionResize(handleInfo, coords.x, coords.y);
          dragStartX = coords.x;
          dragStartY = coords.y;
          selectionMenu.style.display = 'none';
          redrawBoard();
          return;
        }

        // Clicking anywhere inside an existing multi-selection preserves the whole
        // selection, so handwriting such as YES moves as one group.
        if (!pointInsideSelection(coords.x, coords.y)) {
          selectedShapes = getShapeAtPosition(coords.x, coords.y);
        }
        isDragging = true;
        dragStartX = coords.x;
        dragStartY = coords.y;
        if (selectedShapes.length === 0) {
          lassoBox = { pointerId: e.pointerId, points: [coords] };
        } else {
          lassoBox = null;
          selectionMenu.style.display = 'none';
        }
        redrawBoard();
        return; 
      }

      activePointers.set(e.pointerId, {
        tool: tool,
        color: toolColors[tool] || '#000000',
        size: toolSizes[tool] || 4,
        points: [coords],
        lastRenderedIndex: 1,
        isInvalidated: false
      });

      processEraserClusters();

      const stroke = activePointers.get(e.pointerId);
      if (stroke && !stroke.isInvalidated && tool === 'eraser') {
        stroke.didErase = false;
        stroke.lastErasePoint = { ...coords };
        showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
        eraseNormalAt(coords.x, coords.y, stroke.size);
        stroke.didErase = true;
        redrawBoard();
        } else if (stroke && !stroke.isInvalidated && ['pen', 'marker', 'glitter', 'textpen', 'chinese', 'formulapen'].includes(tool)) {
            ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = tool === 'marker' ? 'hsl(0 95% 55%)' : (toolColors[tool] || '#000000');
          ctx.beginPath();
          const activeRadius = (toolSizes[tool] || 4) / 2;
          ctx.arc(coords.x, coords.y, activeRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      e.preventDefault();

      // Infinity Canvas moves only while two touch pointers are active.
      // Mouse, pen/stylus and single-finger movement continue through drawing.
      if (infinityCanvasEnabled && e.pointerType === 'touch' && infinityPointers.has(e.pointerId)) {
        infinityPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (infinityPointers.size >= 2) {
          updateInfinityTwoFingerGesture();
          return;
        }
      }

      const coords = getCoordinates(e.clientX, e.clientY);

      if (currentTool === 'selected-eraser' && selectedEraserLasso?.pointerId === e.pointerId) {
        const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const evt of events) {
          const next = getCoordinates(evt.clientX, evt.clientY);
          const pts = selectedEraserLasso.points;
          const prev = pts[pts.length - 1];
          // Ignore tiny pointer jitter. This makes the dotted lasso smooth even
          // with a finger or a high-frequency stylus.
          if (!prev || Math.hypot(next.x - prev.x, next.y - prev.y) >= 2.2) pts.push(next);
        }
        scheduleBoardRedraw();
        return;
      }

      if (currentTool === 'select') {
        const dx = coords.x - dragStartX;
        const dy = coords.y - dragStartY;

        if (isResizing && selectionResizeState) {
          resizeSelectedGroup(coords.x, coords.y);
          scheduleBoardRedraw();
          return;
        }

        if (isDragging) {
      if (selectedShapes.length > 0) {
        selectedShapes.forEach(selectedShape => {
          if (OPENX_3D_TOOLS.has(selectedShape.tool) && !e.shiftKey) {
            // Drag a selected 3D object to rotate it; hold Shift while dragging to move it.
            selectedShape.rotationY = ((selectedShape.rotationY || 0) + dx * 0.012) % (Math.PI * 2);
            selectedShape.rotationX = ((selectedShape.rotationX ?? -0.38) + dy * 0.012) % (Math.PI * 2);
          } else if (['rect','square','circle','image','video','text','triangle','pentagon','hexagon','heptagon','octagon','nonagon','decagon','polygon','diamond','rhombus','kite','cylinder','cube','cuboid','pyramid','cone','hexagonal-prism','torus','hemisphere','sphere','ellipsoid'].includes(selectedShape.tool)) {
            selectedShape.x += dx;
            selectedShape.y += dy;
          } else if (selectedShape.tool === 'line') {
            selectedShape.x1 += dx; selectedShape.y1 += dy;
            selectedShape.x2 += dx; selectedShape.y2 += dy;
          } else if (selectedShape.points) {
            selectedShape.points.forEach(p => { p.x += dx; p.y += dy; });
          }
        });
      } else if (lassoBox && lassoBox.pointerId === e.pointerId) {
        const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const evt of events) {
          const next = getCoordinates(evt.clientX, evt.clientY);
          const pts = lassoBox.points;
          const prev = pts[pts.length - 1];
          if (!prev || Math.hypot(next.x - prev.x, next.y - prev.y) >= 2.2) pts.push(next);
        }
      }
      dragStartX = coords.x;
      dragStartY = coords.y;
      scheduleBoardRedraw();
      return;
        }
      }

      if (!activePointers.has(e.pointerId)) return;

      const stroke = activePointers.get(e.pointerId);
      const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      
      for (let i = 0; i < events.length; i++) {
        const nextPt = getCoordinates(events[i].clientX, events[i].clientY);
        const lastPt = stroke.points[stroke.points.length - 1];
        // Ignore sub-2px IR/touch noise so strokes stay smooth and crisp
        if (!lastPt || Math.hypot(nextPt.x - lastPt.x, nextPt.y - lastPt.y) >= 2) {
          stroke.points.push(nextPt);
        }
      }

      if (activePointers.size >= 3 || activeErasers.size > 0) {
        processEraserClusters();
      }

      if (!stroke.isInvalidated) {
        if (stroke.tool === 'eraser') {
          const newest = stroke.points[stroke.points.length - 1];
          eraseNormalAlongPath(stroke.lastErasePoint, newest, stroke.size);
          stroke.lastErasePoint = { ...newest };
          stroke.didErase = true;
          showNormalEraserCursor(e.clientX, e.clientY, stroke.size);
          scheduleBoardRedraw();
          stroke.lastRenderedIndex = stroke.points.length;
        } else if (stroke.tool === 'chinese') {
          if (stroke.points.length >= 2) {
            // Only draw the newly added segment instead of re-drawing from index 0
            const recentPts = stroke.points.slice(Math.max(0, stroke.lastRenderedIndex - 1));
            ctx.save();
            drawCalligraphicStroke(ctx, recentPts, stroke.size, stroke.color);
            ctx.restore();
            stroke.lastRenderedIndex = stroke.points.length;
          }
            } else if (['pen', 'marker', 'glitter', 'textpen', 'formulapen'].includes(stroke.tool)) {
            if (stroke.points.length >= 3) {
            ctx.save();
            ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = stroke.color;
            const eraserSize = stroke.isPalm ? (PALM_ERASER_RADIUS * 2) : stroke.size;
            ctx.lineWidth = stroke.tool === 'eraser' ? eraserSize : stroke.size;

            ctx.beginPath();
            let idx = stroke.lastRenderedIndex;
            
            if (idx === 1) {
              ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
              const midX = (stroke.points[1].x + stroke.points[2].x) / 2;
              const midY = (stroke.points[1].y + stroke.points[2].y) / 2;
              ctx.quadraticCurveTo(stroke.points[1].x, stroke.points[1].y, midX, midY);
              stroke.lastRenderedIndex = 2;
            }
            
            while (stroke.lastRenderedIndex < stroke.points.length - 1) {
              idx = stroke.lastRenderedIndex;
              const p0 = stroke.points[idx];
              const p1 = stroke.points[idx+1];
              
              const prevMidX = (stroke.points[idx-1].x + p0.x) / 2;
              const prevMidY = (stroke.points[idx-1].y + p0.y) / 2;
              const nextMidX = (p0.x + p1.x) / 2;
              const nextMidY = (p0.y + p1.y) / 2;
              
              ctx.moveTo(prevMidX, prevMidY);
              ctx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
              
              stroke.lastRenderedIndex++;
            }
            
            if (stroke.tool === 'glitter') {
                ctx.lineWidth = stroke.size; ctx.stroke();
                ctx.save(); ctx.strokeStyle = 'white'; ctx.lineWidth = stroke.size * 0.4;
                ctx.setLineDash([1, stroke.size * 1.5]); ctx.stroke(); ctx.restore();
            } else if (stroke.tool === 'marker') {
                drawRainbowStroke(ctx, stroke.points, stroke.size);
            } else {
                ctx.stroke();
            }
            ctx.restore();
          }
        }
        if (stroke.tool === 'highlighter' || ['line', 'rect', 'square', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(stroke.tool)) {
          scheduleDraftRender();
        }
      }
    });

    function handlePointerEnd(e) {
      e.preventDefault();

      if (infinityCanvasEnabled && infinityPointers.has(e.pointerId)) {
        const wasGesture = !!infinityGesture || infinityPointers.size >= 2;
        infinityPointers.delete(e.pointerId);
        if (infinityPointers.size < 2) {
          infinityGesture = null;
          document.body.classList.remove('infinity-panning');
        }
        // A two-finger navigation gesture is not a drawing stroke. A normal
        // one-finger touch must continue through the normal stroke finalizer.
        if (wasGesture && e.pointerType === 'touch') {
          try { canvas.releasePointerCapture(e.pointerId); } catch(err) {}
          return;
        }
      }
       
      try { canvas.releasePointerCapture(e.pointerId); } catch(err) {}

      if (currentTool === 'selected-eraser' && selectedEraserLasso?.pointerId === e.pointerId) {
        const boundary = selectedEraserLasso.points;
        selectedEraserLasso = null;
        if (boundary.length >= 3) {
          eraseInsideSelectedBoundary(boundary);
          saveState();
          syncCurrentPage();
        }
        redrawBoard();
        return;
      }

      if (currentTool === 'select') {
        if (isResizing) {
          isResizing = false;
          resizeShape = null;
          selectionResizeState = null;
          redrawBoard();
          saveState();
          return;
        }
        if (isDragging) {
          isDragging = false;
          if (lassoBox) {
            const polygon = lassoBox.points;
            if (polygon && polygon.length >= 3) {
              selectedShapes = shapes.filter(s => {
                const reps = shapeRepresentativePoints(s);
                return reps.some(pt => pointInPolygon(pt, polygon));
              });
            }
            lassoBox = null;
          }
          scheduleBoardRedraw();
          saveState();
        }
        return;
      }

      if (!activePointers.has(e.pointerId)) return;

      const stroke = activePointers.get(e.pointerId);

     if (!stroke.isInvalidated) {
        if (stroke.tool === 'eraser') {
          hideNormalEraserCursor();
          scheduleBoardRedraw();
        }
        
        // YEH FIX HAI: Agar sirf ek dot/tap hai, toh usi point ko duplicate kar do
        if (stroke.points.length === 1) {
          stroke.points.push({ x: stroke.points[0].x, y: stroke.points[0].y });
        }

        if (['pen', 'marker', 'highlighter', 'glitter', 'textpen', 'chinese', 'formulapen'].includes(stroke.tool) && stroke.points.length >= 2) {
          const newShape = {
            tool: stroke.tool,
            points: [...stroke.points],
            color: stroke.color,
            size: stroke.size,
            isPalm: false 
          };
          shapes.push(newShape);
          // Only redraw the whole board for highlighter (drawn on draftCtx);
          // regular pen/formula/textpen/glitter/chinese are already on ctx.
          if (stroke.tool === 'highlighter') {
            redrawBoard();
          } else {
            // Finish the final tail segment on ctx
            const pts = stroke.points;
            if (pts.length >= 2 && stroke.tool !== 'chinese' && stroke.tool !== 'marker') {
              ctx.save();
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.strokeStyle = stroke.color;
              ctx.lineWidth = stroke.size;
              ctx.beginPath();
              ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
              ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
              ctx.stroke();
              ctx.restore();
            }
          }
          
          if (stroke.tool === 'textpen') {
            pendingOCRStrokes.push(newShape);
            clearTimeout(ocrTimeout);
            ocrTimeout = setTimeout(processTextPen, 2500);
          }

          if (stroke.tool === 'formulapen') {
            pendingFormulaStrokes.push(newShape);
            clearTimeout(formulaTimeout);
            formulaTimeout = setTimeout(processFormulaPen, 1800);
          }
        }

        if (['line', 'rect', 'square', 'circle', 'triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon', 'polygon', 'diamond', 'rhombus', 'kite', 'cylinder', 'cube', 'cuboid', 'pyramid', 'cone', 'hexagonal-prism', 'torus', 'hemisphere', 'sphere', 'ellipsoid'].includes(stroke.tool)) {
          const pts = stroke.points;
          if (pts.length >= 2) {
            const start = pts[0];
            const curr = pts[pts.length - 1];
            
            if (stroke.tool === 'line') {
              shapes.push({ tool: 'line', x1: start.x, y1: start.y, x2: curr.x, y2: curr.y, color: stroke.color, size: stroke.size });
            } else if (stroke.tool === 'rect') {
              shapes.push({ tool: 'rect', x: Math.min(start.x, curr.x), y: Math.min(start.y, curr.y), w: Math.abs(curr.x - start.x), h: Math.abs(curr.y - start.y), color: stroke.color, size: stroke.size });
            } else if (stroke.tool === 'circle') {
              const cx = (start.x + curr.x) / 2;
              const cy = (start.y + curr.y) / 2;
              const radius = Math.max(Math.abs(curr.x - start.x), Math.abs(curr.y - start.y)) / 2;
              shapes.push({ tool: 'circle', x: cx, y: cy, radius: radius, color: stroke.color, size: stroke.size });
            } else {
          const shapeX = Math.min(start.x, curr.x);
          const shapeY = Math.min(start.y, curr.y);
          const rawW = Math.abs(curr.x - start.x);
          const rawH = Math.abs(curr.y - start.y);
          const squareSide = Math.max(rawW, rawH);
          shapes.push({
            tool: stroke.tool,
            x: shapeX,
            y: shapeY,
            w: ['square','cube','sphere','torus','pyramid'].includes(stroke.tool) ? Math.max(OPENX_3D_TOOLS.has(stroke.tool) ? 40 : 1, squareSide) : (OPENX_3D_TOOLS.has(stroke.tool) ? Math.max(40, rawW) : rawW),
            h: ['square','cube','sphere','torus','pyramid'].includes(stroke.tool) ? Math.max(OPENX_3D_TOOLS.has(stroke.tool) ? 40 : 1, squareSide) : (OPENX_3D_TOOLS.has(stroke.tool) ? Math.max(40, rawH) : rawH),
            color: stroke.color,
            size: stroke.size,
            ...(OPENX_3D_TOOLS.has(stroke.tool) ? { rotationX: -0.38, rotationY: 0.55, rotationZ: 0 } : {})
          });
        }
          }
          redrawBoard(); 
        }
      }

      activePointers.delete(e.pointerId);
      if (stroke.tool === 'eraser') hideNormalEraserCursor();
      processEraserClusters();
      scheduleDraftRender(); 

      if (activePointers.size === 0) {
        saveState();
        syncCurrentPage();
      }
    }

    canvas.addEventListener('pointerup', handlePointerEnd);
    canvas.addEventListener('pointercancel', handlePointerEnd);
    canvas.addEventListener('pointerout', handlePointerEnd);

    // Infinity Canvas viewport is controlled exclusively by the two-finger
    // touch gesture. Mouse-wheel zoom is intentionally disabled.

    function createStickyNote(x = window.innerWidth / 2 - 90, y = window.innerHeight / 2 - 90) {
      const note = document.createElement('div');
      note.className = 'sticky-note';
      note.style.left = `${x}px`;
      note.style.top = `${y}px`;
      note.style.zIndex = '9999';

      const noteBg = '#fef08a'; // Sticky Notes always start yellow
      note.style.backgroundColor = noteBg;

      note.innerHTML = `
        <div class="sticky-header">
          <span class="sticky-title">NOTE</span>
          <button class="sticky-delete" title="Delete Note">✕</button>
        </div>
        <textarea class="sticky-textarea" placeholder="Type here..."></textarea>
      `;

      note.querySelector('.sticky-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        note.remove();
      });

      let isDraggingNote = false;
      let offsetX = 0;
      let offsetY = 0;

      // --- STICKY NOTE PROPAGATION FIX ---
      note.addEventListener('pointerdown', (e) => {
        e.stopPropagation(); // Prevents canvas from receiving the click
        if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
        
        isDraggingNote = true;
        offsetX = e.clientX - note.offsetLeft;
        offsetY = e.clientY - note.offsetTop;
        note.setPointerCapture(e.pointerId);
      });

      note.addEventListener('pointermove', (e) => {
        if (!isDraggingNote) return;
        note.style.left = `${e.clientX - offsetX}px`;
        note.style.top = `${e.clientY - offsetY}px`;
      });

      note.addEventListener('pointerup', (e) => {
        isDraggingNote = false;
        try { note.releasePointerCapture(e.pointerId); } catch(err) {}
      });

      document.body.appendChild(note);
    }

    // ============================================================================
    // --- SIMULATIONS APP INTEGRATION ---
    // Simulation.html remains a separate file and owns all simulation data and UI.
    const btnOpenSimulations = document.getElementById('btnOpenSimulations');
    const simulationsModal = document.getElementById('simulationsModal');
    const closeSimModalBtn = document.getElementById('closeSimModalBtn');
    const openxSimulationFrame = document.getElementById('openxSimulationFrame');

    function openSimModal(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (typeof closePopovers === 'function') closePopovers();
      document.getElementById('moreDropdownMenu')?.classList.add('hidden');
      document.getElementById('mainMenuDropdown')?.classList.add('hidden');
      if (typeof hideAllPalettes === 'function') hideAllPalettes();
      if (simulationsModal) {
        simulationsModal.classList.remove('hidden');
        simulationsModal.setAttribute('aria-hidden', 'false');
      }

      if (openxSimulationFrame && openxSimulationFrame.getAttribute('src') === 'about:blank') {
        openxSimulationFrame.setAttribute('src', openxSimulationFrame.dataset.src || 'Simulation.html');
      }
      
      document.body.classList.add('openx-simulations-open');
    }

    function closeSimModal(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (simulationsModal) {
        simulationsModal.classList.add('hidden');
        simulationsModal.setAttribute('aria-hidden', 'true');
      }
      document.body.classList.remove('openx-simulations-open');
      // Keep the separate iframe loaded; closing returns to the board without
      // modifying any Smartboard pages or unrelated state.
    }

    btnOpenSimulations?.addEventListener('click', openSimModal);
    closeSimModalBtn?.addEventListener('click', closeSimModal);
    window.openSimModal = openSimModal;
    window.closeSimModal = closeSimModal;

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && simulationsModal && !simulationsModal.classList.contains('hidden')) {
        closeSimModal(e);
      }
    });

    // --- PREMIUM GEOMETRY INSTRUMENTS ENGINE (NODE-BASED & TRACING) ---
    // ============================================================================

    const ICONS = {
      close: `<svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
      move: `<svg viewBox="0 0 24 24"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M19 9l3 3-3 3M9 19l3 3-3 3M2 12h20M12 2v20"/></svg>`,
      rotate: `<svg viewBox="0 0 24 24"><path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>`,
      resize: `<svg viewBox="0 0 24 24"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M4 12h16"/></svg>`,
      draw: `<svg viewBox="0 0 24 24"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`
    };

    // ============================================================================
    // --- PREMIUM GEOMETRY INSTRUMENTS ENGINE (CANVAS & SVG BASED) ---
    // ============================================================================

    // ----------------------------------------------------
    // 1. COMPASS ENGINE
    // ----------------------------------------------------
    const compCanvas = document.getElementById('compassCanvas');
    const cCtx = compCanvas ? compCanvas.getContext('2d') : null;
    let compW, compH, isCompassVisible = false;

    const compass = {
        x: 0, y: 0, radius: 120, legLen: 220, angle: 0, color: '#22c55e',
        action: null, rotOffset: 0, scale: 1, startScale: 1, startDist: 1, moveOffsetX: 0, moveOffsetY: 0
    };
    const hndl = { move: {}, spread: {}, draw: {}, rot: {}, resize: {}, close: {} };

    // USING STANDARD UNICODE INSTEAD OF FONT AWESOME FOR GUARANTEED VISIBILITY
    const Icons = { move: '✥', gap: '↔', rot: '↻', resize: '⤢', close: '✖' };

    function resizeCompass() {
        if (!compCanvas) return;
        compW = window.innerWidth; compH = window.innerHeight;
        const dpr = window.devicePixelRatio || 1;
    compCanvas.width = Math.round(compW * dpr); compCanvas.height = Math.round(compH * dpr);
    compCanvas.style.width = compW + 'px'; compCanvas.style.height = compH + 'px';
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (compass.x === 0) { compass.x = compW / 2; compass.y = compH / 2; }
        if (isCompassVisible) renderCompass();
    }
    window.addEventListener('resize', resizeCompass);

    function drawIconC(ctx, x, y, icon, isMain = false, angle = 0) {
        ctx.save();
        if (isMain) {
            ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(34,197,94,0.4)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.stroke();
        } else {
            ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(0,0,0,0.3)';
            const g = ctx.createLinearGradient(x - 12, y - 12, x + 12, y + 12);
            g.addColorStop(0, icon === Icons.close ? '#ff7675' : '#5b8def');
            g.addColorStop(1, icon === Icons.close ? '#d63031' : '#7c6dea');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.shadowBlur = 0;
            ctx.fillStyle = 'white'; 
            ctx.font = 'bold 18px Arial'; // NATIVE FONT FIX
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(icon, 0, 1); ctx.restore();
        }
        ctx.restore();
    }

    function renderCompass() {
        if (!cCtx) return;
        cCtx.clearRect(0, 0, compW, compH);
        const s = compass.scale;
        compass.color = (typeof currentColor !== 'undefined' ? currentColor : '#22c55e');
        const scaledLeg = compass.legLen * s;
        const px = compass.x + compass.radius * Math.cos(compass.angle);
        const py = compass.y + compass.radius * Math.sin(compass.angle);
        const dx = px - compass.x, dy = py - compass.y, dist = Math.sqrt(dx * dx + dy * dy);
        const midX = (compass.x + px) / 2, midY = (compass.y + py) / 2;
        const hLeg = Math.sqrt(Math.max(0, scaledLeg ** 2 - (dist / 2) ** 2));
        const aToMid = Math.atan2(dy, dx);
        const hx = midX + hLeg * Math.cos(aToMid - Math.PI / 2), hy = midY + hLeg * Math.sin(aToMid - Math.PI / 2);
        const aN = Math.atan2(compass.y - hy, compass.x - hx), aP = Math.atan2(py - hy, px - hx);
        const aH = Math.atan2(hy - midY, hx - midX);

        hndl.move = { x: compass.x - 80 * s * Math.cos(aN), y: compass.y - 80 * s * Math.sin(aN) };
        hndl.spread = { x: px - 80 * s * Math.cos(aP), y: py - 80 * s * Math.sin(aP) };
        hndl.draw = { x: px, y: py }; hndl.rot = { x: hx, y: hy };
        hndl.resize = { x: hx + 55 * s * Math.cos(aH), y: hy + 55 * s * Math.sin(aH) };
        hndl.close = { x: hndl.resize.x + 38 * s, y: hndl.resize.y };

        cCtx.lineCap = 'round'; cCtx.lineJoin = 'round';
        cCtx.save(); cCtx.translate(hx, hy); cCtx.rotate(aToMid);
        const tw = cCtx.createLinearGradient(0, 0, 0, -45 * s);
        tw.addColorStop(0, '#7f8c8d'); tw.addColorStop(1, '#bdc3c7'); cCtx.fillStyle = tw;
        cCtx.beginPath(); cCtx.moveTo(-6 * s, 0); cCtx.lineTo(6 * s, 0); cCtx.lineTo(2 * s, -45 * s); cCtx.lineTo(-2 * s, -45 * s); cCtx.closePath(); cCtx.fill(); cCtx.restore();
        
        cCtx.save();
        const mg = cCtx.createLinearGradient(hx, hy, compass.x, compass.y);
        mg.addColorStop(0, '#bdc3c7'); mg.addColorStop(1, '#7f8c8d');
        cCtx.strokeStyle = mg; cCtx.lineWidth = 14 * s;
        const nsx = compass.x - 20 * s * Math.cos(aN), nsy = compass.y - 20 * s * Math.sin(aN);
        cCtx.beginPath(); cCtx.moveTo(hx, hy); cCtx.lineTo(nsx, nsy); cCtx.stroke();
        cCtx.fillStyle = '#7f8c8d';
        cCtx.beginPath(); cCtx.moveTo(compass.x, compass.y); cCtx.lineTo(nsx + 6 * s * Math.cos(aN + Math.PI / 2), nsy + 6 * s * Math.sin(aN + Math.PI / 2)); cCtx.lineTo(nsx + 6 * s * Math.cos(aN - Math.PI / 2), nsy + 6 * s * Math.sin(aN - Math.PI / 2)); cCtx.fill(); cCtx.restore();
        
        cCtx.save();
        cCtx.strokeStyle = '#bdc3c7'; cCtx.lineWidth = 14 * s;
        const psx = px - 25 * s * Math.cos(aP), psy = py - 25 * s * Math.sin(aP);
        cCtx.beginPath(); cCtx.moveTo(hx, hy); cCtx.lineTo(psx, psy); cCtx.stroke();
        cCtx.fillStyle = '#f59e0b';
        cCtx.beginPath(); cCtx.moveTo(px, py); cCtx.lineTo(px - 30 * s * Math.cos(aP - 0.25), py - 30 * s * Math.sin(aP - 0.25)); cCtx.lineTo(px - 30 * s * Math.cos(aP + 0.25), py - 30 * s * Math.sin(aP + 0.25)); cCtx.fill();
        cCtx.fillStyle = compass.color;
        cCtx.beginPath(); cCtx.moveTo(px, py); cCtx.lineTo(px - 12 * s * Math.cos(aP - 0.15), py - 12 * s * Math.sin(aP - 0.15));
        cCtx.lineTo(px - 12 * s * Math.cos(aP + 0.15), py - 12 * s * Math.sin(aP + 0.15)); cCtx.fill(); cCtx.restore();

        cCtx.save();
        const hg = cCtx.createRadialGradient(hx, hy, 5 * s, hx, hy, 20 * s);
        hg.addColorStop(0, '#ecf0f1'); hg.addColorStop(1, '#95a5a6'); cCtx.fillStyle = hg;
        cCtx.beginPath(); cCtx.arc(hx, hy, 18 * s, 0, Math.PI * 2); cCtx.fill();
        cCtx.strokeStyle = '#7f8c8d'; cCtx.lineWidth = 2 * s; cCtx.stroke(); cCtx.restore();
        
        drawIconC(cCtx, hndl.draw.x, hndl.draw.y, '', true);
        drawIconC(cCtx, hndl.move.x, hndl.move.y, Icons.move);
        drawIconC(cCtx, hndl.spread.x, hndl.spread.y, Icons.gap);
        drawIconC(cCtx, hndl.rot.x, hndl.rot.y, Icons.rot);
        drawIconC(cCtx, hndl.resize.x, hndl.resize.y, Icons.resize, false, -Math.PI / 4);
        drawIconC(cCtx, hndl.close.x, hndl.close.y, Icons.close);
    }

    let compassTracePoints = [];

    function compStart(e) {
        if (!isCompassVisible) return;
        const t = e.touches ? e.touches[0] : e;
        const p = { x: t.clientX, y: t.clientY };
        const D = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);

        if (D(p.x, p.y, hndl.close.x, hndl.close.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); window.closeCompass(); return; }
        if (D(p.x, p.y, hndl.move.x, hndl.move.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'move'; compass.moveOffsetX = compass.x - p.x; compass.moveOffsetY = compass.y - p.y; return; }
        if (D(p.x, p.y, hndl.rot.x, hndl.rot.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'rot'; compass.rotOffset = Math.atan2(p.y - compass.y, p.x - compass.x) - compass.angle; return; }
        if (D(p.x, p.y, hndl.resize.x, hndl.resize.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'resize'; compass.startScale = compass.scale; compass.startDist = Math.hypot(p.x - compass.x, p.y - compass.y); return; }
        if (D(p.x, p.y, hndl.spread.x, hndl.spread.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'spread'; return; }
        if (D(p.x, p.y, hndl.draw.x, hndl.draw.y) < 35) {
            e.preventDefault(); e.stopImmediatePropagation(); 
            compass.action = 'draw'; 
            compass.lastA = Math.atan2(p.y - compass.y, p.x - compass.x);
            // FIX: Track mathematically exact rotation instead of mouse jitter
            compass.drawStartA = compass.lastA;
            compass.drawAccumulated = 0;
            return; 
        }
    }

    // GLOBAL EVENT INTERCEPTION FOR COMPASS
    window.addEventListener('pointerdown', function(e) {
        if (!isCompassVisible) return;
        compStart(e);
    }, true); // Capture phase

    window.addEventListener('pointermove', function(e) {
        if (!compass.action) return; e.preventDefault();
        const t = e.touches ? e.touches[0] : e;
        const p = { x: t.clientX, y: t.clientY };
        if (compass.action === 'move') {
        const margin = 40;
        const nextX = p.x + compass.moveOffsetX;
        const nextY = p.y + compass.moveOffsetY;
        compass.x = Math.max(margin, Math.min(window.innerWidth - margin, nextX));
        compass.y = Math.max(margin, Math.min(window.innerHeight - margin, nextY));
    }
        else if (compass.action === 'rot') compass.angle = Math.atan2(p.y - compass.y, p.x - compass.x) - compass.rotOffset;
        else if (compass.action === 'resize') compass.scale = Math.max((compass.radius / 2) / compass.legLen + 0.1, Math.min(3.0, compass.startScale * (Math.hypot(p.x - compass.x, p.y - compass.y) / compass.startDist)));
        else if (compass.action === 'spread') compass.radius = Math.max(30, Math.min((compass.legLen * compass.scale) * 1.95, Math.hypot(p.x - compass.x, p.y - compass.y)));
        else if (compass.action === 'draw') {
            const ca = Math.atan2(p.y - compass.y, p.x - compass.x);
            
            // FIX: Smooth accumulated angle calculation
            let diff = ca - compass.lastA;
            while (diff > Math.PI) diff -= 2 * Math.PI;
            while (diff < -Math.PI) diff += 2 * Math.PI;
            compass.drawAccumulated += diff;
            
            const useColor = typeof currentColor !== 'undefined' ? currentColor : '#000000';
            const useSize = typeof currentSize !== 'undefined' ? currentSize : 3;

            // Draw perfect LIVE Preview on Draft Canvas using math, not mouse paths
            if(typeof draftCtx !== 'undefined' && draftCtx) {
                draftCtx.save();
                draftCtx.globalCompositeOperation = 'source-over';
                draftCtx.strokeStyle = useColor;
                draftCtx.lineWidth = useSize;
                draftCtx.lineCap = 'round';
                draftCtx.beginPath();
                
                let ccw = compass.drawAccumulated < 0;
                draftCtx.arc(compass.x, compass.y, compass.radius, compass.drawStartA, compass.drawStartA + compass.drawAccumulated, ccw);
                draftCtx.stroke();
                draftCtx.restore();
            }
            
            compass.lastA = ca;
            compass.angle = ca;
        }
        renderCompass();
    });

    window.addEventListener('pointerup', function() {
        if (compass.action === 'draw' && Math.abs(compass.drawAccumulated) > 0.05) {
            const useColor = typeof currentColor !== 'undefined' ? currentColor : '#000000';
            const useSize = typeof currentSize !== 'undefined' ? currentSize : 3;
            
            // FIX: If they drew a full 360 circle, save it natively as a Circle object!
            if (Math.abs(compass.drawAccumulated) >= Math.PI * 1.95) {
                shapes.push({ tool: 'circle', x: compass.x, y: compass.y, radius: compass.radius, color: useColor, size: useSize });
            } else {
                // FIX: If it's a partial arc, generate a dense, mathematically perfect array of points
                const perfectPoints = [];
                const steps = Math.max(10, Math.abs(compass.drawAccumulated * (180 / Math.PI))); // At least 1 point per degree
                const stepAngle = compass.drawAccumulated / steps;
                
                for (let i = 0; i <= steps; i++) {
                    const currentA = compass.drawStartA + (stepAngle * i);
                    perfectPoints.push({
                        x: compass.x + compass.radius * Math.cos(currentA),
                        y: compass.y + compass.radius * Math.sin(currentA)
                    });
                }
                shapes.push({ tool: 'pen', points: perfectPoints, color: useColor, size: useSize });
            }

            if(typeof draftCtx !== 'undefined' && draftCtx) draftCtx.clearRect(0, 0, canvas.width, canvas.height);
            if(typeof saveState === 'function') saveState();
            if(typeof redrawBoard === 'function') redrawBoard();
        }
        compass.action = null;
    });

    window.closeCompass = function () {
        isCompassVisible = false;
        if (compCanvas) {
            compCanvas.style.display = 'none';
        }
    };


    // ----------------------------------------------------
    // 2. PROTRACTOR ENGINE (SVG)
    // ----------------------------------------------------
    const protSvg = document.getElementById('prot-svg');
    const protContainer = document.getElementById('protractor-container');
    let armAngle = 0, armFlipped = false, armDragging = false;
    let protPosX = window.innerWidth / 2, protPosY = window.innerHeight / 2, protRot = 0, protWidth = 300, protAction = null;
    let pSA, pSX, pSY, pSW, pSPX, pSPY;

    function pNs(tag){return document.createElementNS('http://www.w3.org/2000/svg',tag);}

    if (protSvg) {
        let protDraw = `
          <path d="M 50 400 A 350 350 0 0 1 750 400 Z" fill="rgba(91,141,239,0.08)" stroke="rgba(91,141,239,0.3)" stroke-width="1.5"/>
          <path d="M 90 400 A 310 310 0 0 1 710 400 L 630 400 A 230 230 0 0 0 170 400 Z" fill="rgba(124,109,234,0.12)"/>
          <line x1="50" y1="400" x2="750" y2="400" stroke="#444" stroke-width="2"/>
          <circle cx="400" cy="400" r="3" fill="#444"/>
          <line x1="400" y1="390" x2="400" y2="410" stroke="#444" stroke-width="1.5"/>
          <line x1="390" y1="400" x2="410" y2="400" stroke="#444" stroke-width="1.5"/>
        `;
        for(let i=0; i<=180; i++){
          const rad=(180-i)*Math.PI/180;
          const xO=400+350*Math.cos(rad), yO=400-350*Math.sin(rad);
          const rI=i%10===0?310:i%5===0?325:335;
          const xI=400+rI*Math.cos(rad), yI=400-rI*Math.sin(rad);
          protDraw+=`<line x1="${xI}" y1="${yI}" x2="${xO}" y2="${yO}" stroke="#555" stroke-width="${i%10===0?1.5:0.6}"/>`;
          if(i%10===0){
            const xE=400+310*Math.cos(rad), yE=400-310*Math.sin(rad);
            protDraw+=`<line x1="400" y1="400" x2="${xE}" y2="${yE}" stroke="rgba(0,0,0,0.12)" stroke-width="0.8"/>`;
            const r1=285, r2=255;
            const tx1=400+r1*Math.cos(rad), ty1=400-r1*Math.sin(rad);
            const tx2=400+r2*Math.cos(rad), ty2=400-r2*Math.sin(rad);
            protDraw+=`<text x="${tx1}" y="${ty1}" font-size="13" font-weight="bold" fill="#333" text-anchor="middle" transform="rotate(${i-90},${tx1},${ty1})">${i}</text>`;
            protDraw+=`<text x="${tx2}" y="${ty2}" font-size="13" fill="#666" text-anchor="middle" transform="rotate(${i-90},${tx2},${ty2})">${180-i}</text>`;
          }
        }
        protSvg.innerHTML = protDraw;
    }

    const armGroup = pNs('g');
    if (protSvg) {
        armGroup.setAttribute('id','arm-group');
        protSvg.appendChild(armGroup);
    }

    const armFixed = pNs('line');
    armFixed.setAttribute('x1','400'); armFixed.setAttribute('y1','400'); armFixed.setAttribute('x2',String(400+255)); armFixed.setAttribute('y2','400');
    armFixed.setAttribute('stroke','#ef4444'); armFixed.setAttribute('stroke-width','3'); armFixed.setAttribute('stroke-dasharray','10,5'); armFixed.setAttribute('pointer-events','none');
    armGroup.appendChild(armFixed);

    const armMoving = pNs('line');
    armMoving.setAttribute('x1','400'); armMoving.setAttribute('y1','400'); armMoving.setAttribute('x2',String(400+255)); armMoving.setAttribute('y2','400');
    armMoving.setAttribute('stroke','#ef4444'); armMoving.setAttribute('stroke-width','3'); armMoving.setAttribute('pointer-events','none');
    armGroup.appendChild(armMoving);

    const angleArc = pNs('path');
    angleArc.setAttribute('fill','rgba(239,68,68,0.1)'); angleArc.setAttribute('stroke','#ef4444'); angleArc.setAttribute('stroke-width','1.5'); angleArc.setAttribute('pointer-events','none');
    armGroup.appendChild(angleArc);

    const angleLabel = pNs('text');
    angleLabel.setAttribute('fill','#c0392b'); angleLabel.setAttribute('font-size','22'); angleLabel.setAttribute('font-weight','bold'); angleLabel.setAttribute('text-anchor','middle'); angleLabel.setAttribute('pointer-events','none');
    armGroup.appendChild(angleLabel);

    function makeArmHandle(label, fill){
      const g=pNs('g'); g.style.cursor='grab';
      const hit=pNs('circle'); hit.setAttribute('r','35'); hit.setAttribute('fill','transparent'); hit.setAttribute('stroke','none');
      const c=pNs('circle'); c.setAttribute('r','14'); c.setAttribute('fill',fill); c.setAttribute('stroke','#fff'); c.setAttribute('stroke-width','2.5');
      const t=pNs('text'); t.setAttribute('text-anchor','middle'); t.setAttribute('dy','6'); t.setAttribute('fill','white'); t.setAttribute('font-size','16'); t.setAttribute('font-weight','bold'); t.setAttribute('pointer-events','none'); t.textContent=label;
      g.appendChild(hit); g.appendChild(c); g.appendChild(t); armGroup.appendChild(g);
      return {g,hit,c,t};
    }

    const handleC = makeArmHandle('','#5b8def'); handleC.c.setAttribute('r','16');
    const handleA = makeArmHandle('','#ef4444'); handleA.c.setAttribute('r','16');
    const tickG = pNs('g'); tickG.style.cursor='pointer'; tickG.style.display='none';
    const tickC = pNs('circle'); tickC.setAttribute('r','22'); tickC.setAttribute('fill','#22c55e'); tickC.setAttribute('stroke','#fff'); tickC.setAttribute('stroke-width','2.5');
    const tickT = pNs('text'); tickT.setAttribute('text-anchor','middle'); tickT.setAttribute('dy','8'); tickT.setAttribute('fill','white'); tickT.setAttribute('font-size','22'); tickT.setAttribute('font-weight','bold'); tickT.setAttribute('pointer-events','none'); tickT.textContent='✓';
    tickG.appendChild(tickC); tickG.appendChild(tickT); armGroup.appendChild(tickG);

    window.updateArms = function() {
        const cx=400, cy=400, AL=255, outerR=385, rad=armAngle*Math.PI/180;
        const ax=cx+outerR*Math.cos(-rad), ay=cy+outerR*Math.sin(-rad);
        const cSide=armFlipped?-1:1, ccx=cx+385*cSide, ccy=cy;
        let ca=armAngle; if(ca<0) ca=0; if(ca>180) ca=180;
        if(armAngle!==ca){ armAngle=ca; return updateArms(); }
        
        armMoving.setAttribute('x2',ax.toFixed(1)); armMoving.setAttribute('y2',ay.toFixed(1));
        armFixed.setAttribute('x2',ccx.toFixed(1)); armFixed.setAttribute('y2',ccy.toFixed(1));
        
        handleA.hit.setAttribute('cx',ax.toFixed(1)); handleA.hit.setAttribute('cy',ay.toFixed(1));
        handleA.c.setAttribute('cx',ax.toFixed(1)); handleA.c.setAttribute('cy',ay.toFixed(1));
        handleA.t.setAttribute('x',ax.toFixed(1)); handleA.t.setAttribute('y',ay.toFixed(1));
        
        handleC.hit.setAttribute('cx',ccx.toFixed(1)); handleC.hit.setAttribute('cy',ccy.toFixed(1));
        handleC.c.setAttribute('cx',ccx.toFixed(1)); handleC.c.setAttribute('cy',ccy.toFixed(1));
        handleC.t.setAttribute('x',ccx.toFixed(1)); handleC.t.setAttribute('y',ccy.toFixed(1));
        
        const total=armFlipped?180-armAngle:armAngle;
        if(total>0.5){
            const arcR=65, sRad=armFlipped?Math.PI:0, eRad=-rad;
            const exS=cx+arcR*Math.cos(sRad), eyS=cy+arcR*Math.sin(sRad);
            const exA=cx+arcR*Math.cos(eRad), eyA=cy+arcR*Math.sin(eRad);
            const lg=total>180?1:0, sw=armFlipped?1:0;
            angleArc.setAttribute('d',`M${cx} ${cy}L${exS.toFixed(1)} ${eyS.toFixed(1)}A${arcR} ${arcR} 0 ${lg} ${sw} ${exA.toFixed(1)} ${eyA.toFixed(1)}Z`);
            let hRad=armFlipped?(Math.PI+(2*Math.PI-rad))/2-2*Math.PI:-rad/2;
            const lr=arcR+20;
            const lx=cx+lr*Math.cos(hRad), ly=cy+lr*Math.sin(hRad);
            angleLabel.setAttribute('x',lx.toFixed(1)); angleLabel.setAttribute('y',(ly+5).toFixed(1));
            angleLabel.textContent=total.toFixed(1)+'°';
            tickG.style.display='block'; tickC.setAttribute('cx',lx.toFixed(1)); tickC.setAttribute('cy',(ly-38).toFixed(1)); tickT.setAttribute('x',lx.toFixed(1)); tickT.setAttribute('y',(ly-38).toFixed(1));
        } else { angleArc.setAttribute('d',''); angleLabel.textContent=''; tickG.style.display='none'; }
        
        let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        handleA.c.setAttribute('fill', colorToUse);
        armMoving.setAttribute('stroke', colorToUse);
        angleArc.setAttribute('stroke', colorToUse);
        angleLabel.setAttribute('fill', colorToUse);
    }

    function updateProt() {
        if (!protContainer) return;
        protContainer.style.width = protWidth + 'px';
        protContainer.style.left = protPosX + 'px'; protContainer.style.top = protPosY + 'px';
        protContainer.style.transform = `translate(-50%,-88.88%) rotate(${protRot}deg)`;
    }

    function drawProtractorLine() {
        const cRect = canvas.getBoundingClientRect();
        const bx = protPosX - cRect.left;
        const by = protPosY - cRect.top;
        const containerWidth = parseFloat(protContainer.style.width) || protWidth;
        const lineLen = (385 / 800) * containerWidth;
        const totalRad = (armAngle - protRot) * Math.PI / 180;
        const ax = bx + lineLen * Math.cos(-totalRad);
        const ay = by + lineLen * Math.sin(-totalRad);

        let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
        shapes.push({ tool: 'line', x1: bx, y1: by, x2: ax, y2: ay, color: colorToUse, size: sizeToUse });
        if(typeof saveState === 'function') saveState();
        if(typeof redrawBoard === 'function') redrawBoard();
    }

    const pDown = (e, ac) => {
        e.preventDefault(); e.stopPropagation(); protAction = ac;
        pSX = e.clientX || (e.touches ? e.touches[0].clientX : 0); pSY = e.clientY || (e.touches ? e.touches[0].clientY : 0);
        pSPX = protPosX; pSPY = protPosY; pSW = protWidth;
        const r = protContainer.getBoundingClientRect();
        const cx2 = r.left + r.width / 2, cy2 = r.top + r.height * 0.88;
        pSA = Math.atan2(pSY - cy2, pSX - cx2) * (180 / Math.PI) - protRot;
    };

    // GLOBAL EVENT INTERCEPTION FOR PROTRACTOR
    window.addEventListener('pointerdown', function(e) {
        const pContainer = document.getElementById('protractor-container');
        if (!pContainer || pContainer.style.display !== 'block') return;
        const D = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
        
        // Check hit on the green checkmark
        if (tickG.style.display === 'block') {
            const tBox = tickC.getBoundingClientRect();
            const tx = tBox.left + tBox.width/2;
            const ty = tBox.top + tBox.height/2;
            if (D(e.clientX, e.clientY, tx, ty) < 25) {
                e.preventDefault(); e.stopImmediatePropagation();
                drawProtractorLine();
                return;
            }
        }
        
        // Check hit on the red rotating arm
        const aBox = handleA.c.getBoundingClientRect();
        const ax = aBox.left + aBox.width/2;
        const ay = aBox.top + aBox.height/2;
        if (D(e.clientX, e.clientY, ax, ay) < 30) {
            e.preventDefault(); e.stopImmediatePropagation();
            armDragging = true;
            return;
        }
    }, true); // Capture phase

    window.addEventListener('pointermove', function(e) {
        if (armDragging) {
            e.stopPropagation();
            const r = protSvg.getBoundingClientRect();
            const mx = (e.clientX - r.left) / r.width * 800, my = (e.clientY - r.top) / r.height * 450;
            const dx = mx - 400, dy = my - 400;
            let ang = -Math.atan2(dy, dx) * 180 / Math.PI - protRot;
            ang = ((ang % 360) + 360) % 360;
            if (ang > 180) ang = (ang >= 270) ? 0 : 180;
            if (e.shiftKey) ang = Math.round(ang / 5) * 5;
            armAngle = ang; 
            updateArms();
            return;
        }
        if (!protAction) return;
        const cx2 = e.clientX, cy2 = e.clientY;
        if (protAction === 'move') {
        const nextX = pSPX + (cx2 - pSX);
        const nextY = pSPY + (cy2 - pSY);
        const halfW = protWidth / 2;
        const protH = protWidth * (450 / 800);
        protPosX = Math.max(halfW, Math.min(window.innerWidth - halfW, nextX));
        protPosY = Math.max(protH, Math.min(window.innerHeight - 20, nextY));
    }
        else if (protAction === 'rotate') { const r = protContainer.getBoundingClientRect(); const ox = r.left + r.width / 2, oy = r.top + r.height * 0.88; protRot = Math.atan2(cy2 - oy, cx2 - ox) * (180 / Math.PI) - pSA; }
        else if (protAction === 'resize') { protWidth = Math.max(250, pSW + (cx2 - pSX) * 2); protContainer.style.width = protWidth + 'px'; }
        updateProt();
    }, true);

    window.addEventListener('pointerup', function() {
        armDragging = false;
        protAction = null;
    }, true);

    if (protContainer) {
        document.getElementById('prot-btn-move')?.addEventListener('pointerdown', e => pDown(e, 'move'));
        document.getElementById('prot-btn-rotate')?.addEventListener('pointerdown', e => pDown(e, 'rotate'));
        document.getElementById('prot-btn-resize')?.addEventListener('pointerdown', e => pDown(e, 'resize'));
        document.getElementById('prot-btn-reset')?.addEventListener('pointerdown', e => { e.stopPropagation(); protRot = 0; updateProt(); });
        document.getElementById('prot-btn-flip')?.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); armFlipped = !armFlipped; armAngle = 0; updateArms(); });
        document.getElementById('prot-btn-delete')?.addEventListener('pointerdown', e => { window.closeProtractor(); });
    }

    window.closeProtractor = function () {
        if (protContainer) protContainer.style.display = 'none';
        document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
    };


    // ----------------------------------------------------
    // 3. RULER ENGINE
    // ----------------------------------------------------
    const PPC = 62, RH = 88, RTOP = 52, RMIN = 3, RMAX = 30;
    const rW2 = document.getElementById('ruler-wrapper');
    const rCvs = document.getElementById('ruler-canvas');
    const rCtx2 = rCvs ? rCvs.getContext('2d') : null;
    const rkn = document.getElementById('rot-knob');
    const rst = document.getElementById('rot-stem');
    const rrsz = document.getElementById('ruler-resize-handle');
    const rmv = document.getElementById('ruler-move-btn');
    const rrst = document.getElementById('ruler-reset-btn');
    let rSt = { x: 0, y: 0, cm: 15, angle: 0 };
    let rulerVisible = false;

    function rWpx() { return Math.round(rSt.cm * PPC); }
    function rTransform() {
        if (!rW2) return;
        const w = rWpx();
        rW2.style.left = rSt.x + 'px'; rW2.style.top = (rSt.y - RTOP) + 'px';
        rW2.style.transformOrigin = `${w / 2}px ${RTOP + RH / 2}px`;
        rW2.style.transform = `rotate(${rSt.angle}deg)`;
    }

    function rRR(c, x, y, w, h, r2) {
        c.beginPath(); c.moveTo(x + r2, y); c.lineTo(x + w - r2, y); c.arcTo(x + w, y, x + w, y + r2, r2); c.lineTo(x + w, y + h - r2); c.arcTo(x + w, y + h, x + w - r2, y + h, r2); c.lineTo(x + r2, y + h); c.arcTo(x, y + h, x, y + h - r2, r2); c.lineTo(x, y + r2); c.arcTo(x, y, x + r2, y, r2); c.closePath();
    }

    function rScale(w) {
        const sx = 6, tb = 6, tmm = rSt.cm * 10;
        for (let mm = 0; mm <= tmm; mm++) {
            const x = sx + mm * PPC / 10; if (x > w - 4) break;
            let th2, lw2, col;
            if (mm % 10 === 0) { th2 = 28; lw2 = 2; col = '#2c3e50'; }
            else if (mm % 5 === 0) { th2 = 19; lw2 = 1.5; col = 'rgba(44,62,80,0.8)'; }
            else if (mm % 2 === 0) { th2 = 10; lw2 = 1; col = 'rgba(44,62,80,0.55)'; }
            else { th2 = 6; lw2 = 0.8; col = 'rgba(44,62,80,0.38)'; }
            rCtx2.strokeStyle = col; rCtx2.lineWidth = lw2; rCtx2.lineCap = 'round';
            rCtx2.beginPath(); rCtx2.moveTo(x, tb); rCtx2.lineTo(x, tb + th2); rCtx2.stroke();
            if (mm % 10 === 0) { rCtx2.font = 'bold 13px "Courier New",monospace'; rCtx2.fillStyle = '#2c3e50'; rCtx2.textBaseline = 'top'; rCtx2.textAlign = mm === 0 ? 'left' : 'center'; rCtx2.fillText(mm === 0 ? '0' : String(mm / 10), mm === 0 ? x + 2 : x, tb + th2 + 3); }
        }
        rCtx2.lineCap = 'butt';
    }

    window.__redrawRuler = function () {
        if (!rCvs || !rCtx2) return;
        const w = rWpx();
        const rDpr2 = window.devicePixelRatio || 1;
        rCvs.width = Math.round(w * rDpr2); rCvs.height = Math.round(RH * rDpr2);
    rCvs.style.width = w + 'px'; rCvs.style.height = RH + 'px';
    rCtx2.setTransform(rDpr2, 0, 0, rDpr2, 0, 0);

        rCtx2.fillStyle = 'rgba(255,255,255,0.85)';
        rRR(rCtx2, 0, 0, w, RH, 6); rCtx2.fill();

        rCtx2.strokeStyle = 'rgba(0,0,0,0.15)'; rCtx2.lineWidth = 1.2;
        rRR(rCtx2, 0.5, 0.5, w - 1, RH - 1, 6); rCtx2.stroke();

        rCtx2.strokeStyle = 'rgba(0,0,0,0.15)'; rCtx2.lineWidth = 0.8; rCtx2.setLineDash([5, 4]);
        rCtx2.beginPath(); rCtx2.moveTo(8, RH / 2); rCtx2.lineTo(w - 8, RH / 2); rCtx2.stroke();
        rCtx2.setLineDash([]);

        rScale(w);
        rCtx2.save(); rCtx2.translate(w, RH); rCtx2.rotate(Math.PI);
        rScale(w);
        rCtx2.restore();

        if (rkn) rkn.style.left = (w / 2 - 11) + 'px';
        if (rst) rst.style.left = (w / 2 - 1) + 'px';
        if (rmv) { rmv.style.left = (w / 2 - 11) + 'px'; rmv.style.top = (RTOP + RH / 2 - 11) + 'px'; }
        if (rrst) { rrst.style.left = '10px'; rrst.style.top = (RTOP + RH / 2 - 11) + 'px'; }
        const closeBtn = document.getElementById('ruler-close-btn');
        if (closeBtn) { closeBtn.style.left = (w - 36) + 'px'; closeBtn.style.top = (RTOP + RH / 2 - 11) + 'px'; }
        if (rrsz) { rrsz.style.left = (w - 1) + 'px'; rrsz.style.top = (RTOP + RH / 2 - 11) + 'px'; }
    }

    function snapRuler(cx2, cy2) {
        const r = rCvs.getBoundingClientRect();
        const rad = rSt.angle * Math.PI / 180;
        const ux = Math.cos(rad), uy = Math.sin(rad);
        const rcx = (r.left + r.right) / 2;
        const rcy = (r.top + r.bottom) / 2;
        const perpX = -Math.sin(rad);
        const perpY = Math.cos(rad);
        const edgeX = rcx - perpX * (RH / 2);
        const edgeY = rcy - perpY * (RH / 2);
        const dx = cx2 - edgeX;
        const dy = cy2 - edgeY;
        const proj = dx * ux + dy * uy;
        return { x: edgeX + proj * ux, y: edgeY + proj * uy, proj };
    }

    let rLA = false, rLSX, rLSY, rLCX, rLCY;
    let rulerTracePoints = [];

    function rPD(e) {
        if (!rulerVisible || !e.target.closest('#ruler-canvas')) return;
        const p = e.touches ? e.touches[0] : e;
        const sn = snapRuler(p.clientX, p.clientY);
        const dr = canvas.getBoundingClientRect();
        rLSX = sn.x - dr.left; rLSY = sn.y - dr.top; rLCX = rLSX; rLCY = rLSY;
        rLA = true;
        rulerTracePoints = [{ x: rLSX, y: rLSY }];
        e.preventDefault();
    }

    function rPM(e) {
        if (!rLA) return;
        const p = e.touches ? e.touches[0] : e;
        const sn = snapRuler(p.clientX, p.clientY);
        const dr = canvas.getBoundingClientRect();
        rLCX = sn.x - dr.left; rLCY = sn.y - dr.top;
        rulerTracePoints.push({ x: rLCX, y: rLCY });

        if(typeof draftCtx !== 'undefined' && draftCtx) {
            draftCtx.clearRect(0, 0, canvas.width, canvas.height);
            draftCtx.save();
            draftCtx.globalCompositeOperation = 'source-over';
            let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
            let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
            draftCtx.strokeStyle = colorToUse;
            draftCtx.lineWidth = sizeToUse;
            draftCtx.lineCap = 'round';
            draftCtx.beginPath();
            draftCtx.moveTo(rLSX, rLSY);
            draftCtx.lineTo(rLCX, rLCY);
            draftCtx.stroke();
            draftCtx.restore();
        }
        e.preventDefault();
    }

    function rPU() {
        if (!rLA) return;
        rLA = false;
        if (rulerTracePoints.length > 1) {
            let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
            let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
            shapes.push({ tool: 'line', x1: rLSX, y1: rLSY, x2: rLCX, y2: rLCY, color: colorToUse, size: sizeToUse });
            if(typeof draftCtx !== 'undefined' && draftCtx) draftCtx.clearRect(0, 0, canvas.width, canvas.height);
            if(typeof saveState === 'function') saveState();
            if(typeof redrawBoard === 'function') redrawBoard();
        }
    }

    if (rCvs) {
        rCvs.addEventListener('pointerdown', rPD);
        document.addEventListener('pointermove', rPM);
        document.addEventListener('pointerup', rPU);
        document.addEventListener('pointercancel', rPU);

        let dn = false, sx, sy, ox, oy;
        if (rmv) rmv.addEventListener('pointerdown', e => { dn = true; sx = e.clientX; sy = e.clientY; ox = rSt.x; oy = rSt.y; e.preventDefault(); e.stopPropagation(); });
        document.addEventListener('pointermove', e => {
        if (!dn) return;
        const curW = rWpx();
        const curH = RH;
        const nextX = ox + e.clientX - sx;
        const nextY = oy + e.clientY - sy;

        rSt.x = Math.max(10, Math.min(window.innerWidth - curW - 10, nextX));
        rSt.y = Math.max(RTOP + 10, Math.min(window.innerHeight - curH - 10, nextY));

        rTransform();
    });
        document.addEventListener('pointerup', () => { dn = false; });

        let d2n = false, s2x, s2y, oc;
        if (rrsz) rrsz.addEventListener('pointerdown', e => { d2n = true; s2x = e.clientX; s2y = e.clientY; oc = rSt.cm; e.preventDefault(); e.stopPropagation(); });
        document.addEventListener('pointermove', e => {
            if (!d2n) return;
            const rad = rSt.angle * Math.PI / 180;
            const proj = (e.clientX - s2x) * Math.cos(rad) + (e.clientY - s2y) * Math.sin(rad);
            const raw = oc + proj / PPC;
            rSt.cm = Math.max(RMIN, Math.min(RMAX, Math.round(raw * 20) / 20));
            window.__redrawRuler();
            rTransform();
        });
        document.addEventListener('pointerup', () => { d2n = false; });

        let r3n = false;
        if (rkn) rkn.addEventListener('pointerdown', e => { r3n = true; e.preventDefault(); e.stopPropagation(); });
        document.addEventListener('pointermove', e => {
            if (!r3n) return;
            const r = rCvs.getBoundingClientRect();
            const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
            rSt.angle = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI + 90;
            rTransform();
        });
        document.addEventListener('pointerup', () => { r3n = false; });

        if (rrst) rrst.addEventListener('click', () => { rSt.angle = 0; rTransform(); });
        document.getElementById('ruler-close-btn')?.addEventListener('click', () => window.closeRuler());
    }

    window.closeRuler = function () {
        rulerVisible = false;
        if (rW2) rW2.style.display = 'none';
        document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
    };

    // Geometry instrument click bindings are consolidated below to avoid duplicate activation.

    // Geometry visibility guard: move instruments out of any transformed/hidden
    // toolbar stacking context and place them above the board when activated.
    function openxRaiseGeometryInstrument(element, zIndex = 2147483000) {
      if (!element) return false;
      if (element.parentElement !== document.body) document.body.appendChild(element);
      element.style.setProperty('position', 'fixed', 'important');
      element.style.setProperty('z-index', String(zIndex), 'important');
      element.style.setProperty('visibility', 'visible', 'important');
      element.style.setProperty('opacity', '1', 'important');
      element.style.setProperty('display', 'block', 'important');
      return true;
    }

    // =========================================================
    // GEOMETRY TOOLS MENU
    // =========================================================
    const btnGeometryTools = document.getElementById('btnGeometryTools');
    const geometryToolsDropdownMenu = document.getElementById('geometryToolsDropdownMenu');

    btnGeometryTools?.addEventListener('click', (event) => {
      event.stopPropagation();
      geometryToolsDropdownMenu?.classList.toggle('hidden');

      // Keep the More menu independent from the new Geometry Tools menu.
      document.getElementById('moreDropdownMenu')?.classList.add('hidden');
      document.getElementById('exportDropdownMenu')?.classList.add('hidden');
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.geometry-tools-container')) {
        geometryToolsDropdownMenu?.classList.add('hidden');
      }
    });

    // =========================================================
    // GEOMETRY TOOLS DROPDOWN ACTIVATORS
    // =========================================================
    document.getElementById('btnGeoCompass')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
      window.closeProtractor?.();
      window.closeRuler?.();
      isCompassVisible = true;
      compass.x = window.innerWidth / 2;
      compass.y = window.innerHeight / 2;
      if (compCanvas && cCtx) {
        openxRaiseGeometryInstrument(compCanvas, 2147482997);
        compCanvas.style.setProperty('inset', '0', 'important');
        compCanvas.style.setProperty('width', '100vw', 'important');
        compCanvas.style.setProperty('height', '100vh', 'important');
        compCanvas.style.setProperty('pointer-events', 'none', 'important');
        resizeCompass();
        renderCompass();
      }
    });

    document.getElementById('btnGeoProtractor')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
      window.closeCompass?.();
      window.closeRuler?.();
      if (protContainer) {
        openxRaiseGeometryInstrument(protContainer, 2147482998);
        protContainer.style.setProperty('pointer-events', 'auto', 'important');
        protPosX = window.innerWidth / 2;
        protPosY = Math.max(180, window.innerHeight / 2);
        protRot = 0;
        protWidth = Math.min(550, window.innerWidth * 0.8);
        updateProt();
        updateArms();
      }
    });

    document.getElementById('btnGeoRuler')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
      window.closeCompass?.();
      window.closeProtractor?.();
      rulerVisible = true;
      if (rW2) {
        openxRaiseGeometryInstrument(rW2, 2147482998);
        rW2.style.setProperty('pointer-events', 'auto', 'important');
        rSt.cm = 15;
        rSt.angle = 0;
        rSt.x = Math.max(8, Math.round((window.innerWidth - rWpx()) / 2));
        rSt.y = Math.round(window.innerHeight / 2);
        rW2.style.zIndex = '100030';
        rW2.style.position = 'fixed';
        rW2.style.pointerEvents = 'auto';
        rW2.style.display = 'block';
        if (typeof window.__redrawRuler === 'function') window.__redrawRuler();
        rTransform();
      }
    });

    /* ===== OPENX SCREENSHOT-STYLE STYLUS PANEL ===== */
    (() => {
      const modal = document.getElementById('openxStylusModal');
      const opener = document.getElementById('btnStylusGroup');
      const closeBtn = document.getElementById('openxStylusClose');
      const title = document.getElementById('openxStylusTitle');
      const size = document.getElementById('openxStylusSize');
      const preview = document.getElementById('openxStylusColorPreview');
      const tray = document.getElementById('openxStylusTray');
      const colorsBox = document.getElementById('openxStylusColors');
      if (!modal || !opener || !size || !preview || !tray || !colorsBox) return;

    // --- 1 & 2: INJECT CSS TO REDUCE HEIGHT & MOVE TO BOTTOM ---
      if (!document.getElementById('stylus-panel-override')) {
        const style = document.createElement('style');
        style.id = 'stylus-panel-override';
        style.innerHTML = `
        .openx-stylus-panel {
            width: min(896px, 96vw) !important;
          }
          #openxStylusModal {
            top: auto !important;
            bottom: 85px !important; 
            left: 50% !important; 
            transform: translateX(-50%) scale(0.70) !important; 
            transform-origin: bottom center !important;
          }
          #openxStylusColors {
            display: block !important;
            box-sizing: border-box !important;
            width: 145px !important;
            min-width: 0 !important;
            max-width: 145px !important;
            height: 176px !important;
            min-height: 176px !important;
            max-height: 176px !important;
            padding: 6px !important;
            overflow: hidden !important;
          }
          .custom-spectrum-picker {
            display: block !important;
            box-sizing: border-box !important;
            width: 100% !important;
            max-width: 100% !important;
            height: 164px !important;
            min-height: 164px !important;
            max-height: 164px !important;
            margin: 0 !important;
            border-radius: 8px;
            cursor: crosshair;
            box-shadow: inset 0 2px 5px rgba(0,0,0,0.5);
            border: 2px solid #475569;
            touch-action: none;
          }
        `;
        document.head.appendChild(style);
      }
    // Puraane 12 colours hatao
      colorsBox.innerHTML = ''; 
      
      // --- 3: CREATE CIRCULAR/GRADIENT COLOR MIX PALETTE ---
      const spectrumCanvas = document.createElement('canvas');
      spectrumCanvas.className = 'custom-spectrum-picker';
      spectrumCanvas.width = 140;
      spectrumCanvas.height = 176; // Reduced from 220 for the shorter stylus palette
      const sCtx = spectrumCanvas.getContext('2d');
      
      // Horizontal Hue Gradient (Rainbow Spectrum)
      const gradH = sCtx.createLinearGradient(0, 0, spectrumCanvas.width, 0);
      gradH.addColorStop(0, '#ff0000');
      gradH.addColorStop(0.17, '#ffff00');
      gradH.addColorStop(0.33, '#00ff00');
      gradH.addColorStop(0.5, '#00ffff');
      gradH.addColorStop(0.67, '#0000ff');
      gradH.addColorStop(0.83, '#ff00ff');
      gradH.addColorStop(1, '#ff0000');
      sCtx.fillStyle = gradH;
      sCtx.fillRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);

      // Vertical White to Black Gradient (Lightness/Brightness mix)
      const gradV = sCtx.createLinearGradient(0, 0, 0, spectrumCanvas.height);
      gradV.addColorStop(0, 'rgba(255,255,255,1)');
      gradV.addColorStop(0.5, 'rgba(255,255,255,0)');
      gradV.addColorStop(0.5, 'rgba(0,0,0,0)');
      gradV.addColorStop(1, 'rgba(0,0,0,1)');
      sCtx.fillStyle = gradV;
      sCtx.fillRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);

      colorsBox.appendChild(spectrumCanvas);

      // Logic to Pick Color from the Spectrum Canvas
      let isPicking = false;
      const pickColor = (e) => {
        const rect = spectrumCanvas.getBoundingClientRect();
        // Convert the displayed palette coordinates back to the canvas bitmap.
        const scaleY = spectrumCanvas.height / Math.max(1, rect.height);
        const scaleX = spectrumCanvas.width / Math.max(1, rect.width);
        
        let x = (e.clientX - rect.left) * scaleX;
        let y = (e.clientY - rect.top) * scaleY;
        
        x = Math.max(0, Math.min(x, spectrumCanvas.width - 1));
        y = Math.max(0, Math.min(y, spectrumCanvas.height - 1));

        const pixel = sCtx.getImageData(x, y, 1, 1).data;
        const hex = '#' + [pixel[0], pixel[1], pixel[2]].map(v => v.toString(16).padStart(2, '0')).join('');
        
        currentColor = hex; 
        toolColors[currentTool] = hex; 
        if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = hex; 
        if (typeof window.updateSizePreview === 'function') window.updateSizePreview(); 
        refresh();
      };

      spectrumCanvas.addEventListener('pointerdown', (e) => {
        isPicking = true;
        pickColor(e);
        try { spectrumCanvas.setPointerCapture(e.pointerId); } catch(err){}
      });
      spectrumCanvas.addEventListener('pointermove', (e) => {
        if (isPicking) pickColor(e);
      });
      spectrumCanvas.addEventListener('pointerup', (e) => {
        isPicking = false;
        try { spectrumCanvas.releasePointerCapture(e.pointerId); } catch(err){}
      });

      // Native picker fallback (hidden but functional for preview click)
      const picker = document.createElement('input');
      picker.type = 'color'; 
      picker.value = toolColors[currentTool] || '#000000'; 
      picker.style.cssText='position:absolute;opacity:0;width:1px;height:1px;pointer-events:none';
      colorsBox.appendChild(picker);

      const refresh = () => {
        const c = toolColors[currentTool] || '#000000';
        preview.style.background = currentTool === 'marker'
          ? 'linear-gradient(90deg,#ff3030 0%,#ff9f00 16%,#ffe600 32%,#35d05f 48%,#00cfff 64%,#3478ff 80%,#b45cff 100%)'
          : c;
        picker.value = c;
        size.max = toolMaxSizes[currentTool] || 100; size.value = toolSizes[currentTool] || 3;
        title.textContent = tray.querySelector('.openx-stylus-tool.active')?.dataset.openxName || currentTool;
      };
      
      const open = () => { 
        if (typeof window.closePopovers === 'function') window.closePopovers(); 
        document.getElementById('stylus-popover')?.classList.add('hidden');
        modal.classList.remove('hidden'); 
        modal.setAttribute('aria-hidden','false'); 
        refresh(); 
    };
      const close = () => { modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); };

      // Capture phase prevents the old horizontal stylus popover from opening.
      opener.addEventListener('pointerdown', e => { e.preventDefault(); e.stopImmediatePropagation(); open(); }, true);
      opener.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
      closeBtn?.addEventListener('click', close);
      modal.addEventListener('pointerdown', e => { if (e.target === modal) close(); });
      
      tray.addEventListener('click', e => {
        const b = e.target.closest('.openx-stylus-tool'); if (!b) return;
        currentTool = b.dataset.openxTool; currentColor = toolColors[currentTool] || '#000000'; currentSize = toolSizes[currentTool] || 4;
        tray.querySelectorAll('.openx-stylus-tool').forEach(x => x.classList.toggle('active', x === b));
        document.querySelectorAll('.horizontal-popover .tool').forEach(x => x.classList.toggle('active', x.dataset.tool === currentTool));
        refresh();
      });

      // Jaise hi canvas par first touch hoga, panel band ho jayega
      document.getElementById('board').addEventListener('pointerdown', () => {
        if (!modal.classList.contains('hidden')) {
          close();
        }
      });
      
      size.addEventListener('input', () => { setToolSize(currentTool, Number(size.value)); currentSize = Number(size.value); updateSizePreview(); });
      
      preview.addEventListener('click', () => picker.click());
      picker.addEventListener('input', () => { currentColor = picker.value; toolColors[currentTool] = currentColor; if (mainColorPicker) mainColorPicker.value = currentColor; updateSizePreview(); refresh(); });
    })();


    // ===== OPENX MORE MENU: RESTORED FUNCTIONALITY =====
    (() => {
      const byId = id => document.getElementById(id);
      const hideMore = () => byId('moreDropdownMenu')?.classList.add('hidden');
      const showUtility = (title, body) => {
        const modal = byId('openxUtilityModal');
        const content = byId('openxUtilityContent');
        if (!modal || !content) return;
        content.innerHTML = `<h2 style="margin:0 0 16px">${title}</h2>${body}`;
        modal.classList.remove('hidden');
      };

      byId('moreSticky')?.addEventListener('click', e => { e.stopPropagation(); handleToolAction('sticky'); hideMore(); });
      byId('moreImage')?.addEventListener('click', e => { e.stopPropagation(); handleToolAction('image'); hideMore(); });
      // =========================================================
      // OPENX STANDALONE MODULES
      // Keep each supplied app as its own HTML file. The Smartboard
      // core only hosts the module in a fullscreen iframe overlay.
      // =========================================================
      function ensureOpenXModuleViewer(key, title) {
        const overlayId = `openxModuleOverlay_${key}`;
        const frameId = `openxModuleFrame_${key}`;
        let overlay = byId(overlayId);
        let frame = byId(frameId);

        if (!overlay || !frame || !document.body.contains(overlay)) {
          overlay = document.createElement('div');
          overlay.id = overlayId;
          overlay.className = 'openx-module-overlay hidden';
          if (key === 'aiImage') overlay.classList.add('openx-ai-image-overlay');
          overlay.setAttribute('aria-hidden', 'true');
          overlay.innerHTML = `
            <div class="openx-module-frame">
              <button class="openx-module-close" type="button" aria-label="Close ${title}">×</button>
              <iframe id="${frameId}" title="${title}" allow="fullscreen; autoplay; clipboard-read; clipboard-write" allowfullscreen></iframe>
            </div>`;
          document.body.appendChild(overlay);
          frame = overlay.querySelector(`#${frameId}`);

          const close = () => {
            overlay.classList.add('hidden');
            overlay.setAttribute('aria-hidden', 'true');
            if (frame) frame.src = 'about:blank';
          };
          overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
          overlay.querySelector('.openx-module-close')?.addEventListener('click', close);
          overlay.__openxClose = close;
        }
        return { overlay, frame };
      }

      function openOpenXModule(key, title, fileName) {
        hideMore();
        const { overlay, frame } = ensureOpenXModuleViewer(key, title);
        if (!overlay || !frame) return;
        const moduleUrl = new URL(fileName, document.baseURI).href;
        if (frame.src !== moduleUrl) frame.src = moduleUrl;
        overlay.classList.remove('hidden');
        overlay.setAttribute('aria-hidden', 'false');
      }

      // AI Image remains a compact floating palette. GeoGebra gets its own
      // true fullscreen viewer so its workspace is not constrained to a palette.
      window.openOpenXStandaloneModule = function(title, fileName) {
        const moduleTitle = title || 'AI Image';
        const isGeoGebra = /geogebra/i.test(moduleTitle) || /geogebra/i.test(fileName || '');
        const isAIImage = /ai image/i.test(moduleTitle) || /image-index/i.test(fileName || '');
        const isFullscreenModule = isGeoGebra || /graph plotter|venn diagram/i.test(moduleTitle);
        const key = isGeoGebra ? 'geogebra' : isAIImage ? 'aiImage' : moduleTitle.toLowerCase().replace(/[^a-z0-9]+/g,'-');
        const { overlay, frame } = ensureOpenXModuleViewer(key, moduleTitle);
        if (!overlay || !frame) return;
        overlay.classList.toggle('openx-ai-image-overlay', isAIImage);
        overlay.classList.toggle('openx-geogebra-overlay', isGeoGebra);
        overlay.classList.toggle('openx-fullscreen-module-overlay', isFullscreenModule);
        const url = new URL(fileName || './image-index.html', document.baseURI).href;
        if (frame.src !== url) frame.src = url;
        overlay.classList.remove('hidden');
        overlay.setAttribute('aria-hidden', 'false');
      };


      byId('moreAttendance')?.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        openOpenXModule('attendance', 'OpenX Attendance', './OpenX_Attendance.html');
      });

      byId('moreESP32Lab')?.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        openOpenXModule('esp32', 'OpenX ESP32 Lab', './OpenX_ESP32_Lab.html');
      });

      byId('moreDailyAffairs')?.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        openOpenXModule('dailyAffairs', 'OpenX Daily Affairs', './OpenX_Daily_Affairs.html');
      });

      byId('moreMolLab')?.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        openOpenXModule('mollab', 'OpenX Mol Lab', './OpenX_MolLab.html');
      });
      byId('morePeriodicTable')?.addEventListener('click', e => {
  e.preventDefault();
  e.stopPropagation();
  openOpenXModule('periodicTable', 'Periodic Table', './periodic-table.html');
});

      byId('more3DWorld')?.addEventListener('click', e => {
        e.stopPropagation();
        hideMore();
        const overlay = byId('openx3DWorldOverlay');
        const frame = byId('openx3DWorldFrame');
        if (!overlay || !frame) return;
        if (frame.getAttribute('src') !== './3D World.html') frame.setAttribute('src', './3D World.html');
        overlay.classList.remove('hidden');
        overlay.setAttribute('aria-hidden', 'false');
      });
      // Circuit Lab is a standalone HTML module. The viewer is created in the live DOM
      // because this project contains a large <template> section; elements placed inside
      // that template are inert and cannot be found with document.getElementById().
      function ensureCircuitLabViewer() {
        let overlay = byId('openxCircuitLabOverlay');
        let frame = byId('openxCircuitLabFrame');

        // If the static viewer happens to be inside an inert template, create a real
        // viewer directly under <body>. This keeps Circuit Lab completely standalone.
        if (!overlay || !frame || !document.body.contains(overlay)) {
          overlay = document.createElement('div');
          overlay.id = 'openxCircuitLabOverlay';
          overlay.className = 'openx-circuit-lab-overlay hidden';
          overlay.setAttribute('aria-hidden', 'true');
          overlay.innerHTML = `
            <div class="openx-circuit-lab-frame">
              <button id="closeCircuitLab" class="openx-circuit-lab-close" type="button" aria-label="Close Circuit Lab">×</button>
              <iframe id="openxCircuitLabFrame" title="OpenX Circuit Lab" allow="fullscreen" allowfullscreen></iframe>
            </div>`;
          document.body.appendChild(overlay);
          frame = overlay.querySelector('#openxCircuitLabFrame');

          overlay.addEventListener('click', e => {
            if (e.target === overlay) closeCircuitLab();
          });
          overlay.querySelector('#closeCircuitLab')?.addEventListener('click', closeCircuitLab);
        }
        return { overlay, frame };
      }

      function closeCircuitLab() {
        const overlay = byId('openxCircuitLabOverlay');
        const frame = byId('openxCircuitLabFrame');
        if (!overlay) return;
        overlay.classList.add('hidden');
        overlay.setAttribute('aria-hidden', 'true');
        if (frame) frame.src = 'about:blank';
      }


      // OpenX Coding Compiler — standalone HTML module.
      // No compiler code is embedded here; this only opens the supplied module in an iframe.
      function closeCodingCompiler() {
        const overlay = byId('openxCodingCompilerOverlay');
        const frame = byId('openxCodingCompilerFrame');
        if (!overlay) return;
        overlay.classList.add('hidden');
        overlay.setAttribute('aria-hidden', 'true');
        if (frame) frame.src = 'about:blank';
      }

      byId('moreCodingCompiler')?.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        hideMore();

        const overlay = byId('openxCodingCompilerOverlay');
        const frame = byId('openxCodingCompilerFrame');
        if (!overlay || !frame) return;

        // The uploaded compiler file is kept as a separate module.
        const compilerUrl = new URL('./OpenX_Compiler.html', document.baseURI).href;
        if (frame.src !== compilerUrl) frame.src = compilerUrl;

        overlay.classList.remove('hidden');
        overlay.setAttribute('aria-hidden', 'false');
      });

      byId('closeCodingCompiler')?.addEventListener('click', closeCodingCompiler);
      byId('openxCodingCompilerOverlay')?.addEventListener('click', e => {
        if (e.target?.id === 'openxCodingCompilerOverlay') closeCodingCompiler();
      });

      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && byId('openxCodingCompilerOverlay') &&
            !byId('openxCodingCompilerOverlay').classList.contains('hidden')) {
          closeCodingCompiler();
        }
      });

      byId('moreCircuitLab')?.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        hideMore();

        const { overlay, frame } = ensureCircuitLabViewer();
        // Resolve relative to the current OpenX page so this also works on Firebase Hosting.
        const circuitLabUrl = new URL('./circuit-lab.html', document.baseURI).href;
        if (frame.src !== circuitLabUrl) frame.src = circuitLabUrl;
        overlay.classList.remove('hidden');
        overlay.setAttribute('aria-hidden', 'false');
      });

      // Close an already-existing static viewer too, if one is ever moved outside the template.
      byId('closeCircuitLab')?.addEventListener('click', closeCircuitLab);
      byId('openxCircuitLabOverlay')?.addEventListener('click', e => {
        if (e.target?.id === 'openxCircuitLabOverlay') closeCircuitLab();
      });

      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && byId('openxCircuitLabOverlay') && !byId('openxCircuitLabOverlay').classList.contains('hidden')) {
          closeCircuitLab();
        }
      });
      document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        ['attendance','esp32','dailyAffairs','mollab'].forEach(key => {
          const overlay = byId(`openxModuleOverlay_${key}`);
          if (overlay && !overlay.classList.contains('hidden')) {
            overlay.__openxClose?.();
          }
        });
      });

      byId('close3DWorld')?.addEventListener('click', () => {
        const overlay = byId('openx3DWorldOverlay');
        const frame = byId('openx3DWorldFrame');
        overlay?.classList.add('hidden');
        overlay?.setAttribute('aria-hidden', 'true');
        if (frame) frame.setAttribute('src', 'about:blank');
      });

      document.querySelectorAll('.openx-submenu-btn').forEach(btn => btn.addEventListener('click', e => {
        e.stopPropagation();
        const target = byId(btn.dataset.target); if (!target) return;
        document.querySelectorAll('.openx-more-subpanel').forEach(x => { if (x !== target) x.classList.add('hidden'); });
        target.classList.toggle('hidden');
      }));

      document.querySelectorAll('[data-layout]').forEach(btn => btn.addEventListener('click', e => {
        e.stopPropagation();
        currentBgPattern = btn.dataset.layout;
        localStorage.setItem('smartboard_bgPattern', currentBgPattern);
        redrawBoard(); hideMore();
        byId('themeLayoutSub')?.classList.add('hidden');
      }));
      document.querySelectorAll('[data-bg]').forEach(btn => btn.addEventListener('click', e => {
        e.stopPropagation();
        currentBgColor = btn.dataset.bg; localStorage.setItem('smartboard_bgColor', currentBgColor);
        updateTheme(currentBgColor); redrawBoard(); hideMore(); byId('themeColorSub')?.classList.add('hidden');
      }));
      byId('moreCustomBg')?.addEventListener('input', e => {
        currentBgColor = e.target.value; localStorage.setItem('smartboard_bgColor', currentBgColor); updateTheme(currentBgColor); redrawBoard();
      });
      const roughToggle = byId('roughBoardToggle');
      const roughPositionOptions = byId('roughBoardPositionOptions');
      const savedRoughPosition = localStorage.getItem('openx_roughBoardPosition') || 'top';
      document.body.dataset.roughBoardPosition = savedRoughPosition;
      if (roughToggle) {
        const initiallyEnabled = localStorage.getItem('openx_roughBoardEnabled') === 'true';
        roughToggle.dataset.enabled = String(initiallyEnabled);
        roughToggle.classList.toggle('active', initiallyEnabled);
        if (roughPositionOptions) roughPositionOptions.hidden = !initiallyEnabled;
        ['roughPageStrip','roughPageRing','roughPagePanel'].forEach(id => { const el=byId(id); if(el) el.style.display = initiallyEnabled ? '' : 'none'; });
      }
      roughToggle?.addEventListener('click', e => {
        e.stopPropagation();
        const next = roughToggle.dataset.enabled !== 'true';
        roughToggle.dataset.enabled = String(next);
        roughToggle.classList.toggle('active', next);
        localStorage.setItem('openx_roughBoardEnabled', String(next));
        if (roughPositionOptions) roughPositionOptions.hidden = !next;
        ['roughPageStrip','roughPageRing','roughPagePanel'].forEach(id => { const el=byId(id); if(el) el.style.display = next ? '' : 'none'; });
        if (!next && typeof setRoughPanelHeight === 'function') setRoughPanelHeight(28, true);
        hideMore();
      });
      roughPositionOptions?.querySelectorAll('[data-rough-position]').forEach(btn => btn.addEventListener('click', e => {
        e.stopPropagation();
        const position = btn.dataset.roughPosition;
        if (!position) return;
        document.body.dataset.roughBoardPosition = position;
        localStorage.setItem('openx_roughBoardPosition', position);
        hideMore();
      }));
      const utilityMap = {
        planets: ['Planets', '<p>Explore the Solar System.</p><div style="font-size:42px;letter-spacing:10px">☿ ♀ 🌍 ♂ ♃ ♄ ♅ ♆</div>'],
        calculator: ['Calculator', '<div class="openx-calc"><input id="openxCalcDisplay" readonly value="0"><div class="openx-calc-grid">' + ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+'].map(x => '<button data-calc="' + x + '">' + x + '</button>').join('') + '</div></div>'],
        mindmap: ['Mind Map Generator', '<div contenteditable="true" style="min-height:400px; width:100%; border:2px dashed #5d35ff; border-radius:14px; padding:20px; outline:none; font-family:sans-serif; font-size:16px; background:rgba(255,255,255,0.05); color:var(--tb-text);"><h3>Main Topic</h3><ul><li>Subtopic 1</li><li>Subtopic 2</li></ul><br><i>(Type here to map out your ideas...)</i></div>'],
        timer: ['Timer', '<div style="text-align:center"><div id="openxTimerDisplay" style="font-size:64px;font-weight:700">05:00</div><button id="openxTimerStart">Start</button> <button id="openxTimerReset">Reset</button></div>']
      };
      document.querySelectorAll('[data-openx-modal]').forEach(btn => btn.addEventListener('click', e => {
        e.stopPropagation(); const key=btn.dataset.openxModal;
        if (key === 'periodic') { hideMore(); return; } // periodic listener in index.html opens its own modal
        if (key === 'scientific') { hideMore(); return; }
        const item=utilityMap[key]; if(item){ showUtility(item[0], item[1]); hideMore(); }
      }));
      byId('openxUtilityModal')?.addEventListener('click', e => {
        if (e.target.classList.contains('openx-utility-close') || e.target === e.currentTarget) e.currentTarget.classList.add('hidden');
        const b=e.target.closest('[data-calc]'); if(b){ const d=byId('openxCalcDisplay'); if(!d)return; const v=b.dataset.calc; if(v==='='){try{d.value=Function('return ('+d.value+')')()}catch(_){d.value='Error'}}else d.value=d.value==='0'?v:d.value+v; }
        if(e.target.id==='openxTimerStart'){ let sec=300, running=true; const d=byId('openxTimerDisplay'); const id=setInterval(()=>{if(!running){clearInterval(id);return} sec--; d.textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`; if(sec<=0){running=false;clearInterval(id)}},1000); }
        if(e.target.id==='openxTimerReset'){ const d=byId('openxTimerDisplay'); if(d)d.textContent='05:00'; }
      });
    })();

    // ===== OPENX FINAL MORE UTILITIES: SPORTS + WORKING CALCULATORS + TIMER =====
    (() => {
      const byId=id=>document.getElementById(id);
      const hideMore=()=>byId('moreDropdownMenu')?.classList.add('hidden');
      // Rename supplied sports options
      const labels={football:'Football Ground',cricket:'Badminton Court',kabaddi:'Kabaddi Ground',basketball:'Volleyball Court'};
      document.querySelectorAll('[data-layout]').forEach(b=>{if(labels[b.dataset.layout]) b.textContent=labels[b.dataset.layout];});

      function openUtility(title, body){
        const modal=byId('openxUtilityModal'), content=byId('openxUtilityContent');
        if(!modal||!content)return; content.innerHTML=`<div class="openx-final-head"><h2>${title}</h2><button class="openx-utility-close">×</button></div>${body}`; modal.classList.remove('hidden'); hideMore();
      }
      function sportSvg(kind){
        const common='stroke="white" stroke-width="3" fill="none"';
        let marks='';
        if(kind==='football') marks=`<rect x="8%" y="8%" width="84%" height="84%" rx="2" ${common}/><line x1="50%" y1="8%" x2="50%" y2="92%" ${common}/><circle cx="50%" cy="50%" r="12%" ${common}/><circle cx="50%" cy="50%" r="1%" fill="white"/><rect x="8%" y="28%" width="14%" height="44%" ${common}/><rect x="78%" y="28%" width="14%" height="44%" ${common}/>`;
        if(kind==='cricket') marks=`<circle cx="50%" cy="50%" r="38%" ${common}/><rect x="42%" y="28%" width="16%" height="44%" ${common}/><line x1="42%" y1="50%" x2="58%" y2="50%" ${common}/>`;
        if(kind==='kabaddi') marks=`<rect x="8%" y="10%" width="84%" height="80%" ${common}/><line x1="50%" y1="10%" x2="50%" y2="90%" ${common}/><line x1="28%" y1="10%" x2="28%" y2="90%" ${common}/><line x1="72%" y1="10%" x2="72%" y2="90%" ${common}/><line x1="8%" y1="28%" x2="92%" y2="28%" ${common}/><line x1="8%" y1="72%" x2="92%" y2="72%" ${common}/>`;
        if(kind==='basketball') marks=`<rect x="8%" y="10%" width="84%" height="80%" ${common}/><line x1="50%" y1="10%" x2="50%" y2="90%" ${common}/><circle cx="50%" cy="50%" r="12%" ${common}/><line x1="12%" y1="10%" x2="12%" y2="90%" ${common}/><line x1="88%" y1="10%" x2="88%" y2="90%" ${common}/>`;
        return `<div class="openx-sport"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${marks}</svg><div class="openx-sport-label">${labels[kind]}</div></div>`;
      }
      function calcMarkup(){
        const keys=['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
        return `<div class="openx-calc-final"><input class="openx-final-display" readonly value="0"><div class="openx-final-keypad">${keys.map(k=>`<button data-final-calc="${k}" class="${['+','−','×','÷','^','√','='].includes(k)?'op':''}">${k}</button>`).join('')}</div></div>`;
      }
      function timerMarkup(){return `<div class="openx-timer-final"><label>Minutes <input id="finalTimerInput" type="number" min="1" max="999" value="5"></label><div id="finalTimerDisplay">05:00</div><div><button id="finalTimerStart">Start</button><button id="finalTimerReset">Reset</button></div></div>`;}

      document.querySelectorAll('[data-openx-modal="calculator"]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();openUtility('Calculator',calcMarkup());},true));
      document.querySelectorAll('[data-openx-modal="timer"]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();openUtility('Timer',timerMarkup());},true));

      let timerId=null, timerSeconds=300;
      function updateTimer(){const d=byId('finalTimerDisplay');if(d)d.textContent=`${String(Math.floor(timerSeconds/60)).padStart(2,'0')}:${String(timerSeconds%60).padStart(2,'0')}`;}
      document.addEventListener('click',e=>{
        const sport=e.target.closest('[data-layout]'); if(sport && ['football','cricket','kabaddi','basketball'].includes(sport.dataset.layout)){e.stopImmediatePropagation();openUtility(labels[sport.dataset.layout],sportSvg(sport.dataset.layout)); return;}
        const k=e.target.closest('[data-final-calc]'); if(k){const d=document.querySelector('.openx-final-display'); if(!d)return; let v=k.dataset.finalCalc, cur=d.value;
          if(v==='C'){d.value='0';return;} if(v==='±'){if(cur!=='0')d.value=String(-Number(cur));return;} if(v==='='){try{let ex=cur.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/√/g,'Math.sqrt').replace(/sin\(/g,'Math.sin(').replace(/cos\(/g,'Math.cos(').replace(/tan\(/g,'Math.tan(').replace(/log\(/g,'Math.log10(').replace(/\^/g,'**'); let r=Function('"use strict";return ('+ex+')')(); d.value=Number.isFinite(r)?String(r):'Error';}catch(_){d.value='Error';}return;}
          if(v==='%'){d.value=String(Number(cur)/100);return;} if(['sin','cos','tan','log'].includes(v)){d.value=cur==='0'?v+'(':cur+v+'(';return;} if(v==='√'){d.value=cur==='0'?'√(':cur+'√(';return;} d.value=(cur==='0'||cur==='Error')?(v==='.'?'0.':v):cur+v; return;
        }
        if(e.target.id==='finalTimerStart'){const inp=byId('finalTimerInput'); const btn=e.target; if(!timerId && timerSeconds===300 && inp) timerSeconds=Math.max(1,Number(inp.value)||5)*60; if(timerId){clearInterval(timerId);timerId=null;btn.textContent='Resume';return; } btn.textContent='Pause';timerId=setInterval(()=>{timerSeconds--;updateTimer();if(timerSeconds<=0){clearInterval(timerId);timerId=null;timerSeconds=0;btn.textContent='Start';}},1000);return;}
        if(e.target.id==='finalTimerReset'){if(timerId){clearInterval(timerId);timerId=null;} const inp=byId('finalTimerInput');timerSeconds=Math.max(1,Number(inp?.value)||5)*60;updateTimer();const b=byId('finalTimerStart');if(b)b.textContent='Start';return;}
        if(e.target.closest('.openx-utility-close')){if(timerId){clearInterval(timerId);timerId=null;}byId('openxUtilityModal')?.classList.add('hidden');}
      },true);
    })();


    // ===== 3-LINE MAIN MENU CLICK FIX =====
    const mainMenuBtn = document.getElementById('btnMainMenu');
    const mainMenuDropdown = document.getElementById('mainMenuDropdown');

    if (mainMenuBtn && mainMenuDropdown) {
      mainMenuBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        mainMenuDropdown.classList.toggle('hidden');
      });
    }

    document.addEventListener('click', (e) => {
      if (mainMenuDropdown && !mainMenuDropdown.contains(e.target) && mainMenuBtn && !mainMenuBtn.contains(e.target)) {
        mainMenuDropdown.classList.add('hidden');
      }
    });

    const directExitBtn = document.getElementById('btnDirectExit');
    if (directExitBtn) {
      directExitBtn.onclick = () => {
        if (confirm("Are you sure you want to exit the Smartboard?")) {
          window.close();
          if (navigator.app && navigator.app.exitApp) {
            navigator.app.exitApp();
          } else {
            alert("Please close this tab or window to exit.");
          }
        }
      };
    }
    // =========================================================
    // OPENX FLOATING UTILITIES — FINAL OVERRIDE
    // Independent, draggable, resizable windows with minimize/close
    // =========================================================
    (() => {
      let zIndex = 10000030;
      let cascade = 0;

      const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
      const bringToFront = el => { el.style.zIndex = ++zIndex; };

      function evaluate(expr) {
        let ex = String(expr || '0')
          .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
          .replace(/π/g, 'Math.PI').replace(/\^/g, '**')
          .replace(/√\(/g, 'Math.sqrt(')
          .replace(/sin\(/g, 'Math.sin(').replace(/cos\(/g, 'Math.cos(')
          .replace(/tan\(/g, 'Math.tan(').replace(/log\(/g, 'Math.log10(');
        return Function('"use strict"; return (' + ex + ')')();
      }

      function calculatorBody() {
        const keys = ['C','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
        return `<input class="openx-float-display" readonly value="0"><div class="openx-float-keypad">${keys.map(k => `<button type="button" data-key="${esc(k)}" class="${['÷','×','−','+','^','√'].includes(k)?'op':''} ${k==='='?'eq':''} ${k==='C'?'danger':''} ${k==='⌫'?'backspace':''}">${k}</button>`).join('')}</div>`;
      }

      function timerBody() {
        return `<div class="openx-timer-body"><label>Minutes<br><input class="openx-timer-input" type="number" min="1" max="999" value="5"></label><div class="openx-timer-display">05:00</div><div class="openx-timer-controls"><button type="button" data-timer="start">Start</button><button type="button" data-timer="reset">Reset</button></div></div>`;
      }

      function createWindow(type) {
        const isScientific = type === 'scientific';
        if (isScientific) {
          const existing = document.getElementById('openxScientificCalculatorWindow');
          if (existing) { existing.remove(); return null; }
      const host = document.createElement('div');
      host.id = 'openxScientificCalculatorHost';
      Object.assign(host.style, {
        position:'fixed', left:'24px', top:'24px', width:'360px', height:'620px',
        margin:'0', padding:'0', border:'0', borderRadius:'20px',
        background:'transparent', overflow:'hidden', zIndex:String(++zIndex),
        boxShadow:'none', contain:'layout paint size'
      });
      const frame = document.createElement('iframe');
      frame.id = 'openxScientificCalculatorWindow';
      frame.title = 'Scientific Calculator';
      frame.setAttribute('allowtransparency', 'true');
      Object.assign(frame.style, {
        display:'block', position:'absolute', left:'0', top:'0',
        width:'360px', height:'620px', maxWidth:'360px',
        margin:'0', padding:'0', border:'0', borderRadius:'0',
        background:'transparent', overflow:'hidden'
      });
      host.appendChild(frame);
      let drag=null;
      const onMessage=e=>{
        if(e.source!==frame.contentWindow)return;
        const d=e.data||{};
        if(d.type==='OPENX_CALC_SIZE'){
          const h=Math.max(420,Math.min(900,Math.ceil(Number(d.height)||620)));
          host.style.width='360px'; host.style.height=`${h}px`;
          frame.style.width='360px'; frame.style.height=`${h}px`;
          return;
        }
        if(d.type==='OPENX_CALC_CLOSE'){
          window.removeEventListener('message',onMessage);
          host.remove();
          return;
        }
        if(d.type==='OPENX_CALC_DRAG_START'){
          const r=host.getBoundingClientRect();
          drag={x:Number(d.x)||0,y:Number(d.y)||0,left:r.left,top:r.top};
          host.style.zIndex=String(++zIndex);
        }else if(d.type==='OPENX_CALC_DRAG_MOVE'&&drag){
          host.style.left=`${Math.max(0,Math.min(innerWidth-host.offsetWidth,drag.left+(Number(d.x)||0)-drag.x))}px`;
          host.style.top=`${Math.max(0,Math.min(innerHeight-host.offsetHeight,drag.top+(Number(d.y)||0)-drag.y))}px`;
        }else if(d.type==='OPENX_CALC_DRAG_STOP'){
          drag=null;
        }
      };
      window.addEventListener('message',onMessage);
      frame.src = new URL('./scientific_calculator_compact_ui.html', document.baseURI).href;
      document.body.appendChild(host);
      return frame;
        }
        const title = type === 'calculator' ? 'Calculator' : 'Timer';
        const win = document.createElement('section');
        win.className = `openx-floating-utility ${isScientific ? 'scientific' : ''} ${type === 'timer' ? 'timer' : ''}`;
        const offset = (cascade++ % 7) * 28;
        win.style.left = `${Math.max(16, 90 + offset)}px`;
        win.style.top = `${Math.max(16, 90 + offset)}px`;
        
        if (type === 'timer') { win.style.width = '360px'; win.style.height = '330px'; }
        win.innerHTML = `<div class="openx-floating-header"><span class="openx-floating-title">${title}</span><div class="openx-floating-controls"><button type="button" class="openx-float-min" title="Minimize">−</button><button type="button" class="openx-float-close" title="Close">×</button></div></div><div class="openx-floating-body">${type === 'timer' ? timerBody() : calculatorBody()}</div>`;
        document.body.appendChild(win);
        bringToFront(win);

        win.addEventListener('pointerdown', () => bringToFront(win), true);
        installDrag(win);
        win.querySelector('.openx-float-close').addEventListener('click', () => win.remove());
        win.querySelector('.openx-float-min').addEventListener('click', e => {
          e.stopPropagation();
          const minimized = win.classList.toggle('is-minimized');
          e.currentTarget.textContent = minimized ? '+' : '−';
          e.currentTarget.title = minimized ? 'Restore' : 'Minimize';
        });

        if (type === 'timer') installTimer(win); else installCalculator(win);
        return win;
      }

      function installDrag(win) {
        const header = win.querySelector('.openx-floating-header');
        let startX, startY, baseX, baseY, dragging = false;
        header.addEventListener('pointerdown', e => {
          if (e.target.closest('button')) return;
          dragging = true; bringToFront(win);
          const r = win.getBoundingClientRect(); startX = e.clientX; startY = e.clientY; baseX = r.left; baseY = r.top;
          header.setPointerCapture?.(e.pointerId); e.preventDefault();
        });
        header.addEventListener('pointermove', e => {
          if (!dragging) return;
          const maxX = Math.max(0, window.innerWidth - Math.min(win.offsetWidth, 80));
          const maxY = Math.max(0, window.innerHeight - 46);
          win.style.left = `${Math.min(maxX, Math.max(0, baseX + e.clientX - startX))}px`;
          win.style.top = `${Math.min(maxY, Math.max(0, baseY + e.clientY - startY))}px`;
        });
        const stop = e => { dragging = false; try { header.releasePointerCapture?.(e.pointerId); } catch(_) {} };
        header.addEventListener('pointerup', stop); header.addEventListener('pointercancel', stop);
      }

      function installCalculator(win) {
        const display = win.querySelector('.openx-float-display');
        win.querySelector('.openx-float-keypad').addEventListener('click', e => {
          const btn = e.target.closest('[data-key]'); if (!btn) return;
          const k = btn.dataset.key; let cur = display.value;
          if (k === 'C') { display.value = '0'; return; }
          if (k === '⌫') { display.value = (cur === 'Error' ? '' : cur).slice(0, -1) || '0'; return; }
          if (k === '=') { try { const result = evaluate(cur); display.value = Number.isFinite(result) ? String(result) : 'Error'; } catch (_) { display.value = 'Error'; } return; }
          if (k === '±') { display.value = cur !== '0' ? String(-Number(cur)) : cur; return; }
          if (k === '%') { display.value = cur === 'Error' ? '0' : String(Number(cur) / 100); return; }
          if (['sin','cos','tan','log'].includes(k)) { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + k + '('; return; }
          if (k === '√') { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + '√('; return; }
          if (k === 'e') { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + 'Math.E'; return; }
          display.value = (cur === '0' || cur === 'Error') ? (k === '.' ? '0.' : k) : cur + k;
        });
      }

      function installTimer(win) {
        const input = win.querySelector('.openx-timer-input');
        const display = win.querySelector('.openx-timer-display');
        const start = win.querySelector('[data-timer="start"]');
        let seconds = 300, interval = null;
        const update = () => display.textContent = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
        const reset = () => { if (interval) clearInterval(interval); interval = null; seconds = Math.max(1, Number(input.value) || 5) * 60; update(); start.textContent = 'Start'; };
        win.querySelector('[data-timer="reset"]').addEventListener('click', reset);
        input.addEventListener('change', () => { if (!interval) reset(); });
        start.addEventListener('click', () => {
          if (interval) { clearInterval(interval); interval = null; start.textContent = 'Resume'; return; }
          if (seconds <= 0) reset();
          start.textContent = 'Pause';
          interval = setInterval(() => { seconds--; update(); if (seconds <= 0) { clearInterval(interval); interval = null; seconds = 0; start.textContent = 'Start'; } }, 1000);
        });
        win.querySelector('.openx-float-close').addEventListener('click', () => { if (interval) clearInterval(interval); });
      }

      function activateButtons() {
        const mapping = { calculator: 'calculator', scientific: 'scientific', timer: 'timer' };

        // Clone the three menu buttons to remove every old click handler that was
        // attached by the previous modal/iframe implementations.
        document.querySelectorAll('[data-openx-modal]').forEach(btn => {
          const type = mapping[btn.dataset.openxModal];
          if (!type) return;

          const clean = btn.cloneNode(true);
          clean.removeAttribute('data-openx-modal');
          clean.dataset.openxUtility = type;
          clean.dataset.openxFloatingBound = '1';
          btn.replaceWith(clean);
        });

        // One delegated handler guarantees Calculator, Scientific Calculator and
        // Timer all use the same floating-window system.
        if (!document.documentElement.dataset.openxFloatingDelegated) {
          document.documentElement.dataset.openxFloatingDelegated = '1';
          document.addEventListener('click', e => {
            const btn = e.target.closest('[data-openx-utility]');
            if (!btn) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            document.getElementById('moreDropdownMenu')?.classList.add('hidden');
            createWindow(btn.dataset.openxUtility);
          }, true);
        }
      }

      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', activateButtons, { once:true });
      else activateButtons();
    })();


    // =========================================================
    // OPENX MIND MAP — CANVAS NODES WITH PER-NODE CONTROLS
    (() => {
      let active=false,idCounter=0,selected='root';
      const nodes=new Map(),parents=new Map(),sides=new Map();
      let overlay,svg;
      const ensureOverlay=()=>{
        if(overlay)return;
        overlay=document.createElement('div');overlay.id='openxMindMapCanvasLayer';overlay.className='openx-mindmap-canvas-layer';
        svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('openx-mindmap-canvas-lines');overlay.appendChild(svg);document.body.appendChild(overlay);
        createNode('root','Main Topic',innerWidth/2-110,innerHeight/2-45,null,'right');syncSize();addEventListener('resize',syncSize);
      };
      function syncSize(){if(!overlay)return;overlay.style.width=innerWidth+'px';overlay.style.height=innerHeight+'px';svg.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);drawLinks();}
      function startEdit(text){if(text.isContentEditable)return;text.contentEditable='true';text.classList.add('is-editing');text.focus();try{const r=document.createRange();r.selectNodeContents(text);r.collapse(false);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);}catch(_){} }
      function finishEdit(text){if(!text.isContentEditable)return;text.contentEditable='false';text.classList.remove('is-editing');if(!text.textContent.trim())text.textContent='New Idea';drawLinks();}
      function createNode(id,label,x,y,parent,side='right'){
        const el=document.createElement('div');el.className='openx-mindmap-node';el.dataset.node=id;
        const text=document.createElement('div');text.className='openx-mindmap-node-text';text.textContent=label;el.appendChild(text);
        const left=document.createElement('button');left.type='button';left.className='openx-mindmap-control openx-mindmap-plus left';left.textContent='+';left.title='Add left branch';left.setAttribute('aria-label','Add left branch');
        const right=document.createElement('button');right.type='button';right.className='openx-mindmap-control openx-mindmap-plus right';right.textContent='+';right.title='Add right branch';right.setAttribute('aria-label','Add right branch');
        const bottom=document.createElement('button');bottom.type='button';bottom.className='openx-mindmap-control openx-mindmap-plus bottom';bottom.textContent='+';bottom.title='Add branch below';bottom.setAttribute('aria-label','Add branch below');
        const menuBtn=document.createElement('button');menuBtn.type='button';menuBtn.className='openx-mindmap-control openx-mindmap-menu-trigger';menuBtn.textContent='⋯';menuBtn.title='Node options';menuBtn.setAttribute('aria-label','Node options');
        const menu=document.createElement('div');menu.className='openx-mindmap-node-menu';menu.hidden=true;
        const del=document.createElement('button');del.type='button';del.textContent='Delete box';del.className='openx-mindmap-delete';menu.appendChild(del);
        el.append(left,right,bottom,menuBtn,menu);el.style.left=x+'px';el.style.top=y+'px';overlay.appendChild(el);nodes.set(id,el);parents.set(id,parent);sides.set(id,side);
        left.addEventListener('click',e=>{e.stopPropagation();addBranch(id,'left');});
        right.addEventListener('click',e=>{e.stopPropagation();addBranch(id,'right');});
        // Bottom control creates a right-connected child branch, placed below the parent.
        bottom.addEventListener('click',e=>{e.stopPropagation();addBranch(id,'right','bottom');});
        menuBtn.addEventListener('click',e=>{e.stopPropagation();document.querySelectorAll('.openx-mindmap-node-menu').forEach(m=>{if(m!==menu)m.hidden=true;});menu.hidden=!menu.hidden;});
        del.addEventListener('click',e=>{e.stopPropagation();menu.hidden=true;removeBranch(id);});
        text.addEventListener('click',e=>{e.stopPropagation();selectNode(id);startEdit(text);});
        el.addEventListener('pointerdown',e=>{
          if(e.target.closest('button')||text.isContentEditable)return;
          e.preventDefault();e.stopPropagation();selectNode(id);
          const sx=e.clientX,sy=e.clientY,ox=parseFloat(el.style.left),oy=parseFloat(el.style.top);el.setPointerCapture?.(e.pointerId);
          const move=ev=>{el.style.left=(ox+ev.clientX-sx)+'px';el.style.top=(oy+ev.clientY-sy)+'px';drawLinks();};
          const stop=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',stop);el.removeEventListener('pointercancel',stop);};
          el.addEventListener('pointermove',move);el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);
        });
        text.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();finishEdit(text);text.blur();}if(e.key==='Escape'){finishEdit(text);text.blur();}});
        text.addEventListener('blur',()=>finishEdit(text));
        selectNode(id);drawLinks();return el;
      }
      function selectNode(id){selected=id;nodes.forEach((el,k)=>el.classList.toggle('is-selected',k===id));}
      function addBranch(parentId,side,placement='side'){
        const p=nodes.get(parentId);if(!p)return;const id='mind-'+(++idCounter),w=p.offsetWidth,h=p.offsetHeight;
        let x=parseFloat(p.style.left),y=parseFloat(p.style.top);
        if(placement==='bottom'){x+=w+75;y+=h+55;}
        else{x+=(side==='right'?w+75:-w-75);y+=(nodes.size%2?24:-24);}
        createNode(id,'New Idea',x,y,parentId,side);selectNode(id);
      }
      function drawLinks(){if(!svg||!overlay)return;svg.innerHTML='';nodes.forEach((el,id)=>{const parentId=parents.get(id);if(!parentId)return;const p=nodes.get(parentId);if(!p)return;
        const side=sides.get(id)||'right';const x1=parseFloat(p.style.left)+(side==='right'?p.offsetWidth:0),y1=parseFloat(p.style.top)+p.offsetHeight/2;
        const x2=parseFloat(el.style.left)+(side==='left'?el.offsetWidth:0),y2=parseFloat(el.style.top)+el.offsetHeight/2;
        const bend=Math.max(40,Math.abs(x2-x1)*.45),c1=x1+(side==='right'?bend:-bend),c2=x2+(side==='right'?-bend:bend);
        const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',`M${x1},${y1} C${c1},${y1} ${c2},${y2} ${x2},${y2}`);path.setAttribute('class','openx-mindmap-link');svg.appendChild(path);
      });}
      function removeBranch(id=selected){if(id==='root')return;const remove=id=>{[...parents.entries()].filter(([k,p])=>p===id).forEach(([k])=>remove(k));nodes.get(id)?.remove();nodes.delete(id);parents.delete(id);sides.delete(id);};const parent=parents.get(id)||'root';remove(id);selectNode(parent);drawLinks();}
      function deactivate(){active=false;overlay?.classList.remove('is-active');document.body.classList.remove('openx-mindmap-active');}
      function toggle(){ensureOverlay();active=!active;overlay.classList.toggle('is-active',active);document.body.classList.toggle('openx-mindmap-active',active);if(active)selectNode(selected);}
      document.addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'&&!e.target.isContentEditable)deactivate();if((e.key==='Delete'||e.key==='Backspace')&&!e.target.isContentEditable)removeBranch();});
      function activateMindMap(){document.querySelectorAll('[data-openx-modal="mindmap"]').forEach(btn=>{const clean=btn.cloneNode(true);clean.removeAttribute('data-openx-modal');clean.dataset.openxMindmap='1';btn.replaceWith(clean);});
        if(!document.documentElement.dataset.openxMindmapDelegated){document.documentElement.dataset.openxMindmapDelegated='1';document.addEventListener('click',e=>{const btn=e.target.closest('[data-openx-mindmap]');if(!btn)return;e.preventDefault();e.stopImmediatePropagation();document.getElementById('moreDropdownMenu')?.classList.add('hidden');toggle();},true);}}
      if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',activateMindMap,{once:true});else activateMindMap();
    })();


    // OPENX AI CHATBOT - GROQ INTEGRATION
    // ==========================================
    async function askOpenXAI(message) {
      // Pointing to your local Groq Express server
     const endpoint = 'https://openx-ai-backend.onrender.com/api/chat';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      // ...

      let data = {};
      try { data = await response.json(); } catch (_) {}
      if (!response.ok) {
        throw new Error(data.error || `AI request failed (${response.status})`);
      }
      if (!data.reply) throw new Error('Invalid AI response');
      return data.reply;
    }

    // =========================================================
    // OPENX AI FLOATING CHAT — FINAL
    // =========================================================
    (() => {
     const POS='openx-ai-launcher-pos'; let launcher=null, chat=null, z=10000160;
     const front=e=>e&&(e.style.zIndex=++z);
     function style(){
      if(document.getElementById('openx-ai-style'))return;
      const s=document.createElement('style');s.id='openx-ai-style';s.textContent=`
    .openx-ai-launcher{position:fixed;right:28px;bottom:95px;width:58px;height:58px;padding:0;border:0;border-radius:50%;overflow:hidden;background:#070b18;cursor:pointer;box-shadow:0 10px 28px rgba(77,66,255,.42);z-index:10000160;touch-action:none;transition:transform .18s ease,box-shadow .18s ease}.openx-ai-launcher:hover{transform:scale(1.06);box-shadow:0 14px 34px rgba(77,66,255,.58)}.openx-ai-launcher img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%;pointer-events:none}
    .openx-ai-window{position:fixed;right:32px;bottom:80px;width:380px;height:520px;min-width:300px;min-height:330px;resize:both;overflow:hidden;display:flex;flex-direction:column;background:var(--panel-bg,#10131d);color:var(--text,#fff);border:1px solid rgba(148,163,184,.28);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.35);z-index:10000170}
    .openx-ai-header{height:54px;flex:0 0 54px;padding:0 10px 0 16px;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#5d35ff,#7c3aed);color:#fff;cursor:move;touch-action:none;user-select:none}.openx-ai-title{font-weight:800;display:flex;gap:9px}.openx-ai-controls{display:flex;gap:6px}.openx-ai-controls button{width:30px;height:30px;border:0;border-radius:8px;background:rgba(255,255,255,.16);color:#fff;font-size:17px;cursor:pointer}
    .openx-ai-body{flex:1;min-height:0;display:flex;flex-direction:column}.openx-ai-messages{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}.openx-ai-msg{max-width:84%;padding:10px 13px;border-radius:14px;line-height:1.42;font-size:14px;white-space:pre-wrap;word-break:break-word}.openx-ai-msg.bot{align-self:flex-start;background:rgba(148,163,184,.14)}.openx-ai-msg.user{align-self:flex-end;background:#5d35ff;color:#fff}
    .openx-ai-inputrow{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(148,163,184,.18)}.openx-ai-input{flex:1;min-width:0;padding:11px 12px;border:1px solid rgba(148,163,184,.28);border-radius:11px;background:rgba(148,163,184,.08);color:inherit;outline:none}.openx-ai-send{border:0;border-radius:11px;padding:0 16px;background:#5d35ff;color:#fff;font-weight:800;cursor:pointer}.openx-ai-window.minimized{height:54px!important;min-height:54px;resize:none} .openx-ai-window.minimized .openx-ai-body{display:none}
    /* AI Junta palette: high-contrast dark navy surface */
    #openx-ai-junta-palette.openx-ai-junta-palette{position:fixed;z-index:10000180;display:block;width:322px;max-width:calc(100vw - 20px);max-height:calc(100vh - 20px);overflow:auto;box-sizing:border-box;padding:10px;background:#0b1220!important;background-image:none!important;color:#f8fafc!important;border:1px solid rgba(148,163,184,.28)!important;border-radius:16px;box-shadow:0 16px 42px rgba(0,0,0,.48),0 0 0 1px rgba(255,255,255,.025) inset!important;backdrop-filter:blur(12px);opacity:1!important;filter:none!important}
    #openx-ai-junta-palette.openx-ai-junta-palette header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;padding:0;background:transparent!important;color:#f8fafc!important;border:0!important}
    #openx-ai-junta-palette.openx-ai-junta-palette header strong{color:#f8fafc!important;font-size:15px;font-weight:800;letter-spacing:.06em}
    #openx-ai-junta-palette.openx-ai-junta-palette header button{width:24px;height:24px;flex:0 0 24px;border:1px solid #334155!important;border-radius:6px;background:#111c2e!important;color:#e2e8f0!important;font-size:17px;line-height:1;cursor:pointer}
    #openx-ai-junta-palette .openx-ai-junta-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    #openx-ai-junta-palette .openx-ai-junta-options>button{min-width:0;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 3px;border:1px solid #263449!important;border-radius:10px;background:#111c2e!important;background-image:none!important;color:#eaf2ff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.035)!important;opacity:1!important;filter:none!important;cursor:pointer;transition:background .15s,border-color .15s,transform .15s}
    #openx-ai-junta-palette .openx-ai-junta-options>button:hover{background:#172840!important;border-color:#4b78ad!important;transform:translateY(-1px)}
    #openx-ai-junta-palette .openx-ai-junta-options>button span{display:block;color:#dbeafe!important;font-size:21px;line-height:1}
    #openx-ai-junta-palette .openx-ai-junta-options>button b{display:block;color:#f1f5f9!important;font-size:10px;font-weight:700;text-align:center;line-height:1.2}
    #openx-ai-junta-palette .openx-ai-junta-options>button small{display:block;color:#60a5fa!important;font-size:8px;font-weight:800;letter-spacing:.035em;text-align:center;line-height:1.1}
    #openx-ai-junta-palette .openx-ai-junta-options>button.active,#openx-ai-junta-palette .openx-ai-junta-options>button[aria-pressed="true"]{background:#172d48!important;border-color:#60a5fa!important;box-shadow:0 0 0 1px rgba(96,165,250,.14)!important}
    @media(max-width:520px){#openx-ai-junta-palette.openx-ai-junta-palette{width:min(322px,calc(100vw - 16px));padding:8px}#openx-ai-junta-palette .openx-ai-junta-options{gap:5px}#openx-ai-junta-palette .openx-ai-junta-options>button{min-height:52px}}`;
      document.head.appendChild(s);
     }
      function drag(el, handle, click){
        let active = false, moved = false;
        let startX = 0, startY = 0, baseLeft = 0, baseTop = 0;
        const threshold = 6;
        handle.style.pointerEvents = 'auto';

        handle.addEventListener('pointerdown', (e) => {
          if (el !== launcher && e.target.closest('button, input, textarea, select, a')) return;
          if (e.button !== undefined && e.button !== 0) return;
          const r = el.getBoundingClientRect();
          active = true; moved = false;
          startX = e.clientX; startY = e.clientY;
          baseLeft = r.left; baseTop = r.top;
          front(el);
          try { handle.setPointerCapture(e.pointerId); } catch (_) {}
          e.preventDefault(); e.stopPropagation();
        }, {passive:false});

        handle.addEventListener('pointermove', (e) => {
          if (!active) return;
          const dx = e.clientX - startX, dy = e.clientY - startY;
          if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) moved = true;
          if (!moved) return;
          const maxLeft = Math.max(0, window.innerWidth - el.offsetWidth);
          const maxTop = Math.max(0, window.innerHeight - el.offsetHeight);
          el.style.left = Math.min(maxLeft, Math.max(0, baseLeft + dx)) + 'px';
          el.style.top = Math.min(maxTop, Math.max(0, baseTop + dy)) + 'px';
          el.style.right = 'auto'; el.style.bottom = 'auto';
          e.preventDefault();
        }, {passive:false});

        const finish = (e) => {
          if (!active) return;
          active = false;
          try { if (e) handle.releasePointerCapture(e.pointerId); } catch (_) {}
          if (el === launcher) localStorage.setItem(POS, JSON.stringify({left:el.style.left, top:el.style.top}));
          if (!moved && click) click();
          moved = false;
        };
        handle.addEventListener('pointerup', finish);
        handle.addEventListener('pointercancel', () => { active = false; moved = false; });
      }
      function msg(box,role,text){const d=document.createElement('div');d.className='openx-ai-msg '+role;d.textContent=text;box.appendChild(d);box.scrollTop=box.scrollHeight;return d}
     function open(){
      if(chat){chat.classList.remove('minimized');chat.style.display='flex';front(chat);chat.querySelector('.openx-ai-input')?.focus();return}
      chat=document.createElement('section');chat.className='openx-ai-window';chat.innerHTML=`<div class="openx-ai-header"><div class="openx-ai-title">✦ <span>Ai Junta</span></div><div class="openx-ai-controls"><button data-a="min">−</button><button data-a="close">×</button></div></div><div class="openx-ai-body"><div class="openx-ai-messages"></div><form class="openx-ai-inputrow"><input class="openx-ai-input" autocomplete="off" placeholder="Ask Ai Junta anything..."><button class="openx-ai-send">Send</button></form></div>`;document.body.appendChild(chat);front(chat);
      const header=chat.querySelector('.openx-ai-header'),box=chat.querySelector('.openx-ai-messages'),form=chat.querySelector('form'),input=chat.querySelector('input'),send=chat.querySelector('button.openx-ai-send');drag(chat,chat);msg(box,'bot',"Hi! I'm Ai Junta. How can I help you today?");
      chat.querySelector('[data-a="min"]').onclick=()=>chat.classList.toggle('minimized');chat.querySelector('[data-a="close"]').onclick=()=>{chat.remove();chat=null};
      form.onsubmit=async e=>{e.preventDefault();const q=input.value.trim();if(!q)return;msg(box,'user',q);input.value='';input.disabled=true;send.disabled=true;const wait=msg(box,'bot','Thinking…');try{wait.textContent=await askOpenXAI(q)||'Sorry, I could not generate a response.'}catch(err){console.error(err);wait.textContent="Sorry, I couldn't connect to Ai Junta."}finally{input.disabled=false;send.disabled=false;input.focus();box.scrollTop=box.scrollHeight}};
      input.focus();
     }
     function make(){if(launcher)return;launcher=document.createElement('button');launcher.className='openx-ai-launcher';launcher.innerHTML=`<img src="data:image/png;base64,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" alt="Ai Junta">`;launcher.title='Open Ai Junta';launcher.setAttribute('aria-label','Open Ai Junta');try{const p=JSON.parse(localStorage.getItem(POS)||'null');if(p?.left){launcher.style.left=p.left;launcher.style.top=p.top;launcher.style.right='auto';launcher.style.bottom='auto'}}catch{}document.body.appendChild(launcher);drag(launcher,launcher,openPalette)}
     function openPalette(){
       let palette=document.getElementById('openx-ai-junta-palette');
       if(palette){if(palette._openxResizeHandler)window.removeEventListener('resize',palette._openxResizeHandler);palette.remove();return;}
       palette=document.createElement('section');palette.id='openx-ai-junta-palette';palette.className='openx-ai-junta-palette';
       const removePalette=()=>{if(palette._openxResizeHandler)window.removeEventListener('resize',palette._openxResizeHandler);palette.remove();};
       palette.innerHTML=`<header><strong>AI JUNTA</strong><button type="button" aria-label="Close AI Junta palette">×</button></header><div class="openx-ai-junta-options"><button type="button" data-ai-action="ask"><span>☏</span><b>Ask to AI</b></button><button type="button" data-ai-action="image"><span>▧</span><b>AI Image</b></button><button type="button" data-ai-action="circle" aria-label="Start Circle and Go"><span>◉</span><b>Circle &amp; Go</b><small>SMART CIRCLE</small></button></div>`;
       document.body.appendChild(palette);front(palette);
       const circleStateButton=palette.querySelector('[data-ai-action="circle"]');
       const circleIsActive=Boolean(window.OpenXCircleAndGo && window.OpenXCircleAndGo.active);
       circleStateButton.setAttribute('aria-pressed',String(circleIsActive));
       circleStateButton.classList.toggle('active',circleIsActive);
       circleStateButton.querySelector('small').textContent=circleIsActive?'ACTIVE · CLICK TO EXIT':'SMART CIRCLE';
       const positionPalette=()=>{
         if(!palette.isConnected)return;
         const margin=10;
         const launcherRect=launcher.getBoundingClientRect();
         const paletteRect=palette.getBoundingClientRect();
         const paletteWidth=Math.min(paletteRect.width,window.innerWidth-margin*2);
         const paletteHeight=Math.min(paletteRect.height,window.innerHeight-margin*2);
         let left=launcherRect.right+10;
         if(left+paletteWidth>window.innerWidth-margin) left=launcherRect.left-paletteWidth-10;
         left=Math.max(margin,Math.min(window.innerWidth-paletteWidth-margin,left));
         let top=launcherRect.top-12;
         if(top+paletteHeight>window.innerHeight-margin) top=window.innerHeight-paletteHeight-margin;
         top=Math.max(margin,Math.min(window.innerHeight-paletteHeight-margin,top));
         palette.style.left=Math.round(left)+'px';
         palette.style.top=Math.round(top)+'px';
       };
       palette.style.left='10px';palette.style.top='10px';
       requestAnimationFrame(positionPalette);
       palette._openxResizeHandler=positionPalette;
       window.addEventListener('resize',positionPalette,{passive:true});
       palette.querySelector('header button').onclick=removePalette;
       palette.querySelector('[data-ai-action="ask"]').onclick=()=>{removePalette();open()};
       palette.querySelector('[data-ai-action="image"]').onclick=()=>{removePalette();if(window.openOpenXStandaloneModule)window.openOpenXStandaloneModule('AI Image','./image-index.html');else window.open('./image-index.html','_blank','noopener')};
       palette.querySelector('[data-ai-action="circle"]').onclick=()=>{
         const circleButton=palette.querySelector('[data-ai-action="circle"]');
         removePalette();
         if (window.OpenXCircleAndGo && typeof window.OpenXCircleAndGo.toggle === 'function') {
           window.OpenXCircleAndGo.toggle();
         } else {
           // Safe hand-off if the separate module is still initializing.
           document.dispatchEvent(new CustomEvent('openx:circle-and-go-toggle'));
         }
       };
     }
     function init(){style();make();}
     if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
    })();

    // =========================================================
    // OPENX IMPORT / EXPORT / THEME FINAL WORKING PATCH
    // Keeps the existing OpenX buttons and menu UI unchanged.
    // =========================================================
    (() => {
      const byId = id => document.getElementById(id);
      const closeMainMenu = () => byId('mainMenuDropdown')?.classList.add('hidden');
      const showBusy = (on, text = 'Processing... Please wait.') => {
        const loader = byId('export-loader');
        if (!loader) return;
        loader.style.display = on ? 'flex' : 'none';
        const node = loader.childNodes[3];
        if (node && node.nodeType === Node.TEXT_NODE) node.textContent = `\n    ${text}\n    `;
      };

      function addImageShapeFromDataUrl(src, width, height, offsetIndex = 0, dropPoint = null) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const maxW = Math.max(220, Math.min(700, window.innerWidth * 0.62));
            const maxH = Math.max(180, Math.min(520, window.innerHeight * 0.62));
            const scale = Math.min(maxW / img.width, maxH / img.height, 1);
            const w = Math.max(20, img.width * scale);
            const h = Math.max(20, img.height * scale);
            let x, y;
            if (dropPoint && Number.isFinite(dropPoint.x) && Number.isFinite(dropPoint.y)) {
              // Position the image around the actual pointer release location.
              x = dropPoint.x - w / 2;
              y = dropPoint.y - h / 2;
            } else {
              x = window.innerWidth / 2 - w / 2 + (offsetIndex % 5) * 24;
              y = window.innerHeight / 2 - h / 2 + (offsetIndex % 5) * 24;
            }
            const insertedShape = {
              tool: 'image', imgObj: img, imgSrc: src,
              x: Math.max(0, x), y: Math.max(0, y), w, h
            };
            shapes.push(insertedShape);
            if (typeof saveState === 'function') saveState();
            if (typeof redrawBoard === 'function') redrawBoard();
            resolve(insertedShape);
          };
          img.onerror = () => reject(new Error('Unable to load imported image.'));
          img.src = src;
        });
      }

      // One-click rollback for the most recently inserted standalone-module image.
      // The action keeps an object reference, so it removes only that exact insertion.
      let openXLastModuleInsert = null;
      function showOpenXInsertCancel(insertedShape, label) {
        document.getElementById('openxInsertCancelNotice')?.remove();
        const notice = document.createElement('div');
        notice.id = 'openxInsertCancelNotice';
        notice.setAttribute('role', 'status');
        notice.style.cssText = 'position:fixed;z-index:100000;left:50%;bottom:24px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);padding:11px 13px 11px 16px;border:1px solid rgba(148,163,184,.28);border-radius:12px;background:#111827;color:#f8fafc;box-shadow:0 12px 36px rgba(0,0,0,.32);font:600 13px/1.3 system-ui,-apple-system,Segoe UI,sans-serif';
        const message = document.createElement('span');
        message.textContent = `${label} inserted on canvas`;
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.textContent = 'Cancel Insert';
        cancel.style.cssText = 'border:1px solid #fca5a5;border-radius:8px;background:#7f1d1d;color:#fff;padding:8px 11px;font:700 12px system-ui;cursor:pointer;white-space:nowrap';
        cancel.addEventListener('click', () => {
          if (shapes.includes(insertedShape)) {
            shapes = shapes.filter(shape => shape !== insertedShape);
            selectedShapes = selectedShapes.filter(shape => shape !== insertedShape);
            if (typeof saveState === 'function') saveState();
            if (typeof redrawBoard === 'function') redrawBoard();
            message.textContent = `${label} insertion cancelled`;
            cancel.remove();
          } else {
            message.textContent = 'This inserted item is no longer on the canvas';
            cancel.remove();
          }
          openXLastModuleInsert = null;
          window.setTimeout(() => notice.remove(), 2200);
        });
        const dismiss = document.createElement('button');
        dismiss.type = 'button'; dismiss.textContent = '×'; dismiss.setAttribute('aria-label','Dismiss insert notice');
        dismiss.style.cssText = 'border:0;background:transparent;color:#cbd5e1;font-size:20px;line-height:1;padding:2px 4px;cursor:pointer';
        dismiss.addEventListener('click', () => { notice.remove(); openXLastModuleInsert = null; });
        notice.append(message, cancel, dismiss);
        document.body.appendChild(notice);
        openXLastModuleInsert = { shape: insertedShape, notice };
      }

      // AI Image palette: close, double-click insert, and true drag-to-canvas support.
      let openXAiImageDraggedUrl = '';

      // Venn Studio and Graph Plotter send image data URLs from same-origin iframes.
      // Venn diagrams are flattened over an opaque white canvas here, matching the
      // white paper/background used by Graph Plotter even if the iframe sends SVG/PNG
      // with transparency. Graph Plotter's existing SVG path is left unchanged.
      function makeOpaqueWhitePng(dataUrl, width, height) {
        return new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              canvas.width = Math.max(1, Math.round(width || image.naturalWidth || image.width));
              canvas.height = Math.max(1, Math.round(height || image.naturalHeight || image.height));
              const context = canvas.getContext('2d', { alpha: false });
              if (!context) throw new Error('Canvas context unavailable');
              context.fillStyle = '#ffffff';
              context.fillRect(0, 0, canvas.width, canvas.height);
              context.drawImage(image, 0, 0, canvas.width, canvas.height);
              resolve(canvas.toDataURL('image/png'));
            } catch (error) {
              reject(error);
            }
          };
          image.onerror = () => reject(new Error('Unable to decode Venn diagram image.'));
          image.src = dataUrl;
        });
      }

      window.addEventListener('message', async event => {
        if (event.origin !== window.location.origin || !event.data) return;
        const moduleInsertTypes = {
          OPENX_VENN_INSERT: { key: 'venn-diagram', label: 'Venn diagram' },
          OPENX_GRAPH_INSERT: { key: 'graph-plotter', label: 'Graph' }
        };
        const moduleInsert = moduleInsertTypes[event.data.type];
        if (moduleInsert) {
          const frame = byId(`openxModuleFrame_${moduleInsert.key}`);
          if (!frame || event.source !== frame.contentWindow) return;
          const dataUrl = String(event.data.url || '');
          const isVenn = event.data.type === 'OPENX_VENN_INSERT';
          const allowedImageData = isVenn
            ? /^data:image\/(?:svg\+xml(?:;charset=utf-8)?|png);/i.test(dataUrl)
            : /^data:image\/svg\+xml(?:;charset=utf-8)?,/i.test(dataUrl);
          if (!allowedImageData || dataUrl.length > 24_000_000) {
            console.warn('OpenX module insert rejected: invalid or oversized image data URL');
            return;
          }
          try {
            const width = Number(event.data.width) || 1600;
            const height = Number(event.data.height) || 960;
            // Critical fix: make Venn's background truly opaque at the receiving
            // Smartboard, not only inside the Venn Studio preview/export.
            const imageForBoard = isVenn
              ? await makeOpaqueWhitePng(dataUrl, width, height)
              : dataUrl;
            const insertedShape = await addImageShapeFromDataUrl(imageForBoard, width, height, 0);
            byId(`openxModuleOverlay_${moduleInsert.key}`)?.__openxClose?.();
            showOpenXInsertCancel(insertedShape, moduleInsert.label);
          } catch (err) {
            console.error(`OpenX ${moduleInsert.label} insert failed:`, err);
            window.alert(`Could not insert ${moduleInsert.label.toLowerCase()}. Please try again.`);
          }
          return;
        }

        if (event.data.type === 'OPENX_AI_IMAGE_CLOSE') {
          byId('openxModuleOverlay_aiImage')?.__openxClose?.();
          openXAiImageDraggedUrl = '';
          return;
        }
        if (event.data.type === 'OPENX_AI_IMAGE_DRAG_START') {
          openXAiImageDraggedUrl = String(event.data.url || '');
          return;
        }
        if (event.data.type === 'OPENX_AI_IMAGE_DRAG_END') {
          setTimeout(() => { openXAiImageDraggedUrl = ''; }, 1800);
          return;
        }
        if (event.data.type !== 'OPENX_AI_IMAGE_INSERT') return;
        try {
          await addImageShapeFromDataUrl(event.data.url, event.data.width, event.data.height, 0);
          byId('openxModuleOverlay_aiImage')?.__openxClose?.();
          openXAiImageDraggedUrl = '';
          if (typeof redrawBoard === 'function') redrawBoard();
        } catch (err) { console.error('OpenX AI Image insert failed:', err); }
      });

      // Native drag events from the iframe can finish on the parent canvas.
      const openXBoard = byId('board') || byId('bgBoard') || byId('draftBoard');
      if (openXBoard) {
        openXBoard.addEventListener('dragover', event => {
          if (openXAiImageDraggedUrl || Array.from(event.dataTransfer?.types || []).some(t => /uri-list|text\/plain/i.test(t))) {
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
          }
        });
        openXBoard.addEventListener('drop', async event => {
          const types = Array.from(event.dataTransfer?.types || []);
          if (!openXAiImageDraggedUrl && !types.some(t => /uri-list|text\/plain/i.test(t))) return;
          event.preventDefault(); event.stopPropagation();
          let url = openXAiImageDraggedUrl;
          try { url = event.dataTransfer.getData('text/uri-list') || event.dataTransfer.getData('text/plain') || url; } catch {}
          url = String(url || '').trim().split(/\r?\n/).find(line => line && !line.startsWith('#')) || '';
          if (!/^(https?:\/\/|data:image\/|blob:)/i.test(url)) return;
          try {
            const canvasRect = openXBoard.getBoundingClientRect();
            const localX = event.clientX - canvasRect.left;
            const localY = event.clientY - canvasRect.top;
            const dropPoint = typeof getCoordinates === 'function'
              ? getCoordinates(event.clientX, event.clientY)
              : { x: localX, y: localY };
            await addImageShapeFromDataUrl(url, 800, 600, 0, dropPoint);
            byId('openxModuleOverlay_aiImage')?.__openxClose?.();
            openXAiImageDraggedUrl = '';
            if (typeof render === 'function') render();
            else if (typeof redraw === 'function') redraw();
          } catch (err) { console.error('OpenX AI Image drop failed:', err); }
        });
      }

      function pageHasContent(page) {
        return !!(page && Array.isArray(page.shapes) && page.shapes.length);
      }

      // Imports must never destroy existing pages. Only the untouched initial blank
      // page is reused; otherwise imported pages are inserted immediately after
      // the currently selected page.
      function insertImportedPages(importedPages) {
        if (!Array.isArray(importedPages) || !importedPages.length) return;
        const initialBlank = pagesData.length === 1 && !pageHasContent(pagesData[0]);
        if (initialBlank) {
          pagesData.splice(0, 1, ...importedPages);
          currentPageIndex = 0;
        } else {
          const insertAt = Math.min(currentPageIndex + 1, pagesData.length);
          pagesData.splice(insertAt, 0, ...importedPages);
          currentPageIndex = insertAt;
        }
        loadPage(currentPageIndex, { saveCurrent: false });
      }

      async function importPdf(file) {
        if (!window.pdfjsLib) throw new Error('PDF import library could not be loaded.');
        showBusy(true, 'Importing PDF pages...');
        try {
          const pdf = await window.pdfjsLib.getDocument({data: new Uint8Array(await file.arrayBuffer())}).promise;
          const maxPages = Math.min(pdf.numPages, 50);
          const importedPages = [];
          for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
            const page = await pdf.getPage(pageNo);
            const viewport = page.getViewport({scale: 1.5});
            const c = document.createElement('canvas');
            c.width = Math.ceil(viewport.width);
            c.height = Math.ceil(viewport.height);
            await page.render({canvasContext: c.getContext('2d'), viewport}).promise;
            const src = c.toDataURL('image/png');
            const img = await new Promise((resolve, reject) => {
              const i = new Image();
              i.onload = () => resolve(i);
              i.onerror = () => reject(new Error(`Unable to decode PDF page ${pageNo}.`));
              i.src = src;
            });
            importedPages.push({
              shapes: [createImportedSlideShape(src, img.width, img.height, 'pdf')],
              undoStack: [], redoStack: []
            });
          }
          insertImportedPages(importedPages);
          if (pdf.numPages > maxPages) alert(`Imported first ${maxPages} of ${pdf.numPages} pages.`);
        } finally { showBusy(false); }
      }

     
      // =========================================================
      // OPENX PPTX IMPORT — TRUE SLIDE RENDERING
      // Renders the original PPTX slide instead of extracting/rebuilding text.
      // =========================================================
      let openxPptxRendererPromise = null;

      async function getOpenXPptxRenderer() {
        if (!openxPptxRendererPromise) {
          openxPptxRendererPromise = import('https://cdn.jsdelivr.net/npm/pptx-svg@0.6.5/dist/index.js')
            .then(async mod => {
              if (!mod?.PptxRenderer) throw new Error('PPTX renderer library loaded without PptxRenderer.');
              const renderer = new mod.PptxRenderer({ logLevel: 'error' });
              await renderer.init();
              return renderer;
            })
            .catch(err => { openxPptxRendererPromise = null; throw err; });
        }
        return openxPptxRendererPromise;
      }

      function svgToDataUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }

      function getSvgAspectRatio(svg) {
        try {
          const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
          const vb = (root.getAttribute('viewBox') || '').trim().split(/[ ,]+/).map(Number);
          if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) return { width: vb[2], height: vb[3] };
          const w = parseFloat(root.getAttribute('width')), h = parseFloat(root.getAttribute('height'));
          if (w > 0 && h > 0) return { width: w, height: h };
        } catch (_) {}
        return { width: 16, height: 9 };
      }

      function fitImportedPageToCanvas(sourceWidth, sourceHeight) {
        const cw = Math.max(1, window.innerWidth), ch = Math.max(1, window.innerHeight);
        const sw = Math.max(1, Number(sourceWidth) || 16), sh = Math.max(1, Number(sourceHeight) || 9);
        const scale = Math.min(cw / sw, ch / sh), w = sw * scale, h = sh * scale;
        return { x: (cw - w) / 2, y: (ch - h) / 2, w, h };
      }

      function createImportedSlideShape(src, sourceWidth, sourceHeight, kind) {
        const fit = fitImportedPageToCanvas(sourceWidth, sourceHeight);
        return { tool: 'image', imgObj: null, imgSrc: src, x: fit.x, y: fit.y, w: fit.w, h: fit.h, sourceWidth, sourceHeight, fitCanvas: true, importedDocumentType: kind || 'document', lockedImport: true };
      }

      async function importPptx(file) {
        showBusy(true, 'Rendering PowerPoint slides...');
        try {
          const renderer = await getOpenXPptxRenderer();
          const loaded = await renderer.loadPptx(await file.arrayBuffer());
          const slideCount = Number(loaded?.slideCount || renderer.getSlideCount?.() || 0);
          if (!slideCount) throw new Error('No slides found in this PPTX.');
          const importedPages = [];
          for (let i = 0; i < slideCount; i++) {
            if (typeof renderer.isSlideHidden === 'function' && renderer.isSlideHidden(i)) continue;
            const svg = renderer.renderSlideSvg(i);
            if (!svg || typeof svg !== 'string') throw new Error(`Unable to render PowerPoint slide ${i + 1}.`);
            const meta = getSvgAspectRatio(svg);
            importedPages.push({ shapes: [createImportedSlideShape(svgToDataUrl(svg), meta.width, meta.height, 'pptx')], undoStack: [], redoStack: [] });
          }
          if (!importedPages.length) throw new Error('The PPTX contains no visible slides.');
          insertImportedPages(importedPages);
        } finally { showBusy(false); }
      }

    async function importVideo(file) {
        showBusy(true,'Importing video...');
        try {
          const url=URL.createObjectURL(file);
          const video=document.createElement('video');
          video.controls=true; video.playsInline=true; video.preload='metadata'; video.src=url;
          await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('Unable to read this video.'));});
          const w=Math.min(760,video.videoWidth||640), h=Math.min(520,Math.round(w*(video.videoHeight||360)/(video.videoWidth||640)));
          shapes.push({tool:'video',videoObj:video,videoSrc:url,x:Math.max(20,window.innerWidth/2-w/2),y:Math.max(20,window.innerHeight/2-h/2),w,h});
          saveState(); redrawBoard();
          if(typeof mountOpenXVideoOverlay==='function') mountOpenXVideoOverlay();
        } finally { showBusy(false); }
      }

      function mountOpenXVideoOverlay(){
        let wrap=document.getElementById('openx-video-overlay');
        if(!wrap){
          wrap=document.createElement('div');
          wrap.id='openx-video-overlay';
          wrap.style.cssText='position:absolute;left:0;top:0;z-index:9999;display:none;pointer-events:none;';
          const host=canvas?.parentElement || document.body;
          if(getComputedStyle(host).position==='static') host.style.position='relative';
          host.appendChild(wrap);
        }
        const active=shapes.find(s=>s.tool==='video');
        if(!active || !active.videoObj){ wrap.style.display='none'; return; }
        wrap.style.display='block';
        wrap.innerHTML='';

        const panel=document.createElement('div');
        panel.style.cssText='position:relative;display:flex;flex-direction:column;gap:6px;pointer-events:auto;background:#090914;border:2px solid #8b5cf6;border-radius:12px;padding:6px;box-sizing:border-box;';
        const v=active.videoObj;
        v.controls=true; v.playsInline=true; v.preload='metadata';
        v.style.cssText='display:block;width:100%;height:100%;object-fit:contain;background:#000;border-radius:7px;';
        panel.appendChild(v);

        const controls=document.createElement('div');
        controls.style.cssText='display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;';
        const makeBtn=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:5px 9px;border:1px solid #777;border-radius:7px;background:#29263b;color:#fff;cursor:pointer;font-size:12px;';b.addEventListener('click',fn);return b;};
        controls.appendChild(makeBtn('↶ 5s',()=>{v.currentTime=Math.max(0,(v.currentTime||0)-5);}));
        controls.appendChild(makeBtn('▶ / ❚❚',()=>{if(v.paused)v.play().catch(()=>{});else v.pause();}));
        controls.appendChild(makeBtn('10s ↷',()=>{v.currentTime=Math.min(Number.isFinite(v.duration)?v.duration:(v.currentTime||0)+10,(v.currentTime||0)+10);}));
        controls.appendChild(makeBtn('⛶ Fullscreen',()=>{if(panel.requestFullscreen)panel.requestFullscreen();else if(v.requestFullscreen)v.requestFullscreen();}));
        controls.appendChild(makeBtn('🗑 Delete video',()=>{
          const index=shapes.indexOf(active);
          if(index>=0){
            try{ if(active.videoObj) active.videoObj.pause(); }catch{}
            try{ if(active.videoSrc && active.videoSrc.startsWith('blob:')) URL.revokeObjectURL(active.videoSrc); }catch{}
            shapes.splice(index,1);
            selectedShapes=[];
            saveState();
            redrawBoard();
            wrap.style.display='none';
          }
        }));
        panel.appendChild(controls);

        const resize=document.createElement('div');
        resize.title='Resize video';
        resize.style.cssText='position:absolute;right:-7px;bottom:-7px;width:18px;height:18px;border:2px solid #fff;border-radius:5px;background:#8b5cf6;cursor:nwse-resize;touch-action:none;';
        panel.appendChild(resize);
        const dragbar=document.createElement('div');
        dragbar.title='Drag to move video';
        dragbar.textContent='⋮⋮  Move video';
        dragbar.style.cssText='position:absolute;left:8px;top:8px;z-index:2;padding:3px 7px;border-radius:6px;background:rgba(0,0,0,.72);color:#fff;font:12px sans-serif;cursor:move;user-select:none;touch-action:none;';
        panel.appendChild(dragbar);
        wrap.appendChild(panel);

        let action=null;
        const begin=(kind,e)=>{
          e.preventDefault(); e.stopPropagation();
          action={kind,startX:e.clientX,startY:e.clientY,x:active.x,y:active.y,w:active.w,h:active.h};
          (kind==='move'?dragbar:resize).setPointerCapture?.(e.pointerId);
        };
        const move=e=>{
          if(!action)return;
          const dx=e.clientX-action.startX, dy=e.clientY-action.startY;
          if(action.kind==='move'){
            active.x=Math.max(0,action.x+dx); active.y=Math.max(0,action.y+dy);
          }else{
            const ratio=Math.max(.2,action.h/Math.max(1,action.w));
            active.w=Math.max(160,action.w+dx);
            active.h=Math.max(90,action.h+dy);
            if(e.shiftKey) active.h=Math.max(90,active.w*ratio);
          }
          redrawBoard();
        };
        const end=()=>{if(action){action=null;saveState();redrawBoard();}};
        dragbar.addEventListener('pointerdown',e=>begin('move',e));
        resize.addEventListener('pointerdown',e=>begin('resize',e));
        window.addEventListener('pointermove',move);
        window.addEventListener('pointerup',end,{once:false});

        window.updateOpenXVideoOverlay=function(){
          const current=shapes.find(s=>s.tool==='video');
          if(!current || !current.videoObj){wrap.style.display='none';return;}
          wrap.style.display='block';
          wrap.style.left=Math.round(current.x)+'px';
          wrap.style.top=Math.round(current.y)+'px';
          panel.style.width=Math.round(Math.max(160,current.w))+'px';
          panel.style.height=Math.round(Math.max(110,current.h+42))+'px';
          v.style.width='100%';
          v.style.height=Math.round(Math.max(70,current.h))+'px';
        };
        window.updateOpenXVideoOverlay();
      }

      function renderPageToDataUrl(pageIndex, mime = 'image/png', quality) {
        const settings = getOpenXExportSettings();
        const selectedQuality = typeof quality === 'number' ? quality : settings.quality;
        const temp = document.createElement('canvas');
        const baseWidth = settings.resolution === 'ultra' ? 3840 : (settings.resolution === 'standard' ? 1600 : 2560);
        temp.width = baseWidth;
        temp.height = Math.max(Math.round(baseWidth * 0.5625), Math.round(baseWidth * window.innerHeight / Math.max(1, window.innerWidth)));
        const scale = temp.width / Math.max(1, window.innerWidth);
        const outCtx = temp.getContext('2d', { alpha: false });
        outCtx.fillStyle = '#ffffff'; outCtx.fillRect(0, 0, temp.width, temp.height);
        renderShapesToCanvas(outCtx, pagesData[pageIndex]?.shapes || [], scale, temp.width, temp.height);
        return temp.toDataURL(mime, mime === 'image/jpeg' ? selectedQuality : undefined);
      }

      function exportImages() {
        openPagePicker(indices => {
          indices.forEach((idx, n) => {
            const a = document.createElement('a');
            a.download = `openx-page-${idx + 1}.png`;
            a.href = renderPageToDataUrl(idx, 'image/png');
            setTimeout(() => a.click(), n * 150);
          });
        });
      }

      function exportPpt() {
        if (!window.PptxGenJS) { alert('PowerPoint export library is unavailable.'); return; }
        openPagePicker(async indices => {
          showBusy(true, 'Creating PowerPoint...');
          try {
            const pptx = new window.PptxGenJS();
            pptx.layout = 'LAYOUT_WIDE';
            pptx.author = 'OpenX Smartboard';
            for (const idx of indices) {
              const slide = pptx.addSlide();
              slide.background = { color: 'FFFFFF' };
              slide.addImage({ data: renderPageToDataUrl(idx, 'image/jpeg'), x: 0, y: 0, w: 13.333, h: 7.5 });
            }
            await pptx.writeFile({ fileName: `${exportFileName}.pptx` });
          } catch (err) {
            console.error('PPT export failed:', err);
            alert('PowerPoint export failed. Please try again.');
          } finally { showBusy(false); }
        }, 'ppt');
      }

      // Public bridge for the clean Export flyout.
      // exportImages/exportPpt are scoped to this IIFE, so typeof exportImages
      // from another IIFE cannot see them.
      window.OpenXExport = window.OpenXExport || {};
      window.OpenXExport.image = exportImages;
      window.OpenXExport.ppt = exportPpt;

      function exportPdfViaExisting() {
        byId('btnExportPDF')?.click();
      }

      // One capture handler overrides old placeholder menu handlers without changing UI.
      document.addEventListener('click', async e => {
        const importBtn = e.target.closest('[data-openx-import]');
        if (importBtn) {
          e.preventDefault(); e.stopImmediatePropagation();
          closeMainMenu();
          const type = importBtn.dataset.openxImport;
          if (type === 'image') byId('imageInput')?.click();
          if (type === 'pdf') byId('pdfImportInput')?.click();
          if (type === 'ppt') byId('pptImportInput')?.click();
          if (type === 'video') byId('videoImportInput')?.click();
          return;
        }

        const exportBtn = e.target.closest('[data-openx-export]');
        if (exportBtn) {
          e.preventDefault(); e.stopImmediatePropagation();
          closeMainMenu();
          const type = exportBtn.dataset.openxExport;
          if (type === 'image') exportImages();
          else if (type === 'ppt') exportPpt();
          else exportPdfViaExisting();
          return;
        }
      }, true);

      byId('pdfImportInput')?.addEventListener('change', async e => {
        const file = e.target.files?.[0]; e.target.value = '';
        if (!file) return;
        try { await importPdf(file); }
        catch (err) { console.error(err); alert(`PDF import failed: ${err.message}`); }
      });

      byId('pptImportInput')?.addEventListener('change', async e => {
        const file = e.target.files?.[0]; e.target.value = '';
        if (!file) return;
        if (/\.ppt$/i.test(file.name)) { alert('Legacy .ppt files are not supported by browsers. Please save the file as .pptx and import it again.'); return; }
        try { await importPptx(file); }
        catch (err) { console.error(err); alert(`PPTX import failed: ${err.message}`); }
      });

      byId('videoImportInput')?.addEventListener('change', async e => {
        const file = e.target.files?.[0]; e.target.value = '';
        if (!file) return;
        try { await importVideo(file); }
        catch (err) { console.error(err); alert(`Video import failed: ${err.message}`); }
      });

      // Reliable theme persistence for every existing Theme / Background button.
      document.querySelectorAll('[data-layout]').forEach(btn => {
        btn.addEventListener('click', e => {
          const layout = btn.dataset.layout;
          if (!['plain','grid','lines'].includes(layout)) return;
          e.stopPropagation();
          currentBgPattern = layout;
          localStorage.setItem('smartboard_bgPattern', layout);
          redrawBoard();
        }, true);
      });
      document.querySelectorAll('[data-bg]').forEach(btn => {
        btn.addEventListener('click', e => {
          const bg = btn.dataset.bg;
          if (!bg) return;
          e.stopPropagation();
          currentBgColor = bg;
          localStorage.setItem('smartboard_bgColor', bg);
          updateTheme(bg); redrawBoard();
        }, true);
      });
    })();




    // =========================================================
    // OPENX IMPORT / EXPORT / THEME — CLEAN REBUILD
    // Old V3 UI logic removed. Buttons are cloned to remove old listeners.
    // =========================================================
    (() => {
      const $ = id => document.getElementById(id);
      function ready(){
        // Remove old UI if present, then create fresh UI.
        ['openxMenuFlyout','openxThemeModal','openxCleanFlyout','openxCleanThemeModal'].forEach(id => {
          const el=$(id); if(el) el.remove();
        });

        const fly=document.createElement('div');
        fly.id='openxCleanFlyout'; fly.className='openx-clean-flyout hidden';
        fly.innerHTML='<div class="openx-clean-head"><span id="openxCleanFlyTitle"></span><button type="button" id="openxCleanFlyClose">×</button></div><div id="openxCleanFlyOptions" class="openx-clean-options"></div>';
        document.body.appendChild(fly);

        const modal=document.createElement('div');
        modal.id='openxCleanThemeModal'; modal.className='openx-clean-modal hidden';
        modal.innerHTML=`<div class="openx-clean-theme-card" role="dialog" aria-modal="true">
      <div class="openx-clean-theme-head"><b>🎨 Theme</b><button type="button" id="openxCleanThemeClose">×</button></div>
      <div class="openx-clean-theme-body">
        <div class="openx-clean-label">Canvas layout</div>
        <div class="openx-clean-layouts" id="openxCleanLayouts">
          <button type="button" data-layout="plain" aria-label="Plain layout"><span class="layout-preview preview-plain"></span><small>Plain</small></button>
          <button type="button" data-layout="grid" aria-label="Grid layout"><span class="layout-preview preview-grid"></span><small>Grid</small></button>
          <button type="button" data-layout="lines" aria-label="Lines layout"><span class="layout-preview preview-lines"></span><small>Lines</small></button>
        </div>
        <div class="openx-clean-label">Canvas background</div>
        <div class="openx-clean-swatches" id="openxCleanColors" aria-label="Matte canvas background colors">
          <button type="button" data-bg="#ffffff" style="--swatch:#ffffff" aria-label="Matte white" title="Matte white"></button>
          <button type="button" data-bg="#f3f4f6" style="--swatch:#f3f4f6" aria-label="Soft grey" title="Soft grey"></button>
          <button type="button" data-bg="#e7e5e4" style="--swatch:#e7e5e4" aria-label="Warm stone" title="Warm stone"></button>
          <button type="button" data-bg="#d6d3d1" style="--swatch:#d6d3d1" aria-label="Matte stone" title="Matte stone"></button>
          <button type="button" data-bg="#cbd5e1" style="--swatch:#cbd5e1" aria-label="Slate grey" title="Slate grey"></button>
          <button type="button" data-bg="#9ca3af" style="--swatch:#9ca3af" aria-label="Grey" title="Grey"></button>
          <button type="button" data-bg="#374151" style="--swatch:#374151" aria-label="Charcoal" title="Charcoal"></button>
          <button type="button" data-bg="#1f2937" style="--swatch:#1f2937" aria-label="Graphite" title="Graphite"></button>
          <button type="button" data-bg="#111827" style="--swatch:#111827" aria-label="Deep charcoal" title="Deep charcoal"></button>
          <button type="button" data-bg="#0f172a" style="--swatch:#0f172a" aria-label="Navy" title="Navy"></button>
          <button type="button" data-bg="#263746" style="--swatch:#263746" aria-label="Slate blue" title="Slate blue"></button>
          <button type="button" data-bg="#dbeafe" style="--swatch:#dbeafe" aria-label="Pale blue" title="Pale blue"></button>
          <button type="button" data-bg="#bfdbfe" style="--swatch:#bfdbfe" aria-label="Powder blue" title="Powder blue"></button>
          <button type="button" data-bg="#d1fae5" style="--swatch:#d1fae5" aria-label="Sage mint" title="Sage mint"></button>
          <button type="button" data-bg="#a7c4b5" style="--swatch:#a7c4b5" aria-label="Sage" title="Sage"></button>
          <button type="button" data-bg="#fef3c7" style="--swatch:#fef3c7" aria-label="Muted cream" title="Muted cream"></button>
          <button type="button" data-bg="#f5e6cc" style="--swatch:#f5e6cc" aria-label="Beige" title="Beige"></button>
          <button type="button" data-bg="#e9d5c5" style="--swatch:#e9d5c5" aria-label="Sand" title="Sand"></button>
          <button type="button" data-bg="#fce7f3" style="--swatch:#fce7f3" aria-label="Pale rose" title="Pale rose"></button>
          <button type="button" data-bg="#e7c9cf" style="--swatch:#e7c9cf" aria-label="Dusty rose" title="Dusty rose"></button>
          <button type="button" data-bg="#f3e8ff" style="--swatch:#f3e8ff" aria-label="Soft lilac" title="Soft lilac"></button>
          <button type="button" data-bg="#ddd6fe" style="--swatch:#ddd6fe" aria-label="Muted lavender" title="Muted lavender"></button>
          <button type="button" data-bg="#e5e7eb" style="--swatch:#e5e7eb" aria-label="Cool grey" title="Cool grey"></button>
          <button type="button" data-bg="#d9e2d0" style="--swatch:#d9e2d0" aria-label="Muted green" title="Muted green"></button>
        </div>
        <div class="openx-clean-custom"><span>Custom canvas color</span><input id="openxCleanCustomColor" type="color" value="#ffffff" aria-label="Custom canvas color"></div>
        <div class="openx-clean-label">Toolbar palette color</div>
        <div class="openx-clean-toolbar-colors">
          <label class="openx-clean-toolbar-color-label" aria-label="Color applied to all toolbar palettes"><span>All palettes</span><input id="openxCleanToolbarColor" type="color" value="#e5e7eb" aria-label="All toolbar palettes color"></label>
        </div>
      </div>
      <div class="openx-clean-theme-foot"><button type="button" id="openxCleanThemeCancel">Cancel</button><button type="button" id="openxCleanThemeApply">Apply</button></div>
    </div>`;
        document.body.appendChild(modal);

        const title=$('openxCleanFlyTitle'), opts=$('openxCleanFlyOptions');
    let mode=null, pendingLayout=null, pendingBg=null, pendingToolbarColor=null;
    const importItems=[['🖼 Image','image'],['📄 PDF','pdf'],['📊 PPT','ppt'],['🎬 Video','video']];
    const exportItems=[['🖼 Image','image'],['📄 PDF','pdf'],['📊 PPT','ppt']];

    function closeFly(){fly.classList.add('hidden');mode=null;}
    function openFly(kind,anchor){
      mode=kind; title.textContent=kind==='import'?'📥 Import':'📤 Export';
      const list=kind==='import'?importItems:exportItems;
      opts.innerHTML='';
      list.forEach(([label,type])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.type=type;opts.appendChild(b);});
      const r=anchor.getBoundingClientRect();
      fly.style.left=Math.min(window.innerWidth-260,Math.max(8,r.right+8))+'px';
      fly.style.top=Math.min(window.innerHeight-300,Math.max(8,r.top))+'px';
      fly.classList.remove('hidden');
    }
    function closeTheme(){modal.classList.add('hidden');}
    function normalizeHex(value, fallback){return /^#[0-9a-f]{6}$/i.test(value||'')?value:fallback;}
    function openTheme(){
      pendingLayout=localStorage.getItem('smartboard_bgPattern')||'plain';
      pendingBg=normalizeHex(localStorage.getItem('smartboard_bgColor')||'#ffffff','#ffffff');
      pendingToolbarColor=normalizeHex(localStorage.getItem('openx_toolbar_palette_color')||'#e5e7eb','#e5e7eb');
      $('openxCleanCustomColor').value=pendingBg;
      $('openxCleanToolbarColor').value=pendingToolbarColor;
      refreshTheme(); modal.classList.remove('hidden');
    }
    function refreshTheme(){
      document.querySelectorAll('#openxCleanLayouts button').forEach(b=>b.classList.toggle('selected',b.dataset.layout===pendingLayout));
      document.querySelectorAll('#openxCleanColors button').forEach(b=>b.classList.toggle('selected',b.dataset.bg.toLowerCase()===String(pendingBg).toLowerCase()));
      const custom=$('openxCleanCustomColor'); if(custom && custom.value!==pendingBg) custom.value=pendingBg;
    }
    function applyToolbarPaletteColor(color){
      const selectors=['.toolbar-container','.popover','.dropdown-menu','.stylus-palette','.openx-stylus-palette','.openx-ai-junta-palette'];
      selectors.forEach(selector=>document.querySelectorAll(selector).forEach(el=>{
        el.style.setProperty('background',color,'important');
        el.style.setProperty('background-color',color,'important');
        el.style.setProperty('--tb-bg',color);
      }));
      document.documentElement.style.setProperty('--openx-toolbar-palette-bg',color);
      localStorage.setItem('openx_toolbar_palette_color',color);
    }
    // Keep newly-created palette panels on the same selected matte color.
    function restoreToolbarPaletteColor(){
      const saved=localStorage.getItem('openx_toolbar_palette_color');
      if(saved) applyToolbarPaletteColor(saved);
    }
    restoreToolbarPaletteColor();
    if(!window.__openxToolbarColorObserver){
      window.__openxToolbarColorObserver=new MutationObserver(()=>{
        const saved=localStorage.getItem('openx_toolbar_palette_color');
        if(!saved)return;
        const selectors='.toolbar-container,.popover,.dropdown-menu,.stylus-palette,.openx-stylus-palette,.openx-ai-junta-palette';
        document.querySelectorAll(selectors).forEach(el=>{
          if(el.dataset.openxToolbarColorApplied!==saved){el.style.setProperty('background',saved,'important');el.style.setProperty('background-color',saved,'important');el.style.setProperty('--tb-bg',saved);el.dataset.openxToolbarColorApplied=saved;}
        });
      });
      window.__openxToolbarColorObserver.observe(document.body,{childList:true,subtree:true});
    }

        // Clone only the three main buttons: this deletes all old click listeners.
        ['openxImportMenuBtn','openxExportMenuBtn','openxThemeMenuBtn'].forEach(id=>{
          const old=$(id); if(!old) return;
          const clean=old.cloneNode(true); old.replaceWith(clean);
          clean.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();
            if(id==='openxImportMenuBtn') openFly('import',clean);
            else if(id==='openxExportMenuBtn') openFly('export',clean);
            else openTheme();
          });
        });

        opts.addEventListener('click', e => {
          const b = e.target.closest('button[data-type]'); 
          if(!b) return;
          const type = b.dataset.type;
          const selectedMode = mode;
          closeFly();

          if (selectedMode === 'import') {
            // IMPORT FIX: Directly click the hidden file inputs correctly
            const map = {
              image: 'imageInput', 
              pdf: 'pdfImportInput', 
              ppt: 'pptImportInput', 
              video: 'videoImportInput', 
            };
            const inputId = map[type];
            if (inputId && document.getElementById(inputId)) {
                document.getElementById(inputId).click();
            }
          } else {
            // EXPORT: the implementations live inside the import/export module.
            // Expose them through window so this UI module can call them reliably.
            if (type === 'pdf') {
                document.getElementById('btnExportPDF')?.click();
            } else if (type === 'image') {
                window.OpenXExport?.image?.();
            } else if (type === 'ppt') {
                window.OpenXExport?.ppt?.();
            }
          }
        });
        
        $('openxCleanFlyClose').onclick=closeFly;
        $('openxCleanThemeClose').onclick=closeTheme;
        $('openxCleanThemeCancel').onclick=closeTheme;
        modal.addEventListener('click',e=>{if(e.target===modal)closeTheme();});
        $('openxCleanLayouts').addEventListener('click',e=>{const b=e.target.closest('button[data-layout]');if(b){pendingLayout=b.dataset.layout;refreshTheme();}});
            $('openxCleanColors').addEventListener('click',e=>{const b=e.target.closest('button[data-bg]');if(b){pendingBg=b.dataset.bg;$('openxCleanCustomColor').value=pendingBg;refreshTheme();}});
    $('openxCleanCustomColor').addEventListener('input',e=>{pendingBg=e.target.value;refreshTheme();});
    $('openxCleanToolbarColor').addEventListener('input',e=>{pendingToolbarColor=e.target.value;});

    $('openxCleanThemeApply').onclick=()=>{
      try{
        const layout=pendingLayout||'plain', bg=pendingBg||'#ffffff', toolbarColor=pendingToolbarColor||'#e5e7eb';
        localStorage.setItem('smartboard_bgPattern',layout);
        localStorage.setItem('smartboard_bgColor',bg);
        if(typeof currentBgPattern!=='undefined') currentBgPattern=layout;
        if(typeof currentBgColor!=='undefined') currentBgColor=bg;
        if(typeof updateTheme==='function') updateTheme(bg);
        applyToolbarPaletteColor(toolbarColor);
        if(typeof redrawBoard==='function') redrawBoard();
      }catch(err){console.error('Theme apply error',err);}
      closeTheme();
    };
    document.addEventListener('click',e=>{if(!fly.contains(e.target)&&!e.target.closest('#openxImportMenuBtn,#openxExportMenuBtn'))closeFly();});
      }
      if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
    })();




    // ================= OPENX INSTANT — FINAL WORKING RADIAL HUB =================
    (() => {
      function initInstant() {
        const host = document.getElementById('openxInstant');
        const core = document.getElementById('openxInstantCore');
        const ring = document.getElementById('openxInstantRing');
        if (!host || !core || !ring || host.dataset.ready === '1') return;
        host.dataset.ready = '1';

        const menus = {
          root: [
            ['✏️','Stylus Tools','stylus'],
            ['🔷','Shapes','shapes'],
            ['🗑️','Delete','delete'],
            ['📝','Sticky Notes','sticky'],
            ['🧠','Mind Map','mindmap'],
            ['➕','Add Page','page'],
            ['🎨','Settings','settings'],
            ['🌐','Browser','browser']
          ],
          stylus: [
            ['','Pen','pen','pencil-art'],
            ['','Rainbow Pen','marker','brush-art'],
            ['','Highlighter','highlighter','highlighter-art'],
            ['','Calligraphic Pen','chinese','chinese-pen-art'],
            ['','Text Pen','textpen','textpen-art'],
            ['','Magic Pen','glitter','magic-art']
          ],
          shapes: [
            ['／','Line','line'],
            ['◯','Circle','circle'],
            ['▭','Rectangle','rect'],
            ['△','Triangle','triangle'],
            ['⬠','Pentagon','pentagon'],
            ['⬡','Hexagon','hexagon'],
            ['⬢','Heptagon','heptagon'],
            ['🛑','Octagon','octagon'],
            ['🛢️','Cylinder','cylinder'],
            ['🧊','Cube','cube'],
            ['▱','Cuboid','cuboid']
          ]
        };

        const allTools = new Set([
          'pen','marker','highlighter','chinese','textpen','glitter',
          'line','circle','rect','triangle','pentagon','hexagon','heptagon','octagon',
          'cylinder','cube','cuboid'
        ]);

        let level = 'root';
        let dragging = false;
        let moved = false;
        let sx = 0, sy = 0, bx = 0, by = 0;

        function clampPosition(x, y) {
          // Dynamic boundary check: Menu open hone par 155px space le, taaki icons canvas ke bahar na jayein.
          const isOpen = core.classList.contains('open');
          const r = isOpen ? 155 : 42; 
          const pad = 8;
          
          x = Math.max(r + pad, Math.min(window.innerWidth - r - pad, x));
          y = Math.max(r + pad, Math.min(window.innerHeight - r - pad, y));
          
          // setProperty ke sath 'important' lagane se CSS ki rukawat hat jayegi aur drag smooth hoga.
          host.style.setProperty('left', x + 'px', 'important');
          host.style.setProperty('top', y + 'px', 'important');
          host.style.setProperty('transform', 'none', 'important');
        }

        function currentCenter() {
          // The Instant host is a 0×0 anchor, so its left/top are the exact hub center.
          const rect = host.getBoundingClientRect();
          return { x: rect.left, y: rect.top };
        }

        function closeFloatingPanels() {
          document.getElementById('openxInstantSettings')?.classList.remove('show');
          document.getElementById('openxInstantBrowser')?.classList.remove('show');
        }

        function closeMenu() {
          ring.classList.add('hidden');
          ring.innerHTML = '';
          core.classList.remove('open');
          level = 'root';
        }

        // Select the REAL existing OpenX tool.
        // The original toolbar uses pointerdown listeners, not click listeners.
        function selectRealTool(tool) {
          const subButton = document.querySelector(`.horizontal-popover .tool[data-tool="${tool}"]`);
          if (subButton) {
            subButton.dispatchEvent(new PointerEvent('pointerdown', {
              bubbles: true,
              cancelable: true,
              pointerType: 'mouse',
              clientX: 0,
              clientY: 0
            }));
          }

          // Safety fallback: keep the same global drawing engine state in sync.
          if (typeof currentTool !== 'undefined') {
            currentTool = tool;
            currentColor = toolColors[tool] || currentColor || '#000000';
            currentSize = toolSizes[tool] || currentSize || 3;
            if (typeof mainColorPicker !== 'undefined' && mainColorPicker) {
              mainColorPicker.value = currentColor;
            }
            if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
            if (typeof updateToolIcons === 'function') updateToolIcons();
          }

          // Update toolbar active state without inventing a second drawing system.
          const toolbarTool = document.querySelector(`.tool[data-tool="${tool}"]:not(.horizontal-popover .tool)`);
          if (toolbarTool) {
            document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)')
              .forEach(btn => btn.classList.remove('active'));
            toolbarTool.classList.add('active');
          }
        }

        function createSettingsPanel() {
          let panel = document.getElementById('openxInstantSettings');
          if (panel) return panel;

          panel = document.createElement('div');
          panel.id = 'openxInstantSettings';
          panel.className = 'openx-instant-panel';
          panel.innerHTML = `
            <div class="openx-panel-head">
              <strong>🎨 Tool Settings</strong>
              <button type="button" class="openx-panel-close" aria-label="Close">×</button>
            </div>
            <div class="openx-panel-tool">Current Tool: <b id="openxInstantCurrentTool">Pen</b></div>
            <label class="openx-panel-row">
              <span>Nib / Stroke Size</span>
              <input id="openxInstantSize" type="range" min="1" max="16" value="3">
              <b id="openxInstantSizeValue">3px</b>
            </label>
            <label class="openx-panel-row">
              <span>Colour</span>
              <input id="openxInstantColor" type="color" value="#000000">
            </label>
            <div class="openx-panel-colors">
              ${['#000000','#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#a855f7','#ec4899','#ffffff']
                .map(c => `<button type="button" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}
            </div>
          `;
          document.body.appendChild(panel);

          panel.querySelector('.openx-panel-close').addEventListener('click', () => panel.classList.remove('show'));

          const sizeInput = panel.querySelector('#openxInstantSize');
          const sizeValue = panel.querySelector('#openxInstantSizeValue');
          sizeInput.addEventListener('input', () => {
            if (!currentTool || currentTool === 'select') return;
            const max = toolMaxSizes[currentTool] || 60;
            let value = Math.max(1, Math.min(max, parseInt(sizeInput.value, 10) || 1));
            if (typeof setToolSize === 'function') setToolSize(currentTool, value);
            else toolSizes[currentTool] = value;
            currentSize = toolSizes[currentTool] || value;
            sizeValue.textContent = `${currentSize}px`;
            if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
          });

          const colorInput = panel.querySelector('#openxInstantColor');
          colorInput.addEventListener('input', () => {
            if (!currentTool || currentTool === 'select' || currentTool === 'eraser') return;
            currentColor = colorInput.value;
            toolColors[currentTool] = currentColor;
            if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = currentColor;
            if (typeof updateToolIcons === 'function') updateToolIcons();
            if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
          });

          panel.querySelectorAll('[data-color]').forEach(btn => {
            btn.addEventListener('click', () => {
              if (!currentTool || currentTool === 'select' || currentTool === 'eraser') return;
              const color = btn.dataset.color;
              colorInput.value = color;
              currentColor = color;
              toolColors[currentTool] = color;
              if (typeof mainColorPicker !== 'undefined' && mainColorPicker) mainColorPicker.value = color;
              if (typeof updateToolIcons === 'function') updateToolIcons();
              if (typeof window.updateSizePreview === 'function') window.updateSizePreview();
            });
          });

          return panel;
        }

        function openSettings() {
          const panel = createSettingsPanel();
          const center = currentCenter();
          const currentName = (currentTool || 'pen')
            .replace('marker','Rainbow Pen')
            .replace('textpen','Text Pen')
            .replace('glitter','Magic Pen');
          panel.querySelector('#openxInstantCurrentTool').textContent =
            currentName.charAt(0).toUpperCase() + currentName.slice(1);

          const max = toolMaxSizes[currentTool] || 60;
          const value = toolSizes[currentTool] || currentSize || 3;
          const sizeInput = panel.querySelector('#openxInstantSize');
          sizeInput.max = max;
          sizeInput.value = Math.min(max, value);
          panel.querySelector('#openxInstantSizeValue').textContent = `${value}px`;

          const colorInput = panel.querySelector('#openxInstantColor');
          colorInput.value = toolColors[currentTool] || currentColor || '#000000';
          colorInput.disabled = (currentTool === 'eraser' || currentTool === 'select');

          panel.style.left = `${Math.min(window.innerWidth - 360, Math.max(10, center.x + 70))}px`;
          panel.style.top = `${Math.min(window.innerHeight - 270, Math.max(10, center.y - 110))}px`;
          panel.classList.add('show');
        }

        function createBrowserPanel() {
          let panel = document.getElementById('openxInstantBrowser');
          if (panel) return panel;

          panel = document.createElement('div');
          panel.id = 'openxInstantBrowser';
          panel.className = 'openx-browser-panel';
          panel.innerHTML = `
            <div class="openx-browser-head">
              <strong>🌐 OpenX Browser</strong>
              <button type="button" class="openx-browser-close" aria-label="Close browser">×</button>
            </div>
            <form class="openx-browser-search">
              <input type="text" placeholder="Search the web..." autocomplete="off">
              <button type="submit">Search</button>
            </form>
            <div class="openx-browser-status">Search stays inside OpenX.</div>
            <div class="openx-browser-results">
              <div class="openx-browser-home">
                <div class="openx-browser-home-icon">🌐</div>
                <h2>OpenX Browser</h2>
                <p>Search for information and read the answer directly inside your OpenX Smartboard.</p>
              </div>
            </div>
          `;
          document.body.appendChild(panel);

          panel.querySelector('.openx-browser-close').addEventListener('click', () => panel.classList.remove('show'));
          const input = panel.querySelector('input');
          const status = panel.querySelector('.openx-browser-status');
          const results = panel.querySelector('.openx-browser-results');

          const esc = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
          const linkify = (url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>` : '';

          async function searchInsideOpenX(query) {
            const q = query.trim();
            if (!q) return;
            status.textContent = `Searching inside OpenX: ${q}`;
            results.innerHTML = `<div class="openx-browser-loading"><div class="openx-browser-spinner"></div><b>Searching…</b><span>Getting answers without leaving your Smartboard.</span></div>`;

            let ddg = null, wiki = null;
            try {
              const [ddgRes, wikiRes] = await Promise.allSettled([
                fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`),
                fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*&srlimit=6`)
              ]);
              if (ddgRes.status === 'fulfilled' && ddgRes.value.ok) ddg = await ddgRes.value.json();
              if (wikiRes.status === 'fulfilled' && wikiRes.value.ok) wiki = await wikiRes.value.json();
            } catch (err) {
              console.warn('OpenX in-app search error:', err);
            }

            const answer = ddg?.AbstractText || ddg?.Answer || '';
            const answerSource = ddg?.AbstractURL || ddg?.AbstractSource || '';
            const related = [];
            const collectRelated = (items) => (items || []).forEach(item => {
              if (item?.Topics) collectRelated(item.Topics);
              else if (item?.Text) related.push(item);
            });
            collectRelated(ddg?.RelatedTopics);
            const wikiItems = wiki?.query?.search || [];

            let html = '';
            if (answer) {
              html += `<section class="openx-browser-answer"><div class="openx-browser-badge">INSTANT ANSWER</div><h2>${esc(ddg?.Heading || q)}</h2><p>${esc(answer)}</p>${answerSource ? `<div class="openx-browser-source">${linkify(answerSource)}</div>` : ''}</section>`;
            }

            if (related.length) {
              html += `<section class="openx-browser-section"><h3>Related results</h3>`;
              related.slice(0, 6).forEach(item => {
                html += `<article class="openx-browser-result-card"><p>${esc(item.Text)}</p>${item.FirstURL ? linkify(item.FirstURL) : ''}</article>`;
              });
              html += `</section>`;
            }

            if (wikiItems.length) {
              html += `<section class="openx-browser-section"><h3>Knowledge results</h3>`;
              wikiItems.forEach(item => {
                const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`;
                html += `<article class="openx-browser-result-card"><h4>${esc(item.title)}</h4><p>${item.snippet || 'Open this result for more information.'}</p>${linkify(url)}</article>`;
              });
              html += `</section>`;
            }

            if (!html) {
              html = `<div class="openx-browser-empty"><div>🔎</div><h2>No in-app answer found</h2><p>Try a more specific search. The OpenX Browser keeps search answers inside the Smartboard whenever a public answer source is available.</p></div>`;
            }
            results.innerHTML = html;
            status.textContent = `Results for: ${q}`;
          }

          panel.querySelector('form').addEventListener('submit', (e) => {
            e.preventDefault();
            searchInsideOpenX(input.value);
          });
          return panel;
        }

        function openBrowser() {
          const panel = createBrowserPanel();
          panel.classList.add('show');
          const input = panel.querySelector('input');
          setTimeout(() => input.focus(), 0);
        }

        function performAction(key) {
          if (allTools.has(key)) {
            selectRealTool(key);
            return;
          }

          if (key === 'delete') {
            // Instant Delete always clears the ENTIRE current page in one tap.
            if (shapes.length > 0) {
              shapes = [];
              selectedShapes = [];
              lassoBox = null;
              isDragging = false;
              isResizing = false;
              resizeShape = null;
              selectionResizeState = null;
              selectionMenu.style.display = 'none';
              saveState();
              redrawBoard();
            }
            currentTool = 'select';
            return;
          }

          if (key === 'sticky') {
            document.getElementById('moreSticky')?.click();
            return;
          }

          if (key === 'page') {
            document.getElementById('btnAddPage')?.click();
            return;
          }

          if (key === 'mindmap') {
            // The Mind Map button is converted to data-openx-mindmap during initialization.
            document.querySelector('[data-openx-mindmap]')?.click();
            return;
          }

          if (key === 'settings') {
            openSettings();
            return;
          }

          if (key === 'browser') {
            openBrowser();
          }
        }

        function renderMenu() {
          // Completely remove the previous level before showing the new submenu.
          ring.classList.add('hidden');
          ring.replaceChildren();
          const items = menus[level] || menus.root;
          const radius = level === 'root' ? 122 : 112;

          items.forEach((item, i) => {
            const angle = -Math.PI / 2 + (Math.PI * 2 * i / items.length);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'openx-instant-item';
            if (level === 'stylus') b.classList.add('openx-instant-stylus-item');
            b.style.setProperty('--pos', `translate(${x}px,${y}px)`);
            // Use the exact artwork from the main Stylus palette.
            // We clone the real DOM node so Instant and Stylus never drift apart visually.
            if (level === 'stylus') {
              const sourceArt = document.querySelector(
                `.openx-stylus-tool[data-openx-tool="${item[2]}"] .openx-tool-art`
              );
              if (sourceArt) {
                const art = sourceArt.cloneNode(true);
                art.classList.add('openx-instant-art');
                art.setAttribute('aria-hidden', 'true');
                b.appendChild(art);
              } else {
                const fallback = document.createElement('i');
                fallback.textContent = item[0];
                b.appendChild(fallback);
              }
            } else {
              const icon = document.createElement('i');
              icon.textContent = item[0];
              b.appendChild(icon);
            }

            const label = document.createElement('span');
            label.textContent = item[1];
            b.appendChild(label);

            b.addEventListener('pointerdown', e => e.stopPropagation());
            b.addEventListener('click', e => {
              e.preventDefault();
              e.stopPropagation();

              if (item[2] === 'stylus' || item[2] === 'shapes') {
                level = item[2];
                renderMenu();
                return;
              }

              performAction(item[2]);
              if (item[2] !== 'settings' && item[2] !== 'browser') closeMenu();
            });

            ring.appendChild(b);
          });

          if (level !== 'root') {
            const back = document.createElement('button');
            back.type = 'button';
            back.className = 'openx-instant-item openx-instant-back';
            back.style.setProperty('--pos', 'translate(0px,0px)');
            back.innerHTML = '<i>↩</i><span>Back</span>';
            back.addEventListener('click', e => {
              e.preventDefault();
              e.stopPropagation();
              level = 'root';
              renderMenu();
            });
            ring.appendChild(back);
          }

          ring.classList.remove('hidden');
          core.classList.add('open');
        }

        core.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          if (moved) {
            moved = false;
            return;
          }
          closeFloatingPanels();
          if (ring.classList.contains('hidden')) {
            level = 'root';
            renderMenu(); // Ye class 'open' add karta hai
            
            // Menu open hote hi usko safe canvas bounds mein slide karne ke liye:
            const c = currentCenter();
            clampPosition(c.x, c.y); 
          } else {
            closeMenu(); // Ye class 'open' hata deta hai
            
            // Menu close hone par normal boundaries waapas set karne ke liye:
            const c = currentCenter();
            clampPosition(c.x, c.y);
          }
        });

        let activePointerId = null;
        core.addEventListener('pointerdown', e => {
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          dragging = true;
          moved = false;
          activePointerId = e.pointerId;
          sx = e.clientX;
          sy = e.clientY;
          const c = currentCenter();
          bx = c.x;
          by = c.y;
          core.setPointerCapture?.(e.pointerId);
          // Keep the menu state for the click toggle: first click opens, second click closes.
        });

        function moveInstantHub(e) {
          if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (Math.hypot(dx, dy) > 4) moved = true;
          if (moved) clampPosition(bx + dx, by + dy);
        }
        core.addEventListener('pointermove', moveInstantHub);
        window.addEventListener('pointermove', moveInstantHub, { passive: false });

        function endDrag(e) {
          if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
          dragging = false;
          activePointerId = null;
          try { core.releasePointerCapture?.(e.pointerId); } catch (_) {}
          // Keep the moved flag through the synthetic click so dragging never opens the menu.
          if (moved) setTimeout(() => { moved = false; }, 0);
        }
        core.addEventListener('pointerup', endDrag);
        core.addEventListener('pointercancel', endDrag);
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);

        document.addEventListener('pointerdown', e => {
          if (!host.contains(e.target) &&
              !document.getElementById('openxInstantSettings')?.contains(e.target) &&
              !document.getElementById('openxInstantBrowser')?.contains(e.target)) {
            closeMenu();
          }
        });

        window.addEventListener('resize', () => {
          const c = currentCenter();
          clampPosition(c.x, c.y);
        });
        // Start on the left side; the old center startup position is removed.
        clampPosition(66, window.innerHeight * 0.5);
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initInstant, { once: true });
      } else {
        initInstant();
      }
    })();

    // ===== GLOBAL ACTION BUTTON HIGHLIGHTER =====
    document.addEventListener("DOMContentLoaded", () => {
        // Aapke saare tools aur action buttons ki list
        const allBoardButtons = [
            'btnOpenProfile', 'btnMainMenu', 'btnAppExit', 
            'btnSelect', 'btnStylusGroup', 'btnShapesGroup', 'btnEraserMenu', 
            'btnGeometryTools', 'btnOpenSimulations', 
            'btnUndo', 'btnRedo', 'btnEBooksDuplicate', 'btnMore', 
            'btnPrevPage', 'btnNextPage', 'btnAddPage'
        ];

        allBoardButtons.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                // Click (pointerdown) hone par ye logic chalega
                btn.addEventListener('pointerdown', () => {
                    
                    // 1. Pehle list mein maujood saare buttons se 'active' background hatao
                    allBoardButtons.forEach(btnId => {
                        const b = document.getElementById(btnId);
                        if (b) b.classList.remove('active');
                    });
                    
                    // 2. Ab sirf usi button par 'active' lagao jispar aapne click kiya hai
                    btn.classList.add('active');
                });
            }
        });
    });

// =========================================================
// OPENX LOWER TOOLBAR HIDE / SHOW CONTROL
// Button sits between the left and center bottom palettes.
// =========================================================
(() => {
  function initOpenXToolbarToggle() {
    const toggle = document.getElementById('btnHideToolbar');
    const leftToolbar = document.querySelector('.toolbar-profile-left');
    const centerToolbar = document.querySelector('.toolbar-bottom');
    const rightToolbar = document.querySelector('.toolbar-right');

    if (!toggle || !leftToolbar || !centerToolbar || !rightToolbar) return;

    const icon = toggle.querySelector('.openx-toolbar-toggle-icon svg');
    let lastLeft = null;

    const positionToggle = () => {
      // Keep the toggle at its last valid position while palettes are hidden.
      if (document.body.classList.contains('openx-toolbar-hidden')) return;

      const leftRect = leftToolbar.getBoundingClientRect();
      const centerRect = centerToolbar.getBoundingClientRect();
      const buttonWidth = toggle.getBoundingClientRect().width || 44;

      // Keep the toggle very close to the center toolbar without touching it.
      const gap = 1.5;
      let left = centerRect.left - buttonWidth - gap;
      left = Math.max(
        4,
        Math.min(window.innerWidth - buttonWidth - 4, left)
      );

      lastLeft = left;
      toggle.style.left = `${left}px`;
    };

    const setState = (hidden) => {
      document.body.classList.toggle('openx-toolbar-hidden', hidden);

      toggle.setAttribute('aria-expanded', hidden ? 'false' : 'true');
      toggle.setAttribute(
        'aria-label',
        hidden ? 'Show lower toolbar' : 'Hide lower toolbar'
      );
      toggle.title = hidden ? 'Show Toolbar' : 'Hide Toolbar';

      if (icon) {
        icon.style.transform = hidden ? 'rotate(180deg)' : 'rotate(0deg)';
      }

      // When showing again, wait for the slide animation/layout to settle.
      if (!hidden) {
        requestAnimationFrame(() => {
          requestAnimationFrame(positionToggle);
        });
      } else if (lastLeft !== null) {
        toggle.style.left = `${lastLeft}px`;
      }
    };

    toggle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const hidden = document.body.classList.contains('openx-toolbar-hidden');
      setState(!hidden);
    }, true);

    window.addEventListener('resize', positionToggle, { passive: true });

    window.addEventListener(
      'orientationchange',
      () => setTimeout(positionToggle, 50),
      { passive: true }
    );

    requestAnimationFrame(() => {
      requestAnimationFrame(positionToggle);
    });

    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        if (!document.body.classList.contains('openx-toolbar-hidden')) {
          positionToggle();
        }
      });

      ro.observe(leftToolbar);
      ro.observe(centerToolbar);
      ro.observe(rightToolbar);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      initOpenXToolbarToggle,
      { once: true }
    );
  } else {
    initOpenXToolbarToggle();
  }
})();



/* ================================================================
   OPENX SMARTBOARD — UI FIX PATCH (2026-10-07)
   ================================================================ */
(() => {
  const hide = (id) => document.getElementById(id)?.classList.add('hidden');
  const hideAllPalettes = () => {
    ['stylus-popover','openxStylusModal','shapes-popover','eraser-popover','size-popover','color-popover',
     'exportDropdownMenu','moreDropdownMenu','geometryToolsDropdownMenu'].forEach(hide);
  };

  // Guarantee that opening one toolbar palette closes every other palette first.
  const paletteButtons = [
    ['btnStylusGroup','stylus-popover'],
    ['btnShapesGroup','shapes-popover'],
    ['btnEraserMenu','eraser-popover'],
    ['btnMore','moreDropdownMenu'],
    ['btnGeometryTools','geometryToolsDropdownMenu']
  ];
  paletteButtons.forEach(([buttonId, paletteId]) => {
    const btn = document.getElementById(buttonId);
    if (!btn) return;
    btn.addEventListener('pointerdown', () => {
      hideAllPalettes();
    }, true);
  });

  // Legacy handlers may open a palette after the capture handler. Keep all palettes exclusive.
  const paletteIds = ['stylus-popover','openxStylusModal','shapes-popover','eraser-popover','size-popover','color-popover'];
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type !== 'attributes' || m.attributeName !== 'class') continue;
      const el = m.target;
      if (!(el instanceof HTMLElement) || !paletteIds.includes(el.id) || el.classList.contains('hidden')) continue;
      paletteIds.forEach(id => { if (id !== el.id) hide(id); });
      break;
    }
  });
  paletteIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el, {attributes:true, attributeFilter:['class']});
  });

  // Shape color picker: clicking it must not be treated as an outside click.
  const shapeColorWrapper = document.querySelector('.shape-color-wrapper');
  const shapeColorPicker = document.getElementById('colorPicker');
  [shapeColorWrapper, shapeColorPicker].forEach(el => {
    if (!el) return;
    el.addEventListener('pointerdown', e => e.stopPropagation(), true);
    el.addEventListener('click', e => e.stopPropagation(), true);
  });
  shapeColorPicker?.addEventListener('input', () => {
    document.getElementById('shapes-popover')?.classList.remove('hidden');
  });
  shapeColorPicker?.addEventListener('change', () => {
    document.getElementById('shapes-popover')?.classList.remove('hidden');
  });

  // Open e-Books (PDFs) in the app's right-side canvas viewer via pdf.js (no iframe — avoids X-Frame-Options blocks).
  const ebookViewer = document.getElementById('openxEbookViewer');
  const ebookCanvas = document.getElementById('openxEbookCanvas');
  const ebookCtx = ebookCanvas ? ebookCanvas.getContext('2d') : null;
  const ebookPageInfo = document.getElementById('openxEbookPageInfo');
  const ebookPrev = document.getElementById('openxEbookPrev');
  const ebookNext = document.getElementById('openxEbookNext');
  const ebookUrl = document.getElementById('openxEbookUrl');
  const ebookLoad = document.getElementById('openxEbookLoad');
  const ebookClose = document.getElementById('openxEbookClose');

  let ebookPdfDoc = null;
  let ebookPageNum = 1;
  let ebookTotalPages = 0;
  const ebookScale = 1.4;

  // Point pdf.js at its worker (CDN).
  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  async function renderEbookPage(pageNum) {
    if (!ebookPdfDoc || !ebookCanvas || !ebookCtx) return;
    const page = await ebookPdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: ebookScale });
    ebookCanvas.width = viewport.width;
    ebookCanvas.height = viewport.height;
    await page.render({ canvasContext: ebookCtx, viewport: viewport }).promise;
    ebookPageNum = pageNum;
    if (ebookPageInfo) ebookPageInfo.textContent = `page ${pageNum} of ${ebookTotalPages}`;
    if (ebookPrev) ebookPrev.disabled = pageNum <= 1;
    if (ebookNext) ebookNext.disabled = pageNum >= ebookTotalPages;
  }

  async function loadEbook(url) {
    if (!pdfjsLib || !url) return;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuffer = await res.arrayBuffer();
      ebookPdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
      ebookTotalPages = ebookPdfDoc.numPages;
      ebookPageNum = 1;
      await renderEbookPage(1);
      openEbookViewer();
    } catch (err) {
      alert('Failed to load PDF: ' + err.message + '\n\nIf the site blocks cross-origin fetching, paste a direct PDF URL that allows CORS, or host the PDF yourself.');
    }
  }

  function openEbookViewer() {
    if (!ebookViewer) return;
    ebookViewer.classList.remove('hidden');
    if (!ebookPdfDoc && ebookUrl) loadEbook(ebookUrl.value.trim() || ebookUrl.placeholder);
  }
  function closeEbookViewer() {
    if (!ebookViewer) return;
    ebookViewer.classList.add('hidden');
    ebookPdfDoc = null;
    ebookPageNum = 1;
    ebookTotalPages = 0;
    if (ebookCanvas) { ebookCanvas.width = 0; ebookCanvas.height = 0; }
    if (ebookPageInfo) ebookPageInfo.textContent = 'page 0 of 0';
  }

  document.getElementById('btnEBooksDuplicate')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openEbookViewer();
  });

  ebookLoad?.addEventListener('click', () => {
    if (!ebookUrl) return;
    const url = ebookUrl.value.trim();
    if (!url) return;
    loadEbook(url);
  });

  ebookPrev?.addEventListener('click', () => {
    if (ebookPdfDoc && ebookPageNum > 1) renderEbookPage(ebookPageNum - 1);
  });
  ebookNext?.addEventListener('click', () => {
    if (ebookPdfDoc && ebookPageNum < ebookTotalPages) renderEbookPage(ebookPageNum + 1);
  });

  ebookClose?.addEventListener('click', closeEbookViewer);

  // Close the ebook viewer on Escape.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ebookViewer && !ebookViewer.classList.contains('hidden')) {
      closeEbookViewer();
    }
  });

  // Keep only the full-screen compass canvas click-through. The ruler and
  // protractor are actual interactive surfaces and must receive pointer input.
  const compassCanvas = document.getElementById('compassCanvas');
  if (compassCanvas) compassCanvas.style.pointerEvents = 'none';
  ['ruler-wrapper','protractor-container'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.style.pointerEvents = 'auto'; el.style.zIndex = '100030'; el.style.position = 'fixed'; }
  });

  const geometryMenu = document.getElementById('geometryToolsDropdownMenu');
  if (geometryMenu) geometryMenu.style.zIndex = '100020';
  document.querySelectorAll('.toolbar-container, .popover, .horizontal-popover, .dropdown-menu').forEach(el => {
    const z = parseInt(getComputedStyle(el).zIndex || '0', 10);
    if (!Number.isFinite(z) || z < 10000) el.style.zIndex = '10000';
  });
})();


/* OpenX browser zoom lock: prevent browser/page scaling everywhere. */
(() => {
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && ['+', '=', '-', '0', 'Add', 'Subtract'].includes(e.key)) {
      e.preventDefault(); e.stopPropagation();
    }
  }, { capture: true });
  document.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); e.stopPropagation(); }
  }, { passive: false, capture: true });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(type => {
    document.addEventListener(type, e => { e.preventDefault(); e.stopPropagation(); }, { passive: false, capture: true });
  });
})();


/* OPENX SMARTBOARD — consolidated functional fixes (2026-10-22) */
(() => {
  const $ = (id) => document.getElementById(id);
  const safeJson = (value) => JSON.stringify(value, (key, val) => key === 'imgObj' || key === 'videoObj' ? undefined : val, 2);
  const getPages = () => {
    try {
      if (typeof syncCurrentPage === 'function') syncCurrentPage();
      if (Array.isArray(window.pagesData)) return window.pagesData;
    } catch (_) {}
    try { if (typeof pagesData !== 'undefined' && Array.isArray(pagesData)) return pagesData; } catch (_) {}
    return [{shapes: (typeof shapes !== 'undefined' && Array.isArray(shapes)) ? shapes : []}];
  };
  function downloadBoard(filename, pages) {
    const blob = new Blob([safeJson({version:'1.2', savedAt:new Date().toISOString(), pages: pages.map(p=>({shapes:p.shapes||[]}))})], {type:'application/json'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href=url; a.download=filename.endsWith('.oxsb')?filename:filename+'.oxsb';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  // Provide the PDF target expected by the Export flyout even on builds where
  // the legacy hidden PDF button was removed from the HTML.
  if (!$('btnExportPDF')) {
    // The legacy PDF button is absent in this build. Create only its hidden
    // trigger, but route it through the SAME page picker used by PPT export.
    const pdfButton=document.createElement('button');
    pdfButton.id='btnExportPDF'; pdfButton.type='button'; pdfButton.hidden=true;
    pdfButton.setAttribute('aria-hidden','true'); document.body.appendChild(pdfButton);
    pdfButton.addEventListener('click',()=>{
      if (typeof openPagePicker !== 'function') {
        console.error('OpenX PDF export page picker is unavailable.');
        alert('PDF page selection is unavailable. Please reload OpenX Smartboard.');
        return;
      }
      openPagePicker((exportIndices)=>{
        try {
          if(!window.jspdf?.jsPDF){alert('PDF export library is unavailable. Please check your connection and try again.');return;}
          const loader=$('export-loader'); if(loader) loader.style.display='flex';
          const {jsPDF}=window.jspdf;
          const settings=typeof getOpenXExportSettings==='function' ? getOpenXExportSettings() : {scale:1.25,quality:0.96};
          const cssW=Math.max(1,window.innerWidth), cssH=Math.max(1,window.innerHeight), dpr=window.devicePixelRatio||1;
          let scale=Math.max(0.5,dpr*(settings.scale||1.25));
          if(cssW*scale>3840) scale=3840/cssW;
          const width=Math.max(1,Math.round(cssW*scale)), height=Math.max(1,Math.round(cssH*scale));
          const pdf=new jsPDF('landscape','px',[width,height]);
          const canvas=document.createElement('canvas'); canvas.width=width; canvas.height=height;
          const ctx=canvas.getContext('2d');
          exportIndices.forEach((pageIndex,step)=>{
            ctx.clearRect(0,0,width,height); ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,width,height);
            const page=(typeof pagesData!=='undefined' && pagesData[pageIndex]) || getPages()[pageIndex];
            if(page && typeof renderShapesToCanvas==='function') renderShapesToCanvas(ctx,page.shapes||[],scale,width,height);
            const data=canvas.toDataURL('image/jpeg',settings.quality||0.96);
            if(step>0) pdf.addPage([width,height],'landscape');
            pdf.addImage(data,'JPEG',0,0,width,height);
          });
          const name=$('exportFileNameInput')?.value?.trim() || 'openx-smartboard.pdf';
          pdf.save(name.toLowerCase().endsWith('.pdf')?name:name+'.pdf');
        } catch(err){console.error('PDF export failed',err);alert('PDF export failed. Please try again.');}
        finally { const loader=$('export-loader'); if(loader) loader.style.display='none'; }
      },'pdf');
    });
  }
  function customTextModal(title, placeholder, initial, onSubmit) {
    let modal = $('openxInputModal');
    if (!modal) {
      modal=document.createElement('div'); modal.id='openxInputModal'; modal.className='openx-fix-modal';
      modal.innerHTML='<div class="openx-fix-dialog" role="dialog" aria-modal="true"><h2 id="openxInputTitle"></h2><input id="openxInputValue" type="text" autocomplete="off"><div class="openx-fix-actions"><button type="button" id="openxInputCancel">Cancel</button><button type="button" id="openxInputConfirm">Continue</button></div></div>';
      document.body.appendChild(modal);
    }
    $('openxInputTitle').textContent=title; const input=$('openxInputValue'); input.placeholder=placeholder||''; input.value=initial||'';
    modal.classList.add('visible');
    const close=()=>{modal.classList.remove('visible');$('openxInputConfirm').onclick=null;input.onkeydown=null;};
    $('openxInputCancel').onclick=close;
    $('openxInputConfirm').onclick=()=>{const value=input.value.trim();if(!value){input.focus();return;}close();onSubmit(value);};
    input.onkeydown=e=>{if(e.key==='Enter')$('openxInputConfirm').click();if(e.key==='Escape')close();};
    setTimeout(()=>input.focus(),0);
  }
  window.openOpenXTextEntry = function(){
    customTextModal('Add text to board','Type your text…','',text=>{
      try {
        const list = typeof shapes !== 'undefined' ? shapes : null;
        if(!list) return;
        const size=(typeof toolSizes!=='undefined' && toolSizes.text)||3;
        const color=(typeof toolColors!=='undefined' && toolColors.text)||'#111827';
        list.push({tool:'text',text,x:Math.max(20,window.innerWidth/2-50),y:Math.max(30,window.innerHeight/2),color,size,w:Math.max(60,text.length*size*3),h:size*5});
        if(typeof saveState==='function')saveState(); if(typeof redrawBoard==='function')redrawBoard();
      } catch(err){console.error('Add Text failed',err);}
    });
  };
  // Replace menu actions so they no longer depend on hidden/legacy button listeners.
  const saveCurrent=$('btnSaveCurrentMenu'), saveAs=$('btnSaveAllMenu');
  if(saveCurrent){const b=saveCurrent.cloneNode(true);saveCurrent.replaceWith(b);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();$('mainMenuDropdown')?.classList.add('hidden');
    const pages=getPages(); let idx=0;try{idx=typeof currentPageIndex!=='undefined'?currentPageIndex:0;}catch(_){}
    const current=pages[Math.max(0,Math.min(idx,pages.length-1))]||pages[0];
    try{localStorage.setItem('openx_autosave_board',safeJson({version:'1.2',savedAt:new Date().toISOString(),pages}));}catch(err){console.warn('Local save unavailable',err);}
    customTextModal('Save board','File name','openx-smartboard',name=>downloadBoard(name,[current]));
  });}
  if(saveAs){const b=saveAs.cloneNode(true);saveAs.replaceWith(b);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();$('mainMenuDropdown')?.classList.add('hidden');
    const pages=getPages(); customTextModal('Save As','File name','openx-smartboard',name=>downloadBoard(name,pages));
  });}
  // Exclusive palette manager: selecting any other toolbar tool/palette closes
  // the stylus palette immediately; opening any palette closes all competing ones.
  const exclusivePaletteIds = [
    'stylus-popover','openxStylusModal','shapes-popover','eraser-popover','size-popover','color-popover',
    'moreDropdownMenu','geometryToolsDropdownMenu','exportDropdownMenu'
  ];
  const closeOtherPalettes = (keepId=null) => exclusivePaletteIds.forEach(id => {
    if(id!==keepId) $(id)?.classList.add('hidden');
  });
  const isInsidePalette = target => !!target.closest(exclusivePaletteIds.map(id=>'#'+id).join(',')) ||
    !!target.closest('.openx-stylus-modal, .openx-stylus-palette, .openx-main-menu-flyout');
  document.addEventListener('pointerdown',e=>{
    const target=e.target instanceof Element ? e.target : null;
    if(!target) return;
    // IMPORTANT: internal palette controls must be handled by their own handlers.
    // This listener runs in capture phase, before folder cards and 2D/3D tabs can
    // stop propagation. Do not close Shapes/More while interacting inside them.
    // Geometry dropdown tools must remain mounted/visible through pointerdown + click.
    // Without this guard, the generic toolbar-button selector below treats Scale,
    // Protractor and Compass as a request to close every palette. That hides their
    // parent dropdown during pointerdown, so the child click handlers never fire.
    if(target.closest('#geometryToolsDropdownMenu')) return;
    if(target.closest('#shapes-popover, #moreDropdownMenu')) return;
    if(target.closest('#stylus-popover, .openx-stylus-modal, .openx-stylus-palette')) return;
    const choosesAnotherTool = target.closest('#btnShapesGroup, #btnEraserMenu, #btnMore, #btnGeometryTools, .tool, [data-tool], [data-openx-palette], .toolbar-container button, .toolbar-container [role="button"], .popover-trigger');
    if(choosesAnotherTool) closeOtherPalettes();
    else if(!isInsidePalette(target)) $('stylus-popover')?.classList.add('hidden');
  }, true);
  // Covers palettes opened by legacy click handlers or programmatic class changes.
  const exclusiveObserver = new MutationObserver(mutations=>{
    for(const mutation of mutations){
      if(mutation.type!=='attributes' || mutation.attributeName!=='class') continue;
      const opened=mutation.target;
      if(!(opened instanceof HTMLElement) || !exclusivePaletteIds.includes(opened.id) || opened.classList.contains('hidden')) continue;
      closeOtherPalettes(opened.id);
    }
  });
  exclusivePaletteIds.forEach(id=>{const el=$(id); if(el) exclusiveObserver.observe(el,{attributes:true,attributeFilter:['class']});});
})();


// =========================================================
// OPENX PWA INSTALL APP (LOGIN + PROFILE)
// =========================================================
(() => {
  let deferredInstallPrompt = null;
  const loginBtn = document.getElementById('btnInstallAppLogin');
  const profileBtn = document.getElementById('btnInstallAppProfile');
  const statusText = document.getElementById('openxInstallStatusText');
  const buttons = [loginBtn, profileBtn].filter(Boolean);

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  function setInstallUI(state) {
    buttons.forEach(btn => {
      const label = btn.querySelector('[data-install-label]') || btn;
      if (state === 'installed') {
        label.textContent = '✓ App Installed';
        btn.disabled = true;
        btn.style.opacity = '0.65';
        btn.style.cursor = 'default';
      } else {
        label.textContent = btn === loginBtn ? 'Install OpenX App' : 'Install App';
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
      }
    });
    if (statusText && state === 'installed') {
      statusText.textContent = 'OpenX Smartboard is already installed on this device.';
    }
  }

  if (isStandalone()) setInstallUI('installed');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    setInstallUI('ready');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    setInstallUI('installed');
  });

  async function triggerInstall() {
    if (isStandalone()) return;
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        deferredInstallPrompt = null;
        setInstallUI('installed');
      }
    } else {
      alert('To install OpenX Smartboard, open your browser menu (⋮) and tap "Install app" or "Add to Home screen".');
    }
  }

  buttons.forEach(btn => btn.addEventListener('click', triggerInstall));
})();

// =========================================================
// AI JUNTA: PPT & PDF MAKER (OPENCLASE API - BESIDE CIRCLE & GO)
// =========================================================
(() => {
  function injectPptPdfButton() {
    const options = document.querySelector('#openx-ai-junta-palette .openx-ai-junta-options');
    if (!options || document.getElementById('openxAiPptPdfBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'openxAiPptPdfBtn';
    btn.type = 'button';
    btn.innerHTML = '<span>📊</span><b>PPT & PDF</b><small>AI MAKER</small>';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const palette = document.getElementById('openx-ai-junta-palette');
      if (palette) palette.style.display = 'none';
      openPptPdfModal();
    });

    const circleBtn = Array.from(options.children).find(el =>
      /circle/i.test(el.textContent || '') || /circle/i.test(el.id || '')
    );
    if (circleBtn) circleBtn.insertAdjacentElement('afterend', btn);
    else options.appendChild(btn);
  }

  const observer = new MutationObserver(injectPptPdfButton);
  observer.observe(document.body, { childList: true, subtree: true });
  injectPptPdfButton();

  function setStatus(msg, isError = false) {
    const el = document.getElementById('openxAiDocStatus');
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? '#f87171' : '#4ade80';
  }

  function switchTab(tab) {
    const pptView = document.getElementById('openx-ai-view-ppt');
    const pdfView = document.getElementById('openx-ai-view-pdf');
    const pptBtn = document.getElementById('openx-ai-tab-ppt');
    const pdfBtn = document.getElementById('openx-ai-tab-pdf');
    if (!pptView || !pdfView) return;

    const isPpt = tab === 'ppt';
    pptView.style.display = isPpt ? 'flex' : 'none';
    pdfView.style.display = isPpt ? 'none' : 'flex';
    pptBtn.style.background = isPpt ? '#ea580c' : '#111c2e';
    pptBtn.style.color = isPpt ? '#fff' : '#cbd5e1';
    pdfBtn.style.background = !isPpt ? '#2563eb' : '#111c2e';
    pdfBtn.style.color = !isPpt ? '#fff' : '#cbd5e1';
    setStatus('');
  }

  function triggerBlobDownload(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  }

  async function generatePPT() {
    const topicEl = document.getElementById('openx-ppt-topic');
    const slidesEl = document.getElementById('openx-ppt-slides');
    const btn = document.getElementById('openx-btn-gen-ppt');
    const topic = (topicEl?.value || '').trim();

    if (!topic) return setStatus('Please enter a presentation topic.', true);

    btn.disabled = true;
    btn.textContent = '⏳ Compiling Presentation...';
    setStatus('Generating PPT on server...');

    try {
      const response = await fetch('https://api.openclase.com/api/generate-ppt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, slideCount: parseInt(slidesEl?.value, 10) || 5 })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const blob = await response.blob();
      triggerBlobDownload(blob, `${topic.replace(/[^a-z0-9]/gi, '_')}.pptx`);
      setStatus('Presentation downloaded successfully!');
      if (topicEl) topicEl.value = '';
    } catch (err) {
      console.error('PPT generation error:', err);
      setStatus('Generation failed. Please try again.', true);
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ Generate & Download PPT';
    }
  }

  async function generatePDF() {
    const topicEl = document.getElementById('openx-pdf-topic');
    const instEl = document.getElementById('openx-pdf-instructions');
    const btn = document.getElementById('openx-btn-gen-pdf');
    const topic = (topicEl?.value || '').trim();
    const instructions = (instEl?.value || '').trim();

    if (!topic) return setStatus('Please enter a document topic.', true);

    btn.disabled = true;
    btn.textContent = '⏳ Compiling Document...';
    setStatus('Generating PDF on server...');

    try {
      const response = await fetch('https://api.openclase.com/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, instructions })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const blob = await response.blob();
      triggerBlobDownload(blob, `${topic.replace(/[^a-z0-9]/gi, '_')}.pdf`);
      setStatus('Document downloaded successfully!');
      if (topicEl) topicEl.value = '';
    } catch (err) {
      console.error('PDF generation error:', err);
      setStatus('Generation failed. Please try again.', true);
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ Generate & Download PDF';
    }
  }

  function ensureModal() {
    let overlay = document.getElementById('openxPptPdfModal');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'openxPptPdfModal';
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:2147483500;background:rgba(4,7,14,0.76);display:none;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
    overlay.innerHTML = `
      <div style="width:min(520px,95vw);background:#0b1220;color:#f8fafc;border:1px solid #26364d;border-radius:16px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,0.55);">
        <div style="padding:14px 18px;background:#0f1a2c;border-bottom:1px solid #26364d;display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:16px;">✦ AI Junta — PPT & PDF Maker</strong>
          <button id="closePptPdfModal" type="button" style="background:none;border:0;color:#94a3b8;font-size:26px;cursor:pointer;line-height:1;">×</button>
        </div>

        <div style="padding:16px 18px;display:flex;flex-direction:column;gap:14px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button id="openx-ai-tab-ppt" type="button" style="padding:10px;border:1px solid #334155;border-radius:10px;font-weight:700;cursor:pointer;">📊 PPT Maker</button>
            <button id="openx-ai-tab-pdf" type="button" style="padding:10px;border:1px solid #334155;border-radius:10px;font-weight:700;cursor:pointer;">📄 PDF Maker</button>
          </div>

          <div id="openx-ai-view-ppt" style="display:flex;flex-direction:column;gap:10px;">
            <input id="openx-ppt-topic" type="text" placeholder="Presentation topic (e.g., Newton's Laws of Motion)"
              style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #334155;background:#111c2e;color:#fff;font-size:14px;outline:none;" />
            <label style="font-size:13px;color:#cbd5e1;display:flex;justify-content:space-between;align-items:center;">
              Number of Slides:
              <input id="openx-ppt-slides" type="number" min="3" max="20" value="5"
                style="width:80px;padding:8px;border-radius:8px;border:1px solid #334155;background:#111c2e;color:#fff;text-align:center;" />
            </label>
            <button id="openx-btn-gen-ppt" type="button" style="width:100%;padding:12px;border:0;border-radius:10px;background:#ea580c;color:#fff;font-weight:700;font-size:14px;cursor:pointer;">
              ✨ Generate & Download PPT
            </button>
          </div>

          <div id="openx-ai-view-pdf" style="display:none;flex-direction:column;gap:10px;">
            <input id="openx-pdf-topic" type="text" placeholder="Document topic (e.g., Class 10 Acids, Bases and Salts Notes)"
              style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #334155;background:#111c2e;color:#fff;font-size:14px;outline:none;" />
            <textarea id="openx-pdf-instructions" rows="3" placeholder="Optional instructions (e.g., include 5 MCQs, summary table, diagrams...)"
              style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #334155;background:#111c2e;color:#fff;font-size:14px;outline:none;resize:vertical;"></textarea>
            <button id="openx-btn-gen-pdf" type="button" style="width:100%;padding:12px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;font-size:14px;cursor:pointer;">
              ✨ Generate & Download PDF
            </button>
          </div>

          <div id="openxAiDocStatus" style="font-size:13px;min-height:18px;text-align:center;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const close = () => { overlay.style.display = 'none'; };
    overlay.querySelector('#closePptPdfModal').onclick = close;
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    overlay.querySelector('#openx-ai-tab-ppt').onclick = () => switchTab('ppt');
    overlay.querySelector('#openx-ai-tab-pdf').onclick = () => switchTab('pdf');
    overlay.querySelector('#openx-btn-gen-ppt').onclick = generatePPT;
    overlay.querySelector('#openx-btn-gen-pdf').onclick = generatePDF;

    switchTab('ppt');
    return overlay;
  }

  function openPptPdfModal() {
    const overlay = ensureModal();
    overlay.style.display = 'flex';
    document.getElementById('openx-ppt-topic')?.focus();
  }
})();