import express from 'express';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get active stream settings
router.get('/active', async (req, res) => {
  try {
    res.json({
      streamUrl: process.env.STREAM_URL || 'http://192.168.1.100:8080/video'
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stream config', error: error.message });
  }
});

// Create or update stream settings
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { url } = req.body;
    // In a real app, this would be saved to a database
    // For demo, just return success
    res.json({ 
      id: '1',
      url, 
      isActive: true,
      lastUpdated: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating stream config', error: error.message });
  }
});

// Toggle stream active status
router.put('/:id/toggle', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    // In a real app, this would update the database
    // For demo, just return success
    res.json({ 
      id,
      isActive,
      lastUpdated: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling stream status', error: error.message });
  }
});

export default router;