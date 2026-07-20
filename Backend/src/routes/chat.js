const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getChatHistory, postMessage, getConversations, getConversationMessages, getOrCreateConversation } = require('../controllers/chat');

router.route('/')
  .get(protect, getChatHistory)
  .post(protect, postMessage);

router.route('/conversations')
  .get(protect, getConversations)
  .post(protect, getOrCreateConversation);

router.get('/conversations/:id/messages', protect, getConversationMessages);

module.exports = router;
