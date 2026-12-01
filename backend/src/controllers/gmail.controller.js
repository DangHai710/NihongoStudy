const gmailService = require('../services/gmail.service');

function getConfiguredAdminEmail() {
  const email = process.env.GMAIL_SENDER_EMAIL;
  if (!email || email.startsWith('your_')) return null;
  return email.trim();
}

async function getAdminInfo(req, res) {
  res.json({
    adminEmail: getConfiguredAdminEmail(),
  });
}

async function getMessages(req, res, next) {
  try {
    if (!req.user.googleAccessToken) {
      return res.status(403).json({
        error: 'Chức năng đọc Gmail yêu cầu đăng nhập bằng tài khoản Google.',
      });
    }

    const maxResults = Math.min(Number(req.query.maxResults) || 10, 25);
    const filter = String(req.query.filter || 'all');
    const messages = await gmailService.listUserEmails(
      req.user.googleAccessToken,
      req.user.googleRefreshToken,
      maxResults,
      filter
    );

    res.json({ messages, filter });
  } catch (err) {
    next(err);
  }
}

async function sendMessage(req, res, next) {
  try {
    if (!req.user.googleAccessToken) {
      return res.status(403).json({
        error: 'Chức năng gửi Gmail yêu cầu đăng nhập bằng tài khoản Google.',
      });
    }

    const { to, subject, body, mode } = req.body;
    const adminEmail = getConfiguredAdminEmail();

    const targetTo = mode === 'feedback' ? adminEmail || to : to;
    if (!targetTo || !subject || !body) {
      return res.status(400).json({
        error:
          'Vui lòng nhập đầy đủ người nhận (hoặc cấu hình GMAIL_SENDER_EMAIL cho Admin), tiêu đề và nội dung.',
      });
    }

    const finalSubject =
      mode === 'feedback' && !subject.includes('[NihongoStudy')
        ? `[NihongoStudy - Góp ý] ${subject}`
        : subject;

    const data = await gmailService.sendUserEmail(
      req.user.googleAccessToken,
      req.user.googleRefreshToken,
      { to: targetTo, subject: finalSubject, body }
    );

    res.json({
      message:
        mode === 'feedback'
          ? `Đã gửi góp ý tới Admin (${targetTo}) qua Gmail API!`
          : 'Đã gửi email thành công qua Gmail API!',
      gmailMessageId: data.id,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAdminInfo,
  getMessages,
  sendMessage,
};
