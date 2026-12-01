const authService = require('../services/auth.service');

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

async function register(req, res, next) {
  try {
    const { username, email, password, confirmPassword, name } = req.body;
    if (!username || !email || !password || !confirmPassword) {
      return res.status(400).json({
        error: 'Vui lòng nhập đầy đủ Gmail, Username, Mật khẩu và Xác nhận mật khẩu.',
      });
    }
    const result = await authService.register({
      username,
      email,
      password,
      confirmPassword,
      name,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: 'Vui lòng nhập email và mã OTP 6 số.' });
    }
    const result = await authService.verifyOtp({ email, code });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function resendOtp(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Vui lòng cung cấp email.' });
    }
    const result = await authService.resendOtp({ email });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { identifier, email, password } = req.body;
    if ((!identifier && !email) || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập Gmail/Username và mật khẩu.' });
    }
    const result = await authService.login({ identifier, email, password });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

function redirectToGoogle(req, res, next) {
  try {
    const url = authService.getGoogleAuthUrl();
    res.redirect(url);
  } catch (err) {
    next(err);
  }
}

async function googleCallback(req, res) {
  try {
    const { code, error } = req.query;
    if (error || !code) {
      return res.redirect(`${FRONTEND_URL}/auth?error=google_auth_cancelled`);
    }
    const { token } = await authService.handleGoogleCallback(String(code));
    return res.redirect(`${FRONTEND_URL}/auth/callback?token=${encodeURIComponent(token)}`);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    return res.redirect(`${FRONTEND_URL}/auth?error=google_auth_failed`);
  }
}

async function getMe(req, res) {
  res.json({ user: authService.sanitizeUser(req.user) });
}

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  redirectToGoogle,
  googleCallback,
  getMe,
};
