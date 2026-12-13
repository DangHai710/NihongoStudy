'use client';

import React, { useState } from 'react';
import { Check, Crown, Heart, Trophy, X } from 'lucide-react';
import { learningApi } from '@/services/api';
import { ReviveMiniGames } from '@/components/ReviveMiniGames';

export function LevelPlayModal({ level, onClose, onCompleted }) {
  const questions = level?.questions || (level?.challenge ? [level.challenge] : []);
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [phase, setPhase] = useState('playing'); // 'playing' | 'won' | 'lost'
  const [xpEarned, setXpEarned] = useState(0);

  const currentQ = questions[index];
  if (!level || !currentQ) return null;

  function handleSelect(optIdx) {
    if (feedback !== null) return;
    setSelected(optIdx);

    const isRight = optIdx === currentQ.answer;
    setFeedback({
      correct: isRight,
      explanation: currentQ.explanation,
    });

    if (isRight) {
      setCorrectCount((c) => c + 1);
    } else {
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        setTimeout(() => {
          finishSession(correctCount, false);
        }, 700);
      }
    }

    // Ghi nhận lịch sử trả lời về backend (nếu có questionId thật trong DB)
    if (currentQ.id && !String(currentQ.id).startsWith('fallback-')) {
      learningApi.submitAnswer(level.id, currentQ.id, optIdx).catch(() => {});
    }
  }

  async function handleNext() {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
      setFeedback(null);
    } else {
      const passed = lives > 0 && correctCount / questions.length >= 0.6;
      await finishSession(correctCount, passed);
    }
  }

  async function finishSession(finalCorrect, passed) {
    try {
      const res = await learningApi.completeLevel(level.id, {
        correctCount: finalCorrect,
        totalCount: questions.length,
        passed,
      });
      setXpEarned(res.xpEarned || 0);
    } catch {}
    setPhase(passed ? 'won' : 'lost');
    if (passed && onCompleted) onCompleted();
  }

  function resetPlay() {
    setIndex(0);
    setLives(3);
    setCorrectCount(0);
    setSelected(null);
    setFeedback(null);
    setPhase('playing');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl border border-[#A8F0C6] space-y-5 relative">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8FBF0] px-3 py-1 text-xs font-extrabold text-[#1A9950]">
              {level.isBoss && <Crown className="w-3.5 h-3.5 text-amber-500" />}
              Level {level.id} · {level.jlpt}
            </span>
            <span className="text-xs font-bold text-slate-400">
              {questions.length} câu hỏi
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((h) => (
                <Heart
                  key={h}
                  className={`w-4 h-4 ${
                    h <= lives ? 'text-rose-500 fill-rose-500' : 'text-slate-200 fill-slate-200'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PLAYING PHASE */}
        {phase === 'playing' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>
                Câu {index + 1} / {questions.length}
              </span>
              <span className="text-[#1A9950]">Đúng: {correctCount}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full gradient-brand transition-all duration-300"
                style={{ width: `${((index + 1) / questions.length) * 100}%` }}
              />
            </div>

            <div className="rounded-2xl bg-[#F8FFFE] border border-[#A8F0C6]/70 p-5 text-center space-y-1.5">
              <div className="font-jp text-3xl font-black text-slate-800">{currentQ.word}</div>
              {currentQ.reading && (
                <div className="font-jp text-xs text-[#1A6FA8]">({currentQ.reading})</div>
              )}
              <p className="text-sm font-bold text-slate-700 pt-2">{currentQ.question}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentQ.options.map((opt, idx) => {
                const isPicked = selected === idx;
                const isAnswer = idx === currentQ.answer;
                let btnClass = 'border-slate-200 bg-white hover:border-[#3498DB] text-slate-700';

                if (feedback !== null) {
                  if (isAnswer) btnClass = 'border-[#2ECC71] bg-[#E8FBF0] text-[#1A9950]';
                  else if (isPicked) btnClass = 'border-rose-400 bg-rose-50 text-rose-700';
                  else btnClass = 'border-slate-100 bg-slate-50 text-slate-400';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={feedback !== null}
                    onClick={() => handleSelect(idx)}
                    className={`p-3.5 rounded-2xl border-2 text-left text-xs font-bold transition flex items-center justify-between ${btnClass}`}
                  >
                    <span>
                      {String.fromCharCode(65 + idx)}. {opt}
                    </span>
                    {feedback !== null && isAnswer && <Check className="w-4 h-4 text-[#1A9950]" />}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-2xl text-xs flex items-center justify-between gap-3 ${
                  feedback.correct ? 'bg-[#E8FBF0] text-[#1A9950]' : 'bg-rose-50 text-rose-700'
                }`}
              >
                <span>
                  <strong>{feedback.correct ? 'Chính xác! 🎉' : 'Chưa đúng rồi! 😅'}</strong>{' '}
                  {feedback.explanation}
                </span>
                {lives > 0 && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="shrink-0 px-4 py-2 rounded-xl gradient-brand text-white font-bold text-xs shadow"
                  >
                    {index + 1 < questions.length ? 'Câu tiếp →' : 'Hoàn tất ✓'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* WON PHASE */}
        {phase === 'won' && (
          <div className="text-center space-y-4 py-4">
            <div className="text-5xl animate-bounce">🏆</div>
            <h3 className="text-xl font-black text-[#1A9950]">
              Chúc mừng! Bạn đã vượt qua Level {level.id}!
            </h3>
            <p className="text-xs text-slate-600">
              Kết quả: <strong>{correctCount}/{questions.length} câu đúng</strong> · Nhận{' '}
              <strong className="text-amber-600">+{xpEarned} XP</strong>
            </p>
            <button
              type="button"
              onClick={onClose}
              className="gradient-brand text-white font-bold text-sm px-8 py-3 rounded-2xl shadow-md hover:opacity-95 inline-flex items-center gap-2"
            >
              <Trophy className="w-4 h-4" />
              Tiếp tục hành trình trên Cây học
            </button>
          </div>
        )}

        {/* LOST PHASE -> 4 MINI GAMES VUI VẺ */}
        {phase === 'lost' && (
          <ReviveMiniGames
            jlptLevel={level.jlpt || 'N5'}
            mode="revive"
            onRevived={resetPlay}
            onExit={onClose}
          />
        )}
      </div>
    </div>
  );
}
