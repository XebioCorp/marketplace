// Firebase Admin SDK (for server-side API routes only)
// Lazy initialization — only creates the app when actually called
import { initializeApp, getApps, cert, type ServiceAccount, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";

let _adminApp: App | null = null;

function getAdminApp(): App {
  if (_adminApp) return _adminApp;

  if (getApps().length > 0) {
    _adminApp = getApps()[0];
    return _adminApp;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    console.warn("⚠️ Firebase Admin SDK: Missing credentials. Server-side features will be unavailable.");
    // Return a dummy app that will fail gracefully
    _adminApp = initializeApp({ projectId: "demo-project" });
    return _adminApp;
  }

  const serviceAccount: ServiceAccount = {
    projectId,
    clientEmail,
    privateKey,
  };

  _adminApp = initializeApp({ credential: cert(serviceAccount) });
  return _adminApp;
}

// Lazy getters — only initialize when actually used
export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}

export function getAdminStorage(): Storage {
  return getStorage(getAdminApp());
}

// Convenience aliases
export const adminAuth = { get: getAdminAuth };
export const adminDb = { get: getAdminDb };
export const adminStorage = { get: getAdminStorage };
