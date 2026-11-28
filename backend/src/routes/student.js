const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authenticate, requireRole('STUDENT', 'ADMIN'));

router.get('/profile', studentController.getProfile);
router.put('/profile', studentController.updateProfile);
router.post('/resume/upload', upload.single('resume'), studentController.uploadAndAnalyzeResume);
router.get('/recommendations', studentController.getRecommendations);
router.get('/internships/:id', studentController.getInternshipDetails);
router.post('/internships/:id/apply', studentController.applyForInternship);
router.get('/applications', studentController.getApplications);
router.get('/skill-gap', studentController.getSkillGap);
router.get('/roadmap', studentController.getRoadmap);
router.post('/roadmap/regenerate', studentController.regenerateRoadmap);
router.post('/roadmap/toggle-week', studentController.toggleRoadmapWeek);

module.exports = router;
