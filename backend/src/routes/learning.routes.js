const express = require('express');
const prisma = require('../config/prisma');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

function parseOptions(options) {
  try {
    return JSON.parse(options);
  } catch {
    return [];
  }
}

function getQuestionCountForLevel(levelId) {
  if (levelId % 20 === 0) return 10; // Boss level: 10 câu
  if (levelId <= 200) return 5; // N5 / Starter: 5 câu
  if (levelId <= 400) return 6; // N4: 6 câu
  if (levelId <= 600) return 8; // N3: 8 câu
  if (levelId <= 800) return 9; // N2: 9 câu
  return 10; // N1: 10 câu
}

function getJlptForLevel(levelId) {
  if (levelId <= 200) return 'N5';
  if (levelId <= 400) return 'N4';
  if (levelId <= 600) return 'N3';
  if (levelId <= 800) return 'N2';
  return 'N1';
}

const FALLBACK_BANK = {
  N5: [
    { type: 'vocab', word: '大きい', reading: 'おおきい', meaning: 'To lớn', prompt: 'Nghĩa của từ 大きい là gì?', options: ['Nhỏ bé', 'To lớn', 'Nhanh', 'Chậm'], answer: 1, explanation: '大きい (おおきい) có nghĩa là to lớn.' },
    { type: 'vocab', word: '水', reading: 'みず', meaning: 'Nước', prompt: 'Chữ 水 đọc là gì?', options: ['みず', 'ひ', 'き', 'かぜ'], answer: 0, explanation: '水 (みず) nghĩa là nước.' },
    { type: 'vocab', word: '食べる', reading: 'たべる', meaning: 'Ăn', prompt: 'Động từ 食べる có nghĩa là gì?', options: ['Uống', 'Ngủ', 'Ăn', 'Đi'], answer: 2, explanation: '食べる (たべる) là động từ nhóm II nghĩa là ăn.' },
    { type: 'vocab', word: '先生', reading: 'せんせい', meaning: 'Giáo viên', prompt: 'Từ 先生 dùng để chỉ ai?', options: ['Học sinh', 'Bác sĩ', 'Giáo viên', 'Nhân viên'], answer: 2, explanation: '先生 (せんせい) nghĩa là thầy/cô giáo.' },
    { type: 'vocab', word: '学校', reading: 'がっこう', meaning: 'Trường học', prompt: 'Nghĩa của 学校 là gì?', options: ['Bệnh viện', 'Trường học', 'Thư viện', 'Nhà ga'], answer: 1, explanation: '学校 (がっこう) nghĩa là trường học.' },
    { type: 'vocab', word: '電話', reading: 'でんわ', meaning: 'Điện thoại', prompt: 'Chọn nghĩa đúng của 電話:', options: ['Điện thoại', 'Đồng hồ', 'Máy ảnh', 'Ti vi'], answer: 0, explanation: '電話 (でんわ) là điện thoại.' },
  ],
  N4: [
    { type: 'vocab', word: '経験', reading: 'けいけん', meaning: 'Kinh nghiệm', prompt: 'Nghĩa của từ 経験 là gì?', options: ['Kinh nghiệm', 'Kế hoạch', 'Kết quả', 'Kiểm tra'], answer: 0, explanation: '経験 (けいけん) nghĩa là kinh nghiệm.' },
    { type: 'vocab', word: '約束', reading: 'やくそく', meaning: 'Lời hứa', prompt: 'Chọn nghĩa đúng của 約束:', options: ['Xin lỗi', 'Cảm ơn', 'Lời hứa', 'Chuẩn bị'], answer: 2, explanation: '約束 (やくそく) nghĩa là lời hứa / cuộc hẹn.' },
    { type: 'vocab', word: '図書館', reading: 'としょかん', meaning: 'Thư viện', prompt: 'Cách đọc đúng của 図書館 là gì?', options: ['としょかん', 'としょうかん', 'ずしょかん', 'とうしょかん'], answer: 0, explanation: '図書館 đọc là としょかん (Thư viện).' },
    { type: 'vocab', word: '特別', reading: 'とくべつ', meaning: 'Đặc biệt', prompt: 'Nghĩa của 特別 là gì?', options: ['Bình thường', 'Đặc biệt', 'Quan trọng', 'An toàn'], answer: 1, explanation: '特別 (とくべつ) nghĩa là đặc biệt.' },
    { type: 'vocab', word: '準備', reading: 'じゅんび', meaning: 'Chuẩn bị', prompt: 'Từ 準備 có nghĩa là gì?', options: ['Chuẩn bị', 'Kết thúc', 'Luyện tập', 'Giải thích'], answer: 0, explanation: '準備 (じゅんび) nghĩa là chuẩn bị.' },
    { type: 'vocab', word: '必要', reading: 'ひつよう', meaning: 'Cần thiết', prompt: 'Chọn nghĩa đúng của 必要:', options: ['Quan trọng', 'Cần thiết', 'Nguy hiểm', 'Thú vị'], answer: 1, explanation: '必要 (ひつよう) là tính từ đuôi な nghĩa là cần thiết.' },
  ],
  N3: [
    { type: 'vocab', word: '影響', reading: 'えいきょう', meaning: 'Ảnh hưởng', prompt: 'Nghĩa của 影響 là gì?', options: ['Ảnh hưởng', 'Ấn tượng', 'Ý kiến', 'Ứng dụng'], answer: 0, explanation: '影響 (えいきょう) nghĩa là ảnh hưởng.' },
    { type: 'vocab', word: '努力', reading: 'どりょく', meaning: 'Nỗ lực', prompt: 'Cách đọc đúng của 努力:', options: ['どりょく', 'どうりょく', 'ぬりょく', 'とりょく'], answer: 0, explanation: '努力 (どりょく) nghĩa là sự nỗ lực.' },
    { type: 'vocab', word: '解決', reading: 'かいけつ', meaning: 'Giải quyết', prompt: 'Nghĩa của 解決 là gì?', options: ['Giải thích', 'Giải quyết', 'Giải phóng', 'Giải trí'], answer: 1, explanation: '解決 (かいけつ) nghĩa là giải quyết.' },
    { type: 'vocab', word: '自然', reading: 'しぜん', meaning: 'Tự nhiên', prompt: 'Từ 自然 có nghĩa là gì?', options: ['Tự nhiên', 'Tự do', 'Tự tin', 'Tự hào'], answer: 0, explanation: '自然 (しぜん) nghĩa là thiên nhiên, tự nhiên.' },
  ],
  N2: [
    { type: 'vocab', word: '把握', reading: 'はあく', meaning: 'Nắm bắt', prompt: 'Nghĩa của 把握 là gì?', options: ['Nắm bắt', 'Từ bỏ', 'Phê bình', 'Đề xuất'], answer: 0, explanation: '把握 (はあく) nghĩa là nắm bắt rõ.' },
    { type: 'vocab', word: '慎重', reading: 'しんちょう', meaning: 'Thận trọng', prompt: 'Cách đọc đúng của 慎重:', options: ['しんちょう', 'しんじゅう', 'じんちょう', 'ちんちょう'], answer: 0, explanation: '慎重 (しんちょう) nghĩa là thận trọng.' },
    { type: 'vocab', word: '維持', reading: 'いじ', meaning: 'Duy trì', prompt: 'Nghĩa của 維持 là gì?', options: ['Duy trì', 'Di chuyển', 'Dự đoán', 'Duyệt'], answer: 0, explanation: '維持 (いじ) nghĩa là duy trì.' },
  ],
  N1: [
    { type: 'vocab', word: '網羅', reading: 'もうら', meaning: 'Bao quát', prompt: 'Nghĩa của 網羅 là gì?', options: ['Bao quát toàn diện', 'Lược bỏ', 'Phản bác', 'Ngẫu nhiên'], answer: 0, explanation: '網羅 (もうら) nghĩa là bao quát toàn bộ.' },
    { type: 'vocab', word: '顕著', reading: 'けんちょ', meaning: 'Rõ rệt', prompt: 'Nghĩa của 顕著 là gì?', options: ['Rõ rệt, nổi bật', 'Khiêm tốn', 'Mơ hồ', 'Khẩn cấp'], answer: 0, explanation: '顕著 (けんちょ) nghĩa là rõ rệt, nổi bật.' },
    { type: 'vocab', word: '憂鬱', reading: 'ゆううつ', meaning: 'U sầu', prompt: 'Cách đọc đúng của 憂鬱:', options: ['ゆううつ', 'よううつ', 'ゆうう', 'いゅうつ'], answer: 0, explanation: '憂鬱 (ゆううつ) nghĩa là u sầu, buồn bã.' },
  ],
};

router.get('/tree', requireAuth, async (req, res, next) => {
  try {
    const current = Math.min(1000, Math.max(1, req.user.currentLevel));
    const [levels, progressRows] = await Promise.all([
      prisma.learningLevel.findMany({
        orderBy: { id: 'asc' },
        select: { id: true, jlpt: true, title: true },
      }),
      prisma.userLevelProgress.findMany({ where: { userId: req.user.id } }),
    ]);

    const progress = new Map(progressRows.map((row) => [row.levelId, row]));

    // Nếu DB chưa seed đủ 1000 level, tự sinh danh sách 1000 node từ cấu trúc chuẩn
    const allLevels =
      levels.length > 0
        ? levels
        : Array.from({ length: 1000 }, (_, i) => {
            const id = i + 1;
            return {
              id,
              jlpt: getJlptForLevel(id),
              title: id % 20 === 0 ? `Boss Level ${id}` : `Bài học ${id}`,
            };
          });

    res.json({
      levels: allLevels.map((level) => ({
        ...level,
        status: progress.get(level.id)?.completed
          ? 'completed'
          : level.id === current
            ? 'current'
            : level.id < current
              ? 'available'
              : 'locked',
        bestScore: progress.get(level.id)?.bestScore || 0,
      })),
      currentLevel: current,
      completedCount: progressRows.filter((row) => row.completed).length,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Lấy bộ 5–10 câu hỏi cho 1 level (tùy độ khó N5 -> N1 & Boss level)
 */
router.get('/levels/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 1000) {
      return res.status(400).json({ error: 'Level phải nằm trong khoảng 1–1000.' });
    }

    const jlpt = getJlptForLevel(id);
    const targetCount = getQuestionCountForLevel(id);

    const [level, directQuestions, progress] = await Promise.all([
      prisma.learningLevel.findUnique({ where: { id } }),
      prisma.learningQuestion.findMany({ where: { levelId: id } }),
      prisma.userLevelProgress.findUnique({
        where: { userId_levelId: { userId: req.user.id, levelId: id } },
      }),
    ]);

    let pool = directQuestions.map((q) => ({
      id: q.id,
      type: q.type,
      word: q.word,
      reading: q.reading,
      meaning: q.meaning,
      example: q.example,
      exampleTranslation: q.exampleTranslation,
      question: q.prompt,
      options: parseOptions(q.options),
      answer: q.answer,
      explanation: q.explanation,
    }));

    // Nếu level hiện có ít hơn targetCount câu, lấy thêm câu cùng cấp JLPT hoặc fallback bank
    if (pool.length < targetCount) {
      const extraRows = await prisma.learningQuestion.findMany({
        where: { level: { jlpt } },
        take: targetCount * 2,
      });
      const existingIds = new Set(pool.map((p) => p.id));
      for (const q of extraRows) {
        if (pool.length >= targetCount) break;
        if (!existingIds.has(q.id)) {
          existingIds.add(q.id);
          pool.push({
            id: q.id,
            type: q.type,
            word: q.word,
            reading: q.reading,
            meaning: q.meaning,
            example: q.example,
            exampleTranslation: q.exampleTranslation,
            question: q.prompt,
            options: parseOptions(q.options),
            answer: q.answer,
            explanation: q.explanation,
          });
        }
      }
    }

    if (pool.length < targetCount) {
      const bank = FALLBACK_BANK[jlpt] || FALLBACK_BANK.N5;
      let i = 0;
      while (pool.length < targetCount) {
        const item = bank[i % bank.length];
        pool.push({
          id: `fallback-${id}-${i}`,
          ...item,
          question: item.prompt,
        });
        i++;
      }
    }

    const questions = pool.slice(0, targetCount);

    res.json({
      level: {
        id,
        jlpt: level?.jlpt || jlpt,
        title: level?.title || (id % 20 === 0 ? `Boss Level ${id}` : `Chặng ${id} (${jlpt})`),
        isBoss: id % 20 === 0,
        questionCount: questions.length,
        progress: progress
          ? { completed: progress.completed, bestScore: progress.bestScore, attempts: progress.attempts }
          : null,
        challenge: questions[0], // Tương thích ngược
        questions,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Hoàn thành phiên chơi 5–10 câu cho 1 level
 */
router.post('/levels/:id/complete', requireAuth, async (req, res, next) => {
  try {
    const levelId = Number(req.params.id);
    const { correctCount = 0, totalCount = 5, passed = false } = req.body;
    if (!Number.isInteger(levelId) || levelId < 1 || levelId > 1000) {
      return res.status(400).json({ error: 'Level không hợp lệ.' });
    }

    const score = Math.round((Number(correctCount) / Math.max(1, Number(totalCount))) * 100);
    const existing = await prisma.userLevelProgress.findUnique({
      where: { userId_levelId: { userId: req.user.id, levelId } },
    });

    const completed = Boolean(existing?.completed || passed);
    const bestScore = Math.max(existing?.bestScore || 0, score);
    const xpEarned = passed ? (existing?.completed ? 5 : 25) : 0;

    let nextLevel = null;
    await prisma.$transaction(async (tx) => {
      // Chỉ lưu vào UserLevelProgress nếu LearningLevel có tồn tại trong DB
      const levelExists = await tx.learningLevel.findUnique({ where: { id: levelId } });
      if (levelExists) {
        await tx.userLevelProgress.upsert({
          where: { userId_levelId: { userId: req.user.id, levelId } },
          update: {
            completed,
            bestScore,
            attempts: { increment: 1 },
            ...(completed && !existing?.completed ? { completedAt: new Date() } : {}),
          },
          create: {
            userId: req.user.id,
            levelId,
            completed,
            bestScore,
            attempts: 1,
            ...(completed ? { completedAt: new Date() } : {}),
          },
        });
      }

      if (passed) {
        const shouldAdvance = levelId >= req.user.currentLevel && levelId < 1000;
        if (shouldAdvance) nextLevel = levelId + 1;
        await tx.user.update({
          where: { id: req.user.id },
          data: {
            ...(shouldAdvance ? { currentLevel: levelId + 1 } : {}),
            xp: { increment: xpEarned },
          },
        });
      }
    });

    res.json({
      passed,
      score,
      xpEarned,
      nextLevel,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Cộng XP thưởng khi người dùng thắng Mini Game hồi sinh
 */
router.post('/minigame/reward', requireAuth, async (req, res, next) => {
  try {
    const xp = Math.min(30, Math.max(5, Number(req.body?.xp) || 15));
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { xp: { increment: xp } },
      select: { xp: true },
    });
    res.json({ xpEarned: xp, totalXp: updated.xp });
  } catch (error) {
    next(error);
  }
});

router.get('/dictionary', requireAuth, async (req, res, next) => {
  try {
    const jlpt = String(req.query.jlpt || 'ALL').toUpperCase();
    const search = String(req.query.q || '').trim().toLowerCase();

    const rows = await prisma.learningQuestion.findMany({
      where: jlpt !== 'ALL' ? { level: { jlpt } } : undefined,
      take: 80,
      select: {
        id: true,
        word: true,
        reading: true,
        meaning: true,
        example: true,
        exampleTranslation: true,
        level: { select: { jlpt: true } },
      },
    });

    let items = rows.map((r) => ({
      id: r.id,
      word: r.word,
      reading: r.reading,
      meaning: r.meaning,
      example: r.example,
      exampleTranslation: r.exampleTranslation,
      jlpt: r.level.jlpt,
    }));

    if (items.length === 0) {
      const levels = jlpt === 'ALL' ? ['N5', 'N4', 'N3', 'N2', 'N1'] : [jlpt];
      items = levels.flatMap((lvl) =>
        (FALLBACK_BANK[lvl] || []).map((b, idx) => ({
          id: `dict-${lvl}-${idx}`,
          word: b.word,
          reading: b.reading,
          meaning: b.meaning,
          jlpt: lvl,
        }))
      );
    }

    if (search) {
      items = items.filter(
        (item) =>
          item.word.toLowerCase().includes(search) ||
          item.reading.toLowerCase().includes(search) ||
          item.meaning.toLowerCase().includes(search)
      );
    }

    res.json({ items });
  } catch (error) {
    next(error);
  }
});

router.get('/leaderboard', requireAuth, async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ xp: 'desc' }, { currentLevel: 'desc' }],
      take: 20,
      select: {
        id: true,
        name: true,
        username: true,
        xp: true,
        streak: true,
        currentLevel: true,
      },
    });
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

router.post('/levels/:id/submit', requireAuth, async (req, res, next) => {
  try {
    const levelId = Number(req.params.id);
    const { questionId, answer } = req.body;
    if (!Number.isInteger(levelId) || levelId < 1 || levelId > 1000 || typeof questionId !== 'string' || !Number.isInteger(answer)) {
      return res.status(400).json({ error: 'Bài làm không hợp lệ.' });
    }

    const question = await prisma.learningQuestion.findUnique({ where: { id: questionId } });
    if (!question) {
      return res.json({ correct: false, explanation: 'Câu hỏi mẫu.' });
    }
    const options = parseOptions(question.options);
    const correct = answer === question.answer;

    await prisma.learningAttempt.create({
      data: {
        userId: req.user.id,
        levelId,
        questionId,
        prompt: question.prompt,
        options: question.options,
        selectedIndex: answer,
        selectedText: options[answer] || '',
        answerIndex: question.answer,
        answerText: options[question.answer] || '',
        correct,
      },
    });

    res.json({
      correct,
      answer: question.answer,
      explanation: question.explanation,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const where = { userId: req.user.id };
    if (req.query.incorrect === 'true') where.correct = false;
    const attempts = await prisma.learningAttempt.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        levelId: true,
        prompt: true,
        options: true,
        selectedIndex: true,
        selectedText: true,
        answerText: true,
        correct: true,
        createdAt: true,
        level: { select: { jlpt: true, title: true } },
      },
    });
    res.json({ attempts: attempts.map((attempt) => ({ ...attempt, options: parseOptions(attempt.options) })) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
