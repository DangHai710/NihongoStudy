'use client';

import React, { useMemo, useState } from 'react';
import { ArrowLeft, Bomb, Gamepad2, Grid2X2, Search, Sparkles } from 'lucide-react';
import { learningApi } from '@/services/api';

const JLPT_MINIGAME_BANK = {
  N5: [
    { jp: '水', reading: 'みず', vi: 'Nước' },
    { jp: '火', reading: 'ひ', vi: 'Lửa' },
    { jp: '山', reading: 'やま', vi: 'Núi' },
    { jp: '川', reading: 'かわ', vi: 'Sông' },
    { jp: '花', reading: 'はな', vi: 'Hoa' },
    { jp: '月', reading: 'つき', vi: 'Mặt trăng' },
    { jp: '木', reading: 'き', vi: 'Cây' },
    { jp: '人', reading: 'ひと', vi: 'Người' },
  ],
  N4: [
    { jp: '経験', reading: 'けいけん', vi: 'Kinh nghiệm' },
    { jp: '約束', reading: 'やくそく', vi: 'Lời hứa' },
    { jp: '準備', reading: 'じゅんび', vi: 'Chuẩn bị' },
    { jp: '特別', reading: 'とくべつ', vi: 'Đặc biệt' },
    { jp: '必要', reading: 'ひつよう', vi: 'Cần thiết' },
    { jp: '安心', reading: 'あんしん', vi: 'An tâm' },
  ],
  N3: [
    { jp: '努力', reading: 'どりょく', vi: 'Nỗ lực' },
    { jp: '影響', reading: 'えいきょう', vi: 'Ảnh hưởng' },
    { jp: '解決', reading: 'かいけつ', vi: 'Giải quyết' },
    { jp: '自然', reading: 'しぜん', vi: 'Tự nhiên' },
    { jp: '表現', reading: 'ひょうげん', vi: 'Biểu hiện' },
    { jp: '成功', reading: 'せいこう', vi: 'Thành công' },
  ],
  N2: [
    { jp: '把握', reading: 'はあく', vi: 'Nắm bắt' },
    { jp: '慎重', reading: 'しんちょう', vi: 'Thận trọng' },
    { jp: '維持', reading: 'いじ', vi: 'Duy trì' },
    { jp: '検討', reading: 'けんとう', vi: 'Xem xét' },
    { jp: '状況', reading: 'じょうきょう', vi: 'Tình huống' },
    { jp: '傾向', reading: 'けいこう', vi: 'Khuynh hướng' },
  ],
  N1: [
    { jp: '網羅', reading: 'もうら', vi: 'Bao quát' },
    { jp: '顕著', reading: 'けんちょ', vi: 'Rõ rệt' },
    { jp: '憂鬱', reading: 'ゆううつ', vi: 'U sầu' },
    { jp: '克服', reading: 'こくふく', vi: 'Khắc phục' },
    { jp: '矛盾', reading: 'むじゅん', vi: 'Mâu thuẫn' },
    { jp: '妥協', reading: 'だきょう', vi: 'Thỏa hiệp' },
  ],
};

function getVocabForLevel(jlptLevel = 'N5') {
  return JLPT_MINIGAME_BANK[jlptLevel] || JLPT_MINIGAME_BANK.N5;
}

/**
 * 4 Mini Games hồi sinh / giải trí khi thua Level hoặc thua Bài thi Test
 * mode: 'revive' (thua level -> hồi sinh chơi lại) | 'fun' (thua bài thi -> giải trí ôn từ +15 XP)
 */
export function ReviveMiniGames({ jlptLevel = 'N5', mode = 'revive', onRevived, onExit }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [wonMessage, setWonMessage] = useState('');
  const vocabList = useMemo(() => getVocabForLevel(jlptLevel), [jlptLevel]);

  async function handleWinGame(title) {
    if (typeof window !== 'undefined' && localStorage.getItem('nihongo_token')) {
      try {
        await learningApi.rewardMinigame(15);
      } catch {}
    }
    setWonMessage(
      mode === 'revive'
        ? `🎉 Tuyệt vời! Bạn đã thắng ${title} (${jlptLevel}) · +15 XP và được hồi sinh!`
        : `🎉 Xuất sắc! Bạn đã hoàn thành ${title} (${jlptLevel}) · Nhận +15 XP thư giãn!`
    );
  }

  if (wonMessage) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="text-5xl animate-bounce">🐼✨</div>
        <h3 className="text-lg font-black text-emerald-700">{wonMessage}</h3>
        <p className="text-xs text-slate-500">
          {mode === 'revive'
            ? 'Mochi đã tiếp thêm năng lượng để bạn chinh phục lại chặng này!'
            : 'Bạn đã ôn lại được nhiều từ vựng mới, tinh thần thoải mái hơn rồi nhé!'}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {onRevived && (
            <button
              type="button"
              onClick={onRevived}
              className="gradient-brand text-white font-bold text-sm px-6 py-2.5 rounded-2xl shadow-md hover:opacity-95"
            >
              {mode === 'revive' ? '🔄 Chơi lại Level ngay' : '🎮 Chơi thêm game khác'}
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="bg-slate-100 text-slate-600 font-bold text-sm px-4 py-2.5 rounded-2xl hover:bg-slate-200"
          >
            {mode === 'revive' ? 'Về bản đồ' : 'Đóng'}
          </button>
        </div>
      </div>
    );
  }

  if (!selectedGame) {
    const games = [
      {
        id: 'minesweeper',
        icon: Bomb,
        emoji: '💣',
        title: 'Dò mìn Tiếng Nhật',
        desc: `Mở 5 ô an toàn (lưới 4×4) bằng câu hỏi ${jlptLevel}`,
        color: 'from-emerald-50 to-teal-50 border-emerald-200',
      },
      {
        id: 'match',
        icon: Grid2X2,
        emoji: '🃏',
        title: 'Ghép cặp Việt – Nhật',
        desc: `Lật thẻ ghép đúng 6 cặp từ vựng ${jlptLevel}`,
        color: 'from-sky-50 to-blue-50 border-sky-200',
      },
      {
        id: 'wordsearch',
        icon: Search,
        emoji: '🔍',
        title: 'Tìm từ ẩn giấu',
        desc: `Tìm 4 từ ${jlptLevel} trong bảng chữ xáo trộn`,
        color: 'from-amber-50 to-yellow-50 border-amber-200',
      },
      {
        id: 'claw',
        icon: Gamepad2,
        emoji: '🕹️',
        title: 'Máy gắp thú Mochi',
        desc: `Điều khiển cần gắp đúng thú mang từ ${jlptLevel}`,
        color: 'from-violet-50 to-purple-50 border-violet-200',
      },
    ];

    return (
      <div className="space-y-4">
        <div className="text-center space-y-1">
          <div className="text-4xl">🐼🎮</div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white">
            {mode === 'revive'
              ? 'Hết mạng rồi! Chơi Mini Game để hồi sinh nhé'
              : `Đừng buồn! Chơi Mini Game ${jlptLevel} cho vui vẻ & ôn từ nhé`}
          </h3>
          <p className="text-xs text-slate-500">
            Chọn 1 trong 4 trò chơi bên dưới (cấp độ <strong>{jlptLevel}</strong>) để nhận <strong>+15 XP</strong>
          </p>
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
          <button
            type="button"
            onClick={onExit}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 underline"
          >
            {mode === 'revive' ? 'Để sau — Quay lại cây học' : 'Đóng'}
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

      {selectedGame === 'minesweeper' && (
        <MinesweeperGame vocabList={vocabList} onWin={() => handleWinGame('Dò mìn')} />
      )}
      {selectedGame === 'match' && (
        <MatchPairsGame vocabList={vocabList} onWin={() => handleWinGame('Ghép cặp Việt–Nhật')} />
      )}
      {selectedGame === 'wordsearch' && (
        <WordSearchGame vocabList={vocabList} onWin={() => handleWinGame('Tìm từ ẩn giấu')} />
      )}
      {selectedGame === 'claw' && (
        <ClawMachineGame vocabList={vocabList} onWin={() => handleWinGame('Máy gắp thú Mochi')} />
      )}
    </div>
  );
}

/* 1. DÒ MÌN (Lưới 4x4, mở 5 ô an toàn) */
function MinesweeperGame({ vocabList, onWin }) {
  const [safeCells, setSafeCells] = useState([]);
  const [boomCells, setBoomCells] = useState([]);
  const [activeCell, setActiveCell] = useState(null);

  const cells = Array.from({ length: 16 }, (_, i) => i);

  const activeVocab = activeCell !== null ? vocabList[activeCell % vocabList.length] : null;
  const wrongVocab =
    activeCell !== null ? vocabList[(activeCell + 1) % vocabList.length] : null;
  const options = useMemo(() => {
    if (!activeVocab || !wrongVocab) return [];
    return activeCell % 2 === 0
      ? [
          { label: activeVocab.vi, correct: true },
          { label: wrongVocab.vi, correct: false },
        ]
      : [
          { label: wrongVocab.vi, correct: false },
          { label: activeVocab.vi, correct: true },
        ];
  }, [activeCell, activeVocab, wrongVocab]);

  function answerCell(isCorrect) {
    if (isCorrect) {
      const next = [...safeCells, activeCell];
      setSafeCells(next);
      setActiveCell(null);
      if (next.length >= 5) setTimeout(onWin, 200);
    } else {
      setBoomCells((prev) => [...prev, activeCell]);
      setActiveCell(null);
    }
  }

  return (
    <div className="space-y-3 text-center">
      <h4 className="font-bold text-sm text-emerald-700">
        💣 Dò mìn: Mở 5 ô an toàn ({safeCells.length}/5) · Tránh 💥 ({boomCells.length})
      </h4>

      <div className="grid grid-cols-4 gap-2 max-w-[260px] mx-auto">
        {cells.map((idx) => {
          const isSafe = safeCells.includes(idx);
          const isBoom = boomCells.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              disabled={isSafe || isBoom}
              onClick={() => setActiveCell(idx)}
              className={`h-12 rounded-xl font-bold text-base border-2 transition ${
                isSafe
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-700'
                  : isBoom
                    ? 'bg-rose-100 border-rose-400 text-rose-600'
                    : activeCell === idx
                      ? 'bg-sky-100 border-sky-400 scale-105'
                      : 'bg-slate-100 border-slate-200 hover:bg-emerald-50'
              }`}
            >
              {isSafe ? '🌿' : isBoom ? '💥' : '?'}
            </button>
          );
        })}
      </div>

      {activeVocab && (
        <div className="p-3.5 rounded-2xl bg-[#E8FBF0] border border-[#A8F0C6] space-y-2">
          <p className="text-xs font-bold text-slate-800">
            「<span className="font-jp text-sm">{activeVocab.jp}</span>」({activeVocab.reading}) có nghĩa là gì?
          </p>
          <div className="flex justify-center gap-2">
            {options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => answerCell(opt.correct)}
                className="px-4 py-2 rounded-xl bg-white border border-emerald-300 text-xs font-bold hover:bg-emerald-500 hover:text-white transition"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 2. GHÉP CẶP VIỆT - NHẬT (6 cặp = 12 thẻ) */
function MatchPairsGame({ vocabList, onWin }) {
  const deck = useMemo(() => {
    const sub = vocabList.slice(0, 6);
    const cards = [
      ...sub.map((p, i) => ({ id: `jp-${i}`, pairId: i, text: p.jp, sub: p.reading })),
      ...sub.map((p, i) => ({ id: `vi-${i}`, pairId: i, text: p.vi, sub: 'Nghĩa Việt' })),
    ];
    return cards.sort((a, b) => a.id.localeCompare(b.id));
  }, [vocabList]);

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
        if (nextMatched.length === 6) setTimeout(onWin, 250);
      } else {
        setTimeout(() => setSelected([]), 450);
      }
    }
  }

  return (
    <div className="space-y-3 text-center">
      <h4 className="font-bold text-sm text-sky-700">
        🃏 Ghép 6 cặp Việt – Nhật ({matched.length}/6)
      </h4>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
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
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-700 opacity-55'
                  : isPicked
                    ? 'bg-sky-100 border-sky-500 text-sky-800 scale-105'
                    : 'bg-white border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="font-jp font-bold text-xs sm:text-sm">{card.text}</div>
              <div className="text-[10px] text-slate-400">{card.sub}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 3. TÌM TỪ TRONG BẢNG XÁO TRỘN */
function WordSearchGame({ vocabList, onWin }) {
  const targets = useMemo(() => vocabList.slice(0, 4), [vocabList]);
  const distractors = ['時', '間', '空', '海', '雨', '風', '車', '駅', '本', '犬', '猫', '鳥'];

  const gridWords = useMemo(() => {
    const combined = [
      ...targets.map((t) => t.jp),
      ...distractors.filter((d) => !targets.some((t) => t.jp === d)).slice(0, 8),
    ];
    return combined.sort((a, b) => a.localeCompare(b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targets]);

  const [found, setFound] = useState([]);

  function pickWord(w) {
    if (targets.some((t) => t.jp === w) && !found.includes(w)) {
      const next = [...found, w];
      setFound(next);
      if (next.length === targets.length) setTimeout(onWin, 220);
    }
  }

  return (
    <div className="space-y-3 text-center">
      <h4 className="font-bold text-sm text-amber-700">
        🔍 Chọn 4 từ có nghĩa: {targets.map((t) => t.vi).join(' · ')} ({found.length}/4)
      </h4>
      <div className="grid grid-cols-4 gap-2 max-w-[300px] mx-auto">
        {gridWords.map((w) => {
          const isFound = found.includes(w);
          return (
            <button
              key={w}
              type="button"
              onClick={() => pickWord(w)}
              className={`h-12 rounded-xl font-jp text-base font-bold border-2 transition ${
                isFound
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-700'
                  : 'bg-white border-slate-200 hover:border-amber-400'
              }`}
            >
              {w}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 4. MÁY GẮP THÚ MOCHI (5 thú, gắp đúng 2 lượt là thắng) */
function ClawMachineGame({ vocabList, onWin }) {
  const emojis = ['🧸', '🐰', '🐱', '🐶', '🦊'];
  const toys = useMemo(
    () =>
      vocabList.slice(0, 5).map((v, idx) => ({
        ...v,
        emoji: emojis[idx % emojis.length],
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vocabList]
  );

  const [round, setRound] = useState(0); // cần gắp đúng 2 vòng (0 -> 1 -> win)
  const targetIdx = round === 0 ? 2 : 4;
  const [clawPos, setClawPos] = useState(0);
  const [dropping, setDropping] = useState(false);
  const [feedback, setFeedback] = useState('');

  function dropClaw() {
    if (dropping) return;
    setDropping(true);
    setFeedback('');
    setTimeout(() => {
      setDropping(false);
      if (clawPos === targetIdx) {
        if (round === 0) {
          setRound(1);
          setFeedback(`✅ Tuyệt vời! Gắp đúng "${toys[targetIdx].jp}" rồi — thêm 1 con nữa nào!`);
        } else {
          onWin();
        }
      } else {
        setFeedback(`Gắp nhầm ${toys[clawPos].jp} (${toys[clawPos].vi}) rồi! Thử lại nhé.`);
      }
    }, 500);
  }

  return (
    <div className="space-y-3 text-center">
      <div className="bg-slate-900 text-emerald-300 rounded-xl py-2 px-4 text-xs font-bold inline-flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5" />
        LED ({round + 1}/2): Hãy gắp thú có nghĩa &ldquo;{toys[targetIdx]?.vi}&rdquo;!
      </div>

      <div className="relative bg-gradient-to-b from-sky-50 to-emerald-50 border-2 border-sky-200 rounded-2xl p-3 pt-12">
        {/* Tay gắp */}
        <div
          className="absolute top-2 transition-all duration-200 flex flex-col items-center"
          style={{ left: `calc(${clawPos * 20 + 10}% - 12px)` }}
        >
          <div className={`w-1 bg-slate-500 transition-all duration-300 ${dropping ? 'h-12' : 'h-4'}`} />
          <div className="text-xl leading-none">🪝</div>
        </div>

        <div className="grid grid-cols-5 gap-1.5 pt-4">
          {toys.map((toy, idx) => (
            <div
              key={toy.jp}
              className={`p-2 rounded-xl border-2 bg-white transition ${
                clawPos === idx ? 'border-emerald-400 shadow-sm scale-105' : 'border-slate-200'
              }`}
            >
              <div className="text-2xl">{toy.emoji}</div>
              <div className="font-jp font-black text-xs text-slate-800 truncate">{toy.jp}</div>
            </div>
          ))}
        </div>
      </div>

      {feedback && (
        <p className={`text-xs font-semibold ${feedback.startsWith('✅') ? 'text-emerald-600' : 'text-rose-600'}`}>
          {feedback}
        </p>
      )}

      <div className="flex justify-center items-center gap-2">
        <span className="text-xl" title="Mochi đang điều khiển">🐼</span>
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
          onClick={() => setClawPos((p) => Math.min(4, p + 1))}
          className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-xs hover:bg-slate-200"
        >
          Phải ➡️
        </button>
      </div>
    </div>
  );
}
