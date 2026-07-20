const AuthorityVerificationRequest = require('../models/AuthorityVerificationRequest');
const User = require('../models/User');

// @desc    Submit authority verification request
// @route   POST /api/authority/apply
// @access  Private
const applyAuthority = async (req, res) => {
  try {
    const { officialIdType, documentUrl } = req.body;
    if (!officialIdType || !documentUrl) {
      return res.status(400).json({ message: 'Official ID type and credential document are required.' });
    }

    // Check if there's already an active application
    const existing = await AuthorityVerificationRequest.findOne({ user: req.user._id, status: 'pending' });
    if (existing) {
      return res.status(400).json({ message: 'You already have a pending verification request.' });
    }

    const request = await AuthorityVerificationRequest.create({
      user: req.user._id,
      officialIdType,
      documentUrl
    });

    return res.status(201).json(request);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    List pending verification requests
// @route   GET /api/authority/requests
// @access  Private/Admin
const getPendingRequests = async (req, res) => {
  try {
    const requests = await AuthorityVerificationRequest.find({ status: 'pending' })
      .populate('user', 'name email location');
    return res.json(requests);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Approve authority verification request
// @route   PUT /api/authority/requests/:id/approve
// @access  Private/Admin
const approveRequest = async (req, res) => {
  try {
    const request = await AuthorityVerificationRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = 'approved';
    if (req.body.adminRemarks) {
      request.adminRemarks = req.body.adminRemarks;
    }
    await request.save();

    // Upgrade the user to Verified Local Authority
    await User.findByIdAndUpdate(request.user, {
      isVerifiedAuthority: true,
      role: 'Verified Local Authority'
    });

    return res.json({ success: true, message: 'Authority request approved. User upgraded to Verified Local Authority.', request });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Reject authority verification request
// @route   PUT /api/authority/requests/:id/reject
// @access  Private/Admin
const rejectRequest = async (req, res) => {
  try {
    const request = await AuthorityVerificationRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = 'rejected';
    request.adminRemarks = req.body.adminRemarks || 'Rejected by administrator';
    await request.save();

    return res.json({ success: true, message: 'Authority request rejected.', request });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Revoke authority verification status
// @route   PUT /api/authority/:id/revoke
// @access  Private/Admin
const revokeAuthorityStatus = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isVerifiedAuthority = false;
    user.role = 'Resident'; // Downgrade back to Resident
    await user.save();

    // Archive or update verification requests for this user
    await AuthorityVerificationRequest.updateMany(
      { user: userId, status: 'approved' },
      { $set: { status: 'rejected', adminRemarks: 'Authority revoked by admin' } }
    );

    return res.json({ success: true, message: 'Authority privileges revoked successfully.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  applyAuthority,
  getPendingRequests,
  approveRequest,
  rejectRequest,
  revokeAuthorityStatus
};
