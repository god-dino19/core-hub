import { useState, useMemo } from 'react';
import { Zap, SlidersHorizontal } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

const OUTER_FUNCS = [
  {
    id: 'cubic',
    label: 'f(x) = x³ - 3x',
    latex: 'f(x) = x^3 - 3x',
    critX: [-1, 1],
    evalF: (t) => t * t * t - 3 * t,
  },
  {
    id: 'quartic',
    label: 'f(x) = x⁴ - 2x²',
    latex: 'f(x) = x^4 - 2x^2',
    critX: [-1, 0, 1],
    evalF: (t) => t * t * t * t - 2 * t * t,
  },
  {
    id: 'vbbt',
    label: 'Hàm BBT: (-1, 3) → (2, -1)',
    latex: 'f(-1)=3,\\; f(2)=-1',
    critX: [-1, 2],
    evalF: (t) => {
      if (t <= -1) return 3 + (t + 1) * 1.5;
      if (t <= 2) {
        const s = (t + 1) / 3;
        return 3 - 4 * (3 * s * s - 2 * s * s * s);
      }
      return -1 + (t - 2) * 1.5;
    },
  },
];

const INNER_FUNCS = [
  {
    id: 'quad',
    label: 'u(x) = x² - 2x',
    domain: [-1.5, 3.5],
    anchors: [-1.5, 1, 3.5],
    evalU: (x) => x * x - 2 * x,
  },
  {
    id: 'absquad',
    label: 'u(x) = |x² - 4x + 3|',
    domain: [0, 4],
    anchors: [0, 1, 2, 3, 4],
    evalU: (x) => Math.abs(x * x - 4 * x + 3),
  },
  {
    id: 'sinx',
    label: 'u(x) = sin(x) trên [0; 2π]',
    domain: [0, Math.PI * 2],
    anchors: [0, Math.PI / 2, (3 * Math.PI) / 2, Math.PI * 2],
    evalU: (x) => Math.sin(x),
  },
  {
    id: 'sqrt',
    label: 'u(x) = √(x² + 1)',
    domain: [-2.5, 2.5],
    anchors: [-2.5, 0, 2.5],
    evalU: (x) => Math.sqrt(x * x + 1),
  },
];

function fmt(n) {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.round(n * 100) / 100;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function fmtX(x, innerId) {
  if (innerId === 'sinx') {
    if (Math.abs(x) < 0.05) return '0';
    if (Math.abs(x - Math.PI / 2) < 0.08) return 'π/2';
    if (Math.abs(x - Math.PI) < 0.08) return 'π';
    if (Math.abs(x - (3 * Math.PI) / 2) < 0.08) return '3π/2';
    if (Math.abs(x - 2 * Math.PI) < 0.08) return '2π';
  }
  return fmt(x);
}

export default function MathCompositeAxisLab() {
  const [outerId, setOuterId] = useState('cubic');
  const [innerId, setInnerId] = useState('quad');
  const [mVal, setMVal] = useState(0);

  const outer = OUTER_FUNCS.find((f) => f.id === outerId) || OUTER_FUNCS[0];
  const inner = INNER_FUNCS.find((u) => u.id === innerId) || INNER_FUNCS[0];

  const analysis = useMemo(() => {
    const [xMin, xMax] = inner.domain;
    const N = 360;
    const step = (xMax - xMin) / N;
    const pts = [];
    for (let i = 0; i <= N; i += 1) {
      const x = xMin + i * step;
      const u = inner.evalU(x);
      const y = outer.evalF(u);
      pts.push({ x, u, y });
    }

    // Collect x-nodes: anchors + crossings where u(x) = critX_k
    const rawNodes = [...inner.anchors];
    for (const c of outer.critX) {
      for (let i = 0; i < pts.length - 1; i += 1) {
        const d1 = pts[i].u - c;
        const d2 = pts[i + 1].u - c;
        if (Math.abs(d1) < 1e-4) {
          rawNodes.push(pts[i].x);
        } else if (d1 * d2 < 0) {
          const frac = Math.abs(d1) / (Math.abs(d1) + Math.abs(d2));
          rawNodes.push(pts[i].x + frac * step);
        }
      }
    }

    rawNodes.sort((a, b) => a - b);
    const nodes = [];
    for (const x of rawNodes) {
      if (nodes.length === 0 || Math.abs(x - nodes[nodes.length - 1]) > 0.06) {
        const u = inner.evalU(x);
        const y = outer.evalF(u);
        nodes.push({ x, u, y });
      }
    }

    // Count local extrema of composite y = f(u(x)) from nodes
    let extremaCount = 0;
    for (let i = 1; i < nodes.length - 1; i += 1) {
      const dy1 = nodes[i].y - nodes[i - 1].y;
      const dy2 = nodes[i + 1].y - nodes[i].y;
      if (dy1 * dy2 < -1e-6) extremaCount += 1;
    }

    // Intersections with y = m
    const roots = [];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const d1 = pts[i].y - mVal;
      const d2 = pts[i + 1].y - mVal;
      if (Math.abs(d1) < 1e-3) {
        roots.push({ x: pts[i].x, y: mVal });
      } else if (d1 * d2 < 0) {
        const frac = Math.abs(d1) / (Math.abs(d1) + Math.abs(d2));
        roots.push({ x: pts[i].x + frac * step, y: mVal });
      }
    }
    const dedupRoots = [];
    for (const r of roots) {
      if (dedupRoots.length === 0 || Math.abs(r.x - dedupRoots[dedupRoots.length - 1].x) > 0.04) {
        dedupRoots.push(r);
      }
    }

    const yValues = pts.map((p) => p.y);
    const yMin = Math.min(...yValues, -3);
    const yMax = Math.max(...yValues, 3);

    return { pts, nodes, extremaCount, roots: dedupRoots, yMin, yMax, xMin, xMax };
  }, [outer, inner, mVal]);

  // SVG viewport mapping
  const W = 560;
  const H = 240;
  const padX = 36;
  const padY = 24;
  const mapX = (x) =>
    padX + ((x - analysis.xMin) / (analysis.xMax - analysis.xMin || 1)) * (W - 2 * padX);
  const mapY = (y) => {
    const span = analysis.yMax - analysis.yMin || 1;
    return H - padY - ((y - analysis.yMin) / span) * (H - 2 * padY);
  };

  const pathD = analysis.pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.y).toFixed(1)}`)
    .join(' ');
  const mLineY = mapY(mVal);

  return (
    <div className="space-y-4">
      {/* Thử thách nhanh 30s */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
        <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong>Thử thách nhanh 30s:</strong> Chọn <code>f(x) = x³ - 3x</code> và{' '}
          <code>u(x) = |x² - 4x + 3|</code>, kéo thanh <code>y = m</code> để tìm giá trị <code>m</code> cho{' '}
          <strong>nhiều nghiệm thực nhất</strong> và đối chiếu với số điểm cực trị trên Bảng Ghép Trục!
        </div>
      </div>

      {/* Selectors */}
      <div className="grid md:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] space-y-2">
          <div className="text-[11px] font-mono font-bold text-violet-500 uppercase">
            1. Chọn hàm ngoài f(t)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OUTER_FUNCS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOuterId(f.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                  outerId === f.id
                    ? 'bg-[#8B5CF6] text-white border-transparent'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] space-y-2">
          <div className="text-[11px] font-mono font-bold text-cyan-500 uppercase">
            2. Chọn hàm lõi u(x)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {INNER_FUNCS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setInnerId(u.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                  innerId === u.id
                    ? 'bg-[#06B6D4] text-white border-transparent'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bảng Ghép Trục 3 hàng */}
      <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono font-bold uppercase text-zinc-500 dark:text-[#8B949E]">
            Bảng Ghép Trục 3 Hàng tự động • Cực trị f(t) tại t ∈ {'{'}
            {outer.critX.join(', ')}
            {'}'}
          </div>
          <span className="px-2.5 py-0.5 rounded-md bg-violet-500/15 text-violet-600 dark:text-violet-300 font-mono text-xs font-bold">
            Tổng số cực trị: {analysis.extremaCount}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse font-mono text-xs">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-white/[0.08]">
                <th className="py-2 px-3 text-left text-zinc-500 dark:text-[#8B949E] bg-zinc-50 dark:bg-[#0B0E14] sticky left-0">
                  x
                </th>
                {analysis.nodes.map((nd, i) => (
                  <td key={i} className="py-2 px-3 font-bold">
                    {fmtX(nd.x, inner.id)}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-zinc-200 dark:border-white/[0.08]">
                <th className="py-2 px-3 text-left text-cyan-600 dark:text-cyan-300 bg-zinc-50 dark:bg-[#0B0E14] sticky left-0">
                  u(x)
                </th>
                {analysis.nodes.map((nd, i) => {
                  const isCrit = outer.critX.some((c) => Math.abs(nd.u - c) < 0.08);
                  return (
                    <td
                      key={i}
                      className={`py-2 px-3 ${isCrit ? 'text-cyan-600 dark:text-cyan-300 font-extrabold' : ''}`}
                    >
                      {fmt(nd.u)}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th className="py-2 px-3 text-left text-violet-600 dark:text-violet-300 bg-zinc-50 dark:bg-[#0B0E14] sticky left-0">
                  f(u(x))
                </th>
                {analysis.nodes.map((nd, i) => {
                  const next = analysis.nodes[i + 1];
                  const arrow = next ? (next.y > nd.y + 0.02 ? '↗' : next.y < nd.y - 0.02 ? '↘' : '→') : '';
                  return (
                    <td key={i} className="py-2 px-3 font-bold text-violet-600 dark:text-violet-300">
                      <span>{fmt(nd.y)}</span>
                      {arrow && <span className="ml-1.5 text-zinc-400">{arrow}</span>}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Đồ thị SVG + Thanh trượt y = m */}
      <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold">
            <SlidersHorizontal className="w-4 h-4 text-rose-500" />
            <span>Đường thẳng ngang y = m:</span>
            <span className="font-mono text-rose-500">{fmt(mVal)}</span>
          </div>
          <div className="px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 font-mono text-xs font-bold">
            Số nghiệm thực f(u(x)) = m: {analysis.roots.length}
          </div>
        </div>

        <input
          type="range"
          min={Math.floor(analysis.yMin * 10) / 10}
          max={Math.ceil(analysis.yMax * 10) / 10}
          step={0.1}
          value={mVal}
          onChange={(e) => setMVal(Number(e.target.value))}
          className="w-full slider-coral bg-zinc-200 dark:bg-white/10"
        />

        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-56 rounded-lg bg-white dark:bg-[#121620] border border-zinc-200 dark:border-white/[0.08]">
          {/* Horizontal y=0 axis if in range */}
          {analysis.yMin < 0 && analysis.yMax > 0 && (
            <line
              x1={padX}
              y1={mapY(0)}
              x2={W - padX}
              y2={mapY(0)}
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeDasharray="4 4"
            />
          )}

          {/* Graph curve */}
          <path d={pathD} fill="none" stroke="#8B5CF6" strokeWidth="2.5" />

          {/* y = m line */}
          <line
            x1={padX}
            y1={mLineY}
            x2={W - padX}
            y2={mLineY}
            stroke="#F43F5E"
            strokeWidth="1.75"
            strokeDasharray="6 4"
          />

          {/* Intersection dots */}
          {analysis.roots.map((r, i) => (
            <circle
              key={i}
              cx={mapX(r.x)}
              cy={mapY(r.y)}
              r="5"
              fill="#F43F5E"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        <div className="text-xs text-zinc-500 dark:text-[#8B949E]">
          <MathMarkdown content={`Hàm đang xét: $${outer.latex}$ hợp với $${inner.label}$.`} inline />
        </div>
      </div>
    </div>
  );
}
