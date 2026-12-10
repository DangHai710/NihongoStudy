'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, Compass, GraduationCap, Search, Sparkles } from 'lucide-react';

export function SiteFooter({ isDashboard = false }) {
  const targetUrl = isDashboard ? '/dashboard' : '/auth';

  return (
    <footer className="mt-12 border-t border-[#A8F0C6]/70 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Cột 1: Thương hiệu & Giới thiệu */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E8FBF0] to-[#EBF5FB] border border-[#A8F0C6] text-2xl">
                🐼
              </span>
              <div>
                <div className="font-game text-lg font-black gradient-brand-text leading-tight">
                  NihongoStudy
                </div>
                <div className="font-jp text-[10px] font-semibold text-slate-400">
                  日本語学習システム
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Hệ thống học tiếng Nhật toàn diện từ N5 đến N1 kết hợp Cây học Zigzag 1.000 Level,
              Thẻ ghi nhớ SRS, 4 Mini Game hồi sinh và Trợ lý AI Hana-sensei.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8FBF0] text-[#1A9950] border border-[#A8F0C6] text-[10px] font-bold">
                🌸 N5 – N1 JLPT
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF5FB] text-[#1A6FA8] border border-[#AED6F1] text-[10px] font-bold">
                ⚡ Gemini AI &amp; Gmail API
              </span>
            </div>
          </div>

          {/* Cột 2: Tính năng nổi bật */}
          <div className="space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#2ECC71]" />
              Tính năng nổi bật
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8FBF0] text-[#1A9950] text-xs font-bold border border-[#A8F0C6]">
              <Sparkles className="w-3.5 h-3.5" />
              Học qua Cây trò chơi 1.000 Level
            </div>

            <ul className="space-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <li>
                <Link href={targetUrl} className="inline-flex items-center gap-2 hover:text-[#1A9950] transition">
                  <BookOpen className="w-3.5 h-3.5 text-[#2ECC71]" />
                  Thẻ ghi nhớ 3D (SRS)
                </Link>
              </li>
              <li>
                <Link href="/placement-test?level=N5&count=50" className="inline-flex items-center gap-2 hover:text-[#1A9950] transition">
                  <GraduationCap className="w-3.5 h-3.5 text-[#3498DB]" />
                  Phòng thi thử &amp; Xếp lớp JLPT
                </Link>
              </li>
              <li>
                <Link href={isDashboard ? '/practice/quiz' : '/auth'} className="inline-flex items-center gap-2 hover:text-[#1A9950] transition">
                  <Compass className="w-3.5 h-3.5 text-amber-500" />
                  Rèn luyện nhanh (Quiz · Nghe · Chính tả)
                </Link>
              </li>
              <li>
                <Link href={targetUrl} className="inline-flex items-center gap-2 hover:text-[#1A9950] transition">
                  <Search className="w-3.5 h-3.5 text-emerald-600" />
                  Từ điển &amp; Tra cứu N5–N1
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 3: Cộng đồng & Mạng xã hội */}
          <div className="space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <span>💚</span> Cộng đồng &amp; Hỗ trợ
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Theo dõi các kênh của NihongoStudy để nhận tài liệu, mẹo nhớ Kanji và thông báo lịch học mỗi ngày.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {/* 1. Facebook */}
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                title="Facebook"
                className="w-9 h-9 rounded-full bg-[#1877F2]/10 border border-[#1877F2]/25 hover:scale-110 transition flex items-center justify-center"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#1877F2">
                  <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
                </svg>
              </a>

              {/* 2. YouTube */}
              <a
                href="#youtube"
                onClick={(e) => e.preventDefault()}
                title="YouTube"
                className="w-9 h-9 rounded-full bg-[#FF0000]/10 border border-[#FF0000]/25 hover:scale-110 transition flex items-center justify-center"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#FF0000">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              {/* 3. Instagram */}
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                title="Instagram"
                className="w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-800 hover:scale-110 transition flex items-center justify-center"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <defs>
                    <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FD5949" />
                      <stop offset="50%" stopColor="#D6249F" />
                      <stop offset="100%" stopColor="#285AEB" />
                    </linearGradient>
                  </defs>
                  <path
                    fill="url(#igGrad)"
                    d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"
                  />
                </svg>
              </a>

              {/* 4. WhatsApp */}
              <a
                href="#whatsapp"
                onClick={(e) => e.preventDefault()}
                title="WhatsApp"
                className="w-9 h-9 rounded-full bg-[#25D366]/10 border border-[#25D366]/30 hover:scale-110 transition flex items-center justify-center"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#25D366">
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.391c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-.984-.328-1.688-.641-2.969-1.281-4.906-4.266-5.063-4.469-.141-.203-1.203-1.594-1.203-3.047 0-1.453.75-2.172 1.031-2.469.266-.297.594-.375.797-.375h.563c.188 0 .438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.094.203-.156.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.328-.141.641.188.313.813 1.344 1.75 2.172 1.203 1.078 2.219 1.406 2.531 1.563.313.156.484.125.672-.078.188-.219.781-.906.984-1.219.203-.313.422-.266.703-.156.281.094 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
                </svg>
              </a>

              {/* 5. Gmail (Logo mới nhất 4 màu của Google) */}
              <Link
                href={isDashboard ? '/gmail' : '/auth'}
                title="Gmail Hỗ trợ & Góp ý"
                className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:scale-110 transition flex items-center justify-center shadow-sm"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 5.52v12.96c0 .84-.68 1.52-1.52 1.52h-2.56V10.8L12 15.65 5.52 10.8V20H2.96c-.84 0-1.52-.68-1.52-1.52V5.52c0-1.26 1.42-1.99 2.44-1.25L5.52 5.5 12 10.35 18.48 5.5l1.64-1.23c1.02-.74 2.44-.01 2.44 1.25z" />
                  <path fill="#34A853" d="M18.48 10.8V20h2.56c.84 0 1.52-.68 1.52-1.52V5.52c0-1.26-1.42-1.99-2.44-1.25L18.48 5.5v5.3z" />
                  <path fill="#FBBC04" d="M18.48 5.5v5.3L12 15.65v-5.3L18.48 5.5z" />
                  <path fill="#EA4335" d="M5.52 5.5v5.3L12 15.65v-5.3L5.52 5.5z" />
                  <path fill="#C5221F" d="M1.44 5.52v5.28l4.08 3.05V5.5L3.88 4.27C2.86 3.53 1.44 4.26 1.44 5.52z" />
                </svg>
              </Link>

              {/* 6. TikTok */}
              <a
                href="#tiktok"
                onClick={(e) => e.preventDefault()}
                title="TikTok"
                className="w-9 h-9 rounded-full bg-slate-900 dark:bg-slate-800 border border-slate-700 hover:scale-110 transition flex items-center justify-center"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#25F4EE"
                    d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.8a4.84 4.84 0 0 1-1-.11z"
                    transform="translate(-0.7, -0.5)"
                  />
                  <path
                    fill="#FE2C55"
                    d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.8a4.84 4.84 0 0 1-1-.11z"
                    transform="translate(0.7, 0.5)"
                  />
                  <path
                    fill="#FFFFFF"
                    d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.8a4.84 4.84 0 0 1-1-.11z"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>© 2026 NihongoStudy · Học tiếng Nhật cùng Mochi &amp; Hana-sensei 🐼🌸</span>
          <span>Web Technologies &amp; e-Services · Google Auth · Gmail API · Gemini AI · Ngân Lượng</span>
        </div>
      </div>
    </footer>
  );
}
