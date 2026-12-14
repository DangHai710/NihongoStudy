const express = require('express');
const prisma = require('../config/prisma');
const { requireAuth } = require('../middlewares/auth.middleware');
const { sanitizeUser } = require('../services/auth.service');
const vnpayService = require('../services/vnpay.service');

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
    name: 'Gói Tháng Pro (SRS + Đề thi + Gemini 2.5 Pro)',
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
 * 1. Khởi tạo đơn hàng & tạo link thanh toán VNPay (v2.1.0)
 */
router.post('/vnpay/checkout', requireAuth, async (req, res, next) => {
  try {
    const plan = resolvePlan(req.body?.planId);
    const paymentMethod = String(req.body?.paymentMethod || 'VNPAY');
    const bankCode = String(req.body?.bankCode || '');
    const orderCode = `NS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const returnUrl =
      process.env.VNPAY_RETURN_URL && !process.env.VNPAY_RETURN_URL.includes('example.com')
        ? process.env.VNPAY_RETURN_URL
        : `${frontendUrl}/payment/result`;

    const order = await prisma.paymentOrder.create({
      data: {
        userId: req.user.id,
        orderCode,
        planId: plan.id,
        amount: plan.price,
        paymentMethod,
        bankCode: bankCode || null,
        status: 'pending',
      },
    });

    const hasRealConfig = vnpayService.hasRealVNPayConfig();

    if (hasRealConfig) {
      const ipAddr =
        req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        req.socket?.remoteAddress ||
        '127.0.0.1';

      const paymentUrl = vnpayService.createPaymentUrl({
        orderCode: order.orderCode,
        amount: plan.price,
        orderInfo: `Thanh toan goi ${plan.id} - NihongoStudy`,
        ipAddr,
        returnUrl,
        bankCode,
      });

      return res.json({
        orderCode: order.orderCode,
        plan,
        paymentMethod,
        bankCode,
        hasRealVNPayCredentials: true,
        paymentUrl,
      });
    }

    // Chưa điền key VNPay thật -> trả về chế độ Demo Sandbox
    res.json({
      orderCode: order.orderCode,
      plan,
      paymentMethod,
      bankCode,
      hasRealVNPayCredentials: false,
      paymentUrl: null,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * 2. Xác thực kết quả VNPay Return URL (sau khi VNPay redirect về /payment/result)
 */
router.post('/vnpay/verify', requireAuth, async (req, res, next) => {
  try {
    const vnpParams = req.body?.vnpParams || req.body || {};
    const orderCode = String(vnpParams.vnp_TxnRef || req.body?.orderCode || '');

    if (!orderCode) {
      return res.status(400).json({ paid: false, error: 'Thiếu mã đơn hàng vnp_TxnRef.' });
    }

    const order = await prisma.paymentOrder.findFirst({
      where: { orderCode, userId: req.user.id },
    });

    if (!order) {
      return res.status(404).json({ paid: false, error: 'Không tìm thấy đơn hàng thanh toán.' });
    }

    // Trường hợp người dùng bấm Hủy trên cổng VNPay (mã 24) hoặc hủy từ client
    if (String(vnpParams.vnp_ResponseCode) === '24' || req.body?.status === 'cancel') {
      await prisma.paymentOrder.update({
        where: { id: order.id },
        data: { status: 'cancelled' },
      });
      return res.json({
        paid: false,
        cancelled: true,
        orderCode: order.orderCode,
        message: 'Bạn đã hủy giao dịch thanh toán VNPay.',
      });
    }

    if (vnpayService.hasRealVNPayConfig() && vnpParams.vnp_SecureHash) {
      const check = vnpayService.verifyReturnParams(vnpParams);
      if (!check.isValidSignature) {
        return res.status(400).json({
          paid: false,
          error: 'Chữ ký bảo mật VNPay (vnp_SecureHash) không hợp lệ.',
        });
      }
      if (check.responseCode !== '00' || check.transactionStatus !== '00') {
        await prisma.paymentOrder.update({
          where: { id: order.id },
          data: { status: 'failed' },
        });
        return res.status(400).json({
          paid: false,
          error: `Thanh toán VNPay không thành công (Mã lỗi: ${check.responseCode || 'N/A'}).`,
        });
      }
    }

    const plan = resolvePlan(order.planId);
    const [, updatedUser] = await prisma.$transaction([
      prisma.paymentOrder.update({
        where: { id: order.id },
        data: {
          status: 'paid',
          paidAt: new Date(),
          nlToken: String(vnpParams.vnp_TransactionNo || order.nlToken || ''),
          bankCode: String(vnpParams.vnp_BankCode || order.bankCode || '') || null,
        },
      }),
      prisma.user.update({
        where: { id: req.user.id },
        data: { subscriptionTier: plan.tier },
      }),
    ]);

    res.json({
      paid: true,
      message: `Thanh toán VNPay thành công (${order.orderCode})!`,
      orderCode: order.orderCode,
      plan,
      user: sanitizeUser(updatedUser),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * 3. VNPay IPN Webhook (Server-to-Server, dùng khi deploy Render/Public)
 */
router.get('/vnpay/ipn', async (req, res) => {
  try {
    const check = vnpayService.verifyReturnParams(req.query || {});
    if (!check.isValidSignature) {
      return res.json({ RspCode: '97', Message: 'Checksum failed' });
    }

    const order = await prisma.paymentOrder.findUnique({
      where: { orderCode: check.orderCode },
    });
    if (!order) {
      return res.json({ RspCode: '01', Message: 'Order not found' });
    }
    if (order.amount !== check.amount) {
      return res.json({ RspCode: '04', Message: 'Amount invalid' });
    }
    if (order.status === 'paid') {
      return res.json({ RspCode: '02', Message: 'Order already confirmed' });
    }

    if (check.responseCode === '00' && check.transactionStatus === '00') {
      const plan = resolvePlan(order.planId);
      await prisma.$transaction([
        prisma.paymentOrder.update({
          where: { id: order.id },
          data: {
            status: 'paid',
            paidAt: new Date(),
            nlToken: check.transactionNo || null,
            bankCode: check.bankCode || order.bankCode,
          },
        }),
        prisma.user.update({
          where: { id: order.userId },
          data: { subscriptionTier: plan.tier },
        }),
      ]);
    } else {
      await prisma.paymentOrder.update({
        where: { id: order.id },
        data: { status: 'failed' },
      });
    }

    return res.json({ RspCode: '00', Message: 'Confirm Success' });
  } catch {
    return res.json({ RspCode: '99', Message: 'Unknown error' });
  }
});

/**
 * 4. Xác nhận nhanh trong chế độ Sandbox Demo (khi chưa điền key VNPay)
 */
router.post('/vnpay/confirm', requireAuth, async (req, res, next) => {
  try {
    const plan = resolvePlan(req.body?.planId);
    const orderCode = req.body?.orderCode || `NS-DEMO-${Date.now()}`;

    await prisma.paymentOrder.upsert({
      where: { orderCode },
      update: { status: 'paid', paidAt: new Date() },
      create: {
        userId: req.user.id,
        orderCode,
        planId: plan.id,
        amount: plan.price,
        paymentMethod: 'VNPAY_SANDBOX_DEMO',
        status: 'paid',
        paidAt: new Date(),
      },
    });

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: { subscriptionTier: plan.tier },
    });

    res.json({
      message: `Thanh toán VNPay Sandbox Demo thành công (${orderCode})!`,
      orderCode,
      plan,
      user: sanitizeUser(updatedUser),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * 5. Lịch sử giao dịch của người dùng
 */
router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const orders = await prisma.paymentOrder.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
