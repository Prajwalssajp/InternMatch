const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate, requireRole('COMPANY', 'ADMIN'));

router.get('/profile', companyController.getCompanyProfile);
router.put('/profile', companyController.updateCompanyProfile);
router.post('/internships', companyController.postInternship);
router.get('/internships', companyController.getCompanyInternships);
router.get('/internships/:id/candidates', companyController.getCandidatesForInternship);
router.put('/applications/:applicationId/status', companyController.updateApplicationStatus);
router.get('/internships/:id/allocation', companyController.runAllocation);
router.post('/internships/:id/allocation/confirm', companyController.confirmAllocation);

module.exports = router;
