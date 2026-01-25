const express = require('express');
const router = express.Router();
const {
  createDefencePanel,
  getDefencePanels,
  getDefencePanelByGroup,
  updateDefencePanel,
  submitDefenceResults,
  generateCertificates,
} = require('../controllers/defencePanelController');
const { protect } = require('../middleware/authMiddleware');
const { isCoordinator, isCoordinatorOrSupervisor } = require('../middleware/coordinatorMiddleware');

// All routes require authentication
router.use(protect);

router.get('/', getDefencePanels);
router.get('/group/:groupId', getDefencePanelByGroup);

// Coordinator and Supervisor can create/schedule defence
router.post('/', isCoordinatorOrSupervisor, createDefencePanel);
router.put('/:id', isCoordinatorOrSupervisor, updateDefencePanel);
router.put('/:panelId/results', isCoordinatorOrSupervisor, submitDefenceResults);
// Only coordinator can generate certificates
router.post('/:panelId/certificates', isCoordinatorOrSupervisor, generateCertificates);

module.exports = router;