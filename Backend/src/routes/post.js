const express = require('express');
const router = express.Router();
const {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  attachPostImage,
  getPostCategories
} = require('../controllers/post');
const { protect } = require('../middleware/auth');

router.get('/categories', getPostCategories);

router.route('/')
  .post(protect, createPost)
  .get(protect, getPosts);

router.route('/:id')
  .get(protect, getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

router.post('/:id/images', protect, attachPostImage);

module.exports = router;
