const crypto = require('crypto');

const NGANLUONG_DEFAULT_API_URL =
  'https://sandbox.nganluong.vn:8088/nl35/checkout.api.nganluong.post.php';

function hasRealNganLuongConfig() {
  const id = process.env.NGANLUONG_MERCHANT_ID;
  const pass = process.env.NGANLUONG_MERCHANT_PASSWORD;
  const email = process.env.NGANLUONG_RECEIVER_EMAIL;
  return Boolean(
    id &&
      !id.startsWith('your_') &&
      pass &&
      !pass.startsWith('your_') &&
      email &&
      !email.startsWith('your_')
  );
}

function md5(text) {
  return crypto.createHash('md5').update(String(text)).digest('hex');
}

/**
 * Parse XML hoặc JSON đơn giản trả về từ API Ngân Lượng v3.1
 */
function parseNganLuongResponse(rawText) {
  const trimmed = String(rawText || '').trim();
  if (trimmed.startsWith('{')) {
    try {
      return JSON.parse(trimmed);
    } catch {}
  }

  const getTag = (tag) => {
    const match = trimmed.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i'));
    return match ? match[1].trim() : '';
  };

  return {
    error_code: getTag('error_code'),
    token: getTag('token'),
    description: getTag('description'),
    checkout_url: getTag('checkout_url'),
    transaction_status: getTag('transaction_status'),
    transaction_id: getTag('transaction_id'),
    order_code: getTag('order_code'),
    total_amount: getTag('total_amount'),
  };
}

/**
 * Gọi API SetExpressCheckout (v3.1) tới cổng Ngân Lượng
 */
async function setExpressCheckout({
  orderCode,
  totalAmount,
  paymentMethod = 'NL',
  bankCode = '',
  orderDescription,
  buyerFullname,
  buyerEmail,
  buyerMobile = '0900000000',
  returnUrl,
  cancelUrl,
}) {
  const apiUrl = process.env.NGANLUONG_API_URL || NGANLUONG_DEFAULT_API_URL;
  const merchantId = process.env.NGANLUONG_MERCHANT_ID;
  const merchantPassword = process.env.NGANLUONG_MERCHANT_PASSWORD;
  const receiverEmail = process.env.NGANLUONG_RECEIVER_EMAIL;

  const params = new URLSearchParams({
    merchant_id: merchantId,
    merchant_password: md5(merchantPassword),
    version: '3.1',
    function: 'SetExpressCheckout',
    receiver_email: receiverEmail,
    order_code: orderCode,
    total_amount: String(totalAmount),
    payment_method: paymentMethod,
    bank_code: bankCode,
    payment_type: '1',
    order_description: orderDescription,
    tax_amount: '0',
    fee_shipping: '0',
    discount_amount: '0',
    return_url: returnUrl,
    cancel_url: cancelUrl,
    buyer_fullname: buyerFullname,
    buyer_email: buyerEmail,
    buyer_mobile: buyerMobile,
    cur_code: 'vnd',
  });

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const rawText = await response.text();
  return parseNganLuongResponse(rawText);
}

/**
 * Gọi API GetTransactionDetail (v3.1) để kiểm tra & xác thực giao dịch khi redirect về
 */
async function getTransactionDetail(token) {
  const apiUrl = process.env.NGANLUONG_API_URL || NGANLUONG_DEFAULT_API_URL;
  const merchantId = process.env.NGANLUONG_MERCHANT_ID;
  const merchantPassword = process.env.NGANLUONG_MERCHANT_PASSWORD;

  const params = new URLSearchParams({
    merchant_id: merchantId,
    merchant_password: md5(merchantPassword),
    version: '3.1',
    function: 'GetTransactionDetail',
    token,
  });

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const rawText = await response.text();
  return parseNganLuongResponse(rawText);
}

module.exports = {
  hasRealNganLuongConfig,
  setExpressCheckout,
  getTransactionDetail,
  parseNganLuongResponse,
};
