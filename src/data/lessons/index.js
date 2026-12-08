// Auto-discover all lesson JSON files in src/data/lessons/*.json
// Adding 1 or 200 lesson JSON files in the future automatically updates all counts & stats.
const lessonModules = import.meta.glob('./*.json', { eager: true });

export const LESSONS = Object.values(lessonModules)
  .map((mod) => mod.default ?? mod)
  .filter((lesson) => lesson && typeof lesson.id === 'string')
  .sort((a, b) => {
    const gradeDiff = Number(a.grade || 0) - Number(b.grade || 0);
    if (gradeDiff !== 0) return gradeDiff;
    return String(a.title || '').localeCompare(String(b.title || ''), 'vi');
  });

export const LESSON_MAP = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

export function matchesFlowMode(scope, flowMode) {
  if (!flowMode || flowMode === 'BOTH') return true;
  if (flowMode === 'HSA_ONLY') return scope === 'BOTH' || scope === 'HSA_ONLY';
  if (flowMode === 'TSA_ONLY') return scope === 'BOTH' || scope === 'TSA_ONLY';
  return true;
}
