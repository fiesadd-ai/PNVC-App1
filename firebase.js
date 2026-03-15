// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBzkO1VWMQF6QH_h79sNa81uyI-J1LZ4DE",
  authDomain: "pnvcapp1.firebaseapp.com",
  databaseURL:
    "https://pnvcapp1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pnvcapp1",
  storageBucket: "pnvcapp1.firebasestorage.app",
  messagingSenderId: "704961708432",
  appId: "1:704961708432:web:fdd8d6a19b704f96b27315",
  measurementId: "G-DC95Z5Q7B9",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const realtimeDb = getDatabase(app);
export default app;
