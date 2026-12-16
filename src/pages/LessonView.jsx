import { useState, useEffect, useMemo, Suspense } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Sigma,
  GitBranch,
  CheckCircle2,
  XCircle,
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
} from 'lucide-react';
import MathMarkdown from '../components/MathMarkdown';
import ErrorBoundary from '../components/ErrorBoundary';
import {
  LESSONS_META,
  LESSON_ORDER_MAP,
  loadLessonById,
  matchesFlowMode,
} from '../data/lessons';
import { SUBJECT_MAP } from '../data/subjects';
import { WORKSHOP_PLUGIN_MAP } from '../features/workshop/registry';
import LabGuideBanner from '../components/visuals/LabGuideBanner';

const STATUS_OPTIONS = [
  { id: 'not_started', label: 'Chưa học', cls: 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-300 border-zinc-500/30' },
  { id: 'in_progress', label: 'Đang học', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30' },
  { id: 'completed', label: 'Đã xong', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30' },
];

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
    return Boolean(ans && typeof ans === 'object' && q.statements.every((st) => typeof ans[st.id] === 'boolean'));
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
    const norm = String(ans ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
    return (q.accepted || []).some((a) => String(a).trim().toLowerCase() === norm);
  }
  return ans === q.correctIndex;
}

function LessonSkeleton() {
  return (
    <div className="max-w-3xl space-y-5 animate-pulse">
      <div className="bento-card p-6 space-y-3">
        <div className="h-4 w-32 rounded bg-zinc-200 dark:bg-white/10" />
        <div className="h-7 w-3/4 rounded bg-zinc-200 dark:bg-white/10" />
        <div className="h-4 w-1/2 rounded bg-zinc-200 dark:bg-white/10" />
      </div>
      <div className="bento-card p-6 space-y-3">
        <div className="h-5 w-48 rounded bg-zinc-200 dark:bg-white/10" />
        <div className="h-4 w-full rounded bg-zinc-200 dark:bg-white/10" />
        <div className="h-4 w-5/6 rounded bg-zinc-200 dark:bg-white/10" />
        <div className="h-4 w-4/6 rounded bg-zinc-200 dark:bg-white/10" />
      </div>
    </div>
  );
}

export default function LessonView({
  lessonId,
  studyFlowMode = 'BOTH',
  onBack,
  onSelectLesson,
  status = 'not_started',
  onChangeStatus,
  note = '',
  onSaveNote,
  savedPractice,
  onSavePractice,
  onAddMistake,
  onRecordError,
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

  useEffect(() => {
    let cancelled = false;
    loadLessonById(lessonId)
      .then((data) => {
        if (cancelled) return;
        setLesson(data);
        if (data) {
          const hasH = Boolean(data.hsaStream) && data.scope !== 'TSA_ONLY';
          setStreamTab(hasH ? 'HSA' : 'TSA');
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
  }, [lessonId]);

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
      <div className="bento-card p-8 text-center space-y-4 max-w-2xl">
        <p className="text-zinc-600 dark:text-[#8B949E]">Không tìm thấy bài học này.</p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl prism-gradient text-white font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại kho bài học
        </button>
      </div>
    );
  }

  const hasHSA = Boolean(lesson.hsaStream) && lesson.scope !== 'TSA_ONLY';
  const hasTSA = Boolean(lesson.tsaStream) && lesson.scope !== 'HSA_ONLY';
  const subject = SUBJECT_MAP[lesson.subject];
  const orderMeta = LESSON_ORDER_MAP[lesson.id];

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
  const visualPlugins = [...new Set(rawVisualIds)]
    .map((id) => WORKSHOP_PLUGIN_MAP[id])
    .filter(Boolean);
  const activeVisualPlugin = visualPlugins[activeVisualIdx] || visualPlugins[0] || null;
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
    ...(!cheatMode ? [{ id: 'sec-block1', label: '1. Bản chất 3 phút' }] : []),
    ...(!cheatMode && VisualModelComponent ? [{ id: 'sec-lab', label: 'Lab Trực quan' }] : []),
    { id: 'sec-block2', label: '2. Công thức & Bẫy' },
    ...(hasHSA || hasTSA ? [{ id: 'sec-block3', label: '3. Phân luồng HSA/TSA' }] : []),
    ...(!cheatMode ? [{ id: 'sec-block4', label: `4. Luyện tập (${(lesson.practice || []).length})` }] : []),
    { id: 'sec-notes', label: 'Ghi chú cá nhân' },
  ];

  return (
    <div className="flex items-start gap-8">
      {/* Main Reader Column */}
      <div className="flex-1 min-w-0 max-w-3xl space-y-6 leading-7">
        {/* Top Bar */}
        <div className="bento-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-500 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Quay lại Lộ trình &amp; Bài học
            </button>

            <button
              type="button"
              onClick={() => setCheatMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                cheatMode
                  ? 'bg-amber-500 text-white border-transparent'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              {cheatMode ? 'Đang bật: Tờ Phao 60s (Xem đầy đủ)' : 'Chế độ Tờ Phao (Ôn nhanh 60s)'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {orderMeta && (
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-extrabold prism-gradient text-white">
                Bài {String(orderMeta.subjectIndex).padStart(2, '0')}/{orderMeta.totalInSubject}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
              {subject?.name || lesson.subject} • Lớp {lesson.grade}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-zinc-500/10 text-zinc-600 dark:text-[#8B949E] border border-zinc-500/20 inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {lesson.estimatedMinutes || 15} phút
            </span>
            {lesson.scope === 'BOTH' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold prism-gradient text-white">
                Học 1 được 2 (HSA × TSA)
              </span>
            )}
            {lesson.scope === 'HSA_ONLY' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold hsa-gradient text-white">
                Chuyên biệt HSA
              </span>
            )}
            {lesson.scope === 'TSA_ONLY' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold tsa-gradient text-white">
                Chuyên biệt TSA
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
            {lesson.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeStatus?.(opt.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  status === opt.id
                    ? `${opt.cls} ring-2 ring-violet-500/40`
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-500 dark:text-[#8B949E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* KHỐI 1: Bản chất trong 3 phút */}
        {!cheatMode && (
          <section id="sec-block1" className="bento-card p-6 space-y-3 border-l-4 border-l-violet-500">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg prism-gradient text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-violet-500 font-bold">
                  Khối 1 / 4
                </span>
                <h2 className="text-lg font-bold">Bản chất trong 3 phút</h2>
              </div>
            </div>
            <MathMarkdown content={lesson.essence3Min} />
          </section>
        )}

        {/* LAB NHÚNG THU GỌN MẶC ĐỊNH */}
        {!cheatMode && VisualModelComponent && (
          <section id="sec-lab" className="bento-card overflow-hidden border-l-4 border-l-cyan-500">
            <button
              type="button"
              onClick={() => setLabOpen((o) => !o)}
              className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left hover:bg-zinc-50 dark:hover:bg-[#1A2030] cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FlaskConical className="w-4 h-4 text-cyan-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono font-bold text-cyan-500 uppercase">
                    Phòng Lab Trực Quan
                  </div>
                  <div className="text-sm font-bold truncate">
                    Mở Phòng Lab Trực Quan: {activeVisualPlugin.title}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md text-[11px] font-mono bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
                  {activeVisualPlugin.badge}
                </span>
                {labOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {labOpen && (
              <div className="p-5 pt-2 border-t border-zinc-200 dark:border-white/[0.08] space-y-4">
                {visualPlugins.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {visualPlugins.map((vp, idx) => (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setActiveVisualIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          idx === activeVisualIdx || (activeVisualIdx >= visualPlugins.length && idx === 0)
                            ? 'hsa-gradient text-white border-transparent'
                            : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                        }`}
                      >
                        {vp.title}
                      </button>
                    ))}
                  </div>
                )}
                <ErrorBoundary fallbackTitle="Không thể hiển thị Lab trực quan">
                  <LabGuideBanner labId={activeVisualPlugin.id} />
                  <Suspense
                    fallback={
                      <div className="p-6 text-center text-xs font-mono text-zinc-500">
                        Đang nạp Phòng Lab...
                      </div>
                    }
                  >
                    <VisualModelComponent />
                  </Suspense>
                </ErrorBoundary>
              </div>
            )}
          </section>
        )}

        {/* KHỐI 2: Trục công thức 2 cột + Tách khung cảnh báo lỗi sai */}
        <section id="sec-block2" className="bento-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg hsa-gradient text-white flex items-center justify-center shrink-0">
              <Sigma className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-500 font-bold">
                Khối 2 / 4
              </span>
              <h2 className="text-lg font-bold">Trục công thức &amp; Cảnh báo bẫy</h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {(lesson.coreFormulas || []).map((item, idx) => {
              const { main, trap } = splitNoteAndTrap(item.note);
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wide text-cyan-600 dark:text-cyan-300">
                      {item.label}
                    </div>
                    <div className="overflow-x-auto py-1">
                      <MathMarkdown content={`$$${item.latex}$$`} />
                    </div>
                    {main && (
                      <div className="text-xs text-zinc-600 dark:text-[#8B949E] leading-relaxed">
                        <MathMarkdown content={main} inline />
                      </div>
                    )}
                  </div>
                  {trap && (
                    <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                      <div>
                        <span className="font-bold mr-1">Lỗi sai kinh điển:</span>
                        <MathMarkdown content={trap} inline />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* KHỐI 3: Phân luồng HSA / TSA (ẩn tab thừa) */}
        {(hasHSA || hasTSA) && (
          <section id="sec-block3" className="bento-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg tsa-gradient text-white flex items-center justify-center shrink-0">
                  <GitBranch className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-rose-500 font-bold">
                    Khối 3 / 4
                  </span>
                  <h2 className="text-lg font-bold">Chiến thuật tách luồng đề thi</h2>
                </div>
              </div>

              {hasHSA && hasTSA && (
                <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-[#0B0E14] border border-zinc-200 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setStreamTab('HSA')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      streamTab === 'HSA'
                        ? 'hsa-gradient text-white'
                        : 'text-zinc-600 dark:text-[#8B949E]'
                    }`}
                  >
                    Luồng HSA
                  </button>
                  <button
                    type="button"
                    onClick={() => setStreamTab('TSA')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      streamTab === 'TSA'
                        ? 'tsa-gradient text-white'
                        : 'text-zinc-600 dark:text-[#8B949E]'
                    }`}
                  >
                    Luồng TSA
                  </button>
                </div>
              )}
            </div>

            {streamTab === 'HSA' && hasHSA && (
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
                <div className="text-sm font-semibold text-cyan-700 dark:text-cyan-300">
                  <MathMarkdown content={lesson.hsaStream.focus} inline />
                </div>
                <ul className="space-y-1.5 text-sm list-disc pl-5">
                  {lesson.hsaStream.tips.map((tip, i) => (
                    <li key={i}>
                      <MathMarkdown content={tip} inline />
                    </li>
                  ))}
                </ul>
                {lesson.hsaStream.miniExample && (
                  <div className="rounded-lg bg-zinc-100 dark:bg-[#0B0E14] p-3 text-sm border border-cyan-500/20">
                    <span className="font-bold text-cyan-600 dark:text-cyan-300 mr-1.5">Ví dụ nhanh:</span>
                    <MathMarkdown content={lesson.hsaStream.miniExample} inline />
                  </div>
                )}
              </div>
            )}

            {streamTab === 'TSA' && hasTSA && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 space-y-3">
                <div className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                  <MathMarkdown content={lesson.tsaStream.focus} inline />
                </div>
                <ul className="space-y-1.5 text-sm list-disc pl-5">
                  {lesson.tsaStream.tips.map((tip, i) => (
                    <li key={i}>
                      <MathMarkdown content={tip} inline />
                    </li>
                  ))}
                </ul>
                {lesson.tsaStream.miniExample && (
                  <div className="rounded-lg bg-zinc-100 dark:bg-[#0B0E14] p-3 text-sm border border-rose-500/20">
                    <span className="font-bold text-rose-600 dark:text-rose-300 mr-1.5">Ví dụ TSA:</span>
                    <MathMarkdown content={lesson.tsaStream.miniExample} inline />
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* KHỐI 4: Luyện tập tương tác thật */}
        {!cheatMode && (
          <section id="sec-block4" className="bento-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-pink-500 font-bold">
                  Khối 4 / 4
                </span>
                <h2 className="text-lg font-bold">Luyện tập tại chỗ</h2>
              </div>
              {Object.keys(checkedMap).length > 0 && (
                <button
                  type="button"
                  onClick={handleResetPractice}
                  className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-[#1A2030] cursor-pointer"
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

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] p-4 space-y-3"
                  >
                    {q.passage && (
                      <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/5 p-3 text-xs sm:text-sm leading-relaxed">
                        <MathMarkdown content={q.passage} />
                      </div>
                    )}

                    <div className="font-semibold text-sm sm:text-base">
                      <span className="font-mono text-violet-500 mr-2">Câu {idx + 1}.</span>
                      <MathMarkdown content={q.question} inline />
                    </div>

                    {/* True/False Matrix */}
                    {q.type === 'true_false_matrix' && Array.isArray(q.statements) ? (
                      <div className="space-y-2">
                        {q.statements.map((st) => {
                          const stVal = chosen?.[st.id];
                          return (
                            <div
                              key={st.id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620]"
                            >
                              <div className="text-xs sm:text-sm flex-1">
                                <span className="font-mono font-bold text-violet-500 mr-1.5">
                                  {st.id})
                                </span>
                                <MathMarkdown content={st.text} inline />
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {[true, false].map((boolVal) => {
                                  const selected = stVal === boolVal;
                                  let btnCls =
                                    'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]';
                                  if (isChecked) {
                                    if (st.correct === boolVal) {
                                      btnCls = 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300';
                                    } else if (selected) {
                                      btnCls = 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300';
                                    }
                                  } else if (selected) {
                                    btnCls = 'border-violet-500 bg-violet-500/15 text-violet-600 dark:text-violet-300';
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
                          className="w-full sm:w-72 px-3 py-2 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] font-mono text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        {(q.options || []).map((opt, optIdx) => {
                          const active = chosen === optIdx;
                          let cls =
                            'border-zinc-200 dark:border-white/[0.08] hover:border-violet-400/50 bg-white dark:bg-[#121620]';
                          if (isChecked) {
                            if (optIdx === q.correctIndex) {
                              cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                            } else if (active) {
                              cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                            }
                          } else if (active) {
                            cls = 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-200';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={isChecked}
                              onClick={() => handleSelectAnswer(q.id, optIdx)}
                              className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition cursor-pointer flex items-center gap-2 ${cls}`}
                            >
                              <span className="font-mono font-bold text-xs opacity-75">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <MathMarkdown content={opt} inline />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        {!isChecked ? (
                          <button
                            type="button"
                            disabled={!answered}
                            onClick={() => handleCheckQuestion(q.id)}
                            className="px-4 py-1.5 rounded-lg prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                          >
                            Kiểm tra
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleResetSingleQuestion(q.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-[#1A2030] cursor-pointer"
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-semibold disabled:opacity-50 cursor-pointer"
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
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span className="font-bold mr-1">
                            {isCorrect ? 'Chính xác!' : 'Chưa đúng:'}
                          </span>
                          <MathMarkdown content={q.explanation} inline />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Ghi chú cá nhân */}
        <section id="sec-notes" className="bento-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold">
              <StickyNote className="w-4 h-4 text-violet-500" />
              Ghi chú riêng cho bài học này
            </div>
            <button
              type="button"
              onClick={handleSaveNote}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg prism-gradient text-white text-xs font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {noteSavedFlash ? 'Đã lưu!' : 'Lưu ghi chú'}
            </button>
          </div>
          <textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Ghi lại mẹo bấm máy, lỗi hay nhầm hoặc công thức cần nhớ..."
            className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] p-3 text-sm focus:outline-none focus:border-violet-500"
          />
        </section>

        {/* Điều hướng Bài trước / Bài tiếp theo (theo studyFlowMode) */}
        {(prevLesson || nextLesson) && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => onSelectLesson?.(prevLesson.id)}
                className="bento-card bento-card-hover px-4 py-3 text-left flex items-center gap-2.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-violet-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-zinc-500 dark:text-[#8B949E]">
                    Bài trước (Bài {String(prevLesson.subjectIndex).padStart(2, '0')})
                  </div>
                  <div className="text-xs sm:text-sm font-bold truncate">{prevLesson.title}</div>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextLesson && (
              <button
                type="button"
                onClick={() => onSelectLesson?.(nextLesson.id)}
                className="bento-card bento-card-hover px-4 py-3 text-right flex items-center justify-end gap-2.5 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-cyan-500 font-bold">
                    Bài tiếp theo (Bài {String(nextLesson.subjectIndex).padStart(2, '0')})
                  </div>
                  <div className="text-xs sm:text-sm font-bold truncate">{nextLesson.title}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-cyan-500 shrink-0" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right Sticky TOC (Desktop only) */}
      <aside className="hidden xl:block w-56 shrink-0 sticky top-20 space-y-3">
        <div className="bento-card p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8B949E]">
            <ListChecks className="w-3.5 h-3.5" />
            Mục lục bài học
          </div>
          <nav className="space-y-1">
            {tocItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-[#8B949E] hover:bg-zinc-100 dark:hover:bg-[#1A2030] hover:text-zinc-900 dark:hover:text-[#E6EDF3] transition cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </aside>
    </div>
  );
}
