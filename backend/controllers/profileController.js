const User = require('../models/User');
const cloudinary = require('../config/cloudinary').cloudinary;

// @desc    Upload profile picture
// @route   POST /api/profile/picture
// @access  Private
const uploadProfilePicture = async (req, res) => {
  try {
    const userId = req.user._id;
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(userId);

    // Delete old profile picture if exists
    if (user.profilePicturePublicId) {
      await cloudinary.uploader.destroy(user.profilePicturePublicId);
    }

    // Update user with new profile picture
    user.profilePicture = req.file.path;
    user.profilePicturePublicId = req.file.filename;
    await user.save();

    res.json({
      success: true,
      profilePicture: user.profilePicture,
    });
  } catch (error) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user profile by ID
// @route   GET /api/profile/:id
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { bio, interests, skills, topics, availability, maxSupervisees } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Update fields
    if (bio !== undefined) user.bio = bio;
    if (interests !== undefined) user.interests = interests;
    if (skills !== undefined) user.skills = skills;
    if (topics !== undefined) user.topics = topics;

    // Supervisor-specific fields
    if (user.role === 'supervisor') {
      if (availability !== undefined) user.availability = availability;
      if (maxSupervisees !== undefined) user.maxSupervisees = maxSupervisees;
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select('-password');
    res.json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
};

// @desc    Search and filter users
// @route   GET /api/profile/search
// @access  Private
const searchUsers = async (req, res) => {
  try {
    const { role, topic, interest, skill, availability, query } = req.query;

    // Build search filter
    const filter = {};

    // Filter by role
    if (role) {
      filter.role = role;
    }

    // Text search in name, email, or bio
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { bio: { $regex: query, $options: 'i' } },
      ];
    }

    // Filter by topics
    if (topic) {
      filter.topics = { $in: [topic] };
    }

    // Filter by interests
    if (interest) {
      filter.interests = { $in: [interest] };
    }

    // Filter by skills
    if (skill) {
      filter.skills = { $in: [skill] };
    }

    // Filter by availability (supervisors)
    if (availability) {
      filter.availability = availability;
    }

    // Only show verified users
    filter.isVerified = true;

    const users = await User.find(filter)
      .select('-password')
      .sort({ wishlistCount: -1, createdAt: -1 }) // Popular supervisors first
      .limit(50);

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all unique topics, interests, and skills
// @route   GET /api/profile/filters
// @access  Private
const getFilterOptions = async (req, res) => {
  try {
    const { role } = req.query;

    const filter = role ? { role } : {};

    // Get unique values using aggregation
    const topics = await User.distinct('topics', filter);
    const interests = await User.distinct('interests', filter);
    const skills = await User.distinct('skills', filter);

    res.json({
      topics: topics.filter(Boolean).sort(),
      interests: interests.filter(Boolean).sort(),
      skills: skills.filter(Boolean).sort(),
    });
  } catch (error) {
    console.error('Get filter options error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  searchUsers,
  getFilterOptions,
  uploadProfilePicture,
};