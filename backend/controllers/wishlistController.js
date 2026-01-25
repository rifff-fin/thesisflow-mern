const Wishlist = require('../models/Wishlist');
const User = require('../models/User');

// @desc    Get student's wishlist
// @route   GET /api/wishlist
// @access  Private (Students only)
const getWishlist = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can have wishlists' });
    }

    let wishlist = await Wishlist.findOne({ student: req.user._id }).populate(
      'supervisors',
      '-password'
    );

    // Create empty wishlist if doesn't exist
    if (!wishlist) {
      wishlist = await Wishlist.create({
        student: req.user._id,
        supervisors: [],
      });
    }

    res.json(wishlist);
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add supervisor to wishlist
// @route   POST /api/wishlist/:supervisorId
// @access  Private (Students only)
const addToWishlist = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can add to wishlist' });
    }

    const supervisorId = req.params.supervisorId;

    // Check if supervisor exists and is actually a supervisor
    const supervisor = await User.findById(supervisorId);
    if (!supervisor) {
      return res.status(404).json({ message: 'Supervisor not found' });
    }
    if (supervisor.role !== 'supervisor') {
      return res.status(400).json({ message: 'User is not a supervisor' });
    }

    // Get or create wishlist
    let wishlist = await Wishlist.findOne({ student: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({
        student: req.user._id,
        supervisors: [],
      });
    }

    // Check if already in wishlist
    if (wishlist.supervisors.includes(supervisorId)) {
      return res.status(400).json({ message: 'Supervisor already in wishlist' });
    }

    // Check wishlist limit
    if (wishlist.supervisors.length >= wishlist.maxLimit) {
      return res.status(400).json({
        message: `Wishlist limit reached (${wishlist.maxLimit} supervisors)`,
      });
    }

    // Add to wishlist
    wishlist.supervisors.push(supervisorId);
    await wishlist.save();

    // Increment supervisor's wishlist count
    supervisor.wishlistCount += 1;
    await supervisor.save();

    // Populate and return updated wishlist
    await wishlist.populate('supervisors', '-password');
    res.json(wishlist);
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Remove supervisor from wishlist
// @route   DELETE /api/wishlist/:supervisorId
// @access  Private (Students only)
const removeFromWishlist = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can modify wishlist' });
    }

    const supervisorId = req.params.supervisorId;

    const wishlist = await Wishlist.findOne({ student: req.user._id });
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }

    // Check if supervisor is in wishlist
    if (!wishlist.supervisors.includes(supervisorId)) {
      return res.status(400).json({ message: 'Supervisor not in wishlist' });
    }

    // Remove from wishlist
    wishlist.supervisors = wishlist.supervisors.filter(
      (id) => id.toString() !== supervisorId
    );
    await wishlist.save();

    // Decrement supervisor's wishlist count
    const supervisor = await User.findById(supervisorId);
    if (supervisor && supervisor.wishlistCount > 0) {
      supervisor.wishlistCount -= 1;
      await supervisor.save();
    }

    // Populate and return updated wishlist
    await wishlist.populate('supervisors', '-password');
    res.json(wishlist);
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get wishlist count for a supervisor
// @route   GET /api/wishlist/count
// @access  Private (Supervisors only)
const getWishlistCount = async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Only supervisors can view wishlist count' });
    }

    const user = await User.findById(req.user._id).select('wishlistCount');
    res.json({ wishlistCount: user.wishlistCount });
  } catch (error) {
    console.error('Get wishlist count error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  getWishlistCount,
};