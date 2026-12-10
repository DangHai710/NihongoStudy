const prisma = require('../config/prisma');
const { sanitizeUser } = require('../services/auth.service');

const ZONE_ORDER = ['Starter', 'N5', 'N4', 'N3', 'N2', 'N1'];

const NEXT_LEVEL_AFTER_PASS = {
  N5: 201, // Vào đầu N4
  N4: 401, // Vào đầu N3
  N3: 601, // Vào đầu N2
  N2: 801, // Vào đầu N1
  N1: 801, // Mở toàn bộ N1
};

const LOWER_LEVEL_SUGGESTION = {
  N1: 'N2',
  N2: 'N3',
  N3: 'N4',
  N4: 'N5',
  N5: null,
};

// Ngân hàng câu hỏi mẫu theo cấp JLPT (dùng để tạo bài thi thử sức 100 câu hoặc demo nhanh)
const SAMPLE_QUESTIONS = {
  N5: [
    { category: 'Từ vựng', word: '大きい', reading: 'おおきい', prompt: 'Nghĩa của từ này là gì?', options: ['Nhỏ bé', 'To lớn', 'Nhanh chóng', 'Chậm rãi'], correctIndex: 1 },
    { category: 'Từ vựng', word: '電話', reading: 'でんわ', prompt: 'Chọn nghĩa đúng:', options: ['Điện thoại', 'Ti vi', 'Máy tính', 'Đồng hồ'], correctIndex: 0 },
    { category: 'Ngữ pháp', word: 'わたし＿＿学生です。', reading: 'がくせい', prompt: 'Chọn trợ từ thích hợp:', options: ['を', 'に', 'は', 'で'], correctIndex: 2 },
    { category: 'Kanji', word: '水', reading: '', prompt: 'Cách đọc Hiragana của chữ Hán này là gì?', options: ['ひ', 'みず', 'き', 'つち'], correctIndex: 1 },
    { category: 'Từ vựng', word: '食べる', reading: 'たべる', prompt: 'Nghĩa của động từ này là gì?', options: ['Uống', 'Ngủ', 'Ăn', 'Đi'], correctIndex: 2 },
  ],
  N4: [
    { category: 'Từ vựng', word: '経験', reading: 'けいけん', prompt: 'Nghĩa của từ này là gì?', options: ['Kinh nghiệm', 'Kế hoạch', 'Kết quả', 'Kiểm tra'], correctIndex: 0 },
    { category: 'Ngữ pháp', word: '雨が降り＿＿＿です。', reading: 'あめがふり', prompt: 'Trời có vẻ sắp mưa:', options: ['よう', 'そう', 'らしい', 'みたい'], correctIndex: 1 },
    { category: 'Kanji', word: '図書館', reading: '', prompt: 'Cách đọc đúng là gì?', options: ['としょかん', 'としょうかん', 'ずしょかん', 'とうしょかん'], correctIndex: 0 },
    { category: 'Từ vựng', word: '約束', reading: 'やくそく', prompt: 'Chọn nghĩa đúng:', options: ['Hứa hẹn', 'Xin lỗi', 'Cảm ơn', 'Chuẩn bị'], correctIndex: 0 },
    { category: 'Ngữ pháp', word: '日本語が話せる＿＿＿なりました。', reading: '', prompt: 'Đã trở nên có thể nói tiếng Nhật:', options: ['ことに', 'ように', 'ために', 'ものに'], correctIndex: 1 },
  ],
  N3: [
    { category: 'Từ vựng', word: '影響', reading: 'えいきょう', prompt: 'Nghĩa của từ này là gì?', options: ['Ảnh hưởng', 'Ấn tượng', 'Ý kiến', 'Ứng dụng'], correctIndex: 0 },
    { category: 'Ngữ pháp', word: '忙しい＿＿＿、毎日運動しています。', reading: 'いそがしい', prompt: 'Mặc dù bận nhưng mỗi ngày vẫn tập thể dục:', options: ['から', 'ので', 'にもかかわらず', 'ために'], correctIndex: 2 },
    { category: 'Kanji', word: '努力', reading: '', prompt: 'Cách đọc đúng là gì?', options: ['どりょく', 'どうりょく', 'ぬりょく', 'とりょく'], correctIndex: 0 },
    { category: 'Từ vựng', word: '解決', reading: 'かいけつ', prompt: 'Chọn nghĩa đúng:', options: ['Giải thích', 'Giải quyết', 'Giải phóng', 'Giải trí'], correctIndex: 1 },
  ],
  N2: [
    { category: 'Từ vựng', word: '把握', reading: 'はあく', prompt: 'Nghĩa của từ này là gì?', options: ['Nắm bắt', 'Từ bỏ', 'Phê bình', 'Đề xuất'], correctIndex: 0 },
    { category: 'Ngữ pháp', word: '彼の説明は分かりやすい＿＿＿、具体例が足りない。', reading: '', prompt: 'Tuy dễ hiểu nhưng thiếu ví dụ cụ thể:', options: ['反面', 'おかげで', 'せいで', 'ばかりに'], correctIndex: 0 },
    { category: 'Kanji', word: '慎重', reading: '', prompt: 'Cách đọc đúng là gì?', options: ['しんちょう', 'しんじゅう', 'じんちょう', 'ちんちょう'], correctIndex: 0 },
    { category: 'Từ vựng', word: '維持', reading: 'いじ', prompt: 'Chọn nghĩa đúng:', options: ['Duy trì', 'Di chuyển', 'Dự đoán', 'Duyệt'], correctIndex: 0 },
  ],
  N1: [
    { category: 'Từ vựng', word: '網羅', reading: 'もうら', prompt: 'Nghĩa của từ này là gì?', options: ['Bao quát toàn diện', 'Lược bỏ bớt', 'Phản bác gay gắt', 'Ngẫu nhiên'], correctIndex: 0 },
    { category: 'Ngữ pháp', word: '成功する＿＿＿、まず行動を起こすべきだ。', reading: '', prompt: 'Dù thành công hay không thì trước hết cũng nên hành động:', options: ['につけ', 'と否とにかかわらず', 'であれ何であれ', 'にせよしないにせよ'], correctIndex: 3 },
    { category: 'Kanji', word: '憂鬱', reading: '', prompt: 'Cách đọc đúng là gì?', options: ['ゆううつ', 'よううつ', 'ゆうう', 'いゅうつ'], correctIndex: 0 },
    { category: 'Từ vựng', word: '顕著', reading: 'けんちょ', prompt: 'Chọn nghĩa đúng:', options: ['Rõ rệt, nổi bật', 'Khiêm tốn', 'Mơ hồ', 'Khẩn cấp'], correctIndex: 0 },
  ],
};

async function getQuestions(req, res, next) {
  try {
    const level = (req.query.level || 'N5').toUpperCase();
    const count = Math.min(Number(req.query.count) || 50, 100);

    // Kiểm tra cooldown nếu user đã đăng nhập và vừa trượt cấp này gần đây
    if (req.user) {
      const latestAttempt = await prisma.placementAttempt.findFirst({
        where: { userId: req.user.id, jlptLevel: level },
        orderBy: { attemptedAt: 'desc' },
      });

      if (latestAttempt && latestAttempt.canRetryAt && latestAttempt.canRetryAt > new Date()) {
        return res.status(403).json({
          error: `Bạn đang trong thời gian chờ thi lại ${level}.`,
          canRetryAt: latestAttempt.canRetryAt,
          suggestedLowerLevel: LOWER_LEVEL_SUGGESTION[level],
        });
      }
    }

    const bank = SAMPLE_QUESTIONS[level] || SAMPLE_QUESTIONS.N5;
    const questions = Array.from({ length: count }, (_, idx) => {
      const q = bank[idx % bank.length];
      return {
        id: idx + 1,
        ...q,
      };
    });

    res.json({ level, totalQuestions: questions.length, questions });
  } catch (err) {
    next(err);
  }
}

async function submitAttempt(req, res, next) {
  try {
    const { jlptLevel, correctAnswers, totalQuestions = 100 } = req.body;
    const level = String(jlptLevel || 'N5').toUpperCase();
    const score = Math.round((Number(correctAnswers) / Number(totalQuestions)) * 100);

    let status = 'pass';
    let cooldownDays = 0;

    if (score < 80) {
      if (score >= 60) {
        status = 'fail_3d';
        cooldownDays = 3;
      } else if (score >= 40) {
        status = 'fail_5d';
        cooldownDays = 5;
      } else {
        status = 'fail_7d';
        cooldownDays = 7;
      }
    }

    const canRetryAt =
      cooldownDays > 0 ? new Date(Date.now() + cooldownDays * 24 * 60 * 60 * 1000) : null;

    // Nếu khách chưa đăng nhập thi thử từ trang chủ -> trả kết quả tạm (không ghi DB)
    if (!req.user) {
      return res.json({
        attempt: {
          id: `guest-${Date.now()}`,
          jlptLevel: level,
          score,
          totalQuestions: Number(totalQuestions),
          correctAnswers: Number(correctAnswers),
          status,
          canRetryAt,
          attemptedAt: new Date().toISOString(),
        },
        passed: status === 'pass',
        cooldownDays,
        suggestedLowerLevel: status === 'pass' ? null : LOWER_LEVEL_SUGGESTION[level],
        guestMode: true,
        user: null,
      });
    }

    const attempt = await prisma.placementAttempt.create({
      data: {
        userId: req.user.id,
        jlptLevel: level,
        score,
        totalQuestions: Number(totalQuestions),
        correctAnswers: Number(correctAnswers),
        status,
        canRetryAt,
      },
    });

    let updatedUser = await prisma.user.findUnique({ where: { id: req.user.id } });

    if (status === 'pass') {
      const targetIdx = ZONE_ORDER.indexOf(level);
      let currentUnlocked = ['Starter'];
      try {
        currentUnlocked = JSON.parse(updatedUser.unlockedZones || '["Starter"]');
      } catch {}

      const newUnlocked = Array.from(
        new Set([...currentUnlocked, ...ZONE_ORDER.slice(0, targetIdx + 1)])
      );
      const nextLevel = NEXT_LEVEL_AFTER_PASS[level] || updatedUser.currentLevel;

      updatedUser = await prisma.user.update({
        where: { id: req.user.id },
        data: {
          unlockedZones: JSON.stringify(newUnlocked),
          currentLevel: Math.max(updatedUser.currentLevel, nextLevel),
          xp: updatedUser.xp + 200,
        },
      });
    }

    res.json({
      attempt,
      passed: status === 'pass',
      cooldownDays,
      suggestedLowerLevel: status === 'pass' ? null : LOWER_LEVEL_SUGGESTION[level],
      user: sanitizeUser(updatedUser),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getQuestions,
  submitAttempt,
};
