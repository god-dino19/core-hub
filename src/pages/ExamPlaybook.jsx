import { useState, useMemo } from 'react';
import {
  Compass,
  BookOpen,
  Search,
  X,
  Sparkles,
  Globe2,
  ChevronDown,
  ChevronUp,
  Zap,
} from 'lucide-react';
import MathMarkdown from '../components/MathMarkdown';
import { PLAYBOOK_SUBJECTS, REPORT_03_SECTIONS } from '../data/playbookData';

const SCOPE_STYLES = {
  BOTH: {
    pill: 'prism-gradient text-white',
    border: 'border-violet-500/30',
    accentText: 'text-violet-600 dark:text-violet-300',
  },
  HSA_ONLY: {
    pill: 'hsa-gradient text-white',
    border: 'border-cyan-500/30',
    accentText: 'text-cyan-600 dark:text-cyan-300',
  },
  TSA_ONLY: {
    pill: 'tsa-gradient text-white',
    border: 'border-rose-500/30',
    accentText: 'text-rose-600 dark:text-rose-300',
  },
};

export default function ExamPlaybook() {
  const [activeTab, setActiveTab] = useState('tips'); // 'tips' | 'corpus'
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedTopics, setCollapsedTopics] = useState({});
  const [activeCorpusSection, setActiveCorpusSection] = useState('ALL');

  const toggleTopic = (key) => {
    setCollapsedTopics((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PLAYBOOK_SUBJECTS.filter(
      (subj) => selectedSubject === 'ALL' || subj.id === selectedSubject
    )
      .map((subj) => {
        if (!q) return subj;
        const matchedTopics = subj.topics.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.content.toLowerCase().includes(q)
        );
        return { ...subj, topics: matchedTopics };
      })
      .filter((subj) => subj.topics.length > 0);
  }, [selectedSubject, searchQuery]);

  const totalMatchedTopics = useMemo(
    () => filteredSubjects.reduce((acc, s) => acc + s.topics.length, 0),
    [filteredSubjects]
  );

  const visibleCorpusSections = useMemo(() => {
    if (activeCorpusSection === 'ALL') return REPORT_03_SECTIONS;
    return REPORT_03_SECTIONS.filter((s) => s.id === activeCorpusSection);
  }, [activeCorpusSection]);

  return (
    <div className="space-y-6">
      {/* Header Bento Card */}
      <section className="bento-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-400/30 text-violet-700 dark:text-violet-300 text-xs font-mono font-bold">
              <Compass className="w-3.5 h-3.5" />
              ĐẠI CẨM NANG PHÒNG THI & KHO NGỮ LIỆU 2025–2026
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Mẹo Giải Nhanh 7 Môn & Quy Hoạch 34 Tỉnh/Thành
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              Tra cứu tức thì thuật toán nhận diện 5 giây, thao tác Casio fx-580VN X / fx-880BTG,
              bẫy Đúng/Sai All-or-Nothing và kho ngữ liệu thời sự Khoa học – Kinh tế – 34 Tỉnh/TP chuẩn đề HSA & TSA.
            </p>
          </div>

          {/* 2 Fast-Switch Tabs */}
          <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10 self-start shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('tips')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'tips'
                  ? 'prism-gradient text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Bí kíp 7 Môn</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('corpus')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'corpus'
                  ? 'hsa-gradient text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              <span>Kho Ngữ liệu 34 Tỉnh</span>
            </button>
          </div>
        </div>

        {/* Sub-controls for Tab 1 */}
        {activeTab === 'tips' && (
          <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-3">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              {/* Subject Filter Pills */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSubject('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    selectedSubject === 'ALL'
                      ? 'prism-gradient text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-violet-400'
                  }`}
                >
                  Tất cả 7 môn
                </button>
                {PLAYBOOK_SUBJECTS.map((subj) => {
                  const isActive = selectedSubject === subj.id;
                  const style = SCOPE_STYLES[subj.scope] || SCOPE_STYLES.BOTH;
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      onClick={() => setSelectedSubject(subj.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        isActive
                          ? `${style.pill} shadow-xs`
                          : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-violet-400'
                      }`}
                    >
                      {subj.label}
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-80 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm dạng bài, Casio, Bayes, Hán Việt..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Xóa từ khóa"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Hiển thị <span className="font-bold text-violet-600 dark:text-violet-300">{totalMatchedTopics}</span> chuyên đề thực chiến
              {searchQuery ? ` khớp với "${searchQuery}"` : ''}.
            </div>
          </div>
        )}

        {/* Sub-controls for Tab 2 */}
        {activeTab === 'corpus' && (
          <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCorpusSection('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeCorpusSection === 'ALL'
                  ? 'hsa-gradient text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-cyan-400'
              }`}
            >
              Toàn bộ 4 Trụ cột
            </button>
            {REPORT_03_SECTIONS.filter((s) => s.id !== 'tong-quan').map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveCorpusSection(sec.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeCorpusSection === sec.id
                    ? 'hsa-gradient text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-cyan-400'
                }`}
              >
                {sec.title.split(':')[0]}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* TAB 1 CONTENT: 7 Subjects Playbook */}
      {activeTab === 'tips' && (
        <div className="space-y-6">
          {filteredSubjects.length === 0 ? (
            <div className="bento-card p-10 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-violet-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Không tìm thấy chuyên đề nào khớp với "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSubject('ALL');
                }}
                className="text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            filteredSubjects.map((subj) => {
              const style = SCOPE_STYLES[subj.scope] || SCOPE_STYLES.BOTH;
              return (
                <section key={subj.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${style.pill}`}>
                        {subj.badge}
                      </span>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {subj.label}
                      </h2>
                    </div>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {subj.topics.length} chuyên đề
                    </span>
                  </div>

                  {subj.intro && (
                    <div className={`rounded-2xl border ${style.border} bg-slate-50/70 dark:bg-slate-900/50 px-4 py-3 text-sm text-slate-700 dark:text-slate-300`}>
                      <MathMarkdown content={subj.intro} />
                    </div>
                  )}

                  <div className="space-y-3">
                    {subj.topics.map((topic, idx) => {
                      const key = `${subj.id}-${idx}`;
                      const isCollapsed = Boolean(collapsedTopics[key]);
                      return (
                        <article
                          key={key}
                          className="bento-card overflow-hidden transition-all"
                        >
                          <button
                            type="button"
                            onClick={() => toggleTopic(key)}
                            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-white/[0.02] cursor-pointer transition"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <BookOpen className={`w-4 h-4 shrink-0 ${style.accentText}`} />
                              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                                {topic.title}
                              </h3>
                            </div>
                            {isCollapsed ? (
                              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                            ) : (
                              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                          </button>

                          {!isCollapsed && (
                            <div className="px-5 pb-5 pt-1 border-t border-slate-200/70 dark:border-white/10">
                              <MathMarkdown content={topic.content} />
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2 CONTENT: Kho Ngữ liệu 34 Tỉnh & Khoa học - Kinh tế 2025-2026 */}
      {activeTab === 'corpus' && (
        <div className="space-y-5">
          {visibleCorpusSections.map((sec) => (
            <article key={sec.id} className="bento-card p-6 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {sec.title}
                </h2>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                  {sec.badge}
                </span>
              </div>
              <MathMarkdown content={sec.content} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
