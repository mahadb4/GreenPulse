import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { initializeAuth, getAuth, Auth, browserLocalPersistence, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, Firestore } from "firebase/firestore";
import { Platform } from 'react-native';

// Firebase config — values are loaded from environment variables.
// Create a .env file in the project root with these EXPO_PUBLIC_ prefixed keys.
// See .env.example for the template.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || ""
};

// Initialize Firebase safely to avoid "already-initialized" errors during Fast Refresh
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

let auth: Auth;
try {
  if (Platform.OS === 'web') {
    auth = initializeAuth(app, {
      persistence: browserLocalPersistence
    });
  } else {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    let persistence;
    try {
      const fbAuth = require('firebase/auth');
      persistence = fbAuth.getReactNativePersistence ? fbAuth.getReactNativePersistence(AsyncStorage) : undefined;
    } catch (e) {
      console.warn('[firebase] Could not load react native persistence', e);
    }
    
    auth = initializeAuth(app, {
      persistence: persistence
    });
  }
} catch (error: any) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

export { auth };
export const db: Firestore = getFirestore(app);

// ---- Emulator configuration ----
// ONLY connect to emulators on web (localhost:8081 in browser).
// On a physical phone, "localhost" means the phone itself — not your PC —
// so emulator connections will fail and crash the app.
const g = global as any;
if (!g.__firebaseEmulatorsConnected && Platform.OS === 'web') {
  g.__firebaseEmulatorsConnected = true;
  try {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, 'localhost', 8080);
    console.log('[firebase] ✅ Connected to local emulators (web only)');
  } catch (e) {
    console.warn('[firebase] ⚠️ Could not connect to emulators:', e);
  }
}
