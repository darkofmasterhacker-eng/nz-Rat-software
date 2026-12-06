// ============================================================
// NZ RAT - Firebase Configuration
// Developer: Nawab Zada Hacker ☠️🦅
// Project: nz-rat
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyDgLC3Rrd6yS1_KzRiGd1jBdfoI53l4U0w",
  authDomain: "nz-rat.firebaseapp.com",
  databaseURL: "https://nz-rat-default-rtdb.firebaseio.com",
  projectId: "nz-rat",
  storageBucket: "nz-rat.firebasestorage.app",
  messagingSenderId: "144293885333",
  appId: "1:144293885333:web:b6f01b7b8d551263b4729c",
  measurementId: "G-ZX6W6L5RZH"
};

// Initialize Firebase (compat SDK)
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();
// Storage NOT used - all data via Realtime Database

function getCurrentUser() {
  return auth.currentUser;
}
