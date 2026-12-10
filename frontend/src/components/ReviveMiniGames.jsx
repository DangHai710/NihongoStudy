'use client';

import React, { useMemo, useState } from 'react';
import { Bomb, Grid2X2, Search, Gamepad2, RotateCcw, Sparkles, ArrowLeft } from 'lucide-react';
import { learningApi } from '@/services/api';

const VOCAB_PAIRS = [
  { jp: '水', reading: 'みず', vi: 'Nước' },
  { jp: '火', reading: 'ひ', vi: 'Lửa' },
  { jp: '山', reading: 'やま', vi: 'Núi' },
  { jp: '川', reading: 'かわ', vi: 'Sông' },
  { jp: '花', reading: 'はな', vi: 'Hoa' },
  { jp: '月', reading: 'つき', vi: 'Mặt trăng' },
];

const MINE_QUESTIONS = [
  { q: '「大きい」nghĩa là gì?', opts: ['Nhỏ', 'To lớn'], ans: 1 },
  { q: '「食べる」nghĩa là gì?', opts: ['Ăn', 'Uống'], ans: 0 },
  { q: '「先生」là ai?', opts: ['Giáo viên', 'Học sinh'], ans: 0 },
  { q: '「学校」là nơi nào?', opts: ['Bệnh viện', 'Trường học'], ans: 1 },
  { q: '「電話」là gì?', opts: ['Điện thoại', 'Đồng hồ'], ans: 0 },
];

export function ReviveMiniGames({ onRevived, onExit }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [wonMessage, setWonMessage] = useState('');

  async function handleWinGame(title) {
    try {
      await learningApi.rewardMinigame(15);
    } catch {}
    setWonMessage(`🎉 Tuyệt vời! Bạn đã thắng ${title} (+15 XP) và được hồi sinh!`);
  }

  if (wonMessage) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="text-5xl animate-bounce">🐼✨</div>
        <h3 className="text-lg font-black text-emerald-700">{wonMessage}</h3>
        <p className="text-xs text-slate-500">Mochi đã tiếp thêm năng lượng cho bạn rồi đó!</p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onRevived}
            className="gradient-brand text-white font-bold text-sm px-6 py-2.5 rounded-2xl shadow-md hover:opacity-95"
          >
            🔄 Chơi lại Level ngay
          </button>
          <button
            type="button"
            onClick={onExit}
            className="bg-slate-100 text-slate-600 font-bold text-sm px-4 py-2.5 rounded-2xl hover:bg-slate-200"
          >
            Về bản đồ
          </button>
        </div>
      </div>
    );
  }

  if (!selectedGame) {
    const games = [
      { id: 'minesweeper', icon: Bomb, emoji: '💣', title: 'Dò mìn Tiếng Nhật', desc: 'Mở 4 ô an toàn bằng cách trả lời đúng câu hỏi', color: 'from-emerald-50 to-teal-50 border-emerald-200' },
      { id: 'match', icon: Grid2X2, emoji: '🃏', title: 'Ghép cặp Việt – Nhật', desc: 'Tìm và ghép đúng 4 cặp từ vựng tương ứng', color: 'from-sky-50 to-blue-50 border-sky-200' },
      { id: 'wordsearch', icon: Search, emoji: '🔍', title: 'Tìm từ ẩn giấu', desc: 'Chọn đúng các chữ Kanji theo nghĩa gợi ý trong bảng', color: 'from-amber-50 to-yellow-50 border-amber-200' },
      { id: 'claw', icon: Gamepad2, emoji: '🕹️', title: 'Máy gắp thú Mochi', desc: 'Di chuyển tay gắp trái/phải để gắp đúng từ tiếng Nhật', color: 'from-violet-50 to-purple-50 border-violet-200' },
    ];

    return (
      <div className="space-y-4">
        <div className="text-center space-y-1">
          <div className="text-4xl">🐼💦</div>
          <h3 className="text-lg font-black text-slate-800">Hết mạng rồi! Chơi Mini Game để hồi sinh nhé</h3>
          <p className="text-xs text-slate-500">Chọn 1 trong 4 trò chơi vui vẻ bên dưới để lấy lại tinh thần &amp; nhận +15 XP</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {games.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGame(g.id)}
              className={`p-4 rounded-2xl border-2 bg-gradient-to-br ${g.color} text-left hover:scale-[1.02] transition shadow-sm`}
            >
              <div className="text-2xl mb-1">{g.emoji}</div>
              <div className="font-bold text-sm text-slate-800">{g.title}</div>
              <div className="text-[11px] text-slate-600 mt-0.5">{g.desc}</div>
            </button>
          ))}
        </div>

        <div className="text-center pt-1">
          <button type="button" onClick={onExit} className="text-xs font-bold text-slate-400 hover:text-slate-600 underline">
            Để sau — Quay lại cây học
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setSelectedGame(null)}
        className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Chọn trò chơi khác
      </button>

      {selectedGame === 'minesweeper' && <MinesweeperGame onWin={() => handleWinGame('Dò mìn')} />}
      {selectedGame === 'match' && <MatchPairsGame onWin={() => handleWinGame('Ghép cặp')} />}
      {selectedGame === 'wordsearch' && <WordSearchGame onWin={() => handleWinGame('Tìm từ')} />}
      {selectedGame === 'claw' && <ClawMachineGame onWin={() => handleWinGame('Máy gắp thú')} />}
    </div>
  );
}

/* 1. DÒ MÌN */
function MinesweeperGame({ onWin }) {
  const [safeCells, setSafeCells] = useState([]);
  const [boomCells, setBoomCells] = useState([]);
  const [activeCell, setActiveCell] = useState(null);

  const cells = Array.from({ length: 9 }, (_, i) => i);

  function handleCellClick(idx) {
    if (safeCells.includes(idx) || boomCells.includes(idx)) return;
    setActiveCell(idx);
  }

  function answerCell(optIdx) {
    const q = MINE_QUESTIONS[activeCell % MINE_QUESTIONS.length];
    if (optIdx === q.ans) {
      const next = [...safeCells, activeCell];
      setSafeCells(next);
      setActiveCell(null);
      if (next.length >= 4) onWin();
    } else {
      setBoomCells((prev) => [...prev, activeCell]);
      setActiveCell(null);
    }
  }

  return (
    <div className="space-y-3 text-center">
      <h4 className="font-bold text-sm text-emerald-700">💣 Dò mìn: Mở 4 ô an toàn ({safeCells.length}/4)</h4>
      <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto">
        {cells.map((idx) => {
          const isSafe = safeCells.includes(idx);
          const isBoom = boomCells.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellClick(idx)}
              className={`h-14 rounded-xl font-bold text-lg border-2 transition ${
                isSafe
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-700'
                  : isBoom
                    ? 'bg-rose-100 border-rose-400 text-rose-600'
                    : activeCell === idx
                      ? 'bg-sky-100 border-sky-400'
                      : 'bg-slate-100 border-slate-200 hover:bg-emerald-50'
              }`}
            >
              {isSafe ? '🌿' : isBoom ? '💥' : '?'}
            </button>
          );
        })}
      </div>

      {activeCell !== null && (
        <div className="p-3 rounded-2xl bg-[#E8FBF0] border border-[#A8F0C6] space-y-2">
          <p className="text-xs font-bold text-slate-800">{MINE_QUESTIONS[activeCell % MINE_QUESTIONS.length].q}</p>
          <div className="flex justify-center gap-2">
            {MINE_QUESTIONS[activeCell % MINE_QUESTIONS.length].opts.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => answerCell(idx)}
                className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-xs font-bold hover:bg-emerald-500 hover:text-white transition"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 2. GHÉP CẶP */
function MatchPairsGame({ onWin }) {
  const deck = useMemo(() => {
    const sub = VOCAB_PAIRS.slice(0, 4);
    const cards = [
      ...sub.map((p, i) => ({ id: `jp-${i}`, pairId: i, text: p.jp, sub: p.reading })),
      ...sub.map((p, i) => ({ id: `vi-${i}`, pairId: i, text: p.vi, sub: 'Nghĩa Việt' })),
    ];
    return cards.sort((a, b) => a.id.localeCompare(b.id));
  }, []);

  const [selected, setSelected] = useState([]);
  const [matched, setMatched] = useState([]);

  function pickCard(card) {
    if (matched.includes(card.pairId) || selected.some((s) => s.id === card.id)) return;
    const next = [...selected, card];
    setSelected(next);
    if (next.length === 2) {
      if (next[0].pairId === next[1].pairId && next[0].id !== next[1].id) {
        const nextMatched = [...matched, next[0].pairId];
        setMatched(nextMatched);
        setSelected([]);
        if (nextMatched.length === 4) setTimeout(onWin, 250);
      } else {
        setTimeout(() => setSelected([]), 450);
      }
    }
  }

  return (
    <div className="space-y-3 text-center">
      <h4 className="font-bold text-sm text-sky-700">🃏 Ghép 4 cặp Việt – Nhật ({matched.length}/4)</h4>
      <div className="grid grid-cols-4 gap-2">
        {deck.map((card) => {
          const isMatched = matched.includes(card.pairId);
          const isPicked = selected.some((s) => s.id === card.id);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => pickCard(card)}
              className={`p-2.5 rounded-xl border-2 text-center transition ${
                isMatched
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-700 opacity-60'
                  : isPicked
                    ? 'bg-sky-100 border-sky-500 text-sky-800 scale-105'
                    : 'bg-white border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="font-bold text-sm">{card.text}</div>
              <div className="text-[10px] text-slate-400">{card.sub}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 3. TÌM TỪ */
function WordSearchGame({ onWin }) {
  const targets = VOCAB_PAIRS.slice(0, 3);
  const gridChars = ['木', '水', '火', '金', '山', '川', '花', '犬', '猫', '月', '日', '人'];
  const [found, setFound] = useState([]);

  function pickChar(ch) {
    if (targets.some((t) => t.jp === ch) && !found.includes(ch)) {
      const next = [...found, ch];
      setFound(next);
      if (next.length === targets.length) setTimeout(onWin, 200);
    }
  }

  return (
    <div className="space-y-3 text-center">
      <h4 className="font-bold text-sm text-amber-700">
        🔍 Tìm các chữ có nghĩa: {targets.map((t) => `${t.vi}`).join(' · ')} ({found.length}/3)
      </h4>
      <div className="grid grid-cols-4 gap-2 max-w-[260px] mx-auto">
        {gridChars.map((ch) => {
          const isFound = found.includes(ch);
          return (
            <button
              key={ch}
              type="button"
              onClick={() => pickChar(ch)}
              className={`h-12 rounded-xl font-jp text-xl font-bold border-2 transition ${
                isFound
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-700'
                  : 'bg-white border-slate-200 hover:border-amber-400'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 4. MÁY GẮP THÚ MOCHI */
function ClawMachineGame({ onWin }) {
  const toys = [
    { jp: '水', vi: 'Nước', emoji: '🧸' },
    { jp: '山', vi: 'Núi', emoji: '🐰' },
    { jp: '花', vi: 'Hoa', emoji: '🐱' },
    { jp: '月', vi: 'Mặt trăng', emoji: '🐶' },
  ];
  const [targetIdx] = useState(2); // "Hoa" -> 花
  const [clawPos, setClawPos] = useState(0);
  const [dropping, setDropping] = useState(false);
  const [feedback, setFeedback] = useState('');

  function dropClaw() {
    if (dropping) return;
    setDropping(true);
    setTimeout(() => {
      setDropping(false);
      if (clawPos === targetIdx) {
        onWin();
      } else {
        setFeedback(`Gắp nhầm ${toys[clawPos].jp} (${toys[clawPos].vi}) rồi! Thử lại nhé.`);
      }
    }, 550);
  }

  return (
    <div className="space-y-3 text-center">
      <div className="bg-slate-900 text-emerald-300 rounded-xl py-2 px-4 text-xs font-bold inline-flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5" />
        MÀN HÌNH LED: Hãy gắp từ có nghĩa &ldquo;{toys[targetIdx].vi}&rdquo;!
      </div>

      <div className="relative bg-gradient-to-b from-sky-50 to-emerald-50 border-2 border-sky-200 rounded-2xl p-4 pt-12">
        {/* Tay gắp */}
        <div
          className="absolute top-2 transition-all duration-200 flex flex-col items-center"
          style={{ left: `calc(${clawPos * 25 + 12.5}% - 14px)` }}
        >
          <div className={`w-1 bg-slate-500 transition-all duration-300 ${dropping ? 'h-12' : 'h-4'}`} />
          <div className="text-xl leading-none">🪝</div>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-4">
          {toys.map((toy, idx) => (
            <div
              key={toy.jp}
              className={`p-2 rounded-xl border-2 bg-white transition ${
                clawPos === idx ? 'border-emerald-400 shadow-sm' : 'border-slate-200'
              }`}
            >
              <div className="text-2xl">{toy.emoji}</div>
              <div className="font-jp font-black text-base text-slate-800">{toy.jp}</div>
            </div>
          ))}
        </div>
      </div>

      {feedback && <p className="text-xs font-semibold text-rose-600">{feedback}</p>}

      <div className="flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setClawPos((p) => Math.max(0, p - 1))}
          className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-xs hover:bg-slate-200"
        >
          ⬅️ Trái
        </button>
        <button
          type="button"
          onClick={dropClaw}
          className="px-5 py-2 rounded-xl gradient-brand text-white font-bold text-xs shadow"
        >
          ⬇️ THẢ GẮP
        </button>
        <button
          type="button"
          onClick={() => setClawPos((p) => Math.min(3, p + 1))}
          className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-xs hover:bg-slate-200"
        >
          Phải ➡️
        </button>
      </div>
    </div>
  );
}
