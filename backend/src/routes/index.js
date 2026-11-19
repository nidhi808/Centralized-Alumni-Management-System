import express from 'express';
import alumniRoutes from './alumni.js';
import adminRoutes from './admin.js';
import authRoutes from './auth.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Modular routes
router.use('/auth', authRoutes);
router.use('/alumni', alumniRoutes);
router.use('/admin', adminRoutes);

export default router;
