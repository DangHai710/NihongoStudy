'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Lock, MessageCircle, Send, Shield, Sparkles, Trash2, X } from 'lucide-react';
import { chatApi } from '@/services/api';
import { FlashSaleModal } from '@/components/FlashSaleModal';

const QUICK_PROMPTS = [
  'Giải thích từ 私 (watashi)',
  'Phân biệt trợ từ は và が',
  'Cách dùng 〜ています',
];

const AI_MODELS = [
  { id: 'gemini-2.5-flash', label: '⚡ 2.5 Flash', planId: null },
  { id: 'gemini-2.0-flash', label: '✨ 2.0 Flash', planId: 'ai_flash' },
  { id: 'gemini-2.5-pro', label: '👑 2.5 Pro', planId: 'monthly' },
];

function isModelUnlocked(tier, modelId) {
  if (modelId === 'gemini-2.5-flash') return true;
  if (modelId === 'gemini-2.0-flash') {
    return ['ai_flash', 'pro_monthly', 'pro_yearly'].includes(tier);
  }
  if (modelId === 'gemini-2.5-pro') {
    return ['pro_monthly', 'pro_yearly'].includes(tier);
  }
  return false;
}

/**
 * Nhân vật Hana áo dài trắng cầm quạt đứng ở góc phải khung chat giới thiệu
 */
function HanaAvatarStanding() {
  return (
    <svg
      viewBox="0 0 90 125"
      className="w-16 h-24 shrink-0 drop-shadow-sm select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Búi tóc + hoa trắng */}
      <circle cx="58" cy="24" r="7" fill="#18181B" />
      <circle cx="60" cy="18" r="3" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
      <circle cx="64" cy="21" r="2.5" fill="#FFFDF5" stroke="#E2E8F0" strokeWidth="0.8" />

      {/* Quần lụa đỏ sẫm lộ nhẹ */}
      <path d="M35 88 L55 88 L56 116 L34 116 Z" fill="#881337" />

      {/* Áo dài trắng kem */}
      <path
        d="M31 48 C34 42, 56 42, 59 48 L64 112 C54 115, 36 115, 26 112 Z"
        fill="#FFFDF5"
        stroke="#E5E0D0"
        strokeWidth="1.5"
      />
      {/* Tay áo lỡ cầm quạt */}
      <path d="M31 48 C23 58, 22 68, 26 75 L35 73 C34 65, 36 56, 38 52 Z" fill="#FFFDF5" stroke="#E5E0D0" strokeWidth="1.2" />
      {/* Quạt tròn nan tre */}
      <line x1="35" y1="73" x2="45" y2="62" stroke="#A16207" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M35 62 C30 54, 36 46, 46 46 C52 46, 58 53, 53 61 C48 66, 39 66, 35 62 Z"
        fill="#FEF3C7"
        stroke="#78350F"
        strokeWidth="1.2"
      />
      {/* Đầu & Tóc đen đầy đặn */}
      <ellipse cx="45" cy="24" rx="14" ry="13.5" fill="#18181B" />
      <ellipse cx="45" cy="27" rx="11" ry="12" fill="#FDE2C8" />
      <path d="M33 24 C34 14, 56 14, 57 24 C53 18, 48 17, 45 20 C42 17, 37 18, 33 24 Z" fill="#18181B" />
      <circle cx="40.5" cy="27" r="1.4" fill="#1E293B" />
      <circle cx="49.5" cy="27" r="1.4" fill="#1E293B" />
      <path d="M42.5 32.5 Q45 34.5 47.5 32.5" stroke="#E11D48" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function HanaChatbot({ context = {}, user = null, onOpenUpgrade = null }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [localUpgradePlan, setLocalUpgradePlan] = useState(null);
  const [localTierOverride, setLocalTierOverride] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const effectiveTier = localTierOverride || user?.subscriptionTier || 'free';

  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending, open]);

  useEffect(() => {
    if (!open || historyLoaded) return;
    let cancelled = false;
    async function load() {
      try {
        const res = await chatApi.getHistory();
        if (!cancelled) {
          setMessages(res.messages || []);
          setHistoryLoaded(true);
        }
      } catch {
        if (!cancelled) setHistoryLoaded(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [open, historyLoaded]);

  useEffect(() => {
    function handleAskEvent(e) {
      const detail = e.detail || {};
      setOpen(true);
      if (detail.prompt) {
        sendUserPrompt(detail.prompt, detail.context || context);
      }
    }
    window.addEventListener('nihongo:ask-hana', handleAskEvent);
    return () => window.removeEventListener('nihongo:ask-hana', handleAskEvent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context, selectedModel]);

  async function sendUserPrompt(text, overrideContext) {
    const trimmed = String(text || '').trim();
    if (!trimmed || sending) return;

    setErrorMsg(null);
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await chatApi.sendMessage(trimmed, overrideContext || context, selectedModel);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserMsg.id),
        res.userMessage,
        res.assistantMessage,
      ]);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể kết nối Hana-sensei lúc này.');
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendUserPrompt(input);
  }

  async function handleClearHistory() {
    try {
      await chatApi.clearHistory();
      setMessages([]);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 w-[92vw] sm:w-[460px] md:w-[500px] h-[74vh] max-h-[740px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-[#A8F0C6] dark:border-slate-700 overflow-hidden flex flex-col">
          {/* Header */}
          <div className="gradient-brand p-3.5 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center text-xl">
                👩‍🏫
              </div>
              <div>
                <div className="text-sm font-bold flex items-center gap-1">
                  Hana-sensei AI
                  <Sparkles className="w-3.5 h-3.5 text-yellow-200" />
                </div>
                <div className="text-[10px] opacity-90">Trợ lý tiếng Nhật · Gemini API</div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="p-1.5 hover:bg-white/20 rounded-xl transition"
                  title="Xóa lịch sử trò chuyện"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 hover:bg-white/20 rounded-xl transition"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Guardrail badge khi đang chơi / thi */}
          {context?.isPlayingOrTesting && (
            <div className="bg-[#EBF5FB] border-b border-[#AED6F1] px-3.5 py-2 text-[11px] text-[#1A6FA8] flex items-center gap-1.5 shrink-0">
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>
                Chế độ đang chơi/thi: Chỉ giải thích từ &amp; ngữ pháp, <strong>không tiết lộ đáp án</strong>.
              </span>
            </div>
          )}

          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F8FFFE] dark:bg-slate-950 min-h-[260px]">
            {/* Thẻ giới thiệu kèm nhân vật Hana đứng bên phải */}
            <div className="bg-[#E8FBF0] dark:bg-slate-800 border border-[#A8F0C6] dark:border-slate-700 rounded-2xl p-3 flex items-center justify-between gap-2">
              <div className="text-xs text-[#1A9950] dark:text-emerald-300 leading-relaxed space-y-1">
                <p>
                  &ldquo;Xin chào! Mình là <strong>Hana-sensei</strong> 🌸 Mình sẽ giúp bạn giải thích từ vựng, chữ Kanji và ngữ pháp tiếng Nhật nhé!&rdquo;
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Mẹo: Bạn có thể chọn nâng cấp Model AI ngay phía dưới khung chat.
                </p>
              </div>
              <HanaAvatarStanding />
            </div>

            {messages.length === 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  Gợi ý câu hỏi nhanh:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendUserPrompt(q)}
                      className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-[#AED6F1] dark:border-slate-700 text-[#1A6FA8] dark:text-sky-400 hover:bg-[#EBF5FB] transition text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'gradient-brand text-white rounded-br-none shadow-sm'
                        : 'bg-white dark:bg-slate-800 border border-[#A8F0C6] dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-none shadow-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 border border-[#A8F0C6] text-[#1A9950] px-3.5 py-2 rounded-2xl rounded-tl-none text-xs font-semibold animate-pulse">
                  Hana-sensei đang suy nghĩ... ✍️
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-[11px]">
                {errorMsg}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Khung nhập chat + Dòng chọn Model nằm chung trong 1 khung bo tròn giống giao diện hiện đại */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-[#F8FFFE] dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 shrink-0 relative"
          >
            {/* Popup menu chọn Model xổ lên trên */}
            {modelMenuOpen && (
              <div className="absolute left-3 bottom-14 w-60 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-[#A8F0C6] dark:border-slate-700 p-1.5 z-50 space-y-1">
                <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Chọn Model Gemini AI
                </div>
                {AI_MODELS.map((m) => {
                  const unlocked = isModelUnlocked(effectiveTier, m.id);
                  const isActive = selectedModel === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setModelMenuOpen(false);
                        if (!unlocked) {
                          if (onOpenUpgrade) onOpenUpgrade(m.planId);
                          else setLocalUpgradePlan(m.planId);
                          return;
                        }
                        setSelectedModel(m.id);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold transition ${
                        isActive
                          ? 'bg-[#E8FBF0] text-[#1A9950]'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <span>{m.label}</span>
                      {!unlocked && <Lock className="w-3.5 h-3.5 text-amber-500" />}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="rounded-2xl border border-[#A8F0C6] dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 shadow-sm focus-within:border-[#2ECC71] focus-within:ring-2 focus-within:ring-[#2ECC71]/15 transition space-y-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Hỏi bất kỳ từ vựng, Kanji, cách dùng nào..."
                disabled={sending}
                className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none px-1"
              />

              <div className="flex items-center justify-between gap-2 pt-0.5">
                {/* Pill chọn Model nằm ngay góc dưới trái trong khung chat */}
                <button
                  type="button"
                  onClick={() => setModelMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-[#E8FBF0] dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 transition"
                >
                  <Sparkles className="w-3 h-3 text-[#2ECC71]" />
                  <span>{AI_MODELS.find((m) => m.id === selectedModel)?.label || 'Gemini 2.5 Flash'}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="w-8 h-8 rounded-full gradient-brand text-white shadow hover:opacity-95 disabled:opacity-40 transition flex items-center justify-center shrink-0"
                  title="Gửi câu hỏi"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Floating toggle button (ẩn khi đang mở popup chat, hiện lại khi ấn X) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-14 h-14 rounded-full gradient-brand text-white shadow-xl hover:scale-105 transition flex items-center justify-center relative"
          title="Hỏi Hana-sensei (Gemini AI)"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 text-base">🐼</span>
        </button>
      )}

      {localUpgradePlan && (
        <FlashSaleModal
          initialPlan={localUpgradePlan}
          onClose={() => setLocalUpgradePlan(null)}
          onUpgraded={(updatedUser) => {
            if (updatedUser?.subscriptionTier) {
              setLocalTierOverride(updatedUser.subscriptionTier);
            }
          }}
        />
      )}
    </div>
  );
}
