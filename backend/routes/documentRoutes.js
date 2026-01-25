const express = require('express');
const router = express.Router();
const {
  uploadDocument,
  getGroupDocuments,
  getDocument,
  addComment,
  reviewDocument,
  deleteDocument,
} = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const { uploadDocument: uploadMiddleware } = require('../config/cloudinary');

// All routes require authentication
router.use(protect);

router.post('/upload', uploadMiddleware.single('file'), uploadDocument);
router.get('/group/:groupId', getGroupDocuments);
router.get('/:id', getDocument);
router.post('/:documentId/comment', addComment);
router.put('/:documentId/review', reviewDocument);
router.delete('/:documentId', deleteDocument);

module.exports = router;