const SafetyAlert = require('../models/SafetyAlert');
const User = require('../models/User');
const { getIO, getActiveUsers } = require('../config/socket');

// @desc    Broadcast a safety alert to a neighborhood
// @route   POST /api/alerts/broadcast
// @access  Private/Authority
const broadcastAlert = async (req, res) => {
  try {
    const { title, content, severity, neighborhoodId } = req.body;

    if (!title || !content || !neighborhoodId) {
      return res.status(400).json({ message: 'Title, content, and neighborhoodId are required.' });
    }

    // 1. Create the alert document
    const alert = new SafetyAlert({
      sender: req.user._id,
      neighborhood: neighborhoodId,
      title,
      content,
      severity: severity || 'high'
    });

    // 2. Fetch all residents in the target neighborhood to establish initial delivery logs
    const residents = await User.find({ neighborhood: neighborhoodId, role: 'Resident' });
    const activeUsers = getActiveUsers();

    // Set initial status as 'sent'. If user is connected online, mark it as 'delivered'
    const statusLogs = residents.map(resident => {
      const isOnline = activeUsers.has(resident._id.toString());
      return {
        user: resident._id,
        status: isOnline ? 'delivered' : 'sent',
        timestamp: new Date()
      };
    });

    alert.deliveryStatus = statusLogs;
    await alert.save();

    const populatedAlert = await SafetyAlert.findById(alert._id)
      .populate('sender', 'name role')
      .populate('neighborhood', 'name');

    // 3. Broadcast in real time via Socket.io to the neighborhood room
    const io = getIO();
    io.to(neighborhoodId.toString()).emit('alert:new', populatedAlert);

    return res.status(201).json(populatedAlert);
  } catch (err) {
    console.error('Alert broadcast error:', err);
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve active alerts for a neighborhood
// @route   GET /api/alerts/:neighborhoodId
// @access  Private
const getActiveAlerts = async (req, res) => {
  try {
    const alerts = await SafetyAlert.find({ neighborhood: req.params.neighborhoodId })
      .populate('sender', 'name role')
      .sort({ createdAt: -1 });
    return res.json(alerts);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve delivery and acknowledgement status details
// @route   GET /api/alerts/:id/delivery-status
// @access  Private/Authority
const getDeliveryStatus = async (req, res) => {
  try {
    const alert = await SafetyAlert.findById(req.params.id)
      .populate('deliveryStatus.user', 'name email status');
      
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Double check authorization: Only allow broadcaster or Admin
    if (alert.sender.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. You did not send this alert.' });
    }

    return res.json({
      alertId: alert._id,
      title: alert.title,
      deliveryStatus: alert.deliveryStatus
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve past alert history
// @route   GET /api/alerts/history
// @access  Private
const getAlertHistory = async (req, res) => {
  try {
    const query = {};
    if (req.user.role !== 'Admin') {
      query.neighborhood = req.user.neighborhood;
    }
    const alerts = await SafetyAlert.find(query)
      .populate('sender', 'name role')
      .populate('neighborhood', 'name')
      .sort({ createdAt: -1 });

    return res.json(alerts);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  broadcastAlert,
  getActiveAlerts,
  getDeliveryStatus,
  getAlertHistory
};
