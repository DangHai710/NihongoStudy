'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  GraduationCap,
  Headphones,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ReviveMiniGames } from '@/components/ReviveMiniGames';

const MONDAI_INFO = [
  { id: 'M1', title: 'Mondai 1: 漢字読み', desc: 'Đọc Kanji gạch chân ➔ Chọn Hiragana' },
  { id: 'M2', title: 'Mondai 2: 表記', desc: 'Đọc Hiragana gạch chân ➔ Chọn Kanji' },
  { id: 'M3', title: 'Mondai 3: 文脈規定', desc: 'Điền từ thích hợp vào chỗ trống' },
  { id: 'M4', title: 'Mondai 4: 言い換え類義', desc: 'Tìm từ/cụm từ có nghĩa gần nhất' },
  { id: 'M5', title: 'Mondai 5: 用法', desc: 'Chọn câu dùng từ đúng & tự nhiên nhất' },
  { id: 'M6', title: 'Mondai 6: 聴解 (Thi Nghe)', desc: 'Nghe giọng đọc Nhật (ja-JP) & chọn đáp án đúng', isListening: true },
];

const MOCK_QUESTION_BANK = {
  N5: [
    { mondai: 'Mondai 1: 漢字読み', word: '新しい', reading: 'あたらしい', prompt: 'Cách đọc đúng của chữ Kanji「新しい」là gì?', options: ['あたらしい', 'ふるい', 'おおきい', 'ちいさい'], ans: 0 },
    { mondai: 'Mondai 2: 表記', word: 'でんわ', reading: 'でんわ', prompt: 'Chữ Kanji nào tương ứng với「でんわ」?', options: ['電車', '電話', '電気', '天気'], ans: 1 },
    { mondai: 'Mondai 3: 文脈規定', word: 'わたし＿＿学生です。', reading: '', prompt: 'Chọn trợ từ thích hợp điền vào chỗ trống:', options: ['を', 'に', 'は', 'で'], ans: 2 },
    { mondai: 'Mondai 4: 言い換え類義', word: '大きい', reading: 'おおきい', prompt: 'Từ nào có nghĩa gần với「大きい」?', options: ['ひろい (rộng lớn)', 'せまい (hẹp)', 'みじかい (ngắn)', 'かるい (nhẹ)'], ans: 0 },
    { mondai: 'Mondai 5: 用法', word: '食べる', reading: 'たべる', prompt: 'Câu nào dùng từ「食べる」đúng ngữ pháp?', options: ['水をたべます。', 'りんごをたべます。', '本をたべます。', '音楽をたべます。'], ans: 1 },
    { mondai: 'Mondai 6: 聴解 (Thi Nghe)', isListening: true, audioText: 'あした、ともだちと がっこうへ いきます。', word: '🎧 Nghe đoạn hội thoại', reading: '', prompt: 'Nghe câu tiếng Nhật và chọn nội dung đúng:', options: ['Ngày mai đi trường học cùng bạn', 'Hôm qua đi siêu thị một mình', 'Bây giờ đang ăn cơm ở nhà', 'Cuối tuần đi xem phim'], ans: 0 },
  ],
  N4: [
    { mondai: 'Mondai 1: 漢字読み', word: '経験', reading: 'けいけん', prompt: 'Cách đọc của「経験」là gì?', options: ['けいけん', 'けいかく', 'けんきゅう', 'けいざい'], ans: 0 },
    { mondai: 'Mondai 2: 表記', word: 'としょかん', reading: 'としょかん', prompt: 'Chữ Kanji của「としょかん」là gì?', options: ['映画館', '美術館', '図書館', '体育館'], ans: 2 },
    { mondai: 'Mondai 3: 文脈規定', word: '雨が降り＿＿＿です。', reading: '', prompt: 'Trời có vẻ sắp mưa — chọn mẫu câu đúng:', options: ['よう', 'そう', 'らしい', 'はず'], ans: 1 },
    { mondai: 'Mondai 4: 言い換え類義', word: '約束', reading: 'やくそく', prompt: 'Nghĩa tương đương của「約束」là gì?', options: ['Cuộc hẹn / Lời hứa', 'Lời xin lỗi', 'Sự chuẩn bị', 'Sự giúp đỡ'], ans: 0 },
    { mondai: 'Mondai 5: 用法', word: '準備', reading: 'じゅんび', prompt: 'Câu nào dùng「準備」tự nhiên nhất?', options: ['旅行の準備をします。', '旅行の準備を食べます。', '旅行の準備を飲みます。', '旅行の準備を走ります。'], ans: 0 },
    { mondai: 'Mondai 6: 聴解 (Thi Nghe)', isListening: true, audioText: 'すみません、えきは どこですか。まっすぐ いって、みぎに まがってください。', word: '🎧 Nghe chỉ đường', reading: '', prompt: 'Người nói hướng dẫn đi đến nhà ga như thế nào?', options: ['Đi thẳng rồi rẽ phải', 'Đi thẳng rồi rẽ trái', 'Quay lại phía sau', 'Đi tàu điện ngầm'], ans: 0 },
  ],
};

function getBankForLevel(lvl) {
  return MOCK_QUESTION_BANK[lvl] || MOCK_QUESTION_BANK.N5;
}

export function JlptMockTestHub({ user, onOpenFlashSale }) {
  const isPro = user?.subscriptionTier && user.subscriptionTier !== 'free';

  const [selectedLevel, setSelectedLevel] = useState('N5');
  const [examMode, setExamMode] = useState('all'); // 'all' | 'listening' | 'mondai15'
  const [timeLimitMin, setTimeLimitMin] = useState(20); // 15 | 20 | 25 | 0 (unlimited)
  const [perMondai, setPerMondai] = useState(1); // 1 | 2 | 5 | 7

  // Exam session states
  const [inExam, setInExam] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all');
  const [showFunGames, setShowFunGames] = useState(false);

  const totalPreviewCount = useMemo(() => {
    const mondaiCount = examMode === 'listening' ? 1 : examMode === 'mondai15' ? 5 : 6;
    return mondaiCount * perMondai;
  }, [examMode, perMondai]);

  useEffect(() => {
    if (!inExam || finished || timeLimitMin === 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [inExam, finished, timeLimitMin]);

  function speakJapanese(text, rate = 0.92) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = rate;
    window.speechSynthesis.speak(u);
  }

  function handleSelectPerMondai(val) {
    if (val >= 5 && !isPro) {
      onOpenFlashSale('monthly');
      return;
    }
    setPerMondai(val);
  }

  function startExam() {
    const bank = getBankForLevel(selectedLevel);
    let filtered = bank;
    if (examMode === 'listening') {
      filtered = bank.filter((q) => q.isListening);
    } else if (examMode === 'mondai15') {
      filtered = bank.filter((q) => !q.isListening);
    }

    const generated = Array.from({ length: totalPreviewCount }, (_, idx) => {
      const q = filtered[idx % filtered.length];
      return { id: idx + 1, ...q };
    });

    setQuestions(generated);
    setAnswers({});
    setCurrentIdx(0);
    setFinished(false);
    setSecondsLeft(timeLimitMin * 60);
    setInExam(true);
  }

  const correctCount = useMemo(
    () => questions.reduce((acc, q) => acc + (answers[q.id] === q.ans ? 1 : 0), 0),
    [questions, answers]
  );

  // ================= MÀN HÌNH ĐANG THI HOẶC XEM LẠI KẾT QUẢ =================
  if (inExam) {
    const q = questions[currentIdx];
    const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const secs = String(secondsLeft % 60).padStart(2, '0');

    return (
      <div className="bg-white/95 dark:bg-slate-900/95 rounded-3xl p-6 sm:p-8 border border-[#A8F0C6] dark:border-slate-700 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <button
            type="button"
            onClick={() => setInExam(false)}
            className="text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            ← Quay lại cấu hình bài thi
          </button>

          <div className="font-game font-black text-base gradient-brand-text">
            🎓 Thi thử JLPT {selectedLevel} ({questions.length} câu)
          </div>

          {!finished && timeLimitMin > 0 ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold">
              <Clock className="w-3.5 h-3.5" /> {mins}:{secs}
            </div>
          ) : (
            <span className="text-xs font-bold text-[#1A9950]">
              {finished ? 'Đã hoàn thành' : 'Không giới hạn'}
            </span>
          )}
        </div>

        {!finished && q ? (
          <div className="space-y-5 max-w-2xl mx-auto">
            <div className="flex justify-between text-xs font-bold text-slate-500">
              <span>
                Câu {currentIdx + 1}/{questions.length} · <strong className="text-[#1A6FA8]">{q.mondai}</strong>
              </span>
              <span>{Math.round(((currentIdx + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full gradient-brand transition-all"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>

            <div className="rounded-2xl bg-[#F8FFFE] dark:bg-slate-800 border border-[#A8F0C6] dark:border-slate-700 p-6 text-center space-y-3">
              <div className="font-jp text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">
                {q.word}
              </div>

              {q.isListening && (
                <div className="flex justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => speakJapanese(q.audioText, 0.92)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl gradient-brand text-white text-xs font-bold shadow"
                  >
                    <Volume2 className="w-4 h-4" /> Nghe đoạn băng (ja-JP)
                  </button>
                  <button
                    type="button"
                    onClick={() => speakJapanese(q.audioText, 0.68)}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700"
                  >
                    🐢 Nghe chậm
                  </button>
                </div>
              )}

              <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                {q.prompt}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, idx) => {
                const chosen = answers[q.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [q.id]: idx }));
                      if (currentIdx + 1 < questions.length) {
                        setTimeout(() => setCurrentIdx((i) => i + 1), 160);
                      }
                    }}
                    className={`p-4 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition ${
                      chosen
                        ? 'border-[#2ECC71] bg-[#E8FBF0] text-[#1A9950]'
                        : 'border-slate-200 dark:border-slate-700 hover:border-[#3498DB]'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="text-xs font-bold text-slate-500 disabled:opacity-40"
              >
                ← Câu trước
              </button>
              <button
                type="button"
                onClick={() => setFinished(true)}
                className="gradient-brand text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow"
              >
                Nộp bài ({Object.keys(answers).length}/{questions.length} câu)
              </button>
            </div>
          </div>
        ) : (
          /* Kết quả & Xem lại (đúng xanh / sai đỏ ẩn đáp án) */
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="text-5xl">🎓</div>
              <h3 className="font-game text-2xl font-black text-[#1A9950]">
                Kết quả: {correctCount}/{questions.length} câu đúng (
                {Math.round((correctCount / Math.max(1, questions.length)) * 100)}%)
              </h3>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setInExam(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8FBF0] text-[#1A9950] text-xs font-bold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Thi lại đề khác
                </button>
                {Math.round((correctCount / Math.max(1, questions.length)) * 100) < 80 && (
                  <button
                    type="button"
                    onClick={() => setShowFunGames((s) => !s)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold hover:bg-amber-200 transition"
                  >
                    🎮 Chơi Mini Game thư giãn (+15 XP)
                  </button>
                )}
              </div>
            </div>

            {showFunGames && (
              <div className="rounded-3xl bg-[#F8FFFE] border-2 border-[#A8F0C6] p-5 shadow-md">
                <ReviveMiniGames
                  jlptLevel={selectedLevel}
                  mode="fun"
                  onRevived={() => {
                    setShowFunGames(false);
                    setTimeout(() => setShowFunGames(true), 50);
                  }}
                  onExit={() => setShowFunGames(false)}
                />
              </div>
            )}

            <div className="flex justify-between items-center flex-wrap gap-2 border-t border-slate-100 pt-4">
              <span className="text-xs font-bold text-slate-700">
                📋 Chi tiết bài làm (Câu sai ẩn đáp án đúng để tự ôn hoặc hỏi Hana-sensei):
              </span>
              <div className="flex bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                {[
                  { id: 'all', label: `Tất cả (${questions.length})` },
                  { id: 'wrong', label: `Sai (${questions.length - correctCount})` },
                  { id: 'correct', label: `Đúng (${correctCount})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setReviewFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg ${
                      reviewFilter === f.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {questions
                .filter((item) => {
                  const ok = answers[item.id] === item.ans;
                  if (reviewFilter === 'correct') return ok;
                  if (reviewFilter === 'wrong') return !ok;
                  return true;
                })
                .map((item) => {
                  const chosenIdx = answers[item.id];
                  const isOk = chosenIdx === item.ans;
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border-2 space-y-1.5 ${
                        isOk ? 'border-[#2ECC71] bg-[#E8FBF0]/60' : 'border-rose-300 bg-rose-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">
                          Câu {item.id} ({item.mondai}): {item.word}
                        </span>
                        {isOk ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#2ECC71] text-white text-[10px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Đúng
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Sai
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-700">
                        Bạn chọn:{' '}
                        {chosenIdx !== undefined
                          ? `${String.fromCharCode(65 + chosenIdx)}. ${item.options[chosenIdx]}`
                          : 'Chưa trả lời'}
                      </p>
                      {!isOk && (
                        <button
                          type="button"
                          onClick={() => {
                            window.dispatchEvent(
                              new CustomEvent('nihongo:ask-hana', {
                                detail: {
                                  prompt: `Giải thích giúp mình kiến thức của "${item.word}" trong phần ${item.mondai} (${selectedLevel}) với!`,
                                  context: { screen: `JLPT Mock Test Review`, isPlayingOrTesting: false },
                                },
                              })
                            );
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1A6FA8] bg-white border border-[#AED6F1] px-2.5 py-1 rounded-lg"
                        >
                          <Bot className="w-3.5 h-3.5" /> Hỏi Hana-sensei về câu này
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ================= MÀN HÌNH CẤU HÌNH BÀI THI (GIỐNG ẢNH MẪU) =================
  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Header Card */}
      <div className="bg-white/95 dark:bg-slate-900/95 rounded-3xl p-6 text-center border border-[#A8F0C6] dark:border-slate-700 shadow-sm space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-[#E8FBF0] text-[#1A9950] flex items-center justify-center mx-auto">
          <GraduationCap className="w-6 h-6" />
        </div>
        <h2 className="font-game text-2xl font-black text-slate-800 dark:text-white">
          Phòng Luyện Thi JLPT Chuẩn Format
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
          Đề thi mô phỏng chính xác phần thi <strong>Kiến thức ngôn ngữ (Mondai 1 – Mondai 5)</strong> và{' '}
          <strong>Phần thi Nghe (聴解)</strong> theo chuẩn kỳ thi JLPT Nhật Bản.
        </p>
      </div>

      {/* Banner Chế độ Free / Mở khóa bằng Gói Tháng */}
      {!isPro ? (
        <div className="rounded-3xl bg-gradient-to-r from-[#E8FBF0] to-[#EBF5FB] dark:from-slate-800 dark:to-slate-800 border-2 border-[#A8F0C6] dark:border-slate-700 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-black text-[#1A9950] flex items-center gap-1.5">
              <span>⚡</span> Chế độ thi thử miễn phí (15% ngân hàng đề thi)
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Bạn đang thử tối đa 1–2 câu mỗi Mondai. Đăng ký <strong>Gói Tháng (39k)</strong> hoặc{' '}
              <strong>Gói Năm</strong> để mở khóa 100% đề thi chuẩn 25–42 câu &amp; toàn bộ bài thi Nghe!
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenFlashSale('monthly')}
            className="gradient-brand text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow hover:opacity-95 shrink-0"
          >
            🔓 Mở khóa 100% Đề thi
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#E8FBF0] border border-[#A8F0C6] px-4 py-3 text-xs font-bold text-[#1A9950] flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          Đã kích hoạt Gói Pro: Bạn có quyền mở toàn bộ đề thi chuẩn 25–42 câu và Phần thi Nghe!
        </div>
      )}

      {/* Khối Cấu hình bài thi */}
      <div className="bg-white/95 dark:bg-slate-900/95 rounded-3xl p-6 sm:p-7 border border-[#A8F0C6] dark:border-slate-700 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
            ⚙️ Cấu hình bài thi{' '}
            <span className="text-xs font-semibold text-[#1A9950]">
              (Đang chọn: {selectedLevel} · {totalPreviewCount} câu)
            </span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Chọn cấp độ JLPT */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              1. Chọn cấp độ JLPT:
            </label>
            <div className="flex flex-wrap gap-2">
              {['N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                    selectedLevel === lvl
                      ? 'gradient-brand text-white shadow'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Chế độ luyện thi */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              2. Chế độ luyện thi:
            </label>
            <select
              value={examMode}
              onChange={(e) => setExamMode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
            >
              <option value="all">Trọn gói Mondai 1 ➔ 5 + Phần thi Nghe (Chuẩn thi thử)</option>
              <option value="listening">🎧 Chỉ luyện Phần thi Nghe (聴解 - Listening)</option>
              <option value="mondai15">📝 Chỉ luyện Mondai 1 ➔ 5 (Từ vựng &amp; Ngữ pháp)</option>
            </select>
          </div>

          {/* 3. Thời gian làm bài */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              3. Thời gian làm bài:
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { val: 15, label: '15 phút' },
                { val: 20, label: '20 phút' },
                { val: 25, label: '25 phút' },
                { val: 0, label: 'Không hạn' },
              ].map((t) => (
                <button
                  key={t.val}
                  type="button"
                  onClick={() => setTimeLimitMin(t.val)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    timeLimitMin === t.val
                      ? 'bg-[#1A6FA8] text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Số câu hỏi mỗi Mondai */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              4. Số câu hỏi mỗi Mondai:
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { val: 1, label: '1 câu (Thử nhanh)', pro: false },
                { val: 2, label: '2 câu (Thử 12 câu)', pro: false },
                { val: 5, label: '5 câu (Chuẩn 30 câu)', pro: true },
                { val: 7, label: '7 câu (Đầy đủ 42 câu)', pro: true },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => handleSelectPerMondai(opt.val)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1 ${
                    perMondai === opt.val
                      ? 'bg-[#1A9950] text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {opt.pro && !isPro && <Lock className="w-3 h-3 text-amber-500" />}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cấu trúc Mondai & Phần thi Nghe */}
        <div className="rounded-2xl bg-[#F8FFFE] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            📋 Cấu trúc Mondai &amp; Phần thi Nghe trong bài thi:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {MONDAI_INFO.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl border text-xs ${
                  m.isListening
                    ? 'bg-[#EBF5FB] dark:bg-slate-800 border-[#AED6F1]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                  {m.isListening && <Headphones className="w-3.5 h-3.5 text-[#1A6FA8]" />}
                  {m.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{m.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={startExam}
          className="w-full gradient-brand text-white font-black text-sm py-3.5 rounded-2xl shadow-lg hover:opacity-95 transition flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4 fill-white" />
          Bắt đầu làm bài thi ({totalPreviewCount} câu)
        </button>
      </div>
    </div>
  );
}
