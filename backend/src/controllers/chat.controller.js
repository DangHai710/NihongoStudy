const prisma = require('../config/prisma');
const geminiService = require('../services/gemini.service');

async function getHistory(req, res, next) {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' },
      take: 40,
    });

    res.json({ messages });
  } catch (err) {
    next(err);
  }
}

function canUseGeminiModel(tier, requestedModel) {
  if (!requestedModel || requestedModel === 'gemini-2.5-flash') return true;
  if (requestedModel === 'gemini-2.0-flash') {
    return ['ai_flash', 'pro_monthly', 'pro_yearly'].includes(tier);
  }
  if (requestedModel === 'gemini-2.5-pro') {
    return ['pro_monthly', 'pro_yearly'].includes(tier);
  }
  return false;
}

async function sendMessage(req, res, next) {
  try {
    const { message, context, model } = req.body;
    const trimmed = String(message || '').trim();

    if (!canUseGeminiModel(req.user.subscriptionTier, model)) {
      return res.status(403).json({
        error: `Model ${model} yêu cầu nâng cấp gói tháng qua Ngân Lượng.`,
      });
    }

    if (!trimmed) {
      return res.status(400).json({ error: 'Vui lòng nhập nội dung câu hỏi cho Hana-sensei.' });
    }
    if (trimmed.length > 1000) {
      return res.status(400).json({ error: 'Câu hỏi tối đa 1000 ký tự.' });
    }

    // Lấy 10 tin nhắn gần nhất làm ngữ cảnh hội thoại cho Gemini
    const recentHistory = await prisma.chatMessage.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    const orderedHistory = recentHistory.reverse();

    const mergedContext = {
      currentLevel: req.user.currentLevel,
      ...(context || {}),
    };

    const aiResult = await geminiService.askHanaSensei({
      message: trimmed,
      history: orderedHistory,
      context: mergedContext,
      model,
    });

    const contextJson = context ? JSON.stringify(context) : null;

    const [userMessage, assistantMessage] = await prisma.$transaction([
      prisma.chatMessage.create({
        data: {
          userId: req.user.id,
          role: 'user',
          content: trimmed,
          contextInfo: contextJson,
        },
      }),
      prisma.chatMessage.create({
        data: {
          userId: req.user.id,
          role: 'assistant',
          content: aiResult.reply,
          contextInfo: contextJson,
        },
      }),
    ]);

    res.json({
      reply: aiResult.reply,
      provider: aiResult.provider,
      userMessage,
      assistantMessage,
    });
  } catch (err) {
    next(err);
  }
}

async function clearHistory(req, res, next) {
  try {
    await prisma.chatMessage.deleteMany({
      where: { userId: req.user.id },
    });
    res.json({ message: 'Đã xóa lịch sử trò chuyện với Hana-sensei.' });
  } catch (err) {
    next(err);
  }
}

async function evaluatePronunciation(req, res, next) {
  try {
    const { targetWord, targetReading, spokenText } = req.body;
    const result = await geminiService.evaluatePronunciation({
      targetWord,
      targetReading,
      spokenText,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getHistory,
  sendMessage,
  clearHistory,
  evaluatePronunciation,
};
