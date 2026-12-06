CREATE TABLE IF NOT EXISTS LearningLevel (
  id INTEGER NOT NULL PRIMARY KEY,
  jlpt TEXT NOT NULL,
  title TEXT NOT NULL,
  lesson TEXT NOT NULL,
  vocabulary TEXT NOT NULL,
  translation TEXT NOT NULL,
  question TEXT NOT NULL,
  options TEXT NOT NULL,
  answer INTEGER NOT NULL,
  explanation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS UserLevelProgress (
  id TEXT NOT NULL PRIMARY KEY,
  userId TEXT NOT NULL,
  levelId INTEGER NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  bestScore INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  completedAt DATETIME,
  CONSTRAINT UserLevelProgress_userId_fkey FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT UserLevelProgress_levelId_fkey FOREIGN KEY (levelId) REFERENCES LearningLevel(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS UserLevelProgress_userId_levelId_key ON UserLevelProgress(userId, levelId);
CREATE INDEX IF NOT EXISTS UserLevelProgress_userId_completed_idx ON UserLevelProgress(userId, completed);

CREATE TABLE IF NOT EXISTS LearningQuestion (
  id TEXT NOT NULL PRIMARY KEY,
  levelId INTEGER NOT NULL,
  type TEXT NOT NULL,
  word TEXT NOT NULL,
  reading TEXT NOT NULL,
  meaning TEXT NOT NULL,
  example TEXT,
  exampleTranslation TEXT,
  prompt TEXT NOT NULL,
  options TEXT NOT NULL,
  answer INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  CONSTRAINT LearningQuestion_levelId_fkey FOREIGN KEY (levelId) REFERENCES LearningLevel(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS LearningAttempt (
  id TEXT NOT NULL PRIMARY KEY,
  userId TEXT NOT NULL,
  levelId INTEGER NOT NULL,
  questionId TEXT NOT NULL,
  prompt TEXT NOT NULL,
  options TEXT NOT NULL,
  selectedIndex INTEGER NOT NULL,
  selectedText TEXT NOT NULL,
  answerIndex INTEGER NOT NULL,
  answerText TEXT NOT NULL,
  correct BOOLEAN NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT LearningAttempt_userId_fkey FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT LearningAttempt_levelId_fkey FOREIGN KEY (levelId) REFERENCES LearningLevel(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT LearningAttempt_questionId_fkey FOREIGN KEY (questionId) REFERENCES LearningQuestion(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS LearningQuestion_levelId_type_idx ON LearningQuestion(levelId, type);
CREATE INDEX IF NOT EXISTS LearningAttempt_userId_createdAt_idx ON LearningAttempt(userId, createdAt);
CREATE INDEX IF NOT EXISTS LearningAttempt_userId_correct_createdAt_idx ON LearningAttempt(userId, correct, createdAt);
CREATE INDEX IF NOT EXISTS LearningAttempt_userId_levelId_questionId_idx ON LearningAttempt(userId, levelId, questionId);
