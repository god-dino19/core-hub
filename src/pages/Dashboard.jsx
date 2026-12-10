import { useState, useMemo } from 'react';
import {
  Play,
  Target,
  Flame,
  CalendarClock,
  Sigma,
  Atom,
  FlaskConical,
  Landmark,
  Globe2,
  BookOpenText,
  Microscope,
  CheckSquare,
  Square,
  Plus,
  Sparkles,
  GraduationCap,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';
import { LESSONS, LESSON_MAP, matchesFlowMode } from '../data/lessons';
import { SUBJECTS, HSA_TARGETS, TSA_TARGETS } from '../data/subjects';
import { getLocalDateString } from '../hooks/useProgress';

const ICON_MAP = {
  Sigma,
  Atom,
  FlaskConical,
  Landmark,
  Globe2,
  BookOpenText,
  Microscope,
};

function calcDaysLeft(dateStr) {
  if (!dateStr) return 0;
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export default function Dashboard({
  progressMap = {},
  streak = 0,
  todayCount = 0,
  lastLessonId,
  studyFlowMode = 'BOTH',
  examDates,
  targets,
  roadmapStages = [],
  errorLog = [],
  onSetTargets,
  onToggleRoadmapTask,
  onAddRoadmapTask,
  onOpenLesson,
  onOpenSubject,
  onNavigate,
}) {
  const [newTaskInputs, setNewTaskInputs] = useState({});

  const resumeLesson = useMemo(() => {
    if (lastLessonId && LESSON_MAP[lastLessonId]) return LESSON_MAP[lastLessonId];
    return LESSONS[0] || null;
  }, [lastLessonId]);

  const hsaScore = targets?.hsaScore ?? 115;
  const tsaScore = targets?.tsaScore ?? 76;

  const matchedHSA = useMemo(
    () => HSA_TARGETS.find((t) => hsaScore >= t.min && hsaScore <= t.max) || HSA_TARGETS[HSA_TARGETS.length - 1],
    [hsaScore]
  );

  const matchedTSA = useMemo(
    () => TSA_TARGETS.find((t) => tsaScore >= t.min && tsaScore <= t.max) || TSA_TARGETS[TSA_TARGETS.length - 1],
    [tsaScore]
  );

  const tsaDaysLeft = calcDaysLeft(examDates?.tsaDate);
  const hsaDaysLeft = calcDaysLeft(examDates?.hsaDate);

  const today = getLocalDateString();
  const unmasteredErrors = useMemo(
    () => errorLog.filter((e) => !e.mastered),
    [errorLog]
  );
  const dueErrorsCount = useMemo(
    () => unmasteredErrors.filter((e) => (e.nextReviewAt || today) <= today).length,
    [unmasteredErrors, today]
  );

  const flowLessons = useMemo(
    () => LESSONS.filter((l) => matchesFlowMode(l.scope, studyFlowMode)),
    [studyFlowMode]
  );
  const totalLessons = flowLessons.length;
  const totalCompleted = flowLessons.filter((l) => progressMap[l.id] === 'completed').length;
  const totalPct =
    totalLessons > 0 ? Math.min(100, Math.max(0, Math.round((totalCompleted / totalLessons) * 100))) : 0;

  const roadmapTotalTasks = roadmapStages.reduce((acc, st) => acc + (st.tasks?.length || 0), 0);
  const roadmapDoneTasks = roadmapStages.reduce(
    (acc, st) => acc + (st.tasks || []).filter((t) => t.done).length,
    0
  );
  const roadmapPct =
    roadmapTotalTasks > 0
      ? Math.min(100, Math.max(0, Math.round((roadmapDoneTasks / roadmapTotalTasks) * 100)))
      : 0;

  const handleAddTask = (stageId, e) => {
    e.preventDefault();
    const text = newTaskInputs[stageId] || '';
    if (!text.trim()) return;
    onAddRoadmapTask?.(stageId, text);
    setNewTaskInputs((prev) => ({ ...prev, [stageId]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden rounded-[22px] border border-violet-200/80 dark:border-white/15 bg-gradient-to-br from-white via-violet-50/85 to-cyan-50/85 dark:from-[#130F2E] dark:via-[#0F172A] dark:to-[#082032] p-6 sm:p-8 text-slate-900 dark:text-white shadow-xl shadow-indigo-500/10 dark:shadow-2xl">
        {/* Ambient glows */}
        <div className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-violet-400/20 dark:bg-violet-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-cyan-400/20 dark:bg-cyan-500/25 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-48 w-96 rounded-full bg-pink-400/15 dark:bg-pink-500/15 blur-3xl" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-500/10 dark:bg-white/10 border border-violet-300/60 dark:border-white/15 text-violet-700 dark:text-white backdrop-blur">
                <Sparkles className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" /> GDPT 2018 • Chiến dịch 2027
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 dark:bg-amber-500/15 border border-amber-300/70 dark:border-amber-400/30 text-amber-700 dark:text-amber-300">
                <Flame className="w-3.5 h-3.5" /> Chuỗi {streak} ngày • Hôm nay: {todayCount} bài
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
              Trung tâm Điều khiển{' '}
              <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 dark:from-violet-400 dark:via-pink-400 dark:to-cyan-300 bg-clip-text text-transparent">
                HSA × TSA × Đại học
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Học 1 lần, dùng cho 2 kỳ thi Đánh giá Năng lực (ĐHQGHN) & Đánh giá Tư duy (ĐHBK Hà Nội).
              Kho dữ liệu theo luồng hiện có <span className="font-mono font-bold text-slate-900 dark:text-white">{totalLessons}</span> chuyên đề
              ({totalCompleted}/{totalLessons} đã hoàn thành).
            </p>

            {/* Thanh tiến độ tổng đồng bộ theo luồng */}
            <div className="max-w-md space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-300">
                <span>Tiến độ hoàn thành ({studyFlowMode === 'BOTH' ? 'HSA × TSA' : studyFlowMode === 'HSA_ONLY' ? 'Chỉ HSA' : 'Chỉ TSA'})</span>
                <span className="font-bold text-cyan-700 dark:text-cyan-300">{totalPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full prism-gradient transition-all duration-300"
                  style={{ width: `${totalPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  resumeLesson ? onOpenLesson?.(resumeLesson.id) : onNavigate?.('roadmap')
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl prism-gradient text-white text-sm font-bold shadow-lg shadow-violet-600/25 dark:shadow-violet-600/30 hover:opacity-95 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {resumeLesson ? 'Tiếp tục học gần nhất' : 'Mở Kho chuyên đề'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.('exam')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/90 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 border border-slate-200/90 dark:border-white/15 text-sm font-semibold text-slate-700 dark:text-white shadow-xs dark:shadow-none transition cursor-pointer"
              >
                Vào Phòng Thi Thử <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2 Cột mốc đếm ngược */}
          <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="rounded-2xl bg-white/85 dark:bg-slate-950/60 border border-rose-200/90 dark:border-rose-400/30 p-4 flex items-center justify-between gap-3 backdrop-blur shadow-sm dark:shadow-none">
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-rose-600 dark:text-rose-300 font-bold flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" /> TSA 2027 (ĐHBK Hà Nội)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">{examDates?.tsaDate}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-mono font-extrabold text-rose-600 dark:text-rose-300">{tsaDaysLeft}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">ngày nữa</div>
              </div>
            </div>

            <div className="rounded-2xl bg-white/85 dark:bg-slate-950/60 border border-cyan-200/90 dark:border-cyan-400/30 p-4 flex items-center justify-between gap-3 backdrop-blur shadow-sm dark:shadow-none">
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-300 font-bold flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" /> HSA 2027 (ĐHQGHN)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">{examDates?.hsaDate}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-mono font-extrabold text-cyan-600 dark:text-cyan-300">{hsaDaysLeft}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">ngày nữa</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRẠM VÁ LỖ HỔNG (SMART ERROR LOG) */}
      <section className="bento-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-rose-500/25 bg-gradient-to-r from-rose-500/5 via-transparent to-violet-500/5">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl tsa-gradient text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-500/20">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
              <span>Trạm Vá Lỗ Hổng (Error Log)</span>
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30">
                {unmasteredErrors.length} câu cần vá
              </span>
              {dueErrorsCount > 0 && (
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                  {dueErrorsCount} đến hạn ôn
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {unmasteredErrors.length > 0
                ? 'Làm lại trực tiếp các câu sai không hiện đáp án; đúng 2 lần liên tiếp để đánh dấu Mastered.'
                : 'Chưa có lỗ hổng nào cần vá. Mọi câu làm sai trong bài học & phòng thi sẽ tự động lưu tại đây.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate?.('mistakes')}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl tsa-gradient text-white text-xs font-bold shrink-0 cursor-pointer shadow-md shadow-rose-500/20"
        >
          Mở Trạm Vá Lỗ Hổng <ArrowUpRight className="w-4 h-4" />
        </button>
      </section>

      {/* 2. UNIVERSITY TARGET TRACKER */}
      <section className="bento-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl prism-gradient text-white flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Định vị Mục tiêu Đại học (University Target Tracker)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kéo thanh trượt hoặc nhập điểm mục tiêu để đối chiếu nhóm ngành/trường tương ứng.
                <span className="block mt-0.5 text-[11px] text-slate-400">
                  Lưu ý: HUST xét trực tiếp thang 100 TSA; còn FTU, NEU, UET-VNU thường quy đổi HSA về thang 30 (hoặc xét kết hợp IELTS/SAT), nên các mốc HSA dưới đây là ngưỡng tham chiếu mục tiêu.
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* HSA Slider */}
          <div className="rounded-2xl border border-cyan-200/90 dark:border-cyan-500/30 bg-cyan-50/70 dark:bg-cyan-500/5 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                  Mục tiêu HSA (ĐHQGHN)
                </span>
                <div className={`text-sm font-bold mt-0.5 ${matchedHSA.color}`}>{matchedHSA.tier}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={150}
                  value={hsaScore}
                  onChange={(e) =>
                    onSetTargets?.({
                      hsaScore: Math.min(150, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-18 text-center font-mono text-lg font-extrabold rounded-xl border border-cyan-500/40 bg-white dark:bg-slate-950/80 py-1 text-cyan-600 dark:text-cyan-300"
                />
                <span className="font-mono text-xs text-slate-400">/150</span>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={150}
              value={hsaScore}
              onChange={(e) => onSetTargets?.({ hsaScore: Number(e.target.value) })}
              className="w-full accent-cyan-400 cursor-pointer"
            />

            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {matchedHSA.programs.map((prog, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Target className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{prog}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* TSA Slider */}
          <div className="rounded-2xl border border-rose-200/90 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/5 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                  Mục tiêu TSA (ĐHBK Hà Nội)
                </span>
                <div className={`text-sm font-bold mt-0.5 ${matchedTSA.color}`}>{matchedTSA.tier}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={tsaScore}
                  onChange={(e) =>
                    onSetTargets?.({
                      tsaScore: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-18 text-center font-mono text-lg font-extrabold rounded-xl border border-rose-500/40 bg-white dark:bg-slate-950/80 py-1 text-rose-600 dark:text-rose-300"
                />
                <span className="font-mono text-xs text-slate-400">/100</span>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={tsaScore}
              onChange={(e) => onSetTargets?.({ tsaScore: Number(e.target.value) })}
              className="w-full accent-rose-400 cursor-pointer"
            />

            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {matchedTSA.programs.map((prog, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Target className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{prog}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. LƯỚI 6 MÔN HỌC / MẢNG NĂNG LỰC (DYNAMIC CARDS) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {SUBJECTS.length} Môn Học & Mảng Năng Lực (Tính động từ dữ liệu)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate?.('roadmap')}
            className="text-xs font-bold text-violet-500 dark:text-violet-300 hover:underline cursor-pointer"
          >
            Xem kho chuyên đề →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBJECTS.filter((subj) => matchesFlowMode(subj.scope, studyFlowMode)).map((subj) => {
            const Icon = ICON_MAP[subj.iconName] || Sigma;
            const subjectLessons = flowLessons.filter((l) => l.subject === subj.id);
            const total = subjectLessons.length;
            const done = subjectLessons.filter((l) => progressMap[l.id] === 'completed').length;
            const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((done / total) * 100))) : 0;
            const inFlow = matchesFlowMode(subj.scope, studyFlowMode);

            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => (onOpenSubject ? onOpenSubject(subj.id) : onNavigate?.('roadmap'))}
                className={`bento-card p-5 text-left flex flex-col justify-between gap-4 cursor-pointer ${
                  subj.scope === 'HSA_ONLY'
                    ? 'bento-hsa'
                    : subj.scope === 'TSA_ONLY'
                      ? 'bento-tsa'
                      : 'bento-card-hover'
                } ${!inFlow ? 'opacity-45' : ''}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-violet-500 dark:text-violet-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        subj.scope === 'HSA_ONLY'
                          ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-600 dark:text-cyan-300'
                          : subj.scope === 'TSA_ONLY'
                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-600 dark:text-rose-300'
                            : 'bg-violet-500/15 border-violet-500/30 text-violet-600 dark:text-violet-300'
                      }`}
                    >
                      {subj.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{subj.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {subj.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    {total === 0 ? (
                      <span className="text-slate-500 dark:text-slate-400">
                        0 bài — Sẵn sàng nạp liệu
                      </span>
                    ) : (
                      <>
                        <span className="text-slate-700 dark:text-slate-200 font-semibold">
                          {done}/{total} bài
                        </span>
                        <span className="text-violet-500 dark:text-violet-300 font-bold">{pct}%</span>
                      </>
                    )}
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full prism-gradient transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. LỘ TRÌNH 4 GIAI ĐOẠN (LỚP 11 -> LỚP 12) */}
      <section className="bento-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Lộ trình 4 Giai đoạn (Lớp 11 → Lớp 12)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tick hoàn thành cột mốc hoặc tự thêm nhiệm vụ mục tiêu riêng cho từng giai đoạn.
            </p>
          </div>
          <div className="min-w-[180px] space-y-1">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-500 dark:text-slate-400">Tổng lộ trình</span>
              <span className="font-bold text-violet-600 dark:text-violet-300">
                {roadmapDoneTasks}/{roadmapTotalTasks} ({roadmapPct}%)
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full prism-gradient transition-all duration-300"
                style={{ width: `${roadmapPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {roadmapStages.map((stage) => {
            const tasks = stage.tasks || [];
            const doneCount = tasks.filter((t) => t.done).length;
            const stagePct =
              tasks.length > 0 ? Math.min(100, Math.max(0, Math.round((doneCount / tasks.length) * 100))) : 0;
            return (
              <div
                key={stage.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-violet-500 dark:text-violet-300">
                        {stage.phase}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {stage.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-300 shrink-0">
                      {doneCount}/{tasks.length}
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full hsa-gradient transition-all duration-300"
                      style={{ width: `${stagePct}%` }}
                    />
                  </div>

                  <div className="space-y-2">
                    {stage.tasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => onToggleRoadmapTask?.(stage.id, task.id)}
                        className="w-full text-left flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        {task.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span className={task.done ? 'line-through opacity-60' : ''}>{task.text}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={(e) => handleAddTask(stage.id, e)} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newTaskInputs[stage.id] || ''}
                    onChange={(e) =>
                      setNewTaskInputs((prev) => ({ ...prev, [stage.id]: e.target.value }))
                    }
                    placeholder="Thêm cột mốc mới..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-violet-500"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/30 text-violet-600 dark:text-violet-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
