export interface UserProfile {
  id: string;
  email: string;
  username?: string | null;
  name: string;
  avatar?: string | null;
  authProvider: 'local' | 'google';
  isVerified: boolean;
  onboardingCompleted: boolean;
  goal?: string | null;
  selfAssessedLevel?: string | null;
  studyTimeSlot?: string | null;
  studyDays: string[];
  notifyEmail: boolean;
  notifyPush: boolean;
  currentLevel: number;
  xp: number;
  streak: number;
  subscriptionTier: string;
  unlockedZones: string[];
  hasGoogleGmailAccess: boolean;
}

export interface PlacementQuestion {
  id: number;
  category: string;
  word: string;
  reading: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface PlacementAttempt {
  id: string;
  jlptLevel: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  status: string;
  canRetryAt: string | null;
  attemptedAt: string;
}

export interface LevelProgressItem {
  levelNumber: number;
  stars: number;
  bestScore: number;
  attempts: number;
}

export const authApi: {
  getMe: () => Promise<{ user: UserProfile }>;
};

export const userApi: {
  saveOnboarding: (payload: {
    goal?: string;
    selfAssessedLevel?: string | null;
    studyTimeSlot?: string;
    studyDays?: string[];
    notifyEmail?: boolean;
    notifyPush?: boolean;
  }) => Promise<{ message: string; user: UserProfile }>;
  getTree: () => Promise<{
    user: UserProfile;
    levelProgresses: LevelProgressItem[];
    placementAttempts: PlacementAttempt[];
  }>;
};

export const placementApi: {
  getQuestions: (level: string, count?: number) => Promise<{
    level: string;
    totalQuestions: number;
    questions: PlacementQuestion[];
  }>;
  submit: (payload: {
    jlptLevel: string;
    correctAnswers: number;
    totalQuestions: number;
  }) => Promise<{
    attempt: PlacementAttempt;
    passed: boolean;
    cooldownDays: number;
    suggestedLowerLevel: string | null;
    user: UserProfile;
  }>;
};

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export const chatApi: {
  getHistory: () => Promise<{ messages: ChatMessageItem[] }>;
  sendMessage: (
    message: string,
    context?: {
      screen?: string;
      currentLevel?: number;
      activeWord?: string;
      isPlayingOrTesting?: boolean;
    }
  ) => Promise<{
    reply: string;
    provider: string;
    userMessage: ChatMessageItem;
    assistantMessage: ChatMessageItem;
  }>;
  clearHistory: () => Promise<{ message: string }>;
};
