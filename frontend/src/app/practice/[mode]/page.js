'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Headphones,
  Keyboard,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { HanaChatbot } from '@/components/HanaChatbot';

const PRACTICE_BANK = [
  { id: 1, jlpt: 'N5', word: '大きい', reading: 'おおきい', romaji: 'ookii', meaning: 'To lớn' },
  { id: 2, jlpt: 'N5', word: '水', reading: 'みず', romaji: 'mizu', meaning: 'Nước' },
  { id: 3, jlpt: 'N5', word: '食べる', reading: 'たべる', romaji: 'taberu', meaning: 'Ăn' },
  { id: 4, jlpt: 'N5', word: '先生', reading: 'せんせい', romaji: 'sensei', meaning: 'Giáo viên' },
  { id: 5, jlpt: 'N5', word: '学校', reading: 'がっこう', romaji: 'gakkou', meaning: 'Trường học' },
  { id: 6, jlpt: 'N5', word: '電話', reading: 'でんわ', romaji: 'denwa', meaning: 'Điện thoại' },
  { id: 7, jlpt: 'N4', word: '経験', reading: 'けいけん', romaji: 'keiken', meaning: 'Kinh nghiệm' },
  { id: 8, jlpt: 'N4', word: '約束', reading: 'やくそく', romaji: 'yakusoku', meaning: 'Lời hứa' },
  { id: 9, jlpt: 'N4', word: '図書館', reading: 'としょかん', romaji: 'toshokan', meaning: 'Thư viện' },
  { id: 10, jlpt: 'N3', word: '努力', reading: 'どりょく', romaji: 'doryoku', meaning: 'Nỗ lực' },
  { id: 11, jlpt: 'N3', word: '影響', reading: 'えいきょう', romaji: 'eikyou', meaning: 'Ảnh hưởng' },
  { id: 12, jlpt: 'N2', word: '把握', reading: 'はあく', romaji: 'haaku', meaning: 'Nắm bắt rõ' },
  { id: 13, jlpt: 'N2', word: '慎重', reading: 'しんちょう', romaji: 'shinchou', meaning: 'Thận trọng' },
  { id: 14, jlpt: 'N1', word: '網羅', reading: 'もうら', romaji: 'moura', meaning: 'Bao quát toàn diện' },
];

const MODE_META = {
  quiz: {
    title: 'Trắc nghiệm 4 đáp án',
    subtitle: 'Kiểm tra phản xạ Kanji ➔ Nghĩa hoặc Nghĩa ➔ Kanji',
    icon: Play,
  },
  spelling: {
    title: 'Gõ Chữ & Chính Tả',
    subtitle: 'Luyện gõ Romaji hoặc Hiragana chuẩn xác theo Kanji',
    icon: Keyboard,
  },
  matching: {
    title: 'Nối Từ Kanji – Nghĩa',
    subtitle: 'Rèn phản xạ ghép nối cặp từ Kanji với ý nghĩa tương ứng',
    icon: Trophy,
  },
  listening: {
    title: 'Luyện Nghe Nhận Diện Âm',
    subtitle: 'Nghe phát âm tiếng Nhật (ja-JP) và chọn đúng từ vựng',
    icon: Headphones,
  },
};

export default function QuickPracticePage() {
  const params = useParams();
  const router = useRouter();
  const mode = String(params?.mode || 'quiz');
  const meta = MODE_META[mode] || MODE_META.quiz;
  const MetaIcon = meta.icon;

  const [jlptFilter, setJlptFilter] = useState('ALL');
  const [score, setScore] = useState(0);
  const [index, setIndex] = useState(0);

  // Quiz & Listening states
  const [quizDirection, setQuizDirection] = useState('jp_to_vi');
  const [pickedOption, setPickedOption] = useState(null);

  // Spelling states
  const [typedInput, setTypedInput] = useState('');
  const [spellingResult, setSpellingResult] = useState(null);

  // Matching states
  const [matchedIds, setMatchedIds] = useState([]);
  const [pickedCards, setPickedCards] = useState([]);
  const [matchTurns, setMatchTurns] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('nihongo_token');
    if (!token) router.replace('/auth');
  }, [router]);

  const pool = useMemo(() => {
    const filtered = PRACTICE_BANK.filter(
      (item) => jlptFilter === 'ALL' || item.jlpt === jlptFilter
    );
    return filtered.length >= 4 ? filtered : PRACTICE_BANK;
  }, [jlptFilter]);

  const currentItem = pool[index % pool.length];

  // Timer cho chế độ Matching
  useEffect(() => {
    if (mode !== 'matching' || matchedIds.length >= 6) return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [mode, matchedIds.length]);

  // Options cho Quiz & Listening
  const options = useMemo(() => {
    const others = PRACTICE_BANK.filter((i) => i.id !== currentItem.id).slice(0, 3);
    const combined = [currentItem, ...others];
    return combined.sort((a, b) => ((a.id * 7 + index) % 11) - ((b.id * 7 + index) % 11));
  }, [currentItem, index]);

  // Deck cho chế độ Matching (6 cặp = 12 thẻ)
  const matchDeck = useMemo(() => {
    const sub = pool.slice(0, 6);
    const cards = [
      ...sub.map((p) => ({ key: `jp-${p.id}`, pairId: p.id, text: p.word, sub: p.reading })),
      ...sub.map((p) => ({ key: `vi-${p.id}`, pairId: p.id, text: p.meaning, sub: 'Nghĩa Việt' })),
    ];
    return cards.sort((a, b) => a.key.localeCompare(b.key));
  }, [pool]);

  function speakJapanese(text, rate = 0.95) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = rate;
    window.speechSynthesis.speak(utter);
  }

  function handleQuizAnswer(opt) {
    if (pickedOption !== null) return;
    setPickedOption(opt.id);
    if (opt.id === currentItem.id) {
      setScore((s) => s + 10);
    }
  }

  function nextQuestion() {
    setPickedOption(null);
    setTypedInput('');
    setSpellingResult(null);
    setIndex((i) => i + 1);
  }

  function handleCheckSpelling(e) {
    e.preventDefault();
    const normalized = typedInput.trim().toLowerCase();
    if (!normalized) return;
    const isRight =
      normalized === currentItem.reading || normalized === currentItem.romaji;
    setSpellingResult(isRight);
    if (isRight) setScore((s) => s + 10);
  }

  function handlePickMatchCard(card) {
    if (matchedIds.includes(card.pairId) || pickedCards.some((c) => c.key === card.key)) return;
    const next = [...pickedCards, card];
    setPickedCards(next);
    if (next.length === 2) {
      setMatchTurns((t) => t + 1);
      if (next[0].pairId === next[1].pairId && next[0].key !== next[1].key) {
        setMatchedIds((prev) => [...prev, next[0].pairId]);
        setScore((s) => s + 15);
        setPickedCards([]);
      } else {
        setTimeout(() => setPickedCards([]), 450);
      }
    }
  }

  function resetMatching() {
    setMatchedIds([]);
    setPickedCards([]);
    setMatchTurns(0);
    setElapsedSec(0);
  }

  return (
    <div className="min-h-screen bg-transparent text-slate-800 dark:text-slate-100 pb-24 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top bar */}
        <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur rounded-2xl p-4 sm:p-5 border border-[#A8F0C6] dark:border-slate-700 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-[#E8FBF0] hover:text-[#1A9950] transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Về Tổng quan
            </Link>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#E8FBF0] text-[#1A9950]">
                <MetaIcon className="w-5 h-5" />
              </span>
              <div>
                <h1 className="font-game font-black text-base sm:text-lg text-slate-800 dark:text-white leading-tight">
                  {meta.title}
                </h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8FBF0] border border-[#A8F0C6] px-3.5 py-1.5 text-xs font-extrabold text-[#1A9950]">
            <Sparkles className="w-3.5 h-3.5" />
            Điểm: {score}
          </div>
        </header>

        {/* Bộ lọc cấp độ JLPT + Chuyển nhanh giữa 4 chế độ */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 dark:bg-slate-900/90 rounded-2xl p-3.5 border border-slate-200 dark:border-slate-700">
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setJlptFilter(lvl);
                  setIndex(0);
                  setPickedOption(null);
                  setSpellingResult(null);
                  resetMatching();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  jlptFilter === lvl
                    ? 'gradient-brand text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lvl === 'ALL' ? 'Tất cả cấp' : lvl}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {Object.entries(MODE_META).map(([key, info]) => (
              <Link
                key={key}
                href={`/practice/${key}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  mode === key
                    ? 'border-[#2ECC71] bg-[#E8FBF0] text-[#1A9950]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50'
                }`}
              >
                {info.title}
              </Link>
            ))}
          </div>
        </div>

        {/* ==================== 1. TRẮC NGHIỆM 4 ĐÁP ÁN ==================== */}
        {mode === 'quiz' && (
          <div className="bg-white/95 dark:bg-slate-900/95 rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] dark:border-slate-700 shadow-md space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setQuizDirection('jp_to_vi');
                    setPickedOption(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg ${
                    quizDirection === 'jp_to_vi' ? 'bg-white dark:bg-slate-700 text-[#1A9950] shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Kanji ➔ Nghĩa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizDirection('vi_to_jp');
                    setPickedOption(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg ${
                    quizDirection === 'vi_to_jp' ? 'bg-white dark:bg-slate-700 text-[#1A9950] shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Nghĩa ➔ Kanji
                </button>
              </div>
              <span className="text-xs font-bold text-slate-400">
                Câu {index + 1} · {currentItem.jlpt}
              </span>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#E8FBF0] to-[#EBF5FB] dark:from-slate-800 dark:to-slate-800 p-8 text-center border border-[#A8F0C6] dark:border-slate-700 space-y-2">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#1A6FA8]">
                {quizDirection === 'jp_to_vi' ? 'Chọn nghĩa tiếng Việt chính xác' : 'Chọn từ tiếng Nhật tương ứng'}
              </p>
              <div className="font-jp text-4xl sm:text-5xl font-black text-slate-800 dark:text-white">
                {quizDirection === 'jp_to_vi' ? currentItem.word : currentItem.meaning}
              </div>
              {quizDirection === 'jp_to_vi' && (
                <div className="font-jp text-sm text-[#1A6FA8] font-bold">({currentItem.reading})</div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {options.map((opt, idx) => {
                const isPicked = pickedOption === opt.id;
                const isRight = opt.id === currentItem.id;
                let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#2ECC71]';
                if (pickedOption !== null) {
                  if (isRight) cls = 'border-[#2ECC71] bg-[#E8FBF0] text-[#1A9950]';
                  else if (isPicked) cls = 'border-rose-400 bg-rose-50 text-rose-700';
                  else cls = 'border-slate-100 opacity-55';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={pickedOption !== null}
                    onClick={() => handleQuizAnswer(opt)}
                    className={`p-4 rounded-2xl border-2 text-left text-sm font-bold transition flex items-center justify-between ${cls}`}
                  >
                    <span>
                      {String.fromCharCode(65 + idx)}.{' '}
                      {quizDirection === 'jp_to_vi' ? opt.meaning : `${opt.word} (${opt.reading})`}
                    </span>
                    {pickedOption !== null && isRight && <CheckCircle2 className="w-4 h-4 text-[#1A9950]" />}
                    {pickedOption !== null && isPicked && !isRight && <XCircle className="w-4 h-4 text-rose-500" />}
                  </button>
                );
              })}
            </div>

            {pickedOption !== null && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="gradient-brand text-white font-bold text-xs px-6 py-3 rounded-2xl shadow"
                >
                  Câu tiếp theo →
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== 2. GÕ CHỮ & CHÍNH TẢ ==================== */}
        {mode === 'spelling' && (
          <div className="bg-white/95 dark:bg-slate-900/95 rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] dark:border-slate-700 shadow-md space-y-6 text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E8FBF0] text-[#1A9950] text-xs font-bold">
              Từ {index + 1} · {currentItem.jlpt}
            </span>

            <div className="space-y-2">
              <div className="font-jp text-5xl font-black text-slate-800 dark:text-white">{currentItem.word}</div>
              <div className="text-base font-bold text-[#1A6FA8]">{currentItem.meaning}</div>
              <p className="text-xs text-slate-400">
                Nhập cách đọc bằng <strong>Hiragana</strong> (vd: {currentItem.reading}) hoặc{' '}
                <strong>Romaji</strong> (vd: {currentItem.romaji})
              </p>
            </div>

            <form onSubmit={handleCheckSpelling} className="max-w-md mx-auto flex gap-2">
              <input
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder="Gõ Hiragana hoặc Romaji..."
                className="flex-1 px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:outline-none focus:border-[#2ECC71]"
              />
              <button
                type="submit"
                className="gradient-brand text-white font-bold text-xs px-5 rounded-2xl shadow"
              >
                Kiểm tra
              </button>
            </form>

            {spellingResult !== null && (
              <div
                className={`max-w-md mx-auto p-4 rounded-2xl text-xs font-bold space-y-2 ${
                  spellingResult ? 'bg-[#E8FBF0] text-[#1A9950]' : 'bg-rose-50 text-rose-700'
                }`}
              >
                <p>
                  {spellingResult
                    ? `🎉 Chính xác! ${currentItem.word} đọc là ${currentItem.reading} (${currentItem.romaji}).`
                    : `😅 Chưa đúng rồi! Đáp án chuẩn là: ${currentItem.reading} (${currentItem.romaji}).`}
                </p>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="px-4 py-2 rounded-xl gradient-brand text-white font-bold"
                >
                  Từ tiếp theo →
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== 3. NỐI TỪ KANJI - NGHĨA ==================== */}
        {mode === 'matching' && (
          <div className="bg-white/95 dark:bg-slate-900/95 rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] dark:border-slate-700 shadow-md space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-3 text-xs font-bold">
                <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700">⏱️ {elapsedSec}s</span>
                <span className="px-3 py-1.5 rounded-xl bg-[#EBF5FB] text-[#1A6FA8]">Lượt: {matchTurns}</span>
                <span className="px-3 py-1.5 rounded-xl bg-[#E8FBF0] text-[#1A9950]">
                  Đã nối: {matchedIds.length}/6
                </span>
              </div>
              <button
                type="button"
                onClick={resetMatching}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Đổi ô / Chơi lại
              </button>
            </div>

            {matchedIds.length >= 6 ? (
              <div className="text-center py-8 space-y-3">
                <div className="text-5xl animate-bounce">🏆</div>
                <h3 className="text-xl font-black text-[#1A9950]">
                  Hoàn thành xuất sắc trong {elapsedSec} giây ({matchTurns} lượt)!
                </h3>
                <button
                  type="button"
                  onClick={resetMatching}
                  className="gradient-brand text-white font-bold text-xs px-6 py-3 rounded-2xl shadow"
                >
                  Chơi ván mới
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {matchDeck.map((card) => {
                  const isMatched = matchedIds.includes(card.pairId);
                  const isPicked = pickedCards.some((c) => c.key === card.key);
                  return (
                    <button
                      key={card.key}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handlePickMatchCard(card)}
                      className={`p-4 rounded-2xl border-2 text-center transition ${
                        isMatched
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-50'
                          : isPicked
                            ? 'border-[#3498DB] bg-[#EBF5FB] scale-[1.03] shadow'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#2ECC71]'
                      }`}
                    >
                      <div className="font-jp font-black text-base text-slate-800 dark:text-white">
                        {card.text}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{card.sub}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== 4. LUYỆN NGHE NHẬN DIỆN ÂM ==================== */}
        {mode === 'listening' && (
          <div className="bg-white/95 dark:bg-slate-900/95 rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] dark:border-slate-700 shadow-md space-y-6">
            <div className="text-center space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-[#EBF5FB] text-[#1A6FA8] text-xs font-bold">
                Câu nghe {index + 1} · {currentItem.jlpt}
              </span>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => speakJapanese(currentItem.reading, 0.95)}
                  className="gradient-brand text-white font-bold text-sm px-6 py-3.5 rounded-2xl shadow-lg hover:opacity-95 inline-flex items-center gap-2"
                >
                  <Volume2 className="w-5 h-5" />
                  Bấm để nghe phát âm
                </button>
                <button
                  type="button"
                  onClick={() => speakJapanese(currentItem.reading, 0.65)}
                  className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs px-4 py-3.5 rounded-2xl hover:bg-slate-200"
                >
                  🐢 Nghe chậm
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {options.map((opt, idx) => {
                const isPicked = pickedOption === opt.id;
                const isRight = opt.id === currentItem.id;
                let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#3498DB]';
                if (pickedOption !== null) {
                  if (isRight) cls = 'border-[#2ECC71] bg-[#E8FBF0] text-[#1A9950]';
                  else if (isPicked) cls = 'border-rose-400 bg-rose-50 text-rose-700';
                  else cls = 'border-slate-100 opacity-55';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={pickedOption !== null}
                    onClick={() => handleQuizAnswer(opt)}
                    className={`p-4 rounded-2xl border-2 text-left text-sm font-bold transition flex items-center justify-between ${cls}`}
                  >
                    <span>
                      {String.fromCharCode(65 + idx)}. {opt.word} — {opt.meaning}
                    </span>
                    {pickedOption !== null && isRight && <CheckCircle2 className="w-4 h-4 text-[#1A9950]" />}
                  </button>
                );
              })}
            </div>

            {pickedOption !== null && (
              <div className="flex items-center justify-between bg-[#E8FBF0] p-3.5 rounded-2xl text-xs font-bold text-[#1A9950]">
                <span>
                  Đáp án: {currentItem.word} ({currentItem.reading}) — {currentItem.meaning}
                </span>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="px-4 py-2 rounded-xl gradient-brand text-white"
                >
                  Câu tiếp theo →
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <HanaChatbot
        context={{
          screen: `Quick Practice (${meta.title})`,
          activeWord: currentItem?.word,
          isPlayingOrTesting: mode === 'quiz' || mode === 'listening' ? pickedOption === null : false,
        }}
      />
    </div>
  );
}
