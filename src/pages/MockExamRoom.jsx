import { useState, useEffect } from 'react';
import {
  MonitorCheck,
  Clock,
  Flag,
  Lock,
  ChevronRight,
  CheckCircle2,
  BookmarkPlus,
  RotateCcw,
} from 'lucide-react';
import { EXAM_PRESETS, DEMO_QUESTIONS } from '../features/exam/demoExam';
import QuestionRenderer from '../features/exam/QuestionRenderer';
import MathMarkdown from '../components/MathMarkdown';
import {
  isQuestionAnswered,
  isQuestionCorrect,
} from '../features/exam/examUtils';

function formatClock(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MockExamRoom({ mockHistory = [], onSaveMockResult, onAddMistake }) {
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [pushedMistakes, setPushedMistakes] = useState({});

  useEffect(() => {
    if (!selectedPreset || submitted || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [selectedPreset, submitted, secondsLeft]);

  const startExam = (preset) => {
    setSelectedPreset(preset);
    setSectionIdx(0);
    setQuestionIdx(0);
    setAnswers({});
    setFlags({});
    setSubmitted(false);
    setPushedMistakes({});
    setSecondsLeft(preset.totalMinutes * 60);
  };

  if (!selectedPreset) {
    return (
      <div className="space-y-6">
        <div className="bento-card p-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-500 dark:text-cyan-300">
            <MonitorCheck className="w-4 h-4" /> Engine Phòng Máy Chuẩn HSA × TSA
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Phòng Thi Thử
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Mô phỏng luật thi phòng máy thực tế: Khóa chuyển phần 1 chiều, giao diện chia đôi màn hình (Split-Screen) cho Đọc hiểu, cắm cờ vàng & 5 định dạng câu hỏi tương tác.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {EXAM_PRESETS.map((preset) => (
            <div
              key={preset.id}
              className="bento-card bento-card-hover p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
                  {preset.badge}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {preset.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {preset.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startExam(preset)}
                className="w-full py-2.5 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
              >
                Vào phòng thi ngay
              </button>
            </div>
          ))}
        </div>

        {mockHistory.length > 0 && (
          <div className="bento-card p-5 space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-violet-500 dark:text-violet-300">
              Lịch sử thi thử đã lưu ({mockHistory.length})
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {mockHistory.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {item.date}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 shrink-0">
                    {item.score}/{item.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const allQuestionIds = selectedPreset.sections.flatMap((s) => s.questionIds);

  if (submitted) {
    const correctCount = allQuestionIds.filter((qId) =>
      isQuestionCorrect(DEMO_QUESTIONS[qId], answers[qId])
    ).length;

    return (
      <div className="space-y-6">
        <div className="bento-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono font-bold uppercase text-emerald-500">
              Hoàn thành bài thi • {selectedPreset.title}
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              Kết quả: {correctCount}/{allQuestionIds.length} câu đúng
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setSelectedPreset(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Chọn đề khác
          </button>
        </div>

        <div className="space-y-4">
          {allQuestionIds.map((qId, idx) => {
            const q = DEMO_QUESTIONS[qId];
            const ok = isQuestionCorrect(q, answers[qId]);
            return (
              <div key={qId} className="bento-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                    Câu {idx + 1}
                  </span>
                  {!ok && (
                    <button
                      type="button"
                      disabled={Boolean(pushedMistakes[qId])}
                      onClick={() => {
                        onAddMistake?.({
                          subject: q.subject || 'toan',
                          problemName: q.prompt.slice(0, 64),
                          reason: q.type === 'fill_in' ? 'Sai cú pháp điền số' : q.type === 'true_false_matrix' ? 'Sập bẫy Đúng/Sai' : 'Hổng gốc',
                          keyTakeaway: q.explanation,
                        });
                        setPushedMistakes((p) => ({ ...p, [qId]: true }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-500 dark:text-rose-300 text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      {pushedMistakes[qId] ? 'Đã lưu Sổ tay' : 'Lưu vào Sổ tay lỗi sai'}
                    </button>
                  )}
                </div>
                <QuestionRenderer question={q} value={answers[qId]} showSolution />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const currentSection = selectedPreset.sections[sectionIdx];
  const currentQId = currentSection.questionIds[questionIdx];
  const currentQ = DEMO_QUESTIONS[currentQId];
  const isLastSection = sectionIdx === selectedPreset.sections.length - 1;
  const hasPassage = Boolean(currentQ?.passage);

  const handleNextSection = () => {
    if (isLastSection) {
      const correctCount = allQuestionIds.filter((qId) =>
        isQuestionCorrect(DEMO_QUESTIONS[qId], answers[qId])
      ).length;
      onSaveMockResult?.({
        presetId: selectedPreset.id,
        title: selectedPreset.title,
        score: correctCount,
        total: allQuestionIds.length,
      });
      setSubmitted(true);
    } else {
      setSectionIdx((i) => i + 1);
      setQuestionIdx(0);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Exam Bar */}
      <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono font-bold text-violet-500 dark:text-violet-300">
            {selectedPreset.badge} • {currentSection.title}
          </div>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
            {selectedPreset.sections.map((sec, idx) => (
              <span
                key={sec.id}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono ${
                  idx === sectionIdx
                    ? 'bg-violet-500/20 text-violet-600 dark:text-violet-200 font-bold'
                    : idx < sectionIdx
                      ? 'bg-slate-500/15 text-slate-400 line-through'
                      : 'text-slate-400'
                }`}
              >
                {idx < sectionIdx && <Lock className="w-3 h-3" />}
                Phần {idx + 1}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900/5 dark:bg-slate-950/70 border border-cyan-500/30 font-mono text-sm font-extrabold text-cyan-600 dark:text-cyan-300 inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> {formatClock(secondsLeft)}
          </div>
          <button
            type="button"
            onClick={handleNextSection}
            className="px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {isLastSection ? (
              <>
                <CheckCircle2 className="w-4 h-4" /> Nộp toàn bộ bài thi
              </>
            ) : (
              <>
                Nộp Phần {sectionIdx + 1} & Sang Phần {sectionIdx + 2} <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Exam Area + Question Navigator */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Question Panel (Split-Screen when passage exists) */}
        <div className="lg:col-span-9 bento-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
            <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
              Câu {questionIdx + 1} / {currentSection.questionIds.length} (Phần {sectionIdx + 1})
            </span>
            <button
              type="button"
              onClick={() => setFlags((f) => ({ ...f, [currentQId]: !f[currentQId] }))}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                flags[currentQId]
                  ? 'bg-amber-500/20 border-amber-400 text-amber-500 dark:text-amber-300'
                  : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
              }`}
            >
              <Flag className="w-3.5 h-3.5" /> {flags[currentQId] ? 'Đã cắm cờ' : 'Cắm cờ vàng'}
            </button>
          </div>

          {hasPassage ? (
            <div className="grid md:grid-cols-2 gap-5">
              {/* Left fixed-height scrollable passage */}
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 max-h-[420px] overflow-y-auto space-y-2.5">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                  {currentQ.passageTitle}
                </div>
                <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  <MathMarkdown content={currentQ.passage} />
                </div>
              </div>
              {/* Right scrollable question */}
              <div className="max-h-[420px] overflow-y-auto pr-1">
                <QuestionRenderer
                  question={currentQ}
                  value={answers[currentQId]}
                  onChange={(val) => setAnswers((a) => ({ ...a, [currentQId]: val }))}
                />
              </div>
            </div>
          ) : (
            <QuestionRenderer
              question={currentQ}
              value={answers[currentQId]}
              onChange={(val) => setAnswers((a) => ({ ...a, [currentQId]: val }))}
            />
          )}
        </div>

        {/* Question Palette */}
        <aside className="lg:col-span-3 bento-card p-5 space-y-4 h-fit">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Điều hướng Phần {sectionIdx + 1}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {currentSection.questionIds.map((qId, idx) => {
              const answered = isQuestionAnswered(DEMO_QUESTIONS[qId], answers[qId]);
              const flagged = Boolean(flags[qId]);
              const isCurrent = idx === questionIdx;
              return (
                <button
                  key={qId}
                  type="button"
                  onClick={() => setQuestionIdx(idx)}
                  className={`h-9 rounded-xl font-mono text-xs font-bold border transition cursor-pointer relative ${
                    isCurrent
                      ? 'ring-2 ring-violet-500 border-violet-500'
                      : 'border-slate-200 dark:border-white/10'
                  } ${
                    flagged
                      ? 'bg-amber-500/20 text-amber-500 dark:text-amber-300 border-amber-400/50'
                      : answered
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/40'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-white/10 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500/50" /> Đã làm
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-amber-500/30 border border-amber-400/50" /> Cắm cờ vàng
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded border border-slate-400/40" /> Chưa làm
            </div>
            <div className="pt-1 text-[11px] text-rose-400 flex items-center gap-1">
              <Lock className="w-3 h-3" /> Khóa 1 chiều: Không quay lại phần đã nộp.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
