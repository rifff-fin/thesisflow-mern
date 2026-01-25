const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getPrivateMessages,
  getGroupMessages,
  markAsRead,
  getConversations,
  deleteMessage,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

router.post('/send', sendMessage);
router.get('/conversations', getConversations);
router.get('/private/:userId', getPrivateMessages);
router.get('/group/:groupId', getGroupMessages);
router.put('/:messageId/read', markAsRead);
router.delete('/:messageId', deleteMessage);

module.exports = router;