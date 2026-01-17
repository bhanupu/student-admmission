import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCAb6nyrP5KDP_cKGgj6YVTMiAOFezS3ok",
  authDomain: "coaching-center-system.firebaseapp.com",
  projectId: "coaching-center-system",
  storageBucket: "coaching-center-system.firebasestorage.app",
  messagingSenderId: "45426315615",
  appId: "1:45426315615:web:d6aa5c33acb8a37ed5a6ea"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore (Database)
export const db = getFirestore(app);