const express = require('express');
const router = express.Router();
const {
  broadcastAlert,
  getActiveAlerts,
  getDeliveryStatus,
  getAlertHistory
} = require('../controllers/alert');
const { protect } = require('../middleware/auth');
const { authority } = require('../middleware/role');

router.post('/broadcast', protect, authority, broadcastAlert);
router.get('/history', protect, getAlertHistory);
router.get('/:neighborhoodId', protect, getActiveAlerts);
router.get('/:id/delivery-status', protect, authority, getDeliveryStatus);

module.exports = router;
