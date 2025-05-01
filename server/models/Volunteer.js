import mongoose from 'mongoose';

const VolunteerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required']
  },
  type: {
    type: String,
    enum: ['vet', 'engineer', 'general'],
    required: true
  },
  experience: String,
  availability: String,
  clinic: {
    name: {
      type: String,
      required: function() {
        return this.type === 'vet';
      }
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        required: function() {
          return this.type === 'vet';
        },
        validate: {
          validator: function(coords) {
            return Array.isArray(coords) && coords.length === 2 && 
                   typeof coords[0] === 'number' && typeof coords[1] === 'number';
          },
          message: 'Coordinates must be an array of two numbers [longitude, latitude]'
        }
      }
    }
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

VolunteerSchema.index({ 'clinic.location': '2dsphere' });

const Volunteer = mongoose.model('Volunteer', VolunteerSchema);

export default Volunteer;