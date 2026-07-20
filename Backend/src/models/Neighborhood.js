const mongoose = require('mongoose');

const neighborhoodSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  boundary: {
    type: { type: String, enum: ['Polygon'], default: 'Polygon', required: true },
    coordinates: { type: [[[Number]]], required: true } // Array of arrays of arrays of [longitude, latitude]
  },
  description: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Create 2dsphere index on boundary field for geospatial geofence queries
neighborhoodSchema.index({ boundary: '2dsphere' });

module.exports = mongoose.model('Neighborhood', neighborhoodSchema);
