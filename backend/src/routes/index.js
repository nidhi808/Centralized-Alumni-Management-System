import express from 'express';
import alumniRoutes from './alumni.js';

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
router.use('/alumni', alumniRoutes);

export default router;
