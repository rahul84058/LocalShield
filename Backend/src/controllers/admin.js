const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Reaction = require('../models/Reaction');
const Report = require('../models/Report');
const SOSLog = require('../models/SOSLog');
const Neighborhood = require('../models/Neighborhood');

// Mock platform settings in-memory
let platformSettings = {
  allowSelfRegistration: true,
  moderationThresholdFlags: 3,
  enableSmsNotifications: false,
  retentionPeriodSosLogsDays: 90
};

// @desc    List and manage user accounts
// @route   GET /api/admin/users
// @access  Private/Admin
const listUsers = async (req, res) => {
  try {
    const users = await User.find().populate('neighborhood', 'name');
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve platform usage summary for dashboard
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardSummary = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const residents = await User.countDocuments({ role: 'Resident' });
    const authorities = await User.countDocuments({ role: 'Verified Local Authority' });
    const admins = await User.countDocuments({ role: 'Admin' });

    const totalPosts = await Post.countDocuments();
    const safetyPosts = await Post.countDocuments({ category: 'Safety' });
    const generalPosts = await Post.countDocuments({ category: 'General' });
    const lostFoundPosts = await Post.countDocuments({ category: 'Lost-Found' });

    const activeReports = await Report.countDocuments({ status: 'pending' });
    const activeSos = await SOSLog.countDocuments({ status: 'triggered' });
    const totalNeighborhoods = await Neighborhood.countDocuments();

    return res.json({
      users: { total: totalUsers, residents, authorities, admins },
      posts: { total: totalPosts, safety: safetyPosts, general: generalPosts, lostFound: lostFoundPosts },
      moderation: { pendingReports: activeReports },
      sos: { activeSOSCount: activeSos },
      neighborhoodsCount: totalNeighborhoods
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve moderation and engagement analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res) => {
  try {
    const totalComments = await Comment.countDocuments();
    const totalReactions = await Reaction.countDocuments();
    
    // Safety alerts vs SOS logs count
    const safetyAlertsCount = await Post.countDocuments({ category: 'Safety' });
    const totalSosTriggers = await SOSLog.countDocuments();

    // Grouping user status count
    const activeUsers = await User.countDocuments({ status: 'active' });
    const suspendedUsers = await User.countDocuments({ status: 'suspended' });
    const bannedUsers = await User.countDocuments({ status: 'banned' });

    return res.json({
      engagement: {
        comments: totalComments,
        reactions: totalReactions,
        interactionRatio: totalPosts > 0 ? (totalComments + totalReactions) / totalPosts : 0
      },
      safetyMetrics: {
        alertsBroadcasted: safetyAlertsCount,
        emergencySosTriggered: totalSosTriggers
      },
      userStatuses: {
        active: activeUsers,
        suspended: suspendedUsers,
        banned: bannedUsers
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Update neighborhood configurations
// @route   PUT /api/admin/neighborhoods/:id
// @access  Private/Admin
const updateNeighborhoodConfig = async (req, res) => {
  try {
    const { name, description } = req.body;
    const neighborhood = await Neighborhood.findById(req.params.id);
    if (!neighborhood) {
      return res.status(404).json({ message: 'Neighborhood not found' });
    }

    if (name) neighborhood.name = name;
    if (description) neighborhood.description = description;
    
    await neighborhood.save();
    return res.json(neighborhood);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Update platform-wide settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
const updatePlatformSettings = async (req, res) => {
  try {
    const { settings } = req.body;
    if (!settings) {
      return res.status(400).json({ message: 'Settings payload is required' });
    }

    platformSettings = {
      ...platformSettings,
      ...settings
    };

    return res.json({ success: true, settings: platformSettings });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  listUsers,
  getDashboardSummary,
  getAnalytics,
  updateNeighborhoodConfig,
  updatePlatformSettings
};
