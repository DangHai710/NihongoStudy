const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('nihongo_token') : null;
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Yêu cầu thất bại (${res.status})`);
    err.status = res.status;
    err.requireOtp = data.requireOtp;
    err.email = data.email;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (payload) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  verifyOtp: (payload) => request('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  resendOtp: (payload) => request('/auth/resend-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  login: (payload) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  getMe: () => request('/auth/me'),
  getGoogleLoginUrl: () => `${API_URL}/auth/google`,
};

export const userApi = {
  saveOnboarding: (payload) => request('/user/onboarding', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  }),

  getTree: () => request('/user/tree'),
  sendTestReminder: () => request('/user/test-reminder', { method: 'POST' }),
};

export const placementApi = {
  getQuestions: (level, count = 100) =>
    request(`/placement/questions?level=${encodeURIComponent(level)}&count=${count}`),

  submit: (payload) => request('/placement/submit', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
};

export const gmailApi = {
  getAdminInfo: () => request('/gmail/admin-info'),
  getMessages: (maxResults = 10, filter = 'all') =>
    request(`/gmail/messages?maxResults=${maxResults}&filter=${filter}`),
  sendMessage: (payload) => request('/gmail/send', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
};

export const learningApi = {
  getTree: () => request('/learning/tree'),
  getLevel: (id) => request(`/learning/levels/${id}`),
  submitAnswer: (id, questionId, answer) =>
    request(`/learning/levels/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ questionId, answer }),
    }),
  completeLevel: (id, payload) =>
    request(`/learning/levels/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  rewardMinigame: (xp = 15) =>
    request('/learning/minigame/reward', {
      method: 'POST',
      body: JSON.stringify({ xp }),
    }),
  getDictionary: (jlpt = 'ALL', q = '') =>
    request(`/learning/dictionary?jlpt=${encodeURIComponent(jlpt)}&q=${encodeURIComponent(q)}`),
  getLeaderboard: () => request('/learning/leaderboard'),
  getHistory: (incorrect = false) =>
    request(`/learning/history?limit=100${incorrect ? '&incorrect=true' : ''}`),
};

export const chatApi = {
  getHistory: () => request('/chat/history'),
  sendMessage: (message, context = {}, model = 'gemini-2.5-flash') =>
    request('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ message, context, model }),
    }),
  clearHistory: () =>
    request('/chat/history', {
      method: 'DELETE',
    }),
  evaluatePronunciation: (payload) =>
    request('/chat/evaluate-pronunciation', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const paymentApi = {
  checkoutVNPay: (planId, paymentMethod = 'VNPAY', bankCode = '') =>
    request('/payment/vnpay/checkout', {
      method: 'POST',
      body: JSON.stringify({ planId, paymentMethod, bankCode }),
    }),
  verifyVNPay: (vnpParams) =>
    request('/payment/vnpay/verify', {
      method: 'POST',
      body: JSON.stringify({ vnpParams }),
    }),
  confirmVNPay: (planId, orderCode) =>
    request('/payment/vnpay/confirm', {
      method: 'POST',
      body: JSON.stringify({ planId, orderCode }),
    }),
  getHistory: () => request('/payment/history'),
};
