const express = require('express');
const router = express.Router();
const {
  createProcedureStep,
  getProcedureSteps,
  getProcedureStep,
  updateProcedureStep,
  deleteProcedureStep,
} = require('../controllers/thesisProcedureController');
const { protect } = require('../middleware/authMiddleware');
const { isCoordinator } = require('../middleware/coordinatorMiddleware');

// All routes require authentication
router.use(protect);

router.get('/', getProcedureSteps);
router.get('/:id', getProcedureStep);

// Coordinator only routes
router.post('/', isCoordinator, createProcedureStep);
router.put('/:id', isCoordinator, updateProcedureStep);
router.delete('/:id', isCoordinator, deleteProcedureStep);

module.exports = router;