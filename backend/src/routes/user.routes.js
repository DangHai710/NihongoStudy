const express = require('express');
const userController = require('../controllers/user.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.patch('/onboarding', requireAuth, userController.saveOnboarding);
router.get('/tree', requireAuth, userController.getTreeProgress);

module.exports = router;
