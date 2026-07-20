const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  updatePreferences,
  registerDevice,
  getUnreadCount
} = require('../controllers/notification');
const { protect } = require('../middleware/auth');

router.get('/', protect, getNotifications);
router.get('/unread-count', protect, getUnreadCount);
router.put('/preferences', protect, updatePreferences);
router.post('/register-device', protect, registerDevice);
router.put('/:id/read', protect, markAsRead);

module.exports = router;
