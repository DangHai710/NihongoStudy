'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Mic, Sparkles, Volume2, Zap, Image as ImageIcon } from 'lucide-react';
import { chatApi } from '@/services/api';

const SRS_CARDS = [
  {
    id: 1,
    jlpt: 'N5',
    word: '大きい',
    reading: 'おおきい',
    meaning: 'To lớn',
    example: 'この部屋は大きいです。',
    exampleVi: 'Căn phòng này rất rộng.',
    visualEmoji: '🐘',
    visualBg: 'from-emerald-100 to-sky-100',
    visualCaption: 'Hình ảnh minh họa: Voi to lớn (おおきい)',
  },
  {
    id: 2,
    jlpt: 'N5',
    word: '食べる',
    reading: 'たべる',
    meaning: 'Ăn',
    example: '朝ごはんを食べます。',
    exampleVi: 'Tôi ăn bữa sáng.',
    visualEmoji: '🍱',
    visualBg: 'from-amber-100 to-rose-100',
    visualCaption: 'Hình ảnh minh họa: Hộp cơm Bento (たべる)',
  },
  {
    id: 3,
    jlpt: 'N4',
    word: '経験',
    reading: 'けいけん',
    meaning: 'Kinh nghiệm',
    example: 'いい経験になりました。',
    exampleVi: 'Đó là một trải nghiệm tốt.',
    visualEmoji: '🧭',
    visualBg: 'from-sky-100 to-indigo-100',
    visualCaption: 'Hình ảnh minh họa: La bàn trải nghiệm (けいけん)',
  },
  {
    id: 4,
    jlpt: 'N3',
    word: '努力',
    reading: 'どりょく',
    meaning: 'Nỗ lực',
    example: '毎日努力しています。',
    exampleVi: 'Tôi đang nỗ lực mỗi ngày.',
    visualEmoji: '🏔️',
    visualBg: 'from-teal-100 to-emerald-100',
    visualCaption: 'Hình ảnh minh họa: Chinh phục đỉnh núi (どりょく)',
  },
  {
    id: 5,
    jlpt: 'N2',
    word: '把握',
    reading: 'はあく',
    meaning: 'Nắm bắt rõ',
    example: '状況を正確に把握する。',
    exampleVi: 'Nắm bắt chính xác tình hình.',
    visualEmoji: '🔍',
    visualBg: 'from-purple-100 to-sky-100',
    visualCaption: 'Hình ảnh minh họa: Kính lúp nắm bắt thông tin (はあく)',
  },
  {
    id: 6,
    jlpt: 'N1',
    word: '網羅',
    reading: 'もうら',
    meaning: 'Bao quát toàn diện',
    example: '試験範囲を網羅する。',
    exampleVi: 'Bao quát toàn bộ phạm vi thi.',
    visualEmoji: '🌐',
    visualBg: 'from-rose-100 to-amber-100',
    visualCaption: 'Hình ảnh minh họa: Mạng lưới toàn diện (もうら)',
  },
];

export function SrsProDeck({ user, onOpenFlashSale }) {
  const isPro = user?.subscriptionTier && user.subscriptionTier !== 'free';

  const [srsLevelFilter, setSrsLevelFilter] = useState('ALL');
  const [srsIndex, setSrsIndex] = useState(0);
  const [srsFlipped, setSrsFlipped] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);

  // Flash sale countdown (giả lập còn 02:45:19)
  const [saleSeconds, setSaleSeconds] = useState(2 * 3600 + 45 * 60 + 19);

  // Phát âm & Gemini AI chấm điểm phát âm
  const [listeningMic, setListeningMic] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [evalError, setEvalError] = useState('');

  useEffect(() => {
    const t = setInterval(() => setSaleSeconds((s) => (s > 0 ? s - 1 : 3600)), 1000);
    return () => clearInterval(t);
  }, []);

  const hrs = String(Math.floor(saleSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((saleSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(saleSeconds % 60).padStart(2, '0');

  const filteredCards = useMemo(
    () => SRS_CARDS.filter((c) => srsLevelFilter === 'ALL' || c.jlpt === srsLevelFilter),
    [srsLevelFilter]
  );
  const currentCard = filteredCards[srsIndex % Math.max(1, filteredCards.length)] || SRS_CARDS[0];

  function speakWord(text) {
    if (!isPro) {
      onOpenFlashSale('monthly');
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  async function evaluateWithGemini(textToCheck) {
    setEvaluating(true);
    setEvalError('');
    try {
      const res = await chatApi.evaluatePronunciation({
        targetWord: currentCard.word,
        targetReading: currentCard.reading,
        spokenText: textToCheck,
      });
      setEvalResult(res);
    } catch (err) {
      setEvalError(err.message || 'Không thể chấm phát âm lúc này.');
    } finally {
      setEvaluating(false);
    }
  }

  function startVoiceRecognition() {
    if (!isPro) {
      onOpenFlashSale('monthly');
      return;
    }
    setEvalError('');
    setEvalResult(null);

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setEvalError('Trình duyệt chưa hỗ trợ thu âm trực tiếp. Bạn có thể gõ phiên âm tiếng Nhật vào ô bên dưới để Gemini chấm nhé!');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ja-JP';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListeningMic(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSpokenText(transcript);
      setListeningMic(false);
      evaluateWithGemini(transcript);
    };
    recognition.onerror = () => {
      setListeningMic(false);
      setEvalError('Chưa nghe rõ giọng nói. Hãy thử nói lại gần mic hoặc nhập vào ô bên dưới!');
    };
    recognition.onend = () => setListeningMic(false);
    recognition.start();
  }

  function nextCard() {
    setSrsFlipped(false);
    setSpokenText('');
    setEvalResult(null);
    setEvalError('');
    setSrsIndex((i) => i + 1);
  }

  return (
    <div className="space-y-5">
      {/* ==================== FLASH SALE BANNER (KHI CHƯA NÂNG CẤP PRO) ==================== */}
      {!isPro ? (
        <div className="rounded-3xl bg-gradient-to-r from-[#1A9950] via-[#2ECC71] to-[#3498DB] p-5 sm:p-6 text-white shadow-lg flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-[11px] font-black">
              <Zap className="w-3.5 h-3.5 text-yellow-200 fill-yellow-200" />
              FLASH SALE · Kết thúc sau {hrs}:{mins}:{secs}
            </div>
            <h3 className="font-game text-lg sm:text-xl font-black">
              Mở khóa Hình ảnh Flashcard, Nghe chuẩn &amp; Chấm phát âm Gemini AI!
            </h3>
            <p className="text-xs text-white/90">
              Chỉ <strong>39.000đ/tháng</strong> (gốc 69k) hoặc <strong>299.000đ/năm</strong> (giảm 50%) qua Ngân Lượng.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenFlashSale('monthly')}
              className="bg-white text-[#1A9950] font-black text-xs px-4 py-2.5 rounded-xl shadow hover:scale-105 transition"
            >
              🔥 Gói Tháng 39k
            </button>
            <button
              type="button"
              onClick={() => onOpenFlashSale('yearly')}
              className="bg-amber-300 text-slate-900 font-black text-xs px-4 py-2.5 rounded-xl shadow hover:scale-105 transition"
            >
              👑 Gói Năm 299k (-50%)
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#E8FBF0] border border-[#A8F0C6] px-4 py-3 flex items-center justify-between text-xs font-bold text-[#1A9950]">
          <span>
            👑 Bạn đang dùng gói <strong>{user.subscriptionTier === 'pro_yearly' ? 'SRS Pro Năm' : 'SRS Pro Tháng'}</strong> — Đã mở khóa Hình ảnh, Nghe &amp; Chấm phát âm Gemini AI!
          </span>
        </div>
      )}

      {/* ==================== FLASHCARD SRS CHÍNH ==================== */}
      <div className="bg-white/95 dark:bg-slate-900/95 rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] dark:border-slate-700 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-game text-xl font-black text-slate-800 dark:text-white">
              📖 Thẻ ghi nhớ thông minh (SRS)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bấm vào thẻ để lật xem nghĩa tiếng Việt và câu ví dụ
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSrsLevelFilter(lvl);
                  setSrsIndex(0);
                  setSrsFlipped(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  srsLevelFilter === lvl
                    ? 'gradient-brand text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lvl === 'ALL' ? 'Tất cả' : lvl}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowFurigana((f) => !f)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[#AED6F1] bg-[#EBF5FB] text-[#1A6FA8]"
            >
              {showFurigana ? 'Ẩn Furigana' : 'Hiện Furigana'}
            </button>
          </div>
        </div>

        {/* Thẻ lật + Hình ảnh minh họa Pro */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch max-w-4xl mx-auto">
          {/* Hình ảnh minh họa từ vựng (Mở khóa khi đăng ký gói Tháng/Năm) */}
          <div
            onClick={() => !isPro && onOpenFlashSale('monthly')}
            className={`md:col-span-5 rounded-3xl border-2 p-5 flex flex-col items-center justify-center text-center relative overflow-hidden ${
              isPro
                ? `border-[#A8F0C6] bg-gradient-to-br ${currentCard.visualBg}`
                : 'border-dashed border-slate-300 bg-slate-50 dark:bg-slate-800 cursor-pointer hover:border-[#2ECC71]'
            }`}
          >
            {isPro ? (
              <>
                <div className="text-7xl drop-shadow-sm">{currentCard.visualEmoji}</div>
                <p className="text-xs font-bold text-slate-700 mt-3">{currentCard.visualCaption}</p>
              </>
            ) : (
              <div className="space-y-2 py-6">
                <div className="w-12 h-12 rounded-2xl bg-white shadow flex items-center justify-center mx-auto text-slate-400">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-black text-[#1A9950]">
                  <Lock className="w-3.5 h-3.5" /> Hình ảnh minh họa (Pro)
                </div>
                <p className="text-[11px] text-slate-500">Bấm để mở khóa với gói Flash Sale 39k</p>
              </div>
            )}
          </div>

          {/* Mặt thẻ Flashcard */}
          <div
            onClick={() => setSrsFlipped((f) => !f)}
            className="md:col-span-7 cursor-pointer rounded-3xl border-2 border-[#A8F0C6] bg-gradient-to-br from-[#F8FFFE] to-[#E8FBF0] dark:from-slate-800 dark:to-slate-800 p-7 text-center shadow-md hover:shadow-lg transition space-y-3 min-h-[220px] flex flex-col justify-center"
          >
            <span className="inline-block mx-auto px-3 py-0.5 rounded-full bg-white dark:bg-slate-900 text-[#1A9950] text-[10px] font-black border border-[#A8F0C6]">
              {currentCard.jlpt} · {srsFlipped ? 'MẶT SAU' : 'MẶT TRƯỚC'}
            </span>
            <div className="font-jp text-5xl font-black text-slate-800 dark:text-white">
              {currentCard.word}
            </div>
            {showFurigana && (
              <div className="font-jp text-sm font-bold text-[#1A6FA8]">{currentCard.reading}</div>
            )}
            {srsFlipped ? (
              <div className="pt-3 border-t border-[#A8F0C6]/60 space-y-1">
                <div className="text-lg font-black text-[#1A9950]">{currentCard.meaning}</div>
                <div className="font-jp text-xs text-slate-700 dark:text-slate-200">{currentCard.example}</div>
                <div className="text-xs text-slate-500">{currentCard.exampleVi}</div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 pt-2">👆 Chạm để lật thẻ</p>
            )}
          </div>
        </div>

        {/* Khu vực Nghe & Nói chấm phát âm Gemini AI */}
        <div className="max-w-4xl mx-auto rounded-2xl bg-[#F8FFFE] dark:bg-slate-800/80 border border-[#AED6F1] dark:border-slate-700 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-bold text-[#1A6FA8] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#2ECC71]" />
              Luyện Nghe &amp; Chấm điểm Phát âm bằng Gemini AI {isPro ? '(Đã mở khóa)' : '(Gói Pro)'}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => speakWord(currentCard.reading)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#AED6F1] text-xs font-bold text-[#1A6FA8] hover:bg-[#EBF5FB] transition"
              >
                {!isPro && <Lock className="w-3 h-3" />}
                <Volume2 className="w-4 h-4" />
                Nghe phát âm
              </button>

              <button
                type="button"
                onClick={startVoiceRecognition}
                disabled={evaluating}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow transition ${
                  listeningMic ? 'bg-rose-500 animate-pulse' : 'gradient-brand hover:opacity-95'
                }`}
              >
                {!isPro && <Lock className="w-3 h-3" />}
                <Mic className="w-4 h-4" />
                {listeningMic ? 'Đang nghe giọng bạn...' : evaluating ? 'Gemini đang chấm...' : 'Nói & Chấm điểm AI'}
              </button>
            </div>
          </div>

          {isPro && (
            <div className="flex gap-2">
              <input
                type="text"
                value={spokenText}
                onChange={(e) => setSpokenText(e.target.value)}
                placeholder={`Hoặc gõ câu bạn vừa đọc (vd: ${currentCard.reading}) để Gemini chấm...`}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
              <button
                type="button"
                disabled={evaluating || !spokenText.trim()}
                onClick={() => evaluateWithGemini(spokenText)}
                className="px-4 py-2 rounded-xl bg-[#1A6FA8] text-white text-xs font-bold disabled:opacity-40"
              >
                Chấm điểm
              </button>
            </div>
          )}

          {evalError && <p className="text-xs text-rose-600 font-semibold">{evalError}</p>}

          {evalResult && (
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-[#A8F0C6] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Kết quả từ Gemini AI: <strong className="text-[#1A9950]">{evalResult.accuracyLabel}</strong>
                </span>
                <span className="font-game text-base font-black text-[#1A9950]">
                  {evalResult.score}/100 điểm
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full gradient-brand transition-all duration-500"
                  style={{ width: `${evalResult.score}%` }}
                />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{evalResult.feedback}</p>
              <p className="text-[11px] text-[#1A6FA8] font-semibold">💡 Mẹo: {evalResult.tip}</p>
            </div>
          )}
        </div>

        {/* 4 nút SRS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl mx-auto">
          {[
            { label: 'Quên (1 ngày)', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
            { label: 'Khó (3 ngày)', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
            { label: 'Thuộc (7 ngày)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
            { label: 'Rất dễ (14 ngày)', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={nextCard}
              className={`py-2.5 px-3 rounded-xl border text-xs font-bold hover:opacity-85 transition ${btn.cls}`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
