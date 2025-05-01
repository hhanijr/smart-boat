import mongoose from 'mongoose';
import dotenv from 'dotenv';
import BoatSettings from '../models/BoatSettings.js';

dotenv.config();

const initializeDb = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eco-boat');
    
    // Check if settings already exist
    const existingSettings = await BoatSettings.findOne();
    
    if (!existingSettings) {
      // Create default settings
      const defaultSettings = new BoatSettings({
        cameraIp: '192.168.1.100',
        lastLocation: {
          type: 'Point',
          coordinates: [55.274376, 25.197197] // Dubai coordinates
        },
        batteryLevel: 100,
        wasteCapacity: 0,
        status: 'active'
      });
      
      await defaultSettings.save();
      console.log('Default boat settings created successfully');
    } else {
      console.log('Boat settings already exist');
    }
    
    await mongoose.disconnect();
    console.log('Database initialization completed');
    
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
};

initializeDb(); 