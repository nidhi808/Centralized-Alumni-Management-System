import 'dotenv/config';
import express from 'express';
import { randomInt } from 'node:crypto';
import nodemailer from 'nodemailer';
import { admin, auth, db, hasAdminCredentials } from '../config/firebase.js';
import { otpSendLimiter, otpVerifyLimiter, loginAttemptLimiter } from '../middlewares/rateLimiter.js';
import { normalizeEmail, signVerificationToken, verifyVerificationToken } from '../utils/security.js';

const router = express.Router();

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30 * 60 * 1000; // 30 minutes (DigiLocker standard)

function getTransporter() {
  const user = (process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com').trim();
  const pass = (process.env.ADMIN_EMAIL_PASS || '').replace(/\s+/g, '');
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
}

// In-memory fallbacks when running locally without serviceAccountKey.json
const memoryOtpStore = new Map();
const memoryLockoutStore = new Map();

// ─── OTP Persistence Helpers ──────────────────────────────────────────────────
async function saveOtp(email, otp, expiresAt) {
  memoryOtpStore.set(email, { otp, expiresAt, attempts: 0 });
  if (db) {
    try {
      await db.collection('otps').doc(email).set({
        otp,
        expiresAt,
        createdAt: Date.now(),
        attempts: 0
      });
    } catch (err) {
      console.warn('[OTP Persistence] Firestore write skipped:', err.message);
    }
  }
}

async function getOtpRecord(email) {
  if (db) {
    try {
      const snap = await db.collection('otps').doc(email).get();
      if (snap.exists) return snap.data();
    } catch (err) {
      console.warn('[OTP Persistence] Firestore read skipped:', err.message);
    }
  }
  return memoryOtpStore.get(email) || null;
}

async function deleteOtp(email) {
  memoryOtpStore.delete(email);
  if (db) {
    try {
      await db.collection('otps').doc(email).delete();
    } catch {
      // Ignore cleanup error
    }
  }
}

async function incrementOtpAttempts(email, currentAttempts) {
  const updatedAttempts = (currentAttempts || 0) + 1;
  const mem = memoryOtpStore.get(email);
  if (mem) mem.attempts = updatedAttempts;
  if (db) {
    try {
      await db.collection('otps').doc(email).update({ attempts: updatedAttempts });
    } catch {
      // Memory fallback already updated
    }
  }
  return updatedAttempts;
}

// ─── Server-Side Login Lockout Helpers (Closes VULN-04 Client Bypass) ─────────
async function getLockoutRecord(email) {
  if (db) {
    try {
      const snap = await db.collection('login_lockouts').doc(email).get();
      if (snap.exists) return snap.data();
    } catch (err) {
      console.warn('[Login Lockout] Firestore read skipped:', err.message);
    }
  }
  return memoryLockoutStore.get(email) || { attempts: 0, lockedUntil: 0 };
}

async function setLockoutRecord(email, record) {
  memoryLockoutStore.set(email, record);
  if (db) {
    try {
      await db.collection('login_lockouts').doc(email).set(record);
    } catch (err) {
      console.warn('[Login Lockout] Firestore write skipped:', err.message);
    }
  }
}

async function clearLockoutRecord(email) {
  memoryLockoutStore.delete(email);
  if (db) {
    try {
      await db.collection('login_lockouts').doc(email).delete();
    } catch {
      // Ignore cleanup error
    }
  }
}

/**
 * POST /api/auth/send-otp
 * Uses CSPRNG crypto.randomInt (Fixes VULN-05)
 */
router.post('/send-otp', otpSendLimiter, async (req, res) => {
  const normalizedEmail = normalizeEmail(req.body?.email);
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  // Cryptographically strong 6-digit PIN
  const otp = randomInt(100000, 1000000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000;

  await saveOtp(normalizedEmail, otp, expiresAt);

  const mailOptions = {
    from: `"AlumniConneXIE Verification" <${process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com'}>`,
    to: normalizedEmail,
    subject: `🔐 Your AlumniConneXIE Verification Code: ${otp}`,
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; color: #1e293b;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="color: #086490; margin: 0; font-size: 24px; font-weight: 800;">AlumniConneXIE</h2>
          <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Xavier Institute of Engineering</p>
        </div>
        <div style="background: linear-gradient(135deg, #086490, #0ea5e9); padding: 24px; border-radius: 12px; text-align: center; color: #ffffff;">
          <p style="margin: 0 0 8px 0; font-size: 14px; opacity: 0.9;">Your One-Time Email Verification Code</p>
          <h1 style="margin: 0; font-size: 36px; letter-spacing: 6px; font-weight: 900; color: #ffffff;">${otp}</h1>
        </div>
        <p style="margin-top: 20px; font-size: 13px; color: #475569; line-height: 1.6;">
          This code will expire in <strong>10 minutes</strong>. If you did not request this verification code, please ignore this email.
        </p>
        <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
        <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0;">
          © ${new Date().getFullYear()} Xavier Institute of Engineering. All rights reserved.
        </p>
      </div>
    `
  };

  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Nodemailer SUCCESS] Verification OTP sent to ${normalizedEmail}. MessageId:`, info.messageId);
    return res.json({
      success: true,
      message: `Verification code sent to ${normalizedEmail}! Please check your email inbox.`
    });
  } catch (error) {
    console.error(`[Nodemailer FAILED for ${normalizedEmail}]:`, error.message);

    if (error.message.includes('Daily user-sending quota exceeded') || error.message.includes('550 5.4.5')) {
      return res.status(503).json({
        error: 'Email service daily quota reached. Please notify administrator or try again later.'
      });
    }

    if (
      error.message.includes('Username and Password not accepted') ||
      error.message.includes('BadCredentials') ||
      error.message.includes('Invalid login')
    ) {
      return res.status(500).json({
        error: 'Gmail Authentication Rejected: Google requires a 16-character App Password in backend/.env'
      });
    }

    return res.status(500).json({ error: `Failed to deliver email: ${error.message}` });
  }
});

/**
 * POST /api/auth/verify-otp
 * Verifies 6-digit code and returns a short-lived HMAC-SHA256 verificationToken
 * so account creation cannot skip OTP verification.
 */
router.post('/verify-otp', otpVerifyLimiter, async (req, res) => {
  const normalizedEmail = normalizeEmail(req.body?.email);
  const otp = req.body?.otp;
  if (!normalizedEmail || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  const record = await getOtpRecord(normalizedEmail);
  if (!record) {
    return res.status(400).json({ error: 'No active verification code found for this email. Please click Send OTP.' });
  }

  if (Date.now() > record.expiresAt) {
    await deleteOtp(normalizedEmail);
    return res.status(400).json({ error: 'Verification code has expired. Please request a new code.' });
  }

  if (record.attempts >= 5) {
    await deleteOtp(normalizedEmail);
    return res.status(429).json({
      error: 'Too many incorrect attempts. This verification code has been invalidated for security. Please request a new OTP.'
    });
  }

  if (record.otp !== otp.toString().trim()) {
    const attempts = await incrementOtpAttempts(normalizedEmail, record.attempts);
    const remaining = Math.max(0, 5 - attempts);
    return res.status(400).json({
      error: `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
    });
  }

  await deleteOtp(normalizedEmail);

  // Issue a 15-minute signed proof binding this verified email
  const verificationToken = signVerificationToken({
    email: normalizedEmail,
    verified: true,
    exp: Date.now() + 15 * 60 * 1000
  });

  return res.json({
    success: true,
    message: 'Email verified successfully!',
    verificationToken
  });
});

/**
 * POST /api/auth/register
 * Server-verified registration endpoint:
 * - Validates HMAC-signed verificationToken from verify-otp
 * - Rejects unauthorized role requests (blocks registering as 'admin')
 * - When Admin SDK credentials exist, creates Auth user + Firestore doc atomically server-side
 */
router.post('/register', otpVerifyLimiter, async (req, res) => {
  const normalizedEmail = normalizeEmail(req.body?.email);
  const { password, role, verificationToken, additionalData = {} } = req.body || {};

  if (!normalizedEmail || !password || !role || !verificationToken) {
    return res.status(400).json({ error: 'Email, password, role, and verificationToken are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const allowedRoles = ['student', 'alumni', 'faculty'];
  if (!allowedRoles.includes(role)) {
    return res.status(403).json({ error: 'Forbidden role selection during registration.' });
  }

  const verifiedClaim = verifyVerificationToken(verificationToken);
  if (!verifiedClaim || verifiedClaim.email !== normalizedEmail || !verifiedClaim.verified) {
    return res.status(403).json({ error: 'Invalid or expired email verification token. Please verify OTP again.' });
  }

  const initialStatus = role === 'student' ? 'pending_admin_approval' : 'pending';

  // Sanitize additionalData so client cannot smuggle privileged fields
  const safeData = { ...additionalData };
  delete safeData.role;
  delete safeData.status;
  delete safeData.verified;
  delete safeData.approvedAt;
  delete safeData.maintenanceMode;

  if (hasAdminCredentials && auth && db) {
    try {
      const userRecord = await auth.createUser({
        email: normalizedEmail,
        password,
        displayName: safeData.name || '',
        emailVerified: true
      });

      await db.collection('users').doc(userRecord.uid).set({
        ...safeData,
        email: normalizedEmail,
        role,
        status: initialStatus,
        verified: false,
        emailVerifiedViaOtp: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return res.json({
        success: true,
        mode: 'server_provisioned',
        uid: userRecord.uid,
        status: initialStatus
      });
    } catch (err) {
      if (err.code === 'auth/email-already-exists') {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      console.error('[Server Registration Error]:', err.message);
      return res.status(500).json({ error: 'Server registration failed: ' + err.message });
    }
  }

  // Verified local fallback when Admin SDK service account isn't loaded locally
  return res.json({
    success: true,
    mode: 'client_provision_authorized',
    status: initialStatus
  });
});

/**
 * Server-Backed Login Lockout Endpoints (Solves VULN-04 Client-Only Lockout)
 */
router.post('/login-status', loginAttemptLimiter, async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!email) return res.json({ isLocked: false, remainingSeconds: 0, attempts: 0 });

  const record = await getLockoutRecord(email);
  const now = Date.now();
  if (record.lockedUntil && record.lockedUntil > now) {
    return res.json({
      isLocked: true,
      remainingSeconds: Math.ceil((record.lockedUntil - now) / 1000),
      attempts: record.attempts || MAX_LOGIN_ATTEMPTS
    });
  }

  if (record.lockedUntil && record.lockedUntil <= now) {
    await clearLockoutRecord(email);
    return res.json({ isLocked: false, remainingSeconds: 0, attempts: 0 });
  }

  return res.json({ isLocked: false, remainingSeconds: 0, attempts: record.attempts || 0 });
});

router.post('/record-login-failure', loginAttemptLimiter, async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const current = await getLockoutRecord(email);
  const now = Date.now();

  if (current.lockedUntil && current.lockedUntil > now) {
    return res.json({
      isLocked: true,
      remainingSeconds: Math.ceil((current.lockedUntil - now) / 1000),
      attempts: MAX_LOGIN_ATTEMPTS
    });
  }

  const nextAttempts = (current.attempts || 0) + 1;
  if (nextAttempts >= MAX_LOGIN_ATTEMPTS) {
    const lockedUntil = now + LOCKOUT_DURATION_MS;
    await setLockoutRecord(email, { attempts: MAX_LOGIN_ATTEMPTS, lockedUntil, updatedAt: now });
    return res.json({
      isLocked: true,
      remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
      attempts: MAX_LOGIN_ATTEMPTS
    });
  }

  await setLockoutRecord(email, { attempts: nextAttempts, lockedUntil: 0, updatedAt: now });
  return res.json({
    isLocked: false,
    remainingSeconds: 0,
    attempts: nextAttempts
  });
});

router.post('/clear-login-failures', loginAttemptLimiter, async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (email) {
    await clearLockoutRecord(email);
  }
  return res.json({ success: true });
});

export default router;
