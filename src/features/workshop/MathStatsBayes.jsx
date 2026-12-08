import { useMemo, useState } from 'react';
import { BarChart3, GitFork } from 'lucide-react';

const DEFAULT_GROUPS = [
  { l: 150, r: 155, n: 4 },
  { l: 155, r: 160, n: 9 },
  { l: 160, r: 165, n: 15 },
  { l: 165, r: 170, n: 8 },
  { l: 170, r: 175, n: 4 },
];

function calcQuartile(groups, N, frac) {
  const target = frac * N;
  let cum = 0;
  for (const g of groups) {
    if (cum + g.n >= target && g.n > 0) {
      return g.l + ((target - cum) / g.n) * (g.r - g.l);
    }
    cum += g.n;
  }
  return groups[groups.length - 1]?.r || 0;
}

export default function MathStatsBayes() {
  const [tab, setTab] = useState('stats');
  const [groups, setGroups] = useState(DEFAULT_GROUPS);

  // Bayes parameters
  const [pA, setPA] = useState(0.05);
  const [pBGivenA, setPBGivenA] = useState(0.95);
  const [pBGivenNotA, setPBGivenNotA] = useState(0.08);

  const stats = useMemo(() => {
    const N = groups.reduce((s, g) => s + g.n, 0);
    if (N === 0) return { N: 0, mean: 0, sd: 0, q1: 0, q2: 0, q3: 0 };
    const mean = groups.reduce((s, g) => s + ((g.l + g.r) / 2) * g.n, 0) / N;
    const variance = groups.reduce((s, g) => s + Math.pow((g.l + g.r) / 2 - mean, 2) * g.n, 0) / N;
    return {
      N,
      mean,
      sd: Math.sqrt(variance),
      q1: calcQuartile(groups, N, 0.25),
      q2: calcQuartile(groups, N, 0.5),
      q3: calcQuartile(groups, N, 0.75),
    };
  }, [groups]);

  const bayes = useMemo(() => {
    const pNotA = 1 - pA;
    const pAB = pA * pBGivenA;
    const pNotAB = pNotA * pBGivenNotA;
    const pB = pAB + pNotAB;
    const pAGivenB = pB > 0 ? pAB / pB : 0;
    return { pNotA, pAB, pNotAB, pB, pAGivenB };
  }, [pA, pBGivenA, pBGivenNotA]);

  const maxN = Math.max(1, ...groups.map((g) => g.n));
  const minX = groups[0]?.l ?? 0;
  const maxX = groups[groups.length - 1]?.r ?? 1;
  const mapX = (val) => 40 + ((val - minX) / Math.max(1, maxX - minX)) * 460;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('stats')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
            tab === 'stats'
              ? 'prism-gradient text-white'
              : 'border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" /> Thống kê ghép nhóm & Tứ phân vị
        </button>
        <button
          type="button"
          onClick={() => setTab('bayes')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
            tab === 'bayes'
              ? 'prism-gradient text-white'
              : 'border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          <GitFork className="w-3.5 h-3.5" /> Sơ đồ cây Bayes
        </button>
      </div>

      {tab === 'stats' ? (
        <div className="grid lg:grid-cols-3 gap-4 items-start">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-3">
            <svg viewBox="0 0 540 260" className="w-full h-auto">
              <line x1={40} y1={210} x2={510} y2={210} stroke="#475569" strokeWidth={1.5} />
              {groups.map((g, idx) => {
                const x1 = mapX(g.l);
                const x2 = mapX(g.r);
                const barH = (g.n / maxN) * 160;
                return (
                  <g key={idx}>
                    <rect
                      x={x1 + 2}
                      y={210 - barH}
                      width={Math.max(4, x2 - x1 - 4)}
                      height={barH}
                      rx={4}
                      fill="rgba(168, 85, 247, 0.45)"
                      stroke="#a855f7"
                      strokeWidth={1.5}
                    />
                    <text x={(x1 + x2) / 2} y={204 - barH} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
                      {g.n}
                    </text>
                    <text x={x1} y={226} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                      {g.l}
                    </text>
                  </g>
                );
              })}
              <text x={mapX(maxX)} y={226} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                {maxX}
              </text>

              {[
                { label: 'Q₁', val: stats.q1, color: '#22d3ee' },
                { label: 'Q₂ (Me)', val: stats.q2, color: '#fbbf24' },
                { label: 'Q₃', val: stats.q3, color: '#34d399' },
              ].map((m) => (
                <g key={m.label}>
                  <line x1={mapX(m.val)} y1={24} x2={mapX(m.val)} y2={210} stroke={m.color} strokeWidth={2} strokeDasharray="4 3" />
                  <text x={mapX(m.val)} y={18} textAnchor="middle" fill={m.color} fontSize="10" fontWeight="bold" fontFamily="monospace">
                    {m.label}={m.val.toFixed(1)}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-100">Nhập tần số nᵢ từng nhóm</div>
            <div className="space-y-1.5">
              {groups.map((g, i) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <span className="font-mono text-slate-500 dark:text-slate-300">
                    [{g.l}; {g.r})
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={g.n}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setGroups((prev) => prev.map((it, idx) => (idx === i ? { ...it, n: val } : it)));
                    }}
                    className="w-20 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-2 py-1 text-right font-mono font-bold text-violet-500"
                  />
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-white/10 font-mono text-[11px] space-y-1 text-slate-700 dark:text-slate-200">
              <div>Cỡ mẫu N = <strong>{stats.N}</strong> • Trung bình x̄ = <strong>{stats.mean.toFixed(2)}</strong></div>
              <div>Độ lệch chuẩn s = <strong>{stats.sd.toFixed(2)}</strong></div>
              <div className="text-amber-400">Khoảng tứ phân vị ΔQ = <strong>{(stats.q3 - stats.q1).toFixed(2)}</strong></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-4 items-start">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-3">
            <svg viewBox="0 0 540 240" className="w-full h-auto font-mono">
              {/* Root -> A, not A */}
              <line x1={40} y1={120} x2={190} y2={65} stroke="#a855f7" strokeWidth={2} />
              <line x1={40} y1={120} x2={190} y2={175} stroke="#64748b" strokeWidth={2} />
              <text x={110} y={82} fill="#d8b4fe" fontSize="11">P(A)={pA.toFixed(2)}</text>
              <text x={105} y={165} fill="#94a3b8" fontSize="11">P(Ā)={bayes.pNotA.toFixed(2)}</text>

              {/* A -> B, not B */}
              <line x1={210} y1={65} x2={370} y2={35} stroke="#22d3ee" strokeWidth={2} />
              <line x1={210} y1={65} x2={370} y2={95} stroke="#475569" strokeWidth={1.5} />
              <text x={275} y={42} fill="#67e8f9" fontSize="10">P(B|A)={pBGivenA.toFixed(2)}</text>
              <text x={380} y={39} fill="#fbbf24" fontSize="11">P(A∩B)={bayes.pAB.toFixed(4)}</text>

              {/* not A -> B, not B */}
              <line x1={210} y1={175} x2={370} y2={145} stroke="#22d3ee" strokeWidth={2} />
              <line x1={210} y1={175} x2={370} y2={205} stroke="#475569" strokeWidth={1.5} />
              <text x={270} y={152} fill="#67e8f9" fontSize="10">P(B|Ā)={pBGivenNotA.toFixed(2)}</text>
              <text x={380} y={149} fill="#fbbf24" fontSize="11">P(Ā∩B)={bayes.pNotAB.toFixed(4)}</text>

              <circle cx={40} cy={120} r={6} fill="#fff" />
              <circle cx={200} cy={65} r={12} fill="#7c3aed" />
              <text x={200} y={69} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">A</text>
              <circle cx={200} cy={175} r={12} fill="#334155" />
              <text x={200} y={179} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">Ā</text>
            </svg>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-mono"><span>P(A)</span><span className="text-violet-400 font-bold">{pA.toFixed(2)}</span></div>
              <input type="range" min={0.01} max={0.99} step={0.01} value={pA} onChange={(e) => setPA(Number(e.target.value))} className="w-full accent-violet-500" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono"><span>P(B | A)</span><span className="text-cyan-400 font-bold">{pBGivenA.toFixed(2)}</span></div>
              <input type="range" min={0} max={1} step={0.01} value={pBGivenA} onChange={(e) => setPBGivenA(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono"><span>P(B | Ā)</span><span className="text-cyan-400 font-bold">{pBGivenNotA.toFixed(2)}</span></div>
              <input type="range" min={0} max={1} step={0.01} value={pBGivenNotA} onChange={(e) => setPBGivenNotA(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <div className="pt-2 border-t border-slate-200 dark:border-white/10 font-mono text-[11px] space-y-1">
              <div>Toàn phần P(B) = <strong>{bayes.pB.toFixed(4)}</strong></div>
              <div className="text-amber-400 font-bold">
                Bayes P(A | B) = {(bayes.pAGivenB * 100).toFixed(2)}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
