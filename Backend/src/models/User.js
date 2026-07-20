const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Optional for Google OAuth users
  role: {
    type: String,
    enum: ['Resident', 'Verified Local Authority', 'Admin'],
    default: 'Resident'
  },
  isVerifiedAuthority: { type: Boolean, default: false },
  neighborhood: { type: mongoose.Schema.Types.ObjectId, ref: 'Neighborhood' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'banned'],
    default: 'active'
  },
  notificationPreferences: {
    Safety: { type: Boolean, default: true },
    'Lost-Found': { type: Boolean, default: true },
    General: { type: Boolean, default: true }
  }
}, { timestamps: true });

// Create 2dsphere index on location for nearest-authority lookups
userSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('User', userSchema);
