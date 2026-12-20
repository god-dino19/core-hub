import { useState } from 'react';
import MathMarkdown from '../../components/MathMarkdown';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Lightbulb,
  AlertTriangle,
  Radar,
  BookOpen,
  FlaskConical,
} from 'lucide-react';
import { PROBLEM_SIGNAL_MAP } from '../../data/problemSignals';
import {
  isQuestionCorrect,
  getQuestionScore,
  getTrueFalseCorrectCount,
} from './examUtils';

export default function QuestionRenderer({
  question,
  value,
  onChange,
  showSolution = false,
  onOpenSignal,
  onOpenLesson,
  onOpenLab,
}) {
  const [dragToken, setDragToken] = useState(null);

  if (!question) return null;

  // Zero-spoiler rule: signal data is only read when the solution is revealed.
  const primarySignal =
    showSolution && question.primarySignalId ? PROBLEM_SIGNAL_MAP[question.primarySignalId] || null : null;
  const triggerPhrases =
    showSolution && Array.isArray(question.triggerPhrases) ? question.triggerPhrases : [];
  const promptHighlights =
    showSolution && triggerPhrases.length > 0
      ? triggerPhrases.map((p) => ({ phrase: p, signalId: primarySignal?.id }))
      : null;

  const wordCount =
    question.type === 'fill_in' && typeof value === 'string' && value.trim()
      ? value.trim().split(/\s+/).length
      : 0;

  const fullCorrect = showSolution ? isQuestionCorrect(question, value) : false;
  const scoreEarned = showSolution
    ? getQuestionScore(question, value, { progressiveTF: true })
    : 0;
  const tfStats =
    showSolution && question.type === 'true_false_matrix'
      ? getTrueFalseCorrectCount(question, value)
      : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent)]/30">
          {question.label}
        </span>
        {showSolution && tfStats && tfStats.total === 4 && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold tabular-nums border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]">
            Đúng {tfStats.correctCount}/4 ý → +{scoreEarned.toFixed(2)}đ (GDPT 2018)
          </span>
        )}
      </div>

      <div className="text-[15.5px] font-semibold text-[var(--text-primary)] leading-relaxed">
        <MathMarkdown content={question.prompt} signalHighlights={promptHighlights} />
      </div>

      {/* 1. single_choice */}
      {question.type === 'single_choice' && (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {question.options.map((opt, idx) => {
            const active = value === idx;
            let cls =
              'border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-primary)]';
            if (showSolution) {
              if (idx === question.correct) {
                cls = 'border-emerald-600 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
              } else if (active) {
                cls = 'border-rose-600 bg-rose-500/15 text-rose-800 dark:text-rose-200';
              }
            } else if (active) {
              cls =
                'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent)]/40';
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={showSolution}
                onClick={() => onChange(idx)}
                className={`text-left px-4 py-3 rounded-lg border text-sm transition flex items-start gap-2.5 cursor-pointer ${cls}`}
              >
                <span className="font-mono font-bold text-xs opacity-80 mt-0.5 shrink-0">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span className="min-w-0">
                  <MathMarkdown content={opt} inline />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. multi_choice */}
      {question.type === 'multi_choice' && (
        <div className="space-y-2">
          {question.options.map((opt, idx) => {
            const arr = Array.isArray(value) ? value : [];
            const active = arr.includes(idx);
            const isExpected = Array.isArray(question.correct) && question.correct.includes(idx);
            const toggle = () => {
              if (active) onChange(arr.filter((i) => i !== idx));
              else onChange([...arr, idx]);
            };
            let cls =
              'border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-primary)]';
            if (showSolution) {
              if (isExpected) {
                cls = 'border-emerald-600 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
              } else if (active) {
                cls = 'border-rose-600 bg-rose-500/15 text-rose-800 dark:text-rose-200';
              }
            } else if (active) {
              cls = 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]';
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={showSolution}
                onClick={toggle}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition flex items-start gap-3 cursor-pointer ${cls}`}
              >
                <span
                  className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    active
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                      : 'border-[var(--text-muted)]'
                  }`}
                >
                  {active ? '✓' : ''}
                </span>
                <span className="min-w-0">
                  <MathMarkdown content={opt} inline />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 3. true_false_matrix */}
      {question.type === 'true_false_matrix' && (
        <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-2.5 font-bold">Mệnh đề (Thang điểm lũy tiến GDPT 2018)</th>
                <th className="px-3 py-2.5 font-bold text-center w-20">Đúng</th>
                <th className="px-3 py-2.5 font-bold text-center w-20">Sai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] bg-[var(--bg-surface)]">
              {question.statements.map((st) => {
                const current = value?.[st.id];
                return (
                  <tr key={st.id}>
                    <td className="px-4 py-3 text-[var(--text-primary)]">
                      <span className="font-mono font-bold text-[var(--accent-text)] mr-1.5">
                        {st.id})
                      </span>
                      <MathMarkdown content={st.text} inline />
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        disabled={showSolution}
                        onClick={() => onChange({ ...(value || {}), [st.id]: true })}
                        className={`px-3 py-1 rounded-md font-bold text-xs border cursor-pointer transition ${
                          showSolution && st.correct === true
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : current === true
                              ? showSolution
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-[var(--accent)] text-white border-[var(--accent)]'
                              : 'border-[var(--border)] text-[var(--text-muted)]'
                        }`}
                      >
                        Đúng
                      </button>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        disabled={showSolution}
                        onClick={() => onChange({ ...(value || {}), [st.id]: false })}
                        className={`px-3 py-1 rounded-md font-bold text-xs border cursor-pointer transition ${
                          showSolution && st.correct === false
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : current === false
                              ? showSolution
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-[var(--accent)] text-white border-[var(--accent)]'
                              : 'border-[var(--border)] text-[var(--text-muted)]'
                        }`}
                      >
                        Sai
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. drag_drop */}
      {question.type === 'drag_drop' &&
        (() => {
          const slots = Array.isArray(value)
            ? value
            : Array(question.correct.length).fill('');
          const usedTokens = new Set(slots.filter(Boolean));

          const assignSlot = (slotIdx, token) => {
            if (showSolution) return;
            const next = [...slots];
            const prevIdx = next.indexOf(token);
            if (prevIdx !== -1) next[prevIdx] = '';
            next[slotIdx] = token;
            onChange(next);
          };

          const clearSlot = (slotIdx) => {
            if (showSolution) return;
            const next = [...slots];
            next[slotIdx] = '';
            onChange(next);
          };

          const handleTokenClick = (token) => {
            if (showSolution) return;
            const emptyIdx = slots.findIndex((s) => !s);
            if (emptyIdx !== -1) assignSlot(emptyIdx, token);
          };

          return (
            <div className="space-y-3.5">
              <div className="studio-subtle p-4 text-sm leading-loose text-[var(--text-primary)]">
                {question.segments.map((seg, i) => (
                  <span key={i}>
                    <MathMarkdown content={seg} inline />
                    {i < question.correct.length && (
                      <span
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragToken) {
                            assignSlot(i, dragToken);
                            setDragToken(null);
                          }
                        }}
                        onClick={() => (slots[i] ? clearSlot(i) : null)}
                        className={`inline-flex items-center mx-1 px-2.5 py-0.5 rounded-md border font-mono text-xs font-bold align-baseline cursor-pointer transition ${
                          slots[i]
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-text)]'
                            : 'border-dashed border-[var(--text-muted)] text-[var(--text-muted)]'
                        }`}
                      >
                        {slots[i] || `[Ô trống ${i + 1}]`}
                      </span>
                    )}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[var(--text-muted)] mr-1">
                  Kéo thả hoặc nhấn chọn từ:
                </span>
                {question.wordBank.map((token) => {
                  const isUsed = usedTokens.has(token);
                  return (
                    <button
                      key={token}
                      type="button"
                      draggable={!isUsed && !showSolution}
                      onDragStart={() => setDragToken(token)}
                      onClick={() => handleTokenClick(token)}
                      disabled={isUsed || showSolution}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
                        isUsed
                          ? 'opacity-35 border-[var(--border)] text-[var(--text-muted)]'
                          : 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent-text)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {token}
                    </button>
                  );
                })}
                {!showSolution && (
                  <button
                    type="button"
                    onClick={() => onChange(Array(question.correct.length).fill(''))}
                    className="ml-auto inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Xóa ô
                  </button>
                )}
              </div>
            </div>
          );
        })()}

      {/* 5. fill_in */}
      {question.type === 'fill_in' &&
        (Array.isArray(question.blanks) ? (
          <div className="space-y-3">
            {question.blanks.map((blank, idx) => {
              const vals = Array.isArray(value)
                ? value
                : Array(question.blanks.length).fill('');
              const currVal = typeof vals[idx] === 'string' ? vals[idx] : '';
              const currWords = currVal.trim() ? currVal.trim().split(/\s+/).length : 0;
              const limit = blank.maxWords || question.maxWords || 3;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-text)]">
                      {blank.label || `[${idx + 1}]`}
                    </span>
                    <input
                      type="text"
                      disabled={showSolution}
                      value={currVal}
                      onChange={(e) => {
                        const next = [...vals];
                        next[idx] = e.target.value;
                        onChange(next);
                      }}
                      placeholder={`Nhập đáp án ${blank.label || `[${idx + 1}]`}...`}
                      className="w-full sm:w-72 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3.5 py-2 font-mono text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                    Số tiếng: {currWords}/{limit}
                    {currWords > limit && (
                      <span className="text-rose-600 dark:text-rose-400 ml-2 font-bold">
                        Vượt giới hạn số tiếng!
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            <input
              type="text"
              disabled={showSolution}
              value={typeof value === 'string' ? value : ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Nhập đáp án ngắn (VD: 2/15 hoặc 2.5 hoặc 2,5)..."
              className="w-full sm:w-80 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
              Số tiếng hiện tại: {wordCount}/{question.maxWords || 3} • Tự chuẩn hóa dấu phẩy/chấm thập phân
              {wordCount > (question.maxWords || 3) && (
                <span className="text-rose-600 dark:text-rose-400 ml-2 font-bold">
                  Vượt giới hạn số tiếng!
                </span>
              )}
            </div>
          </div>
        ))}

      {showSolution && (
        <div className="space-y-2.5">
          <div
            className={`rounded-lg p-3.5 text-xs sm:text-sm flex items-start gap-2 border ${
              fullCorrect
                ? 'bg-emerald-500/10 border-emerald-600/35 text-emerald-800 dark:text-emerald-200'
                : scoreEarned > 0
                  ? 'bg-amber-500/10 border-amber-600/35 text-amber-900 dark:text-amber-200'
                  : 'bg-rose-500/10 border-rose-600/35 text-rose-800 dark:text-rose-200'
            }`}
          >
            {fullCorrect ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="font-bold mr-1">
                {fullCorrect
                  ? 'Chính xác (+1.00đ):'
                  : scoreEarned > 0
                    ? `Đúng một phần (+${scoreEarned.toFixed(2)}đ):`
                    : 'Chưa đúng:'}
              </span>
              <MathMarkdown content={question.explanation} inline />
            </div>
          </div>

          {(question.coreLogic || question.trapWarning) && (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {question.coreLogic && (
                <div className="studio-subtle p-3 text-xs space-y-1">
                  <div className="font-mono font-bold text-[10px] uppercase text-[#0284C7] dark:text-sky-300 inline-flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5" /> Bản chất cốt lõi
                  </div>
                  <p className="text-[var(--text-secondary)] leading-relaxed">{question.coreLogic}</p>
                </div>
              )}
              {question.trapWarning && (
                <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs space-y-1">
                  <div className="font-mono font-bold text-[10px] uppercase text-amber-800 dark:text-amber-300 inline-flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Bẫy phòng thi
                  </div>
                  <p className="text-amber-900 dark:text-amber-200 leading-relaxed">
                    {question.trapWarning}
                  </p>
                </div>
              )}
            </div>
          )}

          {primarySignal && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono font-bold text-[10px] uppercase text-amber-800 dark:text-amber-300 inline-flex items-center gap-1">
                  <Radar className="w-3.5 h-3.5" /> Tín hiệu nhận diện dạng bài
                </div>
                <span className="font-semibold text-[var(--text-primary)]">
                  {question.problemType || primarySignal.problemType}
                </span>
              </div>
              {triggerPhrases.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[var(--text-muted)]">Từ khóa trong đề:</span>
                  {triggerPhrases.map((p) => (
                    <span
                      key={p}
                      className="px-1.5 py-0.5 rounded bg-amber-300/45 dark:bg-amber-500/30 font-semibold text-[var(--text-primary)]"
                    >
                      &ldquo;{p}&rdquo;
                    </span>
                  ))}
                </div>
              )}
              <p className="text-[var(--text-primary)]">
                <strong>Bước 1:</strong> {primarySignal.firstMove}
              </p>
              <p className="text-[var(--text-secondary)]">
                <strong>Dễ nhầm:</strong> {primarySignal.confusionPair}
              </p>
              {(onOpenSignal || onOpenLesson || onOpenLab) && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {onOpenSignal && (
                    <button
                      type="button"
                      onClick={() => onOpenSignal(primarySignal.id)}
                      className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer"
                    >
                      <Radar className="w-3.5 h-3.5 text-amber-600" /> Mở thẻ Từ khóa
                    </button>
                  )}
                  {onOpenLesson && primarySignal.linkedLessonId && (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(question.linkedLessonId || primarySignal.linkedLessonId)}
                      className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#0284C7] dark:text-sky-300" /> Ôn bài học
                    </button>
                  )}
                  {onOpenLab && primarySignal.linkedLabId && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(primarySignal.linkedLabId, primarySignal.linkedLabPreset || null)}
                      className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer"
                    >
                      <FlaskConical className="w-3.5 h-3.5 text-[var(--accent-text)]" /> Mở Lab Preset
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
