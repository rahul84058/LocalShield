const express = require('express');
const router = express.Router();
const {
  createReport,
  listReports,
  resolveReport,
  suspendUser,
  banUser,
  reactivateUser,
  unbanUser
} = require('../controllers/report');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/role');

// Submit report
router.post('/reports', protect, createReport);

// Admin-only actions
router.get('/reports', protect, admin, listReports);
router.put('/reports/:id/resolve', protect, admin, resolveReport);
router.put('/users/:id/suspend', protect, admin, suspendUser);
router.put('/users/:id/ban', protect, admin, banUser);
router.put('/users/:id/reactivate', protect, admin, reactivateUser);
router.put('/users/:id/unban', protect, admin, unbanUser);

module.exports = router;
