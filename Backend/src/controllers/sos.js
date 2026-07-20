const SOSLog = require('../models/SOSLog');
const User = require('../models/User');
const { getIO } = require('../config/socket');

// @desc    Trigger an emergency SOS alert
// @route   POST /api/sos/trigger
// @access  Private
const triggerSOS = async (req, res) => {
  try {
    const { coordinates } = req.body; // [lng, lat]
    if (!coordinates || coordinates.length !== 2) {
      return res.status(400).json({ message: 'GPS coordinates are required to trigger an SOS.' });
    }

    const location = {
      type: 'Point',
      coordinates: [parseFloat(coordinates[0]), parseFloat(coordinates[1])]
    };

    // 1. Find the nearest Verified Local Authority using Mongoose 2dsphere $near query
    const nearestAuth = await User.findOne({
      role: 'Verified Local Authority',
      isVerifiedAuthority: true,
      status: 'active',
      location: {
        $near: {
          $geometry: location
        }
      }
    });

    // 2. Create the SOS log entry
    const sosLog = await SOSLog.create({
      resident: req.user._id,
      location,
      nearestAuthority: nearestAuth ? nearestAuth._id : null,
      status: 'triggered'
    });

    const populated = await SOSLog.findById(sosLog._id)
      .populate('resident', 'name email')
      .populate('nearestAuthority', 'name email location');

    // 3. Broadcast the SOS alert in real-time to the 'authorities' room via Socket.io
    const io = getIO();
    io.to('authorities').emit('sos:new', populated);

    return res.status(201).json({
      success: true,
      message: 'SOS trigger broadcasted successfully to local authorities.',
      sosLog: populated
    });
  } catch (err) {
    console.error('SOS triggering failed:', err);
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve status of an SOS alert
// @route   GET /api/sos/:id/status
// @access  Private
const getSOSStatus = async (req, res) => {
  try {
    const sosLog = await SOSLog.findById(req.params.id)
      .populate('resident', 'name')
      .populate('acknowledgedBy', 'name');

    if (!sosLog) {
      return res.status(404).json({ message: 'SOS alert not found.' });
    }

    return res.json(sosLog);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve SOS alert history
// @route   GET /api/sos/history
// @access  Private/Authority or Private/Admin
const getSOSHistory = async (req, res) => {
  try {
    const query = {};
    
    // Authorities see alerts assigned to them; Admins see all
    if (req.user.role === 'Verified Local Authority') {
      query.$or = [
        { nearestAuthority: req.user._id },
        { acknowledgedBy: req.user._id }
      ];
    } else if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Privileged access required.' });
    }

    const history = await SOSLog.find(query)
      .populate('resident', 'name email')
      .populate('acknowledgedBy', 'name')
      .populate('nearestAuthority', 'name')
      .sort({ createdAt: -1 });

    return res.json(history);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Acknowledge an SOS alert
// @route   PUT /api/sos/:id/acknowledge
// @access  Private/Authority
const acknowledgeSOS = async (req, res) => {
  try {
    const sosLog = await SOSLog.findById(req.params.id);
    if (!sosLog) {
      return res.status(404).json({ message: 'SOS alert not found.' });
    }

    sosLog.status = 'acknowledged';
    sosLog.acknowledgedBy = req.user._id;
    sosLog.acknowledgedAt = new Date();
    await sosLog.save();

    const populated = await SOSLog.findById(sosLog._id)
      .populate('resident', 'name email')
      .populate('acknowledgedBy', 'name email');

    // Notify the triggering resident in real-time if they are online
    // Wait, let's look at socket.js mapping to fetch the resident's socket
    const { getActiveUsers } = require('../config/socket');
    const activeUsers = getActiveUsers();
    const residentId = sosLog.resident.toString();
    
    if (activeUsers.has(residentId)) {
      const socketId = activeUsers.get(residentId);
      const io = getIO();
      io.to(socketId).emit('sos:acknowledged', populated);
    }

    return res.json({ success: true, message: 'SOS alert acknowledged successfully.', sosLog: populated });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve nearest Verified Local Authority
// @route   GET /api/sos/nearby-authority
// @access  Private
const getNearbyAuthority = async (req, res) => {
  try {
    const { longitude, latitude } = req.query;
    if (!longitude || !latitude) {
      return res.status(400).json({ message: 'GPS coordinates are required to query nearby authorities.' });
    }

    const location = [parseFloat(longitude), parseFloat(latitude)];

    const nearestAuth = await User.findOne({
      role: 'Verified Local Authority',
      isVerifiedAuthority: true,
      status: 'active',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: location
          }
        }
      }
    }).select('name email location');

    if (!nearestAuth) {
      return res.status(404).json({ message: 'No local authorities found near your coordinates.' });
    }

    return res.json(nearestAuth);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  triggerSOS,
  getSOSStatus,
  getSOSHistory,
  acknowledgeSOS,
  getNearbyAuthority
};
