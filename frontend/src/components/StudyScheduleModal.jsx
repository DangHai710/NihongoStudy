'use client';

import React, { useState } from 'react';
import { Bell, CheckCircle2, Clock, Mail, Send, X } from 'lucide-react';
import { userApi } from '@/services/api';

const TIME_SLOTS = [
  { id: '06:00-08:00', label: 'Sáng (6:00 – 8:00)', emoji: '🌅' },
  { id: '12:00-14:00', label: 'Trưa (12:00 – 14:00)', emoji: '☀️' },
  { id: '19:00-21:00', label: 'Tối (19:00 – 21:00)', emoji: '🌙' },
  { id: 'custom', label: 'Tự chọn giờ', emoji: '⏰' },
];

const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function StudyScheduleModal({ user, onClose, onSaved }) {
  const initialSlot = user?.studyTimeSlot || '19:00-21:00';
  const isPreset = TIME_SLOTS.some((s) => s.id === initialSlot && s.id !== 'custom');

  const [timeSlot, setTimeSlot] = useState(isPreset ? initialSlot : 'custom');
  const [customTime, setCustomTime] = useState(isPreset ? '20:00' : initialSlot);
  const [studyDays, setStudyDays] = useState(
    Array.isArray(user?.studyDays) && user.studyDays.length > 0
      ? user.studyDays
      : ['T2', 'T4', 'T6']
  );
  const [notifyPush, setNotifyPush] = useState(user?.notifyPush ?? true);
  const [notifyEmail, setNotifyEmail] = useState(user?.notifyEmail ?? true);

  const [saving, setSaving] = useState(false);
  const [testingNotif, setTestingNotif] = useState(false);
  const [feedback, setFeedback] = useState('');

  function toggleDay(day) {
    setStudyDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      const finalSlot = timeSlot === 'custom' ? customTime : timeSlot;
      if (notifyPush && typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'default') {
          await Notification.requestPermission().catch(() => {});
        }
      }
      const res = await userApi.saveOnboarding({
        studyTimeSlot: finalSlot,
        studyDays,
        notifyPush,
        notifyEmail,
      });
      if (onSaved) onSaved(res.user);
      onClose();
    } catch (err) {
      setFeedback(err.message || 'Không thể lưu lịch học.');
    } finally {
      setSaving(false);
    }
  }

  async function handleTestReminder() {
    setTestingNotif(true);
    setFeedback('');
    try {
      // 1. Test thông báo trình duyệt nếu người dùng bật Push
      if (notifyPush && typeof window !== 'undefined' && 'Notification' in window) {
        const perm =
          Notification.permission === 'granted'
            ? 'granted'
            : await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification('🐼 NihongoStudy — Nhắc nhở học tập!', {
            body: `Đến giờ học tiếng Nhật rồi ${user?.name || 'bạn'} ơi! 🌸`,
          });
        }
      }

      // 2. Test gửi email nhắc nhở nếu người dùng bật Email
      if (notifyEmail) {
        const res = await userApi.sendTestReminder();
        setFeedback(`✅ ${res.message}`);
      } else {
        setFeedback('✅ Đã gửi thông báo nhắc nhở lên màn hình!');
      }
    } catch (err) {
      setFeedback(err.message || 'Không thể gửi thông báo thử.');
    } finally {
      setTestingNotif(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-[94vw] max-w-xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 shadow-2xl border-2 border-[#A8F0C6] dark:border-slate-700 relative space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 bg-[#E8FBF0] dark:bg-slate-800 border border-[#A8F0C6] dark:border-slate-700 rounded-2xl p-4">
          <span className="text-3xl">⏰</span>
          <div>
            <h2 className="font-game text-lg font-black text-[#1A9950] dark:text-emerald-400">
              Cài đặt Lịch học &amp; Nhắc nhở
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Mochi sẽ nhắc bạn học đúng giờ qua màn hình thiết bị hoặc Gmail!
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Khung giờ */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
              <Clock className="w-4 h-4 text-[#2ECC71]" />
              Khung giờ học mỗi ngày
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setTimeSlot(slot.id)}
                  className={`p-2.5 rounded-xl border-2 text-xs font-bold transition ${
                    timeSlot === slot.id
                      ? 'border-[#2ECC71] bg-[#E8FBF0] text-[#1A9950]'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <div className="text-base mb-0.5">{slot.emoji}</div>
                  {slot.label}
                </button>
              ))}
            </div>
            {timeSlot === 'custom' && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">Giờ cụ thể:</span>
                <input
                  type="time"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
                />
              </div>
            )}
          </div>

          {/* Ngày học trong tuần */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
              Ngày học trong tuần
            </label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => {
                const active = studyDays.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className={`w-10 h-9 rounded-xl text-xs font-bold transition border ${
                      active
                        ? 'gradient-brand text-white border-transparent shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kênh nhận thông báo */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              Kênh gửi thông báo nhắc nhở:
            </label>
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyPush}
                onChange={(e) => setNotifyPush(e.target.checked)}
                className="w-4 h-4 accent-[#2ECC71]"
              />
              <Bell className="w-4 h-4 text-[#3498DB]" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Thông báo lên màn hình máy tính / điện thoại (Browser Push)
              </span>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
                className="w-4 h-4 accent-[#2ECC71]"
              />
              <Mail className="w-4 h-4 text-[#2ECC71]" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Gửi email nhắc nhở tới Gmail ({user?.email})
              </span>
            </label>
          </div>

          {feedback && (
            <div className="p-3 rounded-xl bg-[#EBF5FB] border border-[#AED6F1] text-[#1A6FA8] text-xs font-semibold">
              {feedback}
            </div>
          )}

          {/* Footer actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={testingNotif}
              onClick={handleTestReminder}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EBF5FB] text-[#1A6FA8] text-xs font-bold hover:bg-[#AED6F1]/50 transition"
            >
              <Send className="w-3.5 h-3.5" />
              {testingNotif ? 'Đang gửi thử...' : 'Gửi nhắc nhở thử ngay'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold"
              >
                Để sau
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl gradient-brand text-white text-xs font-bold shadow-md hover:opacity-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                {saving ? 'Đang lưu...' : 'Lưu lịch học'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
