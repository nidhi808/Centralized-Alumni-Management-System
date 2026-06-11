import express from 'express';
import { db } from '../config/firebase.js';
import nodemailer from 'nodemailer';
import { requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

// 1. Configure the free Nodemailer SMTP Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com',
    pass: process.env.ADMIN_EMAIL_PASS
  }
});

// 2. The Student Approval Endpoint
router.post('/approve-student', requireAdmin, async (req, res) => {
  const { studentId } = req.body;

  if (!studentId) {
    return res.status(400).json({ error: 'Missing studentId' });
  }

  try {
    // A. Update student status in Firestore (Using Admin SDK - Completely Free!)
    const userRef = db.collection('users').doc(studentId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const studentData = userSnap.data();
    await userRef.update({ status: 'approved' });

    // B. Send the email via Gmail SMTP in the background (Completely Free!)
    const mailOptions = {
      from: `"AlumniConneXIE" <${process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com'}>`,
      to: studentData.email,
      subject: '🎓 AlumniConneXIE Access Granted!',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; padding: 24px; background-color: #f8fafc; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 550px; margin: auto; color: #0f172a;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #086490; margin: 0; font-size: 24px;">AlumniConneXIE</h1>
            <p style="color: #64748b; margin-top: 4px; font-size: 14px;">Xavier Institute of Engineering</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-bottom: 20px;" />
          
          <h3 style="font-size: 18px; font-weight: bold; margin-bottom: 12px;">Hello ${studentData.name || 'Student'}, 🎉</h3>
          <p style="font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 16px;">
            We have successfully verified your roll number and College ID card. Your registration has been approved.
          </p>
          
          <div style="background-color: #f1f5f9; padding: 16px; border-radius: 12px; margin: 20px 0; font-size: 13px; color: #475569;">
            <b>Access Level:</b> Student Dashboard unlocked (Jobs, Events, Mentorship Network, and Real-time Chat).
          </div>
          
          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173/login" style="background-color: #086490; color: white; padding: 12px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(8, 100, 144, 0.2);">
              Log In to Dashboard
            </a>
          </div>
          
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 24px; margin-bottom: 16px;" />
          <p style="font-size: 11px; text-align: center; color: #94a3b8; margin: 0;">
            This is an automated notification from the Xavier Institute of Engineering Alumni Management System. Please do not reply directly to this email.
          </p>
        </div>
      `
    };

    // Trigger email asynchronously
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('[Nodemailer Error]:', error);
      } else {
        console.log('[Nodemailer Success]: Welcome email sent to', studentData.email);
      }
    });

    // C. Return instant success to the Frontend
    return res.json({ success: true, message: 'Student approved and email queued!' });

  } catch (error) {
    console.error('Approval failed:', error);
    return res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
});

// 3. The Alumni Approval Endpoint
router.post('/approve-alumni', requireAdmin, async (req, res) => {
  const { alumniId } = req.body;

  if (!alumniId) {
    return res.status(400).json({ error: 'Missing alumniId' });
  }

  try {
    // A. Update alumni status in Firestore (Using Admin SDK - Completely Free!)
    const userRef = db.collection('users').doc(alumniId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ error: 'Alumni not found' });
    }

    const alumniData = userSnap.data();
    await userRef.update({ status: 'approved' });

    // B. Send the email via Gmail SMTP in the background (Completely Free!)
    const mailOptions = {
      from: `"AlumniConneXIE" <${process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com'}>`,
      to: alumniData.email,
      subject: '🎓 Welcome Back to AlumniConneXIE!',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; padding: 24px; background-color: #f8fafc; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 550px; margin: auto; color: #0f172a;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #086490; margin: 0; font-size: 24px;">AlumniConneXIE</h1>
            <p style="color: #64748b; margin-top: 4px; font-size: 14px;">Xavier Institute of Engineering</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-bottom: 20px;" />
          
          <h3 style="font-size: 18px; font-weight: bold; margin-bottom: 12px;">Dear ${alumniData.name || 'Alumnus'}, 🌟</h3>
          <p style="font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 16px;">
            Thank you for registering on AlumniConneXIE, the official alumni management platform for Xavier Institute of Engineering. Your alumni profile has been successfully verified and approved by the administration.
          </p>
          
          <p style="font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 16px;">
            We are thrilled to welcome you back! As an approved alumnus, you can now:
          </p>
          
          <div style="background-color: #f1f5f9; padding: 16px; border-radius: 12px; margin: 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
            <ul style="margin: 0; padding-left: 20px;">
              <li><b>Mentor Students:</b> Guide next-gen XIE students through real-time mentorship chat.</li>
              <li><b>Share Opportunities:</b> Post job opportunities and internships directly for our students and fellow alumni.</li>
              <li><b>Give Back:</b> Contribute to institutional events, success stories, and key college donation initiatives.</li>
              <li><b>Network:</b> Establish active connections with other esteemed alumni members across global organizations.</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173/login" style="background-color: #086490; color: white; padding: 12px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(8, 100, 144, 0.2);">
              Access Alumni Portal
            </a>
          </div>
          
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 24px; margin-bottom: 16px;" />
          <p style="font-size: 11px; text-align: center; color: #94a3b8; margin: 0;">
            This is an automated notification from the Xavier Institute of Engineering Alumni Management System. Please do not reply directly to this email.
          </p>
        </div>
      `
    };

    // Trigger email asynchronously
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('[Nodemailer Error]:', error);
      } else {
        console.log('[Nodemailer Success]: Welcome email sent to alumni', alumniData.email);
      }
    });

    // C. Return instant success to the Frontend
    return res.json({ success: true, message: 'Alumni approved and welcome email queued!' });

  } catch (error) {
    console.error('Alumni approval failed:', error);
    return res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
});

// 4. The Faculty Approval Endpoint
router.post('/approve-faculty', requireAdmin, async (req, res) => {
  const { facultyId } = req.body;

  if (!facultyId) {
    return res.status(400).json({ error: 'Missing facultyId' });
  }

  try {
    // A. Update faculty status in Firestore (Using Admin SDK - Completely Free!)
    const userRef = db.collection('users').doc(facultyId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ error: 'Faculty member not found' });
    }

    const facultyData = userSnap.data();
    await userRef.update({ status: 'approved' });

    // B. Send the email via Gmail SMTP in the background (Completely Free!)
    const mailOptions = {
      from: `"AlumniConneXIE" <${process.env.ADMIN_EMAIL || 'alumniconnect28@gmail.com'}>`,
      to: facultyData.email,
      subject: '🎓 Welcome to AlumniConneXIE Faculty Portal!',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; padding: 24px; background-color: #f8fafc; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 550px; margin: auto; color: #0f172a;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #086490; margin: 0; font-size: 24px;">AlumniConneXIE</h1>
            <p style="color: #64748b; margin-top: 4px; font-size: 14px;">Xavier Institute of Engineering</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-bottom: 20px;" />
          
          <h3 style="font-size: 18px; font-weight: bold; margin-bottom: 12px;">Dear Prof. ${facultyData.name || 'Faculty Member'}, 🌟</h3>
          <p style="font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 16px;">
            We are pleased to inform you that your registration as a Faculty member on AlumniConneXIE has been successfully verified and approved by the administration.
          </p>
          
          <p style="font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 16px;">
            You can now access your Faculty Dashboard to coordinate departmental alumni relations. As an approved faculty member, you have full privileges to:
          </p>
          
          <div style="background-color: #f1f5f9; padding: 16px; border-radius: 12px; margin: 20px 0; font-size: 13px; color: #475569; line-height: 1.6;">
            <ul style="margin: 0; padding-left: 20px;">
              <li><b>Manage Alumni:</b> View verified and pending department-level alumni directory details.</li>
              <li><b>Broadcast Announcements:</b> Post important updates, department events, and newsletters.</li>
              <li><b>Create Events:</b> Schedule alumni guest lectures, panel discussions, and webinars.</li>
              <li><b>View Donation Initiatives:</b> Track student sponsorship, labs funding, and other key XIE donation drives.</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173/login" style="background-color: #086490; color: white; padding: 12px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(8, 100, 144, 0.2);">
              Access Faculty Dashboard
            </a>
          </div>
          
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 24px; margin-bottom: 16px;" />
          <p style="font-size: 11px; text-align: center; color: #94a3b8; margin: 0;">
            This is an automated notification from the Xavier Institute of Engineering Alumni Management System. Please do not reply directly to this email.
          </p>
        </div>
      `
    };

    // Trigger email asynchronously
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('[Nodemailer Error]:', error);
      } else {
        console.log('[Nodemailer Success]: Welcome email sent to faculty', facultyData.email);
      }
    });

    // C. Return instant success to the Frontend
    return res.json({ success: true, message: 'Faculty approved and welcome email queued!' });

  } catch (error) {
    console.error('Faculty approval failed:', error);
    return res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
});

export default router;
