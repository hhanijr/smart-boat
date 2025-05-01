import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const StatisticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true
  },
  wasteCollected: {
    total: {
      type: Number,
      default: 0
    },
    byType: {
      plastic: {
        weight: {
          type: Number,
          default: 0
        },
        items: {
          type: Number,
          default: 0
        }
      },
      metal: {
        weight: {
          type: Number,
          default: 0
        },
        items: {
          type: Number,
          default: 0
        }
      },
      organic: {
        weight: {
          type: Number,
          default: 0
        },
        items: {
          type: Number,
          default: 0
        }
      },
      other: {
        weight: {
          type: Number,
          default: 0
        },
        items: {
          type: Number,
          default: 0
        }
      }
    }
  },
  creaturesRescued: {
    total: {
      type: Number,
      default: 0
    },
    byType: {
      mammals: {
        type: Number,
        default: 0
      },
      birds: {
        type: Number,
        default: 0
      },
      reptiles: {
        type: Number,
        default: 0
      },
      fish: {
        type: Number,
        default: 0
      },
      other: {
        type: Number,
        default: 0
      }
    },
    treatments: [{
      type: {
        type: String,
        enum: ['injury', 'entanglement', 'illness', 'stranding', 'other']
      },
      count: Number,
      clinic: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Clinic'
      }
    }]
  },
  environmentalImpact: {
    emissionReduction: {
      type: Number,
      default: 0
    },
    waterQualityImprovement: {
      type: Number, // percentage
      default: 0
    },
    areasCleaned: [{
      location: {
        type: {
          type: String,
          enum: ['Point'],
          required: true
        },
        coordinates: {
          type: [Number],
          required: true
        }
      },
      area: Number, // square meters
      wasteAmount: Number,
      timeSpent: Number // minutes
    }]
  },
  operationalMetrics: {
    activeTime: {
      type: Number, // minutes
      default: 0
    },
    distanceCovered: {
      type: Number, // meters
      default: 0
    },
    energyUsage: {
      type: Number, // kWh
      default: 0
    },
    maintenanceTime: {
      type: Number, // minutes
      default: 0
    },
    fuelSaved: {
      type: Number, // liters
      default: 0
    }
  },
  locationEfficiency: [{
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true
      },
      coordinates: {
        type: [Number],
        required: true
      }
    },
    wasteCollected: Number,
    timeSpent: Number,
    efficiency: Number // waste collected per hour
  }],
  weatherConditions: {
    temperature: {
      average: Number,
      min: Number,
      max: Number
    },
    windSpeed: {
      average: Number,
      max: Number
    },
    precipitation: Number,
    waterConditions: {
      type: String,
      enum: ['calm', 'moderate', 'rough']
    }
  },
  publicEngagement: {
    websiteVisits: Number,
    socialMediaReach: Number,
    volunteerHours: Number,
    educationalEvents: [{
      name: String,
      participants: Number,
      duration: Number // minutes
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for efficient querying
StatisticsSchema.index({ 'locationEfficiency.location': '2dsphere' });
StatisticsSchema.index({ 'environmentalImpact.areasCleaned.location': '2dsphere' });

// Update timestamps on save
StatisticsSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to get date range statistics
StatisticsSchema.statics.getDateRangeStats = async function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        date: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: null,
        totalWaste: { $sum: '$wasteCollected.total' },
        totalCreatures: { $sum: '$creaturesRescued.total' },
        totalEmissionReduction: { $sum: '$environmentalImpact.emissionReduction' },
        avgWaterQuality: { $avg: '$environmentalImpact.waterQualityImprovement' },
        totalActiveTime: { $sum: '$operationalMetrics.activeTime' },
        totalDistance: { $sum: '$operationalMetrics.distanceCovered' }
      }
    }
  ]);
};

// Static method to get location efficiency
StatisticsSchema.statics.getLocationEfficiency = async function(coordinates, radius) {
  return this.aggregate([
    {
      $unwind: '$locationEfficiency'
    },
    {
      $match: {
        'locationEfficiency.location': {
          $geoWithin: {
            $centerSphere: [coordinates, radius / 6371] // radius in km to radians
          }
        }
      }
    },
    {
      $group: {
        _id: null,
        avgEfficiency: { $avg: '$locationEfficiency.efficiency' },
        totalWaste: { $sum: '$locationEfficiency.wasteCollected' },
        totalTime: { $sum: '$locationEfficiency.timeSpent' }
      }
    }
  ]);
};

// Add pagination plugin
StatisticsSchema.plugin(mongoosePaginate);

const Statistics = mongoose.model('Statistics', StatisticsSchema);

export default Statistics;