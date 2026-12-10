const { getSystemGmailClient, getUserGmailClient } = require('../config/google');

/**
 * Mã hóa tiêu đề UTF-8 theo chuẩn RFC 2047 để không bị lỗi tiếng Việt
 */
function encodeSubject(subject) {
  return `=?UTF-8?B?${Buffer.from(subject, 'utf-8').toString('base64')}?=`;
}

/**
 * Tạo raw MIME email chuẩn RFC 2822 và encode base64url cho Gmail API
 */
function buildRawEmail({ from, to, subject, htmlBody }) {
  const lines = [
    from ? `From: ${from}` : null,
    `To: ${to}`,
    `Subject: ${encodeSubject(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(htmlBody, 'utf-8').toString('base64'),
  ].filter((line) => line !== null);

  return Buffer.from(lines.join('\r\n'))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Gửi mã OTP xác thực tài khoản qua Gmail API của hệ thống.
 * Nếu chưa cấu hình GMAIL_REFRESH_TOKEN, log OTP ra console để tiện test local.
 */
async function sendOtpEmail(toEmail, userName, otpCode) {
  const subject = `[NihongoStudy] Mã xác nhận đăng ký của bạn: ${otpCode}`;
  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #A8F0C6; border-radius: 16px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #2ECC71, #3498DB); padding: 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px;">🐼 NihongoStudy</h1>
        <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.95;">にほんごスタディ — Học tiếng Nhật cùng Mochi & Hana</p>
      </div>
      <div style="padding: 24px; background: #ffffff; color: #1f2937;">
        <p>Xin chào <strong>${userName}</strong>,</p>
        <p>Cảm ơn bạn đã đăng ký tài khoản tại <strong>NihongoStudy</strong>. Đây là mã OTP xác thực email của bạn:</p>
        <div style="margin: 24px 0; padding: 16px; background: #E8FBF0; border: 2px dashed #2ECC71; border-radius: 12px; text-align: center;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1A9950;">${otpCode}</span>
        </div>
        <p style="font-size: 13px; color: #6b7280;">Mã OTP có hiệu lực trong <strong>10 phút</strong>. Vui lòng không chia sẻ mã này cho bất kỳ ai.</p>
      </div>
    </div>
  `;

  const hasValidGoogleConfig =
    process.env.GMAIL_REFRESH_TOKEN &&
    !process.env.GMAIL_REFRESH_TOKEN.startsWith('your_') &&
    process.env.GOOGLE_CLIENT_ID &&
    !process.env.GOOGLE_CLIENT_ID.startsWith('your_');

  if (!hasValidGoogleConfig) {
    console.log('\n================ [DEV MODE - GMAIL OTP] ================');
    console.log(`To: ${toEmail}`);
    console.log(`OTP Code: ${otpCode}`);
    console.log('========================================================\n');
    return { sentVia: 'console-dev', otpPreview: otpCode };
  }

  const gmail = getSystemGmailClient();
  const raw = buildRawEmail({
    from: process.env.GMAIL_SENDER_EMAIL,
    to: toEmail,
    subject,
    htmlBody,
  });

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw },
  });

  return { sentVia: 'gmail-api' };
}

/**
 * Gửi email nhắc nhở học tập theo lịch đã cài của người dùng
 */
async function sendStudyReminderEmail(toEmail, userName, studyTimeSlot) {
  const subject = `[NihongoStudy] Đến giờ học tiếng Nhật rồi ${userName} ơi! 🐼`;
  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #A8F0C6; border-radius: 16px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #2ECC71, #3498DB); padding: 20px; text-align: center; color: #ffffff;">
        <h2 style="margin: 0;">🐼 NihongoStudy — Nhắc nhở học tập</h2>
      </div>
      <div style="padding: 24px; background: #ffffff; color: #1f2937;">
        <p>Xin chào <strong>${userName}</strong>,</p>
        <p>Đã đến khung giờ học bạn đã đặt (<strong>${studyTimeSlot || 'hôm nay'}</strong>). Mochi và Hana-sensei đang chờ bạn trên Cây học 1000 Level đó! 🌸</p>
        <p style="margin-top: 16px;">Chỉ cần 5–10 phút mỗi ngày để giữ vững chuỗi Streak của bạn nhé!</p>
      </div>
    </div>
  `;

  const hasValidGoogleConfig =
    process.env.GMAIL_REFRESH_TOKEN &&
    !process.env.GMAIL_REFRESH_TOKEN.startsWith('your_') &&
    process.env.GOOGLE_CLIENT_ID &&
    !process.env.GOOGLE_CLIENT_ID.startsWith('your_');

  if (!hasValidGoogleConfig) {
    console.log(`\n[DEV MODE - STUDY REMINDER] To: ${toEmail} | Slot: ${studyTimeSlot}\n`);
    return { sentVia: 'console-dev' };
  }

  const gmail = getSystemGmailClient();
  const raw = buildRawEmail({
    from: process.env.GMAIL_SENDER_EMAIL,
    to: toEmail,
    subject,
    htmlBody,
  });

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw },
  });

  return { sentVia: 'gmail-api' };
}

/**
 * Tạo chuỗi query `q` cho Gmail API để CHỈ lấy các thư liên quan tới NihongoStudy
 * (thư từ Admin/hệ thống gửi về hoặc thư góp ý user gửi tới Admin),
 * tuyệt đối không đọc thư cá nhân bên ngoài của người dùng.
 */
function buildNihongoGmailQuery(filter = 'all') {
  const adminEmail =
    process.env.GMAIL_SENDER_EMAIL && !process.env.GMAIL_SENDER_EMAIL.startsWith('your_')
      ? process.env.GMAIL_SENDER_EMAIL.trim()
      : null;

  if (filter === 'from_admin') {
    return adminEmail
      ? `(from:${adminEmail} OR subject:"[NihongoStudy]")`
      : 'subject:"[NihongoStudy]"';
  }

  if (filter === 'feedback_sent') {
    return adminEmail
      ? `(to:${adminEmail} subject:"[NihongoStudy - Góp ý]")`
      : 'subject:"[NihongoStudy - Góp ý]"';
  }

  // Mặc định "all": chỉ lấy thư gửi từ/tới Admin hoặc có tag [NihongoStudy]
  return adminEmail
    ? `(from:${adminEmail} OR to:${adminEmail} OR subject:"[NihongoStudy]")`
    : 'subject:"[NihongoStudy]"';
}

/**
 * Đọc danh sách email thuộc phạm vi NihongoStudy từ hộp thư của người dùng đã đăng nhập Google
 */
async function listUserEmails(accessToken, refreshToken, maxResults = 10, filter = 'all') {
  const gmail = getUserGmailClient(accessToken, refreshToken);
  const q = buildNihongoGmailQuery(filter);

  const listRes = await gmail.users.messages.list({
    userId: 'me',
    maxResults,
    q,
  });

  const messages = listRes.data.messages || [];
  if (messages.length === 0) return [];

  const details = await Promise.all(
    messages.map(async (msg) => {
      const detail = await gmail.users.messages.get({
        userId: 'me',
        id: msg.id,
        format: 'metadata',
        metadataHeaders: ['Subject', 'From', 'Date'],
      });
      const headers = detail.data.payload?.headers || [];
      const getHeader = (name) =>
        headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

      return {
        id: msg.id,
        threadId: detail.data.threadId,
        snippet: detail.data.snippet,
        subject: getHeader('Subject') || '(Không có tiêu đề)',
        from: getHeader('From'),
        date: getHeader('Date'),
        labelIds: detail.data.labelIds || [],
      };
    })
  );

  return details;
}

/**
 * Gửi email từ tài khoản Gmail của người dùng đang đăng nhập
 */
async function sendUserEmail(accessToken, refreshToken, { to, subject, body }) {
  const gmail = getUserGmailClient(accessToken, refreshToken);
  const raw = buildRawEmail({
    to,
    subject,
    htmlBody: `<div style="font-family: Arial, sans-serif; line-height: 1.6;">${body.replace(/\n/g, '<br/>')}</div>`,
  });

  const res = await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw },
  });

  return res.data;
}

module.exports = {
  sendOtpEmail,
  sendStudyReminderEmail,
  listUserEmails,
  sendUserEmail,
};
