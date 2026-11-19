import 'dotenv/config';
import express from 'express';
import nodemailer from 'nodemailer';

const router = express.Router();

function getTransporter() {
  const user = (process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com').trim();
  const pass = (process.env.ADMIN_EMAIL_PASS || '').replace(/\s+/g, '');
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
}

// In-memory OTP storage (email -> { otp, expiresAt })
const otpStore = new Map();

/**
 * POST /api/auth/send-otp
 * Body: { email }
 */
router.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(normalizedEmail, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });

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

  // Send actual email via Nodemailer
  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Nodemailer SUCCESS] Verification OTP actually sent to ${normalizedEmail}. MessageId:`, info.messageId);
    return res.json({
      success: true,
      message: `Verification code sent to ${normalizedEmail}! Please check your email inbox.`
    });
  } catch (error) {
    console.error(`[Nodemailer FAILED for ${normalizedEmail}]:`, error.message);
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
 */
router.post('/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const record = otpStore.get(normalizedEmail);

  if (!record) {
    return res.status(400).json({ error: 'No verification code requested for this email. Please click Send OTP.' });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(normalizedEmail);
    return res.status(400).json({ error: 'Verification code has expired. Please request a new code.' });
  }

  if (record.otp !== otp.toString().trim()) {
    return res.status(400).json({ error: 'Invalid verification code. Please check and try again.' });
  }

  // Verified successfully - remove from store
  otpStore.delete(normalizedEmail);
  return res.json({ success: true, message: 'Email verified successfully!' });
});

export default router;
