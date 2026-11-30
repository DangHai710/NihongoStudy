const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { google } = require('googleapis');
const prisma = require('../config/prisma');
const { createOAuth2Client, GOOGLE_SCOPES } = require('../config/google');
const { sendOtpEmail } = require('./gmail.service');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key_nihongo_study';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function generateJwt(user) {
  return jwt.sign(
    { userId: user.id, email: user.email, authProvider: user.authProvider },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function sanitizeUser(user) {
  let studyDays = [];
  let unlockedZones = ['Starter'];
  try {
    if (user.studyDays) studyDays = JSON.parse(user.studyDays);
  } catch {}
  try {
    if (user.unlockedZones) unlockedZones = JSON.parse(user.unlockedZones);
  } catch {}

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar: user.avatar,
    authProvider: user.authProvider,
    isVerified: user.isVerified,
    onboardingCompleted: user.onboardingCompleted,
    goal: user.goal,
    selfAssessedLevel: user.selfAssessedLevel,
    studyTimeSlot: user.studyTimeSlot,
    studyDays,
    notifyEmail: user.notifyEmail,
    notifyPush: user.notifyPush,
    currentLevel: user.currentLevel,
    xp: user.xp,
    streak: user.streak,
    subscriptionTier: user.subscriptionTier,
    unlockedZones,
    hasGoogleGmailAccess: Boolean(user.googleAccessToken),
  };
}

function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function createAndSendOtp(user) {
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 phút

  await prisma.otpCode.create({
    data: {
      userId: user.id,
      code,
      expiresAt,
    },
  });

  return sendOtpEmail(user.email, user.name, code);
}

/**
 * Đăng ký tài khoản thường (gửi OTP qua Gmail)
 */
async function register({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (existing && existing.isVerified) {
    const err = new Error('Email này đã được đăng ký và xác thực.');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let user;
  if (existing && !existing.isVerified) {
    // Cập nhật thông tin nếu user từng đăng ký dở chưa nhập OTP
    user = await prisma.user.update({
      where: { id: existing.id },
      data: { name: name.trim(), passwordHash },
    });
  } else {
    user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        authProvider: 'local',
        isVerified: false,
      },
    });
  }

  const otpDelivery = await createAndSendOtp(user);

  return {
    message: 'Đăng ký thành công! Vui lòng kiểm tra Gmail để nhập mã OTP.',
    email: user.email,
    devOtpHint: otpDelivery.sentVia === 'console-dev' ? otpDelivery.otpPreview : undefined,
  };
}

/**
 * Xác thực mã OTP 6 số
 */
async function verifyOtp({ email, code }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user) {
    const err = new Error('Không tìm thấy tài khoản với email này.');
    err.statusCode = 404;
    throw err;
  }

  const otpRecord = await prisma.otpCode.findFirst({
    where: {
      userId: user.id,
      code: code.trim(),
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otpRecord) {
    const err = new Error('Mã OTP không chính xác hoặc đã hết hạn.');
    err.statusCode = 400;
    throw err;
  }

  await prisma.$transaction([
    prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { used: true },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    }),
  ]);

  const updatedUser = await prisma.user.findUnique({ where: { id: user.id } });
  const token = generateJwt(updatedUser);

  return {
    message: 'Xác thực OTP thành công!',
    token,
    user: sanitizeUser(updatedUser),
  };
}

/**
 * Gửi lại mã OTP mới
 */
async function resendOtp({ email }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user) {
    const err = new Error('Email chưa được đăng ký.');
    err.statusCode = 404;
    throw err;
  }
  if (user.isVerified) {
    const err = new Error('Tài khoản này đã được xác thực rồi.');
    err.statusCode = 400;
    throw err;
  }

  const otpDelivery = await createAndSendOtp(user);
  return {
    message: 'Đã gửi lại mã OTP mới tới Gmail của bạn.',
    devOtpHint: otpDelivery.sentVia === 'console-dev' ? otpDelivery.otpPreview : undefined,
  };
}

/**
 * Đăng nhập bằng Email + Password
 */
async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user || !user.passwordHash) {
    const err = new Error('Email hoặc mật khẩu không đúng.');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const err = new Error('Email hoặc mật khẩu không đúng.');
    err.statusCode = 401;
    throw err;
  }

  if (!user.isVerified) {
    await createAndSendOtp(user);
    const err = new Error('Tài khoản chưa xác thực OTP. Chúng tôi vừa gửi lại mã OTP mới vào Gmail của bạn.');
    err.statusCode = 403;
    err.requireOtp = true;
    throw err;
  }

  const token = generateJwt(user);
  return {
    message: 'Đăng nhập thành công!',
    token,
    user: sanitizeUser(user),
  };
}

/**
 * Tạo URL chuyển hướng tới Google OAuth2
 */
function getGoogleAuthUrl() {
  const hasValidClient =
    process.env.GOOGLE_CLIENT_ID &&
    !process.env.GOOGLE_CLIENT_ID.startsWith('your_') &&
    process.env.GOOGLE_CLIENT_SECRET &&
    !process.env.GOOGLE_CLIENT_SECRET.startsWith('your_');

  if (!hasValidClient) {
    const err = new Error(
      'Chưa cấu hình GOOGLE_CLIENT_ID hoặc GOOGLE_CLIENT_SECRET thật trong backend/.env (hiện đang là giá trị mẫu).'
    );
    err.statusCode = 500;
    throw err;
  }

  const oauth2Client = createOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: GOOGLE_SCOPES,
  });
}

/**
 * Xử lý callback từ Google OAuth2
 */
async function handleGoogleCallback(code) {
  const oauth2Client = createOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);

  const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
  const { data: profile } = await oauth2.userinfo.get();

  const normalizedEmail = profile.email.toLowerCase();

  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: {
      name: profile.name || normalizedEmail.split('@')[0],
      avatar: profile.picture,
      googleId: profile.id,
      authProvider: 'google',
      isVerified: true,
      googleAccessToken: tokens.access_token || undefined,
      googleRefreshToken: tokens.refresh_token || undefined,
    },
    create: {
      email: normalizedEmail,
      name: profile.name || normalizedEmail.split('@')[0],
      avatar: profile.picture,
      googleId: profile.id,
      authProvider: 'google',
      isVerified: true,
      googleAccessToken: tokens.access_token || null,
      googleRefreshToken: tokens.refresh_token || null,
    },
  });

  const token = generateJwt(user);
  return { token, user: sanitizeUser(user) };
}

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  getGoogleAuthUrl,
  handleGoogleCallback,
  sanitizeUser,
};
