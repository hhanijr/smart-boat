import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const ClinicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: function(v) {
          return v.length === 2 && 
                 v[0] >= -180 && v[0] <= 180 && 
                 v[1] >= -90 && v[1] <= 90;
        },
        message: 'Invalid coordinates'
      }
    }
  },
  address: {
    type: String,
    required: [true, 'Address is required']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^\+?[\d\s-]+$/, 'Please enter a valid phone number']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  vetDetails: {
    name: {
      type: String,
      required: true
    },
    specialization: {
      type: String,
      default: 'Marine Life'
    },
    qualifications: [String],
    licenseNumber: String,
    yearsOfExperience: Number
  },
  ratings: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  averageRating: {
    type: Number,
    default: 0
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  approved: {
    type: Boolean,
    default: false,
    index: true // Add index for faster queries
  },
  operatingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  emergencyAvailable: {
    type: Boolean,
    default: false
  },
  services: [{
    name: String,
    description: String,
    price: Number
  }],
  facilities: [{
    type: String,
    enum: ['Surgery', 'X-Ray', 'Laboratory', 'Rehabilitation', 'Emergency Care']
  }],
  images: [{
    url: String,
    caption: String
  }],
  socialMedia: {
    facebook: String,
    instagram: String,
    twitter: String,
    website: String
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true // Add index for sorting
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
ClinicSchema.index({ location: '2dsphere' });
ClinicSchema.index({ 'vetDetails.name': 1 });

// Update timestamps on save
ClinicSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  if (this.isModified('ratings')) {
    const totalRating = this.ratings.reduce((sum, rating) => sum + rating.rating, 0);
    this.averageRating = this.ratings.length > 0 ? totalRating / this.ratings.length : 0;
    this.totalRatings = this.ratings.length;
  }
  
  next();
});

// Static method to find nearby clinics
ClinicSchema.statics.findNearby = async function(coordinates, maxDistance = 10000, filters = {}) {
  const query = {
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    },
    ...filters
  };

  return this.find(query)
    .select('-__v')
    .sort('-averageRating');
};

// Instance method to add rating
ClinicSchema.methods.addRating = async function(userId, rating, comment) {
  const existingRatingIndex = this.ratings.findIndex(r => 
    r.user.toString() === userId.toString()
  );
  
  if (existingRatingIndex > -1) {
    this.ratings[existingRatingIndex] = {
      user: userId,
      rating,
      comment,
      date: new Date()
    };
  } else {
    this.ratings.push({
      user: userId,
      rating,
      comment,
      date: new Date()
    });
  }
  
  await this.save();
  return this;
};

// Add pagination plugin
ClinicSchema.plugin(mongoosePaginate);

const Clinic = mongoose.model('Clinic', ClinicSchema);

export default Clinic;