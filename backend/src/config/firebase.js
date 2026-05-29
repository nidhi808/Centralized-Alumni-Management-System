import admin from 'firebase-admin';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

let app;

try {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json';
  const resolvedPath = path.resolve(serviceAccountPath);

  if (fs.existsSync(resolvedPath)) {
    console.log(`[Firebase Admin] Initializing using service account at: ${resolvedPath}`);
    const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
    app = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  } else {
    console.warn(
      `[Firebase Admin] WARNING: Service account key not found at "${resolvedPath}". ` +
      `Attempting to initialize using application default credentials or environment...`
    );
    app = admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID
    });
  }
} catch (error) {
  console.error('[Firebase Admin] Error during initialization:', error.message);
  console.warn('[Firebase Admin] Running in offline / uninitialized fallback mode.');
}

const db = app ? admin.firestore() : null;
const auth = app ? admin.auth() : null;

export { admin, db, auth };
