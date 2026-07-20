const express = require('express');
const router = express.Router();
const {
  verifyLocation,
  submitProofOfAddress,
  getNeighborhoodBoundary,
  createNeighborhood,
  updateNeighborhood,
  getAllNeighborhoods
} = require('../controllers/neighborhood');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/role');

router.post('/verify-location', protect, verifyLocation);
router.post('/proof-of-address', protect, submitProofOfAddress);
router.get('/', protect, admin, getAllNeighborhoods);
router.get('/:id/boundary', getNeighborhoodBoundary);
router.post('/', protect, admin, createNeighborhood);
router.put('/:id', protect, admin, updateNeighborhood);

module.exports = router;
