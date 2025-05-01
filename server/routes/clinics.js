import express from 'express';
import Clinic from '../models/Clinic.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';
import { validateClinic } from '../middleware/validation.js';
import { upload } from '../middleware/upload.js';
import mongoose from 'mongoose';

const router = express.Router();

// Get all clinics (public can only see approved)
router.get('/', async (req, res) => {
  try {
    // Check MongoDB connection first
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: 'Database connection not available',
        error: 'MongoDB not connected'
      });
    }

    const {
      lat,
      lng,
      maxDistance,
      minRating,
      services,
      page = 1,
      limit = 10,
      sortBy = 'distance',
      showAll = false
    } = req.query;

    let query = {};
    
    // Only filter by approved status for public users
    if (!showAll) {
      query.approved = true;
    }

    // Filter by minimum rating
    if (minRating) {
      query.averageRating = { $gte: parseFloat(minRating) };
    }

    // Filter by services
    if (services) {
      query['services.name'] = { $in: services.split(',') };
    }

    // If coordinates provided, find nearby clinics
    if (lat && lng) {
      try {
        const clinics = await Clinic.findNearby(
          [parseFloat(lng), parseFloat(lat)],
          parseFloat(maxDistance),
          query
        );
        return res.json(clinics);
      } catch (error) {
        console.error('Error finding nearby clinics:', error);
        return res.status(400).json({
          message: 'Invalid coordinates or distance',
          error: error.message
        });
      }
    }

    // Otherwise, use pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: sortBy === 'rating' ? { averageRating: -1 } : { createdAt: -1 }
    };

    const clinics = await Clinic.paginate(query, options);
    res.json(clinics);
  } catch (error) {
    console.error('Error fetching clinics:', error);
    res.status(500).json({
      message: 'Error fetching clinics',
      error: error.message
    });
  }
});

// Get admin clinics (includes unapproved)
router.get('/admin', authenticateToken, isAdmin, async (req, res) => {
  try {
    const clinics = await Clinic.find()
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    
    res.json(clinics);
  } catch (error) {
    console.error('Error fetching admin clinics:', error);
    res.status(500).json({
      message: 'Error fetching clinics',
      error: error.message
    });
  }
});

// Create new clinic
router.post('/', async (req, res) => {
  try {
    const clinicData = {
      ...req.body,
      approved: false,
      location: {
        type: 'Point',
        coordinates: [
          parseFloat(req.body.longitude),
          parseFloat(req.body.latitude)
        ]
      }
    };

    const clinic = new Clinic(clinicData);
    await clinic.save();

    res.status(201).json(clinic);
  } catch (error) {
    console.error('Error creating clinic:', error);
    res.status(500).json({
      message: 'Error creating clinic',
      error: error.message
    });
  }
});

// Update clinic approval status
router.patch('/:id/approve', authenticateToken, isAdmin, async (req, res) => {
  try {
    const clinic = await Clinic.findById(req.params.id);
    
    if (!clinic) {
      return res.status(404).json({ message: 'Clinic not found' });
    }

    clinic.approved = req.body.approved;
    await clinic.save();

    res.json(clinic);
  } catch (error) {
    res.status(500).json({
      message: 'Error updating clinic status',
      error: error.message
    });
  }
});

// Get single clinic
router.get('/:id', async (req, res) => {
  try {
    const clinic = await Clinic.findById(req.params.id)
      .populate('ratings.user', 'name');

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic not found' });
    }

    // Only show approved clinics to public users
    if (!clinic.approved && !req.user?.role === 'admin') {
      return res.status(404).json({ message: 'Clinic not found' });
    }

    res.json(clinic);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching clinic',
      error: error.message
    });
  }
});

export default router;