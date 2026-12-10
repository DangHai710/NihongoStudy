const express = require('express');
const placementController = require('../controllers/placement.controller');
const { optionalAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/questions', optionalAuth, placementController.getQuestions);
router.post('/submit', optionalAuth, placementController.submitAttempt);

module.exports = router;
