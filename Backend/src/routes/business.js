const express = require('express');
const router = express.Router();
const {
  addRecommendation,
  listRecommendations,
  getRecommendation,
  endorseBusiness,
  flagBusiness
} = require('../controllers/business');
const { protect } = require('../middleware/auth');

router.route('/')
  .post(protect, addRecommendation)
  .get(protect, listRecommendations);

router.route('/:id')
  .get(protect, getRecommendation);

router.post('/:id/endorse', protect, endorseBusiness);
router.post('/:id/flag', protect, flagBusiness);

module.exports = router;
