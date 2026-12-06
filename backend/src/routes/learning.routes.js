const express = require('express');
const prisma = require('../config/prisma');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

function parseOptions(options) {
  try { return JSON.parse(options); } catch { return []; }
}

router.get('/tree', requireAuth, async (req, res, next) => {
  try {
    const current = Math.min(1000, Math.max(1, req.user.currentLevel));
    const [levels, progressRows] = await Promise.all([
      prisma.learningLevel.findMany({ orderBy: { id: 'asc' }, select: { id: true, jlpt: true, title: true } }),
      prisma.userLevelProgress.findMany({ where: { userId: req.user.id } }),
    ]);
    const progress = new Map(progressRows.map((row) => [row.levelId, row]));
    res.json({
      levels: levels.map((level) => ({
        ...level,
        status: progress.get(level.id)?.completed ? 'completed' : level.id === current ? 'current' : level.id < current ? 'available' : 'locked',
        bestScore: progress.get(level.id)?.bestScore || 0,
      })),
      currentLevel: current,
      completedCount: progressRows.filter((row) => row.completed).length,
    });
  } catch (error) { next(error); }
});

router.get('/levels/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 1000) return res.status(400).json({ error: 'Level phải nằm trong khoảng 1–1000.' });
    const level = await prisma.learningLevel.findUnique({ where: { id } });
    if (!level) return res.status(404).json({ error: 'Không tìm thấy bài học.' });
    if (id > Math.max(1, req.user.currentLevel)) return res.status(403).json({ error: 'Hãy hoàn thành các level trước để mở bài này.' });

    const [questions, usageRows, progress] = await Promise.all([
      prisma.learningQuestion.findMany({ where: { levelId: id } }),
      prisma.learningAttempt.groupBy({ by: ['questionId'], where: { userId: req.user.id, levelId: id }, _count: { _all: true } }),
      prisma.userLevelProgress.findUnique({ where: { userId_levelId: { userId: req.user.id, levelId: id } } }),
    ]);
    if (!questions.length) return res.status(404).json({ error: 'Chưa có ngân hàng câu hỏi cho level này.' });

    const usage = new Map(usageRows.map((row) => [row.questionId, row._count._all]));
    const leastUsedCount = Math.min(...questions.map((question) => usage.get(question.id) || 0));
    const candidates = questions.filter((question) => (usage.get(question.id) || 0) === leastUsedCount);
    const challenge = candidates[Math.floor(Math.random() * candidates.length)];
    res.json({
      level: {
        id: level.id,
        jlpt: level.jlpt,
        title: level.title,
        progress: progress ? { completed: progress.completed, bestScore: progress.bestScore, attempts: progress.attempts } : null,
        challenge: {
          id: challenge.id,
          type: challenge.type,
          word: challenge.word,
          reading: challenge.reading,
          meaning: challenge.meaning,
          example: challenge.example,
          exampleTranslation: challenge.exampleTranslation,
          question: challenge.prompt,
          options: parseOptions(challenge.options),
          explanation: challenge.explanation,
        },
      },
    });
  } catch (error) { next(error); }
});

router.post('/levels/:id/submit', requireAuth, async (req, res, next) => {
  try {
    const levelId = Number(req.params.id);
    const { questionId, answer } = req.body;
    if (!Number.isInteger(levelId) || levelId < 1 || levelId > 1000 || typeof questionId !== 'string' || !Number.isInteger(answer)) {
      return res.status(400).json({ error: 'Bài làm không hợp lệ.' });
    }
    if (levelId > Math.max(1, req.user.currentLevel)) return res.status(403).json({ error: 'Level này chưa được mở.' });

    const [level, question] = await Promise.all([
      prisma.learningLevel.findUnique({ where: { id: levelId } }),
      prisma.learningQuestion.findUnique({ where: { id: questionId } }),
    ]);
    if (!level || !question || question.levelId !== levelId) return res.status(404).json({ error: 'Không tìm thấy câu hỏi của level này.' });
    const options = parseOptions(question.options);
    if (answer < 0 || answer >= options.length) return res.status(400).json({ error: 'Đáp án không hợp lệ.' });

    const correct = answer === question.answer;
    const previousProgress = await prisma.userLevelProgress.findUnique({ where: { userId_levelId: { userId: req.user.id, levelId } } });
    const completed = Boolean(previousProgress?.completed || correct);
    const bestScore = completed ? 100 : previousProgress?.bestScore || 0;

    await prisma.$transaction(async (transaction) => {
      await transaction.learningAttempt.create({
        data: {
          userId: req.user.id,
          levelId,
          questionId,
          prompt: question.prompt,
          options: question.options,
          selectedIndex: answer,
          selectedText: options[answer],
          answerIndex: question.answer,
          answerText: options[question.answer],
          correct,
        },
      });
      await transaction.userLevelProgress.upsert({
        where: { userId_levelId: { userId: req.user.id, levelId } },
        update: { completed, bestScore, attempts: { increment: 1 }, ...(completed && !previousProgress?.completed ? { completedAt: new Date() } : {}) },
        create: { userId: req.user.id, levelId, completed, bestScore, attempts: 1, ...(completed ? { completedAt: new Date() } : {}) },
      });
      if (correct && !previousProgress?.completed) {
        await transaction.user.update({
          where: { id: req.user.id },
          data: { ...(levelId === req.user.currentLevel && levelId < 1000 ? { currentLevel: levelId + 1 } : {}), xp: { increment: 10 } },
        });
      }
    });

    res.json({
      correct,
      answer: question.answer,
      explanation: question.explanation,
      completed,
      bestScore,
      nextLevel: correct && levelId === req.user.currentLevel && levelId < 1000 ? levelId + 1 : null,
      xpEarned: correct && !previousProgress?.completed ? 10 : 0,
    });
  } catch (error) { next(error); }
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
  } catch (error) { next(error); }
});

module.exports = router;
