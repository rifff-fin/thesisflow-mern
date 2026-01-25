const express = require('express');
const router = express.Router();
const {
  submitVerificationRequest,
  getVerificationRequests,
  getMyVerificationRequest,
  reviewVerificationRequest,
  getVerificationStats,
} = require('../controllers/verificationController');
const { protect } = require('../middleware/authMiddleware');
const { isCoordinator } = require('../middleware/coordinatorMiddleware');

// All routes require authentication
router.use(protect);

router.post('/request', submitVerificationRequest);
router.get('/my-request', getMyVerificationRequest);

// Coordinator only routes
router.get('/requests', isCoordinator, getVerificationRequests);
router.put('/review/:requestId', isCoordinator, reviewVerificationRequest);
router.get('/stats', isCoordinator, getVerificationStats);

module.exports = router;