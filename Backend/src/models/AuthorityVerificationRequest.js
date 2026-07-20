const mongoose = require('mongoose');

const authorityVerificationRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  officialIdType: { type: String, required: true }, // e.g. "Police ID badge", "RWA authorization letter"
  documentUrl: { type: String, required: true }, // file upload path or base64 data
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  adminRemarks: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('AuthorityVerificationRequest', authorityVerificationRequestSchema);
