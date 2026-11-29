'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('nihongo_token');
    if (token) {
      router.replace('/dashboard');
    } else {
      router.replace('/auth');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#E8FBF0] to-[#EBF5FB]">
      <div className="text-center space-y-2">
        <div className="text-5xl animate-bounce">🐼</div>
        <p className="text-sm font-semibold text-slate-500">Đang tải NihongoStudy...</p>
      </div>
    </div>
  );
}
