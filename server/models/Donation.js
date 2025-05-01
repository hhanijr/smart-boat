import mongoose from 'mongoose';

const DonationSchema = new mongoose.Schema({
  donor: {
    name: {
      type: String,
      required: [true, 'Donor name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Donor email is required'],
      lowercase: true,
      trim: true
    },
    phone: String
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [1, 'Amount must be at least 1']
  },
  currency: {
    type: String,
    required: true,
    default: 'USD',
    uppercase: true
  },
  paymentType: {
    type: String,
    enum: ['one-time', 'monthly'],
    default: 'one-time'
  },
  message: String,
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Donation = mongoose.model('Donation', DonationSchema);

export default Donation;