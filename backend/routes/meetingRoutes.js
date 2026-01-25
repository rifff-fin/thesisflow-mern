const express = require('express');
const router = express.Router();
const {
  createMeeting,
  getMyMeetings,
  getMeeting,
  updateMeeting,
  markAttendance,
  cancelMeeting,
  getGroupMeetings,
  respondToMeetingRequest,
} = require('../controllers/meetingController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

router.post('/', createMeeting);
router.get('/my-meetings', getMyMeetings);
router.get('/group/:groupId', getGroupMeetings);
router.get('/:id', getMeeting);
router.put('/:meetingId', updateMeeting);
router.put('/:meetingId/attendance', markAttendance);
router.put('/:meetingId/cancel', cancelMeeting);
router.put('/:meetingId/respond', respondToMeetingRequest);

module.exports = router;