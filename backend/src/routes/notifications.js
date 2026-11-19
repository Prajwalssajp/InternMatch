const express = require('express');
const router = express.Router();
const notifController = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', notifController.getNotifications);
router.put('/:id/read', notifController.markAsRead);

module.exports = router;
