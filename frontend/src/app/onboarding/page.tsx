'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  Clock,
  Mail,
  Rocket,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { authApi, userApi } from '@/services/api';

type Step = 'landing1' | 'landing2' | 'self_assess' | 'placement_offer' | 'landing3';

const GOALS = [
  {
    id: 'beginner',
    emoji: '🌱',
    title: 'Bắt đầu từ đầu',
    desc: 'Học bảng chữ cái Hiragana, Katakana và giao tiếp cơ bản từ Lv 1.',
  },
  {
    id: 'improve',
    emoji: '📈',
    title: 'Nâng cao kỹ năng',
    desc: 'Mở rộng vốn từ vựng, phản xạ nghe nói và đọc hiểu.',
  },
  {
    id: 'jlpt',
    emoji: '🎓',
    title: 'Luyện thi JLPT',
    desc: 'Ôn tập chuyên sâu theo cấu trúc đề thi N5 đến N1.',
  },
  {
    id: 'travel',
    emoji: '✈️',
    title: 'Du lịch / Công tác',
    desc: 'Tình huống thực tế khi đi Nhật làm việc hoặc du lịch.',
  },
];

const JLPT_LEVELS = [
  { id: 'N5', title: 'N5', label: 'Cơ bản', desc: 'Biết Hiragana, Katakana, ~800 từ cơ bản' },
  { id: 'N4', title: 'N4', label: 'Sơ cấp', desc: 'Dùng được câu đơn giản, ~1.500 từ' },
  { id: 'N3', title: 'N3', label: 'Trung cấp', desc: 'Đọc được báo đơn giản, ~3.750 từ' },
  { id: 'N2', title: 'N2', label: 'Cao cấp', desc: 'Hiểu phim/manga không phụ đề, ~6.000 từ' },
  { id: 'N1', title: 'N1', label: 'Tinh nhuệ', desc: 'Thành thạo gần như người bản ngữ' },
];

const LOWER_SUGGESTIONS: Record<string, string[]> = {
  N1: ['N2', 'N3', 'N4', 'N5'],
  N2: ['N3', 'N4', 'N5'],
  N3: ['N4', 'N5'],
  N4: ['N5'],
  N5: [],
};

const TIME_SLOTS = [
  { id: '06:00-08:00', label: 'Sáng (6:00 – 8:00)', emoji: '🌅' },
  { id: '12:00-14:00', label: 'Trưa (12:00 – 14:00)', emoji: '☀️' },
  { id: '19:00-21:00', label: 'Tối (19:00 – 21:00)', emoji: '🌙' },
  { id: 'custom', label: 'Tự chọn giờ', emoji: '⏰' },
];

const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('landing1');
  const [saving, setSaving] = useState(false);

  // User selections
  const [goal, setGoal] = useState<string>('beginner');
  const [selfLevel, setSelfLevel] = useState<string | null>(null);
  const [timeSlot, setTimeSlot] = useState<string>('19:00-21:00');
  const [customTime, setCustomTime] = useState<string>('20:00');
  const [studyDays, setStudyDays] = useState<string[]>(['T2', 'T4', 'T6']);
  const [notifyPush, setNotifyPush] = useState<boolean>(true);
  const [notifyEmail, setNotifyEmail] = useState<boolean>(true);

  useEffect(() => {
    const token = localStorage.getItem('nihongo_token');
    if (!token) {
      router.replace('/auth');
      return;
    }
    authApi.getMe().catch(() => {
      localStorage.removeItem('nihongo_token');
      router.replace('/auth');
    });
  }, [router]);

  function toggleDay(day: string) {
    setStudyDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  async function finishOnboarding(overrideDestination?: string) {
    setSaving(true);
    try {
      const finalSlot = timeSlot === 'custom' ? customTime : timeSlot;
      await userApi.saveOnboarding({
        goal,
        selfAssessedLevel: selfLevel,
        studyTimeSlot: finalSlot,
        studyDays,
        notifyEmail,
        notifyPush,
      });
      router.push(overrideDestination || '/tree');
    } catch (err) {
      console.error(err);
      router.push(overrideDestination || '/tree');
    } finally {
      setSaving(false);
    }
  }

  const dotIndex =
    step === 'landing1'
      ? 0
      : step === 'landing2'
        ? 1
        : step === 'self_assess' || step === 'placement_offer'
          ? 2
          : 3;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8FBF0] via-[#F8FFFE] to-[#EBF5FB] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative soft blobs */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#2ECC71]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#3498DB]/15 blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl bg-white/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#A8F0C6]/70 p-6 sm:p-10 relative min-h-[540px] flex flex-col justify-between z-10">
        {/* Top bar: Logo + Step dots */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {step !== 'landing1' && (
              <button
                type="button"
                onClick={() => {
                  if (step === 'landing2') setStep('landing1');
                  else if (step === 'self_assess') setStep('landing2');
                  else if (step === 'placement_offer') setStep('self_assess');
                  else if (step === 'landing3')
                    setStep(goal === 'beginner' ? 'landing2' : 'placement_offer');
                }}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition mr-1"
                title="Quay lại"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <span className="text-2xl">🐼</span>
            <div>
              <span className="font-game font-black text-base gradient-brand-text">
                NihongoStudy
              </span>
              <span className="block font-jp text-[10px] text-slate-400 leading-none">
                にほんごスタディ
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  dotIndex === idx
                    ? 'w-7 gradient-brand'
                    : 'w-2 bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* ================= 04. LANDING 1: INTRO ================= */}
        {step === 'landing1' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center my-6">
            <div className="md:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8FBF0] text-[#1A9950] text-xs font-bold border border-[#A8F0C6]">
                <Sparkles className="w-3.5 h-3.5" />
                Học tiếng Nhật chuẩn Gamification
              </div>

              <div>
                <h1 className="font-game text-3xl sm:text-4xl font-black gradient-brand-text leading-tight">
                  NIHONGOSTUDY
                </h1>
                <p className="text-slate-600 text-base sm:text-lg mt-2 leading-relaxed">
                  Hành trình chinh phục tiếng Nhật từ <strong>N5 đến N1</strong> bắt đầu từ đây! 🎌
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#E8FBF0]/70 border border-[#A8F0C6]/60">
                  <span className="text-xl">🌳</span>
                  <span className="text-sm font-semibold text-slate-700">
                    1000+ chặng học dạng cây zigzag thú vị như game
                  </span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#EBF5FB]/70 border border-[#AED6F1]/60">
                  <span className="text-xl">🤖</span>
                  <span className="text-sm font-semibold text-slate-700">
                    AI Hana-sensei giải thích từ vựng &amp; Kanji 24/7
                  </span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <span className="text-xl">🎮</span>
                  <span className="text-sm font-semibold text-slate-700">
                    4 Mini Game hồi sinh &amp; 500 bài luyện tập JLPT miễn phí
                  </span>
                </div>
              </div>
            </div>

            {/* Hana + Mochi sitting on head */}
            <div className="md:col-span-5 flex flex-col items-center justify-center relative py-6">
              <div className="relative bg-gradient-to-b from-[#E8FBF0] to-[#EBF5FB] rounded-3xl p-8 border border-[#A8F0C6] w-full text-center shadow-inner">
                {/* Mochi speech bubble */}
                <div className="inline-block bg-white text-[#1A6FA8] border border-[#AED6F1] text-xs font-bold px-3 py-1 rounded-full shadow-sm mb-2">
                  よろしく！ 🐼
                </div>

                {/* Mochi sitting on Hana's head */}
                <div className="relative mx-auto w-fit mt-2">
                  <div className="text-5xl animate-bounce relative z-20 -mb-4">🐼</div>
                  <div className="text-8xl relative z-10 select-none">👩‍🏫</div>
                </div>

                {/* Hana speech bubble */}
                <div className="mt-4 gradient-brand text-white text-xs font-semibold px-4 py-2 rounded-2xl shadow-md inline-block">
                  &ldquo;Chào mừng bạn đến với NihongoStudy! 🌸&rdquo;
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  Hana-sensei (Áo dài xanh) &amp; Mochi (Chibi Panda)
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= 05. LANDING 2: GOAL ================= */}
        {step === 'landing2' && (
          <div className="my-6 space-y-6">
            <div className="flex items-center gap-3 bg-[#E8FBF0] border border-[#A8F0C6] rounded-2xl p-4">
              <span className="text-3xl">👩‍🏫</span>
              <div>
                <p className="text-sm font-bold text-[#1A9950]">
                  Hana-sensei: &ldquo;Bạn muốn học tiếng Nhật để làm gì?&rdquo;
                </p>
                <p className="text-xs text-slate-600">
                  Lựa chọn của bạn giúp chúng mình sắp xếp lộ trình và bài test đầu vào phù hợp.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {GOALS.map((g) => {
                const selected = goal === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.id)}
                    className={`text-left p-5 rounded-2xl border-2 transition-all flex items-start gap-4 ${
                      selected
                        ? 'border-[#2ECC71] bg-[#E8FBF0]/70 shadow-md ring-2 ring-[#2ECC71]/20'
                        : 'border-slate-200 bg-white hover:border-[#AED6F1]'
                    }`}
                  >
                    <span className="text-3xl shrink-0">{g.emoji}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-800 text-base">{g.title}</h3>
                        {selected && (
                          <span className="w-5 h-5 rounded-full bg-[#2ECC71] text-white flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{g.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= 05b-1. SELF ASSESSMENT ================= */}
        {step === 'self_assess' && (
          <div className="my-6 space-y-6">
            <div className="flex items-center gap-3 bg-[#EBF5FB] border border-[#AED6F1] rounded-2xl p-4">
              <span className="text-3xl">👩‍🏫</span>
              <div>
                <p className="text-sm font-bold text-[#1A6FA8]">
                  Hana-sensei: &ldquo;Bạn cảm thấy mình đang ở trình độ N mấy rồi? 🤔&rdquo;
                </p>
                <p className="text-xs text-slate-600">
                  Nếu đã có nền tảng, bạn có thể thi thử sức để bỏ qua các level đầu và tiết kiệm thời gian!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {JLPT_LEVELS.map((lvl) => {
                const selected = selfLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setSelfLevel(lvl.id)}
                    className={`p-4 rounded-2xl border-2 text-center transition-all ${
                      selected
                        ? 'border-[#2ECC71] bg-[#E8FBF0] shadow-md scale-[1.02]'
                        : 'border-slate-200 bg-white hover:border-[#3498DB]'
                    }`}
                  >
                    <div className="font-game text-2xl font-black text-[#1A6FA8]">{lvl.title}</div>
                    <div className="text-xs font-bold text-slate-700 mt-0.5">{lvl.label}</div>
                  </button>
                );
              })}
            </div>

            {selfLevel && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
                <span>🐼</span>
                <span>
                  <strong>{selfLevel}:</strong>{' '}
                  {JLPT_LEVELS.find((l) => l.id === selfLevel)?.desc}
                </span>
              </div>
            )}

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelfLevel(null);
                  setStep('landing3');
                }}
                className="text-xs font-semibold text-slate-500 hover:text-[#1A9950] underline"
              >
                Tôi chưa biết gì — Bỏ qua thi đầu vào &amp; học từ N5 (Lv 1)
              </button>
            </div>
          </div>
        )}

        {/* ================= 05b-2. PLACEMENT CHALLENGE OFFER ================= */}
        {step === 'placement_offer' && selfLevel && (
          <div className="my-5 space-y-5">
            <div className="flex items-center gap-3 bg-[#E8FBF0] border border-[#A8F0C6] rounded-2xl p-4">
              <span className="text-3xl">🐼</span>
              <div>
                <p className="text-sm font-bold text-[#1A9950]">
                  Bạn chọn trình độ {selfLevel}! Muốn thi thử sức {selfLevel} để mở khóa nhanh không?
                </p>
                <p className="text-xs text-slate-600">
                  Vượt qua ≥ 80% bài thi 100 câu sẽ mở khóa toàn bộ các cấp bên dưới (bạn vẫn có thể chơi lại các màn dưới giống Candy Crush).
                </p>
              </div>
            </div>

            <div className="rounded-3xl gradient-brand p-6 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-1 rounded-full">
                  <Trophy className="w-3.5 h-3.5" />
                  ĐỀ XUẤT THI THỬ SỨC {selfLevel}
                </div>
                <h3 className="text-xl font-black">Bài thi xếp lớp {selfLevel} (100 câu · 60 phút)</h3>
                <ul className="text-xs text-white/90 space-y-1">
                  <li>✅ Đạt ≥ 80%: Mở khóa các chặng trước và vào thẳng cấp cao hơn</li>
                  <li>⏳ Không đạt: Chờ 3 ngày (60–79%), 5 ngày (40–59%), hoặc 7 ngày (1–39%) để thi lại {selfLevel}</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => finishOnboarding(`/placement-test?level=${selfLevel}`)}
                disabled={saving}
                className="shrink-0 bg-white text-[#1A9950] font-black text-sm px-6 py-3.5 rounded-2xl shadow-md hover:scale-105 transition"
              >
                🚀 Thi thử sức {selfLevel}!
              </button>
            </div>

            {/* Khuyến cáo & Gợi ý giảm cấp tránh trượt */}
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
              <div className="flex items-start gap-2 text-xs text-amber-800">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <strong>Khuyến cáo từ Hana-sensei:</strong> Nếu bạn chưa thật sự chắc chắn với{' '}
                  <strong>{selfLevel}</strong>, bạn nên chọn thi cấp thấp hơn bên dưới để tránh trượt{' '}
                  {selfLevel} và phải chờ thời gian cooldown!
                </div>
              </div>

              {LOWER_SUGGESTIONS[selfLevel]?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-amber-900">Hoặc thử cấp nhẹ hơn:</span>
                  {LOWER_SUGGESTIONS[selfLevel].map((lower) => (
                    <button
                      key={lower}
                      type="button"
                      onClick={() => finishOnboarding(`/placement-test?level=${lower}`)}
                      className="px-3.5 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-bold text-amber-900 hover:bg-amber-100 transition"
                    >
                      🎯 Thi {lower}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setStep('landing3')}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline"
              >
                Thôi, để sau — Tiếp tục cài đặt khung giờ học (bắt đầu từ Lv 1)
              </button>
            </div>
          </div>
        )}

        {/* ================= 06. LANDING 3: SCHEDULE & REMINDERS ================= */}
        {step === 'landing3' && (
          <div className="my-5 space-y-5">
            <div className="flex items-center gap-3 bg-[#E8FBF0] border border-[#A8F0C6] rounded-2xl p-4">
              <span className="text-3xl">⏰</span>
              <div>
                <p className="text-sm font-bold text-[#1A9950]">
                  Hana-sensei: &ldquo;Chọn khung giờ học để Mochi nhắc bạn đúng giờ nhé!&rdquo;
                </p>
                <p className="text-xs text-slate-600">
                  Bạn có thể thay đổi lịch và bật/tắt nhắc nhở bất kỳ lúc nào trong phần Settings.
                </p>
              </div>
            </div>

            {/* Khung giờ */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2.5">
                <Clock className="w-4 h-4 text-[#2ECC71]" />
                Khung giờ học mỗi ngày
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setTimeSlot(slot.id)}
                    className={`p-3 rounded-xl border-2 text-xs font-bold transition ${
                      timeSlot === slot.id
                        ? 'border-[#2ECC71] bg-[#E8FBF0] text-[#1A9950]'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-[#AED6F1]'
                    }`}
                  >
                    <div className="text-lg mb-1">{slot.emoji}</div>
                    {slot.label}
                  </button>
                ))}
              </div>
              {timeSlot === 'custom' && (
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-xs text-slate-600 font-medium">Chọn giờ cụ thể:</span>
                  <input
                    type="time"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
              )}
            </div>

            {/* Ngày học trong tuần */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Ngày học trong tuần
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((d) => {
                  const active = studyDays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(d)}
                      className={`w-11 h-10 rounded-xl text-xs font-bold transition border ${
                        active
                          ? 'gradient-brand text-white border-transparent shadow-sm'
                          : 'bg-white text-slate-500 border-slate-200 hover:border-[#3498DB]'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kênh nhắc nhở */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Nhận thông báo nhắc nhở qua (tùy chọn):
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={notifyPush}
                  onChange={(e) => setNotifyPush(e.target.checked)}
                  className="w-4 h-4 accent-[#2ECC71]"
                />
                <Bell className="w-4 h-4 text-[#3498DB]" />
                <span className="text-xs font-semibold text-slate-700">
                  Thông báo trên màn hình máy tính &amp; điện thoại (Push Notification)
                </span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.checked)}
                  className="w-4 h-4 accent-[#2ECC71]"
                />
                <Mail className="w-4 h-4 text-[#2ECC71]" />
                <span className="text-xs font-semibold text-slate-700">
                  Gửi email nhắc nhở tới Gmail đã đăng ký tài khoản
                </span>
              </label>
            </div>
          </div>
        )}

        {/* ================= BOTTOM NAVIGATION ================= */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <span className="text-[11px] text-slate-400">
            {step === 'landing1' && 'Bước 1/4 · Giới thiệu NihongoStudy'}
            {step === 'landing2' && 'Bước 2/4 · Mục tiêu học tập'}
            {(step === 'self_assess' || step === 'placement_offer') &&
              'Bước 3/4 · Kiểm tra đầu vào (tùy chọn)'}
            {step === 'landing3' && 'Bước 4/4 · Khung giờ & Nhắc nhở'}
          </span>

          {/* Mũi tên góc dưới phải cho Landing 1 -> 2 -> 05b */}
          {step === 'landing1' && (
            <button
              type="button"
              onClick={() => setStep('landing2')}
              className="w-12 h-12 rounded-full gradient-brand text-white shadow-lg hover:scale-105 transition flex items-center justify-center"
              title="Tiếp theo"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          )}

          {step === 'landing2' && (
            <button
              type="button"
              onClick={() => {
                if (goal === 'beginner') {
                  setSelfLevel(null);
                  setStep('landing3');
                } else {
                  setStep('self_assess');
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl gradient-brand text-white font-bold text-sm shadow-md hover:opacity-95 transition"
            >
              Tiếp theo
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {step === 'self_assess' && (
            <button
              type="button"
              disabled={!selfLevel}
              onClick={() => setStep('placement_offer')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl gradient-brand text-white font-bold text-sm shadow-md hover:opacity-95 disabled:opacity-40 transition"
            >
              Tiếp tục
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {step === 'landing3' && (
            <button
              type="button"
              disabled={saving}
              onClick={() => finishOnboarding('/tree')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl gradient-brand text-white font-bold text-sm shadow-lg hover:opacity-95 disabled:opacity-60 transition"
            >
              <Rocket className="w-4 h-4" />
              {saving ? 'Đang lưu...' : 'Bắt đầu học ngay!'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
