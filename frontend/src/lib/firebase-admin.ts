import {
  cert,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";
import { isDemoMode } from "./demo-data";

let adminApp: App | null = null;
let adminDb: Firestore | null = null;
let adminAuth: Auth | null = null;
let adminStorage: Storage | null = null;

function getServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return null;
  }
}

export function isFirebaseAdminConfigured(): boolean {
  return !isDemoMode() && !!getServiceAccount();
}

export function getAdminApp(): App | null {
  if (isDemoMode()) return null;

  const serviceAccount = getServiceAccount();
  if (!serviceAccount) return null;

  if (!adminApp) {
    adminApp =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: cert(serviceAccount as ServiceAccount),
            storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
          });
  }
  return adminApp;
}

export function getAdminDb(): Firestore | null {
  const app = getAdminApp();
  if (!app) return null;
  if (!adminDb) adminDb = getFirestore(app);
  return adminDb;
}

export function getAdminAuth(): Auth | null {
  const app = getAdminApp();
  if (!app) return null;
  if (!adminAuth) adminAuth = getAuth(app);
  return adminAuth;
}

export function getAdminStorage(): Storage | null {
  const app = getAdminApp();
  if (!app) return null;
  if (!adminStorage) adminStorage = getStorage(app);
  return adminStorage;
}

/**
 * Vérifie le jeton Firebase Auth d'un professeur connecté.
 */
export async function verifyTeacherToken(
  authHeader: string | null,
): Promise<boolean> {
  if (!authHeader?.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7);
  const auth = getAdminAuth();
  if (!auth) return false;
  try {
    await auth.verifyIdToken(token);
    return true;
  } catch {
    return false;
  }
}

/**
 * Vérifie qu'un élève appartient bien à la classe indiquée.
 */
export async function verifyStudentInClass(
  classCode: string,
  studentId: string,
): Promise<{ classId: string } | null> {
  const db = getAdminDb();
  if (!db) return null;

  const normalized = classCode.trim().toUpperCase();
  const classesSnap = await db
    .collection("classes")
    .where("code", "==", normalized)
    .limit(1)
    .get();

  if (classesSnap.empty) return null;
  const classId = classesSnap.docs[0].id;

  const studentDoc = await db.collection("students").doc(studentId).get();
  if (!studentDoc.exists || studentDoc.data()?.classId !== classId) {
    return null;
  }

  return { classId };
}
