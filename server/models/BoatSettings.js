import mongoose from 'mongoose';

const boatSettingsSchema = new mongoose.Schema({
  cameraIp: {
    type: String,
    required: true
  },
  lastLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  batteryLevel: {
    type: Number,
    min: 0,
    max: 100,
    default: 100
  },
  wasteCapacity: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'maintenance', 'offline'],
    default: 'offline'
  }
}, {
  timestamps: true
});

// Create index for geospatial queries
boatSettingsSchema.index({ lastLocation: '2dsphere' });

const BoatSettings = mongoose.model('BoatSettings', boatSettingsSchema);

export default BoatSettings;