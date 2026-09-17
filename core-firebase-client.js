import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBo1BSDC-5om7ekOiljQ8EH7OTbfRU0dY4",
  authDomain: "openx-smartboard-352af.firebaseapp.com",
  databaseURL: "https://openx-smartboard-352af-default-rtdb.firebaseio.com",
  projectId: "openx-smartboard-352af",
  storageBucket: "openx-smartboard-352af.firebasestorage.app",
  messagingSenderId: "36487598722",
  appId: "1:36487598722:web:05fb94e4b789c415d99a9b",
  measurementId: "G-S9LQVHB153"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

window.OpenXFirebase = {
  app, auth, db, provider,
  signInWithPopup, onAuthStateChanged, signOut,
  collection, query, where, getDocs, doc, updateDoc, onSnapshot
};

export { app, auth, db, provider };
