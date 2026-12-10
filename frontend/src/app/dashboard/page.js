'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Crown,
  Flame,
  GraduationCap,
  Headphones,
  History as HistoryIcon,
  Home,
  Keyboard,
  LayoutGrid,
  LockKeyhole,
  LogOut,
  Mail,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { authApi, learningApi, placementApi } from '@/services/api';
import { HanaChatbot } from '@/components/HanaChatbot';
import { LevelPlayModal } from '@/components/LevelPlayModal';
import { ThemeToggle } from '@/components/ThemeToggle';
import { StudyScheduleModal } from '@/components/StudyScheduleModal';
import { SiteFooter } from '@/components/SiteFooter';
import { SrsProDeck } from '@/components/SrsProDeck';
import { FlashSaleModal } from '@/components/FlashSaleModal';
import { JlptMockTestHub } from '@/components/JlptMockTestHub';

const TABS = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutGrid },
  { id: 'srs', label: 'Thẻ ghi nhớ (SRS)', icon: BookOpen },
  { id: 'tree', label: 'Trắc nghiệm (Cây học)', icon: Swords },
  { id: 'mocktest', label: 'Thi thử JLPT', icon: GraduationCap },
  { id: 'leaderboard', label: 'Bảng xếp hạng', icon: Trophy },
  { id: 'dictionary', label: 'Từ điển', icon: Search },
  { id: 'stats', label: 'Thống kê & Lịch sử', icon: BarChart3 },
];

const JLPT_BANDS = [
  { name: 'N5', range: [1, 200], totalWords: 705, desc: 'Từ vựng nền tảng & giao tiếp cơ bản', color: 'from-emerald-400 to-green-600', soft: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: '🌱' },
  { name: 'N4', range: [201, 400], totalWords: 896, desc: 'Hội thoại hàng ngày & ngữ pháp sơ cấp', color: 'from-sky-400 to-blue-600', soft: 'bg-sky-50 text-sky-700 border-sky-200', icon: '🌿' },
  { name: 'N3', range: [401, 600], totalWords: 777, desc: 'Đọc hiểu báo chí & tình huống công việc', color: 'from-teal-400 to-emerald-600', soft: 'bg-teal-50 text-teal-700 border-teal-200', icon: '🎋' },
  { name: 'N2', range: [601, 800], totalWords: 1679, desc: 'Tin tức, văn phong trang trọng & kinh doanh', color: 'from-amber-400 to-orange-500', soft: 'bg-amber-50 text-amber-700 border-amber-200', icon: '⛩️' },
  { name: 'N1', range: [801, 1000], totalWords: 3033, desc: 'Văn học, chuyên ngành & trình độ cao cấp', color: 'from-rose-400 to-pink-600', soft: 'bg-rose-50 text-rose-700 border-rose-200', icon: '🏆' },
];

const SRS_CARDS = [
  { id: 1, jlpt: 'N5', word: '大きい', reading: 'おおきい', meaning: 'To lớn', example: 'この部屋は大きいです。', exampleVi: 'Căn phòng này rất rộng.' },
  { id: 2, jlpt: 'N5', word: '食べる', reading: 'たべる', meaning: 'Ăn', example: '朝ごはんを食べます。', exampleVi: 'Tôi ăn bữa sáng.' },
  { id: 3, jlpt: 'N4', word: '経験', reading: 'けいけん', meaning: 'Kinh nghiệm', example: 'いい経験になりました。', exampleVi: 'Đó là một trải nghiệm tốt.' },
  { id: 4, jlpt: 'N3', word: '努力', reading: 'どりょく', meaning: 'Nỗ lực', example: '毎日努力しています。', exampleVi: 'Tôi đang nỗ lực mỗi ngày.' },
  { id: 5, jlpt: 'N2', word: '把握', reading: 'はあく', meaning: 'Nắm bắt rõ', example: '状況を正確に把握する。', exampleVi: 'Nắm bắt chính xác tình hình.' },
  { id: 6, jlpt: 'N1', word: '網羅', reading: 'もうら', meaning: 'Bao quát toàn diện', example: '試験範囲を網羅する。', exampleVi: 'Bao quát toàn bộ phạm vi thi.' },
];

function ProgressBar({ value, color = 'bg-[#2ECC71]' }) {
  return (
    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${Math.min(100, value)}%` }}
      />
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [tree, setTree] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyFilter, setHistoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedBand, setSelectedBand] = useState('N5');
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [soundOn, setSoundOn] = useState(true);
  const [lang, setLang] = useState('VN');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [flashSaleOpen, setFlashSaleOpen] = useState(false);
  const [flashSalePlan, setFlashSalePlan] = useState('monthly');
  const [pageError, setPageError] = useState('');

  // SRS states
  const [srsLevelFilter, setSrsLevelFilter] = useState('ALL');
  const [srsIndex, setSrsIndex] = useState(0);
  const [srsFlipped, setSrsFlipped] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);

  // Dictionary & Leaderboard states
  const [dictItems, setDictItems] = useState([]);
  const [dictJlpt, setDictJlpt] = useState('ALL');
  const [dictSearch, setDictSearch] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);

  const loadData = useCallback(async (filter = historyFilter) => {
    const [meRes, treeRes, historyRes] = await Promise.all([
      authApi.getMe(),
      learningApi.getTree().catch(() => null),
      learningApi.getHistory(filter === 'incorrect').catch(() => ({ attempts: [] })),
    ]);

    setUser(meRes.user);
    setTree(treeRes);
    setHistory(historyRes?.attempts || []);

    // Nếu người dùng mới chưa cài đặt lịch học lần nào -> tự động bật popup nhắc nhở 1 lần
    if (meRes.user && !meRes.user.onboardingCompleted && !sessionStorage.getItem('nihongo_schedule_prompted')) {
      sessionStorage.setItem('nihongo_schedule_prompted', '1');
      setScheduleModalOpen(true);
    }

    const cur = meRes.user?.currentLevel || treeRes?.currentLevel || 1;
    const foundBand = JLPT_BANDS.find((b) => cur >= b.range[0] && cur <= b.range[1]);
    if (foundBand) setSelectedBand(foundBand.name);
  }, [historyFilter]);

  useEffect(() => {
    const token = localStorage.getItem('nihongo_token');
    if (!token) {
      router.replace('/auth');
      return;
    }

    async function initDashboard() {
      const guestPlacementRaw = localStorage.getItem('nihongo_guest_placement');
      if (guestPlacementRaw) {
        try {
          const parsed = JSON.parse(guestPlacementRaw);
          await placementApi.submit(parsed);
        } catch {}
        localStorage.removeItem('nihongo_guest_placement');
      }
      await loadData('all');
    }

    initDashboard()
      .catch(() => {
        localStorage.removeItem('nihongo_token');
        router.replace('/auth');
      })
      .finally(() => setLoading(false));
  }, [loadData, router]);

  // Tải Từ điển hoặc Bảng xếp hạng khi chuyển sang tab tương ứng
  useEffect(() => {
    if (activeTab === 'dictionary') {
      learningApi
        .getDictionary(dictJlpt, dictSearch)
        .then((res) => setDictItems(res.items || []))
        .catch(() => {});
    } else if (activeTab === 'leaderboard') {
      learningApi
        .getLeaderboard()
        .then((res) => setLeaderboard(res.users || []))
        .catch(() => {});
    }
  }, [activeTab, dictJlpt, dictSearch]);

  async function openLevel(id) {
    setPageError('');
    try {
      const data = await learningApi.getLevel(id);
      setSelectedLevel(data.level);
    } catch (err) {
      setPageError(err.message);
    }
  }

  async function changeHistoryFilter(nextFilter) {
    setHistoryFilter(nextFilter);
    const res = await learningApi.getHistory(nextFilter === 'incorrect').catch(() => ({ attempts: [] }));
    setHistory(res.attempts || []);
  }

  function logout() {
    localStorage.removeItem('nihongo_token');
    router.replace('/auth');
  }

  const band = useMemo(
    () => JLPT_BANDS.find((item) => item.name === selectedBand) || JLPT_BANDS[0],
    [selectedBand]
  );

  const visibleLevels = useMemo(
    () => (tree?.levels || []).filter((lv) => lv.id >= band.range[0] && lv.id <= band.range[1]),
    [tree, band]
  );

  const filteredSrsCards = useMemo(
    () => SRS_CARDS.filter((c) => srsLevelFilter === 'ALL' || c.jlpt === srsLevelFilter),
    [srsLevelFilter]
  );
  const currentSrsCard = filteredSrsCards[srsIndex % Math.max(1, filteredSrsCards.length)] || SRS_CARDS[0];

  const progressPercent = Math.round(((tree?.completedCount || 0) / 1000) * 100);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-transparent">
        <div className="text-center space-y-2 bg-white/85 px-8 py-6 rounded-3xl shadow-md border border-[#A8F0C6]">
          <div className="text-5xl animate-bounce">🐼</div>
          <p className="text-sm font-bold text-[#1A9950]">Đang tải lớp học NihongoStudy...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col bg-transparent text-slate-800 dark:text-slate-100">
      {/* ================= TOP HEADER (GIỐNG SAKURAKOTOBA + TÔNG XANH TRE) ================= */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-[#A8F0C6]/80 dark:border-slate-800 shadow-sm">
        <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Logo (khi đã đăng nhập, bấm vào sẽ về Tổng quan /dashboard) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveTab('overview');
                router.push('/dashboard');
              }}
              className="flex items-center gap-2.5 text-left hover:opacity-90 transition"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E8FBF0] to-[#EBF5FB] border border-[#A8F0C6] text-2xl">
                🐼
              </span>
              <span>
                <span className="block font-game text-lg font-black leading-tight gradient-brand-text">
                  NihongoStudy
                </span>
                <span className="block font-jp text-[10px] font-semibold text-slate-400">
                  日本語学習システム • Học tiếng Nhật N5–N1
                </span>
              </span>
            </button>
          </div>

          {/* Right status pills & user controls (theo thứ tự: Streak -> XP -> VN/EN -> Âm thanh -> Hộp thư -> Mặt trăng -> Icon Tài khoản) */}
          <div className="flex items-center gap-2 flex-wrap relative">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-extrabold text-amber-700">
              <Flame size={14} className="fill-amber-400 text-amber-500" />
              {user?.streak || 1} ngày
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8FBF0] border border-[#A8F0C6] px-3 py-1.5 text-xs font-extrabold text-[#1A9950]">
              <Sparkles size={14} />
              {user?.xp || 0} XP
            </div>

            {/* Bộ chuyển ngôn ngữ VN / EN */}
            <div className="hidden sm:inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setLang('VN')}
                className={`px-2 py-1 rounded-full transition ${
                  lang === 'VN' ? 'bg-[#2ECC71] text-white' : 'text-slate-500'
                }`}
              >
                VN
              </button>
              <button
                type="button"
                onClick={() => setLang('EN')}
                className={`px-2 py-1 rounded-full transition ${
                  lang === 'EN' ? 'bg-[#2ECC71] text-white' : 'text-slate-500'
                }`}
              >
                EN
              </button>
            </div>

            {/* Âm thanh */}
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="p-2 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#1A9950]"
              title={soundOn ? 'Đang bật âm thanh' : 'Đang tắt âm thanh'}
            >
              {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            {/* Nút Mặt trăng đổi theme Trắng / Đen */}
            <ThemeToggle />

            {/* Icon hình người Tài khoản */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-2xl gradient-brand px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition"
                title="Tài khoản của bạn"
              >
                <User size={15} />
                <span className="hidden sm:inline">
                  {user?.username ? `@${user.username}` : user?.name || 'Tài khoản'}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-[#A8F0C6] dark:border-slate-700 p-2 z-50 space-y-1 text-xs">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-800 dark:text-white truncate">{user?.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setActiveTab('overview');
                      router.push('/dashboard');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#E8FBF0] dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 text-left"
                  >
                    <Home size={14} className="text-[#1A9950]" /> Trang chủ lớp học
                  </button>
                  <Link
                    href="/gmail"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#EBF5FB] dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200"
                  >
                    <Mail size={14} className="text-[#1A6FA8]" /> Hộp thư &amp; Góp ý Gmail
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setScheduleModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#E8FBF0] dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 text-left"
                  >
                    <SlidersHorizontal size={14} className="text-[#1A9950]" /> Cài lịch học &amp; Nhắc nhở
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/50 font-semibold text-rose-600 text-left"
                  >
                    <LogOut size={14} /> Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= 7 TAB NAVIGATION BAR (GIỐNG ẢNH MẪU) ================= */}
        <div className="border-t border-slate-100 bg-white/80">
          <div className="mx-auto max-w-6xl px-4 flex items-center gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold border-b-2 transition ${
                    isActive
                      ? 'border-[#2ECC71] text-[#1A9950] bg-[#E8FBF0]/60'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="flex-1 w-full mx-auto max-w-6xl px-4 pt-6 pb-8 space-y-6">
        {pageError && (
          <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-bold text-rose-700">
            <span>{pageError}</span>
            <button onClick={() => setPageError('')}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* ==================== TAB 1: TỔNG QUAN ==================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Hero Welcome Banner */}
            <section className="relative overflow-hidden rounded-3xl gradient-brand p-6 sm:p-8 text-white shadow-xl">
              <div className="grid items-center gap-6 md:grid-cols-[1fr_220px]">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider">
                    ✨ Chào mừng trở lại
                  </span>
                  <h1 className="font-game text-2xl sm:text-3xl font-black">
                    こんにちは, {user?.name?.split(' ')[0] || 'bạn'}! 👋
                  </h1>
                  <p className="text-xs sm:text-sm text-white/90 max-w-xl leading-relaxed">
                    Tiếp tục hành trình chinh phục 1.000 chặng trên Cây học Zigzag hoặc ôn nhanh bằng Thẻ ghi nhớ SRS!
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('tree')}
                      className="bg-white text-[#1A9950] font-black text-xs px-5 py-2.5 rounded-xl shadow hover:scale-[1.02] transition inline-flex items-center gap-1.5"
                    >
                      🌳 Vào Cây học (Level {user?.currentLevel || 1})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('srs')}
                      className="bg-white/20 border border-white/40 text-white font-bold text-xs px-5 py-2.5 rounded-xl hover:bg-white/30 transition"
                    >
                      📖 Học Thẻ SRS
                    </button>
                  </div>
                </div>

                <div className="hidden md:flex flex-col items-center justify-center rounded-2xl bg-white/15 border border-white/25 p-4 backdrop-blur-sm">
                  <div className="text-6xl">🐼</div>
                  <p className="font-bold text-xs mt-2">Hoàn thành {tree?.completedCount || 0}/1000</p>
                </div>
              </div>
            </section>

            {/* 5 Thẻ cấp độ JLPT N5 -> N1 */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-game text-lg font-black text-slate-800">
                  Trình độ JLPT (N5 đến N1)
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('dictionary')}
                  className="text-xs font-bold text-[#1A6FA8] hover:underline"
                >
                  Tất cả từ vựng →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {JLPT_BANDS.map((item) => {
                  const done = (tree?.levels || []).filter(
                    (l) => l.jlpt === item.name && l.status === 'completed'
                  ).length;
                  const pct = Math.round((done / 200) * 100);
                  return (
                    <div
                      key={item.name}
                      className="bg-white/95 rounded-3xl p-5 border border-[#A8F0C6]/70 shadow-sm flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`px-2.5 py-1 rounded-xl text-xs font-black border ${item.soft}`}>
                            {item.icon} {item.name}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400">
                            {item.totalWords} từ
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                        <div>
                          <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                            <span>Tiến độ</span>
                            <span>{pct}% ({done}/200)</span>
                          </div>
                          <ProgressBar value={pct} color={`bg-gradient-to-r ${item.color}`} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSrsLevelFilter(item.name);
                            setSrsIndex(0);
                            setActiveTab('srs');
                          }}
                          className="py-2 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-bold hover:bg-slate-200"
                        >
                          Học thẻ
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBand(item.name);
                            setActiveTab('tree');
                          }}
                          className="py-2 rounded-xl bg-[#E8FBF0] text-[#1A9950] text-[11px] font-bold hover:bg-[#2ECC71] hover:text-white transition"
                        >
                          Cây học
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Banner Phòng Thi Thử JLPT */}
            <section className="rounded-3xl bg-slate-900 text-white p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 shadow-lg">
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  Chuẩn Format JLPT
                </span>
                <h3 className="font-game text-xl font-black">
                  Phòng Thi Thử &amp; Xếp Lớp (N5 – N1)
                </h3>
                <p className="text-xs text-slate-300 max-w-xl">
                  100 câu tổng hợp kèm đồng hồ đếm ngược. Xem lại bài làm: câu đúng màu xanh, câu sai màu đỏ (ẩn đáp án để hỏi Hana-sensei).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('mocktest')}
                className="gradient-brand text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-md hover:opacity-95"
              >
                🎓 Vào Phòng Thi JLPT
              </button>
            </section>

            {/* Các Chế Độ Rèn Luyện Nhanh (4 button chuyển sang trang riêng giống ảnh) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-game text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
                  <span>⚡</span> Các Chế Độ Rèn Luyện Nhanh
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    href: '/practice/quiz',
                    icon: Play,
                    iconBg: 'bg-sky-50 text-sky-600 border-sky-200',
                    title: 'Trắc nghiệm 4 đáp án',
                    desc: 'Kiểm tra phản xạ Kanji ➔ Nghĩa, Nghĩa ➔ Kanji.',
                  },
                  {
                    href: '/practice/spelling',
                    icon: Keyboard,
                    iconBg: 'bg-rose-50 text-rose-600 border-rose-200',
                    title: 'Gõ Chữ & Chính Tả',
                    desc: 'Luyện gõ Romaji và thuộc làu từng âm Hiragana/Katakana chuẩn xác.',
                  },
                  {
                    href: '/practice/matching',
                    icon: Trophy,
                    iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
                    title: 'Nối Từ Kanji – Nghĩa',
                    desc: 'Rèn phản xạ ghép nối cặp từ Kanji với ý nghĩa tương ứng theo thời gian.',
                  },
                  {
                    href: '/practice/listening',
                    icon: Headphones,
                    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
                    title: 'Luyện Nghe Nhận Diện Âm',
                    desc: 'Nghe giọng đọc tiếng Nhật chuẩn và chọn đúng từ vựng tương ứng.',
                  },
                ].map((modeItem) => {
                  const ModeIcon = modeItem.icon;
                  return (
                    <Link
                      key={modeItem.href}
                      href={modeItem.href}
                      className="group bg-white/95 dark:bg-slate-900/90 rounded-3xl p-5 border border-slate-200 dark:border-slate-700 hover:border-[#2ECC71] hover:-translate-y-0.5 transition shadow-sm flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-3">
                        <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center ${modeItem.iconBg}`}>
                          <ModeIcon className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-sm text-slate-800 dark:text-white group-hover:text-[#1A9950] transition">
                          {modeItem.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {modeItem.desc}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold text-[#1A9950] inline-flex items-center gap-1 pt-1">
                        Luyện tập ngay <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ==================== TAB 2: THẺ GHI NHỚ (SRS) + FLASH SALE + PRO ==================== */}
        {activeTab === 'srs' && (
          <SrsProDeck
            user={user}
            onOpenFlashSale={(planId) => {
              setFlashSalePlan(planId || 'monthly');
              setFlashSaleOpen(true);
            }}
          />
        )}

        {/* ==================== TAB 3: TRẮC NGHIỆM (TRÒ CHƠI CÂY HỌC 1000 LEVEL) ==================== */}
        {activeTab === 'tree' && (
          <section className="rounded-3xl border border-[#A8F0C6] bg-white/95 p-5 sm:p-7 shadow-sm space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#1A9950]">
                  Trò chơi Cây học Zigzag (5–10 câu / Level)
                </p>
                <h2 className="font-game text-2xl font-black text-slate-800">
                  Chọn chặng để thử sức!
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Boss Level mỗi 20 màn (10 câu). Nếu thua sẽ mở khóa 4 Mini Game hồi sinh vui nhộn!
                </p>
              </div>
              <div className="w-44">
                <div className="mb-1 flex justify-between text-[11px] font-bold text-slate-500">
                  <span>Tiến độ 1000 lv</span>
                  <span>{progressPercent}%</span>
                </div>
                <ProgressBar value={progressPercent} />
              </div>
            </div>

            {/* Chọn Zone N5 -> N1 */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {JLPT_BANDS.map((item) => {
                const done = (tree?.levels || []).filter(
                  (l) => l.jlpt === item.name && l.status === 'completed'
                ).length;
                return (
                  <button
                    key={item.name}
                    onClick={() => setSelectedBand(item.name)}
                    className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition ${
                      selectedBand === item.name
                        ? 'border-[#2ECC71] bg-[#E8FBF0] shadow-sm'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <span className="mr-1.5">{item.icon}</span>
                    <span className={`text-sm font-black ${selectedBand === item.name ? 'text-[#1A9950]' : 'text-slate-600'}`}>
                      {item.name}
                    </span>
                    <span className="ml-2 text-[10px] font-bold text-slate-400">{done}/200</span>
                  </button>
                );
              })}
            </div>

            {/* Cây Zigzag */}
            <div className="rounded-3xl bg-gradient-to-b from-[#E8FBF0]/60 to-[#EBF5FB]/60 border border-[#A8F0C6]/70 p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase border ${band.soft}`}>
                    {band.icon} JLPT {band.name} · Level {band.range[0]} – {band.range[1]}
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-500">
                  {band.name === 'N5' ? '5 câu/lv' : band.name === 'N4' ? '6 câu/lv' : band.name === 'N3' ? '8 câu/lv' : band.name === 'N2' ? '9 câu/lv' : '10 câu/lv'}
                </span>
              </div>

              <div className="max-h-[540px] overflow-y-auto px-2 py-4">
                <div className="mx-auto grid max-w-[520px] grid-cols-5 gap-x-2 gap-y-5 sm:gap-x-5">
                  {visibleLevels.map((level, index) => {
                    const status = level.status;
                    const locked = status === 'locked';
                    const complete = status === 'completed';
                    const current = status === 'current';
                    const isBoss = level.id % 20 === 0;
                    const offset = Math.sin((index * Math.PI) / 2) * 24;

                    return (
                      <button
                        key={level.id}
                        disabled={locked}
                        onClick={() => openLevel(level.id)}
                        style={{ transform: `translateX(${offset}px)` }}
                        title={`${locked ? 'Chưa mở' : `Level ${level.id}`}`}
                        className={`relative mx-auto flex h-[58px] w-[58px] sm:h-[66px] sm:w-[66px] flex-col items-center justify-center rounded-full border-4 font-game font-black transition hover:-translate-y-1 ${
                          locked
                            ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300'
                            : isBoss
                              ? 'border-amber-300 bg-gradient-to-b from-orange-400 to-rose-500 text-white shadow-lg'
                              : complete
                                ? 'border-[#1A9950] bg-gradient-to-b from-[#2ECC71] to-[#1ABC9C] text-white shadow-md'
                                : current
                                  ? 'border-white gradient-brand text-white shadow-lg ring-4 ring-[#2ECC71]/35'
                                  : 'border-[#3498DB] bg-gradient-to-b from-sky-400 to-blue-500 text-white shadow-md'
                        }`}
                      >
                        {isBoss && <Crown size={14} className="text-yellow-200 fill-yellow-200 mb-0.5" />}
                        <span className="text-sm">
                          {complete ? <Check size={18} strokeWidth={3} /> : locked ? <LockKeyhole size={15} /> : level.id}
                        </span>
                        {current && (
                          <span className="absolute -top-3 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black text-slate-900 shadow">
                            🐼 Học
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==================== TAB 4: THI THỬ JLPT (CHUẨN FORMAT + THI NGHE + MỞ KHÓA PRO) ==================== */}
        {activeTab === 'mocktest' && (
          <JlptMockTestHub
            user={user}
            onOpenFlashSale={(planId) => {
              setFlashSalePlan(planId || 'monthly');
              setFlashSaleOpen(true);
            }}
          />
        )}

        {/* ==================== TAB 5: BẢNG XẾP HẠNG ==================== */}
        {activeTab === 'leaderboard' && (
          <div className="bg-white/95 rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] shadow-sm space-y-5">
            <div>
              <h2 className="font-game text-2xl font-black text-slate-800">🏆 Bảng Xếp Hạng Học Viên</h2>
              <p className="text-xs text-slate-500">Xếp hạng theo tổng điểm XP và chặng level đã chinh phục</p>
            </div>

            <div className="space-y-2.5">
              {leaderboard.map((u, idx) => (
                <div
                  key={u.id}
                  className={`flex items-center justify-between p-4 rounded-2xl border ${
                    u.id === user?.id
                      ? 'border-[#2ECC71] bg-[#E8FBF0]'
                      : 'border-slate-100 bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center font-game font-black text-xs">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-800">
                        {u.name} {u.username && <span className="text-xs text-slate-400">(@{u.username})</span>}
                      </div>
                      <div className="text-[11px] text-slate-500">Level {u.currentLevel} · 🔥 {u.streak} ngày</div>
                    </div>
                  </div>
                  <div className="font-game font-black text-sm text-[#1A9950]">{u.xp} XP</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 6: TỪ ĐIỂN ==================== */}
        {activeTab === 'dictionary' && (
          <div className="bg-white/95 rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-game text-2xl font-black text-slate-800">🔍 Từ điển JLPT</h2>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={dictSearch}
                  onChange={(e) => setDictSearch(e.target.value)}
                  placeholder="Tìm Kanji, Hiragana, nghĩa Việt..."
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2ECC71]"
                />
                {['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDictJlpt(lvl)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      dictJlpt === lvl ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {dictItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-[#F8FFFE] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-jp text-xl font-black text-slate-800">{item.word}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E8FBF0] text-[#1A9950] text-[10px] font-bold">
                      {item.jlpt}
                    </span>
                  </div>
                  <div className="font-jp text-xs text-[#1A6FA8] font-semibold">{item.reading}</div>
                  <div className="text-xs font-bold text-slate-700 pt-1">{item.meaning}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 7: THỐNG KÊ & LỊCH SỬ ==================== */}
        {activeTab === 'stats' && (
          <section className="rounded-3xl border border-[#A8F0C6] bg-white/95 p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EBF5FB] text-[#1A6FA8]">
                  <HistoryIcon size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black">Thống kê &amp; Lịch sử luyện tập</h2>
                  <p className="text-xs font-semibold text-slate-400">
                    Theo dõi tiến độ N5–N1 và xem lại các câu đã trả lời
                  </p>
                </div>
              </div>

              <div className="flex rounded-xl bg-slate-100 p-1">
                <button
                  onClick={() => changeHistoryFilter('all')}
                  className={`rounded-lg px-3 py-2 text-xs font-extrabold ${
                    historyFilter === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Tất cả
                </button>
                <button
                  onClick={() => changeHistoryFilter('incorrect')}
                  className={`rounded-lg px-3 py-2 text-xs font-extrabold ${
                    historyFilter === 'incorrect' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Trả lời sai
                </button>
              </div>
            </div>

            <div className="max-h-[420px] space-y-2 overflow-y-auto">
              {history.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm font-semibold text-slate-400">
                  {historyFilter === 'incorrect'
                    ? 'Chưa có câu trả lời sai. Cứ tiếp tục luyện tập nhé!'
                    : 'Lịch sử sẽ xuất hiện sau lần trả lời đầu tiên trên Cây học.'}
                </div>
              ) : (
                history.map((attempt) => (
                  <div
                    key={attempt.id}
                    className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      attempt.correct ? 'border-emerald-100 bg-emerald-50/40' : 'border-rose-100 bg-rose-50/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                            attempt.correct ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {attempt.correct ? 'ĐÚNG' : 'SAI'}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          {attempt.level?.jlpt} · Level {attempt.levelId}
                        </span>
                      </div>
                      <p className="mt-2 truncate text-sm font-extrabold text-slate-700">{attempt.prompt}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Bạn chọn:{' '}
                        <strong className={attempt.correct ? 'text-emerald-700' : 'text-rose-600'}>
                          {attempt.selectedText}
                        </strong>
                      </p>
                    </div>
                    <button
                      onClick={() => openLevel(attempt.levelId)}
                      className="shrink-0 self-start rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-[#1A6FA8] shadow-sm hover:bg-sky-50 sm:self-center"
                    >
                      Chơi lại level
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </div>

      {/* Modal chơi 5–10 câu + 4 Mini Game hồi sinh khi thua */}
      {selectedLevel && (
        <LevelPlayModal
          level={selectedLevel}
          onClose={() => setSelectedLevel(null)}
          onCompleted={() => loadData(historyFilter)}
        />
      )}

      {/* Modal cài đặt lịch học & thông báo nhắc nhở */}
      {scheduleModalOpen && (
        <StudyScheduleModal
          user={user}
          onClose={() => setScheduleModalOpen(false)}
          onSaved={(updatedUser) => setUser(updatedUser)}
        />
      )}

      {/* Modal Flash Sale & Thanh toán Ngân Lượng Sandbox */}
      {flashSaleOpen && (
        <FlashSaleModal
          initialPlan={flashSalePlan}
          onClose={() => setFlashSaleOpen(false)}
          onUpgraded={(updatedUser) => setUser(updatedUser)}
        />
      )}

      {/* Chatbot Gemini Hana-sensei (góc dưới phải) */}
      <HanaChatbot
        user={user}
        onOpenUpgrade={(planId) => {
          setFlashSalePlan(planId || 'monthly');
          setFlashSaleOpen(true);
        }}
        context={{
          screen: `Dashboard (${activeTab})`,
          currentLevel: user?.currentLevel || 1,
          isPlayingOrTesting: Boolean(selectedLevel),
        }}
      />

      <SiteFooter isDashboard={true} />
    </main>
  );
}
