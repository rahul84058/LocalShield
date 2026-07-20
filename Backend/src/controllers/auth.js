const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Neighborhood = require('../models/Neighborhood');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkey_change_me_in_prod', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, coordinates } = req.body; // coordinates: [lng, lat]

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let assignedNeighborhood = null;
    let location = { type: 'Point', coordinates: [0, 0] };

    if (coordinates && coordinates.length === 2) {
      location = {
        type: 'Point',
        coordinates: [parseFloat(coordinates[0]), parseFloat(coordinates[1])]
      };

      // Perform geofence verification to see if the user falls inside a neighborhood
      const matchedNeighborhood = await Neighborhood.findOne({
        boundary: {
          $geoIntersects: {
            $geometry: {
              type: 'Point',
              coordinates: location.coordinates
            }
          }
        }
      });

      if (matchedNeighborhood) {
        assignedNeighborhood = matchedNeighborhood._id;
      }
    }

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'Resident',
      location,
      neighborhood: assignedNeighborhood,
      isVerifiedAuthority: false // must go through verification if Authority
    });

    if (user) {
      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        neighborhood: user.neighborhood,
        token: generateToken(user._id)
      });
    } else {
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).populate('neighborhood');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.status === 'suspended' || user.status === 'banned') {
      return res.status(403).json({ message: `Access denied. Your account is ${user.status}.` });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerifiedAuthority: user.isVerifiedAuthority,
        neighborhood: user.neighborhood,
        token: generateToken(user._id)
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('neighborhood');
    if (user) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerifiedAuthority: user.isVerifiedAuthority,
        neighborhood: user.neighborhood,
        location: user.location,
        status: user.status
      });
    } else {
      return res.status(404).json({ message: 'User not found' });
    }
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Authenticate or register user via Google
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
  try {
    const { email, name, coordinates, role } = req.body;

    if (!email || !name) {
      return res.status(400).json({ message: 'Email and name are required' });
    }

    let user = await User.findOne({ email }).populate('neighborhood');

    if (user) {
      // User exists, log them in
      if (user.status === 'suspended' || user.status === 'banned') {
        return res.status(403).json({ message: `Access denied. Your account is ${user.status}.` });
      }
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerifiedAuthority: user.isVerifiedAuthority,
        neighborhood: user.neighborhood,
        token: generateToken(user._id)
      });
    }

    // User does not exist, register them
    let assignedNeighborhood = null;
    let location = { type: 'Point', coordinates: [0, 0] };

    if (coordinates && coordinates.length === 2) {
      location = {
        type: 'Point',
        coordinates: [parseFloat(coordinates[0]), parseFloat(coordinates[1])]
      };

      const matchedNeighborhood = await Neighborhood.findOne({
        boundary: {
          $geoIntersects: {
            $geometry: { type: 'Point', coordinates: location.coordinates }
          }
        }
      });

      if (matchedNeighborhood) {
        assignedNeighborhood = matchedNeighborhood._id;
      }
    }

    user = await User.create({
      name,
      email,
      role: role || 'Resident', // Default role if not provided
      location,
      neighborhood: assignedNeighborhood,
      isVerifiedAuthority: false
    });

    if (user) {
      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        neighborhood: user.neighborhood,
        token: generateToken(user._id)
      });
    } else {
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (err) {
    console.error('Google Auth Error:', err);
    return res.status(500).json({ message: err.message });
  }
};

module.exports = { registerUser, loginUser, getUserProfile, googleAuth };
