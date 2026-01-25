const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  searchUsers,
  getFilterOptions,
  uploadProfilePicture,
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { uploadProfilePic } = require('../config/cloudinary');

// All routes are protected
router.get('/search', protect, searchUsers);
router.get('/filters', protect, getFilterOptions);
router.get('/:id', protect, getProfile);
router.put('/', protect, updateProfile);
router.post('/picture', protect, uploadProfilePic.single('profilePicture'), uploadProfilePicture);

module.exports = router;