import { useCallback, useEffect, useMemo, useState } from 'react';
import katex from 'katex';
import {
  Activity,
  Compass,
  Eye,
  Hexagon,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';

function Katex({ tex, className = '' }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: false }),
    [tex]
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const LAB_MODES = [
  { id: 'function', label: '1. Khảo sát & Tiệm cận', icon: TrendingUp },
  { id: 'lp', label: '2. Quy hoạch tuyến tính', icon: Hexagon },
  { id: 'conic', label: '3. Ba đường Conic', icon: Compass },
  { id: 'trig', label: '4. Lượng giác đồng bộ', icon: Activity },
];

const FN_TYPES = [
  { id: 'cubic', label: 'Bậc 3', defaults: { a: 1, b: 0, c: -3, d: 1, m: 1, n: -1 } },
  { id: 'rat11', label: 'Phân thức 1/1', defaults: { a: 2, b: -1, c: 1, d: -1, m: 1, n: -1 } },
  { id: 'rat21', label: 'Phân thức 2/1', defaults: { a: 1, b: -1, c: 1, d: 0, m: 1, n: -1 } },
];

const DEFAULT_LP_CONSTRAINTS = [
  { id: 'c1', active: true, a: 1, b: 0, op: '>=', c: 0, label: 'x >= 0' },
  { id: 'c2', active: true, a: 0, b: 1, op: '>=', c: 0, label: 'y >= 0' },
  { id: 'c3', active: true, a: 1, b: 1, op: '<=', c: 6, label: 'x + y <= 6' },
  { id: 'c4', active: true, a: 2, b: 1, op: '<=', c: 8, label: '2x + y <= 8' },
  { id: 'c5', active: false, a: 1, b: 2, op: '<=', c: 8, label: 'x + 2y <= 8' },
  { id: 'c6', active: false, a: -1, b: 1, op: '<=', c: 2, label: '-x + y <= 2' },
];

const CONIC_TYPES = [
  { id: 'ellipse', label: 'Elip (E)' },
  { id: 'hyperbola', label: 'Hypebol (H)' },
  { id: 'parabola', label: 'Parabol (P)' },
];

const W = 580;
const H = 360;

// Sutherland-Hodgman half-plane polygon clipping for ax + by <= c
function clipPolygonHalfPlane(poly, a, b, c) {
  if (poly.length === 0) return [];
  const res = [];
  const evalPt = (p) => a * p.x + b * p.y - c;
  const eps = 1e-9;

  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const nxt = poly[(i + 1) % poly.length];
    const dCur = evalPt(cur);
    const dNxt = evalPt(nxt);
    const inCur = dCur <= eps;
    const inNxt = dNxt <= eps;

    if (inCur && inNxt) {
      res.push(nxt);
    } else if (inCur && !inNxt) {
      const t = dCur / (dCur - dNxt);
      res.push({ x: cur.x + t * (nxt.x - cur.x), y: cur.y + t * (nxt.y - cur.y) });
    } else if (!inCur && inNxt) {
      const t = dCur / (dCur - dNxt);
      res.push({ x: cur.x + t * (nxt.x - cur.x), y: cur.y + t * (nxt.y - cur.y) });
      res.push(nxt);
    }
  }
  return res;
}

function dedupePolygon(poly) {
  const out = [];
  for (const p of poly) {
    if (
      out.length === 0 ||
      Math.hypot(p.x - out[out.length - 1].x, p.y - out[out.length - 1].y) > 1e-4
    ) {
      out.push(p);
    }
  }
  if (out.length > 1 && Math.hypot(out[0].x - out[out.length - 1].x, out[0].y - out[out.length - 1].y) < 1e-4) {
    out.pop();
  }
  return out;
}

function fmtNum(v, digits = 2) {
  if (!Number.isFinite(v)) return '—';
  const rounded = Math.abs(v) < 1e-6 ? 0 : v;
  return Number(rounded.toFixed(digits)).toString();
}

export default function MathGraphExplorer() {
  const [labMode, setLabMode] = useState('function');

  // === MODE 1: FUNCTION EXPLORER ===
  const [fnType, setFnType] = useState('rat21');
  const [fnParams, setFnParams] = useState({ a: 1, b: -1, c: 1, d: 0, m: 1, n: -1 });
  const [showTangent, setShowTangent] = useState(true);
  const [x0, setX0] = useState(2.2);
  const [showIntegral, setShowIntegral] = useState(false);
  const [intA, setIntA] = useState(1.5);
  const [intB, setIntB] = useState(3.5);

  // === MODE 2: LINEAR PROGRAMMING ===
  const [constraints, setConstraints] = useState(DEFAULT_LP_CONSTRAINTS);
  const [objAlpha, setObjAlpha] = useState(3);
  const [objBeta, setObjBeta] = useState(2);

  // === MODE 3: CONICS ===
  const [conicType, setConicType] = useState('ellipse');
  const [conicA, setConicA] = useState(4.2);
  const [conicB, setConicB] = useState(2.6);
  const [conicP, setConicP] = useState(2.0);
  const [conicTheta, setConicTheta] = useState(0.9);

  // === MODE 4: TRIG SYNC ===
  const [trigDeg, setTrigDeg] = useState(45);
  const [trigPlaying, setTrigPlaying] = useState(false);

  useEffect(() => {
    if (!trigPlaying || labMode !== 'trig') return;
    const id = setInterval(() => {
      setTrigDeg((prev) => (prev + 2) % 360);
    }, 35);
    return () => clearInterval(id);
  }, [trigPlaying, labMode]);

  const handleFnTypeChange = (id) => {
    const found = FN_TYPES.find((f) => f.id === id);
    setFnType(id);
    if (found) setFnParams(found.defaults);
  };

  // Coordinate mapper for modes 1, 2, 3
  const bounds = useMemo(() => {
    if (labMode === 'lp') return { xMin: -2, xMax: 10, yMin: -2, yMax: 9 };
    return { xMin: -6.5, xMax: 6.5, yMin: -5.5, yMax: 5.5 };
  }, [labMode]);

  const toSvgX = useCallback(
    (x) => ((x - bounds.xMin) / (bounds.xMax - bounds.xMin)) * W,
    [bounds]
  );
  const toSvgY = useCallback(
    (y) => H - ((y - bounds.yMin) / (bounds.yMax - bounds.yMin)) * H,
    [bounds]
  );

  // === MODE 1 COMPUTATIONS ===
  const fnData = useMemo(() => {
    const { a, b, c, d, m, n } = fnParams;
    const evalFn = (x) => {
      if (fnType === 'cubic') return a * x * x * x + b * x * x + c * x + d;
      if (fnType === 'rat11') {
        const denom = c * x + d;
        if (Math.abs(denom) < 1e-4) return NaN;
        return (a * x + b) / denom;
      }
      const denom = m * x + n;
      if (Math.abs(denom) < 1e-4) return NaN;
      return (a * x * x + b * x + c) / denom;
    };

    const derivFn = (x) => {
      if (fnType === 'cubic') return 3 * a * x * x + 2 * b * x + c;
      if (fnType === 'rat11') {
        const denom = c * x + d;
        if (Math.abs(denom) < 1e-4) return NaN;
        return (a * d - b * c) / (denom * denom);
      }
      const denom = m * x + n;
      if (Math.abs(denom) < 1e-4) return NaN;
      return ((2 * a * x + b) * denom - (a * x * x + b * x + c) * m) / (denom * denom);
    };

    const segs = [];
    let cur = [];
    const pts = [];
    for (let x = bounds.xMin; x <= bounds.xMax + 1e-6; x += 0.04) {
      const y = evalFn(x);
      pts.push({ x, y });
      if (Number.isFinite(y) && Math.abs(y) <= 18) {
        cur.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      } else {
        if (cur.length > 1) segs.push(cur.join(' '));
        cur = [];
      }
    }
    if (cur.length > 1) segs.push(cur.join(' '));

    // Analytical extrema
    const extrema = [];
    if (fnType === 'cubic' && Math.abs(a) > 1e-4) {
      const disc = 4 * b * b - 12 * a * c;
      if (disc > 1e-5) {
        const r1 = (-2 * b - Math.sqrt(disc)) / (6 * a);
        const r2 = (-2 * b + Math.sqrt(disc)) / (6 * a);
        [r1, r2].forEach((rx) => {
          const ry = evalFn(rx);
          const second = 6 * a * rx + 2 * b;
          if (Number.isFinite(ry)) {
            extrema.push({ x: rx, y: ry, type: second < 0 ? 'CĐ' : 'CT' });
          }
        });
      }
    } else if (fnType === 'rat21' && Math.abs(m) > 1e-4) {
      // Numerator of derivative: a*m*x^2 + 2*a*n*x + (b*n - c*m) = 0
      const A = a * m;
      const B = 2 * a * n;
      const C = b * n - c * m;
      if (Math.abs(A) > 1e-4) {
        const disc = B * B - 4 * A * C;
        if (disc > 1e-5) {
          const r1 = (-B - Math.sqrt(disc)) / (2 * A);
          const r2 = (-B + Math.sqrt(disc)) / (2 * A);
          [r1, r2].forEach((rx) => {
            const ry = evalFn(rx);
            if (Number.isFinite(ry)) {
              const yLeft = evalFn(rx - 0.05);
              const yRight = evalFn(rx + 0.05);
              extrema.push({
                x: rx,
                y: ry,
                type: ry > yLeft && ry > yRight ? 'CĐ' : 'CT',
              });
            }
          });
        }
      }
    }

    // Asymptotes
    const asymptotes = { v: null, h: null, slant: null };
    if (fnType === 'rat11' && Math.abs(c) > 1e-3) {
      asymptotes.v = -d / c;
      asymptotes.h = a / c;
    } else if (fnType === 'rat21' && Math.abs(m) > 1e-3) {
      asymptotes.v = -n / m;
      const k = a / m;
      const q = (b * m - a * n) / (m * m);
      if (Math.abs(k) < 1e-4) {
        asymptotes.h = q;
      } else {
        asymptotes.slant = { k, q };
      }
    }

    // Tangent
    let tangent = null;
    if (showTangent) {
      const y0 = evalFn(x0);
      const k = derivFn(x0);
      if (Number.isFinite(y0) && Number.isFinite(k) && Math.abs(y0) < 15) {
        tangent = {
          x0,
          y0,
          k,
          x1: bounds.xMin,
          y1: y0 + k * (bounds.xMin - x0),
          x2: bounds.xMax,
          y2: y0 + k * (bounds.xMax - x0),
        };
      }
    }

    // Integral
    let integral = null;
    const lo = Math.min(intA, intB);
    const hi = Math.max(intA, intB);
    if (showIntegral && hi - lo > 0.05) {
      const nSteps = 72;
      const dx = (hi - lo) / nSteps;
      let area = 0;
      const poly = [`${toSvgX(lo).toFixed(1)},${toSvgY(0).toFixed(1)}`];
      let valid = true;
      for (let i = 0; i <= nSteps; i++) {
        const xi = lo + i * dx;
        const yi = evalFn(xi);
        if (!Number.isFinite(yi) || Math.abs(yi) > 25) {
          valid = false;
          break;
        }
        if (i < nSteps) {
          const yMid = evalFn(xi + dx / 2);
          if (Number.isFinite(yMid)) area += yMid * dx;
        }
        poly.push(`${toSvgX(xi).toFixed(1)},${toSvgY(yi).toFixed(1)}`);
      }
      poly.push(`${toSvgX(hi).toFixed(1)},${toSvgY(0).toFixed(1)}`);
      if (valid) integral = { points: poly.join(' '), area };
    }

    // Formula string
    let tex = '';
    if (fnType === 'cubic') {
      tex = `y = ${fmtNum(a, 1)}x^3 ${b >= 0 ? '+' : ''}${fmtNum(b, 1)}x^2 ${c >= 0 ? '+' : ''}${fmtNum(c, 1)}x ${d >= 0 ? '+' : ''}${fmtNum(d, 1)}`;
    } else if (fnType === 'rat11') {
      tex = `y = \\frac{${fmtNum(a, 1)}x ${b >= 0 ? '+' : ''}${fmtNum(b, 1)}}{${fmtNum(c, 1)}x ${d >= 0 ? '+' : ''}${fmtNum(d, 1)}}`;
    } else {
      tex = `y = \\frac{${fmtNum(a, 1)}x^2 ${b >= 0 ? '+' : ''}${fmtNum(b, 1)}x ${c >= 0 ? '+' : ''}${fmtNum(c, 1)}}{${fmtNum(m, 1)}x ${n >= 0 ? '+' : ''}${fmtNum(n, 1)}}`;
    }

    return { segs, extrema, asymptotes, tangent, integral, tex };
  }, [fnType, fnParams, bounds, showTangent, x0, showIntegral, intA, intB, toSvgX, toSvgY]);

  // === MODE 2 COMPUTATIONS: LINEAR PROGRAMMING ===
  const lpData = useMemo(() => {
    let poly = [
      { x: bounds.xMin, y: bounds.yMin },
      { x: bounds.xMax, y: bounds.yMin },
      { x: bounds.xMax, y: bounds.yMax },
      { x: bounds.xMin, y: bounds.yMax },
    ];
    const active = constraints.filter((c) => c.active);
    for (const con of active) {
      if (con.op === '<=') {
        poly = clipPolygonHalfPlane(poly, con.a, con.b, con.c);
      } else {
        poly = clipPolygonHalfPlane(poly, -con.a, -con.b, -con.c);
      }
    }
    const vertices = dedupePolygon(poly).map((v, idx) => ({
      ...v,
      name: String.fromCharCode(65 + idx),
      val: objAlpha * v.x + objBeta * v.y,
    }));

    let minVal = Infinity;
    let maxVal = -Infinity;
    vertices.forEach((v) => {
      if (v.val < minVal) minVal = v.val;
      if (v.val > maxVal) maxVal = v.val;
    });

    const lines = active.map((con) => {
      // Draw line ax + by = c across bounding box
      let p1 = null;
      let p2 = null;
      if (Math.abs(con.b) > 1e-4) {
        p1 = { x: bounds.xMin, y: (con.c - con.a * bounds.xMin) / con.b };
        p2 = { x: bounds.xMax, y: (con.c - con.a * bounds.xMax) / con.b };
      } else if (Math.abs(con.a) > 1e-4) {
        const xv = con.c / con.a;
        p1 = { x: xv, y: bounds.yMin };
        p2 = { x: xv, y: bounds.yMax };
      }
      return { ...con, p1, p2 };
    });

    return { vertices, minVal, maxVal, lines };
  }, [constraints, bounds, objAlpha, objBeta]);

  // === MODE 3 COMPUTATIONS: CONICS ===
  const conicData = useMemo(() => {
    const a = Math.max(0.8, conicA);
    const b = Math.min(a - 0.3, Math.max(0.5, conicB));
    const p = Math.max(0.5, conicP);

    if (conicType === 'ellipse') {
      const c = Math.sqrt(Math.max(0, a * a - b * b));
      const e = c / a;
      const directrix = e > 1e-3 ? a / e : null;
      const mx = a * Math.cos(conicTheta);
      const my = b * Math.sin(conicTheta);
      const mf1 = Math.hypot(mx + c, my);
      const mf2 = Math.hypot(mx - c, my);
      const pts = [];
      for (let t = 0; t <= Math.PI * 2 + 0.05; t += 0.05) {
        pts.push(`${toSvgX(a * Math.cos(t)).toFixed(1)},${toSvgY(b * Math.sin(t)).toFixed(1)}`);
      }
      return {
        paths: [pts.join(' ')],
        foci: [
          { label: 'F₁', x: -c, y: 0 },
          { label: 'F₂', x: c, y: 0 },
        ],
        directrices: directrix && directrix < 12 ? [-directrix, directrix] : [],
        M: { x: mx, y: my },
        asymptoteSlope: null,
        summaryTex: `\\frac{x^2}{${fmtNum(a, 1)}^2} + \\frac{y^2}{${fmtNum(b, 1)}^2} = 1`,
        checkLabel: `MF₁ + MF₂ = ${mf1.toFixed(2)} + ${mf2.toFixed(2)} = ${(mf1 + mf2).toFixed(2)} = 2a (${(2 * a).toFixed(2)})`,
        paramsInfo: `c = ${c.toFixed(2)} | Tâm sai e = ${e.toFixed(2)}`,
      };
    }

    if (conicType === 'hyperbola') {
      const ha = Math.max(1.0, conicA * 0.7);
      const hb = Math.max(0.8, conicB);
      const c = Math.sqrt(ha * ha + hb * hb);
      const e = c / ha;
      const directrix = ha / e;
      const tParam = Math.max(-1.35, Math.min(1.35, Math.sin(conicTheta) * 1.35));
      const mx = ha * Math.cosh(tParam);
      const my = hb * Math.sinh(tParam);
      const mf1 = Math.hypot(mx + c, my);
      const mf2 = Math.hypot(mx - c, my);

      const rightPts = [];
      const leftPts = [];
      for (let t = -1.7; t <= 1.7; t += 0.06) {
        const xr = ha * Math.cosh(t);
        const yr = hb * Math.sinh(t);
        if (Math.abs(xr) <= 8 && Math.abs(yr) <= 8) {
          rightPts.push(`${toSvgX(xr).toFixed(1)},${toSvgY(yr).toFixed(1)}`);
          leftPts.push(`${toSvgX(-xr).toFixed(1)},${toSvgY(yr).toFixed(1)}`);
        }
      }
      return {
        paths: [rightPts.join(' '), leftPts.join(' ')],
        foci: [
          { label: 'F₁', x: -c, y: 0 },
          { label: 'F₂', x: c, y: 0 },
        ],
        directrices: [-directrix, directrix],
        M: { x: mx, y: my },
        asymptoteSlope: hb / ha,
        summaryTex: `\\frac{x^2}{${fmtNum(ha, 1)}^2} - \\frac{y^2}{${fmtNum(hb, 1)}^2} = 1`,
        checkLabel: `|MF₁ - MF₂| = |${mf1.toFixed(2)} - ${mf2.toFixed(2)}| = ${Math.abs(mf1 - mf2).toFixed(2)} = 2a (${(2 * ha).toFixed(2)})`,
        paramsInfo: `c = ${c.toFixed(2)} | Tâm sai e = ${e.toFixed(2)}`,
      };
    }

    // Parabola y^2 = 2px
    const pts = [];
    for (let y = -5.2; y <= 5.2; y += 0.1) {
      const x = (y * y) / (2 * p);
      if (x <= 7) pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
    }
    const my = Math.sin(conicTheta) * 3.8;
    const mx = (my * my) / (2 * p);
    const fx = p / 2;
    const mf = Math.hypot(mx - fx, my);
    const dDelta = Math.abs(mx + p / 2);
    return {
      paths: [pts.join(' ')],
      foci: [{ label: 'F', x: fx, y: 0 }],
      directrices: [-p / 2],
      M: { x: mx, y: my },
      asymptoteSlope: null,
      summaryTex: `y^2 = 2 \\cdot ${fmtNum(p, 1)}x`,
      checkLabel: `MF = ${mf.toFixed(2)}  |  d(M, Δ) = ${dDelta.toFixed(2)}  (MF = d(M, Δ))`,
      paramsInfo: `Tiêu điểm F(${(p / 2).toFixed(2)}; 0) | Đường chuẩn Δ: x = ${(-p / 2).toFixed(2)}`,
    };
  }, [conicType, conicA, conicB, conicP, conicTheta, toSvgX, toSvgY]);

  // === MODE 4: TRIG SYNC ===
  const trigData = useMemo(() => {
    const rad = (trigDeg * Math.PI) / 180;
    const sinV = Math.sin(rad);
    const cosV = Math.cos(rad);
    const tanV = Math.abs(cosV) < 1e-4 ? null : sinV / cosV;

    // Left circle center: (130, 180), radius 92
    const cx = 130;
    const cy = 180;
    const r = 92;
    const px = cx + r * cosV;
    const py = cy - r * sinV;

    // Right wave box: x in [275..560], y center 180, amp 92
    const wx0 = 275;
    const wx1 = 560;
    const wy0 = 180;
    const sinPts = [];
    const cosPts = [];
    for (let deg = 0; deg <= 360; deg += 4) {
      const t = (deg * Math.PI) / 180;
      const sx = wx0 + (deg / 360) * (wx1 - wx0);
      sinPts.push(`${sx.toFixed(1)},${(wy0 - r * Math.sin(t)).toFixed(1)}`);
      cosPts.push(`${sx.toFixed(1)},${(wy0 - r * Math.cos(t)).toFixed(1)}`);
    }
    const curWx = wx0 + (trigDeg / 360) * (wx1 - wx0);
    const curSinY = wy0 - r * sinV;
    const curCosY = wy0 - r * cosV;

    return { rad, sinV, cosV, tanV, cx, cy, r, px, py, wx0, wx1, wy0, sinPts, cosPts, curWx, curSinY, curCosY };
  }, [trigDeg]);

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {LAB_MODES.map((m) => {
          const Icon = m.icon;
          const active = labMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setLabMode(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'prism-gradient text-white shadow-md shadow-violet-500/25'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {m.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* SVG Canvas */}
        <div className="lg:col-span-8 rounded-2xl bg-slate-950 border border-white/10 p-3 shadow-inner">
          {labMode !== 'trig' ? (
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-xl bg-[#040814]">
              {/* Grid */}
              {Array.from(
                { length: Math.floor(bounds.xMax) - Math.ceil(bounds.xMin) + 1 },
                (_, idx) => Math.ceil(bounds.xMin) + idx
              ).map((gx) => (
                <line
                  key={`gx-${gx}`}
                  x1={toSvgX(gx)}
                  y1={0}
                  x2={toSvgX(gx)}
                  y2={H}
                  stroke={gx === 0 ? 'rgba(148,163,184,0.55)' : 'rgba(148,163,184,0.12)'}
                  strokeWidth={gx === 0 ? 1.5 : 1}
                />
              ))}
              {Array.from(
                { length: Math.floor(bounds.yMax) - Math.ceil(bounds.yMin) + 1 },
                (_, idx) => Math.ceil(bounds.yMin) + idx
              ).map((gy) => (
                <line
                  key={`gy-${gy}`}
                  x1={0}
                  y1={toSvgY(gy)}
                  x2={W}
                  y2={toSvgY(gy)}
                  stroke={gy === 0 ? 'rgba(148,163,184,0.55)' : 'rgba(148,163,184,0.12)'}
                  strokeWidth={gy === 0 ? 1.5 : 1}
                />
              ))}

              {/* Axis labels */}
              <text x={W - 14} y={toSvgY(0) - 6} fill="#94a3b8" fontSize="11" fontWeight="bold">
                x
              </text>
              <text x={toSvgX(0) + 6} y={14} fill="#94a3b8" fontSize="11" fontWeight="bold">
                y
              </text>
              <text x={toSvgX(0) - 12} y={toSvgY(0) + 14} fill="#64748b" fontSize="10">
                O
              </text>

              {/* === RENDER MODE 1: FUNCTION === */}
              {labMode === 'function' && (
                <>
                  {fnData.integral && (
                    <polygon
                      points={fnData.integral.points}
                      fill="rgba(16, 185, 129, 0.24)"
                      stroke="rgba(16, 185, 129, 0.7)"
                      strokeWidth="1"
                    />
                  )}
                  {fnData.asymptotes.v !== null && (
                    <g>
                      <line
                        x1={toSvgX(fnData.asymptotes.v)}
                        y1={0}
                        x2={toSvgX(fnData.asymptotes.v)}
                        y2={H}
                        stroke="#f43f5e"
                        strokeWidth="1.4"
                        strokeDasharray="6 4"
                      />
                      <text
                        x={toSvgX(fnData.asymptotes.v) + 5}
                        y={18}
                        fill="#fda4af"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        TCĐ: x={fmtNum(fnData.asymptotes.v)}
                      </text>
                    </g>
                  )}
                  {fnData.asymptotes.h !== null && (
                    <g>
                      <line
                        x1={0}
                        y1={toSvgY(fnData.asymptotes.h)}
                        x2={W}
                        y2={toSvgY(fnData.asymptotes.h)}
                        stroke="#fb923c"
                        strokeWidth="1.4"
                        strokeDasharray="6 4"
                      />
                      <text
                        x={10}
                        y={toSvgY(fnData.asymptotes.h) - 6}
                        fill="#fdba74"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        TCN: y={fmtNum(fnData.asymptotes.h)}
                      </text>
                    </g>
                  )}
                  {fnData.asymptotes.slant && (
                    <g>
                      <line
                        x1={toSvgX(bounds.xMin)}
                        y1={toSvgY(
                          fnData.asymptotes.slant.k * bounds.xMin + fnData.asymptotes.slant.q
                        )}
                        x2={toSvgX(bounds.xMax)}
                        y2={toSvgY(
                          fnData.asymptotes.slant.k * bounds.xMax + fnData.asymptotes.slant.q
                        )}
                        stroke="#fbbf24"
                        strokeWidth="1.4"
                        strokeDasharray="6 4"
                      />
                      <text x={10} y={32} fill="#fcd34d" fontSize="10" fontFamily="monospace">
                        TCX: y={fmtNum(fnData.asymptotes.slant.k)}x
                        {fnData.asymptotes.slant.q >= 0 ? '+' : ''}
                        {fmtNum(fnData.asymptotes.slant.q)}
                      </text>
                    </g>
                  )}
                  {fnData.segs.map((pts, i) => (
                    <polyline
                      key={i}
                      fill="none"
                      stroke="#a855f7"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      points={pts}
                    />
                  ))}
                  {fnData.tangent && (
                    <>
                      <line
                        x1={toSvgX(fnData.tangent.x1)}
                        y1={toSvgY(fnData.tangent.y1)}
                        x2={toSvgX(fnData.tangent.x2)}
                        y2={toSvgY(fnData.tangent.y2)}
                        stroke="#22d3ee"
                        strokeWidth="1.9"
                      />
                      <circle
                        cx={toSvgX(fnData.tangent.x0)}
                        cy={toSvgY(fnData.tangent.y0)}
                        r="5"
                        fill="#22d3ee"
                        stroke="#040814"
                        strokeWidth="1.5"
                      />
                    </>
                  )}
                  {fnData.extrema.map((pt, idx) => (
                    <g key={idx}>
                      <circle
                        cx={toSvgX(pt.x)}
                        cy={toSvgY(pt.y)}
                        r="4.8"
                        fill="#f472b6"
                        stroke="#fff"
                        strokeWidth="1.3"
                      />
                      <text
                        x={toSvgX(pt.x) + 7}
                        y={toSvgY(pt.y) - 6}
                        fill="#f9a8d4"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {pt.type}({fmtNum(pt.x, 1)}; {fmtNum(pt.y, 1)})
                      </text>
                    </g>
                  ))}
                </>
              )}

              {/* === RENDER MODE 2: LINEAR PROGRAMMING === */}
              {labMode === 'lp' && (
                <>
                  {lpData.vertices.length >= 3 && (
                    <polygon
                      points={lpData.vertices
                        .map((v) => `${toSvgX(v.x).toFixed(1)},${toSvgY(v.y).toFixed(1)}`)
                        .join(' ')}
                      fill="rgba(139, 92, 246, 0.28)"
                      stroke="#a855f7"
                      strokeWidth="2.2"
                    />
                  )}
                  {lpData.lines.map((ln) =>
                    ln.p1 && ln.p2 ? (
                      <line
                        key={ln.id}
                        x1={toSvgX(ln.p1.x)}
                        y1={toSvgY(ln.p1.y)}
                        x2={toSvgX(ln.p2.x)}
                        y2={toSvgY(ln.p2.y)}
                        stroke="rgba(56, 189, 248, 0.5)"
                        strokeWidth="1.3"
                        strokeDasharray="4 4"
                      />
                    ) : null
                  )}
                  {lpData.vertices.map((v) => {
                    const isMax = Math.abs(v.val - lpData.maxVal) < 1e-4;
                    const isMin = Math.abs(v.val - lpData.minVal) < 1e-4;
                    const color = isMax ? '#10b981' : isMin ? '#f43f5e' : '#38bdf8';
                    return (
                      <g key={v.name}>
                        <circle
                          cx={toSvgX(v.x)}
                          cy={toSvgY(v.y)}
                          r={isMax || isMin ? 6 : 4.5}
                          fill={color}
                          stroke="#fff"
                          strokeWidth="1.5"
                        />
                        <text
                          x={toSvgX(v.x) + 7}
                          y={toSvgY(v.y) - 7}
                          fill={color}
                          fontSize="10.5"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {v.name}({fmtNum(v.x, 1)};{fmtNum(v.y, 1)})
                          {isMax ? ' ★MAX' : isMin ? ' ▼MIN' : ''}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}

              {/* === RENDER MODE 3: CONICS === */}
              {labMode === 'conic' && (
                <>
                  {conicData.directrices.map((dx, i) => (
                    <g key={i}>
                      <line
                        x1={toSvgX(dx)}
                        y1={0}
                        x2={toSvgX(dx)}
                        y2={H}
                        stroke="#fb923c"
                        strokeWidth="1.3"
                        strokeDasharray="5 4"
                      />
                      <text x={toSvgX(dx) + 4} y={16} fill="#fdba74" fontSize="10" fontFamily="monospace">
                        Δ
                      </text>
                    </g>
                  ))}
                  {conicData.asymptoteSlope !== null && (
                    <>
                      <line
                        x1={toSvgX(bounds.xMin)}
                        y1={toSvgY(conicData.asymptoteSlope * bounds.xMin)}
                        x2={toSvgX(bounds.xMax)}
                        y2={toSvgY(conicData.asymptoteSlope * bounds.xMax)}
                        stroke="rgba(148,163,184,0.45)"
                        strokeDasharray="4 4"
                      />
                      <line
                        x1={toSvgX(bounds.xMin)}
                        y1={toSvgY(-conicData.asymptoteSlope * bounds.xMin)}
                        x2={toSvgX(bounds.xMax)}
                        y2={toSvgY(-conicData.asymptoteSlope * bounds.xMax)}
                        stroke="rgba(148,163,184,0.45)"
                        strokeDasharray="4 4"
                      />
                    </>
                  )}
                  {conicData.paths.map((pts, i) => (
                    <polyline
                      key={i}
                      fill="none"
                      stroke="#a855f7"
                      strokeWidth="2.8"
                      points={pts}
                    />
                  ))}
                  {conicData.foci.map((f) => (
                    <g key={f.label}>
                      <line
                        x1={toSvgX(f.x)}
                        y1={toSvgY(f.y)}
                        x2={toSvgX(conicData.M.x)}
                        y2={toSvgY(conicData.M.y)}
                        stroke="#22d3ee"
                        strokeWidth="1.6"
                      />
                      <circle cx={toSvgX(f.x)} cy={toSvgY(f.y)} r="4.5" fill="#fbbf24" />
                      <text
                        x={toSvgX(f.x) - 6}
                        y={toSvgY(f.y) + 15}
                        fill="#fde047"
                        fontSize="10.5"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {f.label}
                      </text>
                    </g>
                  ))}
                  {conicType === 'parabola' && (
                    <line
                      x1={toSvgX(conicData.directrices[0])}
                      y1={toSvgY(conicData.M.y)}
                      x2={toSvgX(conicData.M.x)}
                      y2={toSvgY(conicData.M.y)}
                      stroke="#fb923c"
                      strokeWidth="1.6"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={toSvgX(conicData.M.x)}
                    cy={toSvgY(conicData.M.y)}
                    r="5.5"
                    fill="#ec4899"
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={toSvgX(conicData.M.x) + 8}
                    y={toSvgY(conicData.M.y) - 6}
                    fill="#f9a8d4"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    M
                  </text>
                </>
              )}
            </svg>
          ) : (
            /* === RENDER MODE 4: TRIG SYNC === */
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-xl bg-[#040814]">
              {/* Unit Circle Axes */}
              <line x1={20} y1={trigData.cy} x2={245} y2={trigData.cy} stroke="rgba(148,163,184,0.45)" />
              <line x1={trigData.cx} y1={45} x2={trigData.cx} y2={315} stroke="rgba(148,163,184,0.45)" />
              <circle
                cx={trigData.cx}
                cy={trigData.cy}
                r={trigData.r}
                fill="none"
                stroke="rgba(168, 85, 247, 0.55)"
                strokeWidth="2"
              />
              {/* Angle arc */}
              <line
                x1={trigData.cx}
                y1={trigData.cy}
                x2={trigData.px}
                y2={trigData.py}
                stroke="#fbbf24"
                strokeWidth="2.4"
              />
              {/* Cos projection */}
              <line
                x1={trigData.cx}
                y1={trigData.cy}
                x2={trigData.px}
                y2={trigData.cy}
                stroke="#22d3ee"
                strokeWidth="3"
              />
              <line
                x1={trigData.px}
                y1={trigData.py}
                x2={trigData.px}
                y2={trigData.cy}
                stroke="rgba(34,211,238,0.45)"
                strokeDasharray="4 3"
              />
              {/* Sin projection & horizontal bridge to wave */}
              <line
                x1={trigData.cx}
                y1={trigData.cy}
                x2={trigData.cx}
                y2={trigData.py}
                stroke="#ec4899"
                strokeWidth="3"
              />
              <line
                x1={trigData.px}
                y1={trigData.py}
                x2={trigData.curWx}
                y2={trigData.curSinY}
                stroke="rgba(236, 72, 153, 0.55)"
                strokeWidth="1.3"
                strokeDasharray="4 4"
              />
              <circle cx={trigData.px} cy={trigData.py} r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.5" />
              <text x={22} y={30} fill="#94a3b8" fontSize="11" fontFamily="monospace">
                Đường tròn đơn vị (R = 1)
              </text>

              {/* Wave Axes */}
              <line x1={trigData.wx0} y1={trigData.wy0} x2={trigData.wx1} y2={trigData.wy0} stroke="rgba(148,163,184,0.45)" />
              <line x1={trigData.wx0} y1={55} x2={trigData.wx0} y2={305} stroke="rgba(148,163,184,0.45)" />
              {[0, 90, 180, 270, 360].map((d) => {
                const sx = trigData.wx0 + (d / 360) * (trigData.wx1 - trigData.wx0);
                return (
                  <g key={d}>
                    <line x1={sx} y1={65} x2={sx} y2={295} stroke="rgba(148,163,184,0.12)" />
                    <text x={sx - 8} y={310} fill="#64748b" fontSize="9.5" fontFamily="monospace">
                      {d}°
                    </text>
                  </g>
                );
              })}
              <polyline fill="none" stroke="#ec4899" strokeWidth="2.4" points={trigData.sinPts.join(' ')} />
              <polyline fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="5 3" points={trigData.cosPts.join(' ')} />
              <circle cx={trigData.curWx} cy={trigData.curSinY} r="5" fill="#ec4899" stroke="#fff" strokeWidth="1.4" />
              <circle cx={trigData.curWx} cy={trigData.curCosY} r="4.5" fill="#22d3ee" stroke="#fff" strokeWidth="1.2" />
              <text x={trigData.wx0 + 6} y={30} fill="#94a3b8" fontSize="11" fontFamily="monospace">
                Sóng sin(α) [hồng] &amp; cos(α) [cyan]
              </text>
            </svg>
          )}
        </div>

        {/* Control Panel */}
        <div className="lg:col-span-4 bento-card p-4 space-y-3.5 text-xs">
          {/* === CONTROLS MODE 1 === */}
          {labMode === 'function' && (
            <>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-violet-400" />
                  Khảo sát hàm số
                </span>
                <button
                  type="button"
                  onClick={() => handleFnTypeChange(fnType)}
                  className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FN_TYPES.map((ft) => (
                  <button
                    key={ft.id}
                    type="button"
                    onClick={() => handleFnTypeChange(ft.id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                      fnType === ft.id
                        ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                        : 'bg-slate-800/70 text-slate-400 border border-white/5'
                    }`}
                  >
                    {ft.label}
                  </button>
                ))}
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-white/10 text-center overflow-x-auto">
                <Katex tex={fnData.tex} className="text-sm text-violet-300" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(fnType === 'rat21' ? ['a', 'b', 'c', 'm', 'n'] : ['a', 'b', 'c', 'd']).map((k) => (
                  <label key={k} className="block space-y-0.5">
                    <div className="flex justify-between font-mono text-[11px] text-slate-400">
                      <span>{k}</span>
                      <span className="text-white font-bold">{fnParams[k]}</span>
                    </div>
                    <input
                      type="range"
                      min={-4}
                      max={4}
                      step={0.5}
                      value={fnParams[k]}
                      onChange={(e) => setFnParams((p) => ({ ...p, [k]: Number(e.target.value) }))}
                      className="w-full accent-violet-500 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
              <div className="pt-2 border-t border-white/10 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-semibold text-cyan-400 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> Tiếp tuyến trượt x₀ = {x0}
                  </span>
                  <input
                    type="checkbox"
                    checked={showTangent}
                    onChange={(e) => setShowTangent(e.target.checked)}
                    className="accent-cyan-400"
                  />
                </label>
                {showTangent && (
                  <>
                    <input
                      type="range"
                      min={-4.5}
                      max={4.5}
                      step={0.1}
                      value={x0}
                      onChange={(e) => setX0(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    {fnData.tangent && (
                      <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/25 font-mono text-[11px] text-cyan-200">
                        k = f&apos;({x0}) = <strong>{fnData.tangent.k.toFixed(2)}</strong> | y₀ ={' '}
                        {fnData.tangent.y0.toFixed(2)}
                      </div>
                    )}
                  </>
                )}
                <label className="flex items-center justify-between cursor-pointer pt-1">
                  <span className="font-semibold text-emerald-400">Tô tích phân ∫[p, q]</span>
                  <input
                    type="checkbox"
                    checked={showIntegral}
                    onChange={(e) => setShowIntegral(e.target.checked)}
                    className="accent-emerald-400"
                  />
                </label>
                {showIntegral && (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-0.5">
                        <span className="font-mono text-[11px] text-slate-400">p = {intA}</span>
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
                        <span className="font-mono text-[11px] text-slate-400">q = {intB}</span>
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
                    {fnData.integral && (
                      <div className="font-mono text-[11px] text-emerald-300">
                        ∫ f(x)dx ≈ {fnData.integral.area.toFixed(3)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* === CONTROLS MODE 2: LP === */}
          {labMode === 'lp' && (
            <>
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Hệ Bất Phương Trình</span>
                <button
                  type="button"
                  onClick={() => setConstraints(DEFAULT_LP_CONSTRAINTS)}
                  className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {constraints.map((con) => (
                  <label
                    key={con.id}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-white/10 cursor-pointer"
                  >
                    <span className="font-mono text-[11px] text-slate-200">{con.label}</span>
                    <input
                      type="checkbox"
                      checked={con.active}
                      onChange={(e) =>
                        setConstraints((prev) =>
                          prev.map((item) =>
                            item.id === con.id ? { ...item, active: e.target.checked } : item
                          )
                        )
                      }
                      className="accent-violet-500"
                    />
                  </label>
                ))}
              </div>
              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="font-bold text-cyan-300">
                  Hàm mục tiêu: <Katex tex={`F(x,y) = ${objAlpha}x ${objBeta >= 0 ? '+' : ''}${objBeta}y`} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-0.5">
                    <span className="font-mono text-[11px] text-slate-400">α = {objAlpha}</span>
                    <input
                      type="range"
                      min={-5}
                      max={6}
                      step={1}
                      value={objAlpha}
                      onChange={(e) => setObjAlpha(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="font-mono text-[11px] text-slate-400">β = {objBeta}</span>
                    <input
                      type="range"
                      min={-5}
                      max={6}
                      step={1}
                      value={objBeta}
                      onChange={(e) => setObjBeta(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                </div>
                <div className="rounded-xl bg-slate-900/80 border border-white/10 p-2 max-h-40 overflow-y-auto">
                  <table className="w-full font-mono text-[11px]">
                    <thead>
                      <tr className="text-slate-400 border-b border-white/10">
                        <th className="text-left py-1">Đỉnh</th>
                        <th className="text-left py-1">(x; y)</th>
                        <th className="text-right py-1">F(x,y)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lpData.vertices.map((v) => {
                        const isMax = Math.abs(v.val - lpData.maxVal) < 1e-4;
                        const isMin = Math.abs(v.val - lpData.minVal) < 1e-4;
                        return (
                          <tr
                            key={v.name}
                            className={
                              isMax
                                ? 'text-emerald-300 font-bold'
                                : isMin
                                  ? 'text-rose-300 font-bold'
                                  : 'text-slate-300'
                            }
                          >
                            <td className="py-1">{v.name}</td>
                            <td className="py-1">
                              ({fmtNum(v.x, 1)}; {fmtNum(v.y, 1)})
                            </td>
                            <td className="py-1 text-right">
                              {fmtNum(v.val, 2)} {isMax ? 'MAX' : isMin ? 'MIN' : ''}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* === CONTROLS MODE 3: CONICS === */}
          {labMode === 'conic' && (
            <>
              <div className="font-bold text-white">Chọn đường Conic</div>
              <div className="flex flex-wrap gap-1.5">
                {CONIC_TYPES.map((ct) => (
                  <button
                    key={ct.id}
                    type="button"
                    onClick={() => setConicType(ct.id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                      conicType === ct.id
                        ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                        : 'bg-slate-800/70 text-slate-400 border border-white/5'
                    }`}
                  >
                    {ct.label}
                  </button>
                ))}
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-white/10 text-center">
                <Katex tex={conicData.summaryTex} className="text-sm text-violet-300" />
              </div>
              {conicType !== 'parabola' ? (
                <div className="space-y-2">
                  <label className="block space-y-0.5">
                    <div className="flex justify-between font-mono text-[11px] text-slate-400">
                      <span>Bán trục lớn a</span>
                      <span className="text-white font-bold">{conicA.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={1.8}
                      max={5.5}
                      step={0.1}
                      value={conicA}
                      onChange={(e) => setConicA(Number(e.target.value))}
                      className="w-full accent-violet-500"
                    />
                  </label>
                  <label className="block space-y-0.5">
                    <div className="flex justify-between font-mono text-[11px] text-slate-400">
                      <span>Bán trục nhỏ b</span>
                      <span className="text-white font-bold">{conicB.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.8}
                      max={4.5}
                      step={0.1}
                      value={conicB}
                      onChange={(e) => setConicB(Number(e.target.value))}
                      className="w-full accent-violet-500"
                    />
                  </label>
                </div>
              ) : (
                <label className="block space-y-0.5">
                  <div className="flex justify-between font-mono text-[11px] text-slate-400">
                    <span>Tham số tiêu p</span>
                    <span className="text-white font-bold">{conicP.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={4.0}
                    step={0.2}
                    value={conicP}
                    onChange={(e) => setConicP(Number(e.target.value))}
                    className="w-full accent-violet-500"
                  />
                </label>
              )}
              <label className="block space-y-0.5 pt-1">
                <div className="flex justify-between font-mono text-[11px] text-cyan-300">
                  <span>Di chuyển điểm M trên Conic</span>
                  <span>{conicTheta.toFixed(2)} rad</span>
                </div>
                <input
                  type="range"
                  min={-3.14}
                  max={3.14}
                  step={0.05}
                  value={conicTheta}
                  onChange={(e) => setConicTheta(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </label>
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 font-mono text-[11px] text-cyan-200 space-y-1">
                <div>{conicData.checkLabel}</div>
                <div className="text-slate-400">{conicData.paramsInfo}</div>
              </div>
            </>
          )}

          {/* === CONTROLS MODE 4: TRIG === */}
          {labMode === 'trig' && (
            <>
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Góc lượng giác α</span>
                <button
                  type="button"
                  onClick={() => setTrigPlaying((p) => !p)}
                  className="px-2.5 py-1 rounded-lg bg-violet-500/20 text-violet-300 border border-violet-500/40 flex items-center gap-1 cursor-pointer"
                >
                  {trigPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {trigPlaying ? 'Dừng' : 'Quay'}
                </button>
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between font-mono text-[11px] text-amber-300">
                  <span>α = {trigDeg}°</span>
                  <span>{(trigData.rad / Math.PI).toFixed(2)}π rad</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={trigDeg}
                  onChange={(e) => setTrigDeg(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </label>
              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/25">
                  <div className="text-[10px] text-pink-300">sin α</div>
                  <div className="text-sm font-bold text-white">{trigData.sinV.toFixed(3)}</div>
                </div>
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
                  <div className="text-[10px] text-cyan-300">cos α</div>
                  <div className="text-sm font-bold text-white">{trigData.cosV.toFixed(3)}</div>
                </div>
                <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/25">
                  <div className="text-[10px] text-violet-300">tan α</div>
                  <div className="text-sm font-bold text-white">
                    {trigData.tanV === null ? '∞' : trigData.tanV.toFixed(2)}
                  </div>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-white/10 text-[11px] text-slate-300 space-y-1">
                <div>
                  <Katex tex="\\sin^2\\alpha + \\cos^2\\alpha = 1" />
                </div>
                <div className="text-slate-400">
                  Kéo góc α để thấy tung độ điểm M trên đường tròn truyền ngang sang đồ thị sóng sin(α).
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
