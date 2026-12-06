const path = require('path');

require('../../backend/node_modules/dotenv').config({
  path: path.resolve(__dirname, '../../backend/.env'),
});
process.env.NODE_ENV = 'test';
process.env.GMAIL_REFRESH_TOKEN = '';
process.env.GEMINI_API_KEY = '';

const request = require('supertest');
const app = require('../../backend/src/app');
const prisma = require('../../backend/src/config/prisma');

const TEST_EMAIL = 'jest_chat_user@test.nihongo.local';
const TEST_USERNAME = 'jest_chat_01';
const TEST_PASSWORD = 'Password123';

describe('NihongoStudy Gemini Chatbot API Testcases', () => {
  let authToken = '';

  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: TEST_EMAIL } });

    const regRes = await request(app).post('/api/auth/register').send({
      email: TEST_EMAIL,
      username: TEST_USERNAME,
      password: TEST_PASSWORD,
      confirmPassword: TEST_PASSWORD,
    });

    const verifyRes = await request(app).post('/api/auth/verify-otp').send({
      email: TEST_EMAIL,
      code: regRes.body.devOtpHint,
    });
    authToken = verifyRes.body.token;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: TEST_EMAIL } });
    await prisma.$disconnect();
  });

  test('CHAT-01: Không có token -> trả về 401', async () => {
    const res = await request(app).post('/api/chat/message').send({
      message: 'Giải thích từ 私 (watashi)',
    });
    expect(res.status).toBe(401);
  });

  test('CHAT-02: Gửi tin nhắn rỗng -> trả về 400', async () => {
    const res = await request(app)
      .post('/api/chat/message')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ message: '   ' });
    expect(res.status).toBe(400);
  });

  test('CHAT-03: Chặn hỏi đáp án trực tiếp khi đang chơi/thi (isPlayingOrTesting: true)', async () => {
    const res = await request(app)
      .post('/api/chat/message')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        message: 'Câu này đáp án là gì vậy?',
        context: { screen: 'Placement Test N5', isPlayingOrTesting: true },
      });

    expect(res.status).toBe(200);
    expect(res.body.provider).toBe('guardrail');
    expect(res.body.reply).toMatch(/không thể tiết lộ/i);
  });

  test('CHAT-04: Hỏi giải thích từ vựng -> lưu lịch sử DB & trả lời thành công', async () => {
    const res = await request(app)
      .post('/api/chat/message')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        message: 'Giải thích giúp mình từ 私 (watashi)',
        context: { screen: 'Learning Tree', isPlayingOrTesting: false },
      });

    expect(res.status).toBe(200);
    expect(res.body.reply).toBeTruthy();
    expect(res.body.userMessage.role).toBe('user');
    expect(res.body.assistantMessage.role).toBe('assistant');
  });

  test('CHAT-05: Lấy lịch sử trò chuyện -> có đủ các tin nhắn đã lưu', async () => {
    const res = await request(app)
      .get('/api/chat/history')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.messages)).toBe(true);
    expect(res.body.messages.length).toBe(4);
  });

  test('CHAT-06: Xóa lịch sử trò chuyện -> danh sách rỗng', async () => {
    const delRes = await request(app)
      .delete('/api/chat/history')
      .set('Authorization', `Bearer ${authToken}`);
    expect(delRes.status).toBe(200);

    const histRes = await request(app)
      .get('/api/chat/history')
      .set('Authorization', `Bearer ${authToken}`);
    expect(histRes.status).toBe(200);
    expect(histRes.body.messages.length).toBe(0);
  });
});
