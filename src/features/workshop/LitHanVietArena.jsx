import { useState, useMemo } from 'react';
import { BookOpenCheck, Search, CheckCircle2, XCircle, RotateCcw, Sparkles } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';
import {
  HAN_VIET_40_PAIRS,
  HSA_VIETNAMESE_QUESTIONS,
  HSA_VIETNAMESE_IDS,
} from '../exam/hsaVietnameseExam';

const GROUPS = [
  'ALL',
  'Nhóm A: Tìm lỗi sai',
  'Nhóm B: Từ khác loại',
  'Nhóm C: Điền từ vào chỗ trống',
  'Nhóm D: Đọc đoạn trích ngắn',
];

export default function LitHanVietArena() {
  const [tab, setTab] = useState('hanviet'); // 'hanviet' | 'arena30'
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});

  const filteredPairs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HAN_VIET_40_PAIRS;
    return HAN_VIET_40_PAIRS.filter(
      (item) =>
        item.pair.toLowerCase().includes(q) ||
        item.meaningA.toLowerCase().includes(q) ||
        item.meaningB.toLowerCase().includes(q) ||
        item.example.toLowerCase().includes(q)
    );
  }, [query]);

  const allQuestions = useMemo(
    () => HSA_VIETNAMESE_IDS.map((id) => HSA_VIETNAMESE_QUESTIONS[id]),
    []
  );

  const visibleQuestions = useMemo(() => {
    if (groupFilter === 'ALL') return allQuestions;
    return allQuestions.filter((q) => q.group === groupFilter);
  }, [allQuestions, groupFilter]);

  const checkedCount = Object.keys(checked).length;
  const correctCount = Object.keys(checked).filter(
    (id) => answers[id] === HSA_VIETNAMESE_QUESTIONS[id]?.correct
  ).length;

  return (
    <div className="space-y-5">
      {/* Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={() => setTab('hanviet')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              tab === 'hanviet'
                ? 'prism-gradient text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-violet-500'
            }`}
          >
            Bảng 40 Cặp Từ Hán Việt Dễ Nhầm
          </button>
          <button
            type="button"
            onClick={() => setTab('arena30')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              tab === 'arena30'
                ? 'prism-gradient text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-violet-500'
            }`}
          >
            Đấu trường 30 Câu đơn Tiếng Việt HSA
          </button>
        </div>

        {tab === 'arena30' && (
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 font-bold">
              Đúng: {correctCount}/{checkedCount} (Tổng 30 câu)
            </span>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setChecked({});
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 hover:text-rose-400 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Làm lại
              </button>
            )}
          </div>
        )}
      </div>

      {/* TAB 1: 40 cặp từ Hán Việt */}
      {tab === 'hanviet' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-pink-500 shrink-0" />
              Chuẩn Từ điển Tiếng Việt (Hoàng Phê) — Tra cứu nhanh bẫy đồng âm, lai ghép & chính tả HSA.
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm cặp từ (vd: cứu cánh, sáp nhập)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2.5 font-bold w-10">#</th>
                  <th className="px-3 py-2.5 font-bold min-w-[160px]">Cặp từ (A / B)</th>
                  <th className="px-3 py-2.5 font-bold min-w-[210px]">Nghĩa chuẩn Từ A</th>
                  <th className="px-3 py-2.5 font-bold min-w-[210px]">Nghĩa Từ B / Lỗi sai</th>
                  <th className="px-3 py-2.5 font-bold min-w-[200px]">Ngữ cảnh dùng đúng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                {filteredPairs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                    <td className="px-3 py-2.5 font-mono text-slate-400">{item.id}</td>
                    <td className="px-3 py-2.5 font-bold text-violet-600 dark:text-violet-300">
                      {item.pair}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                      {item.meaningA}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.meaningB}
                    </td>
                    <td className="px-3 py-2.5 text-emerald-700 dark:text-emerald-300 leading-relaxed">
                      {item.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: 30 câu đơn Tiếng Việt HSA */}
      {tab === 'arena30' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  groupFilter === g
                    ? 'bg-pink-500/20 border-pink-500/50 text-pink-700 dark:text-pink-300'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {g === 'ALL' ? 'Tất cả (30 câu)' : g}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {visibleQuestions.map((q, index) => {
              const selected = answers[q.id];
              const isChecked = Boolean(checked[q.id]);
              const isCorrect = selected === q.correct;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-pink-500/15 text-pink-600 dark:text-pink-300">
                      Câu {index + 1} • {q.group}
                    </span>
                    <BookOpenCheck className="w-4 h-4 text-slate-400" />
                  </div>

                  <div className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                    <MathMarkdown content={q.prompt} />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      const active = selected === idx;
                      let cls =
                        'border-slate-200 dark:border-white/10 hover:border-violet-400/50 text-slate-700 dark:text-slate-200';
                      if (isChecked) {
                        if (idx === q.correct) {
                          cls =
                            'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 font-bold';
                        } else if (active) {
                          cls =
                            'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200';
                        }
                      } else if (active) {
                        cls =
                          'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-200 ring-2 ring-violet-500/30';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isChecked}
                          onClick={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition flex items-center gap-2 cursor-pointer ${cls}`}
                        >
                          <span className="font-mono font-bold text-xs opacity-75">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <MathMarkdown content={opt} inline />
                        </button>
                      );
                    })}
                  </div>

                  {!isChecked ? (
                    <button
                      type="button"
                      disabled={typeof selected !== 'number'}
                      onClick={() => setChecked((c) => ({ ...c, [q.id]: true }))}
                      className="px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Kiểm tra đáp án
                    </button>
                  ) : (
                    <div
                      className={`rounded-xl p-3 text-xs flex items-start gap-2 border ${
                        isCorrect
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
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
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
