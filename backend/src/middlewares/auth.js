import { auth, db } from '../config/firebase.js';

const TRUSTED_ADMIN_EMAILS = new Set(
  [
    'alumniconnect28@gmail.com',
    '202404055.yashashreebss@student.xavier.ac.in',
    process.env.ADMIN_EMAIL,
  ]
    .filter(Boolean)
    .map((e) => e.trim().toLowerCase())
);

/**
 * Middleware to strictly verify Firebase ID Tokens sent via Authorization header.
 * Fails closed (401) in production and by default locally unless ALLOW_DEV_AUTH_BYPASS=true.
 */
export const requireAuth = async (req, res, next) => {
  const allowDevBypass =
    process.env.NODE_ENV === 'development' &&
    process.env.ALLOW_DEV_AUTH_BYPASS === 'true';

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    if (allowDevBypass) {
      req.user = {
        uid: 'dev-admin',
        email: process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com',
        role: 'admin',
        email_verified: true,
      };
      return next();
    }
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Access token is missing or invalid. Use "Authorization: Bearer <token>".',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    if (!auth) {
      return res.status(503).json({
        error: 'ServiceUnavailable',
        message: 'Authentication verification service is not initialized.',
      });
    }

    const decodedToken = await auth.verifyIdToken(token);
    req.user = decodedToken;
    return next();
  } catch (tokenErr) {
    console.warn('[Auth Middleware] Token verification failed:', tokenErr.message);
    if (allowDevBypass) {
      req.user = {
        uid: 'dev-admin',
        email: process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com',
        role: 'admin',
        email_verified: true,
      };
      return next();
    }
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Token has expired or is invalid.',
    });
  }
};

/**
 * Middleware to enforce verified Administrator access (fail-closed).
 */
export const requireAdmin = async (req, res, next) => {
  await requireAuth(req, res, async () => {
    try {
      const userEmail = (req.user?.email || '').trim().toLowerCase();

      // 1. Custom claim or dev opt-in
      if (req.user?.admin === true || req.user?.role === 'admin') {
        return next();
      }

      // 2. Trusted institutional admin email (verified identity)
      if (userEmail && TRUSTED_ADMIN_EMAILS.has(userEmail) && req.user?.email_verified !== false) {
        return next();
      }

      // 3. Authoritative Firestore user role lookup when Admin DB is available
      if (db && req.user?.uid) {
        const userDoc = await db.collection('users').doc(req.user.uid).get();
        if (userDoc.exists && userDoc.data()?.role === 'admin') {
          req.adminUser = userDoc.data();
          return next();
        }
      }

      return res.status(403).json({
        error: 'Forbidden',
        message: 'Administrator privileges are required for this action.',
      });
    } catch (error) {
      console.error('[Admin Middleware] Authorization verification failed:', error.message);
      return res.status(500).json({
        error: 'InternalServerError',
        message: 'Failed to verify administrator permissions.',
      });
    }
  });
};
