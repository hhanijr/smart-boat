import express from 'express';
import Volunteer from '../models/Volunteer.js';
import Clinic from '../models/Clinic.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Check if email exists
router.get('/check-email', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const volunteer = await Volunteer.findOne({ email: email.toLowerCase() });
    res.json({ exists: !!volunteer });
  } catch (error) {
    console.error('Error checking email:', error);
    res.status(500).json({ 
      message: 'Error checking email', 
      error: error.message 
    });
  }
});

// Submit volunteer application (public)
router.post('/', async (req, res) => {
  try {
    console.log('Received volunteer data:', req.body);

    // Check if email already exists
    const existingVolunteer = await Volunteer.findOne({ 
      email: req.body.email.toLowerCase() 
    });
    
    if (existingVolunteer) {
      return res.status(400).json({ 
        message: 'هذا البريد الإلكتروني مسجل بالفعل. يرجى استخدام بريد إلكتروني آخر أو تسجيل الدخول إذا كنت قد تقدمت بطلب من قبل.'
      });
    }

    // Prepare volunteer data
    const volunteerData = {
      name: req.body.name,
      email: req.body.email.toLowerCase(),
      phone: req.body.phone,
      type: req.body.type,
      experience: req.body.experience,
      availability: req.body.availability,
      status: 'pending'
    };

    // Handle clinic data for vets
    if (req.body.type === 'vet') {
      // Validate clinic name
      if (!req.body.clinic?.name) {
        return res.status(400).json({ 
          message: 'اسم العيادة مطلوب للطبيب البيطري' 
        });
      }

      // Validate clinic location
      if (!req.body.clinic?.location?.coordinates) {
        return res.status(400).json({ 
          message: 'موقع العيادة مطلوب للطبيب البيطري' 
        });
      }

      // Validate coordinates format
      const coords = req.body.clinic.location.coordinates;
      if (!Array.isArray(coords) || coords.length !== 2 || 
          typeof coords[0] !== 'number' || typeof coords[1] !== 'number') {
        return res.status(400).json({ 
          message: 'إحداثيات الموقع غير صحيحة. يجب أن تكون [خط الطول، خط العرض]' 
        });
      }

      volunteerData.clinic = {
        name: req.body.clinic.name,
        location: {
          type: 'Point',
          coordinates: coords
        }
      };
    } else {
      // For non-vet volunteers, ignore any clinic data if provided
      volunteerData.clinic = undefined;
    }

    // Create volunteer record
    const volunteer = new Volunteer(volunteerData);
    await volunteer.save();
    
    return res.status(201).json(volunteer);
  } catch (error) {
    console.error('Error creating volunteer:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'بيانات غير صحيحة',
        error: error.message 
      });
    }
    
    res.status(500).json({ 
      message: 'Error creating volunteer', 
      error: error.message 
    });
  }
});

// Get all volunteers (admin only)
router.get('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    const volunteers = await Volunteer.find()
      .populate('clinic._id')
      .sort('-createdAt');
    res.json(volunteers);
  } catch (error) {
    console.error('Error fetching volunteers:', error);
    res.status(500).json({ 
      message: 'Error fetching volunteers', 
      error: error.message 
    });
  }
});

// Update volunteer status (admin only)
router.patch('/:id/status', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const volunteer = await Volunteer.findById(id);
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer not found' });
    }

    // If volunteer is a vet, update clinic status as well
    if (volunteer.type === 'vet' && volunteer.clinic?._id) {
      await Clinic.findByIdAndUpdate(
        volunteer.clinic._id,
        { approved: status === 'approved' }
      );
    }

    volunteer.status = status;
    await volunteer.save();

    res.json(volunteer);
  } catch (error) {
    console.error('Error updating volunteer status:', error);
    res.status(500).json({ 
      message: 'Error updating volunteer status', 
      error: error.message 
    });
  }
});

export default router;