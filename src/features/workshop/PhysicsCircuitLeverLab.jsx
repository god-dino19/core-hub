import { useState } from 'react';
import { Gauge, Scale } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

/**
 * Mạch điện thực hành & Thí nghiệm Đòn bẩy Moment (phys-circuit-lever-lab):
 * - Chế độ (a): Mạch điện nguồn (E, r), biến trở R, Ampe kế & Vôn kế kim ảo + đồ thị P(R)
 * - Chế độ (b): Thí nghiệm Đòn bẩy có thước chia vạch 0.1 - 0.9 m tìm vị trí cân bằng TSA
 */
export default function PhysicsCircuitLeverLab() {
  const [mode, setMode] = useState('circuit'); // 'circuit' | 'lever'

  // Circuit state
  const [emf, setEmf] = useState(12); // V
  const [rInternal, setRInternal] = useState(2); // Ohm
  const [rLoad, setRLoad] = useState(4); // Ohm

  // Lever state (ruler 0.1 .. 0.9 m, pivot at 0.5 m)
  const [massLeft, setMassLeft] = useState(4); // kg
  const [posLeft, setPosLeft] = useState(0.2); // m (0.1 .. 0.45)
  const [massRight, setMassRight] = useState(2); // kg
  const [posRight, setPosRight] = useState(0.8); // m (0.55 .. 0.9)

  // Circuit calculations
  const currentI = emf / (rLoad + rInternal);
  const voltageU = currentI * rLoad;
  const powerP = currentI * currentI * rLoad;
  const powerMax = (emf * emf) / (4 * rInternal);
  const efficiency = (rLoad / (rLoad + rInternal)) * 100;

  // Needle angles (-60 to +60 deg)
  const iMaxScale = emf / rInternal;
  const ammeterAngle = -60 + Math.min(1, currentI / Math.max(0.1, iMaxScale)) * 120;
  const voltmeterAngle = -60 + Math.min(1, voltageU / Math.max(0.1, emf)) * 120;

  // Lever calculations (g = 10 m/s^2, pivot at 0.50 m)
  const g = 10;
  const dLeft = 0.5 - posLeft;
  const dRight = posRight - 0.5;
  const torqueLeft = massLeft * g * dLeft;
  const torqueRight = massRight * g * dRight;
  const torqueDiff = torqueRight - torqueLeft;
  const isBalanced = Math.abs(torqueDiff) < 0.15;
  const tiltDeg = Math.max(-16, Math.min(16, torqueDiff * 1.4));

  return (
    <div className="space-y-4">
      {/* Mode tabs */}
      <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => setMode('circuit')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            mode === 'circuit'
              ? 'hsa-gradient text-white'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Gauge className="w-3.5 h-3.5" /> Mạch điện thực hành (E, r)
        </button>
        <button
          type="button"
          onClick={() => setMode('lever')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            mode === 'lever'
              ? 'tsa-gradient text-white'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Scale className="w-3.5 h-3.5" /> Thí nghiệm Đòn bẩy Moment (TSA)
        </button>
      </div>

      {mode === 'circuit' ? (
        <div className="space-y-4">
          {/* Sliders */}
          <div className="grid sm:grid-cols-3 gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4">
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                <span>Suất điện động E</span>
                <span className="font-mono text-cyan-500">{emf} V</span>
              </div>
              <input
                type="range"
                min="3"
                max="24"
                step="1"
                value={emf}
                onChange={(e) => setEmf(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </label>

            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                <span>Điện trở trong r</span>
                <span className="font-mono text-rose-400">{rInternal} Ω</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="6"
                step="0.5"
                value={rInternal}
                onChange={(e) => setRInternal(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </label>

            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                <span>Biến trở R</span>
                <span className="font-mono text-violet-400">{rLoad.toFixed(1)} Ω</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="14"
                step="0.2"
                value={rLoad}
                onChange={(e) => setRLoad(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </label>
          </div>

          {/* SVG Circuit + Meters + P(R) graph */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-900 p-4 flex flex-col items-center justify-center">
              <svg viewBox="0 0 380 210" className="w-full max-w-md">
                {/* Circuit loop */}
                <rect
                  x="50"
                  y="35"
                  width="280"
                  height="140"
                  rx="12"
                  fill="none"
                  stroke="#64748b"
                  strokeWidth="3"
                />

                {/* Battery (left side) */}
                <rect x="35" y="85" width="30" height="40" fill="#0f172a" />
                <line x1="36" y1="98" x2="64" y2="98" stroke="#38bdf8" strokeWidth="4" />
                <line x1="43" y1="112" x2="57" y2="112" stroke="#f43f5e" strokeWidth="3" />
                <text x="16" y="108" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
                  E, r
                </text>

                {/* Variable Resistor (right side) */}
                <rect x="315" y="75" width="30" height="60" fill="#0f172a" />
                <rect x="321" y="80" width="18" height="50" rx="3" fill="#8b5cf6" fillOpacity="0.25" stroke="#a78bfa" strokeWidth="2.5" />
                <line x1="312" y1="125" x2="348" y2="85" stroke="#34d399" strokeWidth="2" />
                <text x="346" y="109" fill="#c4b5fd" fontSize="11" fontFamily="monospace">
                  R
                </text>

                {/* Ammeter dial (top) */}
                <circle cx="190" cy="35" r="24" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
                <text x="190" y="50" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  A
                </text>
                <line
                  x1="190"
                  y1="38"
                  x2={190 + 16 * Math.sin((ammeterAngle * Math.PI) / 180)}
                  y2={38 - 16 * Math.cos((ammeterAngle * Math.PI) / 180)}
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Voltmeter dial (bottom) */}
                <circle cx="190" cy="175" r="24" fill="#1e293b" stroke="#34d399" strokeWidth="2.5" />
                <text x="190" y="190" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  V
                </text>
                <line
                  x1="190"
                  y1="178"
                  x2={190 + 16 * Math.sin((voltmeterAngle * Math.PI) / 180)}
                  y2={178 - 16 * Math.cos((voltmeterAngle * Math.PI) / 180)}
                  stroke="#34d399"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Readouts inside loop */}
                <text x="190" y="96" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold" fontFamily="monospace">
                  I = {currentI.toFixed(2)} A
                </text>
                <text x="190" y="116" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="bold" fontFamily="monospace">
                  U = {voltageU.toFixed(2)} V
                </text>
                <text x="190" y="136" textAnchor="middle" fill="#fbbf24" fontSize="12" fontFamily="monospace">
                  P = {powerP.toFixed(2)} W • H = {efficiency.toFixed(0)}%
                </text>
              </svg>
            </div>

            {/* P(R) curve */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-900 p-4 space-y-2">
              <div className="text-xs font-mono text-slate-300 flex justify-between">
                <span>Đồ thị Công suất mạch ngoài P(R)</span>
                <span className="text-amber-400">Pmax = {powerMax.toFixed(2)} W tại R = r</span>
              </div>
              <svg viewBox="0 0 360 175" className="w-full">
                <line x1="36" y1="145" x2="340" y2="145" stroke="#64748b" strokeWidth="1.5" />
                <line x1="36" y1="15" x2="36" y2="145" stroke="#64748b" strokeWidth="1.5" />

                {/* P(R) polyline */}
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  points={Array.from({ length: 60 }, (_, idx) => {
                    const rVal = 0.2 + (idx / 59) * 13.8;
                    const pVal = ((emf * emf * rVal) / ((rVal + rInternal) ** 2)) / powerMax;
                    const px = 36 + (rVal / 14) * 295;
                    const py = 145 - pVal * 115;
                    return `${px.toFixed(1)},${py.toFixed(1)}`;
                  }).join(' ')}
                />

                {/* Max point R = r */}
                <circle
                  cx={36 + (rInternal / 14) * 295}
                  cy={145 - 115}
                  r="4"
                  fill="#fbbf24"
                />

                {/* Current R point */}
                <circle
                  cx={36 + (rLoad / 14) * 295}
                  cy={145 - (powerP / powerMax) * 115}
                  r="5.5"
                  fill="#f43f5e"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text x="330" y="160" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  R(Ω)
                </text>
                <text x="12" y="22" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  P
                </text>
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Lever controls */}
          <div className="grid sm:grid-cols-2 gap-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4">
            <div className="space-y-2 text-xs">
              <div className="font-bold text-cyan-600 dark:text-cyan-300">Quả nặng bên trái (m₁)</div>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Khối lượng m₁</span>
                  <span className="font-mono">{massLeft} kg</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="1"
                  value={massLeft}
                  onChange={(e) => setMassLeft(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Vị trí đặt trên thước</span>
                  <span className="font-mono">{posLeft.toFixed(2)} m (d₁ = {dLeft.toFixed(2)} m)</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.45"
                  step="0.05"
                  value={posLeft}
                  onChange={(e) => setPosLeft(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </label>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-bold text-rose-600 dark:text-rose-300">Quả nặng bên phải (m₂)</div>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Khối lượng m₂</span>
                  <span className="font-mono">{massRight} kg</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="1"
                  value={massRight}
                  onChange={(e) => setMassRight(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Vị trí đặt trên thước</span>
                  <span className="font-mono">{posRight.toFixed(2)} m (d₂ = {dRight.toFixed(2)} m)</span>
                </div>
                <input
                  type="range"
                  min="0.55"
                  max="0.9"
                  step="0.05"
                  value={posRight}
                  onChange={(e) => setPosRight(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Lever SVG */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-900 p-4">
            <svg viewBox="0 0 520 210" className="w-full max-w-2xl mx-auto">
              {/* Pivot triangle at x=260, y=130 */}
              <polygon points="242,175 278,175 260,132" fill="#64748b" />
              <text x="260" y="192" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                Trục quay O (0.50 m)
              </text>

              {/* Rotating ruler group */}
              <g transform={`translate(260,126) rotate(${tiltDeg})`}>
                {/* Ruler bar from 0.1m (-180px) to 0.9m (+180px) */}
                <rect
                  x="-200"
                  y="-7"
                  width="400"
                  height="14"
                  rx="4"
                  fill={isBalanced ? '#10b981' : '#e2e8f0'}
                />
                {/* Ticks 0.1 .. 0.9 */}
                {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((v) => {
                  const tx = (v - 0.5) * 450;
                  return (
                    <g key={v}>
                      <line x1={tx} y1="-7" x2={tx} y2="2" stroke="#0f172a" strokeWidth="1.5" />
                      <text x={tx} y="-12" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
                        {v.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Left weight */}
                <g transform={`translate(${(posLeft - 0.5) * 450}, 7)`}>
                  <line x1="0" y1="0" x2="0" y2="24" stroke="#38bdf8" strokeWidth="2" />
                  <rect x="-18" y="24" width="36" height="28" rx="5" fill="#0ea5e9" />
                  <text x="0" y="42" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    {massLeft}kg
                  </text>
                </g>

                {/* Right weight */}
                <g transform={`translate(${(posRight - 0.5) * 450}, 7)`}>
                  <line x1="0" y1="0" x2="0" y2="24" stroke="#f43f5e" strokeWidth="2" />
                  <rect x="-18" y="24" width="36" height="28" rx="5" fill="#f43f5e" />
                  <text x="0" y="42" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    {massRight}kg
                  </text>
                </g>
              </g>
            </svg>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs font-mono">
              <span className="px-3 py-1 rounded-lg bg-cyan-500/15 text-cyan-300">
                M_trái = {torqueLeft.toFixed(1)} N·m
              </span>
              <span className="px-3 py-1 rounded-lg bg-rose-500/15 text-rose-300">
                M_phải = {torqueRight.toFixed(1)} N·m
              </span>
              <span
                className={`px-3 py-1 rounded-lg font-bold ${
                  isBalanced ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {isBalanced ? 'ĐÒN BẨY CÂN BẰNG!' : torqueDiff > 0 ? 'Nghiêng phải' : 'Nghiêng trái'}
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-400">
            <MathMarkdown
              content="Quy tắc moment: $\\sum M_{\\text{trái}} = \\sum M_{\\text{phải}} \\iff P_1 d_1 = P_2 d_2$."
              inline
            />
          </div>
        </div>
      )}
    </div>
  );
}
