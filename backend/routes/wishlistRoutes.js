const express = require('express');
const router = express.Router();
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  getWishlistCount,
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.get('/', protect, getWishlist);
router.get('/count', protect, getWishlistCount);
router.post('/:supervisorId', protect, addToWishlist);
router.delete('/:supervisorId', protect, removeFromWishlist);

module.exports = router;