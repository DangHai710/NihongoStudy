'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Crown,
  Flame,
  Lock,
  LogOut,
  Mail,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { HanaChatbot } from '@/components/HanaChatbot';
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
    jp: 'ã‚ã„ã†ãˆãŠ',
    start: 1,
    end: 50,
    badgeColor: 'bg-[#E8FBF0] text-[#1A9950] border-[#A8F0C6]',
    bgGradient: 'from-[#E8FBF0]/80 to-white',
    desc: 'Báº£ng chá»¯ cÃ¡i Hiragana, Katakana & chÃ o há»i cÆ¡ báº£n',
  },
  {
    id: 'N5',
    name: 'JLPT N5',
    jp: 'åˆç´š N5',
    start: 51,
    end: 200,
    badgeColor: 'bg-[#E8FBF0] text-[#1A9950] border-[#2ECC71]',
    bgGradient: 'from-[#E8FBF0] to-[#EBF5FB]',
    desc: '800 tá»« vá»±ng N5 & ngá»¯ phÃ¡p sÆ¡ cáº¥p',
  },
  {
    id: 'N4',
    name: 'JLPT N4',
    jp: 'åŸºç¤Ž N4',
    start: 201,
    end: 400,
    badgeColor: 'bg-[#EBF5FB] text-[#1A6FA8] border-[#AED6F1]',
    bgGradient: 'from-[#EBF5FB] to-[#F8FFFE]',
    desc: '1.500 tá»« vá»±ng, Kanji & ngá»¯ phÃ¡p N4',
  },
  {
    id: 'N3',
    name: 'JLPT N3',
    jp: 'ä¸­ç´š N3',
    start: 401,
    end: 600,
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    bgGradient: 'from-purple-50/60 to-[#EBF5FB]/50',
    desc: '3.750 tá»« vá»±ng, Ä‘á»c hiá»ƒu & nghe N3',
  },
  {
    id: 'N2',
    name: 'JLPT N2',
    jp: 'ä¸Šç´š N2',
    start: 601,
    end: 800,
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    bgGradient: 'from-amber-50/50 to-[#F8FFFE]',
    desc: '6.000 tá»« vá»±ng & cáº¥u trÃºc nÃ¢ng cao N2',
  },
  {
    id: 'N1',
    name: 'JLPT N1',
    jp: 'é”äºº N1',
    start: 801,
    end: 1000,
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    bgGradient: 'from-rose-50/50 to-amber-50/30',
    desc: 'Äá»‰nh cao N1 â€” vÄƒn há»c, tin tá»©c & kinh doanh',
  },
];

// Táº¡o Ä‘á»™ lá»‡ch ngang (zigzag) giá»‘ng Candy Crush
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
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeZoneId, setActiveZoneId] = useState<string>('Starter');
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);

  useEffect(() => {
    async function loadTree() {
      const token = localStorage.getItem('nihongo_token');
      if (!token) {
        router.replace('/auth');
        setLoading(false);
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

        // Tá»± Ä‘á»™ng má»Ÿ Ä‘Ãºng zone chá»©a currentLevel
        const currentZone = ZONES.find(
          (z) => res.user.currentLevel >= z.start && res.user.currentLevel <= z.end
        );
        if (currentZone) setActiveZoneId(currentZone.id);
      } catch (error) {
        if (error.status === 401) {
          localStorage.removeItem('nihongo_token');
          router.replace('/auth?error=session_expired');
          return;
        }
        setLoadError(error instanceof Error ? error.message : 'Không tải được dữ liệu cây học tập.');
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

  if (loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FFFE]">
        <div className="text-center space-y-2">
          <div className="text-5xl animate-bounce">ðŸ¼</div>
          <p className="text-xs font-semibold text-slate-500">Äang dá»±ng cÃ¢y há»c 1000 level...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-5">
        <section role="alert" className="max-w-md rounded-3xl border border-rose-200 bg-white p-7 text-center shadow-xl">
          <h1 className="text-xl font-black text-slate-800">Chưa tải được cây học tập</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{loadError || 'Đang xác minh phiên đăng nhập. Nếu trang không tự chuyển, hãy thử tải lại.'}</p>
          <button onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white">Thử lại</button>
        </section>
      </main>
    );
  }

  const activeCooldown = attempts.find(
    (a) => a.canRetryAt && new Date(a.canRetryAt) > new Date()
  );

  return (
    <div className="min-h-screen bg-transparent pb-24">
      {/* ================= TOP NAVBAR ================= */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#A8F0C6]/70 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">ðŸ¼</span>
            <div>
              <h1 className="font-game font-black text-lg gradient-brand-text leading-none">
                NihongoStudy
              </h1>
              <span className="text-[10px] text-slate-400 font-semibold">
                CÃ¢y há»c 1000 Level Â· {user.name}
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
              onClick={() => router.push('/gmail')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EBF5FB] text-[#1A6FA8] hover:bg-[#AED6F1]/50 text-xs font-bold transition"
              title="Check & Gá»­i Gmail API"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Gmail API</span>
            </button>

            <button
              onClick={() => router.push('/onboarding')}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
              title="CÃ i Ä‘áº·t lá»™ trÃ¬nh / Lá»‹ch há»c"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 transition"
              title="ÄÄƒng xuáº¥t"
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
                  ({z.start}â€“{z.end})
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
                Level {activeZone.start} â€“ {activeZone.end}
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
              ðŸŽ¯ Thi xáº¿p lá»›p {activeZone.id}
            </button>
          )}
        </div>

        {activeCooldown && activeCooldown.canRetryAt && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-800 flex items-center justify-between gap-3">
            <span>
              â³ Báº¡n Ä‘ang trong thá»i gian chá» thi láº¡i <strong>{activeCooldown.jlptLevel}</strong> (Ä‘áº¿n{' '}
              {new Date(activeCooldown.canRetryAt).toLocaleDateString('vi-VN')}). HÃ£y Ã´n táº­p trÃªn cÃ¢y há»c nhÃ©!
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
                      <span className="text-3xl">ðŸ¼</span>
                      <span className="text-[9px] font-bold bg-[#2ECC71] text-white px-1.5 py-0.5 rounded-full shadow">
                        Äang há»c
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
                  {activeZone.name} Â·{' '}
                  {selectedLevel % 20 === 0 ? 'ðŸ”¥ Boss Level (20 cÃ¢u)' : 'BÃ i há»c tiÃªu chuáº©n'}
                </div>
                <h3 className="font-bold text-slate-800 text-base">
                  Level {selectedLevel}
                </h3>
              </div>
            </div>

            {selectedLevel > user.currentLevel && !user.unlockedZones.includes(activeZone.id) ? (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                <p className="font-semibold">ðŸ”’ Level nÃ y chÆ°a Ä‘Æ°á»£c má»Ÿ khÃ³a.</p>
                <p>
                  HoÃ n thÃ nh Level {selectedLevel - 1} hoáº·c thi xáº¿p lá»›p <strong>{activeZone.id}</strong> Ä‘á»ƒ má»Ÿ khÃ³a nhanh!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-[#E8FBF0] text-xs text-[#1A9950] font-medium">
                  {selectedLevel < user.currentLevel || user.unlockedZones.includes(activeZone.id)
                    ? 'âœ… Báº¡n Ä‘Ã£ má»Ÿ khÃ³a level nÃ y â€” cÃ³ thá»ƒ chÆ¡i láº¡i (Replay) Ä‘á»ƒ luyá»‡n táº­p báº¥t ká»³ lÃºc nÃ o!'
                    : 'ðŸ”¥ ÄÃ¢y lÃ  cháº·ng hiá»‡n táº¡i cá»§a báº¡n. Cá»‘ lÃªn nhÃ©!'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    alert(
                      `Level ${selectedLevel} sáºµn sÃ ng! á»ž bÆ°á»›c tiáº¿p theo chÃºng ta sáº½ xÃ¢y dá»±ng mÃ n chÆ¡i Level Play & 4 Mini Games há»“i sinh.`
                    );
                    setSelectedLevel(null);
                  }}
                  className="w-full gradient-brand text-white font-bold py-3 rounded-2xl shadow-md hover:opacity-95 flex items-center justify-center gap-2 text-sm"
                >
                  {selectedLevel < user.currentLevel ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      ChÆ¡i láº¡i (Replay) Level {selectedLevel}
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Báº¯t Ä‘áº§u Level {selectedLevel}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= CHATBOT HANA-SENSEI (GEMINI API) ================= */}
      <HanaChatbot
        context={{
          screen: 'Learning Tree',
          currentLevel: user.currentLevel,
          isPlayingOrTesting: false,
        }}
      />
    </div>
  );
}

