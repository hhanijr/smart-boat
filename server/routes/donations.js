import express from 'express';
import Donation from '../models/Donation.js';

const router = express.Router();

// Create new donation
router.post('/', async (req, res) => {
  try {
    console.log('Received donation data:', req.body);
    
    const donation = new Donation({
      donor: {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone
      },
      amount: req.body.amount,
      currency: req.body.currency || 'USD',
      paymentType: req.body.paymentType,
      message: req.body.message,
      status: 'pending'
    });

    await donation.save();
    res.status(201).json(donation);
  } catch (error) {
    console.error('Donation creation error:', error);
    res.status(500).json({ 
      message: 'Error creating donation', 
      error: error.message 
    });
  }
});

// Get all donations
router.get('/', async (req, res) => {
  try {
    const donations = await Donation.find().sort('-createdAt');
    res.json(donations);
  } catch (error) {
    console.error('Error fetching donations:', error);
    res.status(500).json({ 
      message: 'Error fetching donations', 
      error: error.message 
    });
  }
});

export default router;