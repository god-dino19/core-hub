export interface BayesTreeResult {
  pA: number;
  pNotA: number;
  pAandB: number;
  pAandNotB: number;
  pNotAandB: number;
  pNotAandNotB: number;
  pB: number;
  pNotB: number;
  pAgivenB: number;
  pAgivenNotB: number;
}

export interface GroupedBin {
  lo: number;
  hi: number;
  freq: number;
}

export interface GroupedStatsResult {
  n: number;
  mean: number;
  variance: number;
  stdDev: number;
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
}

export interface Venn3Counts {
  onlyA: number;
  onlyB: number;
  onlyC: number;
  abOnly: number;
  bcOnly: number;
  caOnly: number;
  abc: number;
  unionTotal: number;
  outside: number;
  isValid: boolean;
  warnings: string[];
}

export interface GrowthComparison {
  absoluteDiff: number; // điểm % hoặc đơn vị tuyệt đối
  relativeGrowthPct: number; // % tăng trưởng tương đối
  trapExplanation: string;
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
}

export function solveBayesTree(
  pA: number,
  pBgivenA: number,
  pBgivenNotA: number
): BayesTreeResult {
  const a = Math.min(1, Math.max(0, pA));
  const ba = Math.min(1, Math.max(0, pBgivenA));
  const bna = Math.min(1, Math.max(0, pBgivenNotA));
  const notA = 1 - a;

  const pAandB = a * ba;
  const pAandNotB = a * (1 - ba);
  const pNotAandB = notA * bna;
  const pNotAandNotB = notA * (1 - bna);

  const pB = pAandB + pNotAandB;
  const pNotB = 1 - pB;

  const pAgivenB = pB > 1e-12 ? pAandB / pB : 0;
  const pAgivenNotB = pNotB > 1e-12 ? pAandNotB / pNotB : 0;

  return {
    pA: a,
    pNotA: notA,
    pAandB,
    pAandNotB,
    pNotAandB,
    pNotAandNotB,
    pB,
    pNotB,
    pAgivenB,
    pAgivenNotB,
  };
}

function interpolateQuartile(bins: GroupedBin[], targetPos: number): number {
  let cum = 0;
  for (const bin of bins) {
    const prevCum = cum;
    cum += bin.freq;
    if (cum >= targetPos && bin.freq > 0) {
      const width = bin.hi - bin.lo;
      return bin.lo + ((targetPos - prevCum) / bin.freq) * width;
    }
  }
  return bins.length > 0 ? bins[bins.length - 1].hi : 0;
}

export function computeGroupedStats(bins: GroupedBin[]): GroupedStatsResult {
  const valid = bins.filter((b) => b.freq >= 0 && b.hi > b.lo);
  const n = valid.reduce((s, b) => s + b.freq, 0);
  if (n <= 0) {
    return {
      n: 0,
      mean: 0,
      variance: 0,
      stdDev: 0,
      q1: 0,
      q2: 0,
      q3: 0,
      iqr: 0,
      lowerFence: 0,
      upperFence: 0,
    };
  }

  const mean =
    valid.reduce((s, b) => s + ((b.lo + b.hi) / 2) * b.freq, 0) / n;
  const variance =
    valid.reduce((s, b) => {
      const mid = (b.lo + b.hi) / 2;
      return s + b.freq * (mid - mean) * (mid - mean);
    }, 0) / n;
  const stdDev = Math.sqrt(variance);

  const q1 = interpolateQuartile(valid, n * 0.25);
  const q2 = interpolateQuartile(valid, n * 0.5);
  const q3 = interpolateQuartile(valid, n * 0.75);
  const iqr = q3 - q1;

  return {
    n,
    mean,
    variance,
    stdDev,
    q1,
    q2,
    q3,
    iqr,
    lowerFence: q1 - 1.5 * iqr,
    upperFence: q3 + 1.5 * iqr,
  };
}

export function computeVenn3(
  totalU: number,
  nA: number,
  nB: number,
  nC: number,
  nAB: number,
  nBC: number,
  nCA: number,
  nABC: number
): Venn3Counts {
  const warnings: string[] = [];
  const abcRaw = nABC;
  const abOnlyRaw = nAB - abcRaw;
  const bcOnlyRaw = nBC - abcRaw;
  const caOnlyRaw = nCA - abcRaw;
  const onlyARaw = nA - abOnlyRaw - caOnlyRaw - abcRaw;
  const onlyBRaw = nB - abOnlyRaw - bcOnlyRaw - abcRaw;
  const onlyCRaw = nC - bcOnlyRaw - caOnlyRaw - abcRaw;
  const unionRaw = onlyARaw + onlyBRaw + onlyCRaw + abOnlyRaw + bcOnlyRaw + caOnlyRaw + abcRaw;
  const outsideRaw = totalU - unionRaw;

  if (abcRaw < 0) warnings.push('Phần giao cả 3 tập n(A∩B∩C) không thể âm.');
  if (abOnlyRaw < 0) warnings.push(`Vùng chỉ (A∩B) bị âm (${abOnlyRaw}): cần n(A∩B) ≥ n(A∩B∩C).`);
  if (bcOnlyRaw < 0) warnings.push(`Vùng chỉ (B∩C) bị âm (${bcOnlyRaw}): cần n(B∩C) ≥ n(A∩B∩C).`);
  if (caOnlyRaw < 0) warnings.push(`Vùng chỉ (C∩A) bị âm (${caOnlyRaw}): cần n(C∩A) ≥ n(A∩B∩C).`);
  if (onlyARaw < 0) warnings.push(`Vùng chỉ A bị âm (${onlyARaw}): tổng các phần giao vượt quá n(A).`);
  if (onlyBRaw < 0) warnings.push(`Vùng chỉ B bị âm (${onlyBRaw}): tổng các phần giao vượt quá n(B).`);
  if (onlyCRaw < 0) warnings.push(`Vùng chỉ C bị âm (${onlyCRaw}): tổng các phần giao vượt quá n(C).`);
  if (outsideRaw < 0) warnings.push(`Hợp n(A∪B∪C) = ${unionRaw} vượt quá tổng không gian U = ${totalU}.`);

  const abc = Math.max(0, abcRaw);
  const abOnly = Math.max(0, abOnlyRaw);
  const bcOnly = Math.max(0, bcOnlyRaw);
  const caOnly = Math.max(0, caOnlyRaw);
  const onlyA = Math.max(0, onlyARaw);
  const onlyB = Math.max(0, onlyBRaw);
  const onlyC = Math.max(0, onlyCRaw);
  const unionTotal = onlyA + onlyB + onlyC + abOnly + bcOnly + caOnly + abc;
  const outside = Math.max(0, totalU - unionTotal);

  return {
    onlyA,
    onlyB,
    onlyC,
    abOnly,
    bcOnly,
    caOnly,
    abc,
    unionTotal,
    outside,
    isValid: warnings.length === 0,
    warnings,
  };
}

export type LogicOpId =
  | 'P_IMP_Q'
  | 'NOTQ_IMP_NOTP'
  | 'Q_IMP_P'
  | 'NOTP_OR_Q'
  | 'NOTP_IMP_NOTQ'
  | 'P_AND_NOTQ';

export function evalLogicOp(op: LogicOpId, p: boolean, q: boolean): boolean {
  switch (op) {
    case 'P_IMP_Q':
      return !p || q;
    case 'NOTQ_IMP_NOTP':
      return q || !p;
    case 'Q_IMP_P':
      return !q || p;
    case 'NOTP_OR_Q':
      return !p || q;
    case 'NOTP_IMP_NOTQ':
      return p || !q;
    case 'P_AND_NOTQ':
      return p && !q;
  }
}

export function checkLogicEquivalence(opA: LogicOpId, opB: LogicOpId): {
  equivalent: boolean;
  rows: { p: boolean; q: boolean; a: boolean; b: boolean; match: boolean }[];
} {
  const combos: [boolean, boolean][] = [
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ];
  const rows = combos.map(([p, q]) => {
    const a = evalLogicOp(opA, p, q);
    const b = evalLogicOp(opB, p, q);
    return { p, q, a, b, match: a === b };
  });
  return {
    equivalent: rows.every((r) => r.match),
    rows,
  };
}

export function compareGrowthVsPoints(v1: number, v2: number): GrowthComparison {
  const absoluteDiff = v2 - v1;
  const relativeGrowthPct = Math.abs(v1) > 1e-9 ? ((v2 - v1) / Math.abs(v1)) * 100 : 0;
  return {
    absoluteDiff,
    relativeGrowthPct,
    trapExplanation: `Tăng từ ${v1}% lên ${v2}% là tăng ${absoluteDiff.toFixed(1)} điểm %, NHƯNG tốc độ tăng tương đối là ${relativeGrowthPct.toFixed(1)}% (Bẫy TSA cực hay gài!).`,
  };
}

export function computeLinearRegression(points: { x: number; y: number }[]): RegressionResult {
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: 0, rSquared: 0 };
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const slope = denX > 1e-12 ? num / denX : 0;
  const intercept = meanY - slope * meanX;
  const rSquared = denX > 1e-12 && denY > 1e-12 ? (num * num) / (denX * denY) : 0;
  return { slope, intercept, rSquared };
}

/**
 * Normalizes short-answer responses for HSA/TSA exams:
 * - normalizes Unicode minus signs (−, –, —) to ASCII '-'
 * - trims and collapses whitespace, lowercases
 * - normalizes decimal comma to dot (e.g. "2,5" -> "2.5")
 * - strips common trailing STEM/exam units attached to pure numbers ("25 cm" -> "25", "12,5%" -> "12.5")
 * - normalizes "-0", "-0.0", "+3.50", ".5", "- 1.25", "2 / 15"
 */
export function normalizeShortAnswer(raw: string): string {
  const cleaned = String(raw ?? '')
    .replace(/[−–—]/g, '-')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
  if (!cleaned) return '';

  // Replace decimal comma between digits: 2,5 -> 2.5
  let decFixed = cleaned.replace(/(\d),(\d)/g, '$1.$2');

  // Strip common trailing STEM units when preceded strictly by a number or fraction
  const unitStripRe =
    /^([+-]?\s*(?:\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*[+-]?\s*\d+(?:\.\d+)?)?)\s*(?:cm\/s|km\/h|m\/s²|m\/s|cm²|cm³|dm³|m²|m³|mm|cm|dm|km|kg|mg|ml|lít|lit|mol|mev|kpa|atm|ohm|giây|phút|giờ|ngày|độ|°c|ev|hz|pa|kj|°|%|g|m|l|s|v|a|w|j|k|ω)$/i;
  const unitMatch = decFixed.match(unitStripRe);
  if (unitMatch) {
    decFixed = unitMatch[1];
  }

  // Pure numeric or fraction normalization
  if (/^[+-]?\s*(?:\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*[+-]?\s*\d+(?:\.\d+)?)?$/.test(decFixed)) {
    const compact = decFixed.replace(/\s+/g, '').replace(/^\+/, '');
    if (compact.includes('/')) {
      const [nStr, dStr] = compact.split('/');
      const normPart = (s: string) => {
        const num = Number(s);
        if (!Number.isFinite(num)) return s;
        return Object.is(num, -0) || num === 0 ? '0' : String(num);
      };
      return `${normPart(nStr)}/${normPart(dStr)}`;
    }
    const num = Number(compact);
    if (Number.isFinite(num)) {
      return Object.is(num, -0) || num === 0 ? '0' : String(num);
    }
    return compact;
  }
  return decFixed;
}

/**
 * Official GDPT 2018 Progressive Scoring for 4-statement True/False questions:
 * 1 correct -> 0.10, 2 correct -> 0.25, 3 correct -> 0.50, 4 correct -> 1.00
 */
export function scoreTrueFalseProgressive(correctStatementsCount: number): number {
  const c = Math.max(0, Math.min(4, Math.floor(correctStatementsCount)));
  if (c === 1) return 0.1;
  if (c === 2) return 0.25;
  if (c === 3) return 0.5;
  if (c === 4) return 1.0;
  return 0;
}
