import 'dotenv/config';
import express from 'express';
import { auth, db, hasAdminCredentials } from '../config/firebase.js';
import nodemailer from 'nodemailer';
import { requireAdmin } from '../middlewares/auth.js';
import { escapeHtml } from '../utils/security.js';

const router = express.Router();

const getClientUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');

function getTransporter() {
  const user = (process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com').trim();
  const pass = (process.env.ADMIN_EMAIL_PASS || '').replace(/\s+/g, '');
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
}

// 1. Delete User Endpoint (Synchronized Auth + Firestore Cleanup — Fixes VULN-07)
router.post('/delete-user', requireAdmin, async (req, res) => {
  const { userId } = req.body || {};
  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ error: 'Valid userId is required.' });
  }

  if (req.user?.uid && userId === req.user.uid) {
    return res.status(400).json({ error: 'Administrators cannot delete their own active account.' });
  }

  const results = { authDeleted: false, firestoreDeleted: false };

  try {
    if (hasAdminCredentials && auth) {
      try {
        await auth.revokeRefreshTokens(userId);
      } catch {
        // User may not exist in Auth
      }
      try {
        await auth.deleteUser(userId);
        results.authDeleted = true;
      } catch (authErr) {
        if (authErr.code !== 'auth/user-not-found') {
          console.warn('[Admin Delete] Firebase Auth delete failed:', authErr.message);
        }
      }
    }

    if (db) {
      await db.collection('users').doc(userId).delete();
      results.firestoreDeleted = true;
    }

    return res.json({
      success: true,
      message: results.authDeleted
        ? 'User account removed from both Authentication and Firestore.'
        : 'User profile removed; Auth deletion requires configured Firebase Admin service account.',
      ...results
    });
  } catch (error) {
    console.error('[Admin Delete] Error:', error.message);
    return res.status(500).json({ error: 'Failed to delete user: ' + error.message });
  }
});

// 2. Student Approval Endpoint
router.post('/approve-student', requireAdmin, async (req, res) => {
  const { studentId } = req.body;
  if (!studentId) return res.status(400).json({ error: 'Missing studentId' });

  try {
    let studentEmail = req.body.email || '';
    let studentName = req.body.name || 'Student';

    if (db) {
      try {
        const userRef = db.collection('users').doc(studentId);
        const userSnap = await userRef.get();
        if (userSnap.exists) {
          const studentData = userSnap.data();
          studentEmail = studentData.email || studentEmail;
          studentName = studentData.name || studentName;
          await userRef.update({ status: 'approved', verified: true });
        }
      } catch (dbErr) {
        console.warn('Firestore update in admin SDK skipped:', dbErr.message);
      }
    }

    if (studentEmail) {
      const safeName = escapeHtml(studentName || 'Student');
      const loginUrl = `${getClientUrl()}/login`;
      const mailOptions = {
        from: `"AlumniConneXIE" <${process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com'}>`,
        to: studentEmail,
        subject: '🎓 AlumniConneXIE Access Granted!',
        html: `
        <div style="font-family: 'Inter', Arial, sans-serif; padding: 24px; background-color: #f8fafc; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 550px; margin: auto; color: #0f172a;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #086490; margin: 0; font-size: 24px;">AlumniConneXIE</h1>
            <p style="color: #64748b; margin-top: 4px; font-size: 14px;">Xavier Institute of Engineering</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-bottom: 20px;" />
          
          <h3 style="font-size: 18px; font-weight: bold; margin-bottom: 12px;">Hello ${safeName}, 🎉</h3>
          <p style="font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 16px;">
            We have successfully verified your roll number and College ID card. Your registration has been approved.
          </p>
          
          <div style="background-color: #f1f5f9; padding: 16px; border-radius: 12px; margin: 20px 0; font-size: 13px; color: #475569;">
            <b>Access Level:</b> Student Dashboard unlocked (Jobs, Events, Mentorship Network, and Real-time Chat).
          </div>
          
          <div style="text-align: center; margin-top: 24px;">
            <a href="${escapeHtml(loginUrl)}" style="background-color: #086490; color: white; padding: 12px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(8, 100, 144, 0.2);">
              Log In to Dashboard
            </a>
          </div>
          
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 24px; margin-bottom: 16px;" />
          <p style="font-size: 11px; text-align: center; color: #94a3b8; margin: 0;">
            This is an automated notification from the Xavier Institute of Engineering Alumni Management System.
          </p>
        </div>
      `
      };

      getTransporter().sendMail(mailOptions, (error) => {
        if (error) console.error('[Nodemailer Error]:', error.message);
        else console.log('[Nodemailer Success]: Welcome email sent to', studentEmail);
      });
    }

    return res.json({ success: true, message: 'Student approved and notification queued!' });
  } catch (error) {
    console.error('Approval failed:', error);
    return res.status(500).json({ error: 'Student approval notification failed' });
  }
});

// 3. Alumni Approval Endpoint
router.post('/approve-alumni', requireAdmin, async (req, res) => {
  const { alumniId } = req.body;
  if (!alumniId) return res.status(400).json({ error: 'Missing alumniId' });

  try {
    let alumniEmail = req.body.email || '';
    let alumniName = req.body.name || 'Alumnus';

    if (db) {
      try {
        const userRef = db.collection('users').doc(alumniId);
        const userSnap = await userRef.get();
        if (userSnap.exists) {
          const alumniData = userSnap.data();
          alumniEmail = alumniData.email || alumniEmail;
          alumniName = alumniData.name || alumniName;
          await userRef.update({ status: 'approved', verified: true });
        }
      } catch (dbErr) {
        console.warn('Firestore update in admin SDK skipped:', dbErr.message);
      }
    }

    if (alumniEmail) {
      const safeName = escapeHtml(alumniName || 'Alumnus');
      const loginUrl = `${getClientUrl()}/login`;
      const mailOptions = {
        from: `"AlumniConneXIE" <${process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com'}>`,
        to: alumniEmail,
        subject: '🎓 Access Granted: Your Alumni Dashboard is Now Unlocked!',
        html: `
        <div style="font-family: 'Inter', Arial, sans-serif; padding: 32px 24px; background-color: #f8fafc; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 560px; margin: auto; color: #0f172a;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; padding: 6px 14px; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 9999px; color: #059669; font-size: 12px; font-weight: bold; margin-bottom: 12px;">
              ✓ OFFICIAL VERIFICATION COMPLETED
            </div>
            <h1 style="color: #086490; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">AlumniConneXIE</h1>
            <p style="color: #64748b; margin-top: 4px; font-size: 14px;">Xavier Institute of Engineering</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-bottom: 24px;" />
          
          <h2 style="font-size: 20px; font-weight: 800; color: #0f172a; margin-bottom: 12px;">Hello ${safeName}, 🎉</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155; margin-bottom: 20px;">
            Great news! The administration has reviewed and <b>approved your Alumni profile</b>. Your institutional records have been verified, and your <b>Alumni Dashboard is now officially unlocked!</b>
          </p>
          
          <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 20px; border-radius: 12px; margin: 20px 0;">
            <div style="font-weight: 700; color: #166534; font-size: 14px; margin-bottom: 8px;">🚀 Your Unlocked Features:</div>
            <ul style="margin: 0; padding-left: 20px; color: #15803d; font-size: 13.5px; line-height: 1.8;">
              <li><b>Alumni Directory:</b> Connect with fellow Xavierites across batches</li>
              <li><b>Job & Internship Board:</b> Post opportunities and hire talent</li>
              <li><b>Mentorship Program:</b> Guide current students and juniors</li>
              <li><b>Events & Reunions:</b> RSVP and participate in alumni meetups</li>
            </ul>
          </div>

          <div style="text-align: center; margin: 28px 0 16px;">
            <a href="${escapeHtml(loginUrl)}" style="background: linear-gradient(135deg, #086490, #0284c7); color: #ffffff; padding: 14px 34px; text-decoration: none; border-radius: 12px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 14px rgba(8, 100, 144, 0.35);">
              👉 Open Alumni Dashboard
            </a>
          </div>
          
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 28px; margin-bottom: 16px;" />
          <p style="font-size: 12px; text-align: center; color: #94a3b8; margin: 0; line-height: 1.5;">
            Sent by the Alumni Cell, Xavier Institute of Engineering, Mahim, Mumbai.<br />
            This is an automated system notification.
          </p>
        </div>
      `
      };

      getTransporter().sendMail(mailOptions, (error) => {
        if (error) console.error('[Nodemailer Error]:', error.message);
        else console.log('[Nodemailer Success]: Dashboard access approved email sent to alumni', alumniEmail);
      });
    }

    return res.json({ success: true, message: 'Alumni approved and welcome email queued!' });
  } catch (error) {
    console.error('Alumni approval failed:', error);
    return res.status(500).json({ error: 'Alumni approval notification failed' });
  }
});

// 4. Faculty Approval Endpoint
router.post('/approve-faculty', requireAdmin, async (req, res) => {
  const { facultyId } = req.body;
  if (!facultyId) return res.status(400).json({ error: 'Missing facultyId' });

  try {
    let facultyEmail = req.body.email || '';
    let facultyName = req.body.name || 'Faculty Member';

    if (db) {
      try {
        const userRef = db.collection('users').doc(facultyId);
        const userSnap = await userRef.get();
        if (userSnap.exists) {
          const facultyData = userSnap.data();
          facultyEmail = facultyData.email || facultyEmail;
          facultyName = facultyData.name || facultyName;
          await userRef.update({ status: 'approved', verified: true });
        }
      } catch (dbErr) {
        console.warn('Firestore update in admin SDK skipped:', dbErr.message);
      }
    }

    if (facultyEmail) {
      const safeName = escapeHtml(facultyName || 'Faculty Member');
      const loginUrl = `${getClientUrl()}/login`;
      const mailOptions = {
        from: `"AlumniConneXIE" <${process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com'}>`,
        to: facultyEmail,
        subject: '🎓 Welcome to AlumniConneXIE Faculty Portal!',
        html: `
        <div style="font-family: 'Inter', Arial, sans-serif; padding: 24px; background-color: #f8fafc; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 550px; margin: auto; color: #0f172a;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #086490; margin: 0; font-size: 24px;">AlumniConneXIE</h1>
            <p style="color: #64748b; margin-top: 4px; font-size: 14px;">Xavier Institute of Engineering</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-bottom: 20px;" />
          
          <h3 style="font-size: 18px; font-weight: bold; margin-bottom: 12px;">Dear Prof. ${safeName}, 🌟</h3>
          <p style="font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 16px;">
            We are pleased to inform you that your registration as a Faculty member on AlumniConneXIE has been successfully verified and approved by the administration.
          </p>
          
          <div style="text-align: center; margin-top: 24px;">
            <a href="${escapeHtml(loginUrl)}" style="background-color: #086490; color: white; padding: 12px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">
              Access Faculty Dashboard
            </a>
          </div>
        </div>
      `
      };

      getTransporter().sendMail(mailOptions, (error) => {
        if (error) console.error('[Nodemailer Error]:', error.message);
        else console.log('[Nodemailer Success]: Welcome email sent to faculty', facultyEmail);
      });
    }

    return res.json({ success: true, message: 'Faculty approved and email queued!' });
  } catch (error) {
    console.error('Faculty approval failed:', error);
    return res.status(500).json({ error: 'Faculty approval notification failed' });
  }
});

export default router;
