const { google } = require('googleapis');

const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
];

function createOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/auth/google/callback'
  );
}

/**
 * Tạo OAuth2 client cho tài khoản hệ thống dùng để gửi OTP / nhắc nhở qua Gmail API
 */
function getSystemGmailClient() {
  const oauth2Client = createOAuth2Client();
  if (process.env.GMAIL_REFRESH_TOKEN) {
    oauth2Client.setCredentials({
      refresh_token: process.env.GMAIL_REFRESH_TOKEN,
    });
  }
  return google.gmail({ version: 'v1', auth: oauth2Client });
}

/**
 * Tạo Gmail client từ access/refresh token của người dùng đã đăng nhập Google
 */
function getUserGmailClient(accessToken, refreshToken) {
  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken || undefined,
  });
  return google.gmail({ version: 'v1', auth: oauth2Client });
}

module.exports = {
  GOOGLE_SCOPES,
  createOAuth2Client,
  getSystemGmailClient,
  getUserGmailClient,
};
