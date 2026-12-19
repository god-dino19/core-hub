import { useState, useMemo, useRef, Suspense } from 'react';
import { FlaskConical, Search, Calculator, Star, CheckCircle2 } from 'lucide-react';
import {
  WORKSHOP_PLUGINS,
  resolveWorkshopPluginWithPreset,
} from '../features/workshop/registry';
import { SUBJECT_ACCENT_HEX } from '../data/subjects';
import LabErrorBoundary from '../components/labs/LabErrorBoundary';

const SUBJECT_FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'toan', label: 'Toán học' },
  { id: 'vat_li', label: 'Vật lí' },
  { id: 'hoa_hoc', label: 'Hóa học' },
  { id: 'ngu_van', label: 'Văn & Đọc hiểu' },
  { id: 'khtn_tsa', label: 'KHTN / TSA' },
  { id: 'lich_su', label: 'Lịch sử' },
  { id: 'lien_mon', label: 'Liên môn' },
];

const DIFFICULTY_FILTERS = [
  { id: 'ALL', label: 'Tất cả mức độ' },
  { id: 'FLAGSHIP', label: 'Lab M3 Flagship' },
  { id: 'M1', label: 'M1 Cơ bản' },
  { id: 'M2', label: 'M2 Vận dụng' },
  { id: 'M3', label: 'M3 Chuyên sâu' },
];

const EXAM_FOCUS_FILTERS = [
  { id: 'ALL', label: 'Mọi kỳ thi' },
  { id: 'HSA', label: 'Trọng tâm HSA' },
  { id: 'TSA', label: 'Trọng tâm TSA' },
];

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function LabSkeleton({ title }) {
  return (
    <div className="studio-subtle p-6 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-4 w-48 rounded bg-[var(--border)]" />
        <div className="h-6 w-24 rounded bg-[var(--border)]" />
      </div>
      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 h-[340px] rounded-lg bg-[var(--border)]/60" />
        <div className="lg:col-span-4 h-[340px] rounded-lg bg-[var(--border)]/60" />
      </div>
      <div className="text-center text-xs font-mono text-[var(--text-muted)]">
        Đang tải mô-đun mô phỏng {title}...
      </div>
    </div>
  );
}

export default function LabsHub({
  initialLabId = null,
  initialPreset = null,
  masteredLabs = {},
  onMarkLabMastered,
  errorLog = [],
  mockHistory = [],
  onOpenLesson,
  onOpenLab,
  onOpenCasio,
}) {
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [examFilter, setExamFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState(() => {
    const resolved = resolveWorkshopPluginWithPreset(initialLabId, initialPreset);
    return {
      labId: resolved.plugin ? resolved.plugin.id : WORKSHOP_PLUGINS[0].id,
      preset: resolved.preset || WORKSHOP_PLUGINS[0].defaultPreset || null,
    };
  });
  const workspaceRef = useRef(null);

  const routeResolved = resolveWorkshopPluginWithPreset(initialLabId, initialPreset);
  const localResolved = resolveWorkshopPluginWithPreset(selectedState.labId, selectedState.preset);

  const activeLab = routeResolved.plugin || localResolved.plugin || WORKSHOP_PLUGINS[0];
  const activePreset =
    (routeResolved.plugin ? routeResolved.preset : localResolved.preset) ||
    activeLab.defaultPreset ||
    null;
  const ActiveComponent = activeLab.component;

  const masteredCount = useMemo(
    () => WORKSHOP_PLUGINS.filter((p) => Boolean(masteredLabs?.[p.id])).length,
    [masteredLabs]
  );

  const visibleLabs = useMemo(() => {
    const q = stripAccents(searchQuery.trim());
    return WORKSHOP_PLUGINS.filter((p) => {
      if (subjectFilter !== 'ALL' && p.subjectId !== subjectFilter) return false;
      if (difficultyFilter === 'FLAGSHIP' && !p.flagship) return false;
      if (
        difficultyFilter !== 'ALL' &&
        difficultyFilter !== 'FLAGSHIP' &&
        p.difficulty !== difficultyFilter
      ) {
        return false;
      }
      if (examFilter === 'HSA' && p.examFocus === 'TSA') return false;
      if (examFilter === 'TSA' && p.examFocus === 'HSA') return false;

      if (!q) return true;
      const presetText = (p.presets || []).map((pr) => `${pr.id} ${pr.label}`).join(' ');
      const hay = stripAccents(
        `${p.id} ${p.title} ${p.description} ${p.subjectLabel} ${p.badge || ''} ${presetText}`
      );
      return q.split(/\s+/).every((tk) => hay.includes(tk));
    });
  }, [subjectFilter, difficultyFilter, examFilter, searchQuery]);

  const flagshipLabs = useMemo(() => WORKSHOP_PLUGINS.filter((p) => p.flagship), []);

  const handleSelectLab = (id, preset = null) => {
    const resolved = resolveWorkshopPluginWithPreset(id, preset);
    if (!resolved.plugin) return;
    setSelectedState({ labId: resolved.plugin.id, preset: resolved.preset });
    const q = resolved.preset ? `?preset=${encodeURIComponent(resolved.preset)}` : '';
    window.location.hash = `#/labs/${resolved.plugin.id}${q}`;
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const catalogRef = useRef(null);

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div className="studio-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent-text)]">
            <span className="inline-flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" /> Trung tâm Phòng Lab • {WORKSHOP_PLUGINS.length} mô-đun tương tác
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 tabular-nums">
              {masteredCount}/{WORKSHOP_PLUGINS.length} Đã thực hành
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--text-primary)]">
            Phòng Lab Tương tác (16 Lab Chuẩn GDPT 2018)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="btn-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs cursor-pointer"
          >
            Chọn Lab khác ({WORKSHOP_PLUGINS.length}) ↓
          </button>
          {onOpenCasio && (
            <button
              type="button"
              onClick={onOpenCasio}
              className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" />
              Casio Quick Solver
            </button>
          )}
        </div>
      </div>

      {/* Active Lab Workspace (Above the Fold!) */}
      <section ref={workspaceRef} className="studio-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold text-[var(--accent-text)] uppercase">
              <span>
                {activeLab.subjectLabel} • {activeLab.difficulty}
                {activeLab.flagship ? ' • Lab Flagship' : ''}
              </span>
              {masteredLabs?.[activeLab.id] && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3 h-3" /> Đã thực hành
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-[var(--text-primary)] mt-0.5">
              {activeLab.title}
            </h2>
          </div>
          <span className="font-mono text-[11px] px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
            #{activeLab.id}
            {activePreset ? `?preset=${activePreset}` : ''}
          </span>
        </div>

        <LabErrorBoundary key={activeLab.id} labTitle={activeLab.title}>
          <Suspense fallback={<LabSkeleton title={activeLab.title} />}>
            <ActiveComponent
              key={`${activeLab.id}-${activePreset || ''}`}
              initialPreset={activePreset}
              isMastered={Boolean(masteredLabs?.[activeLab.id])}
              onMarkMastered={() => onMarkLabMastered?.(activeLab.id)}
              errorLog={errorLog}
              mockHistory={mockHistory}
              onOpenLesson={onOpenLesson}
              onOpenLab={onOpenLab}
            />
          </Suspense>
        </LabErrorBoundary>
      </section>

      {/* Catalog Directory: Flagship Spotlight + Filters + 16-Lab Grid */}
      <div ref={catalogRef} className="space-y-5 pt-2">
        {/* Spotlight Flagship M3 Labs */}
        <section className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Star className="w-3.5 h-3.5 text-[var(--accent-text)] fill-current" />
              Phòng Lab M3 Mũi nhọn ({flagshipLabs.length})
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm 3D, ghép trục, phổ IR..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {flagshipLabs.map((lab) => {
              const active = lab.id === activeLab.id;
              const mastered = Boolean(masteredLabs?.[lab.id]);
              const accent = SUBJECT_ACCENT_HEX[lab.subjectId] || '#C2410C';
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => handleSelectLab(lab.id, lab.defaultPreset)}
                  className={`studio-card p-3 text-left space-y-1 cursor-pointer transition ${
                    active ? 'studio-card-featured' : 'studio-card-hover'
                  }`}
                  style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono font-bold uppercase">
                    <span className="text-[var(--accent-text)] truncate">
                      {lab.subjectLabel} • {lab.difficulty}
                    </span>
                    {mastered && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs font-bold leading-snug text-[var(--text-primary)] line-clamp-2">
                    {lab.title}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filters */}
        <div className="studio-card p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {SUBJECT_FILTERS.map((f) => {
              const count =
                f.id === 'ALL'
                  ? WORKSHOP_PLUGINS.length
                  : WORKSHOP_PLUGINS.filter((p) => p.subjectId === f.id).length;
              const active = subjectFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSubjectFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-white border-transparent'
                      : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {f.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
            <div className="flex flex-wrap items-center gap-1.5">
              {DIFFICULTY_FILTERS.map((df) => {
                const active = difficultyFilter === df.id;
                return (
                  <button
                    key={df.id}
                    type="button"
                    onClick={() => setDifficultyFilter(df.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-[var(--text-primary)] text-[var(--bg-page)] border-transparent'
                        : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {df.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {EXAM_FOCUS_FILTERS.map((ef) => {
                const active = examFilter === ef.id;
                return (
                  <button
                    key={ef.id}
                    type="button"
                    onClick={() => setExamFilter(ef.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-text)]'
                        : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {ef.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 16-Lab Cards Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visibleLabs.map((lab) => {
            const active = lab.id === activeLab.id;
            const mastered = Boolean(masteredLabs?.[lab.id]);
            const accent = SUBJECT_ACCENT_HEX[lab.subjectId] || '#C2410C';
            const diffCls =
              lab.difficulty === 'M3'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border-[var(--accent)]/40'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border)]';
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => handleSelectLab(lab.id, lab.defaultPreset)}
                className={`studio-card p-4 text-left space-y-2 cursor-pointer transition ${
                  active ? 'studio-card-featured' : 'studio-card-hover'
                }`}
                style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)] truncate">
                    {lab.subjectLabel} • {lab.examFocus === 'BOTH' ? 'HSA × TSA' : lab.examFocus}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {mastered && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Đã thực hành
                      </span>
                    )}
                    <span
                      className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border ${diffCls}`}
                    >
                      {lab.difficulty}
                    </span>
                  </div>
                </div>
                <h3 className="text-sm font-display font-bold leading-snug text-[var(--text-primary)]">
                  {lab.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                  {lab.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
