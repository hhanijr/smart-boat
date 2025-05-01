import mongoose from 'mongoose';

const streamSettingsSchema = new mongoose.Schema({
  streamUrl: {
    type: String,
    required: [true, 'Stream URL is required'],
    validate: {
      validator: function(v) {
        // Basic URL validation
        try {
          new URL(v);
          return true;
        } catch (e) {
          return false;
        }
      },
      message: 'Invalid stream URL format'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  resolution: {
    type: String,
    enum: ['720p', '1080p', '1440p', '4K'],
    default: '1080p'
  },
  frameRate: {
    type: Number,
    min: 1,
    max: 60,
    default: 30
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  name: {
    type: String,
    default: 'Main Camera'
  },
  description: {
    type: String,
    default: 'Primary boat camera stream'
  }
}, {
  timestamps: true
});

// Ensure only one active settings document exists
streamSettingsSchema.pre('save', async function(next) {
  if (this.isActive) {
    await this.constructor.updateMany(
      { _id: { $ne: this._id } },
      { isActive: false }
    );
  }
  next();
});

// إضافة index على حقل isActive لتحسين الأداء
streamSettingsSchema.index({ isActive: 1 });

const StreamSettings = mongoose.model('StreamSettings', streamSettingsSchema);

export default StreamSettings; 