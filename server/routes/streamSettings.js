import express from 'express';
import { authenticateToken, isAdmin } from '../middleware/auth.js';
import StreamSettings from '../models/StreamSettings.js';

const router = express.Router();

// Get current active stream settings
router.get('/active', async (req, res) => {
  try {
    const settings = await StreamSettings.findOne({ isActive: true });
    if (!settings) {
      return res.status(404).json({ message: 'No active stream settings found' });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stream settings', error: error.message });
  }
});

// Create new stream settings (admin only)
router.post('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { streamUrl } = req.body;
    const settings = new StreamSettings({
      streamUrl,
      updatedBy: req.user._id
    });
    await settings.save();
    res.status(201).json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error creating stream settings', error: error.message });
  }
});

// Update stream settings (admin only)
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { streamUrl, isActive } = req.body;
    const settings = await StreamSettings.findByIdAndUpdate(
      req.params.id,
      {
        streamUrl,
        isActive,
        updatedBy: req.user._id,
        lastUpdated: Date.now()
      },
      { new: true }
    );
    if (!settings) {
      return res.status(404).json({ message: 'Stream settings not found' });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error updating stream settings', error: error.message });
  }
});

// Get all stream settings (admin only)
router.get('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    const settings = await StreamSettings.find().sort({ lastUpdated: -1 });
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stream settings', error: error.message });
  }
});

export default router; 