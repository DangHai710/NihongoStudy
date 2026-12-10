const express = require('express');
const userController = require('../controllers/user.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.patch('/onboarding', requireAuth, userController.saveOnboarding);
router.get('/tree', requireAuth, userController.getTreeProgress);
router.post('/test-reminder', requireAuth, userController.sendTestReminder);

module.exports = router;
