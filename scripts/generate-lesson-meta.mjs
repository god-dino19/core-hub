import fs from 'node:fs';
import path from 'node:path';

const LESSONS_DIR = path.join(process.cwd(), 'src', 'data', 'lessons');
const OUTPUT_PATH = path.join(process.cwd(), 'src', 'data', 'lessonsMeta.json');

const SUBJECT_ORDER = {
  toan: 1,
  vat_li: 2,
  hoa_hoc: 3,
  ngu_van: 4,
  lich_su: 5,
  dia_li: 6,
  khtn_tsa: 7,
};

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function getLessonSortKey(lesson) {
  const id = String(lesson.id || '');
  const isCasio = id.startsWith('toan-casio-');
  const isTsaMath = id.startsWith('toan-tsa-');
  const gradeRaw = String(lesson.grade || '12');
  const gradeNum = gradeRaw === 'all' ? 99 : Number(gradeRaw || 12);
  const effectiveGrade = isTsaMath ? 14 : isCasio ? 13 : gradeNum;
  return {
    subjOrder: SUBJECT_ORDER[lesson.subject] || 99,
    effectiveGrade,
    id,
  };
}

const files = fs
  .readdirSync(LESSONS_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort();

const items = [];
for (const file of files) {
  const raw = fs.readFileSync(path.join(LESSONS_DIR, file), 'utf8');
  const data = JSON.parse(raw);
  if (!data || typeof data.id !== 'string') continue;

  const visualModelIds = [
    ...(Array.isArray(data.visualModelIds) ? data.visualModelIds : []),
    ...(data.visualModelId ? [data.visualModelId] : []),
  ].filter((v, i, arr) => v && arr.indexOf(v) === i);

  const keywordParts = [
    data.id,
    data.title,
    data.subject,
    data.grade,
    ...(Array.isArray(data.tags) ? data.tags : []),
    ...(Array.isArray(data.coreFormulas) ? data.coreFormulas.map((f) => f.label) : []),
  ].filter(Boolean);

  items.push({
    file,
    id: data.id,
    title: data.title,
    subject: data.subject,
    grade: String(data.grade || '12'),
    scope: data.scope || 'BOTH',
    duration: Number(data.estimatedMinutes || 15),
    estimatedMinutes: Number(data.estimatedMinutes || 15),
    visualModelId: data.visualModelId || visualModelIds[0] || null,
    visualModelIds,
    questionCount: Array.isArray(data.practice) ? data.practice.length : 0,
    searchKeywords: stripAccents(keywordParts.join(' ')),
  });
}

items.sort((a, b) => {
  const ka = getLessonSortKey(a);
  const kb = getLessonSortKey(b);
  if (ka.subjOrder !== kb.subjOrder) return ka.subjOrder - kb.subjOrder;
  if (ka.effectiveGrade !== kb.effectiveGrade) return ka.effectiveGrade - kb.effectiveGrade;
  return ka.id.localeCompare(kb.id, 'vi');
});

const subjectTotals = {};
for (const item of items) {
  subjectTotals[item.subject] = (subjectTotals[item.subject] || 0) + 1;
}

const subjectCounters = {};
const metaList = items.map((item) => {
  subjectCounters[item.subject] = (subjectCounters[item.subject] || 0) + 1;
  return {
    ...item,
    subjectIndex: subjectCounters[item.subject],
    totalInSubject: subjectTotals[item.subject],
  };
});

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(metaList, null, 2) + '\n', 'utf8');
console.log(`Generated ${metaList.length} lesson metadata entries -> src/data/lessonsMeta.json`);
