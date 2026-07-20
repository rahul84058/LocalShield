const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Reaction = require('../models/Reaction');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { category, title, content, images } = req.body;
    
    if (!req.user.neighborhood) {
      return res.status(400).json({ message: 'You must belong to a verified neighborhood to create posts.' });
    }

    if (!category || !title || !content) {
      return res.status(400).json({ message: 'Category, title, and content are required.' });
    }

    const post = await Post.create({
      author: req.user._id,
      neighborhood: req.user.neighborhood,
      category,
      title,
      content,
      images: images || []
    });

    const populatedPost = await Post.findById(post._id).populate('author', 'name role isVerifiedAuthority');

    return res.status(201).json(populatedPost);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Get paginated post feed
// @route   GET /api/posts
// @access  Private
const getPosts = async (req, res) => {
  try {
    const { category, neighborhoodId, page = 1, limit = 10 } = req.query;

    const query = {};

    // Filter by neighborhood. Default to user's neighborhood if not specified and user is not admin
    if (neighborhoodId) {
      query.neighborhood = neighborhoodId;
    } else if (req.user.role !== 'Admin') {
      if (!req.user.neighborhood) {
        return res.status(400).json({ message: 'User does not belong to a verified neighborhood' });
      }
      query.neighborhood = req.user.neighborhood;
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    const skipIndex = (parseInt(page) - 1) * parseInt(limit);

    const posts = await Post.find(query)
      .populate('author', 'name role isVerifiedAuthority')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skipIndex);

    const total = await Post.countDocuments(query);

    // Enhance posts with comment count and reaction summary
    const enhancedPosts = await Promise.all(posts.map(async (post) => {
      const commentCount = await Comment.countDocuments({ post: post._id });
      
      const reactions = await Reaction.find({ post: post._id });
      const reactionCounts = { like: 0, love: 0, care: 0, sad: 0, angry: 0 };
      let userReaction = null;

      reactions.forEach(r => {
        if (reactionCounts[r.type] !== undefined) {
          reactionCounts[r.type]++;
        }
        if (r.user.toString() === req.user._id.toString()) {
          userReaction = r.type;
        }
      });

      return {
        ...post.toObject(),
        commentCount,
        reactionCounts,
        userReaction
      };
    }));

    return res.json({
      posts: enhancedPosts,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit),
      totalPosts: total
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Private
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name role isVerifiedAuthority');
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const commentCount = await Comment.countDocuments({ post: post._id });
    const reactions = await Reaction.find({ post: post._id });
    
    const reactionCounts = { like: 0, love: 0, care: 0, sad: 0, angry: 0 };
    let userReaction = null;
    
    reactions.forEach(r => {
      reactionCounts[r.type]++;
      if (r.user.toString() === req.user._id.toString()) {
        userReaction = r.type;
      }
    });

    return res.json({
      ...post.toObject(),
      commentCount,
      reactionCounts,
      userReaction
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Edit post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res) => {
  try {
    const { title, content, category, images } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Only allow author or Admin to edit
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    if (title) post.title = title;
    if (content) post.content = content;
    if (category) post.category = category;
    if (images) post.images = images;

    const updatedPost = await post.save();
    const populated = await Post.findById(updatedPost._id).populate('author', 'name role isVerifiedAuthority');

    return res.json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Only allow author or Admin to delete
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.id);
    
    // Also delete associated comments and reactions
    await Comment.deleteMany({ post: req.params.id });
    await Reaction.deleteMany({ post: req.params.id });

    return res.json({ message: 'Post removed successfully' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Attach image to post
// @route   POST /api/posts/:id/images
// @access  Private
const attachPostImage = async (req, res) => {
  try {
    const { image } = req.body; // base64 or URL
    if (!image) {
      return res.status(400).json({ message: 'Image content is required.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this post.' });
    }

    post.images.push(image);
    await post.save();

    return res.json(post);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    List available post categories
// @route   GET /api/posts/categories
// @access  Public
const getPostCategories = async (req, res) => {
  return res.json(['Safety', 'Lost-Found', 'General']);
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  attachPostImage,
  getPostCategories
};
