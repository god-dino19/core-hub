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
  Bookmark,
  Calculator,
  ClipboardCheck,
  AlertCircle,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { LESSONS_META, LESSON_META_MAP, matchesFlowMode } from '../data/lessons';
import { SUBJECTS, HSA_TARGETS, TSA_TARGETS, SUBJECT_ACCENT_HEX } from '../data/subjects';
import { TARGET_SCHOOL_GROUPS } from '../data/careerMapData';
import {
  TSA_2027_SESSIONS,
  HSA_2027_SESSIONS,
  DEFAULT_TSA_DATE,
  DEFAULT_HSA_DATE,
  EXAM_META_2027,
  HSA_MIN_GAP_DAYS,
  findTsaSession,
  findHsaSession,
  formatShortDateVi,
  calcDaysLeft,
  getSignedDaysBetween,
} from '../data/examSessions';
import { getLocalDateKey } from '../hooks/useProgress';
import {
  WORKSHOP_PLUGINS,
  getDefaultLabForSubject,
  resolveWorkshopPluginWithPreset,
} from '../features/workshop/registry';

const ICON_MAP = {
  Sigma,
  Atom,
  FlaskConical,
  Landmark,
  Globe2,
  BookOpenText,
  Microscope,
};

export default function Dashboard({
  progressMap = {},
  bookmarksMap = {},
  masteredLabs = {},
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
  onSetExamDates,
  onSetTargets,
  onToggleRoadmapTask,
  onAddRoadmapTask,
  onOpenLesson,
  onOpenSubject,
  onOpenLab,
  onOpenArena,
  onOpenErrorStation,
  onOpenCareer,
  onOpenSettings,
}) {
  const [newTaskInputs, setNewTaskInputs] = useState({});

  const resumeLesson = useMemo(() => {
    if (lastLessonId && LESSON_META_MAP[lastLessonId]) return LESSON_META_MAP[lastLessonId];
    return (
      LESSONS_META.find((l) => matchesFlowMode(l.scope, studyFlowMode)) || LESSONS_META[0] || null
    );
  }, [lastLessonId, studyFlowMode]);

  const hsaScore = targets?.hsaScore ?? 115;
  const tsaScore = targets?.tsaScore ?? 76;

  const matchedHSA = useMemo(
    () =>
      HSA_TARGETS.find((t) => hsaScore >= t.min && hsaScore <= t.max) ||
      HSA_TARGETS[HSA_TARGETS.length - 1],
    [hsaScore]
  );

  const matchedTSA = useMemo(
    () =>
      TSA_TARGETS.find((t) => tsaScore >= t.min && tsaScore <= t.max) ||
      TSA_TARGETS[TSA_TARGETS.length - 1],
    [tsaScore]
  );

  const activeSchoolGroup = useMemo(
    () =>
      TARGET_SCHOOL_GROUPS.find((g) => g.id === (targets?.targetSchoolGroup || 'DUAL')) ||
      TARGET_SCHOOL_GROUPS[0],
    [targets?.targetSchoolGroup]
  );

  const tsaDateVal = examDates?.tsaDate || DEFAULT_TSA_DATE;
  const hsaDateVal = examDates?.hsaDate || DEFAULT_HSA_DATE;
  const tsaDaysLeft = calcDaysLeft(tsaDateVal);
  const hsaDaysLeft = calcDaysLeft(hsaDateVal);
  const activeTsaSession = findTsaSession(tsaDateVal);
  const activeHsaSession = findHsaSession(hsaDateVal);
  const secondTsaSession = examDates?.tsaDate2 ? findTsaSession(examDates.tsaDate2) : null;
  const secondHsaSession = examDates?.hsaDate2 ? findHsaSession(examDates.hsaDate2) : null;
  const hsaGapDays = examDates?.hsaDate2
    ? getSignedDaysBetween(hsaDateVal, examDates.hsaDate2)
    : null;

  const today = getLocalDateKey();
  const unmasteredErrors = useMemo(() => errorLog.filter((e) => !e.mastered), [errorLog]);
  const dueErrorsCount = useMemo(
    () => unmasteredErrors.filter((e) => (e.nextReviewAt || today) <= today).length,
    [unmasteredErrors, today]
  );

  const bookmarkCount = useMemo(
    () => Object.keys(bookmarksMap || {}).filter((id) => LESSON_META_MAP[id]).length,
    [bookmarksMap]
  );

  const subjectCards = useMemo(() => {
    return SUBJECTS.filter((s) => matchesFlowMode(s.scope, studyFlowMode)).map((subj) => {
      const lessons = LESSONS_META.filter(
        (l) => l.subject === subj.id && matchesFlowMode(l.scope, studyFlowMode)
      );
      const total = lessons.length;
      const done = lessons.filter((l) => progressMap[l.id] === 'completed').length;
      const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((done / total) * 100))) : 0;
      const errCount = unmasteredErrors.filter((e) => e.subjectId === subj.id).length;
      return { subj, total, done, pct, errCount };
    });
  }, [studyFlowMode, progressMap, unmasteredErrors]);

  // Weak-Subject Radar: rank subjects by unresolved errors first, then lowest completion %
  const weakSubjects = useMemo(() => {
    return [...subjectCards]
      .sort((a, b) => {
        if (b.errCount !== a.errCount) return b.errCount - a.errCount;
        return a.pct - b.pct;
      })
      .slice(0, 3);
  }, [subjectCards]);

  const masteredLabsCount = useMemo(
    () => WORKSHOP_PLUGINS.filter((p) => Boolean(masteredLabs?.[p.id])).length,
    [masteredLabs]
  );

  const todaySessionLab = useMemo(() => {
    const primaryWeakSubj = weakSubjects[0]?.subj?.id || resumeLesson?.subject || 'toan';
    if (resumeLesson?.visualModelId) {
      const resolved = resolveWorkshopPluginWithPreset(resumeLesson.visualModelId);
      if (resolved.plugin) return resolved;
    }
    return getDefaultLabForSubject(primaryWeakSubj);
  }, [resumeLesson, weakSubjects]);

  const stageSummary = useMemo(() => {
    return roadmapStages.map((st, idx) => {
      const tasks = st.tasks || [];
      const done = tasks.filter((t) => t.done).length;
      return {
        id: st.id,
        index: idx + 1,
        phase: st.phase,
        title: st.title,
        done,
        total: tasks.length,
        pct: tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0,
      };
    });
  }, [roadmapStages]);

  return (
    <div className="space-y-6">
      {/* Backup Reminder */}
      {completedSinceBackup >= 10 && onExportData && (
        <div className="studio-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-amber-500/40 bg-amber-500/5">
          <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Bạn đã hoàn thành thêm{' '}
            <strong className="font-mono tabular-nums text-amber-700 dark:text-amber-300">
              {completedSinceBackup}
            </strong>{' '}
            bài học kể từ lần sao lưu gần nhất. Hãy tải bản sao lưu JSON để bảo vệ tiến độ.
          </div>
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 cursor-pointer transition"
          >
            <Download className="w-3.5 h-3.5" />
            Sao lưu JSON
          </button>
        </div>
      )}

      {/* TẦNG 1: Học tiếp bài dở (featured) + Trạm Vá Lỗ Hổng */}
      <section className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 studio-card studio-card-featured p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
              <span className="font-bold tracking-wider uppercase text-[var(--accent)]">
                Học tiếp bài dở
              </span>
              <span className="tabular-nums">
                Tiến độ luồng: {flowStats.completed}/{flowStats.total} bài ({flowStats.pct}%)
              </span>
            </div>
            <h1 className="text-2xl sm:text-[26px] font-display font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
              {resumeLesson ? resumeLesson.title : 'Sẵn sàng chinh phục HSA × TSA 2027'}
            </h1>
            {resumeLesson && (
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
                Bài {resumeLesson.subjectIndex}/{resumeLesson.totalInSubject} • Lớp{' '}
                {resumeLesson.grade} • {resumeLesson.estimatedMinutes} phút đọc •{' '}
                {resumeLesson.questionCount} câu luyện tập
              </p>
            )}
            <div className="w-full h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden pt-0 mt-2">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${flowStats.pct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {resumeLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson?.(resumeLesson.id)}
                className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {lastLessonId ? 'Học tiếp bài này' : 'Bắt đầu bài đầu tiên'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenSubject?.('ALL')}
              className="btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm cursor-pointer"
            >
              Thư viện 166 bài học <ArrowUpRight className="w-4 h-4" />
            </button>
            {bookmarkCount > 0 && (
              <button
                type="button"
                onClick={() => onOpenSubject?.('ALL')}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="tabular-nums">{bookmarkCount} đã lưu</span>
              </button>
            )}
          </div>
        </div>

        {/* Trạm Vá Lỗ Hổng */}
        <div className="studio-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              <ShieldAlert className="w-4 h-4" />
              Trạm vá lỗ hổng
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-4xl font-mono font-extrabold tabular-nums text-[var(--text-primary)]">
                {dueErrorsCount}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                câu đến hạn ôn hôm nay
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Tổng <strong className="font-mono tabular-nums text-[var(--text-primary)]">{unmasteredErrors.length}</strong> câu sai chưa vá. Làm đúng 2 lần liên tiếp để đánh dấu thành thạo.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenErrorStation}
              className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer transition"
            >
              Vá lỗi ngay
            </button>
            <button
              type="button"
              onClick={onOpenArena}
              className="btn-secondary inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-xs cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Thi thử
            </button>
          </div>
        </div>
      </section>

      {/* PHIÊN HỌC 20 PHÚT HÔM NAY */}
      <section className="studio-card p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--accent-text)]" />
            <h2 className="text-sm font-display font-bold text-[var(--text-primary)]">
              Phiên học 20 phút hôm nay
            </h2>
          </div>
          <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
            {masteredLabsCount}/{WORKSHOP_PLUGINS.length} Lab đã thực hành • {todayCount} bài xong hôm nay
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => resumeLesson && onOpenLesson?.(resumeLesson.id)}
            className="studio-subtle p-3.5 text-left hover:border-[var(--accent)] transition cursor-pointer flex items-start justify-between gap-2"
          >
            <div className="min-w-0 space-y-1">
              <div className="text-[10px] font-mono font-bold uppercase text-[var(--accent-text)]">
                Bước 1 • 8 phút • Lý thuyết
              </div>
              <div className="text-xs font-bold text-[var(--text-primary)] line-clamp-2">
                {resumeLesson ? resumeLesson.title : 'Mở bài học tiếp theo'}
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              todaySessionLab?.plugin &&
              onOpenLab?.(todaySessionLab.plugin.id, todaySessionLab.preset)
            }
            className="studio-subtle p-3.5 text-left hover:border-[var(--accent)] transition cursor-pointer flex items-start justify-between gap-2"
          >
            <div className="min-w-0 space-y-1">
              <div className="text-[10px] font-mono font-bold uppercase text-[#0284C7] dark:text-sky-300">
                Bước 2 • 7 phút • Thực hành Lab
              </div>
              <div className="text-xs font-bold text-[var(--text-primary)] line-clamp-2">
                {todaySessionLab?.plugin?.title || 'Phòng Lab Hình học 3D & Oxyz'}
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#0284C7] dark:text-sky-300 shrink-0 mt-0.5" />
          </button>

          <button
            type="button"
            onClick={() => (dueErrorsCount > 0 ? onOpenErrorStation?.() : onOpenArena?.())}
            className="studio-subtle p-3.5 text-left hover:border-[var(--accent)] transition cursor-pointer flex items-start justify-between gap-2"
          >
            <div className="min-w-0 space-y-1">
              <div className="text-[10px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-300">
                Bước 3 • 5 phút • Kiểm tra nhanh
              </div>
              <div className="text-xs font-bold text-[var(--text-primary)] line-clamp-2">
                {dueErrorsCount > 0
                  ? `Ôn lại ${dueErrorsCount} câu lỗi đến hạn hôm nay`
                  : 'Luyện Đề mẫu 4 định dạng (5 câu)'}
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
          </button>
        </div>
      </section>

      {/* TẦNG 2: Mục tiêu điểm HSA/TSA + Radar Môn yếu + Đếm ngược & Streak */}
      <section className="grid lg:grid-cols-3 gap-4">
        {/* Target Score Progress */}
        <div className="lg:col-span-2 studio-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
              <Target className="w-4 h-4 text-[var(--accent)]" />
              Mục tiêu điểm số HSA &amp; TSA
            </div>
            <div className="flex items-center gap-2">
              <select
                value={targets?.targetSchoolGroup || 'DUAL'}
                onChange={(e) => onSetTargets?.({ targetSchoolGroup: e.target.value })}
                aria-label="Chọn nhóm trường mục tiêu"
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {TARGET_SCHOOL_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onOpenCareer}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
              >
                Tính điểm <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="studio-subtle p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#0284C7] dark:text-sky-300">Mục tiêu HSA (/150)</span>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {hsaScore} đ ({Math.round((hsaScore / 150) * 100)}%)
                </span>
              </div>
              <input
                type="range"
                min={60}
                max={145}
                value={hsaScore}
                onChange={(e) => onSetTargets?.({ hsaScore: Number(e.target.value) })}
                className="w-full"
                aria-label="Thanh trượt mục tiêu điểm HSA"
              />
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {matchedHSA.tier}
              </div>
            </div>

            <div className="studio-subtle p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#9F1239] dark:text-rose-300">Mục tiêu TSA (/100)</span>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {tsaScore} đ ({tsaScore}%)
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={95}
                value={tsaScore}
                onChange={(e) => onSetTargets?.({ tsaScore: Number(e.target.value) })}
                className="w-full"
                aria-label="Thanh trượt mục tiêu điểm TSA"
              />
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {matchedTSA.tier}
              </div>
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            <strong className="text-[var(--text-primary)]">{activeSchoolGroup.label}:</strong>{' '}
            {activeSchoolGroup.note}
          </p>
        </div>

        {/* Countdown + Chọn Đợt Thi TSA/HSA + 7-day Streak */}
        <div className="studio-card p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-[var(--text-primary)]">
              <CalendarClock className="w-4 h-4 text-[var(--accent)]" />
              Chọn đợt thi 2027
            </span>
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-[11px] font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
              >
                Lượt 2 &amp; ngày khác →
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* TSA Session Selector Card */}
            <div className="studio-subtle p-3 space-y-2">
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-[11px] font-mono text-[#9F1239] dark:text-rose-300 font-bold">
                  TSA 2027
                </span>
                <span className="text-xl font-mono font-extrabold tabular-nums text-[var(--text-primary)]">
                  {tsaDaysLeft}d
                </span>
              </div>
              <select
                value={tsaDateVal}
                onChange={(e) => onSetExamDates?.({ tsaDate: e.target.value })}
                aria-label="Chọn đợt thi TSA 2027"
                className="w-full px-2 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-[11px] font-mono font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {TSA_2027_SESSIONS.map((s) => (
                  <option key={s.id} value={s.date}>
                    {s.shortOption}
                  </option>
                ))}
                {!activeTsaSession && (
                  <option value={tsaDateVal}>
                    Khác • {formatShortDateVi(tsaDateVal)}
                  </option>
                )}
              </select>
              {examDates?.tsaDate2 && (
                <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                  Dự phòng: {secondTsaSession ? secondTsaSession.code : formatShortDateVi(examDates.tsaDate2)}
                </div>
              )}
            </div>

            {/* HSA Session Selector Card */}
            <div className="studio-subtle p-3 space-y-2">
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-[11px] font-mono text-[#0284C7] dark:text-sky-300 font-bold">
                  HSA 2027
                </span>
                <span className="text-xl font-mono font-extrabold tabular-nums text-[var(--text-primary)]">
                  {hsaDaysLeft}d
                </span>
              </div>
              <select
                value={hsaDateVal}
                onChange={(e) => onSetExamDates?.({ hsaDate: e.target.value })}
                aria-label="Chọn đợt thi HSA 2027"
                className="w-full px-2 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-[11px] font-mono font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {HSA_2027_SESSIONS.map((s) => (
                  <option key={s.id} value={s.date}>
                    {s.shortOption}
                  </option>
                ))}
                {!activeHsaSession && (
                  <option value={hsaDateVal}>
                    Khác • {formatShortDateVi(hsaDateVal)}
                  </option>
                )}
              </select>
              {examDates?.hsaDate2 && (
                <div
                  className={`text-[10px] font-mono truncate ${
                    hsaGapDays !== null && hsaGapDays < HSA_MIN_GAP_DAYS
                      ? 'text-amber-700 dark:text-amber-300 font-bold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Lượt 2: {secondHsaSession ? secondHsaSession.code : formatShortDateVi(examDates.hsaDate2)}
                  {hsaGapDays !== null && hsaGapDays < HSA_MIN_GAP_DAYS
                    ? hsaGapDays < 0
                      ? ' (trước lượt 1)'
                      : ` (${hsaGapDays}d < 28d)`
                    : ''}
                </div>
              )}
            </div>
          </div>

          <div className="text-[10px] font-mono text-[var(--text-muted)] leading-snug">
            {EXAM_META_2027.hsa.compactSummary}
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-[var(--accent)]" />
              <span className="text-sm font-bold text-[var(--text-primary)]">
                Chuỗi <span className="font-mono tabular-nums">{streak}</span> ngày
              </span>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
              Hôm nay: {todayCount} bài
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {weeklyActivity.map((day) => (
              <div
                key={day.dateKey}
                title={`${day.dateKey}: ${day.completedCount} bài xong`}
                className={`p-1.5 rounded-lg text-center border text-[10px] font-mono tabular-nums ${
                  day.active
                    ? 'bg-emerald-500/10 border-emerald-600/35 text-emerald-700 dark:text-emerald-300 font-bold'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                } ${day.isToday ? 'ring-1 ring-[var(--accent)]' : ''}`}
              >
                <div>{day.label}</div>
                <div className="mt-0.5">{day.active ? '✓' : '·'}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TẦNG 3: Weak-Subject Radar + Lối tắt 5 Lab M3 Mũi nhọn */}
      <section className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 studio-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-bold text-[var(--text-primary)] inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[var(--accent)]" />
              Radar Môn cần ưu tiên hôm nay
            </h2>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Xếp theo lỗi chưa vá &amp; độ phủ
            </span>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {weakSubjects.map(({ subj, done, total, pct, errCount }) => {
              const accent = SUBJECT_ACCENT_HEX[subj.id] || '#C2410C';
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => onOpenSubject?.(subj.id)}
                  className="studio-subtle p-3.5 text-left space-y-2 hover:border-[var(--accent)] transition cursor-pointer"
                  style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
                >
                  <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {subj.name}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: accent }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                    <span>
                      {done}/{total} ({pct}%)
                    </span>
                    {errCount > 0 ? (
                      <span className="text-rose-700 dark:text-rose-300 font-bold">
                        {errCount} lỗi
                      </span>
                    ) : (
                      <span>Chưa xong</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="studio-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-display font-bold text-[var(--text-primary)] inline-flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[var(--accent-text)]" />
              Truy cập nhanh Lab M3
            </h2>
            <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
              {masteredLabsCount}/{WORKSHOP_PLUGINS.length}
            </span>
          </div>
          <div className="space-y-1.5">
            {[
              { id: 'geometry-3d', preset: 'pyramid-sa', label: 'Toán M3 • Hình học 3D & Oxyz' },
              { id: 'calculus-ghep-truc', preset: 'ghep-truc-quad', label: 'Toán M3 • Ghép trục & y = m' },
              { id: 'physics-thermal-gas', preset: 'isothermal', label: 'Lí M3 • Piston p–V & Nhiệt' },
              { id: 'chem-organic-spectra', preset: 'ethanol', label: 'Hóa M3 • Phổ IR / MS' },
              { id: 'reading-split-studio', preset: 'perovskite', label: 'Đọc hiểu Split-Screen 3 màu' },
              { id: 'tsa-data-chart-lab', preset: 'pv-efficiency', label: 'TSA M3 • Bẫy Biểu đồ & Log₁₀' },
              { id: 'error-autopsy-pacer', preset: 'overview', label: 'Meta-Lab • Giải phẫu Lỗi & 90s' },
            ].map((item) => {
              const doneLab = Boolean(masteredLabs?.[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenLab?.(item.id, item.preset)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition cursor-pointer"
                >
                  <span className="truncate flex items-center gap-1.5">
                    {doneLab && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* TẦNG 4: Lưới tiến độ 7 môn */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Tiến độ theo môn (
            {studyFlowMode === 'BOTH'
              ? 'HSA × TSA'
              : studyFlowMode === 'HSA_ONLY'
                ? 'Chỉ HSA'
                : 'Chỉ TSA'}
            )
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {subjectCards.map(({ subj, total, done, pct, errCount }) => {
            const Icon = ICON_MAP[subj.iconName] || Sigma;
            const accent = SUBJECT_ACCENT_HEX[subj.id] || '#C2410C';
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => onOpenSubject?.(subj.id)}
                className="studio-card studio-card-hover p-4 text-left space-y-3 cursor-pointer"
                style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-bold text-sm text-[var(--text-primary)] truncate">
                    <Icon className="w-4 h-4 shrink-0" style={{ color: accent }} />
                    <span className="truncate">{subj.name}</span>
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                    {done}/{total}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: accent }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  <span>{subj.badge}</span>
                  <span>
                    {errCount > 0 ? `${errCount} lỗi • ` : ''}
                    {pct}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* TẦNG 5: Lộ trình 4 Giai đoạn */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Lộ trình 4 giai đoạn (Nền tảng → Chuyên sâu → Luyện tốc độ → Tổng ôn phòng thi)
          </h2>
          <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
            {stageSummary.map((s) => (
              <span
                key={s.id}
                className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-surface)]"
              >
                GĐ{s.index}: {s.done}/{s.total}
              </span>
            ))}
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {roadmapStages.map((stage, idx) => (
            <div key={stage.id} className="studio-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono font-bold text-[var(--accent-text)]">
                    {stage.phase?.startsWith('Giai đoạn') ? stage.phase : `Giai đoạn ${idx + 1} • ${stage.phase}`}
                  </div>
                  <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">
                    {stage.title}
                  </h3>
                </div>
                <span className="text-xs font-mono tabular-nums font-bold text-[var(--text-muted)]">
                  {(stage.tasks || []).filter((t) => t.done).length}/{(stage.tasks || []).length}
                </span>
              </div>
              <div className="space-y-2">
                {(stage.tasks || []).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onToggleRoadmapTask?.(stage.id, t.id)}
                    className="w-full flex items-start gap-2.5 text-left text-xs cursor-pointer group text-[var(--text-secondary)]"
                  >
                    {t.done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] shrink-0 mt-0.5" />
                    )}
                    <span
                      className={
                        t.done ? 'line-through text-[var(--text-muted)]' : 'leading-relaxed'
                      }
                    >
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
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="submit"
                  aria-label="Thêm nhiệm vụ"
                  className="btn-secondary px-2.5 py-1.5 rounded-lg cursor-pointer"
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
