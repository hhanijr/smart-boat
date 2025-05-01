import express from 'express';
import Statistics from '../models/Statistics.js';

const router = express.Router();

// Get daily statistics
router.get('/daily', async (req, res) => {
  try {
    const { date } = req.query;
    const stats = await Statistics.findOne({
      date: new Date(date)
    });
    res.json(stats || {});
  } catch (error) {
    res.status(500).json({ message: 'Error fetching daily statistics', error: error.message });
  }
});

// Get statistics for a date range
router.get('/range', async (req, res) => {
  try {
    const { start, end } = req.query;
    const stats = await Statistics.find({
      date: {
        $gte: new Date(start),
        $lte: new Date(end)
      }
    }).sort({ date: 1 });
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching statistics range', error: error.message });
  }
});

// Get total impact statistics
router.get('/impact', async (req, res) => {
  try {
    const impact = await Statistics.aggregate([
      {
        $group: {
          _id: null,
          totalWaste: { $sum: '$wasteCollected.total' },
          creaturesRescued: { $sum: '$creaturesRescued' },
          emissionReduction: { $sum: '$emissionReduction' }
        }
      }
    ]);
    res.json(impact[0] || {});
  } catch (error) {
    res.status(500).json({ message: 'Error fetching impact statistics', error: error.message });
  }
});

// Get waste type distribution
router.get('/waste-types', async (req, res) => {
  try {
    const distribution = await Statistics.aggregate([
      {
        $group: {
          _id: null,
          plastic: { $sum: '$wasteCollected.byType.plastic' },
          metal: { $sum: '$wasteCollected.byType.metal' },
          organic: { $sum: '$wasteCollected.byType.organic' },
          other: { $sum: '$wasteCollected.byType.other' }
        }
      }
    ]);
    res.json(distribution[0] || {});
  } catch (error) {
    res.status(500).json({ message: 'Error fetching waste type distribution', error: error.message });
  }
});

export default router;