'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen, Check, CircleHelp, Flame, LockKeyhole, LogOut, RotateCcw, Sparkles, Star, Trophy, X, History as HistoryIcon } from 'lucide-react';
import { authApi, learningApi } from '@/services/api';
import { HanaChatbot } from '@/components/HanaChatbot';

const jlptBands = [
  { name: 'N5', range: [1, 200], color: 'from-emerald-400 to-green-600', soft: 'bg-emerald-50 text-emerald-700', icon: '🌱' },
  { name: 'N4', range: [201, 400], color: 'from-sky-400 to-blue-600', soft: 'bg-sky-50 text-sky-700', icon: '🌿' },
  { name: 'N3', range: [401, 600], color: 'from-violet-400 to-purple-600', soft: 'bg-violet-50 text-violet-700', icon: '🌸' },
  { name: 'N2', range: [601, 800], color: 'from-orange-400 to-rose-500', soft: 'bg-orange-50 text-orange-700', icon: '⛩️' },
  { name: 'N1', range: [801, 1000], color: 'from-rose-400 to-pink-600', soft: 'bg-rose-50 text-rose-700', icon: '🏆' },
];

function ProgressBar({ value, color = 'bg-emerald-500' }) {
  return <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden"><div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.min(100, value)}%` }} /></div>;
}

function StudyModal({ level, onClose, onComplete }) {
  const [step, setStep] = useState('lesson');
  const [answer, setAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setStep('lesson');
    setAnswer(null);
    setResult(null);
    setError('');
  }, [level.challenge.id]);

  async function submit() {
    if (answer === null || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const response = await learningApi.submitAnswer(level.id, level.challenge.id, answer);
      setResult(response);
      setStep('result');
      onComplete(response);
    } catch (err) {
      setError(err.message || 'Chưa gửi được câu trả lời.');
    } finally {
      setSubmitting(false);
    }
  }

  const next = () => {
    onClose();
    if (result?.correct && result.nextLevel) onComplete({ ...result, openNext: true });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-lg">📖</div><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-600">{level.jlpt} · Level {level.id}</p><p className="font-extrabold text-slate-800">{level.title}</p></div></div>
          <button onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100" aria-label="Đóng bài học"><X size={20} /></button>
        </div>
        <div className="px-5 py-6 sm:px-7 sm:py-8">
          {step === 'lesson' && <>
            <div className="mb-6 flex items-center justify-between text-xs font-bold text-slate-400"><span className="text-emerald-600">① HỌC TỪ</span><span>② KIỂM TRA</span><span>③ KẾT QUẢ</span></div>
            <div className="rounded-[1.5rem] bg-gradient-to-br from-emerald-50 to-sky-50 p-6 text-center sm:p-9"><p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-emerald-700">Từ vựng hôm nay · {level.challenge.type === 'reading' ? 'Luyện cách đọc' : 'Luyện nghĩa'}</p><p className="font-jp text-4xl font-black text-slate-800 sm:text-5xl">{level.challenge.word}</p><p className="mt-2 font-jp text-lg font-bold text-slate-500">{level.challenge.reading}</p><p className="mt-3 text-base font-extrabold text-emerald-700">{level.challenge.meaning}</p><p className="mt-1 text-[10px] font-semibold text-slate-400">Nghĩa tiếng Anh theo từ điển nguồn</p>{level.challenge.example && <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-white bg-white/80 p-4 text-left"><p className="font-jp text-base font-bold text-slate-700">{level.challenge.example}</p>{level.challenge.exampleTranslation && <p className="mt-1 text-sm text-slate-500">{level.challenge.exampleTranslation}</p>}</div>}</div>
            <button onClick={() => setStep('quiz')} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 font-extrabold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-600">Mình đã nhớ, làm bài kiểm tra <ArrowRight size={18} /></button>
          </>}
          {step === 'quiz' && <>
            <div className="mb-6 flex items-center justify-between text-xs font-bold text-slate-400"><span className="text-emerald-600">✓ HỌC TỪ</span><span className="text-emerald-600">② KIỂM TRA</span><span>③ KẾT QUẢ</span></div>
            <div className="mb-5 flex items-center gap-2 text-sm font-bold text-slate-500"><CircleHelp size={17} className="text-sky-500" /> Câu hỏi nhanh · 1 câu</div>
            <h2 className="mb-6 text-2xl font-black leading-snug text-slate-800">{level.challenge.question}</h2>
            <div className="space-y-3">{level.challenge.options.map((option, index) => <button key={option} onClick={() => setAnswer(index)} className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left font-bold transition ${answer === index ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-slate-100 text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/50'}`}><span className={`flex h-8 w-8 items-center justify-center rounded-xl text-sm ${answer === index ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
            {error && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-600">{error}</p>}
            <button disabled={answer === null || submitting} onClick={submit} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 font-extrabold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? 'Đang kiểm tra…' : 'Kiểm tra đáp án'} <ArrowRight size={18} /></button>
          </>}
          {step === 'result' && <div className="py-3 text-center sm:py-6">
            <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[1.7rem] ${result.correct ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>{result.correct ? <Trophy size={38} /> : <RotateCcw size={34} />}</div>
            <h2 className="text-3xl font-black text-slate-800">{result.correct ? 'Tuyệt vời!' : 'Cố gắng thêm nhé!'}</h2>
            <p className="mt-2 text-slate-500">{result.correct ? 'Bạn đã hoàn thành level này và nhận được 10 XP.' : 'Học lại từ vựng rồi thử lại, bạn làm được mà!'}</p>
            <div className="my-6 rounded-2xl bg-slate-50 p-4 text-left"><p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">Giải thích</p><p className="font-semibold leading-relaxed text-slate-700">{result.explanation}</p>{!result.correct && <p className="mt-2 text-sm font-bold text-emerald-700">Đáp án đúng: {level.challenge.options[result.answer]}</p>}</div>
            <button onClick={result.correct ? next : () => onComplete({ reloadLevel: level.id })} className="w-full rounded-2xl bg-emerald-500 py-4 font-extrabold text-white hover:bg-emerald-600">{result.correct ? result.nextLevel ? `Tiếp tục Level ${result.nextLevel} →` : level.progress?.completed ? 'Đã lưu kết quả chơi lại ✓' : 'Hoàn thành hành trình! 🎉' : 'Thử câu mới trong level này'}</button>
          </div>}
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [tree, setTree] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyFilter, setHistoryFilter] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [selectedBand, setSelectedBand] = useState('N5');
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const loadTree = useCallback(async () => {
    const response = await learningApi.getTree();
    setTree(response);
  }, []);
  const loadHistory = useCallback(async (incorrect = historyFilter === 'incorrect') => {
    const response = await learningApi.getHistory(incorrect);
    setHistory(response.attempts);
  }, [historyFilter]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [profile] = await Promise.all([authApi.getMe(), loadTree(), loadHistory()]);
        if (active) setUser(profile.user);
      } catch (error) {
        if (active) {
          setPageError(error.message || 'Không tải được dữ liệu học tập.');
          if (error.message?.includes('đăng nhập') || error.message?.includes('Phiên')) {
            localStorage.removeItem('nihongo_token');
            router.replace('/auth');
          }
        }
      } finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [loadHistory, loadTree, router]);

  const band = jlptBands.find((item) => item.name === selectedBand) || jlptBands[0];
  const visibleLevels = useMemo(() => (tree?.levels || []).filter((level) => level.id >= band.range[0] && level.id <= band.range[1]), [tree, band]);
  const progressPercent = tree ? Math.round((tree.completedCount / 1000) * 100) : 0;

  async function openLevel(id) {
    setPageError('');
    try { const response = await learningApi.getLevel(id); setSelectedLevel(response.level); }
    catch (error) { setPageError(error.message || 'Không mở được bài học.'); }
  }

  function finishLevel(result) {
    if (result.reloadLevel) { openLevel(result.reloadLevel); return; }
    if (result.openNext) { setSelectedLevel(null); loadTree().catch(() => {}); openLevel(result.nextLevel); return; }
    loadTree().catch(() => {});
    loadHistory().catch(() => {});
    authApi.getMe().then((response) => setUser(response.user)).catch(() => {});
  }

  async function changeHistoryFilter(filter) {
    setHistoryFilter(filter);
    try {
      const response = await learningApi.getHistory(filter === 'incorrect');
      setHistory(response.attempts);
    } catch (error) { setPageError(error.message || 'Không tải được lịch sử.'); }
  }

  function logout() { localStorage.removeItem('nihongo_token'); router.replace('/auth'); }

  if (loading) return <main className="flex min-h-screen items-center justify-center bg-[#f5f8f6]"><div className="text-center"><div className="mx-auto mb-3 flex h-14 w-14 animate-bounce items-center justify-center rounded-2xl bg-emerald-100 text-3xl">🐼</div><p className="font-bold text-slate-500">Đang chuẩn bị lớp học…</p></div></main>;

  return <main className="min-h-screen bg-[#f5f8f6] pb-14 text-slate-800">
    <header className="sticky top-0 z-30 border-b border-emerald-100/70 bg-white/90 backdrop-blur-xl"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-7">
      <a href="/dashboard" className="flex items-center gap-2.5"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-sky-100 text-2xl">🐼</span><span><span className="block font-game text-lg font-black leading-tight text-emerald-700">NihongoStudy</span><span className="block text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Your learning journey</span></span></a>
      <div className="flex items-center gap-2 sm:gap-3"><div className="hidden items-center gap-1.5 rounded-full bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-700 sm:flex"><Flame size={15} className="fill-amber-400 text-amber-500" />{user?.streak || 0} ngày</div><div className="flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-2 text-xs font-extrabold text-violet-700"><Sparkles size={15} />{user?.xp || 0} XP</div><button onClick={logout} className="rounded-xl p-2.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500" title="Đăng xuất"><LogOut size={18} /></button></div>
    </div></header>
    <nav className="mx-auto max-w-6xl px-4 pt-3 text-right sm:px-7"><a href="/gmail" className="inline-flex rounded-xl bg-white px-3 py-2 text-xs font-bold text-emerald-700 shadow-sm hover:bg-emerald-50">Gmail API</a></nav>
    <div className="mx-auto max-w-6xl px-4 pt-7 sm:px-7 sm:pt-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-500 via-emerald-500 to-teal-600 p-6 text-white shadow-xl shadow-emerald-200/60 sm:p-9"><div className="absolute -right-8 -top-14 text-[9rem] opacity-10">🌸</div><div className="absolute -bottom-16 right-24 text-[8rem] opacity-[.08]">あ</div><div className="relative grid items-center gap-7 md:grid-cols-[1fr_250px]"><div><div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-widest"><Star size={13} className="fill-amber-300 text-amber-300" />Hành trình của bạn</div><h1 className="text-3xl font-black leading-tight sm:text-4xl">こんにちは, {user?.name?.split(' ')[0] || 'bạn'}! <span className="inline-block origin-bottom animate-pulse">👋</span></h1><p className="mt-2 max-w-lg text-sm leading-relaxed text-emerald-50">Mỗi ngày một chút. Cùng Mochi chinh phục 1.000 chặng tiếng Nhật từ N5 đến N1 nhé!</p><div className="mt-6 flex flex-wrap gap-3"><div className="rounded-2xl bg-white/15 px-4 py-3"><div className="text-xl font-black">{tree?.completedCount || 0}<span className="text-sm font-semibold text-emerald-100"> / 1000</span></div><div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">Level hoàn thành</div></div><div className="rounded-2xl bg-white/15 px-4 py-3"><div className="text-xl font-black">{user?.currentLevel || tree?.currentLevel || 1}<span className="text-sm font-semibold text-emerald-100"> / 1000</span></div><div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">Đang học</div></div></div></div><div className="hidden rounded-[1.7rem] border border-white/20 bg-white/10 p-5 text-center backdrop-blur md:block"><div className="text-7xl">🐼</div><p className="mt-2 font-extrabold">Mochi tin bạn đó!</p><p className="mt-1 text-xs text-emerald-100">Chỉ cần thêm một bài hôm nay ✨</p></div></div></section>

      {pageError && <div role="alert" className="mt-5 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700"><span>{pageError}</span><button onClick={() => setPageError('')}><X size={18} /></button></div>}
      {!tree && !pageError && <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">Chưa có dữ liệu level. Hãy chạy `npm run prisma:push` và `npm run prisma:seed` trong thư mục backend để khởi tạo 1.000 bài học.</div>}

      <section className="mt-7 grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="rounded-[1.7rem] border border-slate-100 bg-white p-5 shadow-sm sm:p-7"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-emerald-600">Bản đồ học tập</p><h2 className="mt-1 text-2xl font-black">Chọn một chặng nhé</h2></div><div className="w-40"><div className="mb-1.5 flex justify-between text-[10px] font-bold text-slate-400"><span>Tiến độ</span><span>{progressPercent}%</span></div><ProgressBar value={progressPercent} /></div></div>
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">{jlptBands.map((item) => { const done = (tree?.levels || []).filter((level) => level.jlpt === item.name && level.status === 'completed').length; return <button key={item.name} onClick={() => setSelectedBand(item.name)} className={`shrink-0 rounded-2xl border px-3.5 py-2.5 text-left transition ${selectedBand === item.name ? 'border-emerald-200 bg-emerald-50 shadow-sm' : 'border-transparent bg-slate-50 hover:bg-slate-100'}`}><span className="mr-2">{item.icon}</span><span className={`text-sm font-black ${selectedBand === item.name ? 'text-emerald-800' : 'text-slate-600'}`}>{item.name}</span><span className="ml-2 text-[10px] font-bold text-slate-400">{done}/200</span></button>; })}</div>
          <div className="mt-6 rounded-[1.5rem] bg-[#f8faf9] p-4 sm:p-6"><div className="mb-4 flex items-center justify-between"><div><span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${band.soft}`}>{band.icon} JLPT {band.name}</span><p className="mt-2 text-xs font-semibold text-slate-400">Level {band.range[0]} — {band.range[1]}</p></div><span className="text-xs font-bold text-slate-400">{(tree?.levels || []).filter((level) => level.jlpt === band.name && level.status === 'completed').length} / 200 hoàn thành</span></div>
            <div className="max-h-[560px] overflow-y-auto px-1 py-2"><div className="mx-auto grid max-w-[500px] grid-cols-5 gap-x-2 gap-y-4 sm:gap-x-5 sm:gap-y-5">{visibleLevels.map((level, index) => { const status = level.status; const locked = status === 'locked'; const complete = status === 'completed'; const current = status === 'current'; const offset = Math.sin(index * Math.PI / 2) * 25; return <button key={level.id} disabled={locked} onClick={() => openLevel(level.id)} style={{ transform: `translateX(${offset}px)` }} title={`${locked ? 'Chưa mở' : `Level ${level.id}`} · ${level.title}`} className={`relative mx-auto flex h-[58px] w-[58px] flex-col items-center justify-center rounded-[1.25rem] border-b-[5px] font-black transition hover:-translate-y-1 hover:brightness-105 active:translate-y-0 active:border-b-0 sm:h-[66px] sm:w-[66px] ${locked ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300' : complete ? 'border-emerald-700 bg-gradient-to-b from-emerald-400 to-emerald-500 text-white shadow-lg shadow-emerald-100' : current ? `border-amber-500 bg-gradient-to-b from-amber-300 to-orange-400 text-white shadow-lg shadow-amber-200 ring-4 ring-amber-100/70` : `border-sky-500 bg-gradient-to-b from-sky-300 to-sky-500 text-white shadow-lg shadow-sky-100`}`}><span className="text-[15px] sm:text-base">{complete ? <Check size={20} strokeWidth={3} /> : locked ? <LockKeyhole size={17} /> : level.id}</span>{current && <span className="absolute -top-2.5 rounded-full bg-rose-500 px-2 py-0.5 text-[8px] font-black uppercase tracking-wide text-white shadow">Học</span>}{complete && level.bestScore > 0 && <span className="absolute -bottom-2.5 rounded-full bg-white px-1.5 py-0.5 text-[8px] font-black text-emerald-700 shadow">{level.bestScore} XP</span>}</button>; })}</div></div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] font-bold text-slate-400"><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-amber-400" />Đang học</span><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-sky-400" />Đã mở</span><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-emerald-500" />Hoàn thành</span><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-slate-200" />Chưa mở</span></div>
        </div>
        <aside className="space-y-5"><section className="rounded-[1.7rem] border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600"><Trophy size={22} /></div><div><h3 className="font-black">Mục tiêu học tập</h3><p className="text-xs font-semibold text-slate-400">Hôm nay đã đi được bao xa?</p></div></div><div className="my-5 flex items-end justify-between"><span className="text-sm font-bold text-slate-500">Hoàn thành 1 bài</span><span className="text-sm font-black text-violet-700">{Math.min(tree?.completedCount || 0, 1)} / 1</span></div><ProgressBar value={Math.min((tree?.completedCount || 0) * 100, 100)} color="bg-violet-500" /><div className="mt-4 rounded-2xl bg-violet-50 p-3 text-xs font-semibold leading-relaxed text-violet-700"><Sparkles size={14} className="mr-1 inline" />Học 10 phút mỗi ngày giúp bạn ghi nhớ lâu hơn.</div></section>
          <section className="overflow-hidden rounded-[1.7rem] bg-gradient-to-br from-sky-500 to-indigo-600 p-5 text-white shadow-lg shadow-sky-200"><div className="flex items-start justify-between"><div><span className="rounded-full bg-white/20 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest">Đường dài kỳ thú</span><h3 className="mt-3 text-xl font-black">Chinh phục N5<br />đầu tiên nhé!</h3></div><div className="text-4xl">🗻</div></div><div className="mt-5"><div className="mb-1.5 flex justify-between text-[10px] font-bold text-white/75"><span>Level {tree?.currentLevel || 1}</span><span>N5 · 200</span></div><div className="h-2 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${Math.min(((tree?.currentLevel || 1) / 200) * 100, 100)}%` }} /></div></div><button onClick={() => openLevel(tree?.currentLevel || 1)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-xs font-extrabold text-indigo-700 transition hover:bg-indigo-50">Tiếp tục học <ArrowRight size={15} /></button></section>
          <section className="rounded-[1.7rem] border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><BookOpen size={18} className="text-emerald-600" /><h3 className="font-black">Cấp độ JLPT</h3></div><div className="mt-4 space-y-3">{jlptBands.map((item) => { const count = (tree?.levels || []).filter((level) => level.jlpt === item.name && level.status === 'completed').length; return <button key={item.name} onClick={() => setSelectedBand(item.name)} className="flex w-full items-center gap-3 text-left"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-50 text-sm">{item.icon}</span><span className="w-8 text-xs font-black text-slate-700">{item.name}</span><span className="flex-1"><ProgressBar value={(count / 200) * 100} color={`bg-gradient-to-r ${item.color}`} /></span><span className="w-10 text-right text-[10px] font-bold text-slate-400">{count}/200</span></button>; })}</div></section>
          <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-2xl py-2 text-xs font-bold text-slate-400 hover:text-rose-500"><LogOut size={14} /> Đăng xuất {user?.name}</button>
        </aside>
      </section>
      <section className="mt-6 rounded-[1.7rem] border border-slate-100 bg-white p-5 shadow-sm sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700"><HistoryIcon size={20} /></div><div><h2 className="text-xl font-black">Lịch sử luyện tập</h2><p className="text-xs font-semibold text-slate-400">Câu trả lời và đáp án đúng được lưu theo tài khoản</p></div></div><div className="flex rounded-xl bg-slate-100 p-1"><button onClick={() => changeHistoryFilter('all')} className={`rounded-lg px-3 py-2 text-xs font-extrabold ${historyFilter === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}>Tất cả</button><button onClick={() => changeHistoryFilter('incorrect')} className={`rounded-lg px-3 py-2 text-xs font-extrabold ${historyFilter === 'incorrect' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>Trả lời sai</button></div></div><div className="mt-4 max-h-[390px] space-y-2 overflow-y-auto">{history.length === 0 ? <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm font-semibold text-slate-400">{historyFilter === 'incorrect' ? 'Chưa có câu trả lời sai. Cứ tiếp tục luyện tập nhé!' : 'Lịch sử sẽ xuất hiện sau lần trả lời đầu tiên.'}</div> : history.map((attempt) => <div key={attempt.id} className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${attempt.correct ? 'border-emerald-100 bg-emerald-50/40' : 'border-rose-100 bg-rose-50/50'}`}><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${attempt.correct ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{attempt.correct ? 'ĐÚNG' : 'SAI'}</span><span className="text-[10px] font-bold text-slate-400">{attempt.level.jlpt} · Level {attempt.levelId}</span><span className="text-[10px] font-semibold text-slate-400">{new Date(attempt.createdAt).toLocaleString('vi-VN')}</span></div><p className="mt-2 truncate text-sm font-extrabold text-slate-700">{attempt.prompt}</p><p className="mt-1 text-xs text-slate-500">Bạn chọn: <strong className={attempt.correct ? 'text-emerald-700' : 'text-rose-600'}>{attempt.selectedText}</strong>{!attempt.correct && <> · Đáp án đúng: <strong className="text-emerald-700">{attempt.answerText}</strong></>}</p></div><button onClick={() => openLevel(attempt.levelId)} className="shrink-0 self-start rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-sky-700 shadow-sm hover:bg-sky-50 sm:self-center">Chơi lại level</button></div>)}</div></section>
      <footer className="mt-8 space-y-1 text-center text-[10px] font-semibold text-slate-300"><p>がんばって！ · Kiên trì mỗi ngày, tiến bộ mỗi ngày 🌱</p><p>Dữ liệu từ <a className="underline hover:text-slate-500" href="https://github.com/evanclan/OpenJLPT" target="_blank" rel="noreferrer">OpenJLPT</a> · CC BY-SA 4.0 · JLPT levels là phân loại tham khảo</p></footer>
    </div>
    {selectedLevel && <StudyModal level={selectedLevel} onClose={() => setSelectedLevel(null)} onComplete={finishLevel} />}
    <HanaChatbot
      context={{
        screen: 'Dashboard',
        currentLevel: user?.currentLevel || 1,
        isPlayingOrTesting: Boolean(selectedLevel),
      }}
    />
  </main>;
}
