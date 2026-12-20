export interface CalculusPreset {
  id: string;
  title: string;
  formulaLabel: string;
  domain: [number, number];
  yRange: [number, number];
  defaultM: number;
  evalF: (x: number) => number;
  evalG?: (x: number) => number;
  gLabel?: string;
  integralBounds: [number, number];
  trapNote: string;
}

export interface ExtremumPoint {
  x: number;
  y: number;
  kind: 'max' | 'min';
}

export interface GhepTrucColumn {
  xLabel: string;
  uVal: number;
  fuVal: number;
  isInsertedRoot?: boolean;
}

export interface GhepTrucResult {
  columns: GhepTrucColumn[];
  extremaCount: number;
  intersectionsWithM: number;
  minVal: number;
  maxVal: number;
  steps: string[];
}

export interface IntegralMetrics {
  signedIntegral: number;
  enclosedArea: number;
  volumeRevolution: number;
}

export const CALCULUS_PRESETS: CalculusPreset[] = [
  {
    id: 'cubic-m',
    title: 'Bậc 3 & Tương giao y = m',
    formulaLabel: 'f(x) = x³ − 3x + 1',
    domain: [-2.6, 2.6],
    yRange: [-4.5, 5.5],
    defaultM: 1,
    evalF: (x) => x * x * x - 3 * x + 1,
    evalG: (x) => 0.5 * x + 0.5,
    gLabel: 'g(x) = 0.5x + 0.5',
    integralBounds: [-1, 2],
    trapNote: 'Tại m = −1 hoặc m = 3 đường thẳng y = m tiếp xúc cực trị (2 nghiệm, không phải 3 nghiệm).',
  },
  {
    id: 'quartic-w',
    title: 'Trùng phương W-shape',
    formulaLabel: 'f(x) = x⁴ − 4x² + 2',
    domain: [-2.4, 2.4],
    yRange: [-3.5, 5.5],
    defaultM: 0,
    evalF: (x) => x ** 4 - 4 * x * x + 2,
    evalG: () => 0,
    gLabel: 'g(x) = 0',
    integralBounds: [-1.5, 1.5],
    trapNote: 'Hàm trùng phương có ab < 0 luôn có 3 cực trị; muốn có 4 nghiệm phân biệt thì y_CT < m < y_CĐ.',
  },
  {
    id: 'rational-oblique',
    title: 'Phân thức (x² − 2x + 2)/(x − 1)',
    formulaLabel: 'f(x) = (x² − 2x + 2) / (x − 1)',
    domain: [-3.5, 5.5],
    yRange: [-6, 6],
    defaultM: 2.5,
    evalF: (x) => (Math.abs(x - 1) < 1e-4 ? NaN : (x * x - 2 * x + 2) / (x - 1)),
    evalG: (x) => x - 1,
    gLabel: 'Tiệm cận xiên y = x − 1',
    integralBounds: [1.5, 3.5],
    trapNote: 'Bẫy GDPT 2018: Tiệm cận đứng x = 1 làm gián đoạn hàm, KHÔNG lấy cận tích phân đi qua x = 1.',
  },
  {
    id: 'abs-shift',
    title: 'Hàm trị tuyệt đối |x³ − 3x|',
    formulaLabel: 'f(x) = |x³ − 3x|',
    domain: [-2.4, 2.4],
    yRange: [-1, 5],
    defaultM: 1.5,
    evalF: (x) => Math.abs(x * x * x - 3 * x),
    evalG: () => 1,
    gLabel: 'g(x) = 1',
    integralBounds: [0, 2],
    trapNote: 'Số cực trị của |g(x)| = (số cực trị của g) + (số nghiệm đơn cắt trục Ox của g).',
  },
];

export function numericalDerivative(fn: (x: number) => number, x: number, h = 1e-4): number {
  const f1 = fn(x + h);
  const f0 = fn(x - h);
  if (!Number.isFinite(f1) || !Number.isFinite(f0)) return NaN;
  return (f1 - f0) / (2 * h);
}

export function findExtrema(
  fn: (x: number) => number,
  xMin: number,
  xMax: number,
  steps = 400
): ExtremumPoint[] {
  const dx = (xMax - xMin) / steps;
  const extrema: ExtremumPoint[] = [];
  let prevD = numericalDerivative(fn, xMin + dx);

  for (let i = 2; i < steps - 1; i += 1) {
    const x = xMin + i * dx;
    const curD = numericalDerivative(fn, x);
    if (!Number.isFinite(prevD) || !Number.isFinite(curD)) {
      prevD = curD;
      continue;
    }
    if ((prevD > 0 && curD <= 0) || (prevD < 0 && curD >= 0)) {
      // Refine by bisection on derivative sign change (with vertical asymptote jump guard)
      let lo = x - dx;
      let hi = x;
      for (let k = 0; k < 24; k += 1) {
        const mid = (lo + hi) / 2;
        const dMid = numericalDerivative(fn, mid, 1e-5);
        if (!Number.isFinite(dMid)) break;
        if ((prevD > 0 && dMid > 0) || (prevD < 0 && dMid < 0)) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      const xRef = (lo + hi) / 2;
      const yRef = fn(xRef);
      const leftY = fn(xRef - dx);
      const rightY = fn(xRef + dx);
      if (
        Number.isFinite(yRef) &&
        Math.abs(yRef) < 500 &&
        Number.isFinite(leftY) &&
        Number.isFinite(rightY) &&
        Math.abs(leftY - yRef) < 50 &&
        Math.abs(rightY - yRef) < 50
      ) {
        const rx = Math.round(xRef * 1000) / 1000;
        const ry = Math.round(yRef * 1000) / 1000;
        if (yRef >= leftY && yRef >= rightY) {
          extrema.push({ x: rx, y: ry, kind: 'max' });
        } else if (yRef <= leftY && yRef <= rightY) {
          extrema.push({ x: rx, y: ry, kind: 'min' });
        }
      }
    }
    prevD = curD;
  }

  return extrema;
}

export function countIntersectionsWithM(
  fn: (x: number) => number,
  m: number,
  xMin: number,
  xMax: number,
  steps = 500
): number[] {
  const candidates: number[] = [];
  const dx = (xMax - xMin) / steps;
  const dedupTol = Math.max(dx * 2.5, 1e-2);

  // Check left endpoint
  const yStart = fn(xMin) - m;
  if (Number.isFinite(yStart) && Math.abs(yStart) < 1e-3) {
    candidates.push(xMin);
  }

  let prevX = xMin;
  let prevVal = yStart;

  for (let i = 1; i <= steps; i += 1) {
    const x = xMin + i * dx;
    const val = fn(x) - m;
    if (!Number.isFinite(prevVal) || !Number.isFinite(val)) {
      prevX = x;
      prevVal = val;
      continue;
    }
    if (Math.abs(val) < 1e-3) {
      candidates.push(x);
    } else if (prevVal * val < 0 && Math.abs(val - prevVal) < 25) {
      // Refine crossing by bisection so tangent roots aren't missed or skewed
      let lo = prevX;
      let hi = x;
      let fLo = prevVal;
      for (let k = 0; k < 20; k += 1) {
        const mid = (lo + hi) / 2;
        const fMid = fn(mid) - m;
        if (!Number.isFinite(fMid)) break;
        if (Math.abs(fMid) < 1e-7) {
          lo = mid;
          hi = mid;
          break;
        }
        if (fLo * fMid <= 0) {
          hi = mid;
        } else {
          lo = mid;
          fLo = fMid;
        }
      }
      candidates.push((lo + hi) / 2);
    }
    prevX = x;
    prevVal = val;
  }

  // Also include local extrema / cusps where y = m is tangent to f(x)
  const extrema = findExtrema(fn, xMin, xMax, 400);
  for (const ext of extrema) {
    const yExt = fn(ext.x);
    if (Number.isFinite(yExt) && Math.abs(yExt - m) < 5e-3) {
      candidates.push(ext.x);
    }
  }

  // Sort & deduplicate close roots
  candidates.sort((a, b) => a - b);
  const roots: number[] = [];
  for (const r of candidates) {
    if (roots.length === 0 || Math.abs(r - roots[roots.length - 1]) > dedupTol) {
      roots.push(Math.round(r * 1000) / 1000);
    }
  }

  return roots;
}

export function simpsonIntegral(
  fn: (x: number) => number,
  a: number,
  b: number,
  n = 200
): number {
  if (Math.abs(b - a) < 1e-9) return 0;
  const intervals = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / intervals;
  let sum = fn(a) + fn(b);
  if (!Number.isFinite(sum)) return NaN;

  for (let i = 1; i < intervals; i += 1) {
    const y = fn(a + i * h);
    if (!Number.isFinite(y)) return NaN;
    sum += (i % 2 === 0 ? 2 : 4) * y;
  }
  return (sum * h) / 3;
}

export function computeIntegralMetrics(
  f: (x: number) => number,
  g: ((x: number) => number) | undefined,
  a: number,
  b: number
): IntegralMetrics {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const gFn = g || (() => 0);
  const signedIntegral = simpsonIntegral(f, lo, hi, 200);
  const enclosedArea = simpsonIntegral((x) => Math.abs(f(x) - gFn(x)), lo, hi, 240);
  const volumeRevolution = Math.PI * simpsonIntegral((x) => {
    const y = f(x);
    return y * y;
  }, lo, hi, 200);

  return {
    signedIntegral,
    enclosedArea,
    volumeRevolution,
  };
}

/**
 * Ghép trục (Composite Axis Method) for y = f(u(x))
 * Outer f(t) = t³ - 3t + cOffset (extrema at t = -1 -> 2+cOffset, t = +1 -> -2+cOffset)
 * Supports inner u(x) presets:
 *  - 'quad': u(x) = x² - 2x (min = -1 at x = 1)
 *  - 'sin': u(x) = 2*sin(x) on [0, 2π] (0 -> 2 -> -2 -> 0)
 *  - 'cubic-inner': u(x) = x³ - 3x on [-2, 2] (-2 -> 2 -> -2 -> 2)
 */
export function buildGhepTrucTable(
  innerPreset: 'quad' | 'sin' | 'cubic-inner',
  mLine: number,
  shiftC = 0
): GhepTrucResult {
  const outerF = (t: number) => t * t * t - 3 * t + shiftC;
  const outerExtremaT = [-1, 1];

  let baseNodes: { xLabel: string; uVal: number }[];
  if (innerPreset === 'sin') {
    baseNodes = [
      { xLabel: '0', uVal: 0 },
      { xLabel: 'π/2', uVal: 2 },
      { xLabel: '3π/2', uVal: -2 },
      { xLabel: '2π', uVal: 0 },
    ];
  } else if (innerPreset === 'cubic-inner') {
    baseNodes = [
      { xLabel: '-2', uVal: -2 },
      { xLabel: '-1', uVal: 2 },
      { xLabel: '1', uVal: -2 },
      { xLabel: '2', uVal: 2 },
    ];
  } else {
    // quad: u(x) = x² - 2x on [-1, 3] => u(-1)=3, u(1)=-1, u(3)=3
    baseNodes = [
      { xLabel: '-1', uVal: 3 },
      { xLabel: '1', uVal: -1 },
      { xLabel: '3', uVal: 3 },
    ];
  }

  const columns: GhepTrucColumn[] = [];
  for (let i = 0; i < baseNodes.length; i += 1) {
    const curr = baseNodes[i];
    columns.push({
      xLabel: curr.xLabel,
      uVal: curr.uVal,
      fuVal: Math.round(outerF(curr.uVal) * 100) / 100,
    });

    if (i < baseNodes.length - 1) {
      const next = baseNodes[i + 1];
      const ascending = next.uVal > curr.uVal;
      const inserted = outerExtremaT
        .filter((tCrit) =>
          ascending ? tCrit > curr.uVal && tCrit < next.uVal : tCrit < curr.uVal && tCrit > next.uVal
        )
        .sort((a, b) => (ascending ? a - b : b - a));

      for (const tCrit of inserted) {
        columns.push({
          xLabel: '·',
          uVal: tCrit,
          fuVal: Math.round(outerF(tCrit) * 100) / 100,
          isInsertedRoot: true,
        });
      }
    }
  }

  // Count strict interior extrema of f(u(x))
  let extremaCount = 0;
  for (let i = 1; i < columns.length - 1; i += 1) {
    const prev = columns[i - 1].fuVal;
    const cur = columns[i].fuVal;
    const next = columns[i + 1].fuVal;
    if ((cur > prev && cur > next) || (cur < prev && cur < next)) {
      extremaCount += 1;
    }
  }

  // Count intersections of piecewise-monotone stitched curve with horizontal line y = mLine
  let intersectionsWithM = 0;
  const eps = 1e-6;
  for (let i = 0; i < columns.length; i += 1) {
    if (Math.abs(columns[i].fuVal - mLine) < eps) {
      intersectionsWithM += 1;
    }
    if (i < columns.length - 1) {
      const y1 = columns[i].fuVal;
      const y2 = columns[i + 1].fuVal;
      // Only count strict interior crossings (endpoints are already counted above)
      if (Math.abs(y1 - mLine) >= eps && Math.abs(y2 - mLine) >= eps && (y1 - mLine) * (y2 - mLine) < 0) {
        intersectionsWithM += 1;
      }
    }
  }

  const vals = columns.map((c) => c.fuVal);
  const steps = [
    `Bước 1 (Dòng x → u): Xác định các điểm cực trị của hàm trong u(x) và tính giá trị u tại đó.`,
    `Bước 2 (Chèn cực trị f): Trên mỗi khoảng biến thiên của u, chèn các điểm cực trị t = −1 và t = 1 của f(t) nằm lọt giữa hai đầu.`,
    `Bước 3 (Đọc dòng f(u)): Tính f(u) tại từng cột (${columns.map((c) => c.fuVal).join(' → ')}) để đếm ${extremaCount} cực trị và ${intersectionsWithM} giao điểm với y = ${mLine}.`,
  ];

  return {
    columns,
    extremaCount,
    intersectionsWithM,
    minVal: Math.min(...vals),
    maxVal: Math.max(...vals),
    steps,
  };
}
