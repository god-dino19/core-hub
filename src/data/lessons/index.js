// Auto-discover all lesson JSON files in src/data/lessons/*.json
// Adding 1 or 200 lesson JSON files in the future automatically updates all counts & stats.
const lessonModules = import.meta.glob('./*.json', { eager: true });

const SUBJECT_ORDER = {
  toan: 1,
  vat_li: 2,
  hoa_hoc: 3,
  ngu_van: 4,
  lich_su: 5,
  dia_li: 6,
  khtn_tsa: 7,
};

function getLessonSortKey(lesson) {
  const id = String(lesson.id || '');
  const isCasio = id.startsWith('toan-casio-');
  const isTsaMath = id.startsWith('toan-tsa-');
  const gradeNum = Number(lesson.grade || 12);
  // Order inside Toán: Grade 10 -> 11 -> 12 -> Casio (13) -> TSA Math (14)
  const effectiveGrade = isTsaMath ? 14 : isCasio ? 13 : gradeNum;
  return {
    subjOrder: SUBJECT_ORDER[lesson.subject] || 99,
    effectiveGrade,
    id,
  };
}

export const LESSONS = Object.values(lessonModules)
  .map((mod) => mod.default ?? mod)
  .filter((lesson) => lesson && typeof lesson.id === 'string')
  .sort((a, b) => {
    const ka = getLessonSortKey(a);
    const kb = getLessonSortKey(b);
    if (ka.subjOrder !== kb.subjOrder) return ka.subjOrder - kb.subjOrder;
    if (ka.effectiveGrade !== kb.effectiveGrade) return ka.effectiveGrade - kb.effectiveGrade;
    return ka.id.localeCompare(kb.id, 'vi');
  });

// Assign sequential lesson numbers (Bài 1, Bài 2, ...) per subject
const subjectCounters = {};
const subjectTotals = {};
for (const l of LESSONS) {
  subjectTotals[l.subject] = (subjectTotals[l.subject] || 0) + 1;
}

export const LESSON_ORDER_MAP = {};
for (const l of LESSONS) {
  subjectCounters[l.subject] = (subjectCounters[l.subject] || 0) + 1;
  LESSON_ORDER_MAP[l.id] = {
    subjectIndex: subjectCounters[l.subject],
    totalInSubject: subjectTotals[l.subject],
  };
}

export const LESSON_MAP = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

export function matchesFlowMode(scope, flowMode) {
  if (!flowMode || flowMode === 'BOTH') return true;
  if (flowMode === 'HSA_ONLY') return scope === 'BOTH' || scope === 'HSA_ONLY';
  if (flowMode === 'TSA_ONLY') return scope === 'BOTH' || scope === 'TSA_ONLY';
  return true;
}
