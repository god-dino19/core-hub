import { useState, useEffect } from 'react';
import { LineChart, Timer, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

const BLITZ_CASES = [
  {
    id: 'sc1',
    title: 'Bảng số liệu Enzyme & Nhiệt độ (Biến kiểm soát pH = 7.0)',
    headers: ['Nhiệt độ (°C)', '20', '30', '37', '45', '60'],
    rows: [
      ['Tốc độ phản ứng (mg/phút)', '1.2', '2.8', '5.4', '3.1', '0.2'],
    ],
    question: 'Biến độc lập và khoảng nhiệt độ tối ưu của enzyme trong thí nghiệm là:',
    options: [
      'Biến độc lập: Nhiệt độ; tối ưu quanh 37°C',
      'Biến độc lập: Tốc độ phản ứng; tối ưu quanh 60°C',
      'Biến độc lập: Độ pH; tối ưu quanh 45°C',
      'Không xác định được vì thiếu dữ liệu áp suất',
    ],
    correctIndex: 0,
    explanation:
      'Người làm thí nghiệm chủ động thay đổi Nhiệt độ (biến độc lập) và đo Tốc độ phản ứng (biến phụ thuộc). Tốc độ đạt đỉnh 5.4 mg/phút tại 37°C, sau đó giảm mạnh do biến tính.',
  },
  {
    id: 'sc2',
    title: 'Đọc thang Logarit $\\log_{10}(\\text{Nồng độ})$ theo Thời gian',
    headers: ['Thời gian (giờ)', '0', '2', '4', '6'],
    rows: [
      ['log₁₀(N) (vi khuẩn/mL)', '3.0', '4.0', '5.0', '6.0'],
    ],
    question: 'Từ $t = 0$ đến $t = 6$ giờ, số lượng vi khuẩn thực tế tăng bao nhiêu lần?',
    options: ['$10^3 = 1000$ lần', '$2$ lần', '$3$ lần', '$10^6$ lần'],
    correctIndex: 0,
    explanation:
      'Bẫy kinh điển Phần 3 TSA: $\\log_{10}(N)$ tăng từ $3.0$ lên $6.0$ (tăng $3$ đơn vị trên thang log) nghĩa là $N$ tăng từ $10^3$ lên $10^6$, tức gấp $\\frac{10^6}{10^3} = 10^3 = 1000$ lần!',
  },
];

export default function ScienceChartBlitz() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const [seconds, setSeconds] = useState(45);

  const item = BLITZ_CASES[idx];

  useEffect(() => {
    if (checked) return;
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [checked, idx]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/5 p-3.5">
        <div className="flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-300">
          <LineChart className="w-4 h-4" />
          <MathMarkdown content={item.title} inline />
        </div>
        <span
          className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 ${
            seconds <= 10 ? 'bg-rose-500/20 text-rose-500 animate-pulse' : 'bg-slate-200 dark:bg-slate-800'
          }`}
        >
          <Timer className="w-3.5 h-3.5" /> {seconds}s / 45s
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-xs sm:text-sm text-left">
          <thead className="bg-slate-100 dark:bg-slate-900 font-mono text-slate-700 dark:text-slate-200">
            <tr>
              {item.headers.map((h, i) => (
                <th key={i} className="px-3 py-2 border-b border-slate-200 dark:border-white/10">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-950/60 font-mono">
            {item.rows.map((r, rIdx) => (
              <tr key={rIdx}>
                {r.map((cell, cIdx) => (
                  <td key={cIdx} className="px-3 py-2 border-b border-slate-200 dark:border-white/10">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
        <div className="text-sm font-bold text-slate-900 dark:text-white">
          <MathMarkdown content={item.question} inline />
        </div>
        <div className="grid sm:grid-cols-2 gap-2">
          {item.options.map((opt, i) => {
            const active = selected === i;
            let cls = 'border-slate-200 dark:border-white/10 hover:border-rose-400';
            if (checked) {
              if (i === item.correctIndex) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500';
              else if (active) cls = 'border-rose-500 bg-rose-500/15 text-rose-500';
            } else if (active) {
              cls = 'border-rose-500 bg-rose-500/15 text-rose-500';
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() => !checked && setSelected(i)}
                className={`text-left px-3 py-2 rounded-xl border text-xs sm:text-sm transition cursor-pointer ${cls}`}
              >
                {String.fromCharCode(65 + i)}. <MathMarkdown content={opt} inline />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={selected === null || checked}
            onClick={() => setChecked(true)}
            className="px-4 py-1.5 rounded-xl tsa-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Kiểm tra nhanh
          </button>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => (i + 1) % BLITZ_CASES.length);
              setSelected(null);
              setChecked(false);
              setSeconds(45);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Bảng dữ liệu khác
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
            {selected === item.correctIndex ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
            <MathMarkdown content={item.explanation} inline />
          </div>
        )}
      </div>
    </div>
  );
}
