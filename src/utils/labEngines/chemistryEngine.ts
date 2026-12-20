export type TitrationMode = 'strong-acid-strong-base' | 'weak-acid-strong-base' | 'strong-base-strong-acid';

export interface TitrationPoint {
  vTitrantMl: number;
  pH: number;
  vEqMl: number;
  pHEq: number;
  regionLabel: string;
  indicators: {
    phenolphthalein: string;
    methylOrange: string;
    litmus: string;
  };
}

export interface EquilibriumShiftResult {
  direction: 'forward' | 'reverse' | 'unchanged';
  directionLabel: string;
  kcChange: string;
  eaWithCatalyst: number;
  eaBase: number;
  explanation: string;
}

export interface ElectrodeHalfCell {
  id: string;
  couple: string;
  metal: string;
  ion: string;
  e0: number;
  electrons: number;
}

export interface GalvaniCellResult {
  anode: ElectrodeHalfCell;
  cathode: ElectrodeHalfCell;
  eCell: number;
  electronFlow: string;
  anodeReaction: string;
  cathodeReaction: string;
  overallReaction: string;
}

export interface ElectrolysisResult {
  nElectrons: number;
  metalMassG: number;
  gasAnodeL: number; // at 25°C, 1 bar: 24.79 L/mol (GDPT 2018)
  gasCathodeL: number;
  totalGasL: number;
  stageLabel: string;
  cathodeProducts: string;
  anodeProducts: string;
}

export interface IrMsCompound {
  id: string;
  name: string;
  formula: string;
  molarMass: number;
  functionalGroup: string;
  irBands: { waveNumber: number; label: string; shape: 'broad' | 'sharp' }[];
  msFragments: { mz: number; intensity: number; label?: string }[];
  trapNote: string;
}

export const ELECTRODE_SERIES: ElectrodeHalfCell[] = [
  { id: 'Mg', couple: 'Mg²⁺/Mg', metal: 'Mg', ion: 'Mg²⁺', e0: -2.37, electrons: 2 },
  { id: 'Al', couple: 'Al³⁺/Al', metal: 'Al', ion: 'Al³⁺', e0: -1.66, electrons: 3 },
  { id: 'Zn', couple: 'Zn²⁺/Zn', metal: 'Zn', ion: 'Zn²⁺', e0: -0.76, electrons: 2 },
  { id: 'Fe', couple: 'Fe²⁺/Fe', metal: 'Fe', ion: 'Fe²⁺', e0: -0.44, electrons: 2 },
  { id: 'Ni', couple: 'Ni²⁺/Ni', metal: 'Ni', ion: 'Ni²⁺', e0: -0.25, electrons: 2 },
  { id: 'H', couple: '2H⁺/H₂', metal: 'H₂(Pt)', ion: 'H⁺', e0: 0.0, electrons: 2 },
  { id: 'Cu', couple: 'Cu²⁺/Cu', metal: 'Cu', ion: 'Cu²⁺', e0: 0.34, electrons: 2 },
  { id: 'Ag', couple: 'Ag⁺/Ag', metal: 'Ag', ion: 'Ag⁺', e0: 0.80, electrons: 1 },
];

export const MOLAR_GAS_VOLUME_GDPT2018 = 24.79; // L/mol at 25°C, 1 bar

function classifyIndicators(pH: number) {
  return {
    phenolphthalein: pH < 8.2 ? 'Không màu' : pH < 10 ? 'Hồng nhạt' : 'Hồng cánh sen đậm',
    methylOrange: pH < 3.1 ? 'Đỏ' : pH <= 4.4 ? 'Da cam' : 'Vàng',
    litmus: pH < 6.0 ? 'Đỏ' : pH <= 8.0 ? 'Tím' : 'Xanh',
  };
}

export function solveTitrationPoint(
  mode: TitrationMode,
  cAnalyte: number,
  vAnalyteMl: number,
  cTitrant: number,
  vTitrantMl: number,
  pKa = 4.76
): TitrationPoint {
  const cA = Math.max(0.001, cAnalyte);
  const vA = Math.max(1, vAnalyteMl);
  const cT = Math.max(0.001, cTitrant);
  const vT = Math.max(0, vTitrantMl);
  const vTot = vA + vT;
  const vEqMl = (cA * vA) / cT;
  const Kw = 1e-14;

  let pH = 7;
  let pHEq = 7;
  let regionLabel = 'Tại điểm tương đương';

  if (mode === 'strong-acid-strong-base') {
    pHEq = 7.0;
    // Exact quadratic charge balance: [H+] - [OH-] = (cA*vA - cT*vT)/vTot
    const delta = (cA * vA - cT * vT) / vTot;
    const h = (delta + Math.sqrt(delta * delta + 4 * Kw)) / 2;
    pH = -Math.log10(Math.max(1e-14, h));
    if (Math.abs(cA * vA - cT * vT) < 1e-7) {
      pH = 7.0;
      regionLabel = 'Điểm tương đương (pH = 7,00)';
    } else if (delta > 0) {
      regionLabel = 'Trước tương đương (dư H⁺)';
    } else {
      regionLabel = 'Sau tương đương (dư OH⁻)';
    }
  } else if (mode === 'strong-base-strong-acid') {
    pHEq = 7.0;
    const delta = (cT * vT - cA * vA) / vTot;
    const h = (delta + Math.sqrt(delta * delta + 4 * Kw)) / 2;
    pH = -Math.log10(Math.max(1e-14, h));
    if (Math.abs(cA * vA - cT * vT) < 1e-7) {
      pH = 7.0;
      regionLabel = 'Điểm tương đương (pH = 7,00)';
    } else if (delta < 0) {
      regionLabel = 'Trước tương đương (dư OH⁻)';
    } else {
      regionLabel = 'Sau tương đương (dư H⁺)';
    }
  } else {
    // Weak acid (CH3COOH) + Strong base (NaOH): exact charge-balance bisection on pH ∈ [0, 14]
    // [H+] + cB - Kw/[H+] - cA_dil * Ka / ([H+] + Ka) = 0
    const Ka = Math.pow(10, -pKa);
    const Kb = Kw / Ka;
    const cSaltEq = (cA * vA) / (vA + vEqMl);
    const ohEq = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * cSaltEq)) / 2;
    pHEq = 14 + Math.log10(Math.max(1e-14, ohEq));

    const cADil = (cA * vA) / vTot;
    const cBDil = (cT * vT) / vTot;
    const chargeBalance = (phVal: number) => {
      const h = Math.pow(10, -phVal);
      return h + cBDil - Kw / h - (cADil * Ka) / (h + Ka);
    };
    let lo = 0;
    let hi = 14;
    for (let iter = 0; iter < 60; iter += 1) {
      const mid = (lo + hi) / 2;
      if (chargeBalance(mid) > 0) lo = mid;
      else hi = mid;
    }
    pH = (lo + hi) / 2;

    const nAcid = cA * vA;
    const nBase = cT * vT;
    if (vT < 1e-6) {
      regionLabel = 'Acid yếu ban đầu (CH₃COOH)';
    } else if (nBase < nAcid - 1e-6) {
      regionLabel =
        Math.abs(vT - vEqMl / 2) < 0.8
          ? `Điểm bán tương đương (pH ≈ pKa = ${pKa.toFixed(2)})`
          : 'Vùng đệm CH₃COOH / CH₃COO⁻';
    } else if (Math.abs(nBase - nAcid) <= 1e-6) {
      regionLabel = `Điểm tương đương kiềm (pH = ${pHEq.toFixed(2)} > 7)`;
    } else {
      regionLabel = 'Sau tương đương (dư NaOH)';
    }
  }

  pH = Math.min(14, Math.max(0, pH));

  return {
    vTitrantMl: vT,
    pH,
    vEqMl,
    pHEq,
    regionLabel,
    indicators: classifyIndicators(pH),
  };
}

export function generateTitrationCurve(
  mode: TitrationMode,
  cAnalyte: number,
  vAnalyteMl: number,
  cTitrant: number,
  vMaxMl = 50,
  pKa = 4.76
): { v: number; pH: number }[] {
  const vEq = (cAnalyte * vAnalyteMl) / Math.max(0.001, cTitrant);
  const vs = new Set<number>();
  for (let i = 0; i <= 50; i += 1) {
    vs.add((vMaxMl * i) / 50);
  }
  // High-resolution points around equivalence point
  for (const offset of [-1, -0.5, -0.2, -0.05, 0, 0.05, 0.2, 0.5, 1]) {
    const candidate = vEq + offset;
    if (candidate >= 0 && candidate <= vMaxMl) vs.add(candidate);
  }
  return Array.from(vs)
    .sort((a, b) => a - b)
    .map((v) => ({
      v,
      pH: solveTitrationPoint(mode, cAnalyte, vAnalyteMl, cTitrant, v, pKa).pH,
    }));
}

export function evaluateEquilibriumShift(
  deltaH_kJ: number, // negative = exothermic, positive = endothermic
  deltaNGas: number, // sum(n_gas_products) - sum(n_gas_reactants)
  tempDelta: 'increase' | 'decrease' | 'none',
  pressureDelta: 'increase' | 'decrease' | 'none',
  hasCatalyst: boolean
): EquilibriumShiftResult {
  let score = 0; // +1 forward, -1 reverse
  const reasons: string[] = [];

  if (tempDelta === 'increase') {
    // Endothermic favored
    if (deltaH_kJ > 0) {
      score += 1;
      reasons.push('Tăng T° → ưu tiên chiều thu nhiệt (ΔrH > 0 → chiều thuận).');
    } else if (deltaH_kJ < 0) {
      score -= 1;
      reasons.push('Tăng T° → ưu tiên chiều thu nhiệt (ΔrH < 0 → chiều nghịch).');
    }
  } else if (tempDelta === 'decrease') {
    if (deltaH_kJ < 0) {
      score += 1;
      reasons.push('Giảm T° → ưu tiên chiều tỏa nhiệt (ΔrH < 0 → chiều thuận).');
    } else if (deltaH_kJ > 0) {
      score -= 1;
      reasons.push('Giảm T° → ưu tiên chiều tỏa nhiệt (ΔrH > 0 → chiều nghịch).');
    }
  }

  if (pressureDelta === 'increase') {
    if (deltaNGas < 0) {
      score += 1;
      reasons.push('Tăng áp suất → ưu tiên chiều giảm số mol khí (chiều thuận).');
    } else if (deltaNGas > 0) {
      score -= 1;
      reasons.push('Tăng áp suất → ưu tiên chiều giảm số mol khí (chiều nghịch).');
    } else {
      reasons.push('Δn_khí = 0 → thay đổi áp suất KHÔNG làm chuyển dịch cân bằng.');
    }
  } else if (pressureDelta === 'decrease') {
    if (deltaNGas > 0) {
      score += 1;
      reasons.push('Giảm áp suất → ưu tiên chiều tăng số mol khí (chiều thuận).');
    } else if (deltaNGas < 0) {
      score -= 1;
      reasons.push('Giảm áp suất → ưu tiên chiều tăng số mol khí (chiều nghịch).');
    } else {
      reasons.push('Δn_khí = 0 → giảm áp suất KHÔNG làm chuyển dịch cân bằng.');
    }
  }

  if (hasCatalyst) {
    reasons.push('Xúc tác làm giảm năng lượng hoạt hóa Ea cho CẢ hai chiều → tăng tốc độ đạt cân bằng nhưng KHÔNG chuyển dịch cân bằng.');
  }

  const opposingFactors = score === 0 && tempDelta !== 'none' && pressureDelta !== 'none' && deltaH_kJ !== 0 && deltaNGas !== 0;
  const direction = score > 0 ? 'forward' : score < 0 ? 'reverse' : 'unchanged';
  const directionLabel = opposingFactors
    ? 'Hai yếu tố ngược chiều — phụ thuộc độ lớn thay đổi T và P'
    : direction === 'forward'
      ? 'Chuyển dịch theo CHIỀU THUẬN (→)'
      : direction === 'reverse'
        ? 'Chuyển dịch theo CHIỀU NGHỊCH (←)'
        : 'KHÔNG chuyển dịch (Cân bằng giữ nguyên)';

  const kcChange =
    tempDelta === 'none' || deltaH_kJ === 0
      ? 'Kc KHÔNG đổi (Kc chỉ phụ thuộc nhiệt độ T và ΔrH ≠ 0)'
      : (tempDelta === 'increase' && deltaH_kJ > 0) || (tempDelta === 'decrease' && deltaH_kJ < 0)
        ? 'Kc TĂNG'
        : 'Kc GIẢM';

  return {
    direction,
    directionLabel,
    kcChange,
    eaBase: 92,
    eaWithCatalyst: hasCatalyst ? 56 : 92,
    explanation: reasons.join(' ') || 'Hệ đang ở trạng thái cân bằng chuẩn.',
  };
}

export function computeGalvaniCell(id1: string, id2: string): GalvaniCellResult {
  const c1 = ELECTRODE_SERIES.find((e) => e.id === id1) || ELECTRODE_SERIES[2];
  const c2 = ELECTRODE_SERIES.find((e) => e.id === id2) || ELECTRODE_SERIES[6];
  const [anode, cathode] = c1.e0 <= c2.e0 ? [c1, c2] : [c2, c1];
  const eCell = Math.round((cathode.e0 - anode.e0) * 100) / 100;

  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  const eA = anode.electrons;
  const eC = cathode.electrons;
  const lcm = (eA * eC) / gcd(eA, eC);
  const kA = lcm / eA;
  const kC = lcm / eC;
  const fmtCoef = (k: number, sym: string) => (k === 1 ? sym : `${k}${sym}`);
  const anodeOx = anode.id === 'H' ? fmtCoef(kA, 'H₂') : fmtCoef(kA, anode.metal);
  const anodeIonOut = anode.id === 'H' ? fmtCoef(kA * 2, 'H⁺') : fmtCoef(kA, anode.ion);
  const cathodeIonIn = cathode.id === 'H' ? fmtCoef(kC * 2, 'H⁺') : fmtCoef(kC, cathode.ion);
  const cathodeRed = cathode.id === 'H' ? fmtCoef(kC, 'H₂') : fmtCoef(kC, cathode.metal);

  return {
    anode,
    cathode,
    eCell,
    electronFlow: `${anode.metal} (−) ──e⁻──▶ ${cathode.metal} (+)`,
    anodeReaction:
      anode.id === 'H'
        ? 'H₂ → 2H⁺ + 2e⁻ (Oxi hóa)'
        : `${anode.metal} → ${anode.ion} + ${anode.electrons}e⁻ (Oxi hóa)`,
    cathodeReaction:
      cathode.id === 'H'
        ? '2H⁺ + 2e⁻ → H₂ (Khử)'
        : `${cathode.ion} + ${cathode.electrons}e⁻ → ${cathode.metal} (Khử)`,
    overallReaction:
      anode.id === cathode.id
        ? 'Hai điện cực giống nhau → E°_pin = 0 V (không sinh dòng điện).'
        : `${anodeOx} + ${cathodeIonIn} → ${anodeIonOut} + ${cathodeRed}`,
  };
}

/**
 * Faraday Electrolysis Simulator (GDPT 2018 standard: 24.79 L/mol at 25°C, 1 bar)
 * Supports:
 *  - 'cuso4': CuSO4(aq) with inert electrodes
 *  - 'cuso4-nacl': CuSO4 + NaCl mixture (classic 3-stage HSA/TSA problem)
 *  - 'nacl-membrane': NaCl(aq) with diaphragm -> H2 + Cl2 + NaOH
 */
export function computeElectrolysis(
  solutionId: 'cuso4' | 'cuso4-nacl' | 'nacl-membrane',
  currentA: number,
  timeSeconds: number,
  nCu2Plus = 0.2,
  nClMinus = 0.2
): ElectrolysisResult {
  const F = 96500;
  const nE = Math.max(0, (currentA * timeSeconds) / F);

  if (solutionId === 'nacl-membrane') {
    const nClUsed = Math.min(nClMinus, nE);
    const nCl2 = nClUsed / 2;
    const nO2 = Math.max(0, nE - nClUsed) / 4;
    const nH2 = nE / 2;
    const gasAnodeL = (nCl2 + nO2) * MOLAR_GAS_VOLUME_GDPT2018;
    const gasCathodeL = nH2 * MOLAR_GAS_VOLUME_GDPT2018;
    return {
      nElectrons: nE,
      metalMassG: 0,
      gasAnodeL,
      gasCathodeL,
      totalGasL: gasAnodeL + gasCathodeL,
      stageLabel: nE <= nClMinus ? 'GĐ 1: Điện phân NaCl tạo Cl₂ + H₂ + NaOH' : 'GĐ 2: Hết Cl⁻ → điện phân H₂O ở cả hai cực',
      cathodeProducts: `H₂ (${nH2.toFixed(3)} mol) + OH⁻`,
      anodeProducts: nO2 > 1e-4 ? `Cl₂ (${nCl2.toFixed(3)} mol) + O₂ (${nO2.toFixed(3)} mol)` : `Cl₂ (${nCl2.toFixed(3)} mol)`,
    };
  }

  if (solutionId === 'cuso4') {
    const nCuDep = Math.min(nCu2Plus, nE / 2);
    const nH2 = Math.max(0, nE - 2 * nCu2Plus) / 2;
    const nO2 = nE / 4;
    const gasAnodeL = nO2 * MOLAR_GAS_VOLUME_GDPT2018;
    const gasCathodeL = nH2 * MOLAR_GAS_VOLUME_GDPT2018;
    return {
      nElectrons: nE,
      metalMassG: nCuDep * 64,
      gasAnodeL,
      gasCathodeL,
      totalGasL: gasAnodeL + gasCathodeL,
      stageLabel:
        nE <= 2 * nCu2Plus
          ? 'GĐ 1: Khử Cu²⁺ → Cu ở Catot & H₂O → O₂ ở Anot'
          : 'GĐ 2: Hết Cu²⁺ → H₂O điện phân sinh H₂ ở Catot',
      cathodeProducts: nH2 > 1e-4 ? `Cu (${(nCuDep * 64).toFixed(2)} g) + H₂ (${nH2.toFixed(3)} mol)` : `Cu (${(nCuDep * 64).toFixed(2)} g)`,
      anodeProducts: `O₂ (${nO2.toFixed(3)} mol) + H⁺`,
    };
  }

  // Classic 3-stage CuSO4 + NaCl mixture
  const nCuDep = Math.min(nCu2Plus, nE / 2);
  const nH2 = Math.max(0, nE - 2 * nCu2Plus) / 2;
  const nClUsed = Math.min(nClMinus, nE);
  const nCl2 = nClUsed / 2;
  const nO2 = Math.max(0, nE - nClMinus) / 4;

  const gasAnodeL = (nCl2 + nO2) * MOLAR_GAS_VOLUME_GDPT2018;
  const gasCathodeL = nH2 * MOLAR_GAS_VOLUME_GDPT2018;

  const t1 = Math.min(2 * nCu2Plus, nClMinus);
  const t2 = Math.max(2 * nCu2Plus, nClMinus);
  const stageLabel =
    nE <= t1
      ? 'GĐ 1: Cu²⁺ → Cu & 2Cl⁻ → Cl₂'
      : nE <= t2
        ? 2 * nCu2Plus > nClMinus
          ? 'GĐ 2: Hết Cl⁻ → Anot sinh O₂, Catot vẫn bám Cu'
          : 'GĐ 2: Hết Cu²⁺ → Catot sinh H₂, Anot vẫn sinh Cl₂'
        : 'GĐ 3: Hết cả Cu²⁺ & Cl⁻ → Điện phân H₂O (H₂ + O₂)';

  return {
    nElectrons: nE,
    metalMassG: nCuDep * 64,
    gasAnodeL,
    gasCathodeL,
    totalGasL: gasAnodeL + gasCathodeL,
    stageLabel,
    cathodeProducts: nH2 > 1e-4 ? `Cu (${(nCuDep * 64).toFixed(2)} g) + H₂` : `Cu (${(nCuDep * 64).toFixed(2)} g)`,
    anodeProducts: nO2 > 1e-4 ? `Cl₂ + O₂ (${(nCl2 + nO2).toFixed(3)} mol)` : `Cl₂ (${nCl2.toFixed(3)} mol)`,
  };
}

export const IR_MS_COMPOUNDS: IrMsCompound[] = [
  {
    id: 'ethanol',
    name: 'Ethanol (Alcohol)',
    formula: 'C₂H₅OH',
    molarMass: 46,
    functionalGroup: '−OH (Alcohol)',
    irBands: [
      { waveNumber: 3350, label: 'O−H (tù, rộng 3200–3550)', shape: 'broad' },
      { waveNumber: 2970, label: 'C−H no (~2950)', shape: 'sharp' },
      { waveNumber: 1050, label: 'C−O (~1050)', shape: 'sharp' },
    ],
    msFragments: [
      { mz: 15, intensity: 18, label: 'CH₃⁺' },
      { mz: 29, intensity: 35, label: 'C₂H₅⁺' },
      { mz: 31, intensity: 100, label: 'CH₂=OH⁺ (base)' },
      { mz: 45, intensity: 42 },
      { mz: 46, intensity: 28, label: '[M]⁺ = 46' },
    ],
    trapNote: 'Đồng phân CH₃−O−CH₃ cùng M = 46 nhưng KHÔNG có đỉnh tù O−H ở 3350 cm⁻¹!',
  },
  {
    id: 'acetic-acid',
    name: 'Ethanoic acid (Acetic acid)',
    formula: 'CH₃COOH',
    molarMass: 60,
    functionalGroup: '−COOH (Carboxylic acid)',
    irBands: [
      { waveNumber: 3000, label: 'O−H acid (rất rộng 2500–3300)', shape: 'broad' },
      { waveNumber: 1715, label: 'C=O (sắc, mạnh 1715)', shape: 'sharp' },
      { waveNumber: 1290, label: 'C−O (~1290)', shape: 'sharp' },
    ],
    msFragments: [
      { mz: 15, intensity: 25, label: 'CH₃⁺' },
      { mz: 43, intensity: 100, label: 'CH₃CO⁺' },
      { mz: 45, intensity: 88, label: 'COOH⁺' },
      { mz: 60, intensity: 68, label: '[M]⁺ = 60' },
    ],
    trapNote: 'Phân biệt với methyl formate (HCOOCH₃, cùng M = 60): ester có C=O (~1740) nhưng KHÔNG có đỉnh O−H rộng 2500–3300.',
  },
  {
    id: 'ethyl-acetate',
    name: 'Ethyl acetate (Ester)',
    formula: 'CH₃COOC₂H₅',
    molarMass: 88,
    functionalGroup: '−COO− (Ester)',
    irBands: [
      { waveNumber: 2980, label: 'C−H no (~2980)', shape: 'sharp' },
      { waveNumber: 1742, label: 'C=O ester (sắc ~1740)', shape: 'sharp' },
      { waveNumber: 1240, label: 'C−O−C (~1240)', shape: 'sharp' },
    ],
    msFragments: [
      { mz: 29, intensity: 30, label: 'C₂H₅⁺' },
      { mz: 43, intensity: 100, label: 'CH₃CO⁺ (base)' },
      { mz: 61, intensity: 22 },
      { mz: 70, intensity: 16 },
      { mz: 88, intensity: 18, label: '[M]⁺ = 88' },
    ],
    trapNote: 'Ester có đỉnh C=O rất sắc ở ~1740 cm⁻¹ và TUYỆT ĐỐI không có đỉnh O−H trên 3200 cm⁻¹.',
  },
  {
    id: 'acetone',
    name: 'Propanone (Acetone)',
    formula: 'CH₃COCH₃',
    molarMass: 58,
    functionalGroup: 'C=O (Ketone)',
    irBands: [
      { waveNumber: 2960, label: 'C−H (~2960)', shape: 'sharp' },
      { waveNumber: 1715, label: 'C=O ketone (sắc 1715)', shape: 'sharp' },
    ],
    msFragments: [
      { mz: 15, intensity: 30, label: 'CH₃⁺' },
      { mz: 43, intensity: 100, label: 'CH₃CO⁺' },
      { mz: 58, intensity: 45, label: '[M]⁺ = 58' },
    ],
    trapNote: 'Phân biệt với propanal (CH₃CH₂CHO, cùng M = 58): aldehyde có thêm cặp đỉnh Fermi C−H aldehyde ở ~2720 & 2820 cm⁻¹.',
  },
];

export function matchIrMsCompound(mPeak: number, hasOHBroad: boolean, hasCOSharp: boolean): IrMsCompound[] {
  return IR_MS_COMPOUNDS.filter((c) => {
    const mOk = Math.abs(c.molarMass - mPeak) <= 2;
    const cHasOH = c.irBands.some((b) => b.waveNumber >= 2900 && b.shape === 'broad');
    const cHasCO = c.irBands.some((b) => b.waveNumber >= 1680 && b.waveNumber <= 1760);
    return mOk && cHasOH === hasOHBroad && cHasCO === hasCOSharp;
  });
}
