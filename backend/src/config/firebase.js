import admin from 'firebase-admin';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

let app;
let hasAdminCredentials = false;

try {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json';
  const resolvedPath = path.resolve(serviceAccountPath);

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    console.log('[Firebase Admin] Initializing using FIREBASE_SERVICE_ACCOUNT_JSON env variable.');
    const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON.trim().startsWith('{')
      ? process.env.FIREBASE_SERVICE_ACCOUNT_JSON
      : Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_JSON, 'base64').toString('utf8');
    const serviceAccount = JSON.parse(rawJson);
    app = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    hasAdminCredentials = true;
  } else if (fs.existsSync(resolvedPath)) {
    console.log(`[Firebase Admin] Initializing using service account at: ${resolvedPath}`);
    const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
    app = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    hasAdminCredentials = true;
  } else {
    console.warn(
      `[Firebase Admin] Service account key not found at "${resolvedPath}". ` +
      `Initializing ID-token verification mode with projectId only (Firestore Admin writes require service account).`
    );
    app = admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || 'alumniconnect-55eb6'
    });
  }
} catch (error) {
  console.error('[Firebase Admin] Error during initialization:', error.message);
}

const db = app && hasAdminCredentials ? admin.firestore() : null;
const auth = app ? admin.auth() : null;

export { admin, db, auth, hasAdminCredentials };
