// OpenX Smartboard — no-auth runtime state
// Keeps the non-auth portions of the original app.js compatible without Firebase Auth.
let currentUser = null;
let currentLicenseDoc = null;
let keyUnsubscribeListener = null;
const auth = null;
const signOut = () => Promise.resolve();
