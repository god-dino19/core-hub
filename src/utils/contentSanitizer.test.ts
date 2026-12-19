import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeLessonMarkdown,
  parseSafeTableRow,
  sanitizeFormulaLatex,
  slugifyHeading,
} from './contentSanitizer.ts';

test('sanitizeLessonMarkdown strips repetitive boilerplate headers and normalizes delimiters', () => {
  const raw = '### Khối 1: Bản chất trong 3 phút\n\nCho hàm số \\(f(x) = x^2\\).\n\n\\[\\int_0^1 x^2\\,dx = \\frac{1}{3}\\]';
  const res = sanitizeLessonMarkdown(raw);
  assert.equal(res.markdown.includes('Khối 1:'), false);
  assert.equal(res.markdown.includes('$f(x) = x^2$'), true);
  assert.equal(res.markdown.includes('$$'), true);
  assert.equal(res.warnings.length, 0);
});

test('sanitizeLessonMarkdown detects and repairs odd dollar delimiter', () => {
  const raw = 'Xét giá trị $x = 5 và một dấu lẻ ở cuối $';
  const res = sanitizeLessonMarkdown(raw);
  assert.equal(res.warnings.length, 0);

  const odd = 'Công thức đang mở $x^2 + 1 chưa đóng';
  const resOdd = sanitizeLessonMarkdown(odd);
  assert.equal(resOdd.warnings.length > 0, true);
  assert.equal(resOdd.markdown.includes('\\$'), true);
});

test('parseSafeTableRow preserves pipe characters inside $...$ math expressions', () => {
  const row = '| $|x - 1|$ | $P(A|B)$ | Kết luận |';
  const cells = parseSafeTableRow(row);
  assert.deepEqual(cells, ['$|x - 1|$', '$P(A|B)$', 'Kết luận']);
});

test('sanitizeFormulaLatex removes redundant outer dollar wrappers and detects brace imbalance', () => {
  const cleaned = sanitizeFormulaLatex('$$\\frac{a}{b}$$');
  assert.equal(cleaned.latex, '\\frac{a}{b}');
  assert.equal(cleaned.warning, null);

  const broken = sanitizeFormulaLatex('\\frac{a}{b');
  assert.equal(broken.latex, '\\frac{a}{b}');
  assert.notEqual(broken.warning, null);
});

test('slugifyHeading handles Vietnamese diacritics cleanly', () => {
  assert.equal(slugifyHeading('Đơn điệu & Cực trị hàm số'), 'don-dieu-cuc-tri-ham-so');
});
