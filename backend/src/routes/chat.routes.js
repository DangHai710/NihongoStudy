const express = require('express');
const chatController = require('../controllers/chat.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/history', requireAuth, chatController.getHistory);
router.post('/message', requireAuth, chatController.sendMessage);
router.delete('/history', requireAuth, chatController.clearHistory);
router.post('/evaluate-pronunciation', requireAuth, chatController.evaluatePronunciation);

module.exports = router;
