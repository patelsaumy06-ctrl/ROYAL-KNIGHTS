// src/firebase.js (Initialized securely via GitHub Repository Secrets)
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_AUTH_DOMAIN || "",
  databaseURL: import.meta.env.VITE_DATABASE_URL || "",
  projectId: import.meta.env.VITE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_APP_ID || "",
  measurementId: import.meta.env.VITE_MEASUREMENT_ID || "",
};

// Prevent duplicate app initialization (e.g. hot-reload)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Analytics only works in browser environments — skip in SSR / Node
const configured = !!(firebaseConfig.apiKey && firebaseConfig.projectId);
if (configured && firebaseConfig.measurementId) {
  isSupported().then(yes => { if (yes) getAnalytics(app); });
}

export const auth = configured ? getAuth(app) : null;
export const db = configured ? getFirestore(app) : null;
export const storage = configured ? getStorage(app) : null;

export default app;
