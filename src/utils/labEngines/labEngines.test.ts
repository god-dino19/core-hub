import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildSolidPreset,
  computeSolidProjection,
  distancePointToPlane,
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
  computeShmState,
  computeShmTransition,
  computeWaterHeatingCurve,
  computeWaveInterferencePoint,
} from './physicsEngine.ts';
import {
  computeElectrolysis,
  computeGalvaniCell,
  evaluateEquilibriumShift,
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

describe('geometry3DEngine', () => {
  it('computes exact tetrahedron volume & plane distance for S.ABCD with SA ⊥ base', () => {
    const solid = buildSolidPreset('pyramid-sa', 3, 4);
    assert.ok(Math.abs(solid.metrics.volume - 12) < 1e-6);
    // d(A, (SBC)) = (a*h)/sqrt(a^2+h^2) = 12/5 = 2.4
    assert.ok(Math.abs(solid.metrics.distanceValue - 2.4) < 1e-6);
    assert.ok(solid.geoGebraScript.includes('Plane(S, B, C)'));
  });

  it('automatically marks hidden edges when projecting a 3D cube', () => {
    const cube = buildSolidPreset('cube-oxyz', 2, 2);
    const proj = computeSolidProjection(
      cube.vertices,
      cube.faces,
      cube.edges,
      0.65,
      0.45,
      500,
      360,
      55
    );
    const hiddenEdges = proj.projectedEdges.filter((e) => !e.visible);
    const visibleEdges = proj.projectedEdges.filter((e) => e.visible);
    assert.ok(hiddenEdges.length >= 3, 'Cube must have at least 3 hidden edges from oblique angle');
    assert.ok(visibleEdges.length >= 9, 'Cube must have at least 9 visible edges from oblique angle');
  });

  it('solves general 3-point plane distance & ortho-tetrahedron volume', () => {
    const plane = planeFrom3Points(
      { x: 2, y: 0, z: 0 },
      { x: 0, y: 2, z: 0 },
      { x: 0, y: 0, z: 2 }
    );
    const dO = distancePointToPlane({ x: 0, y: 0, z: 0 }, plane);
    assert.ok(Math.abs(dO - 2 / Math.sqrt(3)) < 1e-5);
    const vol = tetrahedronVolume(
      { x: 0, y: 0, z: 0 },
      { x: 2, y: 0, z: 0 },
      { x: 0, y: 3, z: 0 },
      { x: 0, y: 0, z: 4 }
    );
    assert.ok(Math.abs(vol - 4) < 1e-6);
  });
});

describe('calculusEngine', () => {
  it('finds extrema and counts y = m intersections for x^3 - 3x + 1', () => {
    const f = (x: number) => x ** 3 - 3 * x + 1;
    const ext = findExtrema(f, -2.5, 2.5);
    assert.equal(ext.length, 2);
    const roots3 = countIntersectionsWithM(f, 1, -2.5, 2.5);
    assert.equal(roots3.length, 3);
    const roots1 = countIntersectionsWithM(f, 4, -2.5, 2.5);
    assert.equal(roots1.length, 1);
  });

  it('computes accurate Simpson integral and volume of revolution', () => {
    // ∫_0^2 x^2 dx = 8/3
    const val = simpsonIntegral((x) => x * x, 0, 2);
    assert.ok(Math.abs(val - 8 / 3) < 1e-6);
    const metrics = computeIntegralMetrics((x) => x, () => 0, 0, 3);
    assert.ok(Math.abs(metrics.enclosedArea - 4.5) < 1e-5);
    assert.ok(Math.abs(metrics.volumeRevolution - Math.PI * 9) < 1e-4);
  });

  it('builds exact Ghép trục table for f(x^2 - 2x)', () => {
    // u(x) goes 3 -> -1 -> 3, crossing t = 1 twice!
    // columns: u = [3, 1, -1, 1, 3], f(u) = [18, -2, 2, -2, 18]
    const res = buildGhepTrucTable('quad', 0, 0);
    assert.equal(res.columns.length, 5);
    assert.equal(res.extremaCount, 3); // -2, 2, -2
    assert.equal(res.intersectionsWithM, 4); // y = 0 cuts 4 times between -2 and 2
  });
});

describe('physicsEngine', () => {
  it('computes SHM phasor transition from A/2(+) to A/2(-)', () => {
    const tr = computeShmTransition(10, 1.2, 5, 1, 5, -1);
    // From -60° to +60° is 120° = T/3 = 0.4s, distance = 2*(A - A/2) = 10
    assert.ok(Math.abs(tr.deltaPhiDeg - 120) < 0.2);
    assert.ok(Math.abs(tr.deltaT - 0.4) < 1e-3);
    assert.ok(Math.abs(tr.distance - 10) < 0.1);
    const st = computeShmState(10, 1, 0, 0);
    assert.ok(Math.abs(st.x - 10) < 1e-6);
  });

  it('evaluates 2-source interference, thermal heating curve, gas First Law, RLC, and nuclear decay', () => {
    const wave = computeWaveInterferencePoint(10, 16, 3, 10, true);
    assert.equal(wave.kind, 'max');
    assert.equal(wave.maximaOnSegment, 7); // k = -3..3

    const heat = computeWaterHeatingCurve(1, 0, 100);
    // λ*1 + c*1*100 = 334 + 420 = 754 kJ
    assert.ok(Math.abs(heat.totalHeatKJ - 754) < 1e-4);

    const gas = computeGasProcess('isobaric', 2, 10, 2);
    assert.ok(gas.workJ < 0, 'Expanding gas receives negative work A < 0 (GDPT 2018)');
    assert.ok(Math.abs(gas.deltaUJ - (gas.workJ + gas.heatQJ)) < 1e-5);

    // Resonance test: L = 1/(100π) H, C = 1000/(π) uF at f = 50 Hz -> Z_L = 100, Z_C = 100
    const rlc = computeRlcCircuit(200, 100, 1 / Math.PI, 100 / Math.PI, 50);
    assert.equal(rlc.isResonant, true);
    assert.ok(Math.abs(rlc.currentI - 2) < 1e-4);

    const nuc = computeNuclearDecay(100, 10, 20);
    assert.ok(Math.abs(nuc.nParent - 25) < 1e-6);
    assert.ok(Math.abs(nuc.ratioDaughterToParent - 3) < 1e-6);
  });
});

describe('chemistryEngine', () => {
  it('computes exact weak-acid titration buffer and equivalence pH > 7', () => {
    const halfEq = solveTitrationPoint('weak-acid-strong-base', 0.1, 25, 0.1, 12.5, 4.76);
    assert.ok(Math.abs(halfEq.pH - 4.76) < 0.05);
    const eq = solveTitrationPoint('weak-acid-strong-base', 0.1, 25, 0.1, 25, 4.76);
    assert.ok(eq.pH > 8.5 && eq.pH < 9.0, `Expected pH ~8.72, got ${eq.pH}`);
  });

  it('evaluates Le Chatelier catalyst invariance, Galvani E°cell, Faraday electrolysis (24.79 L/mol), and IR/MS', () => {
    const eq = evaluateEquilibriumShift(-92, -2, 'none', 'none', true);
    assert.equal(eq.direction, 'unchanged');
    assert.ok(eq.eaWithCatalyst < eq.eaBase);

    const cell = computeGalvaniCell('Zn', 'Cu');
    assert.equal(cell.anode.id, 'Zn');
    assert.equal(cell.cathode.id, 'Cu');
    assert.equal(cell.eCell, 1.1);

    // CuSO4 electrolysis with n_e = 0.4 mol (I = 10A, t = 3860s) -> 0.2 mol Cu (12.8g) & 0.1 mol O2 (2.479 L)
    const elec = computeElectrolysis('cuso4', 10, 3860, 0.2);
    assert.ok(Math.abs(elec.metalMassG - 12.8) < 0.05);
    assert.ok(Math.abs(elec.gasAnodeL - 0.1 * MOLAR_GAS_VOLUME_GDPT2018) < 0.05);

    const matches = matchIrMsCompound(60, true, true);
    assert.equal(matches[0]?.id, 'acetic-acid');
  });
});

describe('logicDataEngine', () => {
  it('solves Bayes posterior, grouped quartiles, Venn 3-set, logic equivalence, and TSA growth trap', () => {
    const b = solveBayesTree(0.02, 0.95, 0.05);
    const expected = (0.02 * 0.95) / (0.02 * 0.95 + 0.98 * 0.05);
    assert.ok(Math.abs(b.pAgivenB - expected) < 1e-6);

    const st = computeGroupedStats([
      { lo: 0, hi: 10, freq: 4 },
      { lo: 10, hi: 20, freq: 8 },
      { lo: 20, hi: 30, freq: 8 },
    ]);
    assert.equal(st.n, 20);
    assert.ok(Math.abs(st.q2 - 17.5) < 1e-5);

    const venn = computeVenn3(50, 25, 20, 15, 8, 5, 4, 2);
    assert.equal(venn.unionTotal, 25 + 20 + 15 - 8 - 5 - 4 + 2);
    assert.equal(venn.outside, 5);

    assert.equal(checkLogicEquivalence('P_IMP_Q', 'NOTQ_IMP_NOTP').equivalent, true);
    assert.equal(checkLogicEquivalence('P_IMP_Q', 'Q_IMP_P').equivalent, false);

    const g = compareGrowthVsPoints(10, 15);
    assert.equal(g.absoluteDiff, 5);
    assert.equal(g.relativeGrowthPct, 50);

    const reg = computeLinearRegression([
      { x: 1, y: 3 },
      { x: 2, y: 5 },
      { x: 3, y: 7 },
    ]);
    assert.ok(Math.abs(reg.slope - 2) < 1e-6);
    assert.ok(Math.abs(reg.rSquared - 1) < 1e-6);
  });

  it('normalizes short answers (2,5 = 2.5) and scores progressive 4-statement True/False', () => {
    assert.equal(normalizeShortAnswer(' 2,5 '), '2.5');
    assert.equal(normalizeShortAnswer('- 1,25'), '-1.25');
    assert.equal(normalizeShortAnswer('2 / 15'), '2/15');
    assert.equal(scoreTrueFalseProgressive(0), 0);
    assert.equal(scoreTrueFalseProgressive(1), 0.1);
    assert.equal(scoreTrueFalseProgressive(2), 0.25);
    assert.equal(scoreTrueFalseProgressive(3), 0.5);
    assert.equal(scoreTrueFalseProgressive(4), 1.0);
  });
});
