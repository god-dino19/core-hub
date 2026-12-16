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
  ArrowUpRight,
  ShieldAlert,
  Download,
} from 'lucide-react';
import { LESSONS_META, LESSON_META_MAP, matchesFlowMode } from '../data/lessons';
import { SUBJECTS, HSA_TARGETS, TSA_TARGETS } from '../data/subjects';
import { TARGET_SCHOOL_GROUPS } from '../data/careerMapData';
import { getLocalDateKey } from '../hooks/useProgress';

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
  weeklyActivity = [],
  flowStats = { total: 0, completed: 0, pct: 0 },
  lastLessonId,
  studyFlowMode = 'BOTH',
  examDates,
  targets,
  roadmapStages = [],
  errorLog = [],
  completedSinceBackup = 0,
  onExportData,
  onSetTargets,
  onToggleRoadmapTask,
  onAddRoadmapTask,
  onOpenLesson,
  onOpenSubject,
  onOpenErrorStation,
}) {
  const [newTaskInputs, setNewTaskInputs] = useState({});

  const resumeLesson = useMemo(() => {
    if (lastLessonId && LESSON_META_MAP[lastLessonId]) return LESSON_META_MAP[lastLessonId];
    return LESSONS_META.find((l) => matchesFlowMode(l.scope, studyFlowMode)) || LESSONS_META[0] || null;
  }, [lastLessonId, studyFlowMode]);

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

  const today = getLocalDateKey();
  const unmasteredErrors = useMemo(
    () => errorLog.filter((e) => !e.mastered),
    [errorLog]
  );
  const dueErrorsCount = useMemo(
    () => unmasteredErrors.filter((e) => (e.nextReviewAt || today) <= today).length,
    [unmasteredErrors, today]
  );

  const subjectCards = useMemo(() => {
    return SUBJECTS.filter((s) => matchesFlowMode(s.scope, studyFlowMode)).map((subj) => {
      const lessons = LESSONS_META.filter(
        (l) => l.subject === subj.id && matchesFlowMode(l.scope, studyFlowMode)
      );
      const total = lessons.length;
      const done = lessons.filter((l) => progressMap[l.id] === 'completed').length;
      const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((done / total) * 100))) : 0;
      return { subj, total, done, pct };
    });
  }, [studyFlowMode, progressMap]);

  return (
    <div className="space-y-6">
      {/* Backup Reminder Banner (>= 10 completed lessons since last backup) */}
      {completedSinceBackup >= 10 && onExportData && (
        <div className="bento-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-amber-500/30 bg-amber-500/5">
          <div className="text-xs sm:text-sm text-zinc-700 dark:text-[#E6EDF3]">
            Bạn đã hoàn thành thêm <strong className="font-mono text-amber-500">{completedSinceBackup}</strong> bài học kể từ lần sao lưu gần nhất. Hãy tải bản sao lưu JSON để bảo vệ tiến độ!
          </div>
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shrink-0 cursor-pointer transition"
          >
            <Download className="w-3.5 h-3.5" />
            Sao lưu JSON ngay
          </button>
        </div>
      )}

      {/* TẦNG 1: Học tiếp + Trạm Vá Lỗ Hổng */}
      <section className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bento-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-mono text-zinc-500 dark:text-[#8B949E]">
              <span>TIẾP TỤC PHIÊN HỌC</span>
              <span>
                {flowStats.completed}/{flowStats.total} bài ({flowStats.pct}%)
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-[#E6EDF3]">
              {resumeLesson ? resumeLesson.title : 'Sẵn sàng chinh phục HSA × TSA 2027'}
            </h1>
            {resumeLesson && (
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-[#8B949E]">
                Bài {resumeLesson.subjectIndex}/{resumeLesson.totalInSubject} • Lớp {resumeLesson.grade} •{' '}
                {resumeLesson.estimatedMinutes} phút • {resumeLesson.questionCount} câu luyện tập
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {resumeLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson?.(resumeLesson.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-violet-600 text-white text-sm font-bold cursor-pointer transition"
              >
                <Play className="w-4 h-4 fill-current" />
                {lastLessonId ? 'Học tiếp bài này' : 'Bắt đầu bài đầu tiên'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenSubject?.('ALL')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] hover:bg-zinc-100 dark:hover:bg-[#1A2030] text-sm font-semibold cursor-pointer transition"
            >
              Mở kho 166 bài học <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Error Log Card */}
        <div className="bento-card p-5 sm:p-6 flex flex-col justify-between gap-4 border-rose-500/20">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-rose-500">
              <ShieldAlert className="w-4 h-4" />
              TRẠM VÁ LỖ HỔNG
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono text-zinc-900 dark:text-[#E6EDF3]">
                {dueErrorsCount}
              </span>
              <span className="text-xs text-zinc-500 dark:text-[#8B949E]">
                câu đến hạn ôn hôm nay ({unmasteredErrors.length} tổng chưa vá)
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-[#8B949E]">
              Làm đúng 2 lần liên tiếp để đánh dấu thành thạo và xóa khỏi danh sách chờ.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenErrorStation}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F43F5E] hover:bg-rose-600 text-white text-xs sm:text-sm font-bold cursor-pointer transition"
          >
            Vá lỗ hổng ngay <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* TẦNG 2: Countdown + Streak 7 ngày (+07) + Target Tracker */}
      <section className="grid lg:grid-cols-3 gap-4">
        {/* Countdown + Streak 7 days */}
        <div className="bento-card p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-rose-500 font-bold">
                <CalendarClock className="w-3.5 h-3.5" /> TSA 2027
              </div>
              <div className="text-2xl font-extrabold font-mono mt-1">{tsaDaysLeft}d</div>
            </div>
            <div className="p-3 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-cyan-500 font-bold">
                <CalendarClock className="w-3.5 h-3.5" /> HSA 2027
              </div>
              <div className="text-2xl font-extrabold font-mono mt-1">{hsaDaysLeft}d</div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-bold">Chuỗi {streak} ngày</span>
            </div>
            <span className="text-xs font-mono text-zinc-500 dark:text-[#8B949E]">
              Hôm nay: {todayCount} bài
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {weeklyActivity.map((day) => (
              <div
                key={day.dateKey}
                title={`${day.dateKey}: ${day.completedCount} bài xong`}
                className={`p-1.5 rounded-lg text-center border text-[10px] font-mono ${
                  day.active
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-bold'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-400 dark:text-[#8B949E]'
                } ${day.isToday ? 'ring-1 ring-violet-500' : ''}`}
              >
                <div>{day.label}</div>
                <div className="mt-0.5">{day.active ? '✓' : '·'}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Target Tracker */}
        <div className="lg:col-span-2 bento-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-sm font-bold">
              <Target className="w-4 h-4 text-violet-500" />
              Mục tiêu Điểm &amp; Nhóm Trường
            </div>
            <select
              value={targets?.targetSchoolGroup || 'DUAL'}
              onChange={(e) => onSetTargets?.({ targetSchoolGroup: e.target.value })}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] text-xs font-semibold cursor-pointer"
            >
              {TARGET_SCHOOL_GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-cyan-600 dark:text-cyan-300">Mục tiêu HSA (/150)</span>
                <span className="font-mono">{hsaScore} đ</span>
              </div>
              <input
                type="range"
                min={60}
                max={145}
                value={hsaScore}
                onChange={(e) => onSetTargets?.({ hsaScore: Number(e.target.value) })}
                className="w-full slider-cyan bg-zinc-200 dark:bg-white/10"
              />
              <div className={`text-xs font-semibold ${matchedHSA.color}`}>{matchedHSA.tier}</div>
            </div>

            <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-rose-600 dark:text-rose-300">Mục tiêu TSA (/100)</span>
                <span className="font-mono">{tsaScore} đ</span>
              </div>
              <input
                type="range"
                min={40}
                max={95}
                value={tsaScore}
                onChange={(e) => onSetTargets?.({ tsaScore: Number(e.target.value) })}
                className="w-full slider-coral bg-zinc-200 dark:bg-white/10"
              />
              <div className={`text-xs font-semibold ${matchedTSA.color}`}>{matchedTSA.tier}</div>
            </div>
          </div>

          <p className="text-xs text-zinc-500 dark:text-[#8B949E]">
            <strong className="text-zinc-900 dark:text-[#E6EDF3]">{activeSchoolGroup.label}:</strong>{' '}
            {activeSchoolGroup.strategy}
          </p>
        </div>
      </section>

      {/* TẦNG 3: Lưới tiến độ 7 môn + Checklist 4 giai đoạn */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8B949E]">
          Tiến độ theo môn ({studyFlowMode === 'BOTH' ? 'Học 1 được 2' : studyFlowMode === 'HSA_ONLY' ? 'Chỉ HSA' : 'Chỉ TSA'})
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {subjectCards.map(({ subj, total, done, pct }) => {
            const Icon = ICON_MAP[subj.iconName] || Sigma;
            const barCls =
              subj.scope === 'HSA_ONLY'
                ? 'hsa-gradient'
                : subj.scope === 'TSA_ONLY'
                  ? 'tsa-gradient'
                  : 'prism-gradient';
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => onOpenSubject?.(subj.id)}
                className="bento-card bento-card-hover p-4 text-left space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-bold text-sm">
                    <Icon className="w-4 h-4 text-violet-500" />
                    {subj.name}
                  </span>
                  <span className="text-xs font-mono text-zinc-500 dark:text-[#8B949E]">
                    {done}/{total}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                  <div className={`h-full ${barCls}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-[#8B949E]">
                  <span>{subj.badge}</span>
                  <span>{pct}%</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8B949E]">
          Lộ trình 4 giai đoạn
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {roadmapStages.map((stage) => (
            <div key={stage.id} className="bento-card p-4 space-y-3">
              <div>
                <div className="text-[11px] font-mono font-bold text-violet-500">{stage.phase}</div>
                <h3 className="text-sm font-bold">{stage.title}</h3>
              </div>
              <div className="space-y-2">
                {(stage.tasks || []).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onToggleRoadmapTask?.(stage.id, t.id)}
                    className="w-full flex items-start gap-2.5 text-left text-xs cursor-pointer group"
                  >
                    {t.done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-400 group-hover:text-violet-500 shrink-0 mt-0.5" />
                    )}
                    <span className={t.done ? 'line-through text-zinc-400 dark:text-[#8B949E]' : ''}>
                      {t.text}
                    </span>
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = newTaskInputs[stage.id] || '';
                  if (!val.trim()) return;
                  onAddRoadmapTask?.(stage.id, val);
                  setNewTaskInputs((prev) => ({ ...prev, [stage.id]: '' }));
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="text"
                  value={newTaskInputs[stage.id] || ''}
                  onChange={(e) =>
                    setNewTaskInputs((prev) => ({ ...prev, [stage.id]: e.target.value }))
                  }
                  placeholder="Thêm mục tiêu nhỏ..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] hover:bg-zinc-100 dark:hover:bg-[#1A2030] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
