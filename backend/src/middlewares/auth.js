import { auth, db } from '../config/firebase.js';

/**
 * Middleware to verify Firebase ID Tokens sent via Authorization header
 */
export const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Access token is missing or invalid. Use "Bearer <token>".'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    if (!auth) {
      // Fallback/Mock mode if Firebase is not configured yet
      console.warn('[Auth Middleware] Firebase Auth not initialized. Running mock verification...');
      req.user = { uid: 'mock-user-id', email: 'alumni-mock@xavier.edu', role: 'alumni' };
      return next();
    }

    const decodedToken = await auth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('[Auth Middleware] Token verification failed:', error.message);
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Token has expired or is invalid.'
    });
  }
};

/**
 * Middleware to ensure request comes from an authenticated Administrator
 */
export const requireAdmin = async (req, res, next) => {
  await requireAuth(req, res, async () => {
    try {
      if (!db) {
        // Fallback/Mock mode if Firestore is not configured yet
        console.warn('[Admin Middleware] Firestore not initialized. Running mock verification...');
        return next();
      }

      const userDoc = await db.collection('users').doc(req.user.uid).get();
      if (!userDoc.exists) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'User profile does not exist.'
        });
      }

      const userData = userDoc.data();
      if (userData.role !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Admin access required.'
        });
      }

      req.adminUser = userData;
      next();
    } catch (error) {
      console.error('[Admin Middleware] Error checking admin status:', error.message);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Could not verify admin status.'
      });
    }
  });
};
