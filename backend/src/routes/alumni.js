import express from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { admin, db, hasAdminCredentials } from '../config/firebase.js';
import { createReceiptSignature } from '../utils/security.js';

const router = express.Router();

const ALLOWED_CATEGORIES = new Set(['scholarship', 'infrastructure', 'research', 'general']);

/**
 * @route   GET /api/alumni/profile
 * @desc    Get authenticated token identity
 * @access  Protected
 */
router.get('/profile', requireAuth, (req, res) => {
  res.json({
    message: 'Success! You accessed a protected alumni route.',
    user: req.user
  });
});

/**
 * @route   POST /api/alumni/donations
 * @desc    Server-validated & HMAC-SHA256 signed institutional donation pledge/ledger recording (Fixes VULN-08)
 * @access  Protected
 */
router.post('/donations', requireAuth, async (req, res) => {
  const { amount, category, donorRole, donorName, message } = req.body || {};
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 10000000) {
    return res.status(400).json({ error: 'Donation amount must be a positive number up to 1,00,00,000.' });
  }

  const safeCategory = ALLOWED_CATEGORIES.has(category) ? category : 'general';
  const issuedAt = Date.now();
  const donorId = req.user.uid;

  const receiptSignature = createReceiptSignature({
    donorId,
    amount: numericAmount,
    category: safeCategory,
    issuedAt
  });

  const donationDoc = {
    donorId,
    donorEmail: req.user.email || '',
    donorRole: donorRole === 'faculty' ? 'faculty' : 'alumni',
    donorName: typeof donorName === 'string' && donorName.trim() ? donorName.trim().slice(0, 100) : 'Donor',
    amount: numericAmount,
    category: safeCategory,
    message: typeof message === 'string' ? message.trim().slice(0, 300) : 'Institutional contribution',
    status: 'verified_pledge',
    receiptSignature,
    issuedAt
  };

  if (hasAdminCredentials && db) {
    try {
      const ref = await db.collection('donations').add({
        ...donationDoc,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      return res.json({
        success: true,
        id: ref.id,
        receiptSignature,
        status: donationDoc.status
      });
    } catch (err) {
      console.error('[Donation Server Write Error]:', err.message);
      return res.status(500).json({ error: 'Failed to record donation.' });
    }
  }

  // Verified payload & HMAC signature for local dev fallback when serviceAccountKey.json is not present
  return res.json({
    success: true,
    mode: 'signature_only',
    receiptSignature,
    issuedAt,
    status: donationDoc.status
  });
});

/**
 * @route   GET /api/alumni/stats
 * @desc    Get live alumni networking statistics from Firestore (or fallback)
 * @access  Public
 */
router.get('/stats', async (req, res) => {
  if (hasAdminCredentials && db) {
    try {
      const [alumniSnap, connSnap] = await Promise.all([
        db.collection('users').where('role', '==', 'alumni').get(),
        db.collection('connections').where('status', '==', 'accepted').get()
      ]);
      const companies = new Set();
      alumniSnap.forEach((d) => {
        if (d.data()?.company) companies.add(d.data().company);
      });
      return res.json({
        activeAlumni: alumniSnap.size,
        mentorshipConnections: connSnap.size,
        topCompanies: Array.from(companies).slice(0, 5)
      });
    } catch {
      // Fallback below
    }
  }

  return res.json({
    activeAlumni: 0,
    mentorshipConnections: 0,
    topCompanies: []
  });
});

export default router;
