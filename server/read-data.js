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

// Read and display data
const readData = async () => {
  try {
    // Read messages
    const messages = await Message.find().sort({ time: -1 });
    console.log('\nStored Messages:');
    messages.forEach(msg => {
      console.log(`[${msg.time.toLocaleString()}] ${msg.user}: ${msg.text}`);
    });

    // Read boat data
    const boatData = await BoatData.findOne().sort({ timestamp: -1 });
    console.log('\nLatest Boat Data:');
    console.log(JSON.stringify(boatData, null, 2));

  } catch (err) {
    console.error('Error reading data:', err);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
  }
};

// Run the read operation
connectDB().then(readData); 