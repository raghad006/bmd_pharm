// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAeey59qsjDucPsEzf12MAH82gusH3_o-E",
  authDomain: "pharmacy-ceb09.firebaseapp.com",
  projectId: "pharmacy-ceb09",
  storageBucket: "pharmacy-ceb09.firebasestorage.app",
  messagingSenderId: "1071946866301",
  appId: "1:1071946866301:web:2162885f008fc75fc71b14",
  measurementId: "G-VTLZPB2K1S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
