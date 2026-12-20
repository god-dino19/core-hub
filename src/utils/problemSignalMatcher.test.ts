import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PROBLEM_SIGNALS,
  stripVietnameseDiacritics,
  searchProblemSignals,
  findHighlightSpans,
} from './problemSignalMatcher.ts';
import { enrichQuestionWithSignals } from './examSignalEnricher.ts';

test('PROBLEM_SIGNALS link & schema integrity (107 entries, 0 dead links)', () => {
  assert.equal(PROBLEM_SIGNALS.length, 107);
  const lessonsMeta = JSON.parse(
    fs.readFileSync(new URL('../data/lessonsMeta.json', import.meta.url), 'utf8')
  );
  const lessonIds = new Set(lessonsMeta.map((l: { id: string }) => l.id));

  const regSrc = fs.readFileSync(
    new URL('../features/workshop/registry.js', import.meta.url),
    'utf8'
  );
  const labPresets: Record<string, Set<string>> = {};
  let currentLab: string | null = null;
  let inPresets = false;
  for (const line of regSrc.split(/\r?\n/)) {
    const labMatch = line.match(/^ {4}id:\s*'([^']+)'/);
    if (labMatch) {
      currentLab = labMatch[1];
      labPresets[currentLab] = new Set();
      inPresets = false;
      continue;
    }
    if (currentLab && line.match(/^ {4}presets:\s*\[/)) {
      inPresets = true;
      continue;
    }
    if (inPresets && currentLab) {
      const pMatch = line.match(/id:\s*'([^']+)'/);
      if (pMatch) labPresets[currentLab].add(pMatch[1]);
      if (line.match(/^ {4}\],/)) inPresets = false;
    }
  }

  const seenIds = new Set<string>();
  for (const s of PROBLEM_SIGNALS) {
    assert.equal(seenIds.has(s.id), false, `Duplicate signal ID: ${s.id}`);
    seenIds.add(s.id);
    assert.equal(lessonIds.has(s.linkedLessonId), true, `Dead lesson in ${s.id}: ${s.linkedLessonId}`);
    if (s.linkedLabId) {
      assert.ok(labPresets[s.linkedLabId], `Dead lab in ${s.id}: ${s.linkedLabId}`);
      if (s.linkedLabPreset) {
        assert.equal(
          labPresets[s.linkedLabId].has(s.linkedLabPreset),
          true,
          `Dead preset in ${s.id}: ${s.linkedLabId}?preset=${s.linkedLabPreset}`
        );
      }
    }
  }
});

test('Diacritic-insensitive search & reverse stem lookup', () => {
  assert.equal(stripVietnameseDiacritics('Điểm tương đương ĐKC'), 'diem tuong duong dkc');
  assert.equal(searchProblemSignals('dang nhiet')[0]?.signal.id, 'sig-ly-09');
  assert.equal(searchProblemSignals('chuan do')[0]?.signal.id, 'sig-hoa-02');
  assert.equal(searchProblemSignals('co dung 2 nghiem')[0]?.signal.id, 'sig-toan-05');
  assert.equal(searchProblemSignals('nguyen nhan sau xa')[0]?.signal.id, 'sig-su-01');
  assert.equal(searchProblemSignals('tang them diem phan tram')[0]?.signal.id, 'sig-tsa-01');
  assert.equal(searchProblemSignals('phan dao')[0]?.signal.id, 'sig-tsa-07');
  assert.equal(searchProblemSignals('ngoai tru')[0]?.signal.id, 'sig-van-02');

  const spans = findHighlightSpans('Hàm số đồng biến trên R khi nào?', [
    { phrase: 'đồng biến trên R', signalId: 'sig-toan-01' },
  ]);
  assert.equal(spans.length, 1);
  assert.equal('Hàm số đồng biến trên R khi nào?'.slice(spans[0].start, spans[0].end), 'đồng biến trên R');
});

test('enrichQuestionWithSignals attaches verified metadata strictly on phrase match', () => {
  const q = enrichQuestionWithSignals({
    id: 'test-q1',
    subject: 'toan',
    prompt: 'Cho hàm số $y = x^3 - 3x + 2$. Giá trị cực tiểu của hàm số đã cho bằng bao nhiêu?',
  });
  assert.equal(q.primarySignalId, 'sig-toan-04');
  assert.ok(q.triggerPhrases?.includes('giá trị cực tiểu'));
  assert.ok(q.trapWarning && q.trapWarning.length > 15);
});
