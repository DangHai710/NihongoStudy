const express = require('express');
const authController = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/verify-otp', authController.verifyOtp);
router.post('/resend-otp', authController.resendOtp);
router.post('/login', authController.login);

router.get('/google', authController.redirectToGoogle);
router.get('/google/callback', authController.googleCallback);

router.get('/me', requireAuth, authController.getMe);

module.exports = router;
