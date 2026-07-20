const express = require('express');
const router = express.Router();
const {
  triggerSOS,
  getSOSStatus,
  getSOSHistory,
  acknowledgeSOS,
  getNearbyAuthority
} = require('../controllers/sos');
const { protect } = require('../middleware/auth');
const { authority } = require('../middleware/role');

router.post('/trigger', protect, triggerSOS);
router.get('/history', protect, getSOSHistory);
router.get('/nearby-authority', protect, getNearbyAuthority);
router.get('/:id/status', protect, getSOSStatus);
router.put('/:id/acknowledge', protect, authority, acknowledgeSOS);

module.exports = router;
