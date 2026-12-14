'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle, ArrowLeft } from 'lucide-react';
import { paymentApi } from '@/services/api';

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const [state, setState] = useState('loading'); // loading | success | cancelled | error
  const [message, setMessage] = useState('Đang xác thực chữ ký giao dịch VNPay...');
  const [order, setOrder] = useState(null);

  useEffect(() => {
    let active = true;
    async function verify() {
      const params = new URLSearchParams(queryString);
      const vnpParams = Object.fromEntries(params.entries());
      const orderCode = vnpParams.vnp_TxnRef || vnpParams.order_code || '';

      if (!orderCode) {
        setState('error');
        setMessage('Thiếu mã đơn hàng (vnp_TxnRef) trả về từ VNPay.');
        return;
      }

      if (vnpParams.vnp_ResponseCode === '24') {
        try {
          await paymentApi.verifyVNPay(vnpParams);
        } catch {
          // Bỏ qua nếu chưa đăng nhập hoặc đơn đã hủy
        }
        if (!active) return;
        setState('cancelled');
        setMessage('Bạn đã hủy giao dịch thanh toán trên cổng VNPay.');
        return;
      }

      try {
        const res = await paymentApi.verifyVNPay(vnpParams);
        if (!active) return;
        if (res.cancelled) {
          setState('cancelled');
          setMessage(res.message || 'Giao dịch đã bị hủy.');
        } else {
          setState('success');
          setOrder({
            orderCode: res.orderCode || orderCode,
            planName: res.plan?.name || '',
            amount: res.plan?.price || 0,
          });
          setMessage(res.message || 'Thanh toán VNPay thành công! Tài khoản đã được nâng cấp.');
        }
      } catch (err) {
        if (!active) return;
        setState('error');
        setMessage(err.message || 'Không thể xác thực giao dịch VNPay.');
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [queryString]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#E8FBF0] via-white to-[#EBF5FB] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-7 shadow-2xl border-2 border-[#A8F0C6] dark:border-slate-700 text-center space-y-4">
        {state === 'loading' && (
          <Loader2 className="w-14 h-14 text-[#1A9950] animate-spin mx-auto" />
        )}
        {state === 'success' && (
          <CheckCircle2 className="w-14 h-14 text-[#1A9950] mx-auto" />
        )}
        {(state === 'cancelled' || state === 'error') && (
          <XCircle className="w-14 h-14 text-rose-500 mx-auto" />
        )}

        <h1 className="font-game text-xl font-black text-slate-800 dark:text-white">
          {state === 'loading' && 'Đang kiểm tra giao dịch VNPay'}
          {state === 'success' && 'Thanh toán thành công!'}
          {state === 'cancelled' && 'Giao dịch đã hủy'}
          {state === 'error' && 'Xác thực thất bại'}
        </h1>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{message}</p>

        {order && (
          <div className="rounded-2xl bg-[#F8FFFE] dark:bg-slate-800 border border-[#A8F0C6] dark:border-slate-700 p-4 text-xs space-y-1.5 text-left">
            <div className="flex justify-between">
              <span className="text-slate-500">Mã đơn hàng:</span>
              <span className="font-mono font-bold text-slate-800 dark:text-white">{order.orderCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Gói dịch vụ:</span>
              <span className="font-bold text-[#1A9950]">{order.planName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Số tiền:</span>
              <span className="font-bold text-[#1A6FA8]">
                {Number(order.amount || 0).toLocaleString('vi-VN')}đ
              </span>
            </div>
          </div>
        )}

        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center gap-2 w-full gradient-brand text-white font-bold text-sm py-3.5 rounded-2xl shadow-lg hover:opacity-95 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay về Bảng điều khiển
        </Link>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A9950]" />
        </div>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}
