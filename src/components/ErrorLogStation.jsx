import { useState, useMemo } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Filter,
  CalendarClock,
  Sparkles,
  BookOpen,
  MonitorCheck,
} from 'lucide-react';
import { LESSON_MAP } from '../data/lessons';
import { SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { DEMO_QUESTIONS } from '../features/exam/demoExam';
import QuestionRenderer from '../features/exam/QuestionRenderer';
import { isQuestionAnswered, isQuestionCorrect } from '../features/exam/examUtils';
import { getLocalDateString } from '../hooks/useProgress';

function resolveErrorQuestion(entry) {
  if (entry.lessonId && LESSON_MAP[entry.lessonId]) {
    const lesson = LESSON_MAP[entry.lessonId];
    const found = (lesson.practice || []).find((q) => q.id === entry.questionId);
    if (found) {
      return {
        id: found.id,
        type: 'single_choice',
        subject: lesson.subject,
        prompt: found.question,
        options: found.options,
        correct: found.correctIndex,
        explanation: found.explanation,
        sourceTitle: lesson.title,
      };
    }
  }
  const examQ = DEMO_QUESTIONS[entry.questionId];
  if (examQ) {
    return {
      ...examQ,
      sourceTitle: examQ.passageTitle || examQ.label || 'Phòng Thi Thử',
    };
  }
  return null;
}

export default function ErrorLogStation({
  errorLog = [],
  onAttemptReview,
  onDeleteError,
  onOpenLesson,
}) {
  const [filterSubject, setFilterSubject] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('UNMASTERED'); // UNMASTERED | DUE | MASTERED | ALL
  const [draftAnswers, setDraftAnswers] = useState({});
  const [checkedState, setCheckedState] = useState({}); // key -> { checked: true, isCorrect: boolean }

  const today = getLocalDateString();

  const resolvedList = useMemo(() => {
    return errorLog
      .map((entry) => ({
        entry,
        question: resolveErrorQuestion(entry),
      }))
      .filter((item) => item.question !== null);
  }, [errorLog]);

  const unmasteredCount = useMemo(
    () => resolvedList.filter((x) => !x.entry.mastered).length,
    [resolvedList]
  );
  const masteredCount = useMemo(
    () => resolvedList.filter((x) => x.entry.mastered).length,
    [resolvedList]
  );
  const dueCount = useMemo(
    () =>
      resolvedList.filter(
        (x) => !x.entry.mastered && (x.entry.nextReviewAt || today) <= today
      ).length,
    [resolvedList, today]
  );

  const visibleItems = useMemo(() => {
    return resolvedList.filter(({ entry }) => {
      if (filterSubject !== 'ALL' && entry.subjectId !== filterSubject) return false;
      if (filterStatus === 'UNMASTERED' && entry.mastered) return false;
      if (
        filterStatus === 'DUE' &&
        (entry.mastered || (entry.nextReviewAt || today) > today)
      ) {
        return false;
      }
      if (filterStatus === 'MASTERED' && !entry.mastered) return false;
      return true;
    });
  }, [resolvedList, filterSubject, filterStatus, today]);

  const handleCheck = (key, entry, question) => {
    const ans = draftAnswers[key];
    if (!isQuestionAnswered(question, ans)) return;
    const ok = isQuestionCorrect(question, ans);
    setCheckedState((prev) => ({
      ...prev,
      [key]: { checked: true, isCorrect: ok },
    }));
    onAttemptReview?.(entry.questionId, entry.lessonId, ok);
  };

  const handleRetryReset = (key) => {
    setDraftAnswers((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setCheckedState((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bento-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-rose-500/20">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-rose-500 dark:text-rose-300">
            <ShieldAlert className="w-4 h-4" /> Trạm Vá Lỗ Hổng (Smart Error Log)
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Làm lại trực tiếp câu sai &amp; Chuẩn hóa 2 lần đúng liên tiếp
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Mọi câu làm sai trong Bài học hoặc Phòng Thi Thử tự động lưu vào đây (hẹn ôn +7 ngày). Đáp án được ẩn hoàn toàn khi làm lại; chỉ khi đúng{' '}
            <strong className="text-emerald-600 dark:text-emerald-300">2 lần liên tiếp</strong> mới được đánh dấu{' '}
            <span className="font-mono font-bold text-emerald-500">mastered</span>.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-center">
            <div className="font-mono text-lg font-extrabold text-rose-600 dark:text-rose-300">
              {unmasteredCount}
            </div>
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Cần vá
            </div>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-center">
            <div className="font-mono text-lg font-extrabold text-amber-600 dark:text-amber-300">
              {dueCount}
            </div>
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Đến hạn
            </div>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-center">
            <div className="font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-300">
              {masteredCount}
            </div>
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Đã vá
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bento-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
            <Filter className="w-3.5 h-3.5" /> Trạng thái:
          </span>
          {[
            { id: 'UNMASTERED', label: `Chưa vá (${unmasteredCount})` },
            { id: 'DUE', label: `Đến hạn 7 ngày (${dueCount})` },
            { id: 'MASTERED', label: `Đã vá (${masteredCount})` },
            { id: 'ALL', label: `Tất cả (${resolvedList.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                filterStatus === tab.id
                  ? 'prism-gradient text-white border-transparent'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-violet-400/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
            Môn học:
          </span>
          <button
            type="button"
            onClick={() => setFilterSubject('ALL')}
            className={`px-3 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
              filterSubject === 'ALL'
                ? 'hsa-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            Tất cả môn
          </button>
          {SUBJECTS.map((s) => {
            const count = resolvedList.filter((x) => x.entry.subjectId === s.id).length;
            if (count === 0) return null;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilterSubject(s.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  filterSubject === s.id
                    ? 'hsa-gradient text-white border-transparent'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.shortName} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Question List */}
      {visibleItems.length === 0 ? (
        <div className="bento-card p-8 text-center space-y-2">
          <Sparkles className="w-7 h-7 mx-auto text-emerald-400" />
          <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {resolvedList.length === 0
              ? 'Chưa có câu sai nào được ghi nhận tự động.'
              : 'Không có câu sai nào trong bộ lọc này!'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Khi bạn làm sai câu hỏi ở Khối 4 Bài học hoặc Phòng Thi Thử, hệ thống sẽ tự động đưa về Trạm Vá Lỗ Hổng này.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map(({ entry, question }) => {
            const key = `${entry.lessonId || 'exam'}::${entry.questionId}`;
            const subj = SUBJECT_MAP[entry.subjectId];
            const state = checkedState[key];
            const isChecked = Boolean(state?.checked);
            const answered = isQuestionAnswered(question, draftAnswers[key]);
            const streak = entry.consecutiveCorrect || 0;

            return (
              <div key={key} className="bento-card p-5 sm:p-6 space-y-4">
                {/* Meta header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
                      {subj?.name || entry.subjectId}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-slate-500/10 text-slate-600 dark:text-slate-300">
                      {entry.lessonId ? (
                        <>
                          <BookOpen className="w-3 h-3" /> Bài học
                        </>
                      ) : (
                        <>
                          <MonitorCheck className="w-3 h-3" /> Phòng thi
                        </>
                      )}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300">
                      Sai {entry.wrongCount} lần
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${
                        entry.mastered
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {entry.mastered
                        ? 'Đã vá (Mastered)'
                        : `Chuỗi đúng: ${Math.min(streak, 2)}/2`}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                      <CalendarClock className="w-3 h-3" /> Ôn tiếp: {entry.nextReviewAt}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {entry.lessonId && onOpenLesson && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(entry.lessonId)}
                        className="text-xs font-semibold text-cyan-600 dark:text-cyan-300 hover:underline cursor-pointer"
                      >
                        Mở bài gốc
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteError?.(entry.questionId, entry.lessonId)}
                      title="Xóa khỏi Error Log"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {question.sourceTitle && (
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Nguồn: <span className="text-slate-700 dark:text-slate-200">{question.sourceTitle}</span>
                  </div>
                )}

                {/* Question Renderer (hides answer until checked) */}
                <QuestionRenderer
                  question={question}
                  value={draftAnswers[key]}
                  onChange={(val) => {
                    if (isChecked) return;
                    setDraftAnswers((prev) => ({ ...prev, [key]: val }));
                  }}
                  showSolution={isChecked}
                />

                {/* Action bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  {!isChecked ? (
                    <button
                      type="button"
                      disabled={!answered}
                      onClick={() => handleCheck(key, entry, question)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Kiểm tra &amp; Ghi nhận lần làm lại
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`text-xs font-bold ${
                          state.isCorrect
                            ? 'text-emerald-600 dark:text-emerald-300'
                            : 'text-rose-600 dark:text-rose-300'
                        }`}
                      >
                        {state.isCorrect
                          ? entry.mastered
                            ? 'Tuyệt vời! Bạn đã làm đúng 2 lần liên tiếp — Lỗ hổng đã được vá!'
                            : 'Chính xác (1/2)! Hãy làm lại đúng thêm 1 lần nữa để đánh dấu Mastered.'
                          : 'Chưa đúng — Chuỗi đúng đã đặt lại về 0/2. Đọc kỹ lời giải rồi thử lại nhé!'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRetryReset(key)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300 text-xs font-bold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Làm lại lần nữa
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
