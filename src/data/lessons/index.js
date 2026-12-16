import lessonsMeta from '../lessonsMeta.json';

// Lazy-load 166 lesson JSON files on demand (0 eager JSON in main bundle)
const lessonModules = import.meta.glob('./*.json');
const lessonCache = new Map();

export const LESSONS_META = lessonsMeta;

export const LESSON_META_MAP = Object.fromEntries(
  LESSONS_META.map((item) => [item.id, item])
);

export const LESSON_ORDER_MAP = Object.fromEntries(
  LESSONS_META.map((item) => [
    item.id,
    {
      subjectIndex: item.subjectIndex,
      totalInSubject: item.totalInSubject,
    },
  ])
);

// Temporary compatibility aliases for pages not yet migrated to async loader
export const LESSONS = LESSONS_META;
export const LESSON_MAP = LESSON_META_MAP;

export async function loadLessonById(lessonId) {
  if (!lessonId) return null;
  if (lessonCache.has(lessonId)) {
    return lessonCache.get(lessonId);
  }
  const meta = LESSON_META_MAP[lessonId];
  const fileKey = meta?.file ? `./${meta.file}` : `./${lessonId}.json`;
  const loader = lessonModules[fileKey];
  if (!loader) return null;

  const mod = await loader();
  const data = mod?.default ?? mod;
  if (data) {
    lessonCache.set(lessonId, data);
  }
  return data || null;
}

export async function loadLessonsBySubject(subjectId) {
  const targets = LESSONS_META.filter(
    (item) => !subjectId || subjectId === 'ALL' || item.subject === subjectId
  );
  const loaded = await Promise.all(targets.map((item) => loadLessonById(item.id)));
  return loaded.filter(Boolean);
}

export function matchesFlowMode(scope, flowMode) {
  if (!flowMode || flowMode === 'BOTH') return true;
  if (flowMode === 'HSA_ONLY') return scope === 'BOTH' || scope === 'HSA_ONLY';
  if (flowMode === 'TSA_ONLY') return scope === 'BOTH' || scope === 'TSA_ONLY';
  return true;
}
