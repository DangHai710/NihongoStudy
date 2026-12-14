const crypto = require('crypto');

const DEFAULT_VNPAY_URL = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';

function hasRealVNPayConfig() {
  const tmnCode = process.env.VNPAY_TMN_CODE || '';
  const hashSecret = process.env.VNPAY_HASH_SECRET || '';
  return (
    Boolean(tmnCode && hashSecret) &&
    !tmnCode.startsWith('your_') &&
    !hashSecret.startsWith('your_')
  );
}

/**
 * Chuẩn hóa ngày giờ GMT+7 (Asia/Ho_Chi_Minh) theo format YYYYMMDDHHmmss của VNPay
 */
function formatVNPayDate(date = new Date()) {
  const vnTime = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    vnTime.getUTCFullYear() +
    pad(vnTime.getUTCMonth() + 1) +
    pad(vnTime.getUTCDate()) +
    pad(vnTime.getUTCHours()) +
    pad(vnTime.getUTCMinutes()) +
    pad(vnTime.getUTCSeconds())
  );
}

/**
 * Sắp xếp key tăng dần theo chuẩn ký HMAC-SHA512 của VNPay v2.1.0
 */
function sortObject(obj) {
  const sorted = {};
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== '')
    .sort();
  for (const key of keys) {
    sorted[encodeURIComponent(key)] = encodeURIComponent(String(obj[key])).replace(/%20/g, '+');
  }
  return sorted;
}

function buildSignData(sortedParams) {
  return Object.keys(sortedParams)
    .map((key) => `${key}=${sortedParams[key]}`)
    .join('&');
}

function normalizeIp(ip) {
  if (!ip) return '127.0.0.1';
  if (ip === '::1' || ip === '::ffff:127.0.0.1') return '127.0.0.1';
  return String(ip).replace('::ffff:', '');
}

/**
 * Tạo URL chuyển hướng sang cổng thanh toán VNPay Sandbox/Production (v2.1.0)
 */
function createPaymentUrl({
  orderCode,
  amount,
  orderInfo,
  ipAddr,
  returnUrl,
  bankCode = '',
  locale = 'vn',
}) {
  const tmnCode = process.env.VNPAY_TMN_CODE;
  const secretKey = process.env.VNPAY_HASH_SECRET;
  const vnpUrl = process.env.VNPAY_URL || DEFAULT_VNPAY_URL;

  const vnpParams = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Locale: locale,
    vnp_CurrCode: 'VND',
    vnp_TxnRef: orderCode,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: 'other',
    vnp_Amount: Math.round(Number(amount) * 100),
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: normalizeIp(ipAddr),
    vnp_CreateDate: formatVNPayDate(new Date()),
  };

  if (bankCode) {
    vnpParams.vnp_BankCode = bankCode;
  }

  const sortedParams = sortObject(vnpParams);
  const signData = buildSignData(sortedParams);
  const signed = crypto
    .createHmac('sha512', secretKey)
    .update(Buffer.from(signData, 'utf-8'))
    .digest('hex');

  return `${vnpUrl}?${signData}&vnp_SecureHash=${signed}`;
}

/**
 * Xác thực chữ ký vnp_SecureHash trả về từ VNPay (Return URL hoặc IPN)
 */
function verifyReturnParams(rawParams) {
  const secretKey = process.env.VNPAY_HASH_SECRET || '';
  const paramsCopy = { ...rawParams };
  const secureHash = String(paramsCopy.vnp_SecureHash || '');

  delete paramsCopy.vnp_SecureHash;
  delete paramsCopy.vnp_SecureHashType;

  // Chỉ giữ lại các tham số vnp_*
  const vnpOnly = {};
  for (const [key, val] of Object.entries(paramsCopy)) {
    if (key.startsWith('vnp_')) {
      vnpOnly[key] = val;
    }
  }

  const sortedParams = sortObject(vnpOnly);
  const signData = buildSignData(sortedParams);
  const signed = crypto
    .createHmac('sha512', secretKey)
    .update(Buffer.from(signData, 'utf-8'))
    .digest('hex');

  const isValidSignature =
    Boolean(secureHash) &&
    secureHash.toLowerCase() === signed.toLowerCase();

  return {
    isValidSignature,
    responseCode: String(rawParams.vnp_ResponseCode || ''),
    transactionStatus: String(rawParams.vnp_TransactionStatus || ''),
    orderCode: String(rawParams.vnp_TxnRef || ''),
    amount: Number(rawParams.vnp_Amount || 0) / 100,
    transactionNo: String(rawParams.vnp_TransactionNo || ''),
    bankCode: String(rawParams.vnp_BankCode || ''),
  };
}

module.exports = {
  hasRealVNPayConfig,
  createPaymentUrl,
  verifyReturnParams,
  formatVNPayDate,
};
