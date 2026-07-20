const express = require('express');
const router = express.Router();
const {
  applyAuthority,
  getPendingRequests,
  approveRequest,
  rejectRequest,
  revokeAuthorityStatus
} = require('../controllers/authority');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/role');

router.post('/apply', protect, applyAuthority);
router.get('/requests', protect, admin, getPendingRequests);
router.put('/requests/:id/approve', protect, admin, approveRequest);
router.put('/requests/:id/reject', protect, admin, rejectRequest);
router.put('/:id/revoke', protect, admin, revokeAuthorityStatus);

module.exports = router;
