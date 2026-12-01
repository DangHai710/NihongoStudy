'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LogOut,
  Mail,
  Send,
  Inbox,
  RefreshCw,
  ShieldCheck,
  Home,
  SlidersHorizontal,
} from 'lucide-react';
import { authApi, gmailApi, GmailMessage, UserProfile } from '@/services/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Gmail API states
  const [messages, setMessages] = useState<GmailMessage[]>([]);
  const [mailFilter, setMailFilter] = useState<'all' | 'from_admin' | 'feedback_sent'>('all');
  const [loadingMails, setLoadingMails] = useState(false);
  const [mailError, setMailError] = useState<string | null>(null);

  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [sendMode, setSendMode] = useState<'feedback' | 'custom'>('feedback');
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sendingMail, setSendingMail] = useState(false);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const [meRes, adminRes] = await Promise.all([
          authApi.getMe(),
          gmailApi.getAdminInfo().catch(() => ({ adminEmail: null })),
        ]);
        setUser(meRes.user);
        setAdminEmail(adminRes.adminEmail);
      } catch {
        localStorage.removeItem('nihongo_token');
        router.replace('/auth');
      } finally {
        setLoadingUser(false);
      }
    }
    loadProfile();
  }, [router]);

  async function handleFetchEmails(filterOverride?: 'all' | 'from_admin' | 'feedback_sent') {
    const activeFilter = filterOverride || mailFilter;
    setLoadingMails(true);
    setMailError(null);
    try {
      const res = await gmailApi.getMessages(10, activeFilter);
      setMessages(res.messages);
    } catch (err) {
      setMailError((err as Error).message);
    } finally {
      setLoadingMails(false);
    }
  }

  async function handleSendEmail(e: React.FormEvent) {
    e.preventDefault();
    setSendingMail(true);
    setMailError(null);
    setSendSuccess(null);
    try {
      const res = await gmailApi.sendMessage({
        to: sendMode === 'feedback' ? adminEmail || to : to,
        subject,
        body,
        mode: sendMode,
      });
      setSendSuccess(res.message);
      setSubject('');
      setBody('');
      if (sendMode === 'custom') setTo('');
    } catch (err) {
      setMailError((err as Error).message);
    } finally {
      setSendingMail(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('nihongo_token');
    router.replace('/auth');
  }

  if (loadingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FFFE]">
        <p className="text-sm font-semibold text-slate-500">Đang tải thông tin tài khoản...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8FBF0] via-[#F8FFFE] to-[#EBF5FB] p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Navbar */}
        <header className="bg-white/90 backdrop-blur rounded-2xl p-4 sm:p-5 shadow-sm border border-[#A8F0C6]/60 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => router.push('/tree')}
              className="flex items-center gap-2.5 text-left hover:opacity-90 transition"
              title="Về Cây học NihongoStudy"
            >
              <span className="text-3xl">🐼</span>
              <div>
                <h1 className="font-game font-black text-xl gradient-brand-text leading-none">
                  NihongoStudy
                </h1>
                <p className="text-[11px] text-slate-500 mt-0.5">Tài khoản &amp; Gmail API</p>
              </div>
            </button>

            <nav className="hidden sm:flex items-center gap-1.5 pl-3 border-l border-slate-200">
              <button
                type="button"
                onClick={() => router.push('/tree')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-[#E8FBF0] hover:text-[#1A9950] transition"
              >
                <Home className="w-3.5 h-3.5" />
                Home (Cây học)
              </button>
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold gradient-brand text-white shadow-sm"
              >
                <Mail className="w-3.5 h-3.5" />
                Gmail API
              </button>
              <button
                type="button"
                onClick={() => router.push('/onboarding')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-[#EBF5FB] hover:text-[#1A6FA8] transition"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Cài đặt lịch học
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => router.push('/tree')}
              className="sm:hidden inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#E8FBF0] text-[#1A9950] text-xs font-bold"
              title="Về Cây học"
            >
              <Home className="w-4 h-4" />
              Home
            </button>
            <button
              type="button"
              onClick={() => router.push('/onboarding')}
              className="sm:hidden p-2 rounded-xl bg-[#EBF5FB] text-[#1A6FA8]"
              title="Cài đặt lịch học"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <div className="text-right">
              <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5 justify-end">
                {user.username ? `@${user.username}` : user.name}
                <ShieldCheck className="w-4 h-4 text-[#2ECC71]" />
              </div>
              <div className="text-xs text-slate-500">{user.email}</div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 transition"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Auth Status Banner */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#AED6F1]/70 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full bg-[#E8FBF0] text-[#1A9950]">
              Phương thức: {user.authProvider === 'google' ? 'Google OAuth2' : 'Email + OTP'}
            </div>
            <p className="text-sm text-slate-600 pt-1">
              {user.hasGoogleGmailAccess
                ? 'Tài khoản đã cấp quyền Gmail API. Bạn có thể Check mail & Gửi mail trực tiếp bên dưới!'
                : 'Bạn đang đăng nhập bằng Email/Mật khẩu. Hãy đăng nhập bằng Google để dùng tính năng Check & Gửi mail qua Gmail API.'}
            </p>
          </div>
          {!user.hasGoogleGmailAccess && (
            <a
              href={authApi.getGoogleLoginUrl()}
              className="gradient-brand text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow hover:opacity-95 transition"
            >
              Liên kết Google / Gmail API
            </a>
          )}
        </div>

        {/* Gmail API Features: Filtered Inbox + Feedback to Admin */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Check Mail (Chỉ lọc thư NihongoStudy / Admin / Góp ý) */}
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-[#A8F0C6]/70 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Inbox className="w-5 h-5 text-[#2ECC71]" />
                <h2 className="font-bold text-base text-slate-800">Hộp thư NihongoStudy</h2>
              </div>
              <button
                onClick={() => handleFetchEmails()}
                disabled={loadingMails || !user.hasGoogleGmailAccess}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-[#E8FBF0] text-[#1A9950] hover:bg-[#A8F0C6]/50 disabled:opacity-50 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingMails ? 'animate-spin' : ''}`} />
                {loadingMails ? 'Đang tải...' : 'Tải hộp thư'}
              </button>
            </div>

            <p className="text-[11px] text-slate-500 mb-3">
              🔒 Bảo mật riêng tư: Chỉ lọc thư từ <strong>Admin NihongoStudy</strong> hoặc{' '}
              <strong>Góp ý bạn đã gửi</strong> (không hiển thị thư cá nhân khác).
            </p>

            {/* Filter tabs */}
            <div className="flex gap-1.5 mb-3 bg-slate-100 p-1 rounded-xl">
              {[
                { id: 'all', label: 'Tất cả liên quan' },
                { id: 'from_admin', label: 'Từ Admin' },
                { id: 'feedback_sent', label: 'Góp ý đã gửi' },
              ].map((tabItem) => (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => {
                    const nextFilter = tabItem.id as 'all' | 'from_admin' | 'feedback_sent';
                    setMailFilter(nextFilter);
                    if (user.hasGoogleGmailAccess) handleFetchEmails(nextFilter);
                  }}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition ${
                    mailFilter === tabItem.id
                      ? 'bg-white text-[#1A9950] shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tabItem.label}
                </button>
              ))}
            </div>

            {mailError && (
              <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs">
                {mailError}
              </div>
            )}

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  <Mail className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  Chưa có thư NihongoStudy nào ở mục này. Bấm &ldquo;Tải hộp thư&rdquo; để làm mới!
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-[#EBF5FB]/50 transition"
                  >
                    <div className="font-bold text-xs text-slate-800 truncate">{msg.subject}</div>
                    <div className="text-[11px] text-[#1A6FA8] truncate mt-0.5">{msg.from}</div>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{msg.snippet}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Send Mail (Góp ý tới Admin hoặc Gửi tùy chỉnh) */}
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-[#AED6F1]/70">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-[#3498DB]" />
                <h2 className="font-bold text-base text-slate-800">
                  {sendMode === 'feedback' ? 'Gửi Góp ý tới Admin' : 'Gửi Mail (Gmail API)'}
                </h2>
              </div>

              <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px]">
                <button
                  type="button"
                  onClick={() => setSendMode('feedback')}
                  className={`px-2.5 py-1 rounded-md font-bold transition ${
                    sendMode === 'feedback' ? 'bg-white text-[#1A6FA8] shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Góp ý Admin
                </button>
                <button
                  type="button"
                  onClick={() => setSendMode('custom')}
                  className={`px-2.5 py-1 rounded-md font-bold transition ${
                    sendMode === 'custom' ? 'bg-white text-[#1A6FA8] shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Gửi tự do
                </button>
              </div>
            </div>

            {sendSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-[#E8FBF0] border border-[#A8F0C6] text-[#1A9950] text-xs font-medium">
                {sendSuccess}
              </div>
            )}

            <form onSubmit={handleSendEmail} className="space-y-3.5">
              {sendMode === 'feedback' ? (
                <div className="p-3 rounded-xl bg-[#EBF5FB] border border-[#AED6F1] text-xs text-[#1A6FA8]">
                  <strong>Người nhận:</strong> Admin NihongoStudy{' '}
                  {adminEmail ? `(${adminEmail})` : '(chưa cấu hình GMAIL_SENDER_EMAIL)'}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Người nhận (Email)
                  </label>
                  <input
                    type="email"
                    required
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="nguoinhan@gmail.com"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#3498DB]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {sendMode === 'feedback' ? 'Chủ đề góp ý' : 'Tiêu đề'}
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={
                    sendMode === 'feedback'
                      ? 'VD: Góp ý về bài thi N5 / Báo lỗi giao diện'
                      : 'Chào bạn từ NihongoStudy!'
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#3498DB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nội dung</label>
                <textarea
                  rows={4}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={
                    sendMode === 'feedback'
                      ? 'Chia sẻ ý kiến đóng góp của bạn cho đội ngũ NihongoStudy...'
                      : 'Nhập nội dung email...'
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#3498DB]"
                />
              </div>

              <button
                type="submit"
                disabled={sendingMail || !user.hasGoogleGmailAccess}
                className="w-full gradient-brand text-white font-bold py-2.5 rounded-xl shadow hover:opacity-95 disabled:opacity-50 transition text-sm"
              >
                {sendingMail
                  ? 'Đang gửi...'
                  : sendMode === 'feedback'
                    ? '📤 Gửi Góp ý tới Admin'
                    : '📤 Gửi Email qua Gmail API'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
