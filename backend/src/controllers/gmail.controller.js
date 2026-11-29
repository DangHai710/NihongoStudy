const gmailService = require('../services/gmail.service');

async function getMessages(req, res, next) {
  try {
    if (!req.user.googleAccessToken) {
      return res.status(403).json({
        error: 'Chức năng đọc Gmail yêu cầu đăng nhập bằng tài khoản Google.',
      });
    }

    const maxResults = Math.min(Number(req.query.maxResults) || 10, 25);
    const messages = await gmailService.listUserEmails(
      req.user.googleAccessToken,
      req.user.googleRefreshToken,
      maxResults
    );

    res.json({ messages });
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

    const { to, subject, body } = req.body;
    if (!to || !subject || !body) {
      return res.status(400).json({
        error: 'Vui lòng nhập đầy đủ người nhận (to), tiêu đề (subject) và nội dung (body).',
      });
    }

    const data = await gmailService.sendUserEmail(
      req.user.googleAccessToken,
      req.user.googleRefreshToken,
      { to, subject, body }
    );

    res.json({ message: 'Đã gửi email thành công qua Gmail API!', gmailMessageId: data.id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMessages,
  sendMessage,
};
