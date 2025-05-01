import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Define schemas
const messageSchema = new mongoose.Schema({
  user: String,
  text: String,
  time: Date
});

const boatDataSchema = new mongoose.Schema({
  batteryLevel: Number,
  wasteCapacity: Number,
  location: {
    lat: Number,
    lng: Number
  },
  status: String,
  timestamp: Date
});

const Message = mongoose.model('Message', messageSchema);
const BoatData = mongoose.model('BoatData', boatDataSchema);

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/smartBoatDB');
    console.log('MongoDB Connected Successfully');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

// Test data
const testMessages = [
  {
    user: 'System',
    text: 'Welcome to the smart boat monitoring system!',
    time: new Date()
  },
  {
    user: 'Admin',
    text: 'System initialized successfully',
    time: new Date()
  }
];

const testBoatData = {
  batteryLevel: 85,
  wasteCapacity: 30,
  location: {
    lat: 25.197197,
    lng: 55.274376
  },
  status: 'active',
  timestamp: new Date()
};

// Test boat settings data
const testBoatSettings = {
  cameraIp: '192.168.1.100',
  lastLocation: {
    type: 'Point',
    coordinates: [55.274376, 25.197197]
  },
  batteryLevel: 85,
  wasteCapacity: 30,
  status: 'active'
};

// Store test data
const storeTestData = async () => {
  try {
    // Store messages
    for (const message of testMessages) {
      const newMessage = new Message(message);
      await newMessage.save();
      console.log('Message stored:', message.text);
    }

    // Store boat data
    const newBoatData = new BoatData(testBoatData);
    await newBoatData.save();
    console.log('Boat data stored:', testBoatData);

    // Store boat settings
    const BoatSettings = mongoose.model('BoatSettings', new mongoose.Schema({
      cameraIp: String,
      lastLocation: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: [Number]
      },
      batteryLevel: Number,
      wasteCapacity: Number,
      status: String
    }));
    
    const newBoatSettings = new BoatSettings(testBoatSettings);
    await newBoatSettings.save();
    console.log('Boat settings stored:', testBoatSettings);

    console.log('All test data stored successfully!');
  } catch (err) {
    console.error('Error storing test data:', err);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
};

// Run the test
connectDB().then(storeTestData); 