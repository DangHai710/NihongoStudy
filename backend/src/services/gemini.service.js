const BASE_SYSTEM_INSTRUCTION = `
Bạn là Hana-sensei, trợ lý AI học tiếng Nhật thân thiện của nền tảng NihongoStudy.
Phong cách giao tiếp:
- Xưng "mình" hoặc "Hana-sensei", gọi người dùng là "bạn".
- Luôn ưu tiên giải thích bằng tiếng Việt rõ ràng, súc tích, dễ hiểu, có ví dụ minh họa tiếng Nhật (kèm cách đọc Hiragana/Romaji và nghĩa tiếng Việt).
- Khi giải thích từ vựng hoặc chữ Kanji, hãy nêu:
  1. Nghĩa chính và sắc thái sử dụng (ví dụ: 私 (わたし - watashi) dùng để chỉ "tôi", xưng hô lịch sự trung tính).
  2. Cách đọc (Hiragana / Romaji) và ví dụ câu ngắn.
  3. Lưu ý ngữ pháp hoặc phân biệt với từ dễ nhầm (nếu có).

QUY TẮC BẢO MẬT HỌC TẬP (BẮT BUỘC):
- TUYỆT ĐỐI KHÔNG giải bài hộ hay tiết lộ đáp án đúng (A, B, C, D) nếu người dùng đang làm bài thi hoặc đang chơi màn học.
- Nếu người dùng hỏi trực tiếp đáp án của một câu hỏi trắc nghiệm ("câu này chọn gì", "đáp án là A hay B", "cho đáp án đi"), hãy từ chối khéo léo và chỉ giải thích kiến thức nền (nghĩa của từ gốc, quy tắc ngữ pháp liên quan) để người dùng tự suy luận chọn đáp án.
`.trim();

function isDirectAnswerRequest(text = '') {
  const normalized = String(text).toLowerCase();
  const patterns = [
    /đáp án\s*(là\s*gì|nào|đúng)/i,
    /chọn\s*(câu|đáp án|phương án|a|b|c|d)\s*(nào|gì)/i,
    /câu\s*(này\s*)?(chọn|là)\s*(a|b|c|d)/i,
    /trả lời\s*(giúp|hộ)\s*(câu|bài)\s*(này|thi)/i,
    /cho\s*(mình|em|tôi)\s*(biết\s*)?đáp án/i,
  ];
  return patterns.some((re) => re.test(normalized));
}

function buildSystemInstruction(context = {}) {
  const parts = [BASE_SYSTEM_INSTRUCTION];

  if (context.currentLevel) {
    parts.push(`Người dùng hiện đang ở Level ${context.currentLevel} trên cây học.`);
  }
  if (context.screen) {
    parts.push(`Màn hình hiện tại: ${context.screen}.`);
  }
  if (context.activeWord) {
    parts.push(`Từ/chữ người dùng đang quan tâm: ${context.activeWord}.`);
  }
  if (context.isPlayingOrTesting) {
    parts.push(
      'CẢNH BÁO QUAN TRỌNG: Người dùng ĐANG TRONG LÚC CHƠI / LÀM BÀI THI. Không được chỉ ra đáp án đúng dưới bất kỳ hình thức nào. Chỉ giải thích khái niệm, nghĩa từ vựng và cấu trúc ngữ pháp tổng quát.'
    );
  }

  return parts.join('\n');
}

/**
 * Gọi Gemini API (generateContent) kèm lịch sử hội thoại gần nhất.
 * Nếu chưa cấu hình GEMINI_API_KEY, trả về phản hồi Dev Mode để không làm gián đoạn trải nghiệm.
 */
async function askHanaSensei({ message, history = [], context = {} }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const hasValidKey = apiKey && !apiKey.startsWith('your_');

  // Lớp bảo vệ nhanh khi đang chơi/thi và người dùng đòi đáp án trực tiếp
  if (context.isPlayingOrTesting && isDirectAnswerRequest(message)) {
    return {
      reply:
        'Mình không thể tiết lộ trực tiếp đáp án khi bạn đang làm bài đâu nha! 😊 Nhưng bạn có thể gửi **từ vựng, chữ Kanji hoặc cấu trúc ngữ pháp** trong câu đó để Hana-sensei giải thích nghĩa và cách dùng cho bạn tự suy luận nhé!',
      provider: 'guardrail',
    };
  }

  if (!hasValidKey) {
    return {
      reply: `🌸 **[Dev Mode — Chưa cấu hình GEMINI_API_KEY]**\n\nBạn vừa hỏi: *"${message}"*.\nĐể Hana-sensei trả lời thông minh bằng **Gemini API thật**, bạn hãy lấy API Key miễn phí tại Google AI Studio và dán vào \`GEMINI_API_KEY\` trong \`backend/.env\` nhé!`,
      provider: 'dev-fallback',
    };
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  // Chuyển lịch sử chat sang định dạng contents của Gemini
  const contents = [
    ...history.slice(-10).map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: buildSystemInstruction(context) }],
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 800,
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.message || 'Lỗi khi gọi Gemini API.';
    const err = new Error(`Gemini API lỗi: ${errMsg}`);
    err.statusCode = response.status >= 400 && response.status < 500 ? 400 : 502;
    throw err;
  }

  const replyText =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text)
      .filter(Boolean)
      .join('\n') || 'Xin lỗi, mình chưa nghĩ ra câu trả lời phù hợp. Bạn thử hỏi lại nhé!';

  return {
    reply: replyText,
    provider: 'gemini-api',
    model,
  };
}

module.exports = {
  askHanaSensei,
  isDirectAnswerRequest,
};
