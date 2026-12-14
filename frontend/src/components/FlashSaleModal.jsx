'use client';

import React, { useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import { paymentApi } from '@/services/api';

const PLANS = [
  {
    id: 'ai_flash',
    title: 'Gói AI Flash (Tháng)',
    priceText: '19.000đ / tháng',
    originalText: '39.000đ',
    badge: 'Mở Gemini 2.0 Flash',
    desc: 'Mở khóa trợ lý AI Gemini 2.0 Flash tốc độ cao trong 30 ngày.',
  },
  {
    id: 'monthly',
    title: 'Gói Tháng Pro',
    priceText: '39.000đ / tháng',
    originalText: '69.000đ',
    badge: 'Giảm 43% · Full AI',
    desc: 'Mở khóa Hình ảnh SRS, Nghe & Nói AI, Đề thi JLPT và Gemini 2.5 Pro.',
  },
  {
    id: 'yearly',
    title: 'Gói Năm Pro',
    priceText: '299.000đ / năm',
    originalText: '599.000đ',
    badge: 'Tiết kiệm 50% · HOT',
    desc: 'Trọn bộ tính năng SRS Pro + Đề thi + Gemini 2.5 Pro cả năm.',
    recommended: true,
  },
];

const VNPAY_METHODS = [
  { id: 'VNPAY', bankCode: '', label: 'Cổng VNPay (Tự chọn)' },
  { id: 'ATM', bankCode: 'NCB', label: 'Thẻ ATM Nội địa (NCB Test)' },
  { id: 'VNPAYQR', bankCode: 'VNPAYQR', label: 'Quét mã VNPAY-QR' },
  { id: 'INTCARD', bankCode: 'INTCARD', label: 'Thẻ quốc tế (Visa/Master)' },
];

export function FlashSaleModal({ initialPlan = 'monthly', onClose, onUpgraded }) {
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [paymentMethod, setPaymentMethod] = useState('ATM');
  const [bankCode, setBankCode] = useState('NCB');
  const [orderInfo, setOrderInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleCreateOrder() {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await paymentApi.checkoutVNPay(selectedPlan, paymentMethod, bankCode);
      setOrderInfo(res);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể khởi tạo đơn thanh toán VNPay.');
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmSandbox() {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await paymentApi.confirmVNPay(
        selectedPlan,
        orderInfo?.orderCode || `NS-DEMO-${Date.now()}`
      );
      if (onUpgraded) onUpgraded(res.user);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Xác nhận thanh toán thất bại.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-[94vw] max-w-xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 shadow-2xl border-2 border-[#A8F0C6] dark:border-slate-700 relative space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#1A9950] via-[#2ECC71] to-[#3498DB] p-4 text-white flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
            <Zap className="w-6 h-6 text-yellow-200 fill-yellow-200" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-yellow-200">
              ⚡ FLASH SALE HÔM NAY
            </div>
            <h2 className="font-game text-lg font-black leading-tight">
              Nâng cấp Flashcard SRS Pro (Hình ảnh · Nghe · Nói AI)
            </h2>
          </div>
        </div>

        {!orderInfo ? (
          <>
            {/* Chọn gói */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PLANS.map((plan) => {
                const active = selectedPlan === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition relative ${
                      active
                        ? 'border-[#2ECC71] bg-[#E8FBF0]/70 dark:bg-slate-800 shadow-md'
                        : 'border-slate-200 dark:border-slate-700 hover:border-[#3498DB]'
                    }`}
                  >
                    <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black mb-2">
                      {plan.badge}
                    </span>
                    <div className="font-bold text-sm text-slate-800 dark:text-white">{plan.title}</div>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="font-game text-lg font-black text-[#1A9950]">{plan.priceText}</span>
                      <span className="text-xs text-slate-400 line-through">{plan.originalText}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {plan.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Phương thức VNPay */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                Chọn hình thức thanh toán (VNPay Sandbox):
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                {VNPAY_METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(m.id);
                      setBankCode(m.bankCode);
                    }}
                    className={`py-2.5 px-3 rounded-xl border-2 transition text-left ${
                      paymentMethod === m.id
                        ? 'border-[#3498DB] bg-[#EBF5FB] text-[#1A6FA8]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleCreateOrder}
              className="w-full gradient-brand text-white font-bold text-sm py-3.5 rounded-2xl shadow-lg hover:opacity-95 transition flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              {loading ? 'Đang tạo đơn VNPay...' : 'Tiếp tục thanh toán qua VNPay'}
            </button>
          </>
        ) : (
          /* Bước xác nhận thanh toán Sandbox */
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#F8FFFE] dark:bg-slate-800 border border-[#A8F0C6] dark:border-slate-700 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Mã đơn hàng:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-white">{orderInfo.orderCode}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Gói đăng ký:</span>
                <span className="font-bold text-[#1A9950]">{orderInfo.plan.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Số tiền:</span>
                <span className="font-game text-base font-black text-[#1A6FA8]">
                  {orderInfo.plan.price.toLocaleString('vi-VN')}đ
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300 pt-1">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                {orderInfo.paymentUrl
                  ? 'Đơn hàng đã tạo chữ ký VNPay HMAC-SHA512. Nhấn nút bên dưới để sang cổng VNPay Sandbox.'
                  : 'Môi trường Sandbox Demo — Chưa điền VNPAY_TMN_CODE / VNPAY_HASH_SECRET trong backend/.env.'}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {orderInfo.paymentUrl && (
              <a
                href={orderInfo.paymentUrl}
                className="w-full gradient-brand text-white font-bold text-sm py-3.5 rounded-2xl shadow-lg hover:opacity-95 flex items-center justify-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                💳 Thanh toán trên Cổng VNPay Sandbox →
              </a>
            )}

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setOrderInfo(null)}
                className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                ← Quay lại
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmSandbox}
                className={`flex-1 font-bold text-sm py-3 rounded-2xl flex items-center justify-center gap-2 transition ${
                  orderInfo.paymentUrl
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                    : 'gradient-brand text-white shadow-lg hover:opacity-95'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {loading ? 'Đang kích hoạt Pro...' : 'Xác nhận Thanh toán (Demo)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
