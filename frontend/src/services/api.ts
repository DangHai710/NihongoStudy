const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string | null;
  authProvider: 'local' | 'google';
  isVerified: boolean;
  currentLevel: number;
  xp: number;
  streak: number;
  subscriptionTier: string;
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
    const err = new Error(data.error || 'Có lỗi xảy ra') as Error & { requireOtp?: boolean };
    err.requireOtp = data.requireOtp;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<{ message: string; email: string; devOtpHint?: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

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

  login: (payload: { email: string; password: string }) =>
    request<{ message: string; token: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => request<{ user: UserProfile }>('/auth/me'),

  getGoogleLoginUrl: () => `${API_URL}/auth/google`,
};

export const gmailApi = {
  getMessages: (maxResults = 10) =>
    request<{ messages: GmailMessage[] }>(`/gmail/messages?maxResults=${maxResults}`),

  sendMessage: (payload: { to: string; subject: string; body: string }) =>
    request<{ message: string; gmailMessageId: string }>('/gmail/send', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
