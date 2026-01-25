const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  verifyUser,
  unverifyUser,
  getSystemOverview,
} = require('../controllers/coordinatorDashboardController');
const { protect } = require('../middleware/authMiddleware');
const { isCoordinator } = require('../middleware/coordinatorMiddleware');

// All routes require authentication and coordinator role
router.use(protect);
router.use(isCoordinator);

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:userId/verify', verifyUser);
router.put('/users/:userId/unverify', unverifyUser);
router.get('/system-overview', getSystemOverview);

module.exports = router;