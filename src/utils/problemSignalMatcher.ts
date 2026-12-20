import {
  APP_SUBJECT_TO_SIGNAL,
  PROBLEM_SIGNALS,
  PROBLEM_SIGNAL_MAP,
  SIGNAL_SUBJECT_LABELS,
  SIGNAL_SUBJECT_TO_APP,
  type ProblemSignal,
  type SignalSubject,
} from '../data/problemSignals.ts';

export {
  APP_SUBJECT_TO_SIGNAL,
  PROBLEM_SIGNALS,
  PROBLEM_SIGNAL_MAP,
  SIGNAL_SUBJECT_LABELS,
  SIGNAL_SUBJECT_TO_APP,
  type ProblemSignal,
  type SignalSubject,
};

/**
 * Strip Vietnamese diacritics and normalize spaces for fast, forgiving lookup.
 */
export function stripVietnameseDiacritics(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalize text while keeping a map from normalized char index -> original char index.
 */
function normalizeWithIndexMap(original: string): { norm: string; map: number[] } {
  let norm = '';
  const map: number[] = [];

  for (let i = 0; i < original.length; i += 1) {
    const ch = original[i];
    const stripped = ch
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();

    for (let j = 0; j < stripped.length; j += 1) {
      norm += stripped[j];
      map.push(i);
    }
  }

  return { norm, map };
}

function isWordChar(ch: string | undefined): boolean {
  if (!ch) return false;
  return /[a-z0-9]/i.test(ch);
}

/**
 * Find normalized index of a phrase, requiring word boundaries when phrase starts/ends with alphanumeric
 * characters and is short enough to risk accidental substring matches.
 */
function findPhraseMatch(normText: string, normPhrase: string): { start: number; end: number } | null {
  if (!normPhrase) return null;
  const startsWord = isWordChar(normPhrase[0]);
  const endsWord = isWordChar(normPhrase[normPhrase.length - 1]);
  const strictBounds = normPhrase.length <= 8;

  let from = 0;
  while (from <= normText.length - normPhrase.length) {
    const idx = normText.indexOf(normPhrase, from);
    if (idx === -1) return null;
    const end = idx + normPhrase.length;

    const okStart = !startsWord || !strictBounds || !isWordChar(normText[idx - 1]);
    const okEnd = !endsWord || !strictBounds || !isWordChar(normText[end]);

    if (okStart && okEnd) {
      return { start: idx, end };
    }
    from = idx + 1;
  }
  return null;
}

export interface SignalSearchFilters {
  subject?: SignalSubject | 'all';
  tier?: 'M1' | 'M2' | 'M3' | 'all';
  examFocus?: 'HSA' | 'TSA' | 'Cả hai' | 'all';
}

export interface SignalSearchResult {
  signal: ProblemSignal;
  score: number;
  matchedPhrases: string[];
}

const PRECOMPUTED = PROBLEM_SIGNALS.map((signal) => ({
  signal,
  phrases: signal.signalPhrases.map((raw) => ({ raw, norm: stripVietnameseDiacritics(raw) })),
  problemType: stripVietnameseDiacritics(signal.problemType),
  topic: stripVietnameseDiacritics(signal.topic),
  exampleStem: stripVietnameseDiacritics(signal.exampleStem),
  firstMove: stripVietnameseDiacritics(signal.firstMove),
  method: stripVietnameseDiacritics(signal.methodOrFormula),
  confusion: stripVietnameseDiacritics(signal.confusionPair),
  trap: stripVietnameseDiacritics(signal.trapWarning),
}));

/**
 * Diacritic-insensitive weighted search & reverse-lookup for Problem Signals.
 * Works for short keywords ("dang nhiet", "chuan do") AND pasted problem stems.
 */
export function searchProblemSignals(
  query: string,
  filters: SignalSearchFilters = {}
): SignalSearchResult[] {
  const { subject = 'all', tier = 'all', examFocus = 'all' } = filters;
  const qNorm = stripVietnameseDiacritics(query);
  const qTokens = qNorm ? qNorm.split(' ').filter((t) => t.length >= 2) : [];

  const results: SignalSearchResult[] = [];

  for (const item of PRECOMPUTED) {
    const { signal } = item;

    if (subject !== 'all' && signal.subject !== subject) continue;
    if (tier !== 'all' && signal.tier !== tier) continue;
    if (examFocus !== 'all') {
      if (examFocus === 'HSA' && signal.examFocus === 'TSA') continue;
      if (examFocus === 'TSA' && signal.examFocus === 'HSA') continue;
      if (examFocus === 'Cả hai' && signal.examFocus !== 'Cả hai') continue;
    }

    if (!qNorm) {
      results.push({ signal, score: 1, matchedPhrases: [] });
      continue;
    }

    let score = 0;
    const matchedPhrases: string[] = [];

    for (const p of item.phrases) {
      if (!p.norm) continue;
      if (p.norm === qNorm) {
        score += 120;
        matchedPhrases.push(p.raw);
      } else if (p.norm.includes(qNorm)) {
        score += 65 + Math.min(20, qNorm.length);
        matchedPhrases.push(p.raw);
      } else if (qNorm.length >= 4 && findPhraseMatch(qNorm, p.norm)) {
        // Reverse lookup: user pasted a full question stem containing a signalPhrase
        score += 55 + Math.min(35, p.norm.length);
        matchedPhrases.push(p.raw);
      }
    }

    if (item.problemType.includes(qNorm)) score += 45;
    if (item.topic.includes(qNorm)) score += 28;
    if (item.exampleStem.includes(qNorm)) score += 20;
    if (item.method.includes(qNorm)) score += 16;
    if (item.firstMove.includes(qNorm)) score += 12;
    if (item.confusion.includes(qNorm)) score += 10;
    if (item.trap.includes(qNorm)) score += 8;

    if (qTokens.length >= 2) {
      const fullBlob = `${item.phrases.map((p) => p.norm).join(' ')} ${item.problemType} ${item.topic} ${item.method}`;
      let hitCount = 0;
      for (const tok of qTokens) {
        if (fullBlob.includes(tok)) hitCount += 1;
      }
      if (hitCount === qTokens.length) {
        score += 30 + hitCount * 4;
      } else if (hitCount >= Math.ceil(qTokens.length * 0.65)) {
        score += hitCount * 5;
      }
    }

    if (score > 0) {
      results.push({ signal, score, matchedPhrases: Array.from(new Set(matchedPhrases)) });
    }
  }

  return results.sort((a, b) => b.score - a.score || a.signal.id.localeCompare(b.signal.id));
}

/**
 * Phrases that are fine for dictionary display/search but too generic to auto-tag
 * a question stem or highlight lesson prose (they appear in many unrelated contexts).
 */
const GENERIC_MATCH_STOPLIST = new Set(
  [
    'cụm từ', 'đơn vị:', 'thế năng', 'biết rằng', 'giải thích', 'còn lại', 'gia tốc',
    'I =', 'v = k', 'Km', 'amu', 'cả hai', 'tính chất', 'đặc điểm', 'giữ nguyên',
    'suy luận', 'nhiều hơn', 'ngoại lệ', 'tâm I', 'theo đoạn', 'dùng để chỉ', 'từ nối',
    'bình luận', 'chứng minh', 'giống nhau', 'trên đoạn', 'li độ x', 'biên độ A',
    'nhận nhiệt', 'trục quay', 'dự đoán năm', 'chủ quan', 'hàm ý', 'kéo thả', 'chỉ học',
  ].map((p) => stripVietnameseDiacritics(p))
);

/**
 * Match the most relevant problem signals for a given question stem or paragraph.
 * Strictly prioritizes same-subject signals and longer, unambiguous phrases.
 */
export function matchSignalsForText(
  text: string,
  appSubjectId?: string,
  maxResults = 3
): SignalSearchResult[] {
  const clean = stripVietnameseDiacritics(text);
  if (!clean || clean.length < 4) return [];

  const targetSubject = appSubjectId ? APP_SUBJECT_TO_SIGNAL[appSubjectId] : undefined;
  const isGeography = appSubjectId === 'dia_li';

  const matches: SignalSearchResult[] = [];

  for (const item of PRECOMPUTED) {
    const { signal } = item;

    if (targetSubject && signal.subject !== targetSubject) {
      continue;
    }
    if (isGeography && signal.subject !== 'tsa') {
      continue;
    }

    const matchedPhrases: string[] = [];
    let score = 0;

    for (const p of item.phrases) {
      if (!p.norm || p.norm.length < 3) continue;
      if (GENERIC_MATCH_STOPLIST.has(p.norm)) continue;
      if (isGeography && p.norm.length < 6) continue;
      if (findPhraseMatch(clean, p.norm)) {
        matchedPhrases.push(p.raw);
        score += 20 + Math.min(40, p.norm.length * 1.4);
      }
    }

    if (matchedPhrases.length === 0) continue;

    // Slight boost if topic/problemType tokens also reinforce the stem
    if (targetSubject && signal.subject === targetSubject) {
      score += 10;
    }

    matches.push({
      signal,
      score,
      matchedPhrases: matchedPhrases.sort((a, b) => b.length - a.length),
    });
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, maxResults);
}

/**
 * Return signals linked directly to a lesson ID (and optionally fallback to same-subject top signals).
 */
export function getSignalsForLesson(lessonId: string, appSubjectId?: string): ProblemSignal[] {
  const direct = PROBLEM_SIGNALS.filter((s) => s.linkedLessonId === lessonId);
  if (direct.length > 0) return direct;
  if (!appSubjectId) return [];
  const sigSub = APP_SUBJECT_TO_SIGNAL[appSubjectId];
  if (!sigSub) return [];
  return PROBLEM_SIGNALS.filter((s) => s.subject === sigSub).slice(0, 4);
}

export interface HighlightSpan {
  start: number;
  end: number;
  phrase: string;
  signalId?: string;
}

/**
 * Locate non-overlapping original-text character ranges matching any of the given phrases
 * (diacritic-insensitive, preferring longer phrases).
 */
export function findHighlightSpans(
  originalText: string,
  entries: Array<{ phrase: string; signalId?: string }>
): HighlightSpan[] {
  if (!originalText || !entries.length) return [];

  const { norm, map } = normalizeWithIndexMap(originalText);
  if (!norm) return [];

  const sorted = [...entries]
    .map((e) => ({ ...e, normPhrase: stripVietnameseDiacritics(e.phrase) }))
    .filter((e) => e.normPhrase.length >= 3)
    .sort((a, b) => b.normPhrase.length - a.normPhrase.length);

  const occupied: Array<{ start: number; end: number }> = [];
  const spans: HighlightSpan[] = [];

  for (const entry of sorted) {
    let from = 0;
    while (from <= norm.length - entry.normPhrase.length) {
      const m = findPhraseMatch(norm.slice(from), entry.normPhrase);
      if (!m) break;
      const nStart = from + m.start;
      const nEnd = from + m.end;
      const oStart = map[nStart];
      const oEnd = nEnd < map.length ? map[nEnd] : originalText.length;

      const overlaps = occupied.some((r) => oStart < r.end && oEnd > r.start);
      if (!overlaps && oEnd > oStart) {
        occupied.push({ start: oStart, end: oEnd });
        spans.push({ start: oStart, end: oEnd, phrase: entry.phrase, signalId: entry.signalId });
      }
      from = nEnd;
    }
  }

  return spans.sort((a, b) => a.start - b.start);
}

/**
 * Count problem signals by subject (used for UI badges & diagnostics).
 */
export function getSignalCountsBySubject(): Record<SignalSubject | 'total', number> {
  const counts: Record<SignalSubject | 'total', number> = {
    toan: 0,
    ly: 0,
    hoa: 0,
    van: 0,
    tsa: 0,
    su: 0,
    total: PROBLEM_SIGNALS.length,
  };
  for (const s of PROBLEM_SIGNALS) {
    counts[s.subject] += 1;
  }
  return counts;
}
