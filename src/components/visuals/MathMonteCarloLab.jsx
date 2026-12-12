import { useMemo, useState } from 'react';
import katex from 'katex';
import { Dices, Play, RotateCcw } from 'lucide-react';

function Katex({ tex, className = '' }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: false }),
    [tex]
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function MathMonteCarloLab() {
  const [mode, setMode] = useState('coin'); // 'coin' | 'dice' | 'cond'
  const [probP, setProbP] = useState(0.5);
  const [trials, setTrials] = useState(0);
  const [successes, setSuccesses] = useState(0);
  const [history, setHistory] = useState([]);
  const [diceCounts, setDiceCounts] = useState([0, 0, 0, 0, 0, 0]);

  // Conditional probability P(A|B)
  const [pA, setPA] = useState(0.4);
  const [pB, setPB] = useState(0.5);
  const [pAB, setPAB] = useState(0.25);

  const runSim = (n) => {
    if (mode === 'coin') {
      let s = successes;
      let t = trials;
      const nextHist = [...history];
      for (let i = 0; i < n; i++) {
        t += 1;
        if (Math.random() < probP) s += 1;
        if (i % Math.max(1, Math.floor(n / 20)) === 0 || i === n - 1) {
          nextHist.push({ t, freq: s / t });
        }
      }
      setTrials(t);
      setSuccesses(s);
      setHistory(nextHist.slice(-50));
    } else if (mode === 'dice') {
      const next = [...diceCounts];
      for (let i = 0; i < n; i++) {
        next[Math.floor(Math.random() * 6)] += 1;
      }
      setDiceCounts(next);
    }
  };

  const resetSim = () => {
    setTrials(0);
    setSuccesses(0);
    setHistory([]);
    setDiceCounts([0, 0, 0, 0, 0, 0]);
  };

  const totalDice = diceCounts.reduce((a, b) => a + b, 0);
  const maxIntersection = Math.min(pA, pB);
  const safePAB = Math.min(pAB, maxIntersection);
  const pAgivenB = pB > 0 ? safePAB / pB : 0;

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'coin', label: '1. Tung đồng xu & Luật số lớn' },
          { id: 'dice', label: '2. Tung xúc xắc 6 mặt' },
          { id: 'cond', label: '3. Xác suất có điều kiện P(A|B)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMode(t.id)}
            className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer ${
              mode === t.id
                ? 'prism-gradient text-white shadow-md shadow-violet-500/25'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
            }`}
          >
            <Dices className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {mode === 'coin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-white/10 p-3">
            <svg viewBox="0 0 500 200" className="w-full h-auto rounded-xl bg-[#040814]">
              <text x="16" y="20" fill="#cbd5e1" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                Tần suất thực nghiệm tiến dần về xác suất lí thuyết p = {probP.toFixed(2)}
              </text>
              <line x1="35" y1="175" x2="475" y2="175" stroke="#475569" />
              <line x1="35" y1="35" x2="35" y2="175" stroke="#475569" />
              <line
                x1="35"
                y1={175 - probP * 135}
                x2="475"
                y2={175 - probP * 135}
                stroke="#22d3ee"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              {history.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="2.4"
                  points={history
                    .map((pt, idx) => {
                      const x = 35 + (idx / (history.length - 1)) * 435;
                      const y = 175 - pt.freq * 135;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                />
              )}
            </svg>
          </div>
          <div className="lg:col-span-5 bento-card p-4 space-y-3">
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Xác suất lí thuyết p:</span>
                <span className="text-cyan-300 font-bold">{probP.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.05}
                value={probP}
                onChange={(e) => {
                  setProbP(Number(e.target.value));
                  resetSim();
                }}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {[10, 100, 1000].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => runSim(n)}
                  className="px-3 py-1.5 rounded-xl bg-violet-500/20 text-violet-200 border border-violet-400/40 font-semibold flex items-center gap-1 cursor-pointer hover:bg-violet-500/30"
                >
                  <Play className="w-3 h-3" /> +{n} lần
                </button>
              ))}
              <button
                type="button"
                onClick={resetSim}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Đặt lại
              </button>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 font-mono space-y-1">
              <div>Tổng số lần thử: <strong className="text-white">{trials}</strong></div>
              <div>Số lần thành công: <strong className="text-emerald-300">{successes}</strong></div>
              <div>Tần suất f = <strong className="text-amber-300">{trials ? (successes / trials).toFixed(4) : '—'}</strong></div>
            </div>
          </div>
        </div>
      )}

      {mode === 'dice' && (
        <div className="bento-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-cyan-300">Phân phối tần suất 6 mặt xúc xắc (Lí thuyết: 16.7% mỗi mặt)</span>
            <div className="flex gap-2">
              {[60, 300, 1200].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => runSim(n)}
                  className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 font-semibold cursor-pointer"
                >
                  Tung +{n}
                </button>
              ))}
              <button type="button" onClick={resetSim} className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 cursor-pointer">
                Reset
              </button>
            </div>
          </div>
          <div className="grid grid-cols-6 gap-2 pt-2">
            {diceCounts.map((cnt, idx) => {
              const pct = totalDice ? (cnt / totalDice) * 100 : 0;
              return (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-center space-y-1">
                  <div className="font-mono font-bold text-amber-300">Mặt {idx + 1}</div>
                  <div className="h-20 flex items-end justify-center">
                    <div
                      className="w-6 rounded-t bg-gradient-to-t from-violet-500 to-cyan-400 transition-all"
                      style={{ height: `${Math.min(100, pct * 3)}%` }}
                    />
                  </div>
                  <div className="font-mono text-[11px] text-white">{pct.toFixed(1)}%</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {mode === 'cond' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-6 bento-card p-4 space-y-2.5">
            <div className="font-bold text-pink-300">Điều chỉnh không gian biến cố A, B</div>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span>P(A):</span>
                <span>{pA.toFixed(2)}</span>
              </div>
              <input type="range" min={0.1} max={0.9} step={0.05} value={pA} onChange={(e) => setPA(Number(e.target.value))} className="w-full accent-pink-400" />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span>P(B):</span>
                <span>{pB.toFixed(2)}</span>
              </div>
              <input type="range" min={0.1} max={0.9} step={0.05} value={pB} onChange={(e) => setPB(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span>P(A ∩ B):</span>
                <span>{safePAB.toFixed(2)}</span>
              </div>
              <input type="range" min={0.05} max={maxIntersection} step={0.05} value={safePAB} onChange={(e) => setPAB(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          </div>
          <div className="lg:col-span-6 bento-card p-4 space-y-3 text-center">
            <Katex tex="P(A\\mid B) = \\frac{P(A \\cap B)}{P(B)}" className="text-base text-violet-300" />
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 font-mono">
              <div className="text-slate-300 text-[11px]">Xác suất A xảy ra khi biết B đã xảy ra:</div>
              <div className="text-2xl font-extrabold text-emerald-300 mt-1">{(pAgivenB * 100).toFixed(1)}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
