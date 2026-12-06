const express = require('express');
const chatController = require('../controllers/chat.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/history', requireAuth, chatController.getHistory);
router.post('/message', requireAuth, chatController.sendMessage);
router.delete('/history', requireAuth, chatController.clearHistory);

module.exports = router;
