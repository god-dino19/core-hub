import { useState, useMemo, useRef, Suspense } from 'react';
import { FlaskConical, Search, Box, Zap, Sparkles } from 'lucide-react';
import { WORKSHOP_PLUGINS, WORKSHOP_PLUGIN_MAP } from '../features/workshop/registry';
import LabGuideBanner from '../components/visuals/LabGuideBanner';
import ErrorBoundary from '../components/ErrorBoundary';

const SUBJECT_FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'toan', label: 'Toán học' },
  { id: 'vat_li', label: 'Vật lí' },
  { id: 'hoa_hoc', label: 'Hóa học' },
  { id: 'ngu_van', label: 'Ngữ văn & Đọc hiểu' },
  { id: 'lich_su', label: 'Lịch sử' },
  { id: 'dia_li', label: 'Địa lí' },
  { id: 'khtn_tsa', label: 'KHTN TSA' },
];

export default function LabsHub({ initialLabId = null }) {
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabId, setSelectedLabId] = useState(
    () => (initialLabId && WORKSHOP_PLUGIN_MAP[initialLabId] ? initialLabId : WORKSHOP_PLUGINS[0].id)
  );
  const workspaceRef = useRef(null);

  const effectiveLabId =
    initialLabId && WORKSHOP_PLUGIN_MAP[initialLabId] ? initialLabId : selectedLabId;
  const activeLab = WORKSHOP_PLUGIN_MAP[effectiveLabId] || WORKSHOP_PLUGINS[0];
  const ActiveComponent = activeLab.component;

  const visibleLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WORKSHOP_PLUGINS.filter((p) => {
      if (subjectFilter !== 'ALL' && p.subjectId !== subjectFilter) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.subjectLabel.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [subjectFilter, categoryFilter, searchQuery]);

  const handleSelectLab = (id) => {
    setSelectedLabId(id);
    window.location.hash = `#/labs/${id}`;
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bento-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-cyan-500">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-500">
            <FlaskConical className="w-4 h-4" /> {WORKSHOP_PLUGINS.length} Siêu Lab Lazy-Load
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Phòng Lab &amp; Học Viện Phản Xạ
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#8B949E]">
            Hợp nhất toàn bộ mô phỏng 2D/3D, Casio 580/880, 100 Hán Việt và trạm thực nghiệm TSA/HSA vào 19 Siêu Lab độc lập.
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm Lab, Casio, Hán Việt, 3D..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] text-xs focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="bento-card p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {SUBJECT_FILTERS.map((f) => {
            const count =
              f.id === 'ALL'
                ? WORKSHOP_PLUGINS.length
                : WORKSHOP_PLUGINS.filter((p) => p.subjectId === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSubjectFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  subjectFilter === f.id
                    ? 'prism-gradient text-white border-transparent'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E] hover:border-violet-400/50'
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-200 dark:border-white/[0.08]">
          {[
            { id: 'ALL', label: 'Tất cả', Icon: Sparkles },
            { id: 'lab', label: 'Mô phỏng 2D/3D', Icon: Box },
            { id: 'tool', label: 'Phản xạ & Casio', Icon: Zap },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategoryFilter(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                categoryFilter === id
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-600 dark:text-cyan-300'
                  : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Lab Cards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {visibleLabs.map((lab) => {
          const active = lab.id === activeLab.id;
          const isLab = lab.category === 'lab';
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => handleSelectLab(lab.id)}
              className={`bento-card p-4 text-left space-y-2 cursor-pointer transition ${
                active
                  ? 'border-cyan-500 ring-2 ring-cyan-500/25'
                  : 'bento-card-hover'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    isLab
                      ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                      : 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                  }`}
                >
                  {lab.subjectLabel}
                </span>
                <span className="font-mono text-[10px] text-zinc-500 dark:text-[#8B949E] truncate">
                  {lab.badge}
                </span>
              </div>
              <h3 className="text-sm font-bold leading-snug">{lab.title}</h3>
              <p className="text-xs text-zinc-500 dark:text-[#8B949E] line-clamp-2">
                {lab.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Super Lab Workspace */}
      <section ref={workspaceRef} className="bento-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
          <div>
            <div className="text-[11px] font-mono font-bold text-cyan-500 uppercase">
              {activeLab.subjectLabel} • {activeLab.badge}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold">{activeLab.title}</h2>
          </div>
          <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-zinc-500 dark:text-[#8B949E]">
            #{activeLab.id}
          </span>
        </div>

        <LabGuideBanner labId={activeLab.id} />

        <ErrorBoundary key={activeLab.id} fallbackTitle={`Không thể hiển thị Lab: ${activeLab.title}`}>
          <Suspense
            fallback={
              <div className="p-10 text-center text-xs font-mono text-zinc-500">
                Đang tải Siêu Lab {activeLab.title}...
              </div>
            }
          >
            <ActiveComponent />
          </Suspense>
        </ErrorBoundary>
      </section>
    </div>
  );
}
