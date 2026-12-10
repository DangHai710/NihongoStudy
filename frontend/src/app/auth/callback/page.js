'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/services/api';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    async function finishGoogleLogin() {
      const token = searchParams.get('token');
      if (!token) {
        router.replace('/auth?error=google_auth_failed');
        return;
      }
      localStorage.setItem('nihongo_token', token);
      try {
        await authApi.getMe();
        router.replace('/dashboard');
      } catch (error) {
        if (error.status === 401) {
          localStorage.removeItem('nihongo_token');
          router.replace('/auth?error=session_expired');
          return;
        }
        router.replace('/auth?error=backend_unavailable');
      }
    }
    finishGoogleLogin();
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#E8FBF0] to-[#EBF5FB]">
      <div className="bg-white p-8 rounded-3xl shadow-lg text-center space-y-3 border border-[#A8F0C6]">
        <div className="text-5xl animate-bounce">🐼</div>
        <h2 className="font-bold text-lg text-[#1A9950]">Đang hoàn tất đăng nhập Google...</h2>
        <p className="text-xs text-slate-500">Mochi đang chuẩn bị lớp học cho bạn!</p>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang xác thực...</div>}>
      <AuthCallbackContent />
    </Suspense>
  );
}
