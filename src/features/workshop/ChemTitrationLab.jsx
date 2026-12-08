import { useMemo, useState } from 'react';
import { Droplets, RotateCcw } from 'lucide-react';

const V_ACID = 25; // mL HCl 0.1 M
const C_ACID = 0.1;
const C_BASE = 0.1;

function computePh(vBase) {
  const nH = V_ACID * C_ACID;
  const nOH = vBase * C_BASE;
  const totalV = V_ACID + vBase;
  const diff = nH - nOH;
  if (Math.abs(diff) < 1e-6) return 7.0;
  if (diff > 0) {
    return -Math.log10(diff / totalV);
  }
  const pOH = -Math.log10(-diff / totalV);
  return 14 - pOH;
}

export default function ChemTitrationLab() {
  const [vBase, setVBase] = useState(0);
  const [indicator, setIndicator] = useState('phenolphthalein');

  const ph = useMemo(() => computePh(vBase), [vBase]);

  const flaskColor = useMemo(() => {
    if (indicator === 'phenolphthalein') {
      if (ph < 8.0) return 'rgba(226, 232, 240, 0.25)';
      if (ph < 9.5) return 'rgba(244, 114, 182, 0.45)';
      return 'rgba(219, 39, 119, 0.72)';
    }
    // Litmus
    if (ph < 5.5) return 'rgba(244, 63, 94, 0.55)';
    if (ph <= 8.0) return 'rgba(168, 85, 247, 0.55)';
    return 'rgba(59, 130, 246, 0.6)';
  }, [ph, indicator]);

  const curvePoints = useMemo(() => {
    const pts = [];
    for (let v = 0; v <= 40; v += 0.5) {
      const yPh = computePh(v);
      const sx = 35 + (v / 40) * 235;
      const sy = 165 - (yPh / 14) * 140;
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const curX = 35 + (vBase / 40) * 235;
  const curY = 165 - (ph / 14) * 140;
  const buretteLiquidH = Math.max(10, 120 - (vBase / 40) * 105);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'phenolphthalein', label: 'Phenolphthalein (Hồng ở pH ≥ 8.2)' },
            { id: 'litmus', label: 'Quỳ tím (Đỏ → Tím → Xanh)' },
          ].map((ind) => (
            <button
              key={ind.id}
              type="button"
              onClick={() => setIndicator(ind.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                indicator === ind.id
                  ? 'prism-gradient text-white'
                  : 'border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              {ind.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setVBase(0)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-500 hover:text-violet-400 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Làm lại
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-center">
        {/* Apparatus SVG */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-3">
          <svg viewBox="0 0 300 280" className="w-full h-auto">
            {/* Stand */}
            <rect x={45} y={245} width={170} height={10} rx={3} fill="#334155" />
            <rect x={60} y={20} width={8} height={225} fill="#475569" />
            <rect x={68} y={55} width={65} height={6} fill="#64748b" />

            {/* Burette */}
            <rect x={125} y={20} width={16} height={130} rx={3} fill="rgba(148,163,184,0.15)" stroke="#94a3b8" strokeWidth={1.5} />
            <rect
              x={126.5}
              y={148 - buretteLiquidH}
              width={13}
              height={buretteLiquidH}
              fill="rgba(34, 211, 238, 0.45)"
            />
            {/* Burette ticks */}
            {[0, 10, 20, 30, 40].map((v) => (
              <line key={v} x1={125} y1={35 + (v / 40) * 105} x2={131} y2={35 + (v / 40) * 105} stroke="#cbd5e1" strokeWidth={1} />
            ))}
            {/* Stopcock */}
            <rect x={121} y={150} width={24} height={6} rx={2} fill="#a855f7" />
            <polygon points="131,156 135,156 133,170" fill="#94a3b8" />
            <text x={148} y={40} fill="#67e8f9" fontSize="10" fontFamily="monospace">NaOH 0.1M</text>

            {/* Erlenmeyer Flask */}
            <path
              d="M120 175 L146 175 L168 232 Q170 238 162 238 L104 238 Q96 238 98 232 Z"
              fill={flaskColor}
              stroke="#cbd5e1"
              strokeWidth={1.8}
            />
            {/* Magnetic stir bar */}
            <rect x={125} y={231} width={16} height={4} rx={2} fill="#f8fafc" />
            <text x={176} y={215} fill="#e2e8f0" fontSize="10" fontFamily="monospace">25mL HCl 0.1M</text>
            <text x={176} y={230} fill="#fbbf24" fontSize="11" fontWeight="bold" fontFamily="monospace">
              pH = {ph.toFixed(2)}
            </text>
          </svg>
        </div>

        {/* Titration Curve + Controls */}
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-3">
            <svg viewBox="0 0 290 190" className="w-full h-auto font-mono">
              <line x1={35} y1={20} x2={35} y2={165} stroke="#475569" strokeWidth={1.5} />
              <line x1={35} y1={165} x2={275} y2={165} stroke="#475569" strokeWidth={1.5} />
              <line x1={35} y1={165 - (7 / 14) * 140} x2={275} y2={165 - (7 / 14) * 140} stroke="#334155" strokeDasharray="4 3" />
              <text x={12} y={165 - (7 / 14) * 140 + 3} fill="#94a3b8" fontSize="9">7</text>
              <text x={12} y={28} fill="#94a3b8" fontSize="9">14</text>
              <text x={175} y={180} fill="#94a3b8" fontSize="9">V_NaOH (mL)</text>
              <polyline fill="none" stroke="#a855f7" strokeWidth={2.2} points={curvePoints} />
              <circle cx={curX} cy={curY} r={5} fill="#22d3ee" stroke="#0f172a" strokeWidth={1.5} />
            </svg>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2.5 text-xs">
            <div className="flex justify-between font-mono">
              <span>Đã nhỏ NaOH: <strong className="text-cyan-400">{vBase.toFixed(1)} mL</strong></span>
              <span className={Math.abs(vBase - 25) <= 0.6 ? 'text-pink-400 font-bold' : 'text-slate-400'}>
                {Math.abs(vBase - 25) <= 0.6 ? 'Đạt điểm tương đương!' : 'Điểm tương đương: 25.0 mL'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[0.5, 1, 5].map((step) => (
                <button
                  key={step}
                  type="button"
                  disabled={vBase >= 40}
                  onClick={() => setVBase((v) => Math.min(40, +(v + step).toFixed(1)))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl prism-gradient text-white font-bold disabled:opacity-40 cursor-pointer"
                >
                  <Droplets className="w-3.5 h-3.5" /> +{step} mL
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
