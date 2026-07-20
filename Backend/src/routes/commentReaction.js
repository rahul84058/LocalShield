const express = require('express');
const router = express.Router();
const {
  getComments,
  addComment,
  editComment,
  deleteComment,
  addReaction,
  removeReaction
} = require('../controllers/commentReaction');
const { protect } = require('../middleware/auth');

// Comments on posts
router.get('/posts/:id/comments', protect, getComments);
router.post('/posts/:id/comments', protect, addComment);
router.put('/comments/:id', protect, editComment);
router.delete('/comments/:id', protect, deleteComment);

// Reactions on posts
router.post('/posts/:id/reactions', protect, addReaction);
router.delete('/reactions/:id', protect, removeReaction);

module.exports = router;
