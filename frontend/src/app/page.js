'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  MapPin,
  MessageSquare,
  Newspaper,
  Plane,
  Search,
  Sparkles,
  User,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { authApi } from '@/services/api';
import { HanaMochiIllustration } from '@/components/HanaMochiIllustration';
import { ThemeToggle } from '@/components/ThemeToggle';
import { SiteFooter } from '@/components/SiteFooter';

const TODAY_ITEMS = [
  {
    kanji: '森',
    reading: 'もり (mori)',
    meaning: 'Rừng rậm',
    example: '竹の森がきれいです。',
    exampleVi: 'Rừng tre thật đẹp.',
  },
  {
    kanji: '頑張る',
    reading: 'がんばる (ganbaru)',
    meaning: 'Cố gắng hết mình',
    example: '日本語の勉強を頑張ります！',
    exampleVi: 'Mình sẽ cố gắng học tiếng Nhật!',
  },
];

const JLPT_CARDS = [
  { level: 'N5', title: 'Sơ cấp 1', desc: 'Hiragana, Katakana, ~800 từ vựng & 100 Kanji', levels: 'Lv 1 – 200', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { level: 'N4', title: 'Sơ cấp 2', desc: 'Ngữ pháp giao tiếp hàng ngày, ~1.500 từ vựng', levels: 'Lv 201 – 400', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  { level: 'N3', title: 'Trung cấp', desc: 'Đọc hiểu văn bản, báo chí đơn giản, ~3.750 từ', levels: 'Lv 401 – 600', badge: 'bg-teal-50 text-teal-700 border-teal-200' },
  { level: 'N2', title: 'Trung cao cấp', desc: 'Tin tức, hội thoại công sở & kinh doanh, ~6.000 từ', levels: 'Lv 601 – 800', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { level: 'N1', title: 'Cao cấp', desc: 'Văn học, chuyên ngành & tiếng Nhật bản ngữ', levels: 'Lv 801 – 1000', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
];

const LEARNER_TYPES = [
  { id: 'newbie', emoji: '🌱', title: 'Người mới', desc: 'Chưa biết hoặc mới làm quen bảng chữ cái' },
  { id: 'learned', emoji: '📚', title: 'Đã học qua', desc: 'Đã có kiến thức nền, muốn kiểm tra lại' },
  { id: 'worker', emoji: '💼', title: 'Người đi làm', desc: 'Học phục vụ công việc, giao tiếp tại Nhật' },
  { id: 'exam', emoji: '🎓', title: 'Chuẩn bị thi', desc: 'Đang ôn luyện cho kỳ thi JLPT sắp tới' },
];

export default function PublicHomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [todayIdx, setTodayIdx] = useState(0);
  const [stampedToday, setStampedToday] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  // Header dropdown menu state ('jlpt' | 'starter' | 'life' | 'resources' | null)
  const [openMenu, setOpenMenu] = useState(null);
  const navRef = useRef(null);

  // Popup "Thử sức ngay" (khoảng 1/2 màn hình)
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [challengeStep, setChallengeStep] = useState(1); // 1: chọn đối tượng (4 ô), 2: chọn N5-N1 (5 ô ngang)
  const [learnerType, setLearnerType] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('nihongo_token');
    if (!token) return;
    authApi
      .getMe()
      .then((res) => setUser(res.user))
      .catch(() => {});
  }, []);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleOutside(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function openChallengePopup() {
    setChallengeStep(1);
    setLearnerType(null);
    setShowChallengeModal(true);
  }

  function handleSelectLearnerType(typeId) {
    setLearnerType(typeId);
    setChallengeStep(2);
  }

  function handleSelectLevelToTest(lvl) {
    setShowChallengeModal(false);
    router.push(`/placement-test?level=${lvl}&count=50&profile=${learnerType || 'learned'}`);
  }

  const todayItem = TODAY_ITEMS[todayIdx % TODAY_ITEMS.length];

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-800 dark:text-slate-100">
      {/* 1. Top Announcement Bar */}
      {showBanner && (
        <div className="bg-gradient-to-r from-[#1A9950] via-[#2ECC71] to-[#3498DB] text-white text-xs py-2 px-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 mx-auto">
              <span className="bg-white/25 px-2 py-0.5 rounded-full text-[10px] font-black uppercase">
                MỚI
              </span>
              <span>
                Ra mắt <strong>Cây học Zigzag 1000 Level</strong> &amp; Trợ lý AI{' '}
                <strong>Hana-sensei (Gemini)</strong>!
              </span>
              <Link
                href={user ? '/dashboard' : '/auth'}
                className="underline font-bold hover:text-emerald-100 hidden sm:inline"
              >
                Vào học ngay →
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setShowBanner(false)}
              className="text-white/80 hover:text-white font-bold px-1"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* 2. Main Header + 4 Dropdown Menus (Ảnh 1, 3, 4, 5, 6) */}
      <header
        ref={navRef}
        className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[#A8F0C6]/70 dark:border-slate-800 shadow-sm"
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E8FBF0] to-[#EBF5FB] border border-[#A8F0C6] flex items-center justify-center text-2xl">
              🐼
            </span>
            <div>
              <span className="font-game font-black text-xl gradient-brand-text leading-none block">
                NihongoStudy
              </span>
              <span className="font-jp text-[10px] text-slate-400 font-semibold">
                にほんごスタディ · Học tiếng Nhật
              </span>
            </div>
          </Link>

          {/* Search box */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tra cứu từ vựng, ngữ pháp, lộ trình N5–N1..."
              className="w-full pl-10 pr-14 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#2ECC71]"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-semibold border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-slate-900">
              Ctrl K
            </span>
          </div>

          {/* Right actions — Nút "Vào học ngay!" */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300">
              VN
            </span>
            <button
              type="button"
              className="hidden sm:flex p-2 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#1A9950]"
              title="Âm thanh"
            >
              <Volume2 className="w-4 h-4" />
            </button>

            <ThemeToggle />

            <Link
              href={user ? '/dashboard' : '/auth'}
              className="inline-flex items-center gap-2 gradient-brand text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-md hover:opacity-95 transition"
            >
              <User className="w-4 h-4" />
              <span>Vào học ngay!</span>
            </Link>
          </div>
        </div>

        {/* Sub-nav bar với 4 Dropdown Menus giống Ảnh 3, 4, 5, 6 */}
        <div className="border-t border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 relative">
          <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-2 sm:gap-4 text-xs font-bold text-slate-600 dark:text-slate-300 overflow-x-auto">
            {/* 1. Luyện thi JLPT (Ảnh 3) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'jlpt' ? null : 'jlpt')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl transition shrink-0 ${
                  openMenu === 'jlpt'
                    ? 'bg-[#E8FBF0] text-[#1A9950] ring-1 ring-[#2ECC71]'
                    : 'hover:text-[#1A9950]'
                }`}
              >
                Luyện thi JLPT <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 2. Mới bắt đầu (Ảnh 4) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'starter' ? null : 'starter')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl transition shrink-0 ${
                  openMenu === 'starter'
                    ? 'bg-[#E8FBF0] text-[#1A9950] ring-1 ring-[#2ECC71]'
                    : 'hover:text-[#1A9950]'
                }`}
              >
                Mới bắt đầu <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3. Tiếng Nhật ở Nhật (Ảnh 5) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'life' ? null : 'life')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl transition shrink-0 ${
                  openMenu === 'life'
                    ? 'bg-[#E8FBF0] text-[#1A9950] ring-1 ring-[#2ECC71]'
                    : 'hover:text-[#1A9950]'
                }`}
              >
                Tiếng Nhật ở Nhật <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 4. Tài nguyên (Ảnh 6) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'resources' ? null : 'resources')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl transition shrink-0 ${
                  openMenu === 'resources'
                    ? 'bg-[#E8FBF0] text-[#1A9950] ring-1 ring-[#2ECC71]'
                    : 'hover:text-[#1A9950]'
                }`}
              >
                Tài nguyên <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Dropdown Panel 1: Luyện thi JLPT (Ảnh 3) */}
          {openMenu === 'jlpt' && (
            <div className="max-w-6xl mx-auto px-4 relative">
              <div className="absolute left-4 top-1 w-[92vw] max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-[#A8F0C6] dark:border-slate-700 p-3 z-40 space-y-1">
                {['N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
                  <div
                    key={lvl}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-[#E8FBF0]/60 dark:hover:bg-slate-800 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        router.push(user ? '/dashboard' : '/auth');
                      }}
                      className="inline-flex items-center gap-2 font-black text-slate-800 dark:text-slate-100"
                    >
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-[#1A9950] text-[10px] font-black">
                        {lvl}
                      </span>
                      JLPT {lvl}
                    </button>
                    <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {['Ngữ pháp', 'Từ vựng', 'Kanji', 'Đọc hiểu', 'Nghe'].map((skill) => (
                        <Link
                          key={skill}
                          href={user ? '/dashboard' : '/auth'}
                          onClick={() => setOpenMenu(null)}
                          className="hover:text-[#1A9950]"
                        >
                          {skill}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          handleSelectLevelToTest(lvl);
                        }}
                        className="text-[#1A6FA8] font-bold hover:underline"
                      >
                        Đề thi thử
                      </button>
                    </div>
                  </div>
                ))}
                <div className="mt-1 px-3 py-2 rounded-xl bg-[#E8FBF0]/70 dark:bg-slate-800 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-[#1A9950]">Theo kỹ năng:</span>
                  <span>Ngữ pháp N5–N1</span>
                  <span>Đọc hiểu</span>
                  <span>Nghe</span>
                  <span>Kanji</span>
                </div>
              </div>
            </div>
          )}

          {/* Dropdown Panel 2: Mới bắt đầu (Ảnh 4) */}
          {openMenu === 'starter' && (
            <div className="max-w-6xl mx-auto px-4 relative">
              <div className="absolute left-36 top-1 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-[#A8F0C6] dark:border-slate-700 p-2 z-40 space-y-1 text-xs font-semibold">
                <Link
                  href={user ? '/dashboard' : '/auth'}
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#E8FBF0] dark:hover:bg-slate-800"
                >
                  <span className="font-jp font-black text-[#1A9950]">あ</span>
                  Bảng chữ cái Hiragana, Katakana
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    openChallengePopup();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#E8FBF0] dark:hover:bg-slate-800 text-left"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" />
                  Kiểm tra trình độ (Thử sức ngay)
                </button>
                <Link
                  href={user ? '/dashboard' : '/auth'}
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#E8FBF0] dark:hover:bg-slate-800"
                >
                  <BookOpen className="w-4 h-4 text-[#3498DB]" />
                  Ngữ pháp Minna 50 bài
                </Link>
                <a
                  href="#jlpt-roadmap"
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#E8FBF0] dark:hover:bg-slate-800"
                >
                  <MapPin className="w-4 h-4 text-amber-500" />
                  Lộ trình học N5–N1
                </a>
              </div>
            </div>
          )}

          {/* Dropdown Panel 3: Tiếng Nhật ở Nhật (Ảnh 5) */}
          {openMenu === 'life' && (
            <div className="max-w-6xl mx-auto px-4 relative">
              <div className="absolute left-64 top-1 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-[#A8F0C6] dark:border-slate-700 p-2 z-40 space-y-1 text-xs font-semibold">
                {[
                  { icon: MessageSquare, label: 'Tiếng Nhật giao tiếp' },
                  { icon: Briefcase, label: 'Tiếng Nhật đi làm' },
                  { icon: Sparkles, label: 'Từ vựng theo tình huống' },
                  { icon: Compass, label: 'Việc làm tiếng Nhật' },
                  { icon: Plane, label: 'Du lịch Nhật Bản' },
                  { icon: Newspaper, label: 'Tiếng Nhật qua tin tức' },
                  { icon: Video, label: 'Video từ vựng' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={user ? '/dashboard' : '/auth'}
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#E8FBF0] dark:hover:bg-slate-800"
                    >
                      <Icon className="w-4 h-4 text-[#1A9950]" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dropdown Panel 4: Tài nguyên (Ảnh 6) */}
          {openMenu === 'resources' && (
            <div className="max-w-6xl mx-auto px-4 relative">
              <div className="absolute left-80 top-1 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-[#A8F0C6] dark:border-slate-700 p-2 z-40 space-y-1 text-xs font-semibold">
                {[
                  { icon: BookOpen, label: 'Tủ sách tiếng Nhật' },
                  { icon: FileText, label: 'Tài liệu tải về' },
                  { icon: Newspaper, label: 'Bài viết: JLPT, văn hóa, đời sống' },
                  { icon: GraduationCap, label: 'Cây học Zigzag 1000 Level' },
                  { icon: Sparkles, label: 'Thẻ ghi nhớ SRS & Chatbot AI' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={user ? '/dashboard' : '/auth'}
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#E8FBF0] dark:hover:bg-slate-800"
                    >
                      <Icon className="w-4 h-4 text-[#3498DB]" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-12">
        {/* 3. Hero Section (2 cột giống Ảnh 1) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] dark:border-slate-700 shadow-lg flex flex-col justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8FBF0] text-[#1A9950] text-xs font-bold border border-[#A8F0C6]">
                <Sparkles className="w-3.5 h-3.5" />
                Miễn phí 500 bài thử · N5 → N1 · AI Hana-sensei
              </div>

              <h1 className="font-game text-3xl sm:text-4xl font-black text-slate-800 dark:text-white leading-tight">
                Tự học tiếng Nhật qua{' '}
                <span className="gradient-brand-text">Cây trò chơi 1000 Level</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Lộ trình chuẩn JLPT từ bảng chữ cái Hiragana đến N1. Kết hợp thẻ ghi nhớ SRS,
                4 mini game hồi sinh vui nhộn và trợ lý Gemini AI 24/7.
              </p>

              {/* Hai nút chính: "Thử sức ngay" (mở Popup) và "Bắt đầu từ đầu" (sang /auth) */}
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={openChallengePopup}
                  className="gradient-brand text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-md hover:opacity-95 transition inline-flex items-center gap-2"
                >
                  <Compass className="w-4 h-4" />
                  Thử sức ngay
                </button>
                <Link
                  href="/auth"
                  className="bg-white dark:bg-slate-800 border-2 border-[#2ECC71] text-[#1A9950] dark:text-emerald-400 font-bold text-sm px-6 py-3 rounded-2xl hover:bg-[#E8FBF0] transition inline-flex items-center gap-2"
                >
                  Bắt đầu từ đầu
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" /> Furigana trên mọi Kanji
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" /> 4 Mini Game hồi sinh
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" /> Nhắc học qua Gmail
              </span>
            </div>
          </div>

          {/* Right Widget: 10 phút hôm nay + Hana & Mochi */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl p-6 border border-[#AED6F1] dark:border-slate-700 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#1A6FA8] dark:text-sky-400">
                  <Flame className="w-4 h-4 text-orange-500" />
                  10 phút hôm nay
                </span>
                <button
                  type="button"
                  onClick={() => setTodayIdx((i) => i + 1)}
                  className="text-xs font-bold text-[#1A9950] hover:underline"
                >
                  Đổi bài ↻
                </button>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#E8FBF0] to-[#EBF5FB] dark:from-slate-800 dark:to-slate-800 p-4 border border-[#A8F0C6] dark:border-slate-700">
                <div className="flex items-baseline justify-between">
                  <span className="font-jp text-3xl font-black text-slate-800 dark:text-white">{todayItem.kanji}</span>
                  <span className="font-jp text-xs font-bold text-[#1A6FA8] dark:text-sky-400">{todayItem.reading}</span>
                </div>
                <p className="text-sm font-bold text-[#1A9950] mt-1">{todayItem.meaning}</p>
                <div className="mt-2.5 pt-2.5 border-t border-white/70 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-jp font-semibold text-slate-700 dark:text-slate-200">{todayItem.example}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{todayItem.exampleVi}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d, idx) => (
                  <div
                    key={d}
                    className={`flex-1 py-1.5 rounded-xl text-center text-[11px] font-bold border ${
                      idx === 0 || (stampedToday && idx === 1)
                        ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {d}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStampedToday(true)}
                className="w-full py-2.5 rounded-xl bg-[#E8FBF0] dark:bg-emerald-950/60 text-[#1A9950] dark:text-emerald-300 border border-[#A8F0C6] dark:border-emerald-800 font-bold text-xs hover:bg-[#A8F0C6]/40 transition"
              >
                {stampedToday ? '✅ Đã đóng dấu học hôm nay!' : '📌 Đóng dấu mục tiêu hôm nay'}
              </button>
            </div>

            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl p-4 border border-[#A8F0C6] dark:border-slate-700 shadow-md flex items-center justify-center">
              <HanaMochiIllustration size="sm" showBubbles={false} />
            </div>
          </div>
        </section>

        {/* 4. Dải thống kê nhanh */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { num: '1.000', label: 'Chặng cây học từ Starter đến N1' },
            { num: '5 cấp', label: 'Lộ trình đầy đủ JLPT N5 → N1' },
            { num: '500+', label: 'Bài thử miễn phí (100 bài mỗi cấp)' },
            { num: '4 Game', label: 'Mini game hồi sinh vui nhộn khi thua' },
          ].map((stat) => (
            <div
              key={stat.num}
              className="bg-white/90 dark:bg-slate-900/90 backdrop-blur rounded-2xl p-4 border border-[#A8F0C6]/70 dark:border-slate-700 shadow-sm"
            >
              <div className="font-game text-2xl font-black gradient-brand-text">{stat.num}</div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">{stat.label}</div>
            </div>
          ))}
        </section>

        {/* 5. Lộ trình JLPT N5 -> N1 */}
        <section id="jlpt-roadmap" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1A6FA8]">
                Chuẩn hóa JLPT
              </span>
              <h2 className="font-game text-2xl font-black text-slate-800 dark:text-white">
                Chọn cấp độ JLPT của bạn
              </h2>
            </div>
            <Link
              href={user ? '/dashboard' : '/auth'}
              className="text-xs font-bold text-[#1A9950] hover:underline inline-flex items-center gap-1"
            >
              Vào học ngay <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {JLPT_CARDS.map((card) => (
              <div
                key={card.level}
                className="bg-white/95 dark:bg-slate-900/90 backdrop-blur rounded-3xl p-5 border border-slate-200 dark:border-slate-700 hover:border-[#2ECC71] transition shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 rounded-xl text-xs font-black border ${card.badge}`}>
                      JLPT {card.level}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">{card.levels}</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-white">{card.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{card.desc}</p>
                </div>

                <Link
                  href="/auth"
                  className="w-full py-2 rounded-xl bg-[#E8FBF0] text-[#1A9950] text-xs font-bold text-center hover:bg-[#2ECC71] hover:text-white transition"
                >
                  Vào lộ trình {card.level}
                </Link>
              </div>
            ))}
          </div>
        </section>

      </main>

      <SiteFooter isDashboard={false} />

      {/* ==================== POPUP "THỬ SỨC NGAY" (1/2 MÀN HÌNH) ==================== */}
      {showChallengeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-[92vw] md:w-[54vw] max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-[#A8F0C6] dark:border-slate-700 relative space-y-6">
            <button
              type="button"
              onClick={() => setShowChallengeModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            {challengeStep === 1 ? (
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">👩‍🏫</span>
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#1A9950]">
                      Bước 1 / 2 · Kiểm tra đầu vào
                    </span>
                    <h2 className="font-game text-xl sm:text-2xl font-black text-slate-800 dark:text-white">
                      Bạn thuộc nhóm người học nào?
                    </h2>
                  </div>
                </div>

                {/* 4 ô click */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {LEARNER_TYPES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectLearnerType(item.id)}
                      className="p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:border-[#2ECC71] hover:bg-[#E8FBF0]/60 dark:hover:bg-slate-800 text-left transition flex items-start gap-3"
                    >
                      <span className="text-3xl shrink-0">{item.emoji}</span>
                      <div>
                        <div className="font-bold text-sm text-slate-800 dark:text-white">{item.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">🐼</span>
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#1A6FA8]">
                      Bước 2 / 2 · Chọn cấp độ thử sức
                    </span>
                    <h2 className="font-game text-xl sm:text-2xl font-black text-slate-800 dark:text-white">
                      Bạn muốn thử sức với N mấy?
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Làm bài test <strong>50 câu</strong>. Nếu đạt ≥ 80% bạn có thể bỏ qua các chặng cũ trên Cây trắc nghiệm!
                    </p>
                  </div>
                </div>

                {/* 5 ô nhỏ hàng ngang N5 -> N1 */}
                <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
                  {['N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => handleSelectLevelToTest(lvl)}
                      className="py-4 rounded-2xl border-2 border-[#A8F0C6] bg-[#E8FBF0]/60 dark:bg-slate-800 hover:gradient-brand hover:text-white hover:border-transparent font-game text-lg sm:text-xl font-black text-[#1A9950] dark:text-emerald-400 transition shadow-sm"
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setChallengeStep(1)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800"
                  >
                    ← Chọn lại nhóm người học
                  </button>
                  <span className="text-[11px] text-slate-400">
                    Đề thi gồm 50 câu tổng hợp
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
