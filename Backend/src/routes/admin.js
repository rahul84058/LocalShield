const express = require('express');
const router = express.Router();
const {
  listUsers,
  getDashboardSummary,
  getAnalytics,
  updateNeighborhoodConfig,
  updatePlatformSettings
} = require('../controllers/admin');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/role');

router.get('/users', protect, admin, listUsers);
router.get('/dashboard', protect, admin, getDashboardSummary);
router.get('/analytics', protect, admin, getAnalytics);
router.put('/neighborhoods/:id', protect, admin, updateNeighborhoodConfig);
router.put('/settings', protect, admin, updatePlatformSettings);

module.exports = router;
