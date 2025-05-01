import express from 'express';
import { healthCheck } from '../middleware/healthCheck.js';

const router = express.Router();

// Health check endpoints
router.get('/health', healthCheck);
router.get('/readiness', (req, res) => {
  res.status(200).json({ status: 'ready' });
});
router.get('/liveness', (req, res) => {
  res.status(200).json({ status: 'alive' });
});

export default router; 