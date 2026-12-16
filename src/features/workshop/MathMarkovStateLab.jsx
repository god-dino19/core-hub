import { useState, useEffect, useMemo } from 'react';
import { Play, Pause, RotateCcw, StepForward, Zap } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

const PROBLEMS = [
  {
    id: 'ball',
    label: '1. Truyền bóng A–B–C',
    nodes: [
      { id: 'A', label: 'A', x: 180, y: 40 },
      { id: 'B', label: 'B', x: 75, y: 195 },
      { id: 'C', label: 'C', x: 285, y: 195 },
    ],
    edges: [
      { from: 0, to: 1, w: '0.5' },
      { from: 0, to: 2, w: '0.5' },
      { from: 1, to: 0, w: '0.5' },
      { from: 1, to: 2, w: '0.5' },
      { from: 2, to: 0, w: '0.5' },
      { from: 2, to: 1, w: '0.5' },
    ],
    init: [1, 0, 0],
    stepMatrix: () => [
      [0, 0.5, 0.5],
      [0.5, 0, 0.5],
      [0.5, 0.5, 0],
    ],
    formula:
      '$$P_{n+1}(A) = \\frac{1}{2}(1 - P_n(A)) = -\\frac{1}{2}P_n(A) + \\frac{1}{2} \\quad\\Rightarrow\\quad P_n(A) = \\frac{1}{3} + \\frac{2}{3}\\left(-\\frac{1}{2}\\right)^n$$',
  },
  {
    id: 'square',
    label: '2. Hình vuông A–B–C–D',
    nodes: [
      { id: 'A', label: 'A', x: 90, y: 45 },
      { id: 'B', label: 'B', x: 270, y: 45 },
      { id: 'C', label: 'C', x: 270, y: 190 },
      { id: 'D', label: 'D', x: 90, y: 190 },
    ],
    edges: [
      { from: 0, to: 1, w: '0.5' },
      { from: 0, to: 3, w: '0.5' },
      { from: 1, to: 2, w: '0.5' },
      { from: 2, to: 3, w: '0.5' },
    ],
    init: [1, 0, 0, 0],
    stepMatrix: () => [
      [0, 0.5, 0, 0.5],
      [0.5, 0, 0.5, 0],
      [0, 0.5, 0, 0.5],
      [0.5, 0, 0.5, 0],
    ],
    formula:
      '$$P_{2k}(A) = P_{2k}(C) = \\frac{1}{2}, \\qquad P_{2k+1}(B) = P_{2k+1}(D) = \\frac{1}{2}$$',
  },
  {
    id: 'two_state',
    label: '3. Hệ 2 trạng thái (p, q)',
    nodes: [
      { id: 'S1', label: 'S₁', x: 95, y: 120 },
      { id: 'S2', label: 'S₂', x: 265, y: 120 },
    ],
    edges: [
      { from: 0, to: 1, w: 'p' },
      { from: 1, to: 0, w: 'q' },
    ],
    init: [1, 0],
    stepMatrix: (p, q) => [
      [1 - p, q],
      [p, 1 - q],
    ],
    formula: null,
  },
];

function multiplyMatVec(M, v) {
  return M.map((row) => row.reduce((sum, val, idx) => sum + val * v[idx], 0));
}

export default function MathMarkovStateLab() {
  const [probId, setProbId] = useState('ball');
  const [stepN, setStepN] = useState(0);
  const [running, setRunning] = useState(false);
  const [pVal, setPVal] = useState(0.3);
  const [qVal, setQVal] = useState(0.5);

  const problem = PROBLEMS.find((p) => p.id === probId) || PROBLEMS[0];

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => {
      setStepN((prev) => {
        if (prev >= 12) {
          setRunning(false);
          return 12;
        }
        return prev + 1;
      });
    }, 650);
    return () => clearInterval(t);
  }, [running]);

  const history = useMemo(() => {
    const M = problem.stepMatrix(pVal, qVal);
    const states = [problem.init];
    for (let i = 1; i <= 12; i += 1) {
      states.push(multiplyMatVec(M, states[i - 1]));
    }
    return states;
  }, [problem, pVal, qVal]);

  const currentVec = history[stepN] || problem.init;
  const twoStateFormula = `$$P_{n+1}(S_1) = (1 - ${pVal} - ${qVal})P_n(S_1) + ${qVal} \\quad\\Rightarrow\\quad P_\\infty(S_1) = \\frac{q}{p+q} = ${(
    qVal / (pVal + qVal)
  ).toFixed(4)}$$`;

  const switchProblem = (id) => {
    setProbId(id);
    setStepN(0);
    setRunning(false);
  };

  return (
    <div className="space-y-4">
      {/* Thử thách nhanh 30s */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
        <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong>Thử thách nhanh 30s:</strong> Bấm <strong>Tự chạy</strong> ở bài toán Truyền bóng A–B–C và quan sát vì sao sau 6–8 lượt chuyền, xác suất tại A hội tụ cực nhanh về{' '}
          <code>33.3%</code> (<code>1/3</code>)!
        </div>
      </div>

      {/* Problem Tabs */}
      <div className="flex flex-wrap gap-2">
        {PROBLEMS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => switchProblem(p.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
              probId === p.id
                ? 'bg-[#8B5CF6] text-white border-transparent'
                : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {probId === 'two_state' && (
        <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono">
              <span>p = P(S₁ → S₂)</span>
              <strong className="text-cyan-500">{pVal}</strong>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.95}
              step={0.05}
              value={pVal}
              onChange={(e) => setPVal(Number(e.target.value))}
              className="w-full slider-cyan bg-zinc-200 dark:bg-white/10"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono">
              <span>q = P(S₂ → S₁)</span>
              <strong className="text-rose-500">{qVal}</strong>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.95}
              step={0.05}
              value={qVal}
              onChange={(e) => setQVal(Number(e.target.value))}
              className="w-full slider-coral bg-zinc-200 dark:bg-white/10"
            />
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStepN((s) => Math.min(12, s + 1))}
            disabled={stepN >= 12}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8B5CF6] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" /> Bước +1
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#06B6D4] text-white text-xs font-bold cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Tạm dừng' : 'Tự chạy'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setStepN(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-300">
          Bước n = {stepN} / 12
        </div>
      </div>

      {/* SVG State Graph + Convergence Bar Chart */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] p-4">
          <div className="text-xs font-mono font-bold text-zinc-500 dark:text-[#8B949E] mb-2">
            Sơ đồ trạng thái &amp; Phân bổ xác suất tại n = {stepN}
          </div>
          <svg viewBox="0 0 360 235" className="w-full h-56">
            <defs>
              <marker id="mk-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#8B949E" />
              </marker>
            </defs>

            {problem.edges.map((ed, idx) => {
              const n1 = problem.nodes[ed.from];
              const n2 = problem.nodes[ed.to];
              const mx = (n1.x + n2.x) / 2;
              const my = (n1.y + n2.y) / 2;
              return (
                <g key={idx}>
                  <line
                    x1={n1.x}
                    y1={n1.y}
                    x2={n2.x}
                    y2={n2.y}
                    stroke="#8B949E"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    markerEnd="url(#mk-arrow)"
                  />
                  <text
                    x={mx}
                    y={my - 5}
                    textAnchor="middle"
                    className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[10px]"
                  >
                    {ed.w === 'p' ? pVal : ed.w === 'q' ? qVal : ed.w}
                  </text>
                </g>
              );
            })}

            {problem.nodes.map((nd, idx) => {
              const prob = currentVec[idx] || 0;
              const pct = (prob * 100).toFixed(1);
              return (
                <g key={nd.id}>
                  <circle
                    cx={nd.x}
                    cy={nd.y}
                    r="28"
                    fill="#121620"
                    stroke={idx === 0 ? '#8B5CF6' : '#06B6D4'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={nd.x}
                    y={nd.y - 3}
                    textAnchor="middle"
                    className="fill-white font-bold text-xs"
                  >
                    {nd.label}
                  </text>
                  <text
                    x={nd.x}
                    y={nd.y + 13}
                    textAnchor="middle"
                    className="fill-cyan-300 font-mono text-[11px] font-bold"
                  >
                    {pct}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Convergence Chart for Node 0 (A or S1) */}
        <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] p-4 flex flex-col justify-between">
          <div className="text-xs font-mono font-bold text-zinc-500 dark:text-[#8B949E]">
            Biểu đồ hội tụ Pₙ({problem.nodes[0].label}) từ n = 0 → 12
          </div>
          <div className="h-44 flex items-end gap-1.5 pt-6">
            {history.map((vec, idx) => {
              const val = vec[0] || 0;
              const active = idx === stepN;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStepN(idx)}
                  className="flex-1 flex flex-col items-center gap-1 cursor-pointer group"
                >
                  <span className="text-[9px] font-mono text-zinc-500 dark:text-[#8B949E]">
                    {(val * 100).toFixed(0)}
                  </span>
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      active
                        ? 'bg-[#8B5CF6]'
                        : idx < stepN
                          ? 'bg-cyan-500/60'
                          : 'bg-zinc-200 dark:bg-white/10'
                    }`}
                    style={{ height: `${Math.max(4, val * 120)}px` }}
                  />
                  <span className="text-[10px] font-mono text-zinc-500">{idx}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Formula Box */}
      <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] p-4 overflow-x-auto">
        <div className="text-[11px] font-mono font-bold text-violet-500 uppercase mb-1">
          Công thức truy hồi &amp; Công thức tổng quát
        </div>
        <MathMarkdown content={problem.formula || twoStateFormula} />
      </div>
    </div>
  );
}
