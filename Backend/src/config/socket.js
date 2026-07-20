const socketio = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SafetyAlert = require('../models/SafetyAlert');

let io;
const activeUsers = new Map(); // userId string -> socketId string

const initSocket = (server) => {
  io = socketio(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  // Socket.io JWT Authentication Middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey_change_me_in_prod');
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      if (user.status === 'suspended' || user.status === 'banned') {
        return next(new Error(`Authentication error: Account is ${user.status}`));
      }

      socket.user = user;
      next();
    } catch (err) {
      console.error('Socket authentication failed:', err.message);
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const user = socket.user;
    console.log(`Socket connected: ${user.name} (${user.role})`);
    
    activeUsers.set(user._id.toString(), socket.id);

    // Join neighborhood room
    if (user.neighborhood) {
      const room = user.neighborhood.toString();
      socket.join(room);
      console.log(`User ${user.name} joined room ${room}`);

      // Deliver queued alerts (alerts created after last connection that are not marked as sent/delivered/acknowledged)
      await deliverQueuedAlerts(socket, user);
    }

    // Join authorities room for receiving emergency SOS alerts
    if (user.role === 'Verified Local Authority' || user.isVerifiedAuthority) {
      socket.join('authorities');
      console.log(`Verified Authority ${user.name} joined 'authorities' room`);
    }

    // Handle acknowledgement from client
    socket.on('alert:ack', async (data) => {
      const { alertId } = data;
      try {
        const alert = await SafetyAlert.findById(alertId);
        if (alert) {
          const existing = alert.deliveryStatus.find(ds => ds.user.toString() === user._id.toString());
          if (!existing) {
            alert.deliveryStatus.push({
              user: user._id,
              status: 'acknowledged',
              timestamp: new Date()
            });
            await alert.save();
            console.log(`Alert ${alertId} acknowledged by user ${user.name}`);
          } else if (existing.status !== 'acknowledged') {
            existing.status = 'acknowledged';
            existing.timestamp = new Date();
            await alert.save();
          }
          // Notify broadcasters if needed
          socket.emit('alert:ack_confirm', { alertId, status: 'acknowledged' });
        }
      } catch (err) {
        console.error('Error handling alert acknowledgement:', err);
      }
    });

    socket.on('disconnect', () => {
      activeUsers.delete(user._id.toString());
      console.log(`Socket disconnected: ${user.name}`);
    });
  });

  return io;
};

// Deliver queued safety alerts to user upon connection
const deliverQueuedAlerts = async (socket, user) => {
  try {
    const alerts = await SafetyAlert.find({ neighborhood: user.neighborhood })
      .sort({ createdAt: -1 })
      .limit(10); // Check the latest 10 alerts

    for (const alert of alerts) {
      const statusEntry = alert.deliveryStatus.find(ds => ds.user.toString() === user._id.toString());
      
      // If user hasn't received this alert yet
      if (!statusEntry) {
        socket.emit('alert:new', alert);
        
        // Log that it was delivered
        alert.deliveryStatus.push({
          user: user._id,
          status: 'delivered',
          timestamp: new Date()
        });
        await alert.save();
      }
    }
  } catch (err) {
    console.error('Error delivering queued alerts:', err);
  }
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

const getActiveUsers = () => activeUsers;

module.exports = { initSocket, getIO, getActiveUsers };
