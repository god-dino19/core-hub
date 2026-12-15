import { useState, useMemo } from 'react';
import { Gauge } from 'lucide-react';

export default function PhysicsPvCycleLab() {
  const [v1, setV1] = useState(4); // lít
  const [v3, setV3] = useState(12); // lít
  const [p1, setP1] = useState(1); // x 10^5 Pa
  const [p2, setP2] = useState(3); // x 10^5 Pa

  const metrics = useMemo(() => {
    const dv = Math.max(1, v3 - v1);
    const dp = Math.max(0.5, p2 - p1);
    // Công A' = 0.5 * dp(10^5) * dv(10^-3) = 50 * dp * dv (J)
    const workJ = 0.5 * dp * 1e5 * dv * 1e-3;
    // Đoạn 1->2 đẳng tích (khí đơn nguyên tử): Q12 = 1.5 * V1 * dp
    const q12J = 1.5 * (v1 * 1e-3) * (dp * 1e5);
    // Đoạn thẳng 2->3: p(V) = p2 - k*(V - V1), k = dp/dv
    // Đổi chiều thu -> tỏa khi dQ = 0 => V0 = 5/8 * (V1 + p2/k) = 5/8 * (V1 + p2 * dv / dp)
    const v0Raw = (5 / 8) * (v1 + (p2 * dv) / dp);
    const v0Clamped = Math.max(v1, Math.min(v3, v0Raw));
    const hasReversal = v0Raw > v1 && v0Raw < v3;

    // Tích phân Q23+ = \int_{V1}^{v0Clamped} (1.5*p2 + 1.5*k*V1 - 4*k*V) dV (quy đổi x 100 J)
    // Với p (10^5 Pa) và V (lít = 10^-3 m^3), 1 (10^5 Pa * lít) = 100 J
    const k = dp / dv;
    const pAt = (v) => p2 - k * (v - v1);
    const q23PosJ =
      100 *
      ((1.5 * (p2 + k * v1) * (v0Clamped - v1)) - 2 * k * (v0Clamped * v0Clamped - v1 * v1));
    const qInJ = q12J + Math.max(0, q23PosJ);
    const eff = qInJ > 0 ? (workJ / qInJ) * 100 : 0;

    return {
      workJ,
      q12J,
      q23PosJ: Math.max(0, q23PosJ),
      qInJ,
      eff,
      v0Raw,
      v0Clamped,
      p0: pAt(v0Clamped),
      hasReversal,
    };
  }, [v1, v3, p1, p2]);

  // Map V in [0..16] to x in [55..515], p in [0..4.5] to y in [185..25]
  const toX = (v) => 55 + (v / 16) * 460;
  const toY = (p) => 185 - (p / 4.5) * 160;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-mono font-bold text-violet-600 dark:text-violet-300">
        <Gauge className="w-4 h-4" />
        MÔ PHỎNG CHU TRÌNH p–V KHÍ ĐƠN NGUYÊN TỬ &amp; ĐIỂM ĐỔI CHIỀU V₀
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-xs">
        <label className="space-y-1">
          <div className="flex justify-between font-bold">
            <span>V₁ (lít)</span>
            <span className="font-mono text-cyan-600 dark:text-cyan-300">{v1} L</span>
          </div>
          <input
            type="range"
            min={2}
            max={6}
            step={1}
            value={v1}
            onChange={(e) => setV1(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between font-bold">
            <span>V₃ (lít)</span>
            <span className="font-mono text-cyan-600 dark:text-cyan-300">{v3} L</span>
          </div>
          <input
            type="range"
            min={8}
            max={15}
            step={1}
            value={v3}
            onChange={(e) => setV3(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between font-bold">
            <span>p₁ (10⁵ Pa)</span>
            <span className="font-mono text-rose-600 dark:text-rose-300">{p1.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.5}
            value={p1}
            onChange={(e) => setP1(Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between font-bold">
            <span>p₂ (10⁵ Pa)</span>
            <span className="font-mono text-rose-600 dark:text-rose-300">{p2.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={2.0}
            max={4.0}
            step={0.5}
            value={p2}
            onChange={(e) => setP2(Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
        </label>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-4">
        <svg viewBox="0 0 560 220" className="w-full h-auto">
          <line x1="55" y1="185" x2="525" y2="185" stroke="#64748B" strokeWidth="1.5" />
          <line x1="55" y1="185" x2="55" y2="20" stroke="#64748B" strokeWidth="1.5" />
          <text x="530" y="189" fill="#94A3B8" fontSize="10" fontWeight="bold">V (L)</text>
          <text x="48" y="14" fill="#94A3B8" fontSize="10" fontWeight="bold">p (10⁵ Pa)</text>

          {[4, 8, 12, 16].map((v) => (
            <text key={v} x={toX(v)} y="202" textAnchor="middle" fill="#64748B" fontSize="9">
              {v}
            </text>
          ))}
          {[1, 2, 3, 4].map((p) => (
            <text key={p} x="44" y={toY(p) + 3} textAnchor="end" fill="#64748B" fontSize="9">
              {p}
            </text>
          ))}

          {/* Triangle cycle */}
          <polygon
            points={`${toX(v1)},${toY(p1)} ${toX(v1)},${toY(p2)} ${toX(v3)},${toY(p1)}`}
            fill="#8B5CF6"
            fillOpacity="0.22"
            stroke="#A78BFA"
            strokeWidth="2.5"
          />

          {/* Segment 2->0 heat input highlight */}
          <line
            x1={toX(v1)}
            y1={toY(p2)}
            x2={toX(metrics.v0Clamped)}
            y2={toY(metrics.p0)}
            stroke="#06B6D4"
            strokeWidth="3.5"
          />

          {/* Vertices */}
          <circle cx={toX(v1)} cy={toY(p1)} r="4.5" fill="#F43F5E" />
          <text x={toX(v1) - 10} y={toY(p1) + 12} fill="#FDA4AF" fontSize="10" fontWeight="bold">(1)</text>

          <circle cx={toX(v1)} cy={toY(p2)} r="4.5" fill="#06B6D4" />
          <text x={toX(v1) - 12} y={toY(p2) - 6} fill="#67E8F9" fontSize="10" fontWeight="bold">(2)</text>

          <circle cx={toX(v3)} cy={toY(p1)} r="4.5" fill="#F43F5E" />
          <text x={toX(v3) + 8} y={toY(p1) + 12} fill="#FDA4AF" fontSize="10" fontWeight="bold">(3)</text>

          {metrics.hasReversal && (
            <g>
              <line
                x1={toX(metrics.v0Clamped)}
                y1={toY(metrics.p0)}
                x2={toX(metrics.v0Clamped)}
                y2="185"
                stroke="#FBBF24"
                strokeDasharray="3 3"
              />
              <circle cx={toX(metrics.v0Clamped)} cy={toY(metrics.p0)} r="5.5" fill="#FBBF24" />
              <text
                x={toX(metrics.v0Clamped) + 6}
                y={toY(metrics.p0) - 8}
                fill="#FDE68A"
                fontSize="9.5"
                fontWeight="bold"
              >
                V₀ = {metrics.v0Raw.toFixed(2)} L (δQ = 0)
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="grid sm:grid-cols-4 gap-3 text-xs">
        <div className="rounded-xl border border-slate-200 dark:border-white/10 p-3 bg-white/70 dark:bg-slate-950/60">
          <div className="text-[10px] font-mono text-slate-500">CÔNG CHU TRÌNH A&apos;</div>
          <div className="font-mono text-base font-extrabold text-violet-600 dark:text-violet-300">
            {metrics.workJ.toFixed(0)} J
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-white/10 p-3 bg-white/70 dark:bg-slate-950/60">
          <div className="text-[10px] font-mono text-slate-500">THU NHIỆT Q₁₂ + Q₂→V₀</div>
          <div className="font-mono text-base font-extrabold text-cyan-600 dark:text-cyan-300">
            {metrics.qInJ.toFixed(0)} J
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-white/10 p-3 bg-white/70 dark:bg-slate-950/60">
          <div className="text-[10px] font-mono text-slate-500">ĐIỂM ĐỔI CHIỀU V₀</div>
          <div className="font-mono text-base font-extrabold text-amber-600 dark:text-amber-300">
            {metrics.v0Raw.toFixed(2)} L
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-white/10 p-3 bg-white/70 dark:bg-slate-950/60">
          <div className="text-[10px] font-mono text-slate-500">HIỆU SUẤT CHU TRÌNH</div>
          <div className="font-mono text-base font-extrabold text-emerald-600 dark:text-emerald-300">
            {metrics.eff.toFixed(2)}%
          </div>
        </div>
      </div>
    </div>
  );
}
