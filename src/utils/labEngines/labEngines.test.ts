import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  angleLinePlaneDeg,
  buildSolidPreset,
  computeSolidProjection,
  cross3,
  distancePointToPlane,
  dot3,
  planeFrom3Points,
  tetrahedronVolume,
} from './geometry3DEngine.ts';
import {
  buildGhepTrucTable,
  computeIntegralMetrics,
  countIntersectionsWithM,
  findExtrema,
  simpsonIntegral,
} from './calculusEngine.ts';
import {
  computeGasProcess,
  computeNuclearDecay,
  computeRlcCircuit,
  computeShmMaxMinDistance,
  computeShmState,
  computeShmTransition,
  computeWaterHeatingCurve,
  computeWaveInterferencePoint,
} from './physicsEngine.ts';
import {
  computeElectrolysis,
  computeGalvaniCell,
  evaluateEquilibriumShift,
  generateTitrationCurve,
  IR_MS_COMPOUNDS,
  matchIrMsCompound,
  MOLAR_GAS_VOLUME_GDPT2018,
  solveTitrationPoint,
} from './chemistryEngine.ts';
import {
  checkLogicEquivalence,
  compareGrowthVsPoints,
  computeGroupedStats,
  computeLinearRegression,
  computeVenn3,
  normalizeShortAnswer,
  scoreTrueFalseProgressive,
  solveBayesTree,
} from './logicDataEngine.ts';

describe('geometry3DEngine (Textbook Ground Truth)', () => {
  it('computes exact right pyramid S.ABCD metrics (SA ⊥ base, a = SA)', () => {
    const a = 2;
    const solid = buildSolidPreset('pyramid-sa', a, a);
    // V = a^3 / 3
    assert.ok(Math.abs(solid.metrics.volume - (a ** 3) / 3) < 1e-6);
    // d(A, (SBC)) = d(A, (SCD)) = a*sqrt(2)/2
    const A = { x: 0, y: 0, z: 0 };
    const S = { x: 0, y: 0, z: a };
    const B = { x: a, y: 0, z: 0 };
    const C = { x: a, y: a, z: 0 };
    const D = { x: 0, y: a, z: 0 };
    const planeSCD = planeFrom3Points(S, C, D);
    const planeSBD = planeFrom3Points(S, B, D);
    assert.ok(Math.abs(distancePointToPlane(A, planeSCD) - (a * Math.SQRT2) / 2) < 1e-5);
    assert.ok(Math.abs(distancePointToPlane(A, planeSBD) - (a * Math.sqrt(3)) / 3) < 1e-5);
    // ∠(SC, (ABCD)) = arctan(1/sqrt(2))
    const expectedAngle = (Math.atan(1 / Math.SQRT2) * 180) / Math.PI;
    assert.ok(Math.abs(angleLinePlaneDeg({ x: -a, y: -a, z: a }, { x: 0, y: 0, z: 1 }) - expectedAngle) < 1e-5);
    assert.ok(Math.abs(solid.metrics.angleDeg - expectedAngle) < 1e-5);
    // Valid GeoGebra syntax
    assert.ok(solid.geoGebraScript.includes('Plane(S, B, C)'));
    assert.ok(solid.geoGebraScript.includes('Polygon('));
    assert.ok(!solid.geoGebraScript.includes('NaN'));
  });

  it('verifies plane normal orthogonality, sign consistency, and hidden-edge flipping under rotation', () => {
    const p1 = { x: 1, y: 0, z: 0 };
    const p2 = { x: 0, y: 2, z: 0 };
    const p3 = { x: 0, y: 0, z: 3 };
    const plane = planeFrom3Points(p1, p2, p3);
    assert.ok(Math.abs(dot3(plane.normal, { x: p2.x - p1.x, y: p2.y - p1.y, z: p2.z - p1.z })) < 1e-6);
    assert.ok(Math.abs(dot3(plane.normal, { x: p3.x - p1.x, y: p3.y - p1.y, z: p3.z - p1.z })) < 1e-6);
    assert.ok(Math.abs(plane.a * p1.x + plane.b * p1.y + plane.c * p1.z + plane.d) < 1e-6);

    const n = cross3({ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 });
    assert.ok(Math.abs(dot3(n, { x: 1, y: 0, z: 0 })) < 1e-9);
    assert.ok(Math.abs(dot3(n, { x: 0, y: 1, z: 0 })) < 1e-9);

    // Hidden edges should flip when rotating cube by 180°
    const cube = buildSolidPreset('cube-oxyz', 2, 2);
    const proj1 = computeSolidProjection(cube.vertices, cube.faces, cube.edges, 0.5, 0.4, 500, 360, 55);
    const proj2 = computeSolidProjection(cube.vertices, cube.faces, cube.edges, 0.5 + Math.PI, -0.4, 500, 360, 55);
    const hidden1 = proj1.projectedEdges.filter((e) => !e.visible).map((e) => `${e.from.id}-${e.to.id}`).sort();
    const hidden2 = proj2.projectedEdges.filter((e) => !e.visible).map((e) => `${e.from.id}-${e.to.id}`).sort();
    assert.ok(hidden1.length >= 3 && hidden2.length >= 3);
    assert.notDeepEqual(hidden1, hidden2, 'Rotating camera by 180° must flip hidden edges');
  });

  it('solves general 3-point plane distance & ortho-tetrahedron volume without small-coord collapse', () => {
    const plane = planeFrom3Points(
      { x: 2, y: 0, z: 0 },
      { x: 0, y: 2, z: 0 },
      { x: 0, y: 0, z: 2 }
    );
    assert.ok(Math.abs(distancePointToPlane({ x: 0, y: 0, z: 0 }, plane) - 2 / Math.sqrt(3)) < 1e-5);
    assert.ok(Math.abs(tetrahedronVolume({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 0, y: 3, z: 0 }, { x: 0, y: 0, z: 4 }) - 4) < 1e-6);

    const tinyPlane = planeFrom3Points(
      { x: 0.001, y: 0, z: 0 },
      { x: 0, y: 0.001, z: 0 },
      { x: 0, y: 0, z: 0.001 }
    );
    assert.ok(Math.abs(distancePointToPlane({ x: 0, y: 0, z: 0 }, tinyPlane) - 0.001 / Math.sqrt(3)) < 1e-6);
  });
});

describe('calculusEngine (Textbook Ground Truth)', () => {
  it('finds cubic/quartic extrema and exact tangent intersection counts at y = m', () => {
    const f = (x: number) => x ** 3 - 3 * x + 1;
    const ext = findExtrema(f, -2.5, 2.5);
    assert.equal(ext.length, 2);
    assert.equal(countIntersectionsWithM(f, 1, -2.5, 2.5).length, 3);
    assert.equal(countIntersectionsWithM(f, 3, -2.5, 2.5).length, 2); // Tangent at local max (-1, 3)
    assert.equal(countIntersectionsWithM(f, -1, -2.5, 2.5).length, 2); // Tangent at local min (1, -1)
    assert.equal(countIntersectionsWithM(f, 4, -2.5, 2.5).length, 1);

    const q = (x: number) => x ** 4 - 4 * x * x + 2;
    assert.equal(findExtrema(q, -2.5, 2.5).length, 3);
    assert.equal(countIntersectionsWithM(q, -2, -2.5, 2.5).length, 2); // Tangent at both minima y=-2
    assert.equal(countIntersectionsWithM(q, 0, -2.5, 2.5).length, 4);
  });

  it('guards vertical asymptote discontinuity and computes exact Simpson ∫|x²−1|dx from 0 to 2', () => {
    const rat = (x: number) => (Math.abs(x - 1) < 1e-4 ? NaN : (x * x - 2 * x + 2) / (x - 1));
    const acrossAsym = simpsonIntegral(rat, 0, 2);
    assert.ok(Number.isNaN(acrossAsym), 'Integral across vertical asymptote x=1 must be NaN');
    const ratExt = findExtrema(rat, -3, 5);
    assert.equal(ratExt.length, 2); // x=0 (y=-2 max) and x=2 (y=2 min)

    // ∫_0^2 |x^2 - 1| dx = ∫_0^1 (1-x^2)dx + ∫_1^2 (x^2-1)dx = 2/3 + 4/3 = 2 (NOT 2/3!)
    const absArea = computeIntegralMetrics((x) => x * x, () => 1, 0, 2);
    assert.ok(Math.abs(absArea.enclosedArea - 2) < 1e-4, `Expected 2, got ${absArea.enclosedArea}`);
    const metrics = computeIntegralMetrics((x) => x, () => 0, 0, 3);
    assert.ok(Math.abs(metrics.enclosedArea - 4.5) < 1e-5);
    assert.ok(Math.abs(metrics.volumeRevolution - Math.PI * 9) < 1e-4);
  });

  it('builds exact Ghép trục table for f(x^2 - 2x) without double-counting boundary m', () => {
    // columns: u = [3, 1, -1, 1, 3], f(u) = [18, -2, 2, -2, 18]
    const res = buildGhepTrucTable('quad', 0, 0);
    assert.equal(res.columns.length, 5);
    assert.equal(res.extremaCount, 3); // -2, 2, -2
    assert.equal(res.intersectionsWithM, 4);
    // Tangent at local max y = 2: cuts [18→-2], touches [2], cuts [-2→18] => 3 solutions!
    const resMax = buildGhepTrucTable('quad', 2, 0);
    assert.equal(resMax.intersectionsWithM, 3);
    // Tangent at local min y = -2: touches exactly 2 times!
    const resMin = buildGhepTrucTable('quad', -2, 0);
    assert.equal(resMin.intersectionsWithM, 2);
  });
});

describe('physicsEngine (Textbook Ground Truth)', () => {
  it('verifies SHM phase signs, 0→A/2 = T/12, and max distance in T/3 = A√3', () => {
    const st = computeShmState(10, 2, -Math.PI / 2, 0); // x=0, v>0
    assert.ok(Math.abs(st.x) < 1e-6);
    assert.ok(st.v > 0);
    assert.ok(Math.abs(st.a) < 1e-6);

    const stPeak = computeShmState(10, 2, 0, 0); // x=+A, a=-ω²A < 0
    assert.ok(Math.abs(stPeak.x - 10) < 1e-6);
    assert.ok(stPeak.a < 0);

    const tr12 = computeShmTransition(10, 1.2, 0, 1, 5, 1);
    assert.ok(Math.abs(tr12.deltaT - 0.1) < 1e-3); // T/12 = 1.2/12 = 0.1 s

    const tr120 = computeShmTransition(10, 1.2, 5, 1, 5, -1);
    assert.ok(Math.abs(tr120.deltaPhiDeg - 120) < 0.2);
    assert.ok(Math.abs(tr120.deltaT - 0.4) < 1e-3);
    assert.ok(Math.abs(tr120.distance - 10) < 0.1);

    const distT3 = computeShmMaxMinDistance(10, 3, 1); // dt = T/3
    assert.ok(Math.abs(distT3.sMax - 10 * Math.sqrt(3)) < 1e-5);
    assert.ok(Math.abs(distT3.sMin - 10) < 1e-5);
  });

  it('verifies in-phase/anti-phase interference, gas First Law ΔU=A+Q, RLC guards, and nuclear decay', () => {
    const wIn = computeWaveInterferencePoint(10, 16, 3, 10, true);
    assert.equal(wIn.kind, 'max');
    assert.equal(wIn.maximaOnSegment, 7);

    const wAnti = computeWaveInterferencePoint(10, 10, 3, 10, false);
    assert.equal(wAnti.kind, 'min'); // Midline is a NODE for opposite-phase sources!
    assert.equal(wAnti.maximaOnSegment, 6);

    const heat = computeWaterHeatingCurve(1, 0, 100);
    assert.ok(Math.abs(heat.totalHeatKJ - 754) < 1e-4);

    // Gas processes GDPT 2018 sign convention: ΔU = A + Q
    const isoT = computeGasProcess('isothermal', 1, 10, 2);
    assert.ok(Math.abs(isoT.deltaUJ) < 1e-6);
    assert.ok(isoT.workJ < 0);
    assert.ok(Math.abs(isoT.heatQJ + isoT.workJ) < 1e-6);

    const isoP = computeGasProcess('isobaric', 2, 10, 2);
    assert.ok(Math.abs(isoP.workJ - -2 * 101.325 * 10) < 1e-4);
    assert.ok(Math.abs(isoP.deltaUJ - (isoP.workJ + isoP.heatQJ)) < 1e-5);

    const isoV = computeGasProcess('isochoric', 2, 10, 2);
    assert.equal(isoV.workJ, 0);
    assert.ok(Math.abs(isoV.deltaUJ - isoV.heatQJ) < 1e-5);

    // RLC resonance & division-by-zero guards
    const rlc = computeRlcCircuit(200, 100, 1 / Math.PI, 100 / Math.PI, 50);
    assert.equal(rlc.isResonant, true);
    assert.ok(Math.abs(rlc.phiDeg) < 1e-4);
    assert.ok(Math.abs(rlc.currentI - 2) < 1e-4);

    const rlcZeroR = computeRlcCircuit(220, 0, 0.3, 30, 50);
    assert.ok(Number.isFinite(rlcZeroR.currentI) && Number.isFinite(rlcZeroR.phiDeg));
    const rlcZeroF = computeRlcCircuit(220, 50, 0.3, 30, 0);
    assert.ok(Number.isFinite(rlcZeroF.zC) && Number.isFinite(rlcZeroF.currentI));

    // Nuclear half-life: N(T) = N0/2, N(3T) = N0/8, no Infinity at extreme t
    const n1 = computeNuclearDecay(100, 10, 10);
    assert.ok(Math.abs(n1.nParent - 50) < 1e-6);
    const n3 = computeNuclearDecay(100, 10, 30);
    assert.ok(Math.abs(n3.nParent - 12.5) < 1e-6);
    assert.ok(Math.abs(n3.ratioDaughterToParent - 7) < 1e-6);
    const nHuge = computeNuclearDecay(100, 10, 10000);
    assert.ok(Number.isFinite(nHuge.ratioDaughterToParent));
  });
});

describe('chemistryEngine (Textbook Ground Truth)', () => {
  it('computes strictly monotonic strong & weak titration curves with exact equivalence points and zero NaN', () => {
    const sEq = solveTitrationPoint('strong-acid-strong-base', 0.1, 25, 0.1, 25);
    assert.ok(Math.abs(sEq.pH - 7.0) < 1e-6);

    const strongCurve = generateTitrationCurve('strong-acid-strong-base', 0.1, 25, 0.1, 50);
    for (let i = 1; i < strongCurve.length; i += 1) {
      assert.ok(Number.isFinite(strongCurve[i].pH));
      assert.ok(strongCurve[i].pH >= strongCurve[i - 1].pH - 1e-9);
    }

    const halfEq = solveTitrationPoint('weak-acid-strong-base', 0.1, 25, 0.1, 12.5, 4.76);
    assert.ok(Math.abs(halfEq.pH - 4.76) < 0.02);
    const eq = solveTitrationPoint('weak-acid-strong-base', 0.1, 25, 0.1, 25, 4.76);
    assert.ok(eq.pH > 8.6 && eq.pH < 8.9, `Expected pH ~8.72, got ${eq.pH}`);

    const weakCurve = generateTitrationCurve('weak-acid-strong-base', 0.1, 25, 0.1, 50, 4.76);
    for (let i = 1; i < weakCurve.length; i += 1) {
      assert.ok(Number.isFinite(weakCurve[i].pH));
      assert.ok(weakCurve[i].pH >= weakCurve[i - 1].pH - 1e-9);
    }
  });

  it('evaluates Le Chatelier catalyst invariance, balanced Galvani cells, Faraday 24.79 L/mol, and IR/MS bands', () => {
    const eq = evaluateEquilibriumShift(-92, -2, 'none', 'none', true);
    assert.equal(eq.direction, 'unchanged');
    assert.ok(eq.eaWithCatalyst < eq.eaBase);

    const cellZnCu = computeGalvaniCell('Zn', 'Cu');
    assert.equal(cellZnCu.anode.id, 'Zn');
    assert.equal(cellZnCu.cathode.id, 'Cu');
    assert.equal(cellZnCu.eCell, 1.1);

    const cellZnAg = computeGalvaniCell('Zn', 'Ag');
    assert.equal(cellZnAg.overallReaction, 'Zn + 2Ag⁺ → Zn²⁺ + 2Ag');

    // Textbook check: CuSO4 with I = 1.93 A, t = 1000 s => n_e = 0.02 => n_Cu = 0.01 => m = 0.64 g
    const elecTiny = computeElectrolysis('cuso4', 1.93, 1000, 0.2);
    assert.ok(Math.abs(elecTiny.metalMassG - 0.64) < 1e-3);
    assert.ok(Math.abs(elecTiny.gasAnodeL - 0.005 * MOLAR_GAS_VOLUME_GDPT2018) < 1e-4);

    // Verify IR bands align with GDPT 2018 ranges
    const ethanol = IR_MS_COMPOUNDS.find((c) => c.id === 'ethanol');
    assert.ok(ethanol?.irBands.some((b) => b.waveNumber >= 3200 && b.waveNumber <= 3550));
    const matches = matchIrMsCompound(60, true, true);
    assert.equal(matches[0]?.id, 'acetic-acid');
  });
});

describe('logicDataEngine (Textbook Ground Truth)', () => {
  it('solves Bayes posterior with branch sum = 1 & P(B)=0 guard, grouped quartiles, Venn validation, logic, TSA growth', () => {
    const b = solveBayesTree(0.02, 0.95, 0.05);
    assert.ok(Math.abs(b.pAandB + b.pAandNotB + b.pNotAandB + b.pNotAandNotB - 1) < 1e-9);
    const expected = (0.02 * 0.95) / (0.02 * 0.95 + 0.98 * 0.05);
    assert.ok(Math.abs(b.pAgivenB - expected) < 1e-6);

    const bZero = solveBayesTree(0.5, 0, 0);
    assert.equal(bZero.pB, 0);
    assert.equal(bZero.pAgivenB, 0);

    const st = computeGroupedStats([
      { lo: 0, hi: 10, freq: 4 },
      { lo: 10, hi: 20, freq: 8 },
      { lo: 20, hi: 30, freq: 8 },
    ]);
    assert.equal(st.n, 20);
    assert.ok(Math.abs(st.q1 - 11.25) < 1e-5);
    assert.ok(Math.abs(st.q2 - 17.5) < 1e-5);
    assert.ok(Math.abs(st.q3 - 23.75) < 1e-5);

    const vennOk = computeVenn3(50, 25, 20, 15, 8, 5, 4, 2);
    assert.equal(vennOk.isValid, true);
    assert.equal(vennOk.unionTotal, 25 + 20 + 15 - 8 - 5 - 4 + 2);
    assert.equal(vennOk.outside, 5);

    const vennBad = computeVenn3(30, 20, 20, 20, 2, 2, 2, 5);
    assert.equal(vennBad.isValid, false);
    assert.ok(vennBad.warnings.length >= 1);

    assert.equal(checkLogicEquivalence('P_IMP_Q', 'NOTQ_IMP_NOTP').equivalent, true);
    assert.equal(checkLogicEquivalence('P_IMP_Q', 'Q_IMP_P').equivalent, false);
    assert.equal(checkLogicEquivalence('P_IMP_Q', 'NOTP_IMP_NOTQ').equivalent, false);

    const g = compareGrowthVsPoints(20, 25);
    assert.equal(g.absoluteDiff, 5);
    assert.equal(g.relativeGrowthPct, 25);

    const reg = computeLinearRegression([
      { x: 1, y: 3 },
      { x: 2, y: 5 },
      { x: 3, y: 7 },
    ]);
    assert.ok(Math.abs(reg.slope - 2) < 1e-6);
    assert.ok(Math.abs(reg.rSquared - 1) < 1e-6);
  });

  it('normalizes short answers (comma, −0, trailing units, spaces) and scores progressive 4-statement True/False', () => {
    assert.equal(normalizeShortAnswer(' 2,5 '), '2.5');
    assert.equal(normalizeShortAnswer('2,50'), '2.5');
    assert.equal(normalizeShortAnswer('-0'), '0');
    assert.equal(normalizeShortAnswer('−0,0'), '0');
    assert.equal(normalizeShortAnswer('− 1,25'), '-1.25');
    assert.equal(normalizeShortAnswer('25 cm'), '25');
    assert.equal(normalizeShortAnswer('12,5%'), '12.5');
    assert.equal(normalizeShortAnswer('2 / 15'), '2/15');
    assert.equal(normalizeShortAnswer('  Chập   chờn  '), 'chập chờn');
    assert.equal(scoreTrueFalseProgressive(0), 0);
    assert.equal(scoreTrueFalseProgressive(1), 0.1);
    assert.equal(scoreTrueFalseProgressive(2), 0.25);
    assert.equal(scoreTrueFalseProgressive(3), 0.5);
    assert.equal(scoreTrueFalseProgressive(4), 1.0);
  });
});
