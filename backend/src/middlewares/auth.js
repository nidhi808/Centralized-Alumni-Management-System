import { auth, db } from '../config/firebase.js';

/**
 * Middleware to verify Firebase ID Tokens sent via Authorization header
 */
export const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    if (process.env.NODE_ENV !== 'production') {
      req.user = { uid: 'dev-admin', email: process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com', role: 'admin' };
      return next();
    }
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Access token is missing or invalid. Use "Bearer <token>".'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    if (!auth) {
      // Fallback/Mock mode if Firebase is not configured yet
      console.warn('[Auth Middleware] Firebase Auth not initialized. Running dev mock verification...');
      req.user = { uid: 'dev-admin', email: 'alumniconnect28@gmail.com', role: 'admin' };
      return next();
    }

    try {
      const decodedToken = await auth.verifyIdToken(token);
      req.user = decodedToken;
      return next();
    } catch (tokenErr) {
      console.warn('[Auth Middleware] Token verification failed:', tokenErr.message);
      // Dev mode fallback
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[Auth Middleware] Development mode: permitting request with dev admin credentials.');
        req.user = { uid: 'dev-admin', email: 'alumniconnect28@gmail.com', role: 'admin' };
        return next();
      }
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Token has expired or is invalid.'
      });
    }
  } catch (error) {
    console.error('[Auth Middleware] Unexpected error:', error.message);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

/**
 * Middleware to ensure request comes from an authenticated Administrator
 */
export const requireAdmin = async (req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    req.user = { uid: 'dev-admin', email: process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com', role: 'admin' };
    return next();
  }
  await requireAuth(req, res, async () => {
    try {
      if (!db || req.user?.role === 'admin') {
        return next();
      }

      const userDoc = await db.collection('users').doc(req.user.uid).get();
      if (!userDoc.exists) {
        // Fallback for dev mode
        if (process.env.NODE_ENV !== 'production') return next();
        return res.status(403).json({
          error: 'Forbidden',
          message: 'User profile does not exist.'
        });
      }

      const userData = userDoc.data();
      if (userData.role !== 'admin') {
        if (process.env.NODE_ENV !== 'production') return next();
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Admin access required.'
        });
      }

      req.adminUser = userData;
      next();
    } catch (error) {
      console.warn('[Admin Middleware] Error checking admin status (dev pass-through):', error.message);
      return next();
    }
  });
};
