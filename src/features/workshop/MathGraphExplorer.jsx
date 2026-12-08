import { useMemo, useState } from 'react';
import { SlidersHorizontal, Eye, RotateCcw } from 'lucide-react';

const MODES = [
  { id: 'quad', label: 'Bậc 2 (Parabol)', defaults: { a: 1, b: -2, c: -3, d: 0 } },
  { id: 'cubic', label: 'Bậc 3', defaults: { a: 1, b: 0, c: -3, d: 1 } },
  { id: 'rational', label: 'Phân thức (ax+b)/(cx+d)', defaults: { a: 2, b: -1, c: 1, d: -1 } },
  { id: 'exp_log', label: 'Mũ & Lôgarit', defaults: { a: 2, b: 0, c: 1, d: 0 } },
  { id: 'trig', label: 'Lượng giác a·sin(bx+c)+d', defaults: { a: 2, b: 1, c: 0, d: 0 } },
];

const W = 560;
const H = 340;
const X_MIN = -6;
const X_MAX = 6;
const Y_MIN = -5;
const Y_MAX = 5;

const toSvgX = (x) => ((x - X_MIN) / (X_MAX - X_MIN)) * W;
const toSvgY = (y) => H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H;

export default function MathGraphExplorer() {
  const [mode, setMode] = useState('cubic');
  const [params, setParams] = useState({ a: 1, b: 0, c: -3, d: 1 });
  const [showTangent, setShowTangent] = useState(true);
  const [x0, setX0] = useState(1.2);
  const [showIntegral, setShowIntegral] = useState(false);
  const [intA, setIntA] = useState(-1);
  const [intB, setIntB] = useState(2);

  const handleModeChange = (mId) => {
    const found = MODES.find((m) => m.id === mId);
    setMode(mId);
    if (found) setParams(found.defaults);
  };

  const evalFn = useMemo(() => {
    const { a, b, c, d } = params;
    return (x) => {
      if (mode === 'quad') return a * x * x + b * x + c;
      if (mode === 'cubic') return a * x * x * x + b * x * x + c * x + d;
      if (mode === 'rational') {
        const denom = c * x + d;
        if (Math.abs(denom) < 1e-4) return NaN;
        return (a * x + b) / denom;
      }
      if (mode === 'exp_log') {
        const base = Math.max(0.2, Math.abs(a) < 0.2 ? 2 : Math.abs(a));
        // c >= 0 -> exponential, c < 0 -> log
        if (c >= 0) return Math.pow(base, x) + b;
        if (x <= 0.02) return NaN;
        return Math.log(x) / Math.log(base === 1 ? 2 : base) + b;
      }
      return a * Math.sin(b * x + c) + d;
    };
  }, [mode, params]);

  const { paths, extrema, asymptotes, integralArea, tangentLine } = useMemo(() => {
    const deriv = (x) => {
      const h = 1e-4;
      const y1 = evalFn(x - h);
      const y2 = evalFn(x + h);
      if (Number.isNaN(y1) || Number.isNaN(y2)) return NaN;
      return (y2 - y1) / (2 * h);
    };
    const segs = [];
    let current = [];
    const step = 0.04;
    const pts = [];

    for (let x = X_MIN; x <= X_MAX + 1e-6; x += step) {
      const y = evalFn(x);
      pts.push({ x, y });
      if (Number.isFinite(y) && Math.abs(y) <= 16) {
        current.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      } else if (current.length > 1) {
        segs.push(current.join(' '));
        current = [];
      } else {
        current = [];
      }
    }
    if (current.length > 1) segs.push(current.join(' '));

    // Find local extrema numerically
    const ext = [];
    for (let i = 2; i < pts.length - 2; i++) {
      const yPrev = pts[i - 1].y;
      const yCurr = pts[i].y;
      const yNext = pts[i + 1].y;
      if (!Number.isFinite(yPrev) || !Number.isFinite(yCurr) || !Number.isFinite(yNext)) continue;
      if (Math.abs(yCurr) > 8) continue;
      if ((yCurr > yPrev && yCurr > yNext) || (yCurr < yPrev && yCurr < yNext)) {
        ext.push({
          x: pts[i].x,
          y: yCurr,
          type: yCurr > yPrev ? 'CĐ' : 'CT',
        });
      }
    }

    // Asymptotes for rational & exp_log
    const asym = { v: null, h: null };
    if (mode === 'rational' && Math.abs(params.c) > 1e-3) {
      asym.v = -params.d / params.c;
      asym.h = params.a / params.c;
    } else if (mode === 'exp_log') {
      if (params.c >= 0) asym.h = params.b;
      else asym.v = 0;
    }

    // Numerical integral on [lo, hi]
    const lo = Math.min(intA, intB);
    const hi = Math.max(intA, intB);
    let area = 0;
    const areaPoly = [];
    if (showIntegral && hi - lo > 0.05) {
      const n = 80;
      const dx = (hi - lo) / n;
      areaPoly.push(`${toSvgX(lo).toFixed(1)},${toSvgY(0).toFixed(1)}`);
      for (let i = 0; i <= n; i++) {
        const xi = lo + i * dx;
        const yi = evalFn(xi);
        const clampedY = Number.isFinite(yi) ? Math.max(-12, Math.min(12, yi)) : 0;
        if (i < n) {
          const yNext = evalFn(xi + dx);
          if (Number.isFinite(yi) && Number.isFinite(yNext) && Math.abs(yi) < 20 && Math.abs(yNext) < 20) {
            area += 0.5 * (yi + yNext) * dx;
          }
        }
        areaPoly.push(`${toSvgX(xi).toFixed(1)},${toSvgY(clampedY).toFixed(1)}`);
      }
      areaPoly.push(`${toSvgX(hi).toFixed(1)},${toSvgY(0).toFixed(1)}`);
    }

    // Tangent line at x0
    const y0 = evalFn(x0);
    const k0 = deriv(x0);
    let tan = null;
    if (showTangent && Number.isFinite(y0) && Number.isFinite(k0) && Math.abs(y0) < 12 && Math.abs(k0) < 20) {
      const xL = X_MIN;
      const xR = X_MAX;
      tan = {
        x0,
        y0,
        k0,
        x1: toSvgX(xL),
        y1: toSvgY(y0 + k0 * (xL - x0)),
        x2: toSvgX(xR),
        y2: toSvgY(y0 + k0 * (xR - x0)),
      };
    }

    return {
      paths: segs,
      extrema: ext.slice(0, 6),
      asymptotes: asym,
      integralArea: { value: area, poly: areaPoly.join(' ') },
      tangentLine: tan,
    };
  }, [evalFn, mode, params, showIntegral, intA, intB, showTangent, x0]);

  const formulaText = useMemo(() => {
    const { a, b, c, d } = params;
    if (mode === 'quad') return `y = ${a}x² ${b >= 0 ? '+' : '-'} ${Math.abs(b)}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}`;
    if (mode === 'cubic') return `y = ${a}x³ ${b >= 0 ? '+' : '-'} ${Math.abs(b)}x² ${c >= 0 ? '+' : '-'} ${Math.abs(c)}x ${d >= 0 ? '+' : '-'} ${Math.abs(d)}`;
    if (mode === 'rational') return `y = (${a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)}) / (${c}x ${d >= 0 ? '+' : '-'} ${Math.abs(d)})`;
    if (mode === 'exp_log') {
      const base = Math.max(0.2, Math.abs(a) < 0.2 ? 2 : Math.abs(a)).toFixed(1);
      return c >= 0 ? `y = ${base}^x ${b >= 0 ? '+' : '-'} ${Math.abs(b)}` : `y = log_${base}(x) ${b >= 0 ? '+' : '-'} ${Math.abs(b)}`;
    }
    return `y = ${a}·sin(${b}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}) ${d >= 0 ? '+' : '-'} ${Math.abs(d)}`;
  }, [mode, params]);

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleModeChange(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === m.id
                  ? 'prism-gradient text-white shadow-sm'
                  : 'border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-violet-400/50'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => handleModeChange(mode)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-500 hover:text-violet-400 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
        </button>
      </div>

      {/* Live equation + stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-100/80 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 px-4 py-2.5 text-xs font-mono">
        <span className="font-bold text-violet-600 dark:text-violet-300">{formulaText}</span>
        <div className="flex flex-wrap gap-3 text-slate-600 dark:text-slate-300">
          {tangentLine && (
            <span>
              Tiếp tuyến tại x₀={x0.toFixed(1)}: <strong>f&apos;(x₀) = {tangentLine.k0.toFixed(2)}</strong>
            </span>
          )}
          {showIntegral && (
            <span className="text-cyan-600 dark:text-cyan-300">
              ∫[{Math.min(intA, intB).toFixed(1)}; {Math.max(intA, intB).toFixed(1)}] ≈{' '}
              <strong>{integralArea.value.toFixed(2)}</strong>
            </span>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 items-start">
        {/* SVG Plot */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-2 overflow-hidden">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
            {/* Grid lines */}
            {Array.from({ length: 13 }, (_, i) => X_MIN + i).map((gx) => (
              <line
                key={`gx-${gx}`}
                x1={toSvgX(gx)}
                y1={0}
                x2={toSvgX(gx)}
                y2={H}
                stroke={gx === 0 ? '#64748b' : '#1e293b'}
                strokeWidth={gx === 0 ? 1.5 : 1}
              />
            ))}
            {Array.from({ length: 11 }, (_, i) => Y_MIN + i).map((gy) => (
              <line
                key={`gy-${gy}`}
                x1={0}
                y1={toSvgY(gy)}
                x2={W}
                y2={toSvgY(gy)}
                stroke={gy === 0 ? '#64748b' : '#1e293b'}
                strokeWidth={gy === 0 ? 1.5 : 1}
              />
            ))}

            {/* Asymptotes */}
            {asymptotes.v !== null && asymptotes.v >= X_MIN && asymptotes.v <= X_MAX && (
              <line
                x1={toSvgX(asymptotes.v)}
                y1={0}
                x2={toSvgX(asymptotes.v)}
                y2={H}
                stroke="#f43f5e"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
            )}
            {asymptotes.h !== null && asymptotes.h >= Y_MIN && asymptotes.h <= Y_MAX && (
              <line
                x1={0}
                y1={toSvgY(asymptotes.h)}
                x2={W}
                y2={toSvgY(asymptotes.h)}
                stroke="#f59e0b"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
            )}

            {/* Integral shaded region */}
            {showIntegral && integralArea.poly && (
              <polygon points={integralArea.poly} fill="rgba(6, 182, 212, 0.25)" stroke="#06b6d4" strokeWidth={1} />
            )}

            {/* Function curve */}
            {paths.map((pts, idx) => (
              <polyline
                key={idx}
                fill="none"
                stroke="#a855f7"
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pts}
              />
            ))}

            {/* Tangent line */}
            {tangentLine && (
              <>
                <line
                  x1={tangentLine.x1}
                  y1={tangentLine.y1}
                  x2={tangentLine.x2}
                  y2={tangentLine.y2}
                  stroke="#22d3ee"
                  strokeWidth={1.8}
                  strokeDasharray="6 3"
                />
                <circle
                  cx={toSvgX(tangentLine.x0)}
                  cy={toSvgY(tangentLine.y0)}
                  r={5}
                  fill="#22d3ee"
                  stroke="#0f172a"
                  strokeWidth={1.5}
                />
              </>
            )}

            {/* Extrema markers */}
            {extrema.map((ex, i) => (
              <g key={i}>
                <circle cx={toSvgX(ex.x)} cy={toSvgY(ex.y)} r={4.5} fill="#fbbf24" stroke="#0f172a" strokeWidth={1.5} />
                <text
                  x={toSvgX(ex.x) + 6}
                  y={toSvgY(ex.y) - 6}
                  fill="#fde68a"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {ex.type}({ex.x.toFixed(1)};{ex.y.toFixed(1)})
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Sliders & Toggles */}
        <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
            <SlidersHorizontal className="w-3.5 h-3.5 text-violet-400" /> Hệ số hàm số
          </div>
          {(['a', 'b', 'c', 'd']).map((k) => (
            <label key={k} className="block space-y-1">
              <div className="flex justify-between font-mono text-slate-600 dark:text-slate-300">
                <span>Hệ số {k}</span>
                <span className="font-bold text-violet-400">{params[k]}</span>
              </div>
              <input
                type="range"
                min={-4}
                max={4}
                step={0.5}
                value={params[k]}
                onChange={(e) => setParams((p) => ({ ...p, [k]: Number(e.target.value) }))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </label>
          ))}

          <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-2">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-cyan-500 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> Tiếp tuyến tại x₀
              </span>
              <input
                type="checkbox"
                checked={showTangent}
                onChange={(e) => setShowTangent(e.target.checked)}
                className="accent-cyan-500"
              />
            </label>
            {showTangent && (
              <input
                type="range"
                min={-4}
                max={4}
                step={0.2}
                value={x0}
                onChange={(e) => setX0(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            )}

            <label className="flex items-center justify-between cursor-pointer pt-1">
              <span className="font-semibold text-emerald-400">Tô tích phân ∫[p, q]</span>
              <input
                type="checkbox"
                checked={showIntegral}
                onChange={(e) => setShowIntegral(e.target.checked)}
                className="accent-emerald-500"
              />
            </label>
            {showIntegral && (
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-0.5">
                  <span className="font-mono text-[11px] text-slate-400">Cận p={intA}</span>
                  <input
                    type="range"
                    min={-4}
                    max={4}
                    step={0.5}
                    value={intA}
                    onChange={(e) => setIntA(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="font-mono text-[11px] text-slate-400">Cận q={intB}</span>
                  <input
                    type="range"
                    min={-4}
                    max={4}
                    step={0.5}
                    value={intB}
                    onChange={(e) => setIntB(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
