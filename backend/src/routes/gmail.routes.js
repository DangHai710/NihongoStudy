const express = require('express');
const gmailController = require('../controllers/gmail.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/admin-info', requireAuth, gmailController.getAdminInfo);
router.get('/messages', requireAuth, gmailController.getMessages);
router.post('/send', requireAuth, gmailController.sendMessage);

module.exports = router;
