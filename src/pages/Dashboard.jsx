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
import { TARGET_SCHOOL_GROUPS } from '../data/careerMapData';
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

  const activeSchoolGroup = useMemo(
    () =>
      TARGET_SCHOOL_GROUPS.find((g) => g.id === (targets?.targetSchoolGroup || 'DUAL')) ||
      TARGET_SCHOOL_GROUPS[0],
    [targets?.targetSchoolGroup]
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
      {/* 1. COMMAND HERO BENTO (8/4 Asymmetric Split) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Primary Control Card */}
        <div className="lg:col-span-8 bento-card p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-violet-500/12 dark:bg-violet-500/15 blur-3xl" />

          <div className="space-y-4 relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-violet-500/10 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-300/60 dark:border-violet-500/30">
                <Sparkles className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" /> GDPT 2018 • 2027
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-rose-500/10 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-300/60 dark:border-rose-500/30">
                <Flame className="w-3.5 h-3.5" /> Chuỗi {streak} ngày • Hôm nay: {todayCount} bài
              </span>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
                Trung tâm Điều khiển{' '}
                <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 dark:from-violet-400 dark:via-pink-400 dark:to-cyan-300 bg-clip-text text-transparent">
                  HSA × TSA × Đại học
                </span>
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Học 1 lần cho cả 2 kỳ thi ĐHQGHN &amp; ĐHBK Hà Nội. Luồng hiện tại có{' '}
                <span className="font-mono font-bold text-slate-900 dark:text-white">{totalLessons}</span> chuyên đề (
                <span className="font-mono font-semibold">
                  {totalCompleted}/{totalLessons}
                </span>{' '}
                đã hoàn thành).
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                  <GraduationCap className="w-3.5 h-3.5" />
                  Mục tiêu: {activeSchoolGroup.label}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate?.('careers')}
                  className="text-[11px] font-mono font-bold text-violet-600 dark:text-violet-300 hover:underline cursor-pointer"
                >
                  Đổi nhóm trường (TT 95) →
                </button>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="pt-1 space-y-1.5 max-w-xl">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  Tiến độ ({studyFlowMode === 'BOTH' ? 'HSA × TSA' : studyFlowMode === 'HSA_ONLY' ? 'Chỉ HSA' : 'Chỉ TSA'})
                </span>
                <span className="font-mono font-bold text-violet-600 dark:text-violet-300">{totalPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full prism-gradient transition-all duration-300"
                  style={{ width: `${totalPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-6 relative z-10">
            <button
              type="button"
              onClick={() =>
                resumeLesson ? onOpenLesson?.(resumeLesson.id) : onNavigate?.('roadmap')
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl prism-gradient text-white text-sm font-bold shadow-lg shadow-violet-600/25 hover:opacity-95 transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {resumeLesson ? 'Tiếp tục học gần nhất' : 'Mở Kho chuyên đề'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('exam')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200/90 dark:border-white/15 text-sm font-semibold text-slate-700 dark:text-white transition cursor-pointer"
            >
              Phòng Thi Thử <ArrowUpRight className="w-4 h-4 text-cyan-600 dark:text-cyan-300" />
            </button>
          </div>
        </div>

        {/* Right: Tight 2-Card Countdown Stack */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="bento-card p-5 flex items-center justify-between gap-3 relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-1 tsa-gradient" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300 flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" /> TSA 2027
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Đánh giá tư duy • ĐHBK Hà Nội</p>
              <div className="text-[11px] font-mono text-slate-400">{examDates?.tsaDate}</div>
            </div>
            <div className="text-right shrink-0 pr-1">
              <div className="text-2xl font-mono font-extrabold text-slate-900 dark:text-white">
                {tsaDaysLeft}
              </div>
              <div className="text-[11px] font-mono text-rose-600 dark:text-rose-300">ngày nữa</div>
            </div>
          </div>

          <div className="bento-card p-5 flex items-center justify-between gap-3 relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-1 hsa-gradient" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-500" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300 flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" /> HSA 2027
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Đánh giá năng lực • ĐHQGHN</p>
              <div className="text-[11px] font-mono text-slate-400">{examDates?.hsaDate}</div>
            </div>
            <div className="text-right shrink-0 pr-1">
              <div className="text-2xl font-mono font-extrabold text-slate-900 dark:text-white">
                {hsaDaysLeft}
              </div>
              <div className="text-[11px] font-mono text-cyan-600 dark:text-cyan-300">ngày nữa</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COMPACT TELEMETRY STRIP (SMART ERROR LOG) */}
      <section className="bento-card px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg tsa-gradient text-white flex items-center justify-center shrink-0 shadow-sm shadow-rose-500/20">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">
              Trạm Vá Lỗ Hổng
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/25">
              {unmasteredErrors.length} câu cần vá
            </span>
            {dueErrorsCount > 0 && (
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/25">
                {dueErrorsCount} đến hạn ôn
              </span>
            )}
            <span className="hidden md:inline text-xs text-slate-500 dark:text-slate-400">
              {unmasteredErrors.length > 0
                ? 'Đúng 2 lần liên tiếp để đánh dấu Mastered.'
                : 'Mọi câu sai trong bài học & phòng thi sẽ tự động lưu tại đây.'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate?.('mistakes')}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold shrink-0 cursor-pointer transition"
        >
          Mở Trạm Vá <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* 3. UNIVERSITY TARGET TRACKER (2-Column Bento) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-violet-500 dark:text-violet-300" />
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Định vị Mục tiêu Đại học
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              HUST xét thang 100 TSA • FTU, NEU, UET tham chiếu quy đổi HSA
            </span>
            <button
              type="button"
              onClick={() => onNavigate?.('careers')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold prism-gradient text-white shadow-xs hover:opacity-95 transition cursor-pointer"
            >
              Bản đồ 8 Nhóm Ngành &amp; Quy đổi <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* HSA Slider Card */}
          <div className="bento-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Mục tiêu HSA (ĐHQGHN)
                </div>
                <div className={`text-xs font-semibold mt-0.5 ${matchedHSA.color}`}>{matchedHSA.tier}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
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
                  className="w-16 text-center font-mono text-base font-extrabold rounded-lg border border-cyan-500/35 bg-cyan-50/70 dark:bg-cyan-500/10 py-1 text-cyan-700 dark:text-cyan-300"
                />
                <span className="font-mono text-xs text-slate-400">/150</span>
              </div>
            </div>

            <div>
              <input
                type="range"
                min={0}
                max={150}
                value={hsaScore}
                onChange={(e) => onSetTargets?.({ hsaScore: Number(e.target.value) })}
                className="w-full bg-slate-200 dark:bg-white/10 slider-cyan"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1.5">
                <span>0</span>
                <span>75</span>
                <span>150</span>
              </div>
            </div>

            <ul className="space-y-1.5 pt-1 text-xs text-slate-600 dark:text-slate-300">
              {matchedHSA.programs.map((prog, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 py-1 border-b last:border-b-0 border-slate-200/70 dark:border-white/5"
                >
                  <Target className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" />
                  <span>{prog}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* TSA Slider Card */}
          <div className="bento-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Mục tiêu TSA (ĐHBK Hà Nội)
                </div>
                <div className={`text-xs font-semibold mt-0.5 ${matchedTSA.color}`}>{matchedTSA.tier}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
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
                  className="w-16 text-center font-mono text-base font-extrabold rounded-lg border border-rose-500/35 bg-rose-50/70 dark:bg-rose-500/10 py-1 text-rose-700 dark:text-rose-300"
                />
                <span className="font-mono text-xs text-slate-400">/100</span>
              </div>
            </div>

            <div>
              <input
                type="range"
                min={0}
                max={100}
                value={tsaScore}
                onChange={(e) => onSetTargets?.({ tsaScore: Number(e.target.value) })}
                className="w-full bg-slate-200 dark:bg-white/10 slider-coral"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1.5">
                <span>0</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>

            <ul className="space-y-1.5 pt-1 text-xs text-slate-600 dark:text-slate-300">
              {matchedTSA.programs.map((prog, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 py-1 border-b last:border-b-0 border-slate-200/70 dark:border-white/5"
                >
                  <Target className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span>{prog}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. SUBJECTS & COMPETENCY GRID (3-Column Bento) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            Xưởng môn &amp; Năng lực lõi
          </h2>
          <button
            type="button"
            onClick={() => onNavigate?.('roadmap')}
            className="text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline cursor-pointer"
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

            const isHsa = subj.scope === 'HSA_ONLY';
            const isTsa = subj.scope === 'TSA_ONLY';
            const iconBoxCls = isHsa
              ? 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-300'
              : isTsa
                ? 'bg-rose-500/12 text-rose-600 dark:text-rose-300'
                : 'bg-violet-500/12 text-violet-600 dark:text-violet-300';
            const barCls = isHsa ? 'hsa-gradient' : isTsa ? 'tsa-gradient' : 'prism-gradient';
            const pctCls = isHsa
              ? 'text-cyan-600 dark:text-cyan-300'
              : isTsa
                ? 'text-rose-600 dark:text-rose-300'
                : 'text-violet-600 dark:text-violet-300';

            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => (onOpenSubject ? onOpenSubject(subj.id) : onNavigate?.('roadmap'))}
                className={`bento-card p-5 text-left flex flex-col justify-between gap-4 cursor-pointer ${
                  isHsa ? 'bento-hsa' : isTsa ? 'bento-tsa' : 'bento-card-hover'
                } ${!inFlow ? 'opacity-45' : ''}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBoxCls}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border ${
                        isHsa
                          ? 'bg-cyan-500/12 border-cyan-500/30 text-cyan-600 dark:text-cyan-300'
                          : isTsa
                            ? 'bg-rose-500/12 border-rose-500/30 text-rose-600 dark:text-rose-300'
                            : 'bg-violet-500/12 border-violet-500/30 text-violet-600 dark:text-violet-300'
                      }`}
                    >
                      {subj.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{subj.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">
                      {subj.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    {total === 0 ? (
                      <span className="text-slate-500 dark:text-slate-400">
                        0 bài — Sẵn sàng nạp liệu
                      </span>
                    ) : (
                      <>
                        <span className="text-slate-600 dark:text-slate-300 font-semibold">
                          {done}/{total} bài
                        </span>
                        <span className={`font-bold ${pctCls}`}>{pct}%</span>
                      </>
                    )}
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barCls} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. 4-STAGE ROADMAP (2x2 Bento Grid) */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Lộ trình 4 Giai đoạn • 2027
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tick hoàn thành cột mốc hoặc thêm nhiệm vụ mục tiêu cho từng giai đoạn.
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
                className="h-full rounded-full prism-gradient transition-all duration-300"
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
                className="bento-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                        {stage.phase}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {stage.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25 shrink-0">
                      {doneCount}/{tasks.length}
                    </span>
                  </div>

                  <div className="h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full hsa-gradient transition-all duration-300"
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
                          <CheckSquare className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span className={task.done ? 'line-through opacity-55' : ''}>{task.text}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={(e) => handleAddTask(stage.id, e)} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newTaskInputs[stage.id] || ''}
                    onChange={(e) =>
                      setNewTaskInputs((prev) => ({ ...prev, [stage.id]: e.target.value }))
                    }
                    placeholder="Thêm cột mốc mới..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-950/60 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition"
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
