const express = require('express');
const placementController = require('../controllers/placement.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/questions', requireAuth, placementController.getQuestions);
router.post('/submit', requireAuth, placementController.submitAttempt);

module.exports = router;
