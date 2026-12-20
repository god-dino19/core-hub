export interface ShmState {
  x: number;
  v: number;
  a: number;
  phaseRad: number;
  omega: number;
  kineticPct: number;
  potentialPct: number;
}

export interface ShmTransitionResult {
  phi1Deg: number;
  phi2Deg: number;
  deltaPhiDeg: number;
  deltaT: number;
  distance: number;
}

export interface WaveInterferencePoint {
  deltaD: number;
  kRatio: number;
  kind: 'max' | 'min' | 'intermediate';
  amplitudeFactor: number;
  maximaOnSegment: number;
}

export interface GasProcessResult {
  p1: number;
  v1: number;
  t1: number;
  p2: number;
  v2: number;
  t2: number;
  workJ: number; // A (công hệ nhận theo quy ước GDPT 2018: A = -∫pdV, dương khi nén, âm khi giãn)
  deltaUJ: number; // ΔU = (3/2)nRΔT (khí đơn nguyên tử)
  heatQJ: number; // Q = ΔU - A (Nguyên lí I: ΔU = A + Q)
  samplesPV: { p: number; v: number; t: number }[];
}

export interface HeatingCurveResult {
  totalHeatKJ: number;
  segments: {
    label: string;
    qStartKJ: number;
    qEndKJ: number;
    tStartC: number;
    tEndC: number;
    formula: string;
  }[];
}

export interface RlcResult {
  omega: number;
  zL: number;
  zC: number;
  zTotal: number;
  currentI: number;
  uR: number;
  uL: number;
  uC: number;
  phiDeg: number;
  cosPhi: number;
  powerW: number;
  fResonance: number;
  isResonant: boolean;
}

export interface NuclearDecayResult {
  remainingFraction: number;
  decayedFraction: number;
  nParent: number;
  nDaughter: number;
  ratioDaughterToParent: number;
  bindingEnergyMeV: number;
  bindingPerNucleonMeV: number;
}

export function computeShmState(A: number, T: number, phi0Rad: number, t: number): ShmState {
  const safeT = Math.max(0.05, T);
  const omega = (2 * Math.PI) / safeT;
  const phaseRad = omega * t + phi0Rad;
  const x = A * Math.cos(phaseRad);
  const v = -omega * A * Math.sin(phaseRad);
  const a = -omega * omega * x;
  const potentialPct = A > 1e-9 ? Math.min(100, Math.max(0, ((x * x) / (A * A)) * 100)) : 0;
  return {
    x,
    v,
    a,
    phaseRad,
    omega,
    potentialPct,
    kineticPct: 100 - potentialPct,
  };
}

export function computeShmTransition(
  A: number,
  T: number,
  x1: number,
  dir1: 1 | -1,
  x2: number,
  dir2: 1 | -1
): ShmTransitionResult {
  const safeA = Math.max(0.1, A);
  const c1 = Math.max(-1, Math.min(1, x1 / safeA));
  const c2 = Math.max(-1, Math.min(1, x2 / safeA));

  // On phasor circle: v > 0 -> lower half (phase in (-π, 0)); v < 0 -> upper half (phase in (0, π))
  const raw1 = Math.acos(c1);
  const phi1 = dir1 > 0 ? -raw1 : raw1;
  const raw2 = Math.acos(c2);
  const phi2 = dir2 > 0 ? -raw2 : raw2;

  let deltaPhi = phi2 - phi1;
  while (deltaPhi <= 1e-6) deltaPhi += 2 * Math.PI;
  if (deltaPhi > 2 * Math.PI) deltaPhi -= 2 * Math.PI;

  const deltaT = (deltaPhi / (2 * Math.PI)) * T;

  // Integrate |dx| along phasor sweep
  const steps = 120;
  let dist = 0;
  let prevX = safeA * Math.cos(phi1);
  for (let i = 1; i <= steps; i += 1) {
    const phi = phi1 + (deltaPhi * i) / steps;
    const curX = safeA * Math.cos(phi);
    dist += Math.abs(curX - prevX);
    prevX = curX;
  }

  return {
    phi1Deg: (phi1 * 180) / Math.PI,
    phi2Deg: (phi2 * 180) / Math.PI,
    deltaPhiDeg: (deltaPhi * 180) / Math.PI,
    deltaT,
    distance: dist,
  };
}

/**
 * Exact max/min travel distance in SHM for duration dt >= 0:
 * Split dt = k*(T/2) + r, phi = (2π/T)*r ∈ [0, π)
 *   S_max = 2Ak + 2A·sin(phi/2)
 *   S_min = 2Ak + 2A·(1 - cos(phi/2))
 */
export function computeShmMaxMinDistance(
  A: number,
  T: number,
  dt: number
): { sMax: number; sMin: number } {
  const safeA = Math.max(0, A);
  const safeT = Math.max(1e-6, T);
  const safeDt = Math.max(0, dt);
  const halfT = safeT / 2;
  const k = Math.floor(safeDt / halfT);
  const rem = safeDt - k * halfT;
  const phi = (2 * Math.PI * rem) / safeT;
  return {
    sMax: 2 * safeA * k + 2 * safeA * Math.sin(phi / 2),
    sMin: 2 * safeA * k + 2 * safeA * (1 - Math.cos(phi / 2)),
  };
}

export function computeWaveInterferencePoint(
  d1: number,
  d2: number,
  lambda: number,
  s1s2: number,
  inPhase = true
): WaveInterferencePoint {
  const safeLambda = Math.max(0.1, lambda);
  const deltaD = d2 - d1;
  const kRatio = deltaD / safeLambda;
  const phaseDiff = (Math.PI * deltaD) / safeLambda + (inPhase ? 0 : Math.PI / 2);
  const amplitudeFactor = Math.abs(2 * Math.cos(phaseDiff));

  const nearestInt = Math.round(kRatio);
  const nearestHalf = Math.round(kRatio - 0.5) + 0.5;
  let kind: WaveInterferencePoint['kind'] = 'intermediate';
  if (inPhase) {
    if (Math.abs(kRatio - nearestInt) < 0.08) kind = 'max';
    else if (Math.abs(kRatio - nearestHalf) < 0.08) kind = 'min';
  } else {
    if (Math.abs(kRatio - nearestHalf) < 0.08) kind = 'max';
    else if (Math.abs(kRatio - nearestInt) < 0.08) kind = 'min';
  }

  // Number of strict interior maxima on S1S2
  const limit = s1s2 / safeLambda;
  const maximaOnSegment = inPhase
    ? 2 * Math.floor(limit - 1e-6) + 1
    : 2 * Math.floor(limit - 0.5 - 1e-6 + 1);

  return {
    deltaD,
    kRatio,
    kind,
    amplitudeFactor,
    maximaOnSegment: Math.max(0, maximaOnSegment),
  };
}

const R_GAS = 8.314;

/**
 * Ideal gas process (monatomic n = 1 mol) following GDPT 2018 First Law sign convention:
 * ΔU = A + Q (A > 0 when gas is compressed, A < 0 when gas expands)
 * p in atm, V in Liters, T in Kelvin. 1 atm·L = 101.325 J.
 */
export function computeGasProcess(
  type: 'isothermal' | 'isobaric' | 'isochoric' | 'adiabatic',
  p1Atm: number,
  v1L: number,
  ratioParam: number // V2/V1 for isothermal/isobaric/adiabatic; T2/T1 for isochoric
): GasProcessResult {
  const p1 = Math.max(0.2, p1Atm);
  const v1 = Math.max(1, v1L);
  const n = 1;
  const t1 = (p1 * 101325 * (v1 / 1000)) / (n * R_GAS);
  const r = Math.max(0.3, Math.min(3.5, ratioParam));
  const gamma = 5 / 3;

  let p2 = p1;
  let v2 = v1;
  let t2 = t1;
  let workJ = 0;

  const samplesPV: { p: number; v: number; t: number }[] = [];
  const N = 40;

  if (type === 'isothermal') {
    v2 = v1 * r;
    p2 = (p1 * v1) / v2;
    t2 = t1;
    // W_by_gas = nRT ln(V2/V1) => A_on_gas = -nRT ln(V2/V1)
    workJ = -n * R_GAS * t1 * Math.log(v2 / v1);
    for (let i = 0; i <= N; i += 1) {
      const v = v1 + ((v2 - v1) * i) / N;
      samplesPV.push({ p: (p1 * v1) / v, v, t: t1 });
    }
  } else if (type === 'isobaric') {
    v2 = v1 * r;
    p2 = p1;
    t2 = t1 * r;
    workJ = -(p1 * 101.325 * (v2 - v1));
    for (let i = 0; i <= N; i += 1) {
      const v = v1 + ((v2 - v1) * i) / N;
      samplesPV.push({ p: p1, v, t: t1 * (v / v1) });
    }
  } else if (type === 'isochoric') {
    v2 = v1;
    t2 = t1 * r;
    p2 = p1 * r;
    workJ = 0;
    for (let i = 0; i <= N; i += 1) {
      const p = p1 + ((p2 - p1) * i) / N;
      samplesPV.push({ p, v: v1, t: t1 * (p / p1) });
    }
  } else {
    // Adiabatic: p * V^gamma = const, Q = 0
    v2 = v1 * r;
    p2 = p1 * Math.pow(v1 / v2, gamma);
    t2 = t1 * Math.pow(v1 / v2, gamma - 1);
    const deltaU = 1.5 * n * R_GAS * (t2 - t1);
    workJ = deltaU; // Q = 0 => A = ΔU
    for (let i = 0; i <= N; i += 1) {
      const v = v1 + ((v2 - v1) * i) / N;
      const p = p1 * Math.pow(v1 / v, gamma);
      const t = t1 * Math.pow(v1 / v, gamma - 1);
      samplesPV.push({ p, v, t });
    }
  }

  const deltaUJ = 1.5 * n * R_GAS * (t2 - t1);
  const heatQJ = type === 'adiabatic' ? 0 : deltaUJ - workJ;

  return { p1, v1, t1, p2, v2, t2, workJ, deltaUJ, heatQJ, samplesPV };
}

/**
 * Water heating curve across phases: Ice (-20..0) -> Melting (0) -> Liquid (0..100) -> Boiling (100) -> Steam (100..140)
 * Constants GDPT 2018: c_ice = 2100 J/kgK, λ = 3.34e5 J/kg, c_water = 4200 J/kgK, L = 2.26e6 J/kg, c_steam = 2000 J/kgK
 */
export function computeWaterHeatingCurve(
  massKg: number,
  tStartC: number,
  tEndC: number
): HeatingCurveResult {
  const m = Math.max(0.05, massKg);
  const t0 = Math.max(-30, Math.min(130, tStartC));
  const t1 = Math.max(t0, Math.min(140, tEndC));
  const segments: HeatingCurveResult['segments'] = [];
  let qAcc = 0;

  const pushSeg = (label: string, dQ_J: number, ts: number, te: number, formula: string) => {
    const dQ_kJ = dQ_J / 1000;
    segments.push({
      label,
      qStartKJ: qAcc,
      qEndKJ: qAcc + dQ_kJ,
      tStartC: ts,
      tEndC: te,
      formula,
    });
    qAcc += dQ_kJ;
  };

  if (t0 < 0) {
    const top = Math.min(0, t1);
    pushSeg('Đun nóng nước đá', m * 2100 * (top - t0), t0, top, 'Q₁ = m·c_đá·ΔT');
  }
  if (t0 <= 0 && t1 > 0) {
    pushSeg('Nóng chảy ở 0°C', m * 334000, 0, 0, 'Q₂ = λ·m');
  }
  if (t1 > 0 && t0 < 100) {
    const lo = Math.max(0, t0);
    const hi = Math.min(100, t1);
    if (hi > lo) {
      pushSeg('Đun nóng nước lỏng', m * 4200 * (hi - lo), lo, hi, 'Q₃ = m·c_nước·ΔT');
    }
  }
  if (t0 <= 100 && t1 > 100) {
    pushSeg('Hóa hơi ở 100°C', m * 2260000, 100, 100, 'Q₄ = L·m');
  }
  if (t1 > 100) {
    const lo = Math.max(100, t0);
    pushSeg('Đun nóng hơi nước', m * 2000 * (t1 - lo), lo, t1, 'Q₅ = m·c_hơi·ΔT');
  }

  return { totalHeatKJ: qAcc, segments };
}

export function computeRlcCircuit(
  U: number,
  R: number,
  L_H: number,
  C_uF: number,
  freqHz: number
): RlcResult {
  const f = Math.max(1e-3, Number.isFinite(freqHz) ? freqHz : 1);
  const omega = 2 * Math.PI * f;
  const safeL = Math.max(0, Number.isFinite(L_H) ? L_H : 0);
  const C = Math.max(1e-4, Number.isFinite(C_uF) ? C_uF : 1) * 1e-6;
  const zL = omega * safeL;
  const zC = 1 / (omega * C);
  const safeR = Math.max(0, Number.isFinite(R) ? R : 0);
  const rawZ = Math.hypot(safeR, zL - zC);
  const zTotal = Math.max(1e-6, rawZ);
  const currentI = U / zTotal;
  const uR = currentI * safeR;
  const uL = currentI * zL;
  const uC = currentI * zC;
  const phiRad = Math.atan2(zL - zC, safeR);
  const cosPhi = safeR / zTotal;
  const powerW = U * currentI * cosPhi;
  const fResonance = safeL > 0 ? 1 / (2 * Math.PI * Math.sqrt(safeL * C)) : 0;
  const isResonant = Math.abs(zL - zC) / zTotal < 0.03;

  return {
    omega,
    zL,
    zC,
    zTotal,
    currentI,
    uR,
    uL,
    uC,
    phiDeg: (phiRad * 180) / Math.PI,
    cosPhi,
    powerW,
    fResonance,
    isResonant,
  };
}

export function computeNuclearDecay(
  n0: number,
  halfLife: number,
  timeElapsed: number,
  massNumberA = 235,
  massDefectU = 1.915
): NuclearDecayResult {
  const T = Math.max(0.01, halfLife);
  const t = Math.max(0, timeElapsed);
  const remainingFraction = Math.pow(2, -t / T);
  const decayedFraction = 1 - remainingFraction;
  const nParent = n0 * remainingFraction;
  const nDaughter = n0 * decayedFraction;
  // Cap cleanly to avoid Infinity in UI readouts when t >> T
  const ratioDaughterToParent =
    remainingFraction > 1e-12 ? decayedFraction / remainingFraction : 1e12;
  const bindingEnergyMeV = massDefectU * 931.5;
  const bindingPerNucleonMeV = massNumberA > 0 ? bindingEnergyMeV / massNumberA : 0;

  return {
    remainingFraction,
    decayedFraction,
    nParent,
    nDaughter,
    ratioDaughterToParent,
    bindingEnergyMeV,
    bindingPerNucleonMeV,
  };
}
