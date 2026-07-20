const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile, googleAuth } = require('../controllers/auth');
const { protect } = require('../middleware/auth');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleAuth);
router.get('/profile', protect, getUserProfile);

module.exports = router;
