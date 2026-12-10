const express = require('express');
const crypto = require('crypto');
const prisma = require('../config/prisma');
const { requireAuth } = require('../middlewares/auth.middleware');
const { sanitizeUser } = require('../services/auth.service');

const router = express.Router();

const PLANS = {
  ai_flash: {
    id: 'ai_flash',
    name: 'Gói AI Flash Plus (Tháng)',
    price: 19000,
    originalPrice: 39000,
    tier: 'ai_flash',
  },
  monthly: {
    id: 'monthly',
    name: 'Gói Tháng Pro (SRS + Gemini 2.5 Pro)',
    price: 39000,
    originalPrice: 69000,
    tier: 'pro_monthly',
  },
  yearly: {
    id: 'yearly',
    name: 'Gói Năm Pro (Full Tất Cả)',
    price: 299000,
    originalPrice: 599000,
    tier: 'pro_yearly',
  },
};

function resolvePlan(planId) {
  return PLANS[planId] || PLANS.monthly;
}

/**
 * Tạo giao dịch thanh toán Ngân Lượng Sandbox
 */
router.post('/nganluong/checkout', requireAuth, async (req, res, next) => {
  try {
    const plan = resolvePlan(req.body?.planId);
    const paymentMethod = String(req.body?.paymentMethod || 'NL');

    const orderCode = `NS-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const merchantId = process.env.NGANLUONG_MERCHANT_ID;
    const merchantPass = process.env.NGANLUONG_MERCHANT_PASSWORD;
    const receiverEmail = process.env.NGANLUONG_RECEIVER_EMAIL;

    const hasRealSandbox =
      merchantId &&
      !merchantId.startsWith('your_') &&
      merchantPass &&
      !merchantPass.startsWith('your_');

    // Tạo chữ ký MD5 theo chuẩn API Ngân Lượng v3.1 (dùng cho log/đối chiếu tích hợp)
    const secureCode = crypto
      .createHash('md5')
      .update(`${merchantId || 'sandbox'}|${orderCode}|${plan.price}|${receiverEmail || 'admin@nihongo.local'}|${merchantPass || 'secret'}`)
      .digest('hex');

    res.json({
      orderCode,
      plan,
      paymentMethod,
      sandboxMode: true,
      hasRealSandboxCredentials: Boolean(hasRealSandbox),
      secureCodePreview: secureCode,
      checkoutUrl: `https://sandbox.nganluong.vn/checkout?order_code=${orderCode}&total_amount=${plan.price}`,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Xác nhận hoàn tất thanh toán Ngân Lượng Sandbox và nâng cấp gói cho User
 */
router.post('/nganluong/confirm', requireAuth, async (req, res, next) => {
  try {
    const plan = resolvePlan(req.body?.planId);
    const orderCode = String(req.body?.orderCode || `NS-${Date.now()}`);

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { subscriptionTier: plan.tier },
    });

    res.json({
      message: `Thanh toán Ngân Lượng thành công (${orderCode})! Đã mở khóa ${plan.name}.`,
      orderCode,
      plan,
      user: sanitizeUser(updated),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
