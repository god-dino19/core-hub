import { useEffect, useRef, useState } from 'react';
import { Magnet, Atom, Play, Pause, RotateCcw } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

/**
 * Cảm ứng điện từ & Phóng xạ (phys-em-nuclear-lab):
 * - Chế độ 1: Kéo thanh nam châm 3D qua cuộn dây quan sát chiều dòng điện cảm ứng (Định luật Lenz) & kim điện kế
 * - Chế độ 2: Mô phỏng đường cong phân rã phóng xạ N(t) = N0 * 2^(-t/T) theo từng chu kì bán rã
 */
export default function PhysicsEmNuclearLab() {
  const [mode, setMode] = useState('em'); // 'em' | 'nuclear'

  // EM induction state
  const [magnetPos, setMagnetPos] = useState(-110); // -140 .. +140 relative to coil center
  const [northRight, setNorthRight] = useState(true); // N facing coil on right
  const [autoOscillate, setAutoOscillate] = useState(false);
  const [emfValue, setEmfValue] = useState(0);

  const prevPosRef = useRef(-110);
  const oscTimeRef = useRef(0);

  // Nuclear decay state
  const [halfLife, setHalfLife] = useState(8); // days (e.g. I-131 = 8 days)
  const [elapsedT, setElapsedT] = useState(0); // days (0 .. 4*T)
  const [decayRunning, setDecayRunning] = useState(false);

  // Compute induced EMF when magnetPos changes
  useEffect(() => {
    if (!autoOscillate) {
      const dx = magnetPos - prevPosRef.current;
      prevPosRef.current = magnetPos;
      // Magnetic flux ~ exp(-(x/55)^2) -> derivative ~ -x * exp(-(x/55)^2)
      const polarity = northRight ? 1 : -1;
      const dPhiDx = -polarity * (magnetPos / 55) * Math.exp(-((magnetPos / 55) ** 2));
      const rawEmf = Math.max(-10, Math.min(10, -dPhiDx * dx * 1.4));
      setEmfValue(rawEmf);
      const timer = setTimeout(() => setEmfValue((v) => v * 0.25), 140);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [magnetPos, northRight, autoOscillate]);

  // Auto-oscillation loop for magnet
  useEffect(() => {
    if (!autoOscillate || mode !== 'em') return undefined;
    let rafId = 0;
    let last = performance.now();

    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      oscTimeRef.current += dt * 2.4;
      const pos = 115 * Math.sin(oscTimeRef.current);
      const vel = 115 * 2.4 * Math.cos(oscTimeRef.current);
      const polarity = northRight ? 1 : -1;
      const dPhiDx = -polarity * (pos / 55) * Math.exp(-((pos / 55) ** 2));
      const emf = Math.max(-10, Math.min(10, -dPhiDx * vel * 0.06));
      setMagnetPos(pos);
      setEmfValue(emf);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoOscillate, northRight, mode]);

  // Nuclear decay timer
  useEffect(() => {
    if (!decayRunning || mode !== 'nuclear') return undefined;
    const id = setInterval(() => {
      setElapsedT((t) => {
        const next = t + halfLife * 0.06;
        if (next >= halfLife * 4) {
          setDecayRunning(false);
          return halfLife * 4;
        }
        return next;
      });
    }, 90);
    return () => clearInterval(id);
  }, [decayRunning, halfLife, mode]);

  const needleDeg = Math.max(-55, Math.min(55, emfValue * 6));
  const bulbGlow = Math.min(1, Math.abs(emfValue) / 6);

  // Nuclear stats
  const ratioN = Math.pow(2, -elapsedT / halfLife);
  const remainingCount = Math.round(100 * ratioN);
  const decayedCount = 100 - remainingCount;

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => setMode('em')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            mode === 'em' ? 'hsa-gradient text-white' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Magnet className="w-3.5 h-3.5" /> Cảm ứng điện từ (Định luật Lenz)
        </button>
        <button
          type="button"
          onClick={() => setMode('nuclear')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            mode === 'nuclear' ? 'prism-gradient text-white' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Atom className="w-3.5 h-3.5" /> Phân rã phóng xạ N(t)
        </button>
      </div>

      {mode === 'em' ? (
        <div className="space-y-4">
          {/* Controls */}
          <div className="grid sm:grid-cols-2 gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 items-center">
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                <span>Kéo thanh nam châm qua cuộn dây</span>
                <span className="font-mono text-cyan-500">x = {magnetPos.toFixed(0)} mm</span>
              </div>
              <input
                type="range"
                min="-140"
                max="140"
                step="2"
                value={magnetPos}
                onChange={(e) => {
                  setAutoOscillate(false);
                  setMagnetPos(Number(e.target.value));
                }}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </label>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setNorthRight((v) => !v)}
                className="px-3 py-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-bold cursor-pointer"
              >
                Đảo cực ({northRight ? 'S - N' : 'N - S'})
              </button>
              <button
                type="button"
                onClick={() => setAutoOscillate((a) => !a)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
              >
                {autoOscillate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {autoOscillate ? 'Dừng dao động' : 'Dao động tự động'}
              </button>
            </div>
          </div>

          {/* 3D-styled EM Induction SVG */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-900 p-4">
            <svg viewBox="0 0 560 220" className="w-full max-w-2xl mx-auto">
              <defs>
                <linearGradient id="northGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="100%" stopColor="#be123c" />
                </linearGradient>
                <linearGradient id="southGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
              </defs>

              {/* Coil back loops */}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <ellipse
                  key={`back-${i}`}
                  cx={240 + i * 16}
                  cy="125"
                  rx="8"
                  ry="42"
                  fill="none"
                  stroke="#92400e"
                  strokeWidth="4"
                />
              ))}

              {/* 3D Bar Magnet */}
              <g transform={`translate(${280 + magnetPos}, 125)`}>
                {/* Field lines */}
                <ellipse cx="0" cy="0" rx="85" ry="34" fill="none" stroke="rgba(56,189,248,0.22)" strokeDasharray="4 4" />
                <ellipse cx="0" cy="0" rx="108" ry="52" fill="none" stroke="rgba(56,189,248,0.14)" strokeDasharray="4 4" />

                {/* Left half */}
                <rect
                  x="-55"
                  y="-16"
                  width="55"
                  height="32"
                  rx="4"
                  fill={northRight ? 'url(#southGrad)' : 'url(#northGrad)'}
                />
                {/* Right half */}
                <rect
                  x="0"
                  y="-16"
                  width="55"
                  height="32"
                  rx="4"
                  fill={northRight ? 'url(#northGrad)' : 'url(#southGrad)'}
                />
                <text x="-28" y="5" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="bold">
                  {northRight ? 'S' : 'N'}
                </text>
                <text x="28" y="5" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="bold">
                  {northRight ? 'N' : 'S'}
                </text>
              </g>

              {/* Coil front loops */}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path
                  key={`front-${i}`}
                  d={`M ${240 + i * 16} 83 A 8 42 0 0 1 ${240 + i * 16} 167`}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="4.5"
                />
              ))}

              {/* Wires to Galvanometer & Bulb */}
              <polyline points="240,167 240,195 430,195 430,140" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
              <polyline points="320,167 320,185 480,185 480,140" fill="none" stroke="#f59e0b" strokeWidth="2.5" />

              {/* Galvanometer */}
              <circle cx="430" cy="105" r="34" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
              <text x="430" y="128" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                G (mV)
              </text>
              <line
                x1="430"
                y1="112"
                x2={430 + 24 * Math.sin((needleDeg * Math.PI) / 180)}
                y2={112 - 24 * Math.cos((needleDeg * Math.PI) / 180)}
                stroke={Math.abs(emfValue) > 0.3 ? '#f43f5e' : '#38bdf8'}
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Glowing Bulb */}
              <circle
                cx="480"
                cy="105"
                r="16"
                fill={`rgba(250, 204, 21, ${0.12 + bulbGlow * 0.85})`}
                stroke="#fde047"
                strokeWidth="2"
              />

              {/* Live EMF text */}
              <text x="455" y="45" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="bold" fontFamily="monospace">
                e_c ≈ {emfValue.toFixed(2)} V
              </text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Nuclear controls */}
          <div className="grid sm:grid-cols-2 gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4">
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                <span>Chu kì bán rã T</span>
                <span className="font-mono text-cyan-500">{halfLife} ngày</span>
              </div>
              <input
                type="range"
                min="2"
                max="20"
                step="1"
                value={halfLife}
                onChange={(e) => {
                  const nextT = Number(e.target.value);
                  setHalfLife(nextT);
                  setElapsedT(0);
                }}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </label>

            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                <span>Thời gian t</span>
                <span className="font-mono text-violet-400">
                  {elapsedT.toFixed(1)} ngày ({(elapsedT / halfLife).toFixed(2)}T)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={halfLife * 4}
                step={halfLife * 0.05}
                value={elapsedT}
                onChange={(e) => {
                  setDecayRunning(false);
                  setElapsedT(Number(e.target.value));
                }}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDecayRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
              >
                {decayRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {decayRunning ? 'Tạm dừng' : 'Chạy phân rã'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDecayRunning(false);
                  setElapsedT(0);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> t = 0
              </button>
            </div>

            <div className="flex gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
                Còn lại N = {remainingCount}%
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300">
                Đã phân rã ΔN = {decayedCount}%
              </span>
            </div>
          </div>

          {/* Nuclei grid + Decay curve */}
          <div className="grid lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-900 p-4 flex flex-col items-center justify-center">
              <div className="text-[11px] font-mono text-slate-400 mb-2">
                100 hạt nhân mẫu (Xanh: Mẹ • Đỏ: Con)
              </div>
              <div className="grid grid-cols-10 gap-1.5">
                {Array.from({ length: 100 }, (_, i) => {
                  // Deterministic pseudo-random threshold per cell so it's smooth & monotonic
                  const order = ((i * 37 + 13) % 100);
                  const isRemaining = order < remainingCount;
                  return (
                    <div
                      key={i}
                      className={`w-3.5 h-3.5 rounded-full transition-colors duration-200 ${
                        isRemaining ? 'bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.5)]' : 'bg-rose-500/60'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-900 p-4">
              <svg viewBox="0 0 380 190" className="w-full">
                <line x1="40" y1="155" x2="360" y2="155" stroke="#64748b" strokeWidth="1.5" />
                <line x1="40" y1="15" x2="40" y2="155" stroke="#64748b" strokeWidth="1.5" />

                {/* Half-life vertical markers T, 2T, 3T, 4T */}
                {[1, 2, 3, 4].map((k) => {
                  const kx = 40 + (k / 4) * 305;
                  return (
                    <g key={k}>
                      <line x1={kx} y1="20" x2={kx} y2="155" stroke="rgba(148,163,184,0.22)" strokeDasharray="4 4" />
                      <text x={kx} y="170" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                        {k}T
                      </text>
                    </g>
                  );
                })}

                {/* N(t) curve */}
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  points={Array.from({ length: 50 }, (_, idx) => {
                    const u = (idx / 49) * 4;
                    const px = 40 + (u / 4) * 305;
                    const py = 155 - Math.pow(2, -u) * 125;
                    return `${px.toFixed(1)},${py.toFixed(1)}`;
                  }).join(' ')}
                />

                {/* Current point */}
                <circle
                  cx={40 + (elapsedT / (halfLife * 4)) * 305}
                  cy={155 - ratioN * 125}
                  r="5.5"
                  fill="#f43f5e"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text x="12" y="34" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  N₀
                </text>
              </svg>
            </div>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-400">
            <MathMarkdown
              content="Quy luật phân rã: $N(t) = N_0 \\cdot 2^{-t/T}$. Sau mỗi chu kì $T$, số hạt nhân mẹ giảm đi một nửa."
              inline
            />
          </div>
        </div>
      )}
    </div>
  );
}
