import { useState } from 'react';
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
} from 'lucide-react';
import MathMarkdown from '../components/MathMarkdown';
import { LESSONS, LESSON_MAP, LESSON_ORDER_MAP } from '../data/lessons';
import { SUBJECT_MAP } from '../data/subjects';
import { WORKSHOP_PLUGIN_MAP } from '../features/workshop/registry';
import LabGuideBanner from '../components/visuals/LabGuideBanner';

const STATUS_OPTIONS = [
  { id: 'not_started', label: 'Chưa học', cls: 'bg-slate-500/15 text-slate-500 dark:text-slate-300 border-slate-500/30' },
  { id: 'in_progress', label: 'Đang học', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30' },
  { id: 'completed', label: 'Đã xong', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30' },
];

export default function LessonView({
  lessonId,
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
  const lesson = LESSON_MAP[lessonId];
  const hasHSA = Boolean(lesson?.hsaStream) && lesson?.scope !== 'TSA_ONLY';
  const hasTSA = Boolean(lesson?.tsaStream) && lesson?.scope !== 'HSA_ONLY';

  const [streamTab, setStreamTab] = useState(hasHSA ? 'HSA' : 'TSA');
  const [answers, setAnswers] = useState(() => savedPractice?.answers || {});
  const [checkedMap, setCheckedMap] = useState(() => savedPractice?.checkedMap || {});
  const [noteDraft, setNoteDraft] = useState(note);
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);
  const [pushedIds, setPushedIds] = useState({});
  const [activeVisualIdx, setActiveVisualIdx] = useState(0);

  if (!lesson) {
    return (
      <div className="bento-card p-8 text-center space-y-4">
        <p className="text-slate-600 dark:text-slate-300">Không tìm thấy bài học này.</p>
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

  const subject = SUBJECT_MAP[lesson.subject];
  const orderMeta = LESSON_ORDER_MAP[lesson.id];
  const subjectLessons = LESSONS.filter((l) => l.subject === lesson.subject);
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

  const handleSelectOption = (qId, idx) => {
    const nextAnswers = { ...answers, [qId]: idx };
    setAnswers(nextAnswers);
    onSavePractice?.(nextAnswers, checkedMap);
  };

  const handleCheckQuestion = (qId) => {
    const nextChecked = { ...checkedMap, [qId]: true };
    setCheckedMap(nextChecked);
    onSavePractice?.(answers, nextChecked);

    const practiceList = lesson.practice || [];
    const checkedQ = practiceList.find((q) => q.id === qId);
    if (checkedQ && answers[qId] !== checkedQ.correctIndex) {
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

  const handleResetPractice = () => {
    setAnswers({});
    setCheckedMap({});
    onSavePractice?.({}, {});
  };

  const handlePushMistake = (q) => {
    onAddMistake?.({
      subject: lesson.subject,
      problemName: `${lesson.title} — ${q.question.slice(0, 56)}...`,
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

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="bento-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại Lộ trình & Bài học
          </button>
          <div className="flex flex-wrap items-center gap-2">
            {orderMeta && (
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-extrabold prism-gradient text-white">
                Bài {String(orderMeta.subjectIndex).padStart(2, '0')}/{orderMeta.totalInSubject}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
              {subject?.name || lesson.subject} • Lớp {lesson.grade}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-slate-500/10 text-slate-600 dark:text-slate-300 border border-slate-500/20 inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {lesson.estimatedMinutes || 15} phút
            </span>
            {lesson.scope === 'BOTH' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold prism-gradient text-white shadow-sm shadow-violet-500/25">
                Học 1 được 2 (HSA × TSA)
              </span>
            )}
            {lesson.scope === 'HSA_ONLY' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold hsa-gradient text-white shadow-sm shadow-cyan-500/25">
                Chuyên biệt HSA
              </span>
            )}
            {lesson.scope === 'TSA_ONLY' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold tsa-gradient text-white shadow-sm shadow-rose-500/25">
                Chuyên biệt TSA
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {lesson.title}
          </h1>
        </div>

        {/* Status Selector */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeStatus?.(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                status === opt.id
                  ? `${opt.cls} ring-2 ring-violet-500/40`
                  : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-violet-400/40'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KHỐI 1: Bản chất trong 3 phút */}
      <section className="bento-card p-6 space-y-3 border-l-4 border-l-violet-500">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl prism-gradient text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-violet-500 dark:text-violet-300 font-bold">
              Khối 1 / 4
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Bản chất trong 3 phút (Dễ hiểu cho người mất gốc)
            </h2>
          </div>
        </div>
        <MathMarkdown content={lesson.essence3Min} />
      </section>

      {/* PHÒNG THÍ NGHIỆM & CÔNG CỤ TRỰC QUAN (nhúng giữa Khối 1 và Khối 2) */}
      {VisualModelComponent && (
        <section className="bento-card p-6 space-y-4 border-l-4 border-l-cyan-500">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-500 dark:text-cyan-300 font-bold">
                Phòng Thí Nghiệm & Công Cụ Trực Quan
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {activeVisualPlugin.title}
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              {activeVisualPlugin.badge}
            </span>
          </div>
          {visualPlugins.length > 1 && (
            <div className="flex flex-wrap gap-2 pb-1">
              {visualPlugins.map((vp, idx) => (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setActiveVisualIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    idx === activeVisualIdx || (activeVisualIdx >= visualPlugins.length && idx === 0)
                      ? 'hsa-gradient text-white border-transparent shadow-sm'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  {vp.title}
                </button>
              ))}
            </div>
          )}
          <LabGuideBanner labId={activeVisualPlugin.id} />
          <VisualModelComponent />
        </section>
      )}

      {/* KHỐI 2: Trục công thức / Sự kiện cốt lõi */}
      <section className="bento-card p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl hsa-gradient text-white flex items-center justify-center">
            <Sigma className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-500 dark:text-cyan-300 font-bold">
              Khối 2 / 4
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Trục công thức & Sự kiện cốt lõi
            </h2>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-1">
          {(lesson.coreFormulas || []).map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/55 p-4 space-y-2"
            >
              <div className="text-xs font-bold uppercase tracking-wide text-cyan-600 dark:text-cyan-300">
                {item.label}
              </div>
              <div className="overflow-x-auto py-1">
                <MathMarkdown content={`$$${item.latex}$$`} />
              </div>
              {item.note && (
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <MathMarkdown content={item.note} inline />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* KHỐI 3: Công tắc tách luồng [Luồng HSA] vs [Luồng TSA] */}
      {(hasHSA || hasTSA) && (
        <section className="bento-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl tsa-gradient text-white flex items-center justify-center">
                <GitBranch className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-rose-500 dark:text-rose-300 font-bold">
                  Khối 3 / 4
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Chiến thuật tách luồng đề thi
                </h2>
              </div>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10">
              {hasHSA && (
                <button
                  type="button"
                  onClick={() => setStreamTab('HSA')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    streamTab === 'HSA'
                      ? 'hsa-gradient text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-cyan-400'
                  }`}
                >
                  Luồng HSA
                </button>
              )}
              {hasTSA && (
                <button
                  type="button"
                  onClick={() => setStreamTab('TSA')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    streamTab === 'TSA'
                      ? 'tsa-gradient text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-rose-400'
                  }`}
                >
                  Luồng TSA
                </button>
              )}
            </div>
          </div>

          {streamTab === 'HSA' && hasHSA && (
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
              <div className="text-sm font-semibold text-cyan-700 dark:text-cyan-300">
                <MathMarkdown content={lesson.hsaStream.focus} inline />
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {lesson.hsaStream.tips.map((tip, i) => (
                  <li key={i}>
                    <MathMarkdown content={tip} inline />
                  </li>
                ))}
              </ul>
              {lesson.hsaStream.miniExample && (
                <div className="rounded-xl bg-slate-900/5 dark:bg-slate-950/60 p-3 text-sm border border-cyan-500/20">
                  <span className="font-bold text-cyan-600 dark:text-cyan-300 mr-1.5">Ví dụ nhanh:</span>
                  <MathMarkdown content={lesson.hsaStream.miniExample} inline />
                </div>
              )}
            </div>
          )}

          {streamTab === 'TSA' && hasTSA && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4 space-y-3">
              <div className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                <MathMarkdown content={lesson.tsaStream.focus} inline />
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {lesson.tsaStream.tips.map((tip, i) => (
                  <li key={i}>
                    <MathMarkdown content={tip} inline />
                  </li>
                ))}
              </ul>
              {lesson.tsaStream.miniExample && (
                <div className="rounded-xl bg-slate-900/5 dark:bg-slate-950/60 p-3 text-sm border border-rose-500/20">
                  <span className="font-bold text-rose-600 dark:text-rose-300 mr-1.5">Ví dụ TSA:</span>
                  <MathMarkdown content={lesson.tsaStream.miniExample} inline />
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* KHỐI 4: Luyện tập tại chỗ */}
      <section className="bento-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-pink-500 dark:text-pink-300 font-bold">
              Khối 4 / 4
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Luyện tập tại chỗ
            </h2>
          </div>
          {Object.keys(checkedMap).length > 0 && (
            <button
              type="button"
              onClick={handleResetPractice}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-violet-400 cursor-pointer"
            >
              Làm lại bài tập
            </button>
          )}
        </div>

        <div className="space-y-4">
          {(lesson.practice || []).map((q, idx) => {
            const chosen = answers[q.id];
            const isChecked = Boolean(checkedMap[q.id]);
            const isCorrect = chosen === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-3"
              >
                <div className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">
                  <span className="font-mono text-violet-500 mr-2">Câu {idx + 1}.</span>
                  <MathMarkdown content={q.question} inline />
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const active = chosen === optIdx;
                    let cls =
                      'border-slate-200 dark:border-white/10 hover:border-violet-400/50 text-slate-700 dark:text-slate-200';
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
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-sm transition cursor-pointer flex items-center gap-2 ${cls}`}
                      >
                        <span className="font-mono font-bold text-xs opacity-75">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <MathMarkdown content={opt} inline />
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={chosen === undefined}
                    onClick={() => handleCheckQuestion(q.id)}
                    className="px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Kiểm tra đáp án
                  </button>

                  {isChecked && (
                    <button
                      type="button"
                      disabled={Boolean(pushedIds[q.id])}
                      onClick={() => handlePushMistake(q)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-semibold hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      {pushedIds[q.id] ? 'Đã lưu vào Sổ tay lỗi sai' : 'Đẩy vào Sổ tay lỗi sai'}
                    </button>
                  )}
                </div>

                {isChecked && (
                  <div
                    className={`rounded-xl p-3 text-xs sm:text-sm flex items-start gap-2 ${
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

      {/* Ghi chú cá nhân */}
      <section className="bento-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <StickyNote className="w-4 h-4 text-violet-400" />
            Ghi chú riêng cho bài học này
          </div>
          <button
            type="button"
            onClick={handleSaveNote}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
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
          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/60 p-3 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-violet-500"
        />
      </section>

      {/* Điều hướng Bài trước / Bài tiếp theo trong lộ trình môn */}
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
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Bài trước (Bài {String(currentSubjIdx).padStart(2, '0')})
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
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
              className="bento-card bento-card-hover px-4 py-3 text-right flex items-center justify-end gap-2.5 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-cyan-600 dark:text-cyan-300 font-bold">
                  Bài tiếp theo (Bài {String(currentSubjIdx + 2).padStart(2, '0')})
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                  {nextLesson.title}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-cyan-500 shrink-0" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
