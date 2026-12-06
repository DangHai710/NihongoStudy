const fs = require('fs');
const path = require('path');
const prisma = require('../src/config/prisma');

const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
const dataDirectory = path.join(__dirname, 'data', 'openjlpt');

function hash(value) {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) result = (result * 31 + value.charCodeAt(index)) >>> 0;
  return result;
}

function makeQuestion(levelId, band, entry, entries, type) {
  const correctValue = type === 'reading' ? entry.reading : entry.meanings?.[0];
  if (!correctValue) return null;
  const candidates = entries.filter((candidate) => candidate.id !== entry.id)
    .map((candidate) => type === 'reading' ? candidate.reading : candidate.meanings?.[0])
    .filter((value) => value && value !== correctValue);
  const distractors = [...new Set(candidates)];
  if (distractors.length < 3) return null;
  const start = hash(`${entry.id}:${type}`) % distractors.length;
  const options = [correctValue];
  for (let index = 0; index < distractors.length && options.length < 4; index += 1) {
    const candidate = distractors[(start + index) % distractors.length];
    if (!options.includes(candidate)) options.push(candidate);
  }
  const shift = hash(`${entry.id}:${type}:options`) % options.length;
  const rotated = options.slice(shift).concat(options.slice(0, shift));
  const answer = rotated.indexOf(correctValue);
  const example = entry.examples?.find((item) => item.ja && item.en);
  const word = entry.word;
  const reading = entry.reading || entry.word;
  const meaning = entry.meanings.slice(0, 3).join('; ');
  const prompt = type === 'reading' ? `「${word}」の読み方はどれですか。` : `「${word}」の意味はどれですか。`;
  const explanation = type === 'reading'
    ? `「${word}」 đọc là ${reading}, nghĩa là “${meaning}”.`
    : `「${word}」 đọc là ${reading}, có nghĩa là “${meaning}”.`;
  return {
    id: `${band}-${entry.id}-${type}`,
    levelId,
    type,
    word,
    reading,
    meaning,
    example: example?.ja || null,
    exampleTranslation: example?.en || null,
    prompt,
    options: JSON.stringify(rotated),
    answer,
    explanation,
  };
}

async function main() {
  const vocabularyByLevel = Object.fromEntries(levels.map((band) => {
    const entries = JSON.parse(fs.readFileSync(path.join(dataDirectory, `${band.toLowerCase()}.json`), 'utf8'))
      .filter((entry) => entry.word && entry.reading && entry.meanings?.length)
      .filter((entry, index, all) => all.findIndex((candidate) => candidate.id === entry.id) === index);
    if (!entries.length) throw new Error(`OpenJLPT ${band} vocabulary data is empty.`);
    return [band, entries];
  }));

  let totalQuestions = 0;
  for (let id = 1; id <= 1000; id += 1) {
    const band = levels[Math.floor((id - 1) / 200)];
    const bandIndex = (id - 1) % 200;
    const entries = vocabularyByLevel[band];
    const start = Math.floor((bandIndex * entries.length) / 200);
    const end = Math.floor(((bandIndex + 1) * entries.length) / 200);
    const assigned = entries.slice(start, Math.max(start + 1, end));
    const first = assigned[0];
    const questions = assigned.flatMap((entry) => ['reading', 'meaning']
      .map((type) => makeQuestion(id, band, entry, entries, type))
      .filter(Boolean));
    if (!questions.length) throw new Error(`No usable questions generated for level ${id}.`);

    await prisma.learningLevel.upsert({
      where: { id },
      update: {
        jlpt: band,
        title: `Bài ${id}: ${first.word}`,
        lesson: first.examples?.find((item) => item.ja && item.en)?.ja || `${first.word}（${first.reading}）`,
        vocabulary: first.word,
        translation: first.meanings.slice(0, 3).join('; '),
        question: questions[0].prompt,
        options: questions[0].options,
        answer: questions[0].answer,
        explanation: questions[0].explanation,
      },
      create: {
        id,
        jlpt: band,
        title: `Bài ${id}: ${first.word}`,
        lesson: first.examples?.find((item) => item.ja && item.en)?.ja || `${first.word}（${first.reading}）`,
        vocabulary: first.word,
        translation: first.meanings.slice(0, 3).join('; '),
        question: questions[0].prompt,
        options: questions[0].options,
        answer: questions[0].answer,
        explanation: questions[0].explanation,
      },
    });

    for (let offset = 0; offset < questions.length; offset += 40) {
      const batch = questions.slice(offset, offset + 40);
      const existing = await prisma.learningQuestion.findMany({
        where: { id: { in: batch.map((question) => question.id) } },
        select: { id: true },
      });
      const existingIds = new Set(existing.map((question) => question.id));
      const newQuestions = batch.filter((question) => !existingIds.has(question.id));
      if (newQuestions.length) await prisma.learningQuestion.createMany({ data: newQuestions });
      totalQuestions += newQuestions.length;
    }
  }

  const counts = await Promise.all(levels.map(async (band) => ({
    band,
    words: vocabularyByLevel[band].length,
    levels: await prisma.learningLevel.count({ where: { jlpt: band } }),
    questions: await prisma.learningQuestion.count({ where: { level: { jlpt: band } } }),
  })));
  console.log(JSON.stringify({ source: 'OpenJLPT CC BY-SA 4.0', counts, upsertedQuestionRows: totalQuestions }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
