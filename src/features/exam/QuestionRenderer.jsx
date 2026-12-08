import { useState } from 'react';
import MathMarkdown from '../../components/MathMarkdown';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { isQuestionCorrect } from './examUtils';

export default function QuestionRenderer({ question, value, onChange, showSolution = false }) {
  const [dragToken, setDragToken] = useState(null);

  if (!question) return null;

  const wordCount =
    question.type === 'fill_in' && typeof value === 'string' && value.trim()
      ? value.trim().split(/\s+/).length
      : 0;

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
        {question.label}
      </div>

      <div className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
        <MathMarkdown content={question.prompt} />
      </div>

      {/* 1. single_choice */}
      {question.type === 'single_choice' && (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {question.options.map((opt, idx) => {
            const active = value === idx;
            return (
              <button
                key={idx}
                type="button"
                disabled={showSolution}
                onClick={() => onChange(idx)}
                className={`text-left px-4 py-3 rounded-xl border text-sm transition flex items-center gap-2.5 cursor-pointer ${
                  active
                    ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-200 ring-2 ring-violet-500/30'
                    : 'border-slate-200 dark:border-white/10 hover:border-violet-400/50 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span className="font-mono font-bold text-xs opacity-75">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <MathMarkdown content={opt} inline />
              </button>
            );
          })}
        </div>
      )}

      {/* 2. multi_choice */}
      {question.type === 'multi_choice' && (
        <div className="space-y-2.5">
          {question.options.map((opt, idx) => {
            const arr = Array.isArray(value) ? value : [];
            const active = arr.includes(idx);
            const toggle = () => {
              if (active) onChange(arr.filter((i) => i !== idx));
              else onChange([...arr, idx]);
            };
            return (
              <button
                key={idx}
                type="button"
                disabled={showSolution}
                onClick={toggle}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition flex items-center gap-3 cursor-pointer ${
                  active
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200'
                    : 'border-slate-200 dark:border-white/10 hover:border-cyan-400/50 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    active ? 'bg-cyan-500 border-cyan-500 text-white' : 'border-slate-400'
                  }`}
                >
                  {active ? '✓' : ''}
                </span>
                <MathMarkdown content={opt} inline />
              </button>
            );
          })}
        </div>
      )}

      {/* 3. true_false_matrix */}
      {question.type === 'true_false_matrix' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-2.5 font-bold">Mệnh đề</th>
                <th className="px-4 py-2.5 font-bold text-center w-24">Đúng</th>
                <th className="px-4 py-2.5 font-bold text-center w-24">Sai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/10">
              {question.statements.map((st) => {
                const current = value?.[st.id];
                return (
                  <tr key={st.id}>
                    <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                      <span className="font-mono font-bold text-violet-500 mr-1.5">{st.id})</span>
                      <MathMarkdown content={st.text} inline />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        disabled={showSolution}
                        onClick={() => onChange({ ...(value || {}), [st.id]: true })}
                        className={`px-3 py-1 rounded-lg font-bold text-xs border cursor-pointer ${
                          current === true
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'border-slate-300 dark:border-white/15 text-slate-500'
                        }`}
                      >
                        Đúng
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        disabled={showSolution}
                        onClick={() => onChange({ ...(value || {}), [st.id]: false })}
                        className={`px-3 py-1 rounded-lg font-bold text-xs border cursor-pointer ${
                          current === false
                            ? 'bg-rose-500 text-white border-rose-500'
                            : 'border-slate-300 dark:border-white/15 text-slate-500'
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
      {question.type === 'drag_drop' && (() => {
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
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-sm leading-loose text-slate-800 dark:text-slate-200">
              {question.segments.map((seg, i) => (
                <span key={i}>
                  {seg}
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
                      className={`inline-flex items-center mx-1 px-3 py-0.5 rounded-lg border font-mono text-xs font-bold align-baseline cursor-pointer transition ${
                        slots[i]
                          ? 'bg-violet-500/20 border-violet-500 text-violet-700 dark:text-violet-200'
                          : 'border-dashed border-slate-400 text-slate-400'
                      }`}
                    >
                      {slots[i] || `[Ô trống ${i + 1}]`}
                    </span>
                  )}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                Kéo thả hoặc bấm chọn từ:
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
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      isUsed
                        ? 'opacity-35 border-slate-300 dark:border-white/10'
                        : 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-200 hover:bg-violet-500/20'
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
                  className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-400 cursor-pointer"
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
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300">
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
                      className="w-full sm:w-72 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-4 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Số tiếng: {currWords}/{limit}
                    {currWords > limit && (
                      <span className="text-rose-400 ml-2 font-bold">Vượt giới hạn số tiếng!</span>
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
              placeholder="Nhập đáp án ngắn..."
              className="w-full sm:w-80 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-4 py-2.5 font-mono text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
            />
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Số tiếng hiện tại: {wordCount}/{question.maxWords || 3}
              {wordCount > (question.maxWords || 3) && (
                <span className="text-rose-400 ml-2 font-bold">Vượt giới hạn số tiếng!</span>
              )}
            </div>
          </div>
        ))}

      {showSolution && (
        <div
          className={`rounded-xl p-3.5 text-xs sm:text-sm flex items-start gap-2 border ${
            isQuestionCorrect(question, value)
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {isQuestionCorrect(question, value) ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div>
            <span className="font-bold mr-1">
              {isQuestionCorrect(question, value) ? 'Đúng:' : 'Chưa đúng:'}
            </span>
            <MathMarkdown content={question.explanation} inline />
          </div>
        </div>
      )}
    </div>
  );
}
