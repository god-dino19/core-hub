import { useState, useRef } from 'react';
import { Wrench, PlusCircle, X, Puzzle, Box, Zap, Sparkles } from 'lucide-react';
import { WORKSHOP_PLUGINS } from '../features/workshop/registry';

const SUBJECT_FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'toan', label: 'Toán học' },
  { id: 'vat_li', label: 'Vật lí' },
  { id: 'hoa_hoc', label: 'Hóa học' },
  { id: 'ngu_van', label: 'Ngữ văn & Đọc hiểu' },
  { id: 'lich_su', label: 'Lịch sử' },
  { id: 'dia_li', label: 'Địa lí' },
  { id: 'science_casio', label: 'Khoa học & Casio' },
];

function matchesFilter(plugin, filterId) {
  if (filterId === 'ALL') return true;
  if (filterId === 'science_casio') {
    return plugin.subjectId === 'khtn_tsa' || plugin.id.includes('casio');
  }
  return plugin.subjectId === filterId;
}

export default function SubjectWorkshop() {
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL'); // 'ALL' | 'lab' | 'tool'
  const [activeToolId, setActiveToolId] = useState(WORKSHOP_PLUGINS[0].id);
  const [showPluginInfo, setShowPluginInfo] = useState(false);
  const workspaceRef = useRef(null);

  const visiblePlugins = WORKSHOP_PLUGINS.filter(
    (p) => matchesFilter(p, subjectFilter) && (categoryFilter === 'ALL' || p.category === categoryFilter)
  );

  const labPlugins = visiblePlugins.filter((p) => p.category === 'lab');
  const toolPlugins = visiblePlugins.filter((p) => p.category !== 'lab');

  const activePlugin =
    WORKSHOP_PLUGINS.find((p) => p.id === activeToolId) || visiblePlugins[0] || WORKSHOP_PLUGINS[0];
  const ActiveComponent = activePlugin.component;

  const handleSelectTool = (id) => {
    setActiveToolId(id);
    if (workspaceRef.current) {
      workspaceRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderCard = (plugin) => {
    const isSelected = activePlugin.id === plugin.id;
    const isLab = plugin.category === 'lab';
    return (
      <button
        key={plugin.id}
        type="button"
        onClick={() => handleSelectTool(plugin.id)}
        className={`bento-card p-4 text-left space-y-2.5 cursor-pointer transition-all duration-200 ${
          isSelected
            ? isLab
              ? 'border-cyan-400 ring-2 ring-cyan-500/30 shadow-lg shadow-cyan-500/15'
              : 'border-violet-500 ring-2 ring-violet-500/30 shadow-lg shadow-violet-500/15'
            : 'bento-card-hover'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              isLab
                ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30'
                : 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30'
            }`}
          >
            {plugin.subjectLabel}
          </span>
          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[155px]">
            {plugin.badge}
          </span>
        </div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
          {plugin.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {plugin.description}
        </p>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bento-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-violet-500">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-violet-500 dark:text-violet-300">
            <Wrench className="w-4 h-4" /> Kiến trúc Plug-in Mở • {WORKSHOP_PLUGINS.length} Modules
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Xưởng Môn Học & Phòng Lab 2D/3D
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Hệ thống mô phỏng thí nghiệm 2D/3D trực quan, Học viện Casio 580/880 và trạm luyện phản xạ chống bẫy đa môn.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPluginInfo(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-violet-500/40 bg-violet-500/15 hover:bg-violet-500/25 text-violet-600 dark:text-violet-300 text-xs font-bold cursor-pointer shrink-0 transition"
        >
          <PlusCircle className="w-4 h-4" /> + Mở rộng tính năng
        </button>
      </div>

      {/* Bộ lọc theo môn + Nhóm Lab / Công cụ */}
      <div className="bento-card p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {SUBJECT_FILTERS.map((f) => {
            const count = WORKSHOP_PLUGINS.filter((p) => matchesFilter(p, f.id)).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSubjectFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  subjectFilter === f.id
                    ? 'prism-gradient text-white border-transparent shadow-sm shadow-violet-500/30'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-violet-400/50'
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-white/10">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            Phân nhóm:
          </span>
          {[
            { id: 'ALL', label: 'Tất cả nhóm', Icon: Sparkles },
            { id: 'lab', label: 'Mô hình 2D/3D trực quan', Icon: Box },
            { id: 'tool', label: 'Công cụ phản xạ & giải nhanh', Icon: Zap },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategoryFilter(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                categoryFilter === id
                  ? 'hsa-gradient text-white border-transparent'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-cyan-400/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Trạm đang hoạt động (đặt lên trên hoặc scroll-target mượt) */}
      {activePlugin && (
        <section ref={workspaceRef} className="bento-card p-5 sm:p-6 space-y-5 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-white/10">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-500 dark:text-cyan-300">
                {activePlugin.subjectLabel} • {activePlugin.badge}
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {activePlugin.title}
              </h2>
            </div>
            <span
              className={`self-start sm:self-center px-3 py-1 rounded-full text-[11px] font-mono font-bold ${
                activePlugin.category === 'lab'
                  ? 'hsa-gradient text-white'
                  : 'prism-gradient text-white'
              }`}
            >
              {activePlugin.category === 'lab' ? 'Mô hình 2D/3D' : 'Công cụ phản xạ'}
            </span>
          </div>

          <ActiveComponent />
        </section>
      )}

      {/* Danh sách phân nhóm rõ ràng */}
      {visiblePlugins.length === 0 ? (
        <div className="bento-card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Không có công cụ nào khớp bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-6">
          {labPlugins.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-500 dark:text-cyan-300">
                <Box className="w-4 h-4" /> Mô hình 2D/3D trực quan ({labPlugins.length})
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {labPlugins.map(renderCard)}
              </div>
            </div>
          )}

          {toolPlugins.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-violet-500 dark:text-violet-300">
                <Zap className="w-4 h-4" /> Công cụ luyện phản xạ & giải nhanh ({toolPlugins.length})
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {toolPlugins.map(renderCard)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal hướng dẫn cắm thêm plug-in */}
      {showPluginInfo && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bento-card max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Puzzle className="w-5 h-5 text-violet-400" /> Mở rộng Xưởng Môn Học (Plug-in)
              </div>
              <button
                type="button"
                onClick={() => setShowPluginInfo(false)}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Mỗi công cụ thực hành là một component độc lập trong{' '}
              <code className="text-violet-400">src/features/workshop/</code>. Để thêm công cụ mới:
            </p>
            <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li>Tạo file component mới, ví dụ <code className="text-cyan-400">KhtnExperimentTool.jsx</code>.</li>
              <li>Import và thêm 1 mục vào mảng <code className="text-cyan-400">WORKSHOP_PLUGINS</code> trong <code className="text-cyan-400">src/features/workshop/registry.js</code> kèm <code className="text-cyan-400">category: 'lab' | 'tool'</code>.</li>
              <li>Giao diện Xưởng Môn Học và LessonView sẽ tự động nhận diện plug-in mới.</li>
            </ol>
            <div className="text-right">
              <button
                type="button"
                onClick={() => setShowPluginInfo(false)}
                className="px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
