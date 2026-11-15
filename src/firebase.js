import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDtS5tiME2w5KeFWZzxLX61AEqHytGaL8s",
  authDomain: "agape-retreat.firebaseapp.com",
  projectId: "agape-retreat",
  storageBucket: "agape-retreat.firebasestorage.app",
  messagingSenderId: "837026977942",
  appId: "1:837026977942:web:c07e1b404da46b92ddcab7"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);