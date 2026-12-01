const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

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

export interface GmailMessage {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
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

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('nihongo_token') : null;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || 'Có lỗi xảy ra') as Error & {
      requireOtp?: boolean;
      email?: string;
    };
    err.requireOtp = data.requireOtp;
    err.email = data.email;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (payload: {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) =>
    request<{ message: string; email: string; username: string; devOtpHint?: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  verifyOtp: (payload: { email: string; code: string }) =>
    request<{ message: string; token: string; user: UserProfile }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  resendOtp: (payload: { email: string }) =>
    request<{ message: string; devOtpHint?: string }>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { identifier: string; password: string }) =>
    request<{ message: string; token: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => request<{ user: UserProfile }>('/auth/me'),

  getGoogleLoginUrl: () => `${API_URL}/auth/google`,
};

export const userApi = {
  saveOnboarding: (payload: {
    goal?: string;
    selfAssessedLevel?: string | null;
    studyTimeSlot?: string;
    studyDays?: string[];
    notifyEmail?: boolean;
    notifyPush?: boolean;
  }) =>
    request<{ message: string; user: UserProfile }>('/user/onboarding', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getTree: () =>
    request<{
      user: UserProfile;
      levelProgresses: LevelProgressItem[];
      placementAttempts: PlacementAttempt[];
    }>('/user/tree'),
};

export const placementApi = {
  getQuestions: (level: string, count = 100) =>
    request<{ level: string; totalQuestions: number; questions: PlacementQuestion[] }>(
      `/placement/questions?level=${encodeURIComponent(level)}&count=${count}`
    ),

  submit: (payload: { jlptLevel: string; correctAnswers: number; totalQuestions: number }) =>
    request<{
      attempt: PlacementAttempt;
      passed: boolean;
      cooldownDays: number;
      suggestedLowerLevel: string | null;
      user: UserProfile;
    }>('/placement/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const gmailApi = {
  getAdminInfo: () => request<{ adminEmail: string | null }>('/gmail/admin-info'),

  getMessages: (maxResults = 10, filter: 'all' | 'from_admin' | 'feedback_sent' = 'all') =>
    request<{ messages: GmailMessage[]; filter: string }>(
      `/gmail/messages?maxResults=${maxResults}&filter=${filter}`
    ),

  sendMessage: (payload: {
    to?: string;
    subject: string;
    body: string;
    mode?: 'feedback' | 'custom';
  }) =>
    request<{ message: string; gmailMessageId: string }>('/gmail/send', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
