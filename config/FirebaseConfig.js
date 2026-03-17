// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: "application-2768b.firebaseapp.com",
  projectId: "application-2768b",
  storageBucket: "application-2768b.firebasestorage.app",
  messagingSenderId: "135495327253",
  appId: "1:135495327253:web:ff275e6b4803f4cd61b81c",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
