const prisma = require('../config/prisma');
const { sanitizeUser } = require('../services/auth.service');

async function saveOnboarding(req, res, next) {
  try {
    const {
      goal,
      selfAssessedLevel,
      studyTimeSlot,
      studyDays,
      notifyEmail,
      notifyPush,
    } = req.body;

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        onboardingCompleted: true,
        goal: goal ?? req.user.goal,
        selfAssessedLevel: selfAssessedLevel ?? req.user.selfAssessedLevel,
        studyTimeSlot: studyTimeSlot ?? req.user.studyTimeSlot,
        studyDays: Array.isArray(studyDays) ? JSON.stringify(studyDays) : req.user.studyDays,
        notifyEmail: typeof notifyEmail === 'boolean' ? notifyEmail : req.user.notifyEmail,
        notifyPush: typeof notifyPush === 'boolean' ? notifyPush : req.user.notifyPush,
      },
    });

    res.json({
      message: 'Đã lưu lộ trình học tập!',
      user: sanitizeUser(updated),
    });
  } catch (err) {
    next(err);
  }
}

async function getTreeProgress(req, res, next) {
  try {
    const [user, levelProgresses, placementAttempts] = await Promise.all([
      prisma.user.findUnique({ where: { id: req.user.id } }),
      prisma.levelProgress.findMany({ where: { userId: req.user.id } }),
      prisma.placementAttempt.findMany({
        where: { userId: req.user.id },
        orderBy: { attemptedAt: 'desc' },
      }),
    ]);

    res.json({
      user: sanitizeUser(user),
      levelProgresses,
      placementAttempts,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  saveOnboarding,
  getTreeProgress,
};
