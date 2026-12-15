import { useState, useEffect, useCallback } from 'react';
import {
  MonitorCheck,
  Clock,
  Flag,
  Lock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  BookmarkPlus,
  RotateCcw,
  AlertTriangle,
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

function classifyM3Trap(q) {
  if (!q) return 'Hổng gốc';
  if (q.subject === 'vat_li') return 'Đổi đơn vị SI / Kelvin & Đồ thị';
  if (q.subject === 'hoa_hoc') return 'Phản ứng phụ / Màng ngăn / Phức chất';
  if (q.subject === 'lich_su' || q.subject === 'ngu_van') return 'Từ khóa tuyệt đối hóa & Ngữ liệu';
  if (q.subject === 'khtn_tsa') return 'Nhiễu biến Ceteris paribus (TSA)';
  if (q.type === 'true_false_matrix') return 'Sập bẫy All-or-Nothing (Đúng/Sai)';
  if (q.type === 'fill_in') return 'Sai số / Cú pháp điền số M3';
  return 'Tư duy phân hóa M3';
}

export default function MockExamRoom({
  mockHistory = [],
  onSaveMockResult,
  onAddMistake,
  onRecordError,
}) {
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [hsaCombo, setHsaCombo] = useState('Q02');
  const [sectionIdx, setSectionIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [pushedMistakes, setPushedMistakes] = useState({});
  const [lockNotice, setLockNotice] = useState('');
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'wrong'

  const finishExam = useCallback(
    (presetObj, currentAnswers) => {
      if (!presetObj) return;
      const allIds = presetObj.sections.flatMap((s) => s.questionIds);
      let correctCount = 0;
      for (const qId of allIds) {
        const q = DEMO_QUESTIONS[qId];
        if (isQuestionCorrect(q, currentAnswers[qId])) {
          correctCount += 1;
        } else if (q) {
          onRecordError?.({
            questionId: qId,
            lessonId: null,
            subjectId: q.subject || 'toan',
            source: 'exam',
          });
        }
      }
      onSaveMockResult?.({
        presetId: presetObj.id,
        title: presetObj.title,
        score: correctCount,
        total: allIds.length,
      });
      setSubmitted(true);
    },
    [onRecordError, onSaveMockResult]
  );

  useEffect(() => {
    if (!selectedPreset || submitted) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s > 1) return s - 1;
        clearInterval(t);
        setTimeout(() => {
          const isSectionTimed = Boolean(selectedPreset.sections[sectionIdx]?.durationMinutes);
          const isLast = sectionIdx === selectedPreset.sections.length - 1;
          if (isSectionTimed && !isLast) {
            const nextIdx = sectionIdx + 1;
            const nextSec = selectedPreset.sections[nextIdx];
            setLockNotice(
              `Hết giờ Phần ${sectionIdx + 1}! Hệ thống đã tự động khóa Phần ${sectionIdx + 1} và chuyển sang Phần ${nextIdx + 1}.`
            );
            setSectionIdx(nextIdx);
            setQuestionIdx(0);
            setSecondsLeft((nextSec.durationMinutes || 60) * 60);
          } else {
            finishExam(selectedPreset, answers);
          }
        }, 0);
        return 0;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [selectedPreset, submitted, sectionIdx, answers, finishExam]);

  const startExam = (preset) => {
    const resolvedPreset = preset.comboOptions
      ? {
          ...preset,
          title: `${preset.title} (${hsaCombo})`,
          sections: preset.comboOptions[hsaCombo].sections,
        }
      : preset;
    const firstDuration = resolvedPreset.sections[0]?.durationMinutes;
    setSelectedPreset(resolvedPreset);
    setSectionIdx(0);
    setQuestionIdx(0);
    setAnswers({});
    setFlags({});
    setSubmitted(false);
    setPushedMistakes({});
    setLockNotice('');
    setReviewFilter('all');
    setSecondsLeft((firstDuration || resolvedPreset.totalMinutes) * 60);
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
              className={`bento-card bento-card-hover p-5 flex flex-col justify-between gap-4 ${
                preset.id === 'M3_ARENA_2027'
                  ? 'ring-2 ring-violet-500/50 bg-violet-500/5'
                  : ''
              }`}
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
                {preset.comboOptions && (
                  <div className="pt-1 space-y-1.5">
                    <div className="text-[11px] font-mono font-bold text-cyan-600 dark:text-cyan-300">
                      Chọn tổ hợp Phần 3 (50 câu):
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.keys(preset.comboOptions).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setHsaCombo(code)}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                            hsaCombo === code
                              ? 'hsa-gradient text-white border-transparent'
                              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {code}: {code === 'Q02' ? 'Lý–Hóa–Sử' : 'Lý–Sử–Địa'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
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
    const wrongIds = allQuestionIds.filter(
      (qId) => !isQuestionCorrect(DEMO_QUESTIONS[qId], answers[qId])
    );
    const trapSummary = wrongIds.reduce((acc, qId) => {
      const label = classifyM3Trap(DEMO_QUESTIONS[qId]);
      acc[label] = (acc[label] || 0) + 1;
      return acc;
    }, {});
    const isArena = selectedPreset.id === 'M3_ARENA_2027';
    const hsaSec = isArena ? selectedPreset.sections[0] : null;
    const tsaSec = isArena ? selectedPreset.sections[1] : null;
    const hsaCorrect = hsaSec
      ? hsaSec.questionIds.filter((qId) => isQuestionCorrect(DEMO_QUESTIONS[qId], answers[qId])).length
      : 0;
    const tsaCorrect = tsaSec
      ? tsaSec.questionIds.filter((qId) => isQuestionCorrect(DEMO_QUESTIONS[qId], answers[qId])).length
      : 0;
    const displayedIds = reviewFilter === 'wrong' ? wrongIds : allQuestionIds;

    return (
      <div className="space-y-6">
        <div className="bento-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono font-bold uppercase text-emerald-500">
                Hoàn thành bài thi • {selectedPreset.title}
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                Kết quả: {correctCount}/{allQuestionIds.length} câu đúng
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Các câu làm sai đã được tự động đồng bộ vào <strong>Trạm Vá Lỗ Hổng (Error Log)</strong> để ôn lại theo chu kỳ 7 ngày.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPreset(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer shrink-0"
            >
              <RotateCcw className="w-4 h-4" /> Chọn đề khác
            </button>
          </div>

          {isArena && (
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono font-bold text-cyan-700 dark:text-cyan-300">
                    ƯỚC LƯỢNG PHẦN HSA (M3)
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Đúng {hsaCorrect}/{hsaSec.questionIds.length} câu • Mục tiêu 2027: 115–123/150
                  </div>
                </div>
                <div className="font-mono text-xl font-extrabold text-cyan-600 dark:text-cyan-300">
                  {Math.round((hsaCorrect / hsaSec.questionIds.length) * 150)}/150
                </div>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono font-bold text-rose-700 dark:text-rose-300">
                    ƯỚC LƯỢNG PHẦN TSA (IRT)
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Đúng {tsaCorrect}/{tsaSec.questionIds.length} câu • Mục tiêu 2027: 80–90/100
                  </div>
                </div>
                <div className="font-mono text-xl font-extrabold text-rose-600 dark:text-rose-300">
                  {Math.round((tsaCorrect / tsaSec.questionIds.length) * 100)}/100
                </div>
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-3">
            {selectedPreset.sections.map((sec) => {
              const secCorrect = sec.questionIds.filter((qId) =>
                isQuestionCorrect(DEMO_QUESTIONS[qId], answers[qId])
              ).length;
              return (
                <div
                  key={sec.id}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-3 flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                    {sec.title}
                  </span>
                  <span className="font-mono text-xs font-extrabold text-cyan-600 dark:text-cyan-300 shrink-0">
                    {secCorrect}/{sec.questionIds.length}
                  </span>
                </div>
              );
            })}
          </div>

          {wrongIds.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-2">
              <div className="text-xs font-mono font-bold text-amber-700 dark:text-amber-300">
                PHÂN TÍCH BẪY M3 CẦN KHẮC PHỤC ({wrongIds.length} CÂU SAI)
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(trapSummary).map(([label, cnt]) => (
                  <span
                    key={label}
                    className="px-2.5 py-1 rounded-lg bg-white/70 dark:bg-slate-900/70 border border-amber-500/25 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {label}: <strong className="font-mono text-rose-600 dark:text-rose-300">{cnt}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  reviewFilter === 'all'
                    ? 'prism-gradient text-white border-transparent'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                Tất cả ({allQuestionIds.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  reviewFilter === 'wrong'
                    ? 'bg-rose-500 text-white border-transparent'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                Chỉ câu sai ({wrongIds.length})
              </button>
            </div>
            {wrongIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const nextPushed = { ...pushedMistakes };
                  for (const qId of wrongIds) {
                    if (nextPushed[qId]) continue;
                    const q = DEMO_QUESTIONS[qId];
                    onAddMistake?.({
                      subject: q?.subject || 'toan',
                      problemName: q?.prompt?.slice(0, 64) || qId,
                      reason: classifyM3Trap(q),
                      keyTakeaway: q?.explanation || '',
                    });
                    nextPushed[qId] = true;
                  }
                  setPushedMistakes(nextPushed);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-bold cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Lưu tất cả câu sai vào Sổ tay
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {displayedIds.map((qId) => {
            const idx = allQuestionIds.indexOf(qId);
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
                          reason: classifyM3Trap(q),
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
      finishExam(selectedPreset, answers);
    } else {
      const nextIdx = sectionIdx + 1;
      const nextSec = selectedPreset.sections[nextIdx];
      setSectionIdx(nextIdx);
      setQuestionIdx(0);
      setLockNotice('');
      if (nextSec?.durationMinutes) {
        setSecondsLeft(nextSec.durationMinutes * 60);
      }
    }
  };

  return (
    <div className="space-y-5">
      {lockNotice && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{lockNotice}</span>
        </div>
      )}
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

          {/* Prev / Next Question Navigation */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              disabled={questionIdx === 0}
              onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Câu trước
            </button>
            <button
              type="button"
              disabled={questionIdx >= currentSection.questionIds.length - 1}
              onClick={() =>
                setQuestionIdx((i) => Math.min(currentSection.questionIds.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              Câu tiếp theo <ChevronRight className="w-4 h-4" />
            </button>
          </div>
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
