import 'dotenv/config';
import express from 'express';
import nodemailer from 'nodemailer';
import { db } from '../config/firebase.js';
import { otpSendLimiter, otpVerifyLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

/**
 * Configure Nodemailer SMTP Transporter
 * Supports Gmail App Passwords with graceful fallback
 */
function getTransporter() {
  const user = (process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com').trim();
  const pass = (process.env.ADMIN_EMAIL_PASS || '').replace(/\s+/g, '');
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
}

// In-memory OTP storage fallback (email -> { otp, expiresAt, attempts })
const memoryOtpStore = new Map();

/**
 * Helper: Save OTP to Firestore (Persistent) with RAM Fallback
 */
async function saveOtp(email, otp, expiresAt) {
  // Always update memory store
  memoryOtpStore.set(email, { otp, expiresAt, attempts: 0 });

  // Persist to Cloud Firestore for distributed multi-server durability
  if (db) {
    try {
      await db.collection('otps').doc(email).set({
        otp,
        expiresAt,
        createdAt: Date.now(),
        attempts: 0
      });
    } catch (err) {
      console.warn('[OTP Persistence] Firestore write skipped (using RAM fallback):', err.message);
    }
  }
}

/**
 * Helper: Retrieve OTP record from Firestore with RAM Fallback
 */
async function getOtpRecord(email) {
  if (db) {
    try {
      const snap = await db.collection('otps').doc(email).get();
      if (snap.exists) {
        return snap.data();
      }
    } catch (err) {
      console.warn('[OTP Persistence] Firestore read skipped (using RAM fallback):', err.message);
    }
  }
  return memoryOtpStore.get(email) || null;
}

/**
 * Helper: Delete OTP after verification or expiry
 */
async function deleteOtp(email) {
  memoryOtpStore.delete(email);
  if (db) {
    try {
      await db.collection('otps').doc(email).delete();
    } catch (err) {
      // Ignore cleanup error
    }
  }
}

/**
 * Helper: Increment failed attempts count for brute-force mitigation
 */
async function incrementAttempts(email, currentAttempts) {
  const updatedAttempts = (currentAttempts || 0) + 1;
  const mem = memoryOtpStore.get(email);
  if (mem) {
    mem.attempts = updatedAttempts;
  }
  if (db) {
    try {
      await db.collection('otps').doc(email).update({ attempts: updatedAttempts });
    } catch (err) {
      // Fallback handled in memory
    }
  }
  return updatedAttempts;
}

/**
 * POST /api/auth/send-otp
 * Body: { email }
 * Protected by strict otpSendLimiter (max 5 requests per 15 min per IP)
 */
router.post('/send-otp', otpSendLimiter, async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes TTL

  // Persist OTP (Solves Weak Point 1: In-Memory Only Loss)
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

  // Dispatch Email with Quota & Error Handling (Solves Weak Point 2)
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

    // Specific detection for Gmail Daily Sending Quota (Weak Point 2 Alert)
    if (error.message.includes('Daily user-sending quota exceeded') || error.message.includes('550 5.4.5')) {
      console.error('[CRITICAL] Gmail daily sending quota (500-2,000 emails) reached. Consider switching to Resend/SendGrid.');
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
        error: 'Gmail Authentication Rejected: Google requires a 16-character App Password (not your standard password) in backend/.env'
      });
    }

    return res.status(500).json({
      error: `Failed to deliver email: ${error.message}`
    });
  }
});

/**
 * POST /api/auth/verify-otp
 * Body: { email, otp }
 * Protected by otpVerifyLimiter (max 10 attempts per 15 min per IP)
 */
router.post('/verify-otp', otpVerifyLimiter, async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const record = await getOtpRecord(normalizedEmail);

  if (!record) {
    return res.status(400).json({ error: 'No active verification code found for this email. Please click Send OTP.' });
  }

  // Check TTL expiry
  if (Date.now() > record.expiresAt) {
    await deleteOtp(normalizedEmail);
    return res.status(400).json({ error: 'Verification code has expired. Please request a new code.' });
  }

  // Brute-force lockout: Maximum 5 incorrect attempts allowed
  if (record.attempts >= 5) {
    await deleteOtp(normalizedEmail);
    return res.status(429).json({
      error: 'Too many incorrect attempts. This verification code has been invalidated for security. Please request a new OTP.'
    });
  }

  // Compare OTP
  if (record.otp !== otp.toString().trim()) {
    const attempts = await incrementAttempts(normalizedEmail, record.attempts);
    const remaining = Math.max(0, 5 - attempts);
    return res.status(400).json({
      error: `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
    });
  }

  // Verification successful: Delete OTP document to prevent replay attacks
  await deleteOtp(normalizedEmail);
  return res.json({ success: true, message: 'Email verified successfully!' });
});

export default router;
