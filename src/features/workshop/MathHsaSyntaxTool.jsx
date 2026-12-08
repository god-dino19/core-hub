import { useState, useEffect } from 'react';
import { Timer, Play, RotateCcw, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';
import { validateHsaSyntax } from './hsaSyntax';

const QUESTIONS = [
  {
    id: 'm1',
    prompt: 'Tìm giá trị nhỏ nhất của hàm số $y = x^2 - 6x + 1$ trên $\\mathbb{R}$.',
    accepted: ['-8'],
    hint: 'Đỉnh parabol tại $x = 3 \\Rightarrow y_{\\min} = -8$.',
  },
  {
    id: 'm2',
    prompt: 'Tính hệ số góc tiếp tuyến của đồ thị $y = \\frac{3x - 1}{2x + 1}$ tại điểm có hoành độ $x = 0$ (nhập phân số tối giản).',
    accepted: ['5'],
    hint: "$y' = \\frac{5}{(2x+1)^2} \\Rightarrow y'(0) = 5$.",
  },
  {
    id: 'm3',
    prompt: 'Rút gọn biểu thức xác suất: $\\frac{C_4^2}{C_6^2}$ (nhập phân số tối giản dạng `a/b`).',
    accepted: ['2/5'],
    hint: '$\\frac{6}{15} = \\frac{2}{5}$. Không nhập `6/15`!',
  },
  {
    id: 'm4',
    prompt: 'Nghiệm của phương trình $\\log_2(4x + 7) = 0$ là bao nhiêu (nhập phân số tối giản dạng `-a/b`)?',
    accepted: ['-3/2'],
    hint: '$4x + 7 = 1 \\Rightarrow x = -6/4 = -3/2$.',
  },
];

export default function MathHsaSyntaxTool() {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const q = QUESTIONS[idx];

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [running, secondsLeft]);

  const handleCheck = (e) => {
    e.preventDefault();
    const syntax = validateHsaSyntax(input);
    if (!syntax.ok) {
      setFeedback({ type: 'syntax', message: syntax.error });
      return;
    }
    const isCorrect = q.accepted.includes(syntax.normalized);
    setRunning(false);
    setFeedback(
      isCorrect
        ? { type: 'correct', message: `Chuẩn xác! Thời gian còn lại: ${secondsLeft}s.` }
        : { type: 'wrong', message: `Đáp án chưa khớp. Gợi ý: ${q.hint}` }
    );
  };

  const handleNext = () => {
    setIdx((prev) => (prev + 1) % QUESTIONS.length);
    setInput('');
    setSecondsLeft(90);
    setRunning(true);
    setFeedback(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
          Câu {idx + 1}/{QUESTIONS.length} • Quy tắc máy chấm điền số HSA
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`px-3 py-1 rounded-xl font-mono text-sm font-extrabold border inline-flex items-center gap-1.5 ${
              secondsLeft <= 15
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                : 'bg-violet-500/15 border-violet-500/40 text-violet-500 dark:text-violet-300'
            }`}
          >
            <Timer className="w-4 h-4" /> {secondsLeft}s
          </div>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> {running ? 'Tạm dừng' : 'Bấm giờ 90s'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSecondsLeft(90);
              setRunning(false);
            }}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/10 text-xs cursor-pointer"
            title="Đặt lại 90s"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-sm sm:text-base font-medium text-slate-900 dark:text-white">
        <MathMarkdown content={q.prompt} inline />
      </div>

      <form onSubmit={handleCheck} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập đáp án chuẩn (vd: -3/4, -12, 0.25)..."
          className="flex-1 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl prism-gradient text-white text-sm font-bold cursor-pointer"
        >
          Kiểm tra cú pháp & Đáp án
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          Câu tiếp <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {feedback && (
        <div
          className={`rounded-xl p-3.5 text-xs sm:text-sm flex items-start gap-2 border ${
            feedback.type === 'correct'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
              : feedback.type === 'syntax'
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'correct' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <MathMarkdown content={feedback.message} inline />
        </div>
      )}
    </div>
  );
}
