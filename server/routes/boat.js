import express from 'express';
import BoatSettings from '../models/BoatSettings.js';
import { authenticateToken } from '../middleware/auth.js';
import { body, validationResult } from 'express-validator';

const router = express.Router();

// Cache for boat status
let statusCache = null;
let lastCacheUpdate = null;
const CACHE_DURATION = 5000; // 5 seconds

// Get current boat status
router.get('/status', async (req, res) => {
  try {
    // Check cache first
    const now = Date.now();
    if (statusCache && lastCacheUpdate && (now - lastCacheUpdate) < CACHE_DURATION) {
      return res.json(statusCache);
    }

    // If no cache or cache expired, fetch from database
    const settings = await BoatSettings.findOne().sort('-updatedAt');
    
    if (!settings) {
      return res.status(404).json({ 
        message: 'No boat settings found',
        status: 'offline',
        batteryLevel: 0,
        wasteCapacity: 0
      });
    }

    // Update cache
    statusCache = settings;
    lastCacheUpdate = now;

    res.json(settings);
  } catch (error) {
    console.error('Error fetching boat status:', error);
    res.status(500).json({ 
      message: 'Error fetching boat status', 
      error: error.message,
      status: 'error'
    });
  }
});

// Validation middleware for settings update
const validateSettings = [
  body('cameraIp').isIP().withMessage('Invalid camera IP address'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('batteryLevel').optional().isInt({ min: 0, max: 100 }).withMessage('Battery level must be between 0 and 100'),
  body('wasteCapacity').optional().isInt({ min: 0, max: 100 }).withMessage('Waste capacity must be between 0 and 100'),
  body('status').optional().isIn(['active', 'maintenance', 'offline']).withMessage('Invalid status')
];

// Update boat settings (admin only)
router.patch('/settings', authenticateToken, validateSettings, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: errors.array() 
      });
    }

    let settings = await BoatSettings.findOne();
    
    if (!settings) {
      settings = new BoatSettings({
        cameraIp: req.body.cameraIp,
        lastLocation: {
          type: 'Point',
          coordinates: [req.body.longitude, req.body.latitude]
        }
      });
    } else {
      settings.cameraIp = req.body.cameraIp;
      settings.lastLocation = {
        type: 'Point',
        coordinates: [req.body.longitude, req.body.latitude]
      };
      if (req.body.batteryLevel !== undefined) {
        settings.batteryLevel = req.body.batteryLevel;
      }
      if (req.body.wasteCapacity !== undefined) {
        settings.wasteCapacity = req.body.wasteCapacity;
      }
      if (req.body.status !== undefined) {
        settings.status = req.body.status;
      }
    }
    
    await settings.save();
    
    // Update cache
    statusCache = settings;
    lastCacheUpdate = Date.now();
    
    res.json(settings);
  } catch (error) {
    console.error('Error updating boat settings:', error);
    res.status(500).json({ 
      message: 'Error updating boat settings', 
      error: error.message 
    });
  }
});

export default router;