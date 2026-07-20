const Business = require('../models/Business');

// @desc    Add a local business recommendation
// @route   POST /api/businesses
// @access  Private
const addRecommendation = async (req, res) => {
  try {
    const { name, category, description } = req.body;

    if (!req.user.neighborhood) {
      return res.status(400).json({ message: 'You must belong to a verified neighborhood to recommend businesses.' });
    }

    if (!name || !category || !description) {
      return res.status(400).json({ message: 'Name, category, and description are required.' });
    }

    const business = await Business.create({
      name,
      category,
      description,
      neighborhood: req.user.neighborhood,
      recommendedBy: req.user._id
    });

    return res.status(201).json(business);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    List business recommendations
// @route   GET /api/businesses
// @access  Private
const listRecommendations = async (req, res) => {
  try {
    const { category, neighborhoodId, sortBy = 'rating' } = req.query;

    const query = { isFlagged: false };

    // Filter by neighborhood. Default to user's neighborhood
    if (neighborhoodId) {
      query.neighborhood = neighborhoodId;
    } else if (req.user.role !== 'Admin') {
      if (!req.user.neighborhood) {
        return res.status(400).json({ message: 'User does not belong to a verified neighborhood' });
      }
      query.neighborhood = req.user.neighborhood;
    }

    if (category) {
      query.category = category;
    }

    let recommendations = await Business.find(query)
      .populate('recommendedBy', 'name');

    // Sort the list as requested in FR-3.5.5
    if (sortBy === 'endorsements') {
      recommendations.sort((a, b) => b.endorsements.length - a.endorsements.length);
    } else {
      // Default: sort by averageRating
      recommendations.sort((a, b) => b.averageRating - a.averageRating);
    }

    return res.json(recommendations);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Retrieve single recommendation
// @route   GET /api/businesses/:id
// @access  Private
const getRecommendation = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id)
      .populate('recommendedBy', 'name')
      .populate('ratings.user', 'name');

    if (!business) {
      return res.status(404).json({ message: 'Business recommendation not found' });
    }

    return res.json(business);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Endorse or rate a business
// @route   POST /api/businesses/:id/endorse
// @access  Private
const endorseBusiness = async (req, res) => {
  try {
    const { rating, review, endorse } = req.body;
    const business = await Business.findById(req.params.id);

    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    // Handle endorsement toggle
    if (endorse !== undefined) {
      const index = business.endorsements.indexOf(req.user._id);
      if (endorse && index === -1) {
        business.endorsements.push(req.user._id);
      } else if (!endorse && index !== -1) {
        business.endorsements.splice(index, 1);
      }
    }

    // Handle rating/review submission
    if (rating !== undefined) {
      const parsedRating = parseInt(rating);
      if (parsedRating < 1 || parsedRating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5' });
      }

      // Check if user already rated. If so, update it, otherwise push new
      const existingRating = business.ratings.find(r => r.user.toString() === req.user._id.toString());
      if (existingRating) {
        existingRating.rating = parsedRating;
        if (review) existingRating.review = review;
        existingRating.createdAt = new Date();
      } else {
        business.ratings.push({
          user: req.user._id,
          rating: parsedRating,
          review
        });
      }
    }

    await business.save(); // pre-save recalculates average rating automatically

    const updated = await Business.findById(business._id)
      .populate('recommendedBy', 'name')
      .populate('ratings.user', 'name');

    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Flag a business as inaccurate or spam
// @route   POST /api/businesses/:id/flag
// @access  Private
const flagBusiness = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ message: 'Reason for flagging is required.' });
    }

    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    // Check if user already flagged
    const alreadyFlagged = business.flags.some(f => f.user.toString() === req.user._id.toString());
    if (alreadyFlagged) {
      return res.status(400).json({ message: 'You have already flagged this business recommendation.' });
    }

    business.flags.push({
      user: req.user._id,
      reason
    });

    // Auto flag list if flags cross threshold of 3
    if (business.flags.length >= 3) {
      business.isFlagged = true;
    }

    await business.save();
    return res.json({ success: true, message: 'Business recommendation flagged successfully.', flagsCount: business.flags.length });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  addRecommendation,
  listRecommendations,
  getRecommendation,
  endorseBusiness,
  flagBusiness
};
