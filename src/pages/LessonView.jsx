import { useState, useEffect, useMemo, Suspense } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Sigma,
  GitBranch,
  CheckCircle2,
  XCircle,
  Bookmark,
  BookmarkPlus,
  Clock,
  StickyNote,
  Save,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  Zap,
  RotateCcw,
  AlertTriangle,
  ListChecks,
  Maximize2,
  Minimize2,
  Calculator,
  ExternalLink,
  Radar,
  X,
  Lightbulb,
  ArrowLeftRight,
} from 'lucide-react';
import MathMarkdown from '../components/MathMarkdown';
import LabErrorBoundary from '../components/labs/LabErrorBoundary';
import {
  LESSONS_META,
  LESSON_ORDER_MAP,
  loadLessonById,
  matchesFlowMode,
} from '../data/lessons';
import { SUBJECT_MAP, SUBJECT_ACCENT_HEX } from '../data/subjects';
import {
  resolveWorkshopPluginWithPreset,
  getDefaultLabForSubject,
} from '../features/workshop/registry';
import { sanitizeFormulaLatex, sanitizeLessonMarkdown } from '../utils/contentSanitizer';
import { normalizeShortAnswer } from '../utils/labEngines/logicDataEngine';
import {
  getSignalsForLesson,
  matchSignalsForText,
  PROBLEM_SIGNAL_MAP,
} from '../utils/problemSignalMatcher';

function buildLessonSignals(lesson) {
  if (!lesson) return [];
  const out = [];
  const seen = new Set();
  const push = (s) => {
    if (s && !seen.has(s.id)) {
      seen.add(s.id);
      out.push(s);
    }
  };
  for (const s of getSignalsForLesson(lesson.id)) push(s);
  const textBlob = [
    lesson.essence3Min || '',
    ...(lesson.hsaStream?.tips || []),
    lesson.hsaStream?.miniExample || '',
    ...(lesson.tsaStream?.tips || []),
    lesson.tsaStream?.miniExample || '',
  ].join(' ');
  for (const m of matchSignalsForText(textBlob, lesson.subject, 6)) push(m.signal);
  return out.slice(0, 8);
}

const STATUS_OPTIONS = [
  { id: 'not_started', label: 'Chưa học' },
  { id: 'in_progress', label: 'Đang học' },
  { id: 'completed', label: 'Thành thạo' },
];

const STEM_SUBJECTS = new Set(['toan', 'vat_li', 'hoa_hoc', 'khtn_tsa']);

function splitNoteAndTrap(noteText) {
  if (!noteText || typeof noteText !== 'string') return { main: '', trap: '' };
  const markerRe = /\*\*Lỗi sai kinh điển:\*\*|Lỗi sai kinh điển:/i;
  const idx = noteText.search(markerRe);
  if (idx === -1) return { main: noteText, trap: '' };
  const main = noteText.slice(0, idx).trim();
  const trap = noteText.slice(idx).replace(markerRe, '').trim();
  return { main, trap };
}

function isPracticeAnswered(q, ans) {
  if (!q) return false;
  if (q.type === 'true_false_matrix' && Array.isArray(q.statements)) {
    return Boolean(
      ans && typeof ans === 'object' && q.statements.every((st) => typeof ans[st.id] === 'boolean')
    );
  }
  if (q.type === 'fill_in') {
    return typeof ans === 'string' && ans.trim().length > 0;
  }
  return typeof ans === 'number';
}

function isPracticeCorrect(q, ans) {
  if (!q) return false;
  if (q.type === 'true_false_matrix' && Array.isArray(q.statements)) {
    return Boolean(ans && q.statements.every((st) => ans[st.id] === st.correct));
  }
  if (q.type === 'fill_in') {
    const norm = normalizeShortAnswer(String(ans ?? ''));
    if (!norm) return false;
    return (q.accepted || []).some((a) => normalizeShortAnswer(String(a)) === norm);
  }
  return ans === q.correctIndex;
}

function LessonSkeleton() {
  return (
    <div className="max-w-[72ch] mx-auto space-y-5 animate-pulse">
      <div className="studio-card p-6 space-y-3">
        <div className="h-4 w-32 rounded bg-[var(--bg-subtle)]" />
        <div className="h-7 w-3/4 rounded bg-[var(--bg-subtle)]" />
        <div className="h-4 w-1/2 rounded bg-[var(--bg-subtle)]" />
      </div>
      <div className="studio-card p-6 space-y-3">
        <div className="h-5 w-48 rounded bg-[var(--bg-subtle)]" />
        <div className="h-4 w-full rounded bg-[var(--bg-subtle)]" />
        <div className="h-4 w-5/6 rounded bg-[var(--bg-subtle)]" />
      </div>
    </div>
  );
}

export default function LessonView({
  lessonId,
  studyFlowMode = 'BOTH',
  onBack,
  onSelectLesson,
  onOpenLab,
  masteredLabs = {},
  onMarkLabMastered,
  status = 'not_started',
  onChangeStatus,
  note = '',
  onSaveNote,
  isBookmarked = false,
  onToggleBookmark,
  savedPractice,
  onSavePractice,
  onAddMistake,
  onRecordError,
  focusMode = false,
  onToggleFocusMode,
  onOpenCasio,
  onReportKatexWarnings,
  onOpenSignal,
}) {
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cheatMode, setCheatMode] = useState(false);
  const [labOpen, setLabOpen] = useState(false);

  const [streamTab, setStreamTab] = useState('HSA');
  const [answers, setAnswers] = useState(() => savedPractice?.answers || {});
  const [checkedMap, setCheckedMap] = useState(() => savedPractice?.checkedMap || {});
  const [noteDraft, setNoteDraft] = useState(note);
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);
  const [pushedIds, setPushedIds] = useState({});
  const [activeVisualIdx, setActiveVisualIdx] = useState(0);
  const [showSignals, setShowSignals] = useState(false);
  const [activeSignal, setActiveSignal] = useState(null);
  const lessonSignals = useMemo(() => buildLessonSignals(lesson), [lesson]);
  const signalHighlights = useMemo(
    () =>
      lessonSignals.flatMap((s) =>
        s.signalPhrases
          .filter((p) => p && p.length >= 4)
          .map((phrase) => ({ phrase, signalId: s.id }))
      ),
    [lessonSignals]
  );

  useEffect(() => {
    let cancelled = false;
    loadLessonById(lessonId)
      .then((data) => {
        if (cancelled) return;
        setLesson(data);
        if (data) {
          const hasH = Boolean(data.hsaStream) && data.scope !== 'TSA_ONLY';
          setStreamTab(hasH ? 'HSA' : 'TSA');
          const mdReport = sanitizeLessonMarkdown(data.essence3Min || '');
          const formulaWarnCount = (data.coreFormulas || []).reduce((acc, item) => {
            return acc + (sanitizeFormulaLatex(item.latex || '').warning ? 1 : 0);
          }, 0);
          onReportKatexWarnings?.(mdReport.warnings.length + formulaWarnCount);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLesson(null);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, onReportKatexWarnings]);

  const subjectLessons = useMemo(() => {
    if (!lesson) return [];
    return LESSONS_META.filter(
      (l) => l.subject === lesson.subject && matchesFlowMode(l.scope, studyFlowMode)
    );
  }, [lesson, studyFlowMode]);

  if (loading) {
    return <LessonSkeleton />;
  }

  if (!lesson) {
    return (
      <div className="studio-card p-8 text-center space-y-4 max-w-2xl mx-auto">
        <p className="text-[var(--text-secondary)]">Không tìm thấy bài học này.</p>
        <button
          type="button"
          onClick={onBack}
          className="btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại thư viện bài học
        </button>
      </div>
    );
  }

  const hasHSA = Boolean(lesson.hsaStream) && lesson.scope !== 'TSA_ONLY';
  const hasTSA = Boolean(lesson.tsaStream) && lesson.scope !== 'HSA_ONLY';
  const subject = SUBJECT_MAP[lesson.subject];
  const accent = SUBJECT_ACCENT_HEX[lesson.subject] || '#C2410C';
  const orderMeta = LESSON_ORDER_MAP[lesson.id];
  const isStem = STEM_SUBJECTS.has(lesson.subject);

  const currentSubjIdx = subjectLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentSubjIdx > 0 ? subjectLessons[currentSubjIdx - 1] : null;
  const nextLesson =
    currentSubjIdx >= 0 && currentSubjIdx < subjectLessons.length - 1
      ? subjectLessons[currentSubjIdx + 1]
      : null;

  const rawVisualIds = [
    ...(Array.isArray(lesson.visualModelIds) ? lesson.visualModelIds : []),
    ...(lesson.visualModelId ? [lesson.visualModelId] : []),
    ...(lesson.visualModel ? [lesson.visualModel] : []),
  ];
  const seenPluginIds = new Set();
  const visualEntries = rawVisualIds
    .map((id) => resolveWorkshopPluginWithPreset(id))
    .filter(({ plugin }) => {
      if (!plugin || seenPluginIds.has(plugin.id)) return false;
      seenPluginIds.add(plugin.id);
      return true;
    });
  if (visualEntries.length === 0) {
    const fallback = getDefaultLabForSubject(lesson.subject);
    if (fallback?.plugin) visualEntries.push(fallback);
  }
  const activeVisualEntry = visualEntries[activeVisualIdx] || visualEntries[0] || null;
  const activeVisualPlugin = activeVisualEntry?.plugin || null;
  const activeVisualPreset = activeVisualEntry?.preset || activeVisualPlugin?.defaultPreset || null;
  const VisualModelComponent = activeVisualPlugin?.component;

  const handleSelectAnswer = (qId, val) => {
    const nextAnswers = { ...answers, [qId]: val };
    setAnswers(nextAnswers);
    onSavePractice?.(nextAnswers, checkedMap);
  };

  const handleCheckQuestion = (qId) => {
    const nextChecked = { ...checkedMap, [qId]: true };
    setCheckedMap(nextChecked);
    onSavePractice?.(answers, nextChecked);

    const practiceList = lesson.practice || [];
    const checkedQ = practiceList.find((q) => q.id === qId);
    if (checkedQ && !isPracticeCorrect(checkedQ, answers[qId])) {
      onRecordError?.({
        questionId: checkedQ.id,
        lessonId: lesson.id,
        subjectId: lesson.subject,
        source: 'lesson',
      });
    }

    const checkedCount = practiceList.filter((q) => nextChecked[q.id]).length;
    if (practiceList.length > 0 && checkedCount === practiceList.length) {
      if (status !== 'completed') onChangeStatus?.('completed');
    } else if (status === 'not_started') {
      onChangeStatus?.('in_progress');
    }
  };

  const handleResetSingleQuestion = (qId) => {
    const nextAnswers = { ...answers };
    delete nextAnswers[qId];
    const nextChecked = { ...checkedMap };
    delete nextChecked[qId];
    setAnswers(nextAnswers);
    setCheckedMap(nextChecked);
    onSavePractice?.(nextAnswers, nextChecked);
  };

  const handleResetPractice = () => {
    setAnswers({});
    setCheckedMap({});
    onSavePractice?.({}, {});
  };

  const handlePushMistake = (q) => {
    onAddMistake?.({
      subject: lesson.subject,
      problemName: `${lesson.title} — ${String(q.question || '').slice(0, 56)}...`,
      reason: 'Hổng gốc',
      keyTakeaway: q.explanation,
    });
    setPushedIds((prev) => ({ ...prev, [q.id]: true }));
  };

  const handleSaveNote = () => {
    onSaveNote?.(noteDraft);
    setNoteSavedFlash(true);
    setTimeout(() => setNoteSavedFlash(false), 1800);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tocItems = [
    ...(!cheatMode ? [{ id: 'sec-block1', label: '1. Bản chất cốt lõi' }] : []),
    ...(!cheatMode && VisualModelComponent ? [{ id: 'sec-lab', label: 'Lab trực quan' }] : []),
    { id: 'sec-block2', label: '2. Công thức & Bẫy' },
    ...(hasHSA || hasTSA ? [{ id: 'sec-block3', label: '3. Trọng tâm HSA / TSA' }] : []),
    ...(!cheatMode ? [{ id: 'sec-block4', label: `4. Mini Check (${(lesson.practice || []).length})` }] : []),
    { id: 'sec-notes', label: 'Ghi chú cá nhân' },
  ];

  return (
    <div className={`flex items-start gap-8 ${focusMode ? 'justify-center' : ''}`}>
      {/* Main Reader Column */}
      <article className="flex-1 min-w-0 max-w-[72ch] space-y-6">
        {/* Header Card */}
        <div
          className="studio-card p-5 sm:p-6 space-y-4"
          style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Thư viện bài học
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {isStem && onOpenCasio && (
                <button
                  type="button"
                  onClick={onOpenCasio}
                  className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer"
                  title="Mở bảng bấm nhanh Casio fx-880BTG / fx-580VN X"
                >
                  <Calculator className="w-3.5 h-3.5 text-[var(--accent)]" />
                  Casio
                </button>
              )}

              <button
                type="button"
                onClick={onToggleBookmark}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  isBookmarked
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                {isBookmarked ? 'Đã lưu' : 'Lưu'}
              </button>

              <button
                type="button"
                onClick={() => setCheatMode((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  cheatMode
                    ? 'bg-amber-600 text-white border-transparent'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                {cheatMode ? 'Đang bật Ôn nhanh' : 'Ôn nhanh 60s'}
              </button>

              <button
                type="button"
                aria-pressed={showSignals}
                onClick={() => {
                  setShowSignals((v) => !v);
                  setActiveSignal(null);
                }}
                title="Hiện từ khóa nhận diện dạng bài"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  showSignals
                    ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Radar className="w-3.5 h-3.5" />
                {showSignals ? 'Đang hiện từ khóa dạng bài' : 'Hiện từ khóa nhận diện dạng bài'}
              </button>

              {onToggleFocusMode && (
                <button
                  type="button"
                  onClick={onToggleFocusMode}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    focusMode
                      ? 'bg-[var(--accent)] text-white border-transparent'
                      : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {focusMode ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" /> Thoát tập trung
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" /> Reader Mode
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {orderMeta && (
              <span
                className="px-2 py-0.5 rounded text-xs font-mono font-bold tabular-nums text-white"
                style={{ backgroundColor: accent }}
              >
                Bài {String(orderMeta.subjectIndex).padStart(2, '0')}/{orderMeta.totalInSubject}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              {subject?.name || lesson.subject} • Lớp {lesson.grade}
            </span>
            <span className="px-2.5 py-0.5 rounded text-xs font-mono tabular-nums text-[var(--text-muted)] border border-[var(--border)] inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {lesson.estimatedMinutes || 15} phút
            </span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold border border-[var(--border)] text-[var(--text-muted)]">
              {lesson.scope === 'BOTH'
                ? 'HSA × TSA'
                : lesson.scope === 'HSA_ONLY'
                  ? 'Chuyên HSA'
                  : 'Chuyên TSA'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-[28px] font-display font-extrabold tracking-tight leading-tight text-[var(--text-primary)]">
            {lesson.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {STATUS_OPTIONS.map((opt) => {
              const active = status === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeStatus?.(opt.id)}
                  className={`px-3 py-1 rounded-md text-xs font-bold border transition cursor-pointer ${
                    active
                      ? opt.id === 'completed'
                        ? 'bg-emerald-600/15 border-emerald-600 text-emerald-700 dark:text-emerald-300'
                        : opt.id === 'in_progress'
                          ? 'bg-amber-600/15 border-amber-600 text-amber-700 dark:text-amber-300'
                          : 'bg-[var(--bg-subtle)] border-[var(--text-primary)] text-[var(--text-primary)]'
                      : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* KHỐI 1: Bản chất cốt lõi */}
        {!cheatMode && (
          <section id="sec-block1" className="studio-card p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
              <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] font-bold">
                  Khối 1 / 4
                </div>
                <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                  Bản chất cốt lõi
                </h2>
              </div>
            </div>
            {showSignals && (
              <div className="rounded-lg border border-amber-500/35 bg-amber-500/5 p-3 space-y-2">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 inline-flex items-center gap-1">
                  <Radar className="w-3.5 h-3.5" /> Dạng bài gắn với bài học này
                </div>
                {lessonSignals.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    Chưa có tín hiệu dạng bài được gắn trực tiếp cho bài này. Mở Kho Từ khóa để tra cứu ngược.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {lessonSignals.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSignal(s)}
                        className="px-2.5 py-1 rounded-md border border-amber-500/40 bg-[var(--bg-surface)] hover:bg-amber-500/10 text-xs font-semibold text-[var(--text-primary)] cursor-pointer transition text-left"
                      >
                        {s.problemType}
                      </button>
                    ))}
                  </div>
                )}
                <p className="text-[11px] text-[var(--text-muted)]">
                  Cụm từ gạch chân trong bài là tín hiệu nhận diện đề — nhấn vào để xem Dạng bài, Bước 1 và Bẫy.
                </p>
              </div>
            )}
            <MathMarkdown
              content={lesson.essence3Min}
              signalHighlights={showSignals ? signalHighlights : null}
              onSignalClick={(sigId) => setActiveSignal(PROBLEM_SIGNAL_MAP[sigId] || null)}
              signalAccent={accent}
            />
          </section>
        )}

        {/* Contextual Lab Deep-Link + Inline Expandable Stage */}
        {!cheatMode && VisualModelComponent && activeVisualPlugin && (
          <section
            id="sec-lab"
            className="studio-card overflow-hidden"
            style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
          >
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <FlaskConical className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold text-[var(--accent-text)] uppercase">
                    <span>Mở Lab thực hành của bài này</span>
                    <span className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                      {activeVisualPlugin.difficulty}
                    </span>
                    {masteredLabs?.[activeVisualPlugin.id] && (
                      <span className="text-emerald-700 dark:text-emerald-300">✓ Đã thực hành</span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                    {activeVisualPlugin.title}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-1 mt-0.5">
                    {activeVisualPlugin.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenLab && (
                  <button
                    type="button"
                    onClick={() => onOpenLab(activeVisualPlugin.id, activeVisualPreset)}
                    className="btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Mở trong Lab Hub
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLabOpen((o) => !o)}
                  className="btn-secondary inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  {labOpen ? 'Thu gọn' : 'Thực hành tại đây'}
                  {labOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {labOpen && (
              <div className="p-4 sm:p-5 pt-3 border-t border-[var(--border)] space-y-4">
                {visualEntries.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {visualEntries.map(({ plugin: vp }, idx) => (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setActiveVisualIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          idx === activeVisualIdx ||
                          (activeVisualIdx >= visualEntries.length && idx === 0)
                            ? 'bg-[var(--accent)] text-white border-transparent'
                            : 'border-[var(--border)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {vp.title}
                      </button>
                    ))}
                  </div>
                )}
                <LabErrorBoundary
                  key={activeVisualPlugin.id}
                  labTitle={activeVisualPlugin.title}
                >
                  <Suspense
                    fallback={
                      <div className="p-6 text-center text-xs font-mono text-[var(--text-muted)]">
                        Đang nạp Phòng Lab...
                      </div>
                    }
                  >
                    <VisualModelComponent
                      initialPreset={activeVisualPreset}
                      isMastered={Boolean(masteredLabs?.[activeVisualPlugin.id])}
                      onMarkMastered={() => onMarkLabMastered?.(activeVisualPlugin.id)}
                    />
                  </Suspense>
                </LabErrorBoundary>
              </div>
            )}
          </section>
        )}

        {/* KHỐI 2: Công thức & Bẫy hay gặp */}
        <section id="sec-block2" className="studio-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
            <Sigma className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] font-bold">
                Khối 2 / 4
              </div>
              <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                Công thức &amp; Bẫy hay gặp trong đề
              </h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {(lesson.coreFormulas || []).map((item, idx) => {
              const { main, trap } = splitNoteAndTrap(item.note);
              const cleanLatex = sanitizeFormulaLatex(item.latex || '').latex;
              return (
                <div
                  key={idx}
                  className="studio-subtle p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
                      {item.label}
                    </div>
                    <div className="overflow-x-auto py-1">
                      <MathMarkdown content={`$$${cleanLatex}$$`} />
                    </div>
                    {main && (
                      <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        <MathMarkdown content={main} inline />
                      </div>
                    )}
                  </div>
                  {trap && (
                    <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                      <div>
                        <span className="font-bold mr-1">Bẫy hay gặp:</span>
                        <MathMarkdown content={trap} inline />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* KHỐI 3: Phân luồng HSA / TSA */}
        {(hasHSA || hasTSA) && (
          <section id="sec-block3" className="studio-card p-6 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2.5">
                <GitBranch className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] font-bold">
                    Khối 3 / 4
                  </div>
                  <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                    Chiến thuật &amp; Ví dụ chuẩn HSA / TSA
                  </h2>
                </div>
              </div>

              {hasHSA && hasTSA && (
                <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setStreamTab('HSA')}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                      streamTab === 'HSA'
                        ? 'bg-[#0284C7] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Luồng HSA
                  </button>
                  <button
                    type="button"
                    onClick={() => setStreamTab('TSA')}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                      streamTab === 'TSA'
                        ? 'bg-[#9F1239] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Luồng TSA
                  </button>
                </div>
              )}
            </div>

            {streamTab === 'HSA' && hasHSA && (
              <div className="studio-subtle p-4 space-y-3" style={{ borderLeftWidth: '3px', borderLeftColor: '#0284C7' }}>
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  <MathMarkdown content={lesson.hsaStream.focus} inline />
                </div>
                <ul className="space-y-1.5 text-sm list-disc pl-5 text-[var(--text-secondary)]">
                  {lesson.hsaStream.tips.map((tip, i) => (
                    <li key={i}>
                      <MathMarkdown
                        content={tip}
                        inline
                        signalHighlights={showSignals ? signalHighlights : null}
                        onSignalClick={(sigId) => setActiveSignal(PROBLEM_SIGNAL_MAP[sigId] || null)}
                        signalAccent={accent}
                      />
                    </li>
                  ))}
                </ul>
                {lesson.hsaStream.miniExample && (
                  <div className="rounded-lg bg-[var(--bg-surface)] p-3 text-sm border border-[var(--border)]">
                    <span className="font-bold text-[#0284C7] dark:text-sky-300 mr-1.5">
                      Ví dụ chuẩn:
                    </span>
                    <MathMarkdown content={lesson.hsaStream.miniExample} inline />
                  </div>
                )}
              </div>
            )}

            {streamTab === 'TSA' && hasTSA && (
              <div className="studio-subtle p-4 space-y-3" style={{ borderLeftWidth: '3px', borderLeftColor: '#9F1239' }}>
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  <MathMarkdown content={lesson.tsaStream.focus} inline />
                </div>
                <ul className="space-y-1.5 text-sm list-disc pl-5 text-[var(--text-secondary)]">
                  {lesson.tsaStream.tips.map((tip, i) => (
                    <li key={i}>
                      <MathMarkdown
                        content={tip}
                        inline
                        signalHighlights={showSignals ? signalHighlights : null}
                        onSignalClick={(sigId) => setActiveSignal(PROBLEM_SIGNAL_MAP[sigId] || null)}
                        signalAccent={accent}
                      />
                    </li>
                  ))}
                </ul>
                {lesson.tsaStream.miniExample && (
                  <div className="rounded-lg bg-[var(--bg-surface)] p-3 text-sm border border-[var(--border)]">
                    <span className="font-bold text-[#9F1239] dark:text-rose-300 mr-1.5">
                      Ví dụ TSA:
                    </span>
                    <MathMarkdown content={lesson.tsaStream.miniExample} inline />
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* KHỐI 4: Mini Check tương tác */}
        {!cheatMode && (
          <section id="sec-block4" className="studio-card p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] font-bold">
                  Khối 4 / 4
                </div>
                <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                  Mini Check tại chỗ ({(lesson.practice || []).length} câu)
                </h2>
              </div>
              {Object.keys(checkedMap).length > 0 && (
                <button
                  type="button"
                  onClick={handleResetPractice}
                  className="btn-secondary px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  Làm lại toàn bộ
                </button>
              )}
            </div>

            <div className="space-y-4">
              {(lesson.practice || []).map((q, idx) => {
                const chosen = answers[q.id];
                const isChecked = Boolean(checkedMap[q.id]);
                const isCorrect = isPracticeCorrect(q, chosen);
                const answered = isPracticeAnswered(q, chosen);
                const qSignal = isChecked
                  ? matchSignalsForText(q.question || '', lesson.subject, 1)[0]?.signal ||
                    lessonSignals[0] ||
                    null
                  : null;

                return (
                  <div key={q.id} className="studio-subtle p-4 space-y-3">
                    {q.passage && (
                      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] p-3 text-xs sm:text-sm leading-relaxed">
                        <MathMarkdown content={q.passage} />
                      </div>
                    )}

                    <div className="font-semibold text-[15px] text-[var(--text-primary)]">
                      <span className="font-mono text-[var(--accent)] mr-2">Câu {idx + 1}.</span>
                      <MathMarkdown content={q.question} inline />
                    </div>

                    {q.type === 'true_false_matrix' && Array.isArray(q.statements) ? (
                      <div className="space-y-2">
                        {q.statements.map((st) => {
                          const stVal = chosen?.[st.id];
                          return (
                            <div
                              key={st.id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]"
                            >
                              <div className="text-xs sm:text-sm flex-1 text-[var(--text-primary)]">
                                <span className="font-mono font-bold text-[var(--accent)] mr-1.5">
                                  {st.id})
                                </span>
                                <MathMarkdown content={st.text} inline />
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {[true, false].map((boolVal) => {
                                  const selected = stVal === boolVal;
                                  let btnCls =
                                    'border-[var(--border)] text-[var(--text-secondary)]';
                                  if (isChecked) {
                                    if (st.correct === boolVal) {
                                      btnCls =
                                        'border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300';
                                    } else if (selected) {
                                      btnCls =
                                        'border-rose-600 bg-rose-600/15 text-rose-700 dark:text-rose-300';
                                    }
                                  } else if (selected) {
                                    btnCls =
                                      'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]';
                                  }
                                  return (
                                    <button
                                      key={String(boolVal)}
                                      type="button"
                                      disabled={isChecked}
                                      onClick={() =>
                                        handleSelectAnswer(q.id, {
                                          ...(chosen || {}),
                                          [st.id]: boolVal,
                                        })
                                      }
                                      className={`px-3 py-1 rounded-md border text-xs font-bold cursor-pointer ${btnCls}`}
                                    >
                                      {boolVal ? 'Đúng' : 'Sai'}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : q.type === 'fill_in' ? (
                      <div>
                        <input
                          type="text"
                          disabled={isChecked}
                          value={typeof chosen === 'string' ? chosen : ''}
                          onChange={(e) => handleSelectAnswer(q.id, e.target.value)}
                          placeholder="Nhập đáp án số / chuỗi ngắn..."
                          className="w-full sm:w-72 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-2">
                        {(q.options || []).map((opt, optIdx) => {
                          const active = chosen === optIdx;
                          let cls =
                            'border-[var(--border)] hover:border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)]';
                          if (isChecked) {
                            if (optIdx === q.correctIndex) {
                              cls =
                                'border-emerald-600 bg-emerald-600/15 text-emerald-800 dark:text-emerald-200';
                            } else if (active) {
                              cls =
                                'border-rose-600 bg-rose-600/15 text-rose-800 dark:text-rose-200';
                            }
                          } else if (active) {
                            cls =
                              'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={isChecked}
                              onClick={() => handleSelectAnswer(q.id, optIdx)}
                              className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition cursor-pointer flex items-start gap-2 ${cls}`}
                            >
                              <span className="font-mono font-bold text-xs opacity-80 mt-0.5 shrink-0">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span className="min-w-0">
                                <MathMarkdown content={opt} inline />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div>
                        {!isChecked ? (
                          <button
                            type="button"
                            disabled={!answered}
                            onClick={() => handleCheckQuestion(q.id)}
                            className="btn-primary px-4 py-1.5 rounded-lg text-xs disabled:opacity-40 cursor-pointer"
                          >
                            Kiểm tra
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleResetSingleQuestion(q.id)}
                            className="btn-secondary inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" /> Làm lại câu này
                          </button>
                        )}
                      </div>

                      {isChecked && (
                        <button
                          type="button"
                          disabled={Boolean(pushedIds[q.id])}
                          onClick={() => handlePushMistake(q)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          {pushedIds[q.id] ? 'Đã lưu vào Sổ tay' : 'Đẩy vào Sổ tay'}
                        </button>
                      )}
                    </div>

                    {isChecked && (
                      <div
                        className={`rounded-lg p-3 text-xs sm:text-sm flex items-start gap-2 ${
                          isCorrect
                            ? 'bg-emerald-500/10 border border-emerald-600/35 text-emerald-800 dark:text-emerald-200'
                            : 'bg-rose-500/10 border border-rose-600/35 text-rose-800 dark:text-rose-200'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span className="font-bold mr-1">
                            {isCorrect ? 'Chính xác:' : 'Chưa đúng:'}
                          </span>
                          <MathMarkdown content={q.explanation} inline />
                        </div>
                      </div>
                    )}
                    {isChecked && qSignal && (
                      <button
                        type="button"
                        onClick={() => setActiveSignal(qSignal)}
                        className="w-full text-left rounded-lg border border-amber-500/35 bg-amber-500/5 hover:bg-amber-500/10 px-3 py-2 text-xs flex items-center gap-2 cursor-pointer transition"
                      >
                        <Radar className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
                        <span className="font-bold text-amber-800 dark:text-amber-300 shrink-0">
                          Tín hiệu dạng bài:
                        </span>
                        <span className="text-[var(--text-primary)] truncate">{qSignal.problemType}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activeSignal && (
          <div
            role="dialog"
            aria-label="Thẻ nhận diện dạng bài"
            className="fixed z-50 bottom-20 lg:bottom-6 right-3 left-3 sm:left-auto sm:w-[380px] studio-card p-4 space-y-3 shadow-2xl"
            style={{ borderLeftWidth: '4px', borderLeftColor: accent }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Dạng bài • {activeSignal.topic} • {activeSignal.tier}
                </div>
                <div className="text-sm font-display font-bold text-[var(--text-primary)] leading-snug">
                  {activeSignal.problemType}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSignal(null)}
                aria-label="Đóng thẻ dạng bài"
                className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-sky-700 dark:text-sky-300 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-sky-800 dark:text-sky-200">Bước 1:</strong>{' '}
                  <span className="text-[var(--text-primary)]">{activeSignal.firstMove}</span>
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-300 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-indigo-800 dark:text-indigo-200">Dễ nhầm:</strong>{' '}
                  <span className="text-[var(--text-secondary)]">{activeSignal.confusionPair}</span>
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-amber-800 dark:text-amber-200">Bẫy:</strong>{' '}
                  <span className="text-amber-900 dark:text-amber-200">{activeSignal.trapWarning}</span>
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {onOpenLab && activeSignal.linkedLabId && (
                <button
                  type="button"
                  onClick={() => onOpenLab(activeSignal.linkedLabId, activeSignal.linkedLabPreset || null)}
                  className="btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5" /> Mở Lab
                </button>
              )}
              {onOpenSignal && (
                <button
                  type="button"
                  onClick={() => onOpenSignal(activeSignal.id)}
                  className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  <Radar className="w-3.5 h-3.5 text-amber-600" /> Xem trong Kho Từ khóa
                </button>
              )}
            </div>
          </div>
        )}

        {/* Ghi chú cá nhân */}
        <section id="sec-notes" className="studio-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
              <StickyNote className="w-4 h-4 text-[var(--accent)]" />
              Ghi chú riêng cho bài học
            </div>
            <button
              type="button"
              onClick={handleSaveNote}
              className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {noteSavedFlash ? 'Đã lưu' : 'Lưu ghi chú'}
            </button>
          </div>
          <textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Ghi lại mẹo bấm máy, lỗi hay nhầm hoặc công thức cần nhớ..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
        </section>

        {/* Prev / Next Navigation */}
        {(prevLesson || nextLesson) && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => onSelectLesson?.(prevLesson.id)}
                className="studio-card studio-card-hover px-4 py-3 text-left flex items-center gap-2.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">
                    Bài trước ({String(prevLesson.subjectIndex).padStart(2, '0')})
                  </div>
                  <div className="text-xs sm:text-sm font-bold truncate text-[var(--text-primary)]">
                    {prevLesson.title}
                  </div>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextLesson && (
              <button
                type="button"
                onClick={() => onSelectLesson?.(nextLesson.id)}
                className="studio-card studio-card-hover px-4 py-3 text-right flex items-center justify-end gap-2.5 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[var(--accent)] font-bold">
                    Bài tiếp ({String(nextLesson.subjectIndex).padStart(2, '0')})
                  </div>
                  <div className="text-xs sm:text-sm font-bold truncate text-[var(--text-primary)]">
                    {nextLesson.title}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
              </button>
            )}
          </div>
        )}
      </article>

      {/* Sticky Right TOC (Desktop) */}
      {!focusMode && (
        <aside className="hidden xl:block w-56 shrink-0 sticky top-20 space-y-3">
          <div className="studio-card p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <ListChecks className="w-3.5 h-3.5 text-[var(--accent)]" />
              Mục lục bài học
            </div>
            <nav className="space-y-1">
              {tocItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        </aside>
      )}
    </div>
  );
}
