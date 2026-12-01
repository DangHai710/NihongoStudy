const path = require('path');

// Nạp env của backend và ép chế độ test (không gửi email thật khi chạy test tự động)
require('../../backend/node_modules/dotenv').config({
  path: path.resolve(__dirname, '../../backend/.env'),
});
process.env.NODE_ENV = 'test';
process.env.GMAIL_REFRESH_TOKEN = '';

const request = require('supertest');
const app = require('../../backend/src/app');
const prisma = require('../../backend/src/config/prisma');

const TEST_EMAIL = 'jest_user_1@test.nihongo.local';
const TEST_EMAIL_2 = 'jest_user_2@test.nihongo.local';
const TEST_USERNAME = 'jest_mochi_01';
const TEST_USERNAME_2 = 'jest_mochi_02';
const TEST_PASSWORD = 'Password123';

describe('NihongoStudy Auth API Testcases', () => {
  let latestOtp = '';
  let authToken = '';

  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: { in: [TEST_EMAIL, TEST_EMAIL_2] },
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: { in: [TEST_EMAIL, TEST_EMAIL_2] },
      },
    });
    await prisma.$disconnect();
  });

  describe('1. Đăng ký tài khoản (POST /api/auth/register)', () => {
    test('REG-02: Thiếu trường bắt buộc -> trả về 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
      });
      expect(res.status).toBe(400);
    });

    test('REG-03: Email sai định dạng -> trả về 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'email_sai_dinh_dang',
        username: TEST_USERNAME,
        password: TEST_PASSWORD,
        confirmPassword: TEST_PASSWORD,
      });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/email/i);
    });

    test('REG-04: Username chứa ký tự đặc biệt hoặc quá ngắn -> trả về 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: TEST_EMAIL,
        username: 'ab!',
        password: TEST_PASSWORD,
        confirmPassword: TEST_PASSWORD,
      });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Username/i);
    });

    test('REG-05: Mật khẩu dưới 6 ký tự -> trả về 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: TEST_EMAIL,
        username: TEST_USERNAME,
        password: '123',
        confirmPassword: '123',
      });
      expect(res.status).toBe(400);
    });

    test('REG-06: Confirm Password không khớp -> trả về 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: TEST_EMAIL,
        username: TEST_USERNAME,
        password: TEST_PASSWORD,
        confirmPassword: 'DifferentPassword',
      });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/không khớp/i);
    });

    test('REG-01: Đăng ký hợp lệ -> 201 và sinh OTP', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: TEST_EMAIL,
        username: TEST_USERNAME,
        password: TEST_PASSWORD,
        confirmPassword: TEST_PASSWORD,
      });
      expect(res.status).toBe(201);
      expect(res.body.email).toBe(TEST_EMAIL);
      expect(res.body.username).toBe(TEST_USERNAME);
      expect(res.body.devOtpHint).toMatch(/^\d{6}$/);
      latestOtp = res.body.devOtpHint;
    });

    test('LOG-05: Đăng nhập khi chưa verify OTP -> 403 requireOtp', async () => {
      const res = await request(app).post('/api/auth/login').send({
        identifier: TEST_USERNAME,
        password: TEST_PASSWORD,
      });
      expect(res.status).toBe(403);
      expect(res.body.requireOtp).toBe(true);
      expect(res.body.email).toBe(TEST_EMAIL);

      // Lấy OTP mới nhất từ DB sau khi login resend
      const otpRow = await prisma.otpCode.findFirst({
        where: { user: { email: TEST_EMAIL }, used: false },
        orderBy: { createdAt: 'desc' },
      });
      latestOtp = otpRow.code;
    });
  });

  describe('2. Xác thực OTP (POST /api/auth/verify-otp & resend-otp)', () => {
    test('OTP-02: Nhập sai mã OTP -> trả về 400', async () => {
      const res = await request(app).post('/api/auth/verify-otp').send({
        email: TEST_EMAIL,
        code: '000000',
      });
      expect(res.status).toBe(400);
    });

    test('OTP-01: Nhập đúng mã OTP -> 200 và cấp JWT token', async () => {
      const res = await request(app).post('/api/auth/verify-otp').send({
        email: TEST_EMAIL,
        code: latestOtp,
      });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user.isVerified).toBe(true);
      expect(res.body.user.username).toBe(TEST_USERNAME);
    });

    test('OTP-03: Dùng lại mã OTP đã sử dụng -> trả về 400', async () => {
      const res = await request(app).post('/api/auth/verify-otp').send({
        email: TEST_EMAIL,
        code: latestOtp,
      });
      expect(res.status).toBe(400);
    });

    test('REG-07: Đăng ký trùng Gmail đã verify -> trả về 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: TEST_EMAIL,
        username: TEST_USERNAME_2,
        password: TEST_PASSWORD,
        confirmPassword: TEST_PASSWORD,
      });
      expect(res.status).toBe(409);
    });

    test('REG-08: Đăng ký trùng Username đã có người dùng -> trả về 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: TEST_EMAIL_2,
        username: TEST_USERNAME,
        password: TEST_PASSWORD,
        confirmPassword: TEST_PASSWORD,
      });
      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/Username/i);
    });
  });

  describe('3. Đăng nhập (POST /api/auth/login & /api/auth/me)', () => {
    test('LOG-01: Đăng nhập bằng Gmail -> 200', async () => {
      const res = await request(app).post('/api/auth/login').send({
        identifier: TEST_EMAIL,
        password: TEST_PASSWORD,
      });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeTruthy();
      authToken = res.body.token;
    });

    test('LOG-02: Đăng nhập bằng Username -> 200', async () => {
      const res = await request(app).post('/api/auth/login').send({
        identifier: TEST_USERNAME,
        password: TEST_PASSWORD,
      });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeTruthy();
    });

    test('LOG-03: Sai mật khẩu -> 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        identifier: TEST_USERNAME,
        password: 'WrongPassword',
      });
      expect(res.status).toBe(401);
    });

    test('LOG-04: Tài khoản không tồn tại -> 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        identifier: 'not_existing_user_xyz',
        password: TEST_PASSWORD,
      });
      expect(res.status).toBe(401);
    });

    test('LOG-06: Gọi /api/auth/me với token hợp lệ -> 200 (không lộ passwordHash)', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe(TEST_EMAIL);
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    test('LOG-07: Gọi /api/auth/me không có token -> 401', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });
  });
});
