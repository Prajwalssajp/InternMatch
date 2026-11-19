const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.delete('/users/:id', adminController.deleteUser);
router.get('/internships', adminController.getAllInternships);
router.delete('/internships/:id', adminController.deleteInternship);
router.get('/applications', adminController.getAllApplications);

module.exports = router;
