import test from 'node:test';
import assert from 'node:assert/strict';
import { computePriorityDecay, simulateScoreGap } from './admissionCalc.ts';

test('computePriorityDecay applies full bonus below 22.5 and decays above 22.5', () => {
  const low = computePriorityDecay(21, 'KV1', 0.5);
  assert.equal(low.bonusApplied, 1.25);

  const high = computePriorityDecay(26.25, 'KV1', 0);
  // ((30 - 26.25) / 7.5) * 0.75 = 0.375 -> 0.38
  assert.equal(high.bonusApplied, 0.38);

  const capped = computePriorityDecay(20, 'KV3', 2.0);
  // Circular 95/2026 caps international certificate bonus at 0.50
  assert.equal(capped.bonusApplied, 0.5);
});

test('simulateScoreGap allocates gains proportionally to remaining headroom', () => {
  const res = simulateScoreGap({
    examType: 'HSA',
    targetTotal: 115,
    currentSections: [
      { subject: 'Toán', current: 35, max: 50 },
      { subject: 'Văn', current: 35, max: 50 },
      { subject: 'Khoa học', current: 25, max: 50 },
    ],
  });
  assert.equal(res.currentTotal, 95);
  assert.equal(res.gap, 20);
  assert.equal(res.achievable, true);
  assert.equal(res.suggestions[0].subject, 'Khoa học');
  const sumGain = res.suggestions.reduce((acc, s) => acc + s.recommendedGain, 0);
  assert.equal(sumGain, 20);
});

test('simulateScoreGap handles already reached target', () => {
  const res = simulateScoreGap({
    examType: 'TSA',
    targetTotal: 75,
    currentSections: [
      { subject: 'Toán', current: 32, max: 40 },
      { subject: 'Đọc hiểu', current: 16, max: 20 },
      { subject: 'Khoa học', current: 30, max: 40 },
    ],
  });
  assert.equal(res.gap, 0);
  assert.equal(res.suggestions.every((s) => s.recommendedGain === 0), true);
});
