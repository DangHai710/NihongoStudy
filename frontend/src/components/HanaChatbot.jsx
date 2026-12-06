'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Shield, Sparkles, Trash2, X } from 'lucide-react';
import { chatApi } from '@/services/api';

const QUICK_PROMPTS = [
  'Giải thích từ 私 (watashi)',
  'Phân biệt trợ từ は và が',
  'Cách dùng 〜ています',
];

export function HanaChatbot({ context = {} }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const bottomRef = useRef(null);

  // Tự cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending, open]);

  // Tải lịch sử chat lần đầu khi mở hộp thoại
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

  // Lắng nghe sự kiện từ các nút "Hỏi Hana-sensei về câu này" trên toàn app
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
  }, [context]);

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
      const res = await chatApi.sendMessage(trimmed, overrideContext || context);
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
        <div className="mb-3 w-[340px] sm:w-[380px] bg-white rounded-3xl shadow-2xl border border-[#A8F0C6] overflow-hidden flex flex-col max-h-[540px]">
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
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F8FFFE] min-h-[260px]">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="bg-[#E8FBF0] border border-[#A8F0C6] text-[#1A9950] p-3 rounded-2xl rounded-tl-none text-xs leading-relaxed">
                  &ldquo;Xin chào! Mình là <strong>Hana-sensei</strong> 🌸 Bạn muốn hỏi nghĩa từ vựng, chữ Kanji hay cách dùng ngữ pháp nào không?&rdquo;
                </div>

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
                        className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-[#AED6F1] text-[#1A6FA8] hover:bg-[#EBF5FB] transition text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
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
                        : 'bg-white border border-[#A8F0C6] text-slate-700 rounded-tl-none shadow-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#A8F0C6] text-[#1A9950] px-3.5 py-2 rounded-2xl rounded-tl-none text-xs font-semibold animate-pulse">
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

          {/* Input form */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi từ vựng, Kanji, cách dùng..."
              disabled={sending}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2ECC71]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="p-2.5 rounded-xl gradient-brand text-white shadow hover:opacity-95 disabled:opacity-40 transition"
              title="Gửi"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-14 h-14 rounded-full gradient-brand text-white shadow-xl hover:scale-105 transition flex items-center justify-center relative"
        title="Hỏi Hana-sensei (Gemini AI)"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 text-base">🐼</span>
      </button>
    </div>
  );
}
