'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Crown,
  Flame,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import {
  LevelProgressItem,
  PlacementAttempt,
  userApi,
  UserProfile,
} from '@/services/api';

interface ZoneConfig {
  id: string;
  name: string;
  jp: string;
  start: number;
  end: number;
  badgeColor: string;
  bgGradient: string;
  desc: string;
}

const ZONES: ZoneConfig[] = [
  {
    id: 'Starter',
    name: 'Starter Zone',
    jp: 'あいうえお',
    start: 1,
    end: 50,
    badgeColor: 'bg-[#E8FBF0] text-[#1A9950] border-[#A8F0C6]',
    bgGradient: 'from-[#E8FBF0]/80 to-white',
    desc: 'Bảng chữ cái Hiragana, Katakana & chào hỏi cơ bản',
  },
  {
    id: 'N5',
    name: 'JLPT N5',
    jp: '初級 N5',
    start: 51,
    end: 200,
    badgeColor: 'bg-[#E8FBF0] text-[#1A9950] border-[#2ECC71]',
    bgGradient: 'from-[#E8FBF0] to-[#EBF5FB]',
    desc: '800 từ vựng N5 & ngữ pháp sơ cấp',
  },
  {
    id: 'N4',
    name: 'JLPT N4',
    jp: '基礎 N4',
    start: 201,
    end: 400,
    badgeColor: 'bg-[#EBF5FB] text-[#1A6FA8] border-[#AED6F1]',
    bgGradient: 'from-[#EBF5FB] to-[#F8FFFE]',
    desc: '1.500 từ vựng, Kanji & ngữ pháp N4',
  },
  {
    id: 'N3',
    name: 'JLPT N3',
    jp: '中級 N3',
    start: 401,
    end: 600,
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    bgGradient: 'from-purple-50/60 to-[#EBF5FB]/50',
    desc: '3.750 từ vựng, đọc hiểu & nghe N3',
  },
  {
    id: 'N2',
    name: 'JLPT N2',
    jp: '上級 N2',
    start: 601,
    end: 800,
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    bgGradient: 'from-amber-50/50 to-[#F8FFFE]',
    desc: '6.000 từ vựng & cấu trúc nâng cao N2',
  },
  {
    id: 'N1',
    name: 'JLPT N1',
    jp: '達人 N1',
    start: 801,
    end: 1000,
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    bgGradient: 'from-rose-50/50 to-amber-50/30',
    desc: 'Đỉnh cao N1 — văn học, tin tức & kinh doanh',
  },
];

// Tạo độ lệch ngang (zigzag) giống Candy Crush
function getZigzagOffset(index: number): number {
  const pattern = [0, 52, 84, 52, 0, -52, -84, -52];
  return pattern[index % pattern.length];
}

export default function LearningTreePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [progressMap, setProgressMap] = useState<Record<number, LevelProgressItem>>({});
  const [attempts, setAttempts] = useState<PlacementAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeZoneId, setActiveZoneId] = useState<string>('Starter');
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    async function loadTree() {
      const token = localStorage.getItem('nihongo_token');
      if (!token) {
        router.replace('/auth');
        return;
      }
      try {
        const res = await userApi.getTree();
        setUser(res.user);
        setAttempts(res.placementAttempts);

        const map: Record<number, LevelProgressItem> = {};
        res.levelProgresses.forEach((p) => {
          map[p.levelNumber] = p;
        });
        setProgressMap(map);

        // Tự động mở đúng zone chứa currentLevel
        const currentZone = ZONES.find(
          (z) => res.user.currentLevel >= z.start && res.user.currentLevel <= z.end
        );
        if (currentZone) setActiveZoneId(currentZone.id);
      } catch {
        localStorage.removeItem('nihongo_token');
        router.replace('/auth');
      } finally {
        setLoading(false);
      }
    }
    loadTree();
  }, [router]);

  const activeZone = useMemo(
    () => ZONES.find((z) => z.id === activeZoneId) || ZONES[0],
    [activeZoneId]
  );

  const levelsInZone = useMemo(() => {
    const arr: number[] = [];
    for (let lv = activeZone.start; lv <= activeZone.end; lv++) {
      arr.push(lv);
    }
    return arr;
  }, [activeZone]);

  function handleLogout() {
    localStorage.removeItem('nihongo_token');
    router.replace('/auth');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FFFE]">
        <div className="text-center space-y-2">
          <div className="text-5xl animate-bounce">🐼</div>
          <p className="text-xs font-semibold text-slate-500">Đang dựng cây học 1000 level...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const activeCooldown = attempts.find(
    (a) => a.canRetryAt && new Date(a.canRetryAt) > new Date()
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E8FBF0] via-[#F8FFFE] to-[#EBF5FB] pb-24">
      {/* ================= TOP NAVBAR ================= */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#A8F0C6]/70 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🐼</span>
            <div>
              <h1 className="font-game font-black text-lg gradient-brand-text leading-none">
                NihongoStudy
              </h1>
              <span className="text-[10px] text-slate-400 font-semibold">
                Cây học 1000 Level · {user.name}
              </span>
            </div>
          </div>

          {/* Stats + Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              {user.streak}
            </div>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#E8FBF0] border border-[#A8F0C6] text-[#1A9950] text-xs font-bold">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              {user.xp} XP
            </div>

            <button
              onClick={() => router.push('/dashboard')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EBF5FB] text-[#1A6FA8] hover:bg-[#AED6F1]/50 text-xs font-bold transition"
              title="Check & Gửi Gmail API"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Gmail API</span>
            </button>

            <button
              onClick={() => router.push('/onboarding')}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
              title="Cài đặt lộ trình / Lịch học"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 transition"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Zone Quick Jump Bar */}
        <div className="max-w-5xl mx-auto px-4 pb-2.5 flex items-center gap-2 overflow-x-auto">
          {ZONES.map((z) => {
            const isUnlocked = user.unlockedZones.includes(z.id) || user.currentLevel >= z.start;
            const isActive = activeZoneId === z.id;
            return (
              <button
                key={z.id}
                onClick={() => setActiveZoneId(z.id)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                  isActive
                    ? 'gradient-brand text-white border-transparent shadow-sm'
                    : isUnlocked
                      ? 'bg-white text-slate-700 border-slate-200 hover:border-[#2ECC71]'
                      : 'bg-slate-100 text-slate-400 border-slate-200'
                }`}
              >
                {!isUnlocked && <Lock className="w-3 h-3" />}
                <span>{z.id}</span>
                <span className="opacity-75 text-[10px]">
                  ({z.start}–{z.end})
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* ================= ZONE BANNER & COOLDOWN INFO ================= */}
      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        <div
          className={`rounded-3xl p-5 border shadow-sm bg-gradient-to-r ${activeZone.bgGradient} border-[#A8F0C6] flex flex-wrap items-center justify-between gap-4`}
        >
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${activeZone.badgeColor}`}
              >
                {activeZone.jp}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Level {activeZone.start} – {activeZone.end}
              </span>
            </div>
            <h2 className="font-game text-xl font-black text-slate-800 mt-1">
              {activeZone.name}
            </h2>
            <p className="text-xs text-slate-600">{activeZone.desc}</p>
          </div>

          {activeZone.id !== 'Starter' && (
            <button
              onClick={() => router.push(`/placement-test?level=${activeZone.id}`)}
              className="px-4 py-2 rounded-xl bg-white border border-[#3498DB] text-[#1A6FA8] text-xs font-bold hover:bg-[#EBF5FB] transition shadow-sm"
            >
              🎯 Thi xếp lớp {activeZone.id}
            </button>
          )}
        </div>

        {activeCooldown && activeCooldown.canRetryAt && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-800 flex items-center justify-between gap-3">
            <span>
              ⏳ Bạn đang trong thời gian chờ thi lại <strong>{activeCooldown.jlptLevel}</strong> (đến{' '}
              {new Date(activeCooldown.canRetryAt).toLocaleDateString('vi-VN')}). Hãy ôn tập trên cây học nhé!
            </span>
          </div>
        )}

        {/* ================= ZIGZAG CANDY-STYLE TREE ================= */}
        <div className="bg-white/75 backdrop-blur-sm rounded-3xl border border-[#A8F0C6]/70 py-10 px-4 shadow-inner relative">
          <div className="flex flex-col items-center space-y-7 relative">
            {levelsInZone.map((lv, idx) => {
              const offset = getZigzagOffset(idx);
              const isBoss = lv % 20 === 0;
              const isCurrent = lv === user.currentLevel;
              const isZoneUnlocked = user.unlockedZones.includes(activeZone.id);
              const isPassedOrSkipped = lv < user.currentLevel || isZoneUnlocked;
              const isUnlocked = isCurrent || isPassedOrSkipped;
              const progress = progressMap[lv];

              return (
                <div
                  key={lv}
                  className="relative flex items-center justify-center"
                  style={{ transform: `translateX(${offset}px)` }}
                >
                  {/* Mochi companion sitting next to current level */}
                  {isCurrent && (
                    <div className="absolute -left-14 flex flex-col items-center animate-bounce pointer-events-none">
                      <span className="text-3xl">🐼</span>
                      <span className="text-[9px] font-bold bg-[#2ECC71] text-white px-1.5 py-0.5 rounded-full shadow">
                        Đang học
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedLevel(lv)}
                    className={`relative flex flex-col items-center justify-center rounded-full border-4 font-game font-black transition-all ${
                      isBoss ? 'w-20 h-20 text-base' : 'w-16 h-16 text-sm'
                    } ${
                      isCurrent
                        ? 'gradient-brand border-white text-white shadow-lg ring-4 ring-[#2ECC71]/35 scale-110'
                        : isBoss && isUnlocked
                          ? 'bg-gradient-to-br from-orange-500 to-amber-500 border-amber-200 text-white shadow-md hover:scale-105'
                          : isPassedOrSkipped
                            ? 'bg-[#E8FBF0] border-[#2ECC71] text-[#1A9950] hover:scale-105 shadow-sm'
                            : isBoss
                              ? 'bg-slate-200 border-amber-300/70 text-slate-400'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                    }`}
                  >
                    {isBoss && (
                      <Crown className="w-4 h-4 mb-0.5 text-yellow-200 fill-yellow-200" />
                    )}
                    {!isUnlocked ? (
                      <div className="flex flex-col items-center">
                        <Lock className="w-3.5 h-3.5 mb-0.5" />
                        <span className="text-[11px]">{lv}</span>
                      </div>
                    ) : (
                      <span>{lv}</span>
                    )}

                    {/* Stars for completed/skipped levels */}
                    {isPassedOrSkipped && (
                      <div className="absolute -bottom-2.5 flex gap-0.5 bg-white px-1.5 py-0.5 rounded-full border border-slate-200 shadow-sm">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-2.5 h-2.5 ${
                              (progress?.stars || (isZoneUnlocked ? 3 : 0)) >= s
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* ================= LEVEL DETAIL POPUP ================= */}
      {selectedLevel !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-[#A8F0C6] relative space-y-4">
            <button
              onClick={() => setSelectedLevel(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl gradient-brand text-white flex items-center justify-center font-game font-black text-lg">
                {selectedLevel}
              </div>
              <div>
                <div className="text-xs font-bold text-[#1A6FA8]">
                  {activeZone.name} ·{' '}
                  {selectedLevel % 20 === 0 ? '🔥 Boss Level (20 câu)' : 'Bài học tiêu chuẩn'}
                </div>
                <h3 className="font-bold text-slate-800 text-base">
                  Level {selectedLevel}
                </h3>
              </div>
            </div>

            {selectedLevel > user.currentLevel && !user.unlockedZones.includes(activeZone.id) ? (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                <p className="font-semibold">🔒 Level này chưa được mở khóa.</p>
                <p>
                  Hoàn thành Level {selectedLevel - 1} hoặc thi xếp lớp <strong>{activeZone.id}</strong> để mở khóa nhanh!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-[#E8FBF0] text-xs text-[#1A9950] font-medium">
                  {selectedLevel < user.currentLevel || user.unlockedZones.includes(activeZone.id)
                    ? '✅ Bạn đã mở khóa level này — có thể chơi lại (Replay) để luyện tập bất kỳ lúc nào!'
                    : '🔥 Đây là chặng hiện tại của bạn. Cố lên nhé!'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    alert(
                      `Level ${selectedLevel} sẵn sàng! Ở bước tiếp theo chúng ta sẽ xây dựng màn chơi Level Play & 4 Mini Games hồi sinh.`
                    );
                    setSelectedLevel(null);
                  }}
                  className="w-full gradient-brand text-white font-bold py-3 rounded-2xl shadow-md hover:opacity-95 flex items-center justify-center gap-2 text-sm"
                >
                  {selectedLevel < user.currentLevel ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      Chơi lại (Replay) Level {selectedLevel}
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Bắt đầu Level {selectedLevel}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= CHATBOT HANA-SENSEI FAB ================= */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatOpen && (
          <div className="mb-3 w-80 bg-white rounded-3xl shadow-2xl border border-[#A8F0C6] overflow-hidden">
            <div className="gradient-brand p-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">👩‍🏫</span>
                <div>
                  <div className="text-xs font-bold">Hana-sensei AI</div>
                  <div className="text-[10px] opacity-85">Trợ lý Gemini API</div>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)} className="p-1 hover:bg-white/20 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 text-xs text-slate-600 space-y-2 bg-[#F8FFFE]">
              <div className="bg-[#E8FBF0] text-[#1A9950] p-3 rounded-2xl rounded-tl-none">
                &ldquo;Xin chào! Mình là Hana-sensei. Ở bước tiếp theo khi tích hợp Gemini API, bạn có thể hỏi mình giải thích bất kỳ từ vựng hay chữ Kanji nào nhé! 🌸&rdquo;
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => setChatOpen((o) => !o)}
          className="w-14 h-14 rounded-full gradient-brand text-white shadow-xl hover:scale-105 transition flex items-center justify-center relative"
          title="Hỏi Hana-sensei"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 text-base">🐼</span>
        </button>
      </div>
    </div>
  );
}
