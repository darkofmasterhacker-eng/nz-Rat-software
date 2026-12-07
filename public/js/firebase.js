// NZ RAT Software - Firebase Init
// Developer: Nawab Zada Hacker ☠️🦅

const firebaseConfig = {
  apiKey: "AIzaSyAyngcSM5yicXW5qMzhRPCENdUSKVLCprE",
  authDomain: "nz-rat-software.firebaseapp.com",
  databaseURL: "https://nz-rat-software-default-rtdb.firebaseio.com",
  projectId: "nz-rat-software",
  storageBucket: "nz-rat-software.firebasestorage.app",
  messagingSenderId: "111220655565",
  appId: "1:111220655565:web:af70cbdb56561180d23084",
  measurementId: "G-GL8M9DLLPL"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();
