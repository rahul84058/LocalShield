const Comment = require('../models/Comment');
const Reaction = require('../models/Reaction');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const { getIO, getActiveUsers } = require('../config/socket');

// Helper to push notification to a user
const createAndSendNotification = async (recipientId, type, title, body, relatedId, relatedType) => {
  try {
    // Don't notify yourself
    if (recipientId.toString() === relatedId.toString()) return;

    const notification = await Notification.create({
      recipient: recipientId,
      type,
      title,
      body,
      relatedId,
      relatedType
    });

    const activeUsers = getActiveUsers();
    if (activeUsers.has(recipientId.toString())) {
      const socketId = activeUsers.get(recipientId.toString());
      const io = getIO();
      io.to(socketId).emit('notification:new', notification);
    }
  } catch (err) {
    console.error('Error sending notification:', err);
  }
};

// @desc    Get all comments for a post
// @route   GET /api/posts/:id/comments
// @access  Private
const getComments = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    
    const comments = await Comment.find({ post: post._id })
      .populate('author', 'name role')
      .sort({ createdAt: 1 });
      
    return res.json(comments);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ message: 'Comment content is required.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      content
    });

    const populated = await Comment.findById(comment._id).populate('author', 'name role');

    // Notify post author (FR-3.6.5)
    await createAndSendNotification(
      post.author,
      'Comment',
      'New Comment on your Post',
      `${req.user.name} commented on your post: "${content.substring(0, 30)}${content.length > 30 ? '...' : ''}"`,
      post._id,
      'Post'
    );

    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Edit a comment
// @route   PUT /api/comments/:id
// @access  Private
const editComment = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ message: 'Content is required.' });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to edit this comment.' });
    }

    comment.content = content;
    await comment.save();

    const populated = await Comment.findById(comment._id).populate('author', 'name role');
    return res.json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this comment.' });
    }

    await Comment.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Add a reaction to a post
// @route   POST /api/posts/:id/reactions
// @access  Private
const addReaction = async (req, res) => {
  try {
    const { type } = req.body; // e.g. 'like', 'love', 'care', 'sad', 'angry'
    if (!type) {
      return res.status(400).json({ message: 'Reaction type is required.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    // Upsert the reaction (find by post and user, update type)
    let reaction = await Reaction.findOne({ post: post._id, user: req.user._id });
    if (reaction) {
      reaction.type = type;
      await reaction.save();
    } else {
      reaction = await Reaction.create({
        post: post._id,
        user: req.user._id,
        type
      });
    }

    // Notify post author (FR-3.6.5)
    await createAndSendNotification(
      post.author,
      'Reaction',
      'New Reaction on your Post',
      `${req.user.name} reacted with "${type}" to your post.`,
      post._id,
      'Post'
    );

    return res.status(201).json(reaction);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Remove a reaction (supports both reactionId or postId in URL)
// @route   DELETE /api/reactions/:id
// @access  Private
const removeReaction = async (req, res) => {
  try {
    // Attempt deletion by reaction ID first, then fallback to post ID for user
    let reaction = await Reaction.findById(req.params.id);
    
    if (!reaction) {
      // Try to find reaction on a post with ID req.params.id for this user
      reaction = await Reaction.findOne({ post: req.params.id, user: req.user._id });
    }

    if (!reaction) {
      return res.status(404).json({ message: 'Reaction not found.' });
    }

    if (reaction.user.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to remove this reaction.' });
    }

    await Reaction.findByIdAndDelete(reaction._id);
    return res.json({ message: 'Reaction removed successfully.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getComments,
  addComment,
  editComment,
  deleteComment,
  addReaction,
  removeReaction,
  createAndSendNotification // exported for reuse in other modules
};
