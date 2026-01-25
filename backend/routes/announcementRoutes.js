const express = require('express');
const router = express.Router();
const {
  createAnnouncement,
  getAnnouncements,
  getAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const { protect } = require('../middleware/authMiddleware');
const { isCoordinator } = require('../middleware/coordinatorMiddleware');

// All routes require authentication
router.use(protect);

router.get('/', getAnnouncements);
router.get('/:id', getAnnouncement);

// Coordinator only routes
router.post('/', isCoordinator, createAnnouncement);
router.put('/:id', isCoordinator, updateAnnouncement);
router.delete('/:id', isCoordinator, deleteAnnouncement);

module.exports = router;