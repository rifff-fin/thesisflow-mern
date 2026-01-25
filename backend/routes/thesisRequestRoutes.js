const express = require('express');
const router = express.Router();
const {
  sendSupervisorRequest,
  sendGroupJoinRequest,
  getMyRequests,
  respondToSupervisorRequest,
  respondToGroupJoinRequest,
  cancelRequest,
} = require('../controllers/thesisRequestController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

router.post('/supervisor', sendSupervisorRequest);
router.post('/group-join', sendGroupJoinRequest);
router.get('/my-requests', getMyRequests);
router.put('/supervisor/:requestId/respond', respondToSupervisorRequest);
router.put('/group-join/:requestId/respond', respondToGroupJoinRequest);
router.delete('/:requestId', cancelRequest);

module.exports = router;