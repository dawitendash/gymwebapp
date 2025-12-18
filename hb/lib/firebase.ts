import { getAnalytics, isSupported } from "firebase/analytics";
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Use environment variables if available, otherwise use hardcoded values
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyA8nZxf1lgr0W3pa2KXMUOXz4gWKQN0J3g",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "hb-gym.firebaseapp.com",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "hb-gym",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "hb-gym.appspot.com",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "15846616342",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:15846616342:web:7012c7f1b2d3113cd17437",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-494VC6EJGP"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
let analytics;

// Initialize Analytics only in browser
if (typeof window !== "undefined") {
    isSupported().then((ok: boolean) => {
        if (ok) analytics = getAnalytics(app);
    });
}

export { analytics, app, auth, db };

