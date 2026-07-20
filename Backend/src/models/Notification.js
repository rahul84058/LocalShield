const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['Alert', 'Comment', 'Reaction', 'Reply', 'Moderation'],
    required: true
  },
  title: { type: String, required: true },
  body: { type: String, required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId },
  relatedType: { type: String }, // e.g. "Post", "Comment", "SafetyAlert"
  isRead: { type: Boolean, default: false },
  priority: {
    type: String,
    enum: ['low', 'high'],
    default: 'low'
  }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
