const path = require('path');

require('../../backend/node_modules/dotenv').config({
  path: path.resolve(__dirname, '../../backend/.env'),
});
process.env.NODE_ENV = 'test';
process.env.GMAIL_REFRESH_TOKEN = '';
process.env.VNPAY_TMN_CODE = 'TESTTMNCODE';
process.env.VNPAY_HASH_SECRET = 'TEST_VNPAY_SECRET_KEY_123456';

const request = require('supertest');
const app = require('../../backend/src/app');
const prisma = require('../../backend/src/config/prisma');
const vnpayService = require('../../backend/src/services/vnpay.service');

const TEST_EMAIL = 'jest_payment_user@test.nihongo.local';
const TEST_USERNAME = 'jest_pay_01';
const TEST_PASSWORD = 'Password123';

describe('NihongoStudy VNPay Payment API Testcases', () => {
  let authToken = '';
  let createdOrderCode = '';
  let generatedPaymentUrl = '';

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

  test('PAY-01: Chưa đăng nhập -> trả về 401', async () => {
    const res = await request(app).post('/api/payment/vnpay/checkout').send({
      planId: 'monthly',
    });
    expect(res.status).toBe(401);
  });

  test('PAY-02: Khởi tạo đơn VNPay ATM NCB -> trả về paymentUrl có vnp_SecureHash', async () => {
    const res = await request(app)
      .post('/api/payment/vnpay/checkout')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        planId: 'monthly',
        paymentMethod: 'ATM',
        bankCode: 'NCB',
      });

    expect(res.status).toBe(200);
    expect(res.body.orderCode).toMatch(/^NS/);
    expect(res.body.hasRealVNPayCredentials).toBe(true);
    expect(res.body.paymentUrl).toContain('vnp_SecureHash=');
    expect(res.body.paymentUrl).toContain('vnp_Amount=3900000');
    createdOrderCode = res.body.orderCode;
    generatedPaymentUrl = res.body.paymentUrl;
  });

  test('PAY-03: Kiểm tra chữ ký vnpayService.verifyReturnParams hợp lệ & phát hiện giả mạo', () => {
    const url = new URL(generatedPaymentUrl);
    const params = Object.fromEntries(url.searchParams.entries());
    const validCheck = vnpayService.verifyReturnParams(params);
    expect(validCheck.isValidSignature).toBe(true);
    expect(validCheck.orderCode).toBe(createdOrderCode);

    const tamperedCheck = vnpayService.verifyReturnParams({
      ...params,
      vnp_Amount: '100',
    });
    expect(tamperedCheck.isValidSignature).toBe(false);
  });

  test('PAY-04: Xác nhận thanh toán Demo -> cập nhật subscriptionTier = pro_monthly', async () => {
    const res = await request(app)
      .post('/api/payment/vnpay/confirm')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        planId: 'monthly',
        orderCode: createdOrderCode,
      });

    expect(res.status).toBe(200);
    expect(res.body.user.subscriptionTier).toBe('pro_monthly');
  });

  test('PAY-05: Hủy giao dịch qua verify (vnp_ResponseCode = 24) -> trạng thái cancelled', async () => {
    const checkoutRes = await request(app)
      .post('/api/payment/vnpay/checkout')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ planId: 'ai_flash', paymentMethod: 'VNPAY' });

    const cancelCode = checkoutRes.body.orderCode;
    const verifyRes = await request(app)
      .post('/api/payment/vnpay/verify')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        vnpParams: {
          vnp_TxnRef: cancelCode,
          vnp_ResponseCode: '24',
        },
      });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.cancelled).toBe(true);
    expect(verifyRes.body.paid).toBe(false);
  });

  test('PAY-06: Lấy lịch sử giao dịch -> có đủ đơn hàng đã tạo', async () => {
    const res = await request(app)
      .get('/api/payment/history')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.orders)).toBe(true);
    expect(res.body.orders.length).toBeGreaterThanOrEqual(2);
  });
});
