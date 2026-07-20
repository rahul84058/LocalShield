const Report = require('../models/Report');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// @desc    Submit a report against a post, comment, or user
// @route   POST /api/reports
// @access  Private
const createReport = async (req, res) => {
  try {
    const { targetType, targetId, reason } = req.body;

    if (!targetType || !targetId || !reason) {
      return res.status(400).json({ message: 'Target type, Target ID, and reason are required.' });
    }

    const report = await Report.create({
      reportedBy: req.user._id,
      targetType,
      targetId,
      reason
    });

    return res.status(201).json(report);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    List submitted reports
// @route   GET /api/reports
// @access  Private/Admin
const listReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reportedBy', 'name email')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 });
    
    return res.json(reports);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Resolve a report
// @route   PUT /api/reports/:id/resolve
// @access  Private/Admin
const resolveReport = async (req, res) => {
  try {
    const { resolution, actionTaken } = req.body; // e.g. "Removed post", "Dismissed"
    if (!resolution) {
      return res.status(400).json({ message: 'Resolution details are required.' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    report.status = 'resolved';
    report.resolution = resolution;
    report.resolvedBy = req.user._id;
    await report.save();

    // If Admin wants to delete the target content programmatically
    if (actionTaken === 'delete') {
      if (report.targetType === 'Post') {
        await Post.findByIdAndDelete(report.targetId);
        await Comment.deleteMany({ post: report.targetId });
      } else if (report.targetType === 'Comment') {
        await Comment.findByIdAndDelete(report.targetId);
      } else if (report.targetType === 'User') {
        await User.findByIdAndUpdate(report.targetId, { status: 'suspended' });
      }
    }

    return res.json({ success: true, message: 'Report resolved successfully.', report });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Suspend a user account
// @route   PUT /api/users/:id/suspend
// @access  Private/Admin
const suspendUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.status = 'suspended';
    await user.save();

    return res.json({ success: true, message: 'User account has been suspended.', user: { _id: user._id, name: user.name, status: user.status } });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Ban a user account
// @route   PUT /api/users/:id/ban
// @access  Private/Admin
const banUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.status = 'banned';
    await user.save();

    return res.json({ success: true, message: 'User account has been banned.', user: { _id: user._id, name: user.name, status: user.status } });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Reactivate a suspended user account
// @route   PUT /api/users/:id/reactivate
// @access  Private/Admin
const reactivateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.status === 'banned') {
      return res.status(400).json({ message: 'Banned users cannot be reactivated.' });
    }

    user.status = 'active';
    await user.save();

    return res.json({ success: true, message: 'User account has been reactivated.', user: { _id: user._id, name: user.name, status: user.status } });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Unban a user account
// @route   PUT /api/users/:id/unban
// @access  Private/Admin
const unbanUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.status !== 'banned') {
      return res.status(400).json({ message: 'Only banned users can be unbanned.' });
    }

    user.status = 'active';
    await user.save();

    return res.json({ success: true, message: 'User account has been unbanned.', user: { _id: user._id, name: user.name, status: user.status } });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createReport,
  listReports,
  resolveReport,
  suspendUser,
  banUser,
  reactivateUser,
  unbanUser
};
