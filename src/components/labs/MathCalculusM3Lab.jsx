import { lazy, Suspense, useMemo, useState } from 'react';
import { TrendingUp, AreaChart, Layers, RotateCcw } from 'lucide-react';

const MathCompositeAxisLab = lazy(() => import('../../features/workshop/MathCompositeAxisLab'));
const MathGraphExplorer = lazy(() => import('../../features/workshop/MathGraphExplorer'));

const W = 620;
const H = 360;
const X_MIN = -4.5;
const X_MAX = 4.5;
const Y_MIN = -6;
const Y_MAX = 6;

function toSvgX(x) {
  return ((x - X_MIN) / (X_MAX - X_MIN)) * W;
}

function toSvgY(y) {
  return H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H;
}

function simpson(fn, a, b, n = 200) {
  if (Math.abs(b - a) < 1e-6) return 0;
  const steps = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / steps;
  let sum = fn(a) + fn(b);
  for (let i = 1; i < steps; i += 1) {
    const x = a + i * h;
    const val = fn(x);
    if (!Number.isFinite(val)) return NaN;
    sum += (i % 2 === 0 ? 2 : 4) * val;
  }
  return (sum * h) / 3;
}

function fmt(n, digits = 2) {
  if (!Number.isFinite(n)) return '—';
  const r = Math.abs(n) < 1e-6 ? 0 : n;
  return r.toFixed(digits);
}

export default function MathCalculusM3Lab() {
  const [subTab, setSubTab] = useState('calculus'); // 'calculus' | 'composite' | 'conic'
  const [fnType, setFnType] = useState('cubic'); // 'cubic' | 'rational'
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [c, setC] = useState(-3);
  const [d, setD] = useState(1);
  const [m, setM] = useState(1);
  const [showIntegral, setShowIntegral] = useState(true);
  const [intLow, setIntLow] = useState(-1);
  const [intHigh, setIntHigh] = useState(2);

  const f = useMemo(() => {
    if (fnType === 'cubic') {
      return (x) => a * x * x * x + b * x * x + c * x + d;
    }
    // Rational: (a*x + d) / (x - c/2)
    const pole = Math.max(-2.5, Math.min(2.5, c * 0.5));
    return (x) => {
      if (Math.abs(x - pole) < 0.03) return NaN;
      return (a * x + d) / (x - pole);
    };
  }, [fnType, a, b, c, d]);

  const poleX = fnType === 'rational' ? Math.max(-2.5, Math.min(2.5, c * 0.5)) : null;

  // Extrema for cubic: 3ax^2 + 2bx + c = 0
  const extrema = useMemo(() => {
    if (fnType !== 'cubic' || Math.abs(a) < 1e-6) return [];
    const A = 3 * a;
    const B = 2 * b;
    const C = c;
    const disc = B * B - 4 * A * C;
    if (disc <= 0) return [];
    const x1 = (-B - Math.sqrt(disc)) / (2 * A);
    const x2 = (-B + Math.sqrt(disc)) / (2 * A);
    return [x1, x2]
      .sort((p, q) => p - q)
      .map((x) => {
        const y = f(x);
        const fpp = 6 * a * x + 2 * b;
        return { x, y, type: fpp < 0 ? 'CĐ' : 'CT' };
      });
  }, [fnType, a, b, c, f]);

  // Intersections of f(x) = m on [X_MIN, X_MAX]
  const intersections = useMemo(() => {
    const pts = [];
    const N = 600;
    const step = (X_MAX - X_MIN) / N;
    let prevX = X_MIN;
    let prevV = f(prevX) - m;
    for (let i = 1; i <= N; i += 1) {
      const curX = X_MIN + i * step;
      const curV = f(curX) - m;
      if (
        Number.isFinite(prevV) &&
        Number.isFinite(curV) &&
        Math.abs(curV - prevV) < 15
      ) {
        if (Math.abs(curV) < 1e-5) {
          pts.push(curX);
        } else if (prevV * curV < 0) {
          // Bisection refine
          let lo = prevX;
          let hi = curX;
          let fLo = prevV;
          for (let k = 0; k < 18; k += 1) {
            const mid = (lo + hi) / 2;
            const fMid = f(mid) - m;
            if (fLo * fMid <= 0) {
              hi = mid;
            } else {
              lo = mid;
              fLo = fMid;
            }
          }
          const root = (lo + hi) / 2;
          if (pts.length === 0 || Math.abs(root - pts[pts.length - 1]) > 0.08) {
            pts.push(root);
          }
        }
      }
      prevX = curX;
      prevV = curV;
    }
    return pts;
  }, [f, m]);

  // Curve SVG path(s) split across asymptote jumps
  const curvePaths = useMemo(() => {
    const paths = [];
    let current = [];
    const samples = 420;
    for (let i = 0; i <= samples; i += 1) {
      const x = X_MIN + (i / samples) * (X_MAX - X_MIN);
      const y = f(x);
      if (!Number.isFinite(y) || Math.abs(y) > 22) {
        if (current.length > 1) paths.push(current.join(' '));
        current = [];
        continue;
      }
      const sx = toSvgX(x);
      const sy = toSvgY(Math.max(Y_MIN - 2, Math.min(Y_MAX + 2, y)));
      current.push(`${current.length === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    if (current.length > 1) paths.push(current.join(' '));
    return paths;
  }, [f]);

  // Definite integral, area & volume of revolution
  const lo = Math.min(intLow, intHigh);
  const hi = Math.max(intLow, intHigh);
  const crossPole = poleX !== null && poleX >= lo - 0.05 && poleX <= hi + 0.05;

  const integralStats = useMemo(() => {
    if (!showIntegral || crossPole) return null;
    const signed = simpson(f, lo, hi, 180);
    const area = simpson((x) => Math.abs(f(x)), lo, hi, 180);
    const volume = Math.PI * simpson((x) => {
      const v = f(x);
      return v * v;
    }, lo, hi, 180);
    return { signed, area, volume };
  }, [showIntegral, crossPole, f, lo, hi]);

  const integralAreaPath = useMemo(() => {
    if (!showIntegral || crossPole || hi - lo < 0.05) return '';
    const pts = [];
    const steps = 120;
    const yZero = toSvgY(0);
    pts.push(`M${toSvgX(lo).toFixed(1)},${yZero.toFixed(1)}`);
    for (let i = 0; i <= steps; i += 1) {
      const x = lo + (i / steps) * (hi - lo);
      const y = f(x);
      if (!Number.isFinite(y)) return '';
      const clampedY = Math.max(Y_MIN, Math.min(Y_MAX, y));
      pts.push(`L${toSvgX(x).toFixed(1)},${toSvgY(clampedY).toFixed(1)}`);
    }
    pts.push(`L${toSvgX(hi).toFixed(1)},${yZero.toFixed(1)} Z`);
    return pts.join(' ');
  }, [showIntegral, crossPole, lo, hi, f]);

  const resetParams = () => {
    setFnType('cubic');
    setA(1);
    setB(0);
    setC(-3);
    setD(1);
    setM(1);
    setIntLow(-1);
    setIntHigh(2);
    setShowIntegral(true);
  };

  return (
    <div className="space-y-5">
      {/* Sub-mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'calculus', label: 'Khảo sát, Tương giao & Tích phân', Icon: AreaChart },
            { id: 'composite', label: 'Ghép trục Hàm hợp f(u(x))', Icon: Layers },
            { id: 'conic', label: 'QHTT, Conic & Tối ưu thực tế', Icon: TrendingUp },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                subTab === id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {subTab === 'calculus' && (
          <button
            type="button"
            onClick={resetParams}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
          </button>
        )}
      </div>

      {subTab === 'composite' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp mô phỏng ghép trục...</div>}>
          <MathCompositeAxisLab />
        </Suspense>
      )}

      {subTab === 'conic' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp mô phỏng đồ thị...</div>}>
          <MathGraphExplorer />
        </Suspense>
      )}

      {subTab === 'calculus' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* Interactive Stage */}
          <div className="lg:col-span-8 space-y-3">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular bg-[var(--bg-subtle)]">
                <span className="font-semibold text-[var(--text-primary)]">
                  {fnType === 'cubic'
                    ? `y = ${a}x³ ${b >= 0 ? '+' : '−'} ${Math.abs(b)}x² ${c >= 0 ? '+' : '−'} ${Math.abs(c)}x ${d >= 0 ? '+' : '−'} ${Math.abs(d)}`
                    : `y = (${a}x ${d >= 0 ? '+' : '−'} ${Math.abs(d)}) / (x ${poleX >= 0 ? '−' : '+'} ${Math.abs(poleX).toFixed(1)})`}
                </span>
                <span className="text-[#2563EB] font-bold">
                  Số nghiệm f(x) = {fmt(m, 1)}: {intersections.length} nghiệm
                </span>
              </div>

              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Đồ thị khảo sát hàm số, đường thẳng y = m và diện tích tích phân"
              >
                {/* Grid */}
                {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((gx) => (
                  <line
                    key={`gx-${gx}`}
                    x1={toSvgX(gx)}
                    y1={0}
                    x2={toSvgX(gx)}
                    y2={H}
                    stroke="var(--border)"
                    strokeWidth={gx === 0 ? 1.5 : 0.7}
                    opacity={gx === 0 ? 1 : 0.65}
                  />
                ))}
                {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((gy) => (
                  <line
                    key={`gy-${gy}`}
                    x1={0}
                    y1={toSvgY(gy)}
                    x2={W}
                    y2={toSvgY(gy)}
                    stroke="var(--border)"
                    strokeWidth={gy === 0 ? 1.5 : 0.7}
                    opacity={gy === 0 ? 1 : 0.65}
                  />
                ))}

                {/* Integral Area Fill */}
                {integralAreaPath && (
                  <path
                    d={integralAreaPath}
                    fill="#2563EB"
                    fillOpacity="0.16"
                    stroke="#2563EB"
                    strokeOpacity="0.4"
                    strokeWidth="1"
                  />
                )}

                {/* Vertical Asymptote for rational */}
                {poleX !== null && (
                  <line
                    x1={toSvgX(poleX)}
                    y1={0}
                    x2={toSvgX(poleX)}
                    y2={H}
                    stroke="#9F1239"
                    strokeWidth={1.4}
                    strokeDasharray="5 5"
                  />
                )}

                {/* Horizontal asymptote for rational */}
                {fnType === 'rational' && (
                  <line
                    x1={0}
                    y1={toSvgY(a)}
                    x2={W}
                    y2={toSvgY(a)}
                    stroke="#9F1239"
                    strokeWidth={1.1}
                    strokeDasharray="4 4"
                    opacity={0.7}
                  />
                )}

                {/* Function Curve */}
                {curvePaths.map((p, idx) => (
                  <path
                    key={idx}
                    d={p}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                ))}

                {/* Horizontal line y = m */}
                <line
                  x1={0}
                  y1={toSvgY(m)}
                  x2={W}
                  y2={toSvgY(m)}
                  stroke="#C2410C"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
                <text
                  x={W - 76}
                  y={Math.max(16, Math.min(H - 8, toSvgY(m) - 6))}
                  fill="#C2410C"
                  fontSize="11"
                  fontFamily="JetBrains Mono"
                  fontWeight="700"
                >
                  y = {fmt(m, 1)}
                </text>

                {/* Extrema points */}
                {extrema.map((pt, idx) => {
                  const sx = toSvgX(pt.x);
                  const sy = toSvgY(pt.y);
                  if (sy < -10 || sy > H + 10) return null;
                  return (
                    <g key={idx}>
                      <circle cx={sx} cy={sy} r={5} fill="var(--bg-surface)" stroke="#0D9488" strokeWidth={2.2} />
                      <text
                        x={sx + 8}
                        y={sy + (pt.type === 'CĐ' ? -8 : 14)}
                        fill="#0D9488"
                        fontSize="10.5"
                        fontFamily="JetBrains Mono"
                        fontWeight="700"
                      >
                        {pt.type} ({fmt(pt.x, 1)}; {fmt(pt.y, 1)})
                      </text>
                    </g>
                  );
                })}

                {/* Intersections with y = m */}
                {intersections.map((rx, idx) => (
                  <circle
                    key={`int-${idx}`}
                    cx={toSvgX(rx)}
                    cy={toSvgY(m)}
                    r={4.5}
                    fill="#C2410C"
                    stroke="#FFFFFF"
                    strokeWidth={1.6}
                  />
                ))}

                {/* Axis labels */}
                {[-4, -2, 2, 4].map((gx) => (
                  <text
                    key={`lx-${gx}`}
                    x={toSvgX(gx)}
                    y={toSvgY(0) + 14}
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="10"
                    fontFamily="JetBrains Mono"
                  >
                    {gx}
                  </text>
                ))}
                {[-4, -2, 2, 4].map((gy) => (
                  <text
                    key={`ly-${gy}`}
                    x={toSvgX(0) - 8}
                    y={toSvgY(gy) + 3.5}
                    textAnchor="end"
                    fill="var(--text-muted)"
                    fontSize="10"
                    fontFamily="JetBrains Mono"
                  >
                    {gy}
                  </text>
                ))}
              </svg>
            </div>

            {/* Live quantitative readouts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Nghiệm f(x) = m</div>
                <div className="text-lg font-bold font-mono tabular text-[var(--accent)]">
                  {intersections.length} nghiệm
                </div>
                <div className="text-[11px] font-mono tabular text-[var(--text-muted)] truncate">
                  {intersections.length ? intersections.map((x) => fmt(x, 1)).join(', ') : 'Vô nghiệm'}
                </div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Tích phân ∫f(x)dx</div>
                <div className="text-lg font-bold font-mono tabular text-[var(--text-primary)]">
                  {integralStats ? fmt(integralStats.signed, 2) : crossPole ? 'Tiệm cận' : 'Tắt'}
                </div>
                <div className="text-[11px] font-mono tabular text-[var(--text-muted)]">
                  Cận [{fmt(lo, 1)}; {fmt(hi, 1)}]
                </div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Diện tích ∫|f(x)|dx</div>
                <div className="text-lg font-bold font-mono tabular text-[#2563EB]">
                  {integralStats ? fmt(integralStats.area, 2) : crossPole ? 'Phân kỳ' : '—'}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">đvdt (trên/dưới Ox)</div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Thể tích tròn xoay</div>
                <div className="text-lg font-bold font-mono tabular text-[#0D9488]">
                  {integralStats ? fmt(integralStats.volume, 1) : crossPole ? 'Phân kỳ' : '—'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">V = π∫f²(x)dx</div>
              </div>
            </div>
          </div>

          {/* Controls Deck */}
          <div className="lg:col-span-4 space-y-4">
            <div className="studio-card p-4 space-y-3.5">
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
                {[
                  { id: 'cubic', label: 'Hàm bậc 3' },
                  { id: 'rational', label: 'Phân thức 1/1' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFnType(opt.id)}
                    className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition ${
                      fnType === opt.id
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1 font-mono tabular">
                    <span className="text-[var(--text-secondary)] font-medium">Hệ số a</span>
                    <span className="font-bold">{fmt(a, 1)}</span>
                  </div>
                  <input type="range" min={-2} max={2} step={0.5} value={a} onChange={(e) => setA(Number(e.target.value) || 0.5)} className="w-full studio-slider" />
                </div>

                {fnType === 'cubic' && (
                  <div>
                    <div className="flex justify-between mb-1 font-mono tabular">
                      <span className="text-[var(--text-secondary)] font-medium">Hệ số b</span>
                      <span className="font-bold">{fmt(b, 1)}</span>
                    </div>
                    <input type="range" min={-3} max={3} step={0.5} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full studio-slider" />
                  </div>
                )}

                <div>
                  <div className="flex justify-between mb-1 font-mono tabular">
                    <span className="text-[var(--text-secondary)] font-medium">
                      {fnType === 'cubic' ? 'Hệ số c' : 'Tham số tiệm cận đứng'}
                    </span>
                    <span className="font-bold">{fnType === 'cubic' ? fmt(c, 1) : fmt(poleX, 1)}</span>
                  </div>
                  <input type="range" min={-4} max={4} step={0.5} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full studio-slider" />
                </div>

                <div>
                  <div className="flex justify-between mb-1 font-mono tabular">
                    <span className="text-[var(--text-secondary)] font-medium">Hằng số d</span>
                    <span className="font-bold">{fmt(d, 1)}</span>
                  </div>
                  <input type="range" min={-3} max={3} step={0.5} value={d} onChange={(e) => setD(Number(e.target.value))} className="w-full studio-slider" />
                </div>

                <div className="pt-2 border-t border-[var(--border)]">
                  <div className="flex justify-between mb-1 font-mono tabular">
                    <span className="font-semibold text-[var(--accent)]">Đường cắt y = m</span>
                    <span className="font-bold text-[var(--accent)]">{fmt(m, 1)}</span>
                  </div>
                  <input type="range" min={-5} max={5} step={0.1} value={m} onChange={(e) => setM(Number(e.target.value))} className="w-full studio-slider" />
                </div>

                <div className="pt-2 border-t border-[var(--border)] space-y-2.5">
                  <label className="flex items-center gap-2 font-semibold text-[var(--text-primary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showIntegral}
                      onChange={(e) => setShowIntegral(e.target.checked)}
                      className="accent-[#2563EB]"
                    />
                    Tô miền tích phân [α; β]
                  </label>

                  {showIntegral && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="flex justify-between font-mono tabular text-[11px] mb-1">
                          <span>Cận α</span>
                          <span className="font-bold">{fmt(intLow, 1)}</span>
                        </div>
                        <input type="range" min={-3.5} max={3.5} step={0.25} value={intLow} onChange={(e) => setIntLow(Number(e.target.value))} className="w-full studio-slider" />
                      </div>
                      <div>
                        <div className="flex justify-between font-mono tabular text-[11px] mb-1">
                          <span>Cận β</span>
                          <span className="font-bold">{fmt(intHigh, 1)}</span>
                        </div>
                        <input type="range" min={-3.5} max={3.5} step={0.25} value={intHigh} onChange={(e) => setIntHigh(Number(e.target.value))} className="w-full studio-slider" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="studio-subtle p-3.5 text-xs space-y-1 text-[var(--text-secondary)]">
              <div className="font-semibold text-[var(--text-primary)]">Mẹo săn câu M3 HSA/TSA</div>
              <p>
                Hàm bậc 3 cắt <code className="font-mono">y = m</code> tại 3 điểm phân biệt khi và chỉ khi{' '}
                <code className="font-mono">y_CT &lt; m &lt; y_CĐ</code>. Diện tích hình phẳng luôn lấy trị tuyệt đối{' '}
                <code className="font-mono">|f(x)|</code> để không bị triệt tiêu miền âm.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
