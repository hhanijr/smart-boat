import mongoose from 'mongoose';
import mongooseGeojson from 'mongoose-geojson-schema';

const BoatDataSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    required: true,
    index: true
  },
  location: {
    type: mongoose.Schema.Types.GeoJSON,
    required: true,
    index: '2dsphere'
  },
  batteryLevel: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    validate: {
      validator: Number.isInteger,
      message: 'Battery level must be an integer'
    }
  },
  wasteCapacity: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    validate: {
      validator: Number.isInteger,
      message: 'Waste capacity must be an integer'
    }
  },
  status: {
    type: String,
    enum: ['active', 'idle', 'maintenance', 'emergency', 'offline'],
    default: 'active',
    required: true
  },
  telemetry: {
    speed: {
      type: Number,
      min: 0,
      required: true,
      default: 0
    },
    heading: {
      type: Number,
      min: 0,
      max: 359,
      required: true,
      default: 0
    },
    depth: {
      type: Number,
      min: 0,
      required: true,
      default: 0
    },
    temperature: {
      water: Number,
      ambient: Number
    },
    humidity: {
      type: Number,
      min: 0,
      max: 100
    },
    windSpeed: Number,
    windDirection: {
      type: Number,
      min: 0,
      max: 359
    }
  },
  camera: {
    enabled: {
      type: Boolean,
      default: true
    },
    ipAddress: String,
    streamUrl: String,
    status: {
      type: String,
      enum: ['online', 'offline', 'error'],
      default: 'online'
    },
    lastPing: Date
  },
  wasteCollected: {
    total: {
      type: Number,
      default: 0
    },
    types: {
      plastic: {
        type: Number,
        default: 0
      },
      metal: {
        type: Number,
        default: 0
      },
      organic: {
        type: Number,
        default: 0
      },
      other: {
        type: Number,
        default: 0
      }
    },
    lastCollection: Date
  },
  maintenance: {
    lastMaintenance: Date,
    nextScheduled: Date,
    status: {
      type: String,
      enum: ['ok', 'due', 'overdue', 'in_progress'],
      default: 'ok'
    },
    issues: [{
      type: String,
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      reported: Date,
      resolved: Date
    }]
  },
  alerts: [{
    type: {
      type: String,
      enum: ['low_battery', 'full_capacity', 'system_error', 'maintenance_due', 'emergency'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'error', 'critical'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    resolved: {
      type: Boolean,
      default: false
    },
    resolvedAt: Date,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  mission: {
    current: {
      id: String,
      type: {
        type: String,
        enum: ['patrol', 'cleanup', 'rescue', 'maintenance']
      },
      startTime: Date,
      estimatedEndTime: Date,
      status: {
        type: String,
        enum: ['preparing', 'in_progress', 'completed', 'aborted']
      },
      area: mongoose.Schema.Types.GeoJSON
    },
    history: [{
      id: String,
      type: {
        type: String,
        enum: ['patrol', 'cleanup', 'rescue', 'maintenance']
      },
      startTime: Date,
      endTime: Date,
      status: {
        type: String,
        enum: ['completed', 'aborted']
      },
      statistics: {
        wasteCollected: Number,
        distanceCovered: Number,
        duration: Number
      }
    }]
  }
});

// Indexes for efficient querying
BoatDataSchema.index({ timestamp: -1 });
BoatDataSchema.index({ 'alerts.resolved': 1, 'alerts.severity': 1 });
BoatDataSchema.index({ status: 1 });

// Instance method to add alert
BoatDataSchema.methods.addAlert = async function(type, message, severity) {
  this.alerts.push({
    type,
    message,
    severity,
    timestamp: new Date()
  });
  await this.save();
  return this;
};

// Instance method to resolve alert
BoatDataSchema.methods.resolveAlert = async function(alertId, userId) {
  const alert = this.alerts.id(alertId);
  if (alert) {
    alert.resolved = true;
    alert.resolvedAt = new Date();
    alert.resolvedBy = userId;
    await this.save();
  }
  return this;
};

// Static method to get latest status
BoatDataSchema.statics.getLatestStatus = async function() {
  return this.findOne().sort({ timestamp: -1 });
};

const BoatData = mongoose.model('BoatData', BoatDataSchema);

export default BoatData;