import { useState, useEffect } from 'react';
import { ShieldAlert, Timer, CheckCircle2, XCircle, RotateCcw, Sparkles } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

const TRAP_CASES = [
  {
    id: 'trap-1',
    tag: 'Logarit • HSA Điền số',
    prompt: 'Tìm điều kiện xác định của biểu thức $P(x) = \\log_{x-1}(4 - x^2)$.',
    traps: ['Cơ số $x - 1 > 0$', 'Cơ số $x - 1 \\neq 1$', 'Biểu thức $4 - x^2 > 0$'],
    options: [
      '$1 < x < 2$',
      '$-2 < x < 2$',
      '$1 < x \\le 2$',
      '$x > 1$ và $x \\neq 2$',
    ],
    correctIndex: 0,
    explanation:
      'Bẫy kinh điển: quên điều kiện cơ số $x - 1 \\neq 1 \\Leftrightarrow x \\neq 2$ và quên $4 - x^2 > 0 \\Leftrightarrow -2 < x < 2$. Giao cả 3 điều kiện $(x > 1, x \\neq 2, -2 < x < 2)$ ta được $1 < x < 2$.',
  },
  {
    id: 'trap-2',
    tag: 'Tham số m • Cực trị / Đơn điệu',
    prompt:
      'Hàm số $y = \\frac{mx + 1}{x + m}$ đồng biến trên từng khoảng xác định khi nào?',
    traps: ['Đạo hàm $y\' > 0$ (không lấy dấu $=$)', 'Mẫu số $x + m \\neq 0$', 'Tử số $m^2 - 1 > 0$'],
    options: [
      '$m \\in (-\\infty; -1) \\cup (1; +\\infty)$',
      '$m \\in (-\\infty; -1] \\cup [1; +\\infty)$',
      '$m > 1$',
      '$-1 < m < 1$',
    ],
    correctIndex: 0,
    explanation:
      'Bẫy chết người với hàm phân thức bậc 1/bậc 1: KHÔNG BAO GIỜ lấy dấu bằng $y\' \\ge 0$ vì khi $m = \\pm 1$ hàm trở thành hàm hằng $y = \\pm 1$. Phải chọn $m^2 - 1 > 0 \\Leftrightarrow |m| > 1$.',
  },
  {
    id: 'trap-3',
    tag: 'Bất phương trình • Căn thức & Mẫu số',
    prompt:
      'Số nghiệm nguyên của bất phương trình $\\frac{\\sqrt{x + 2}}{x^2 - 9} \\le 0$ trên $[-5; 5]$ là:',
    traps: ['Tử $\\sqrt{x+2} \\ge 0$ tại $x = -2$', 'Mẫu $x^2 - 9 \\neq 0$ loại $x = \\pm 3$', 'Điều kiện căn $x \\ge -2$'],
    options: ['5 nghiệm ($-2, -1, 0, 1, 2$)', '4 nghiệm ($-1, 0, 1, 2$)', '6 nghiệm', '7 nghiệm'],
    correctIndex: 0,
    explanation:
      'Rất nhiều bạn loại nhầm $x = -2$! Tại $x = -2$, tử bằng $0$ và mẫu bằng $-5 \\neq 0$ nên $0 \\le 0$ vẫn THỎA MÃN. Với $x > -2$, cần $x^2 - 9 < 0 \\Leftrightarrow -3 < x < 3$. Giao với $x \\ge -2$ được $-2 \\le x < 3 \\Rightarrow x \\in \\{-2, -1, 0, 1, 2\\}$ (5 nghiệm).',
  },
  {
    id: 'trap-4',
    tag: 'Lượng giác • Điều kiện mẫu số',
    prompt: 'Phương trình $\\frac{\\sin 2x}{\\cos x} = 0$ có bao nhiêu nghiệm trên $[0; 2\\pi]$?',
    traps: ['Mẫu $\\cos x \\neq 0$', 'Rút gọn $\\sin 2x = 2\\sin x \\cos x$', 'Nghiệm $\\sin x = 0$ tại $0, \\pi, 2\\pi$'],
    options: ['3 nghiệm ($0, \\pi, 2\\pi$)', '5 nghiệm', '2 nghiệm', '4 nghiệm'],
    correctIndex: 0,
    explanation:
      'Khi thấy $\\sin 2x = 0 \\Rightarrow x = k\\frac{\\pi}{2}$ (5 điểm), thí sinh rất dễ quên điều kiện $\\cos x \\neq 0$ làm loại $\\frac{\\pi}{2}$ và $\\frac{3\\pi}{2}$. Chỉ còn $x \\in \\{0, \\pi, 2\\pi\\}$.',
  },
  {
    id: 'trap-5',
    tag: 'Hàm số bậc 3 • Biên tham số m',
    prompt:
      'Hàm số $y = x^3 - 3mx^2 + 3mx + 1$ đồng biến trên $\\mathbb{R}$ với bao nhiêu giá trị nguyên của $m$?',
    traps: ['Hệ số $a = 1 > 0$', '$\\Delta\' = 9m^2 - 9m \\le 0$ (có dấu $=$)', 'Giải được $0 \\le m \\le 1$'],
    options: ['2 giá trị ($m = 0, m = 1$)', '0 giá trị', '1 giá trị ($m = 1$)', 'Vô số giá trị'],
    correctIndex: 0,
    explanation:
      'Khác với hàm phân thức, hàm đa thức bậc 3 ĐƯỢC PHÉP lấy dấu bằng $\\Delta\' \\le 0$ vì $y\' = 0$ chỉ xảy ra tại hữu hạn điểm. Ta có $\\Delta\' = 9m(m - 1) \\le 0 \\Leftrightarrow 0 \\le m \\le 1 \\Rightarrow m \\in \\{0, 1\\}$.',
  },
];

export default function MathTrapScanner() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const [showTraps, setShowTraps] = useState(false);
  const [seconds, setSeconds] = useState(25);
  const [score, setScore] = useState(0);

  const item = TRAP_CASES[idx];

  useEffect(() => {
    if (checked) return;
    const timer = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [checked, idx]);

  const handleCheck = () => {
    if (selected === null || checked) return;
    setChecked(true);
    setShowTraps(true);
    if (selected === item.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    setIdx((i) => (i + 1) % TRAP_CASES.length);
    setSelected(null);
    setChecked(false);
    setShowTraps(false);
    setSeconds(25);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/5 p-3.5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-rose-500 dark:text-rose-400" />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
            Câu {idx + 1}/{TRAP_CASES.length} • {item.tag}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            Đúng: {score}
          </span>
          <span
            className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 ${
              seconds <= 5
                ? 'bg-rose-500/20 text-rose-500 animate-pulse'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Timer className="w-3.5 h-3.5" /> {seconds}s
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
        <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
          <MathMarkdown content={item.prompt} inline />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTraps((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {showTraps ? 'Ẩn radar bẫy' : 'Quét 3 điểm bẫy'}
          </button>
          {showTraps &&
            item.traps.map((t, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg text-xs bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-200"
              >
                <MathMarkdown content={t} inline />
              </span>
            ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
          {item.options.map((opt, i) => {
            const active = selected === i;
            let cls =
              'border-slate-200 dark:border-white/10 hover:border-violet-400/50 text-slate-700 dark:text-slate-200';
            if (checked) {
              if (i === item.correctIndex) {
                cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
              } else if (active) {
                cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
              }
            } else if (active) {
              cls = 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-200';
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() => !checked && setSelected(i)}
                className={`text-left px-3.5 py-2.5 rounded-xl border text-sm transition cursor-pointer flex items-center gap-2 ${cls}`}
              >
                <span className="font-mono font-bold text-xs opacity-75">
                  {String.fromCharCode(65 + i)}.
                </span>
                <MathMarkdown content={opt} inline />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            disabled={selected === null || checked}
            onClick={handleCheck}
            className="px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Kiểm tra bẫy
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-violet-400 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Câu tiếp theo
          </button>
        </div>

        {checked && (
          <div
            className={`rounded-xl p-3 text-xs sm:text-sm flex items-start gap-2 ${
              selected === item.correctIndex
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            {selected === item.correctIndex ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <MathMarkdown content={item.explanation} inline />
          </div>
        )}
      </div>
    </div>
  );
}
