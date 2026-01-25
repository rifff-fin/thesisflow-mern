const express = require('express');
const router = express.Router();
const {
  getCertificates,
  getMyCertificates,
  verifyCertificate,
  downloadCertificate,
  revokeCertificate,
  getCertificateStats,
  generateDemoCertificate,
} = require('../controllers/certificateController');
const { protect } = require('../middleware/authMiddleware');
const { isCoordinator } = require('../middleware/coordinatorMiddleware');

// Public route - certificate verification
router.get('/verify/:certificateId', verifyCertificate);

// Protected routes
router.use(protect);

router.get('/', getCertificates);
router.get('/my-certificates', getMyCertificates);
router.get('/download/:certificateId', downloadCertificate);
router.post('/generate-demo', generateDemoCertificate);

// Coordinator only routes
router.get('/stats/overview', isCoordinator, getCertificateStats);
router.put('/revoke/:certificateId', isCoordinator, revokeCertificate);

module.exports = router;