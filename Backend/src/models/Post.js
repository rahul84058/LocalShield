const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  neighborhood: { type: mongoose.Schema.Types.ObjectId, ref: 'Neighborhood', required: true },
  category: {
    type: String,
    enum: ['Safety', 'Lost-Found', 'General'],
    required: true
  },
  title: { type: String, required: true },
  content: { type: String, required: true },
  images: [{ type: String }] // Array of image URLs or base64 paths
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);
