'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, User, ArrowLeft, CheckCircle2, Sparkles, RefreshCw } from 'lucide-react';
import { authApi } from '@/services/api';

type AuthStep = 'form' | 'otp';
type AuthTab = 'login' | 'register';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tab, setTab] = useState<AuthTab>('login');
  const [step, setStep] = useState<AuthStep>('form');

  const [identifier, setIdentifier] = useState(''); // Login bằng Gmail hoặc Username
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [resendTimer, setResendTimer] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const errParam = searchParams.get('error');
    if (errParam === 'google_auth_cancelled') {
      setErrorMsg('Bạn đã hủy đăng nhập Google.');
    } else if (errParam === 'google_auth_failed') {
      setErrorMsg('Đăng nhập Google thất bại. Vui lòng kiểm tra cấu hình Google OAuth trong backend/.env.');
    }
  }, [searchParams]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (tab === 'register') {
        if (password !== confirmPassword) {
          setErrorMsg('Mật khẩu xác nhận không khớp.');
          setLoading(false);
          return;
        }
        const res = await authApi.register({ username, email, password, confirmPassword });
        setSuccessMsg(res.message);
        if (res.devOtpHint) setDevOtpHint(res.devOtpHint);
        setResendTimer(60);
        setStep('otp');
      } else {
        const res = await authApi.login({ identifier, password });
        localStorage.setItem('nihongo_token', res.token);
        router.push(res.user.onboardingCompleted ? '/tree' : '/onboarding');
      }
    } catch (err) {
      const error = err as Error & { requireOtp?: boolean; email?: string };
      setErrorMsg(error.message);
      if (error.requireOtp) {
        if (error.email) setEmail(error.email);
        setResendTimer(60);
        setStep('otp');
      }
    } finally {
      setLoading(false);
    }
  }

  function handleOtpChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const next = [...otpDigits];
    next[index] = value.slice(-1);
    setOtpDigits(next);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setErrorMsg('Vui lòng nhập đủ 6 chữ số OTP.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({ email, code });
      localStorage.setItem('nihongo_token', res.token);
      router.push(res.user.onboardingCompleted ? '/tree' : '/onboarding');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (resendTimer > 0) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await authApi.resendOtp({ email });
      setSuccessMsg(res.message);
      if (res.devOtpHint) setDevOtpHint(res.devOtpHint);
      setResendTimer(60);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8FBF0] via-[#F8FFFE] to-[#EBF5FB] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#2ECC71]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#3498DB]/15 blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-white/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#A8F0C6]/60 overflow-hidden z-10">
        {/* Left Mascot Showcase */}
        <div className="md:col-span-5 gradient-brand p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <span className="text-3xl bg-white/20 p-2 rounded-2xl backdrop-blur-sm">🐼</span>
              <div>
                <h1 className="font-game text-xl font-black tracking-tight leading-none">
                  NihongoStudy
                </h1>
                <p className="font-jp text-xs text-white/85 mt-0.5">にほんごスタディ</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold leading-snug mb-3">
              Hành trình tiếng Nhật từ N5 đến N1!
            </h2>
            <p className="text-sm text-white/90 leading-relaxed">
              Vượt qua 1000+ chặng đường cùng gấu trúc <strong>Mochi</strong> và cô giáo{' '}
              <strong>Hana-sensei</strong>.
            </p>
          </div>

          {/* Mascots illustration */}
          <div className="my-8 bg-white/15 border border-white/25 rounded-2xl p-5 backdrop-blur-sm text-center">
            <div className="relative inline-block">
              <div className="text-4xl animate-bounce -mb-2">🐼</div>
              <div className="text-6xl">👩‍🏫</div>
            </div>
            <p className="text-xs font-medium mt-3 bg-white/20 rounded-xl py-1.5 px-3 inline-block">
              &ldquo;Chào mừng bạn! Đăng nhập để bắt đầu nhé 🌸&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/85">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Tích hợp Google Auth · Gmail OTP · AI Hana-sensei</span>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          {step === 'form' ? (
            <>
              {/* Tabs */}
              <div className="flex bg-slate-100 p-1 rounded-2xl mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    tab === 'login'
                      ? 'bg-white text-[#1A9950] shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    tab === 'register'
                      ? 'bg-white text-[#1A6FA8] shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Đăng ký mới
                </button>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="mb-4 p-3 rounded-xl bg-[#E8FBF0] border border-[#A8F0C6] text-[#1A9950] text-xs font-medium">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-4">
                {tab === 'register' ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Gmail
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="ban@gmail.com"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Username
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          minLength={3}
                          maxLength={20}
                          pattern="[a-zA-Z0-9_]+"
                          title="3–20 ký tự, chỉ gồm chữ cái, số và dấu gạch dưới (_)"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="vd: mochi_chan99"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Mật khẩu
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Tối thiểu 6 ký tự"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Xác nhận mật khẩu
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Nhập lại mật khẩu"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Gmail hoặc Username
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="ban@gmail.com hoặc mochi_chan99"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Mật khẩu
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Nhập mật khẩu"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
                        />
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full gradient-brand text-white font-bold py-3 rounded-xl shadow-md hover:opacity-95 transition disabled:opacity-60 text-sm"
                >
                  {loading
                    ? 'Đang xử lý...'
                    : tab === 'login'
                      ? '🎌 Đăng nhập ngay'
                      : '📧 Đăng ký & Nhận mã OTP'}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400 font-medium">hoặc tiếp tục với</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Google OAuth Button */}
              <a
                href={authApi.getGoogleLoginUrl()}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition font-semibold text-sm text-slate-700 shadow-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.91 6.16-4.91z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-2 3.72-4.93 3.72-8.69z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.7-2.87c-.98.66-2.23 1.06-3.58 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                </svg>
                Đăng nhập với Google (Gmail API)
              </a>
            </>
          ) : (
            /* F02: OTP Verification */
            <div>
              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-5"
              >
                <ArrowLeft className="w-4 h-4" />
                Quay lại
              </button>

              <div className="bg-[#E8FBF0] border border-[#A8F0C6] rounded-2xl p-4 mb-5 flex items-start gap-3">
                <span className="text-2xl">👩‍🏫</span>
                <div className="text-xs text-[#1A9950] leading-relaxed">
                  <strong>Hana-sensei:</strong> &ldquo;Mình đã gửi mã xác nhận 6 số tới{' '}
                  <span className="underline font-semibold">{email}</span> rồi nhé! Kiểm tra hộp thư
                  Gmail của bạn nha 📧&rdquo;
                </div>
              </div>

              {devOtpHint && (
                <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <strong>[Dev Mode — Chưa cấu hình GMAIL_REFRESH_TOKEN]:</strong> Mã OTP thử nghiệm
                  của bạn là <span className="font-mono font-bold text-sm">{devOtpHint}</span>
                </div>
              )}

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                  {errorMsg}
                </div>
              )}
              {successMsg && !errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-[#EBF5FB] border border-[#AED6F1] text-[#1A6FA8] text-xs font-medium">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-3 text-center">
                    Nhập mã OTP 6 chữ số
                  </label>
                  <div className="flex justify-center gap-2 sm:gap-3">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-game font-extrabold rounded-xl border-2 border-slate-200 focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/25 focus:outline-none text-[#1A9950]"
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full gradient-brand text-white font-bold py-3 rounded-xl shadow-md hover:opacity-95 transition flex items-center justify-center gap-2 text-sm disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {loading ? 'Đang xác nhận...' : 'Xác nhận OTP'}
                </button>
              </form>

              <div className="mt-5 text-center text-xs text-slate-500">
                Chưa nhận được mã?{' '}
                <button
                  type="button"
                  disabled={resendTimer > 0 || loading}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1 font-bold text-[#3498DB] hover:underline disabled:text-slate-400 disabled:no-underline"
                >
                  <RefreshCw className="w-3 h-3" />
                  {resendTimer > 0 ? `Gửi lại (${resendTimer}s)` : 'Gửi lại mã OTP'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang tải...</div>}>
      <AuthContent />
    </Suspense>
  );
}
