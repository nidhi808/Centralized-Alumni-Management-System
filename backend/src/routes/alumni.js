import express from 'express';
import { requireAuth } from '../middlewares/auth.js';

const router = express.Router();

/**
 * @route   GET /api/alumni/profile
 * @desc    Get current alumni profile
 * @access  Protected
 */
router.get('/profile', requireAuth, (req, res) => {
  res.json({
    message: 'Success! You accessed a protected alumni route.',
    user: req.user
  });
});

/**
 * @route   GET /api/alumni/stats
 * @desc    Get alumni networking statistics
 * @access  Public
 */
router.get('/stats', (req, res) => {
  res.json({
    activeAlumni: 1240,
    mentorshipConnections: 352,
    countriesRepresented: 14,
    topCompanies: ['Google', 'Microsoft', 'Amazon', 'Tata Consultancy Services', 'JPMorgan Chase']
  });
});

export default router;
