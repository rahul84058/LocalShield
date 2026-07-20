const mongoose = require('mongoose');

const sosLogSchema = new mongoose.Schema({
  resident: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point', required: true },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  nearestAuthority: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: {
    type: String,
    enum: ['triggered', 'acknowledged', 'resolved'],
    default: 'triggered'
  },
  acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  acknowledgedAt: { type: Date }
}, { timestamps: true });

// Geospatial index for coordinates
sosLogSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('SOSLog', sosLogSchema);
