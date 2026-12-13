'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Trophy,
  RotateCcw,
  XCircle,
  Bot,
} from 'lucide-react';
import { placementApi, PlacementQuestion } from '@/services/api';
import { HanaChatbot } from '@/components/HanaChatbot';
import { ReviveMiniGames } from '@/components/ReviveMiniGames';

function PlacementTestContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const level = (searchParams.get('level') || 'N5').toUpperCase();
  const initialCount = Number(searchParams.get('count') || 50);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [questionCount, setQuestionCount] = useState<number>(initialCount);
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(initialCount * 36);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');
  const [showFunGames, setShowFunGames] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    passed: boolean;
    cooldownDays: number;
    suggestedLowerLevel: string | null;
  } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('nihongo_token');
    setIsLoggedIn(Boolean(token));
  }, []);

  useEffect(() => {
    if (!started || result) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, result]);

  async function startTest(count: number) {
    setLoading(true);
    setErrorMsg(null);
    setQuestionCount(count);
    try {
      const res = await placementApi.getQuestions(level, count);
      setQuestions(res.questions);
      setSecondsLeft(count === 100 ? 3600 : 600);
      setAnswers({});
      setCurrentIndex(0);
      setResult(null);
      setStarted(true);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function handleSelectOption(optionIdx: number) {
    const q = questions[currentIndex];
    if (!q) return;
    setAnswers((prev) => ({ ...prev, [q.id]: optionIdx }));

    if (currentIndex < questions.length - 1) {
      setTimeout(() => setCurrentIndex((i) => i + 1), 180);
    }
  }

  async function handleSubmitTest() {
    setLoading(true);
    try {
      const correctCount = questions.reduce((acc, q) => {
        return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
      }, 0);

      const res = await placementApi.submit({
        jlptLevel: level,
        correctAnswers: correctCount,
        totalQuestions: questions.length,
      });

      if (!isLoggedIn) {
        localStorage.setItem(
          'nihongo_guest_placement',
          JSON.stringify({
            jlptLevel: level,
            correctAnswers: correctCount,
            totalQuestions: questions.length,
          })
        );
      }

      setResult({
        score: res.attempt.score,
        correctAnswers: res.attempt.correctAnswers,
        totalQuestions: res.attempt.totalQuestions,
        passed: res.passed,
        cooldownDays: res.cooldownDays,
        suggestedLowerLevel: res.suggestedLowerLevel,
      });
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-[#A8F0C6] p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <button
            type="button"
            onClick={() => router.push(isLoggedIn ? '/dashboard' : '/')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
            {isLoggedIn ? 'Về lớp học' : 'Về trang chủ'}
          </button>

          <div className="font-game font-black text-base gradient-brand-text">
            🎯 Thi xếp lớp {level}
          </div>

          {started && !result ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-xl border border-red-200">
              <Clock className="w-3.5 h-3.5" />
              {mins}:{secs}
            </div>
          ) : (
            <div className="w-16" />
          )}
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs space-y-2">
            <p className="font-bold">{errorMsg}</p>
            <button
              type="button"
              onClick={() => router.push('/tree')}
              className="underline font-semibold"
            >
              Quay lại trang chủ để học tiếp
            </button>
          </div>
        )}

        {/* Màn hình chờ bắt đầu */}
        {!started && !result && !errorMsg && (
          <div className="text-center space-y-5 py-4">
            <div className="text-5xl">🐼</div>
            <div className="space-y-2">
              <h1 className="text-2xl font-black text-slate-800">
                Thử sức trình độ {level}
              </h1>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Đạt từ <strong>80% trở lên</strong> để mở khóa các cấp bên dưới và nhảy thẳng lên level cao hơn. Bài thi không có mạng hồi sinh.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-left text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Quy định thi lại nếu chưa đạt 80%:
              </p>
              <p>• 60% – 79%: Chờ <strong>3 ngày</strong> để thi lại {level}</p>
              <p>• 40% – 59%: Chờ <strong>5 ngày</strong> để thi lại {level}</p>
              <p>• 1% – 39%: Chờ <strong>7 ngày</strong> để thi lại {level}</p>
              <p className="pt-1 text-[#1A6FA8] font-semibold">
                * Bạn có thể thi ngay cấp thấp hơn (không cần chờ cooldown).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => startTest(50)}
                className="gradient-brand text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-md hover:opacity-95 transition"
              >
                {loading ? 'Đang tải đề...' : '🚀 Thi thử sức 50 câu (30 phút)'}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => startTest(10)}
                className="border-2 border-[#3498DB] text-[#1A6FA8] font-bold text-sm px-5 py-3 rounded-2xl hover:bg-[#EBF5FB] transition"
              >
                ⚡ Chế độ Demo nhanh (10 câu)
              </button>
            </div>
          </div>
        )}

        {/* Đang làm bài */}
        {started && !result && questions[currentIndex] && (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-500 mb-1.5">
                <span>
                  Câu {currentIndex + 1}/{questions.length} · {questions[currentIndex].category}
                </span>
                <span>{Math.round(((currentIndex + 1) / questions.length) * 100)}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full gradient-brand transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-[#F8FFFE] border border-[#A8F0C6]/70 rounded-2xl p-6 text-center space-y-2">
              <div className="font-jp text-4xl font-bold text-slate-800">
                {questions[currentIndex].word}
              </div>
              {questions[currentIndex].reading && (
                <div className="font-jp text-sm text-[#1A6FA8]">
                  ({questions[currentIndex].reading})
                </div>
              )}
              <p className="text-xs font-semibold text-slate-600 pt-2">
                {questions[currentIndex].prompt}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {questions[currentIndex].options.map((opt, idx) => {
                const chosen = answers[questions[currentIndex].id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`p-4 rounded-2xl border-2 text-left text-sm font-semibold transition ${
                      chosen
                        ? 'border-[#2ECC71] bg-[#E8FBF0] text-[#1A9950]'
                        : 'border-slate-200 hover:border-[#3498DB] text-slate-700'
                    }`}
                  >
                    <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 disabled:opacity-40"
              >
                ← Câu trước
              </button>

              <button
                type="button"
                onClick={handleSubmitTest}
                disabled={loading}
                className="gradient-brand text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow hover:opacity-95"
              >
                {loading ? 'Đang chấm...' : `Nộp bài (${Object.keys(answers).length}/${questions.length} câu)`}
              </button>
            </div>
          </div>
        )}

        {/* Kết quả Pass / Fail */}
        {result && (
          <div className="text-center space-y-5 py-2">
            {result.passed ? (
              <>
                <div className="text-6xl animate-bounce">🎉</div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8FBF0] text-[#1A9950] font-bold text-xs border border-[#A8F0C6]">
                  <CheckCircle2 className="w-4 h-4" />
                  XUẤT SẮC! BẠN ĐÃ PASS {level}!
                </div>
                <div className="text-3xl font-game font-black text-[#1A9950]">
                  {result.correctAnswers}/{result.totalQuestions} ({result.score}%)
                </div>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Các chặng trước <strong>{level}</strong> đã được mở khóa! Bạn có thể bắt đầu ngay ở level cao hơn hoặc quay lại chơi lại (Replay) bất kỳ màn nào bên dưới giống Candy Crush.
                </p>
                <button
                  type="button"
                  onClick={() => router.push(isLoggedIn ? '/dashboard' : '/auth')}
                  className="gradient-brand text-white font-bold text-sm px-8 py-3 rounded-2xl shadow-lg hover:opacity-95 transition inline-flex items-center gap-2"
                >
                  <Trophy className="w-4 h-4" />
                  {isLoggedIn ? 'Vào Cây Trắc Nghiệm Ngay!' : 'Đăng nhập / Đăng ký để vào học ngay!'}
                </button>
              </>
            ) : (
              <>
                <div className="text-5xl">🐼</div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 text-amber-700 font-bold text-xs border border-amber-200">
                  Chưa đạt 80% để skip {level}
                </div>
                <div className="text-3xl font-game font-black text-slate-800">
                  {result.correctAnswers}/{result.totalQuestions} ({result.score}%)
                </div>
                <p className="text-xs text-slate-600">
                  Bạn cần chờ <strong>{result.cooldownDays} ngày</strong> để thi lại cấp <strong>{level}</strong>.
                </p>

                <div className="bg-[#EBF5FB] border border-[#AED6F1] rounded-2xl p-4 space-y-3">
                  <p className="text-xs font-bold text-[#1A6FA8]">
                    💡 Gợi ý từ Hana-sensei: Thay vì chờ {result.cooldownDays} ngày, bạn có thể:
                  </p>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {result.suggestedLowerLevel && (
                      <button
                        type="button"
                        onClick={() => {
                          setStarted(false);
                          setResult(null);
                          router.push(`/placement-test?level=${result.suggestedLowerLevel}&count=50`);
                        }}
                        className="gradient-brand text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Thử thi ngay {result.suggestedLowerLevel} (Không cần chờ)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => router.push(isLoggedIn ? '/dashboard' : '/auth')}
                      className="bg-white border border-slate-200 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-slate-50"
                    >
                      {isLoggedIn ? '📚 Học bình thường trên Cây học' : '🔐 Đăng nhập để bắt đầu học'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowFunGames((s) => !s)}
                      className="bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-amber-200 transition"
                    >
                      🎮 Chơi Mini Game thư giãn (+15 XP)
                    </button>
                  </div>
                </div>

                {showFunGames && (
                  <div className="rounded-3xl bg-white border-2 border-[#A8F0C6] p-5 text-left shadow-md">
                    <ReviveMiniGames
                      jlptLevel={level}
                      mode="fun"
                      onRevived={() => {
                        setShowFunGames(false);
                        setTimeout(() => setShowFunGames(true), 50);
                      }}
                      onExit={() => setShowFunGames(false)}
                    />
                  </div>
                )}
              </>
            )}

            {/* Nhắc nhở đăng nhập sau khi hoàn thành bài thi (khi đang ở chế độ khách) */}
            {!isLoggedIn && (
              <div className="rounded-2xl bg-gradient-to-r from-[#E8FBF0] to-[#EBF5FB] border-2 border-[#2ECC71] p-4 text-left flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-black text-[#1A9950]">
                    🌟 Đăng nhập để lưu kết quả &amp; khám phá nhiều điều mới mẻ!
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Mở khóa Cây trắc nghiệm 1000 Level, 4 Mini Game hồi sinh, Thẻ SRS và AI Hana-sensei.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push('/auth')}
                  className="shrink-0 gradient-brand text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow"
                >
                  Đăng nhập / Đăng ký →
                </button>
              </div>
            )}

            {/* ================= XEM LẠI KẾT QUẢ TỪNG CÂU (KHÔNG LỘ ĐÁP ÁN CÂU SAI) ================= */}
            <div className="pt-6 border-t border-slate-100 text-left space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-sm text-slate-800">
                    📋 Xem lại chi tiết bài làm
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Câu đúng màu <strong className="text-[#1A9950]">xanh</strong>, câu sai màu{' '}
                    <strong className="text-red-600">đỏ</strong> (ẩn đáp án đúng để bạn tự kiểm tra hoặc hỏi Hana-sensei).
                  </p>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl text-[11px]">
                  {[
                    { id: 'all', label: `Tất cả (${questions.length})` },
                    {
                      id: 'wrong',
                      label: `Sai (${questions.length - result.correctAnswers})`,
                    },
                    { id: 'correct', label: `Đúng (${result.correctAnswers})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setReviewFilter(f.id as 'all' | 'wrong' | 'correct')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition ${
                        reviewFilter === f.id
                          ? 'bg-white text-slate-800 shadow-sm'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {questions
                  .filter((q) => {
                    const isCorrect = answers[q.id] === q.correctIndex;
                    if (reviewFilter === 'correct') return isCorrect;
                    if (reviewFilter === 'wrong') return !isCorrect;
                    return true;
                  })
                  .map((q) => {
                    const chosenIdx = answers[q.id];
                    const isCorrect = chosenIdx === q.correctIndex;
                    const chosenText =
                      chosenIdx !== undefined
                        ? `${String.fromCharCode(65 + chosenIdx)}. ${q.options[chosenIdx]}`
                        : 'Chưa trả lời';

                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-2xl border-2 space-y-2 ${
                          isCorrect
                            ? 'border-[#2ECC71] bg-[#E8FBF0]/60'
                            : 'border-red-300 bg-red-50/70'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-bold text-slate-800">
                            Câu {q.id} ({q.category}):{' '}
                            <span className="font-jp text-sm text-slate-900">{q.word}</span>
                            {q.reading && (
                              <span className="font-jp text-[11px] text-slate-500 ml-1">
                                ({q.reading})
                              </span>
                            )}
                          </div>

                          {isCorrect ? (
                            <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2ECC71] text-white text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              Đúng
                            </span>
                          ) : (
                            <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                              <XCircle className="w-3 h-3" />
                              Sai
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-600">{q.prompt}</p>

                        <div
                          className={`text-xs font-semibold ${
                            isCorrect ? 'text-[#1A9950]' : 'text-red-700'
                          }`}
                        >
                          Bạn đã chọn: {chosenText}
                        </div>

                        {!isCorrect && (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                window.dispatchEvent(
                                  new CustomEvent('nihongo:ask-hana', {
                                    detail: {
                                      prompt: `Giải thích giúp mình nghĩa, cách đọc và cách dùng của "${q.word}" (${q.category} - trình độ ${level}) với!`,
                                      context: {
                                        screen: `Placement Test Review (${level})`,
                                        activeWord: q.word,
                                        isPlayingOrTesting: false,
                                      },
                                    },
                                  })
                                );
                              }}
                              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1A6FA8] bg-white border border-[#AED6F1] px-2.5 py-1 rounded-lg hover:bg-[#EBF5FB] transition"
                            >
                              <Bot className="w-3.5 h-3.5" />
                              Hỏi Hana-sensei về câu này
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </div>

      <HanaChatbot
        context={{
          screen: `Placement Test ${level}`,
          activeWord:
            started && !result && questions[currentIndex]
              ? questions[currentIndex].word
              : undefined,
          isPlayingOrTesting: started && !result,
        }}
      />
    </div>
  );
}

export default function PlacementTestPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang tải bài thi...</div>}>
      <PlacementTestContent />
    </Suspense>
  );
}
