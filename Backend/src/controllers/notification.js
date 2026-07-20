const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Retrieve notification history
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50); // limit to latest 50 notifications
    
    return res.json(notifications);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this notification' });
    }

    notification.isRead = true;
    await notification.save();

    return res.json(notification);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Update notification preferences
// @route   PUT /api/notifications/preferences
// @access  Private
const updatePreferences = async (req, res) => {
  try {
    const { preferences } = req.body; // e.g. { Safety: true, 'Lost-Found': false, General: true }
    if (!preferences) {
      return res.status(400).json({ message: 'Preferences object is required.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Merge preferences
    user.notificationPreferences = {
      ...user.notificationPreferences,
      ...preferences
    };

    await user.save();
    return res.json({ success: true, preferences: user.notificationPreferences });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Register a device token for push notifications
// @route   POST /api/notifications/register-device
// @access  Private
const registerDevice = async (req, res) => {
  try {
    const { deviceToken, os } = req.body;
    if (!deviceToken) {
      return res.status(400).json({ message: 'Device token is required' });
    }

    // Save token to user document for push deliveries
    const user = await User.findById(req.user._id);
    user.deviceToken = deviceToken;
    user.deviceOS = os || 'Web';
    await user.save();

    return res.json({ success: true, message: 'Device registered successfully.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve unread notification count
// @route   GET /api/notifications/unread-count
// @access  Private
const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });
    return res.json({ unreadCount: count });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  updatePreferences,
  registerDevice,
  getUnreadCount
};
