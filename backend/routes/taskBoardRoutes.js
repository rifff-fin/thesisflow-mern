const express = require('express');
const router = express.Router();
const {
  getTaskBoard,
  addTask,
  updateTask,
  moveTask,
  deleteTask,
  addColumn,
} = require('../controllers/taskBoardController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

router.get('/:groupId', getTaskBoard);
router.post('/:groupId/task', addTask);
router.put('/:groupId/task/:taskId', updateTask);
router.put('/:groupId/task/:taskId/move', moveTask);
router.delete('/:groupId/task/:taskId', deleteTask);
router.post('/:groupId/column', addColumn);

module.exports = router;