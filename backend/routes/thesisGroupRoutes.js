const express = require('express');
const router = express.Router();
const {
  createGroup,
  getGroups,
  getGroup,
  getMyGroups,
  updateGroup,
  assignRole,
  removeMember,
  getSupervisedGroups,
} = require('../controllers/thesisGroupController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

router.post('/', createGroup);
router.get('/', getGroups);
router.get('/my-groups', getMyGroups);
router.get('/supervised', getSupervisedGroups);
router.get('/:id', getGroup);
router.put('/:id', updateGroup);
router.put('/:id/assign-role', assignRole);
router.put('/:id/remove-member', removeMember);

module.exports = router;