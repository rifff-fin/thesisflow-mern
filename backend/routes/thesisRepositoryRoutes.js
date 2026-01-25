const express = require('express');
const router = express.Router();
const {
  submitThesis,
  getTheses,
  getThesis,
  downloadThesis,
  approveThesis,
  getRepositoryStats,
} = require('../controllers/thesisRepositoryController');
const { protect } = require('../middleware/authMiddleware');
const { isCoordinator } = require('../middleware/coordinatorMiddleware');
const { uploadDocument } = require('../config/cloudinary');

// All routes require authentication
router.use(protect);

router.post('/submit', uploadDocument.single('file'), submitThesis);
router.get('/', getTheses);
router.get('/stats', getRepositoryStats);
router.get('/:id', getThesis);
router.get('/:id/download', downloadThesis);

// Coordinator only routes
router.put('/:id/approve', isCoordinator, approveThesis);

module.exports = router;