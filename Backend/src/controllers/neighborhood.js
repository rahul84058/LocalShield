const Neighborhood = require('../models/Neighborhood');
const User = require('../models/User');

// @desc    Verify resident location against geofences
// @route   POST /api/neighborhoods/verify-location
// @access  Private
const verifyLocation = async (req, res) => {
  try {
    const { coordinates } = req.body; // [lng, lat]
    if (!coordinates || coordinates.length !== 2) {
      return res.status(400).json({ message: 'Coordinates are required as [longitude, latitude]' });
    }

    const location = [parseFloat(coordinates[0]), parseFloat(coordinates[1])];

    // Find neighborhood containing the user coordinates
    const neighborhood = await Neighborhood.findOne({
      boundary: {
        $geoIntersects: {
          $geometry: {
            type: 'Point',
            coordinates: location
          }
        }
      }
    });

    if (neighborhood) {
      // Update user neighborhood
      await User.findByIdAndUpdate(req.user._id, {
        neighborhood: neighborhood._id,
        location: { type: 'Point', coordinates: location }
      });

      return res.json({ verified: true, neighborhood });
    } else {
      return res.json({ verified: false, message: 'Location does not fall within any defined neighborhood boundaries.' });
    }
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Submit alternate proof of address
// @route   POST /api/neighborhoods/proof-of-address
// @access  Private
const submitProofOfAddress = async (req, res) => {
  try {
    const { documentUrl, notes } = req.body;
    if (!documentUrl) {
      return res.status(400).json({ message: 'Proof of address document is required.' });
    }

    // Save proof details to user schema or mock a successful submission
    const user = await User.findByIdAndUpdate(req.user._id, {
      $set: { 
        addressProofUrl: documentUrl,
        addressProofStatus: 'pending',
        addressProofNotes: notes
      }
    }, { new: true });

    return res.json({ 
      success: true, 
      message: 'Proof of address submitted successfully. An administrator will review your application.',
      user: {
        _id: user._id,
        name: user.name,
        addressProofStatus: user.addressProofStatus
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Get neighborhood boundary definition
// @route   GET /api/neighborhoods/:id/boundary
// @access  Public
const getNeighborhoodBoundary = async (req, res) => {
  try {
    const neighborhood = await Neighborhood.findById(req.params.id);
    if (!neighborhood) {
      return res.status(404).json({ message: 'Neighborhood not found' });
    }
    return res.json({ id: neighborhood._id, name: neighborhood.name, boundary: neighborhood.boundary });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Create new neighborhood boundary
// @route   POST /api/neighborhoods
// @access  Private/Admin
const createNeighborhood = async (req, res) => {
  try {
    const { name, coordinates, description } = req.body; // coordinates: array of [lng, lat] making a polygon
    if (!name || !coordinates) {
      return res.status(400).json({ message: 'Name and boundary coordinates are required' });
    }

    // Ensure it's a closed polygon (first and last points must be identical)
    const points = [...coordinates];
    if (points.length < 3) {
      return res.status(400).json({ message: 'A polygon must have at least 3 coordinates' });
    }
    
    const first = points[0];
    const last = points[points.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      points.push(first); // Close the polygon
    }

    const neighborhood = await Neighborhood.create({
      name,
      boundary: {
        type: 'Polygon',
        coordinates: [points]
      },
      description,
      createdBy: req.user._id
    });

    return res.status(201).json(neighborhood);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Update neighborhood boundary
// @route   PUT /api/neighborhoods/:id
// @access  Private/Admin
const updateNeighborhood = async (req, res) => {
  try {
    const { name, coordinates, description } = req.body;
    const neighborhood = await Neighborhood.findById(req.params.id);
    
    if (!neighborhood) {
      return res.status(404).json({ message: 'Neighborhood not found' });
    }

    if (name) neighborhood.name = name;
    if (description) neighborhood.description = description;
    if (coordinates) {
      const points = [...coordinates];
      const first = points[0];
      const last = points[points.length - 1];
      if (first[0] !== last[0] || first[1] !== last[1]) {
        points.push(first);
      }
      neighborhood.boundary = {
        type: 'Polygon',
        coordinates: [points]
      };
    }

    const updated = await neighborhood.save();
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Get all neighborhoods
// @route   GET /api/neighborhoods
// @access  Private/Admin
const getAllNeighborhoods = async (req, res) => {
  try {
    const neighborhoods = await Neighborhood.find({});
    return res.json(neighborhoods);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  verifyLocation,
  submitProofOfAddress,
  getNeighborhoodBoundary,
  createNeighborhood,
  updateNeighborhood,
  getAllNeighborhoods
};
