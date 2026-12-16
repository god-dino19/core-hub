import { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  FlaskConical,
  Swords,
  Compass,
  Sun,
  Moon,
  CalendarClock,
  Hexagon,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  MonitorCheck,
  ShieldAlert,
  GraduationCap,
  Globe2,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useProgress } from './hooks/useProgress';
import { STUDY_FLOW_MODES } from './data/subjects';
import ErrorBoundary from './components/ErrorBoundary';
import CommandPalette from './components/CommandPalette';
import Dashboard from './pages/Dashboard';

const Roadmap = lazy(() => import('./pages/Roadmap'));
const LessonView = lazy(() => import('./pages/LessonView'));
const LabsHub = lazy(() => import('./pages/LabsHub'));
const MockExamRoom = lazy(() => import('./pages/MockExamRoom'));
const MistakeLog = lazy(() => import('./pages/MistakeLog'));
const CareerMap = lazy(() => import('./pages/CareerMap'));
const ExamPlaybook = lazy(() => import('./pages/ExamPlaybook'));
const Settings = lazy(() => import('./pages/Settings'));

function PageLoader() {
  return (
    <div className="bento-card p-10 flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-[#8B949E]">
      <div className="w-6 h-6 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      <span className="text-xs font-mono font-semibold">Đang tải phân hệ...</span>
    </div>
  );
}

const SPACES = [
  { id: 'dashboard', hash: '#/dashboard', label: 'Hôm nay', Icon: LayoutDashboard },
  { id: 'learn', hash: '#/learn', label: 'Học tập', Icon: BookOpen },
  { id: 'labs', hash: '#/labs', label: 'Phòng Lab', Icon: FlaskConical },
  { id: 'arena', hash: '#/arena', label: 'Phòng Thi & Vá Lỗi', Icon: Swords },
  { id: 'hub', hash: '#/hub', label: 'Hướng nghiệp & Dữ liệu', Icon: Compass },
];

function parseHashRoute() {
  const raw = window.location.hash || '#/dashboard';
  const cleaned = raw.replace(/^#\/?/, '');
  const [spaceRaw, ...rest] = cleaned.split('/').filter(Boolean);
  const param = rest.join('/') || null;

  if (spaceRaw === 'learn') return { space: 'learn', lessonId: param, labId: null };
  if (spaceRaw === 'labs') return { space: 'labs', lessonId: null, labId: param };
  if (spaceRaw === 'arena') return { space: 'arena', lessonId: null, labId: null };
  if (spaceRaw === 'hub') return { space: 'hub', lessonId: null, labId: null };
  return { space: 'dashboard', lessonId: null, labId: null };
}

function getNearestCountdown(examDates) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tsa = new Date(`${examDates?.tsaDate || '2027-03-20'}T00:00:00`);
  const hsa = new Date(`${examDates?.hsaDate || '2027-04-03'}T00:00:00`);
  const tsaDays = Math.max(0, Math.ceil((tsa - today) / (1000 * 60 * 60 * 24)));
  const hsaDays = Math.max(0, Math.ceil((hsa - today) / (1000 * 60 * 60 * 24)));
  return tsaDays <= hsaDays
    ? { label: 'TSA', days: tsaDays }
    : { label: 'HSA', days: hsaDays };
}

export default function App() {
  const {
    progressMap,
    notesMap,
    practiceMap,
    mockHistory,
    mistakes,
    errorLog,
    lastLessonId,
    studyFlowMode,
    theme,
    examDates,
    targets,
    roadmapStages,
    streak,
    todayCount,
    weeklyActivity,
    flowStats,
    completedSinceBackup,
    lastBackupAt,
    setStatus,
    saveNote,
    saveLessonPractice,
    addMockResult,
    addMistake,
    markMistakeReviewed,
    deleteMistake,
    recordError,
    attemptErrorReview,
    deleteErrorLogItem,
    setStudyFlowMode,
    toggleTheme,
    setExamDates,
    setTargets,
    toggleRoadmapTask,
    addRoadmapTask,
    setLastLessonId,
    exportData,
    importData,
    resetData,
  } = useProgress();

  const [route, setRoute] = useState(parseHashRoute);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [roadmapSubject, setRoadmapSubject] = useState('ALL');
  const [arenaSubTab, setArenaSubTab] = useState('exam'); // 'exam' | 'mistakes'
  const [hubSubTab, setHubSubTab] = useState('careers'); // 'careers' | 'corpus' | 'settings'

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '#/dashboard';
    }
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateTo = useCallback((hash) => {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(parseHashRoute());
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectSpace = useCallback(
    (spaceId) => {
      const target = SPACES.find((s) => s.id === spaceId);
      if (!target) return;
      if (spaceId === 'learn') {
        setRoadmapSubject('ALL');
      }
      navigateTo(target.hash);
    },
    [navigateTo]
  );

  const handleOpenSubject = useCallback(
    (subjectId) => {
      setRoadmapSubject(subjectId || 'ALL');
      navigateTo('#/learn');
    },
    [navigateTo]
  );

  const handleOpenLesson = useCallback(
    (lessonId) => {
      if (!lessonId) return;
      setLastLessonId(lessonId);
      if (!progressMap[lessonId] || progressMap[lessonId] === 'not_started') {
        setStatus(lessonId, 'in_progress');
      }
      navigateTo(`#/learn/${lessonId}`);
    },
    [progressMap, setLastLessonId, setStatus, navigateTo]
  );

  const handleOpenErrorStation = useCallback(() => {
    setArenaSubTab('mistakes');
    navigateTo('#/arena');
  }, [navigateTo]);

  const handleCommandAction = useCallback(
    (target) => {
      if (!target) return;
      if (target.space === 'learn' && target.lessonId) {
        handleOpenLesson(target.lessonId);
      } else if (target.space === 'labs') {
        navigateTo(target.labId ? `#/labs/${target.labId}` : '#/labs');
      } else if (target.space === 'hub') {
        setHubSubTab(target.subTab || 'corpus');
        navigateTo('#/hub');
      } else if (target.space === 'arena') {
        setArenaSubTab(target.subTab || 'exam');
        navigateTo('#/arena');
      }
    },
    [handleOpenLesson, navigateTo]
  );

  const nearest = getNearestCountdown(examDates);
  const unmasteredErrorsCount = errorLog.filter((e) => !e.mastered).length;

  const renderSidebarLinks = (collapsed = false) => (
    <nav aria-label="Điều hướng chính" className="flex-1 px-2.5 py-3 space-y-1">
      {SPACES.map(({ id, label, Icon }) => {
        const active = route.space === id;
        return (
          <button
            key={id}
            type="button"
            title={collapsed ? label : undefined}
            onClick={() => handleSelectSpace(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              collapsed ? 'justify-center' : ''
            } ${
              active
                ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30'
                : 'text-zinc-600 dark:text-[#8B949E] hover:bg-zinc-100 dark:hover:bg-[#1A2030] hover:text-zinc-900 dark:hover:text-[#E6EDF3] border border-transparent'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
            {!collapsed && id === 'arena' && unmasteredErrorsCount > 0 && (
              <span className="ml-auto text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-rose-500/15 text-rose-500">
                {unmasteredErrorsCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF9F6] dark:bg-[#0B0E14] text-zinc-900 dark:text-[#E6EDF3]">
      {/* Desktop Left Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] sticky top-0 h-screen transition-all duration-200 ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[240px]'
        }`}
      >
        <div className="h-14 px-3.5 flex items-center justify-between border-b border-zinc-200 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => handleSelectSpace('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-8 h-8 rounded-lg prism-gradient text-white flex items-center justify-center shrink-0">
              <Hexagon className="w-4 h-4" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-sm font-extrabold tracking-tight truncate">Core-Hub</div>
                <div className="text-[10px] font-mono text-zinc-500 dark:text-[#8B949E]">
                  HSA × TSA • 2027
                </div>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            className="p-1.5 rounded-lg text-zinc-500 dark:text-[#8B949E] hover:bg-zinc-100 dark:hover:bg-[#1A2030] cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderSidebarLinks(sidebarCollapsed)}

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-zinc-200 dark:border-white/[0.08] text-xs space-y-1.5">
            <div className="flex items-center justify-between text-zinc-500 dark:text-[#8B949E]">
              <span>Tiến độ luồng</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-[#E6EDF3]">
                {flowStats.pct}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full prism-gradient transition-all duration-300"
                style={{ width: `${flowStats.pct}%` }}
              />
            </div>
            <div className="text-[11px] font-mono text-zinc-500 dark:text-[#8B949E]">
              {flowStats.completed}/{flowStats.total} bài xong
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/60 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-64 h-full bg-white dark:bg-[#121620] border-r border-zinc-200 dark:border-white/[0.08] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-white/[0.08]">
              <span className="font-extrabold text-sm">Core-Hub • 2027</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-[#1A2030] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarLinks(false)}
          </aside>
        </div>
      )}

      {/* Right Column: Minimal Topbar + Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 border-b border-zinc-200 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu"
              className="lg:hidden p-2 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Ctrl+K Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] hover:bg-zinc-50 dark:hover:bg-[#1A2030] text-xs text-zinc-500 dark:text-[#8B949E] cursor-pointer transition min-w-[160px] sm:min-w-[260px]"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Tìm bài học, lab, mẹo...</span>
              <kbd className="ml-auto hidden sm:inline-block px-1.5 py-0.5 rounded border border-zinc-200 dark:border-white/10 text-[10px] font-mono">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Flow Switcher */}
            <div className="hidden sm:inline-flex p-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620]">
              {STUDY_FLOW_MODES.map((m) => {
                const active = studyFlowMode === m.id;
                const activeCls =
                  m.id === 'HSA_ONLY'
                    ? 'bg-[#06B6D4] text-white'
                    : m.id === 'TSA_ONLY'
                      ? 'bg-[#F43F5E] text-white'
                      : 'bg-[#8B5CF6] text-white';
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setStudyFlowMode(m.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                      active
                        ? activeCls
                        : 'text-zinc-600 dark:text-[#8B949E] hover:text-zinc-900 dark:hover:text-[#E6EDF3]'
                    }`}
                  >
                    {m.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Countdown Pill */}
            <button
              type="button"
              onClick={() => {
                setHubSubTab('settings');
                navigateTo('#/hub');
              }}
              title="Nhấn để chỉnh ngày thi mục tiêu"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-mono text-[11px] font-bold cursor-pointer"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              {nearest.label}: {nearest.days}d
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Chuyển giao diện Sáng/Tối"
              className="p-2 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] hover:bg-zinc-50 dark:hover:bg-[#1A2030] cursor-pointer transition"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-violet-600" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
          <ErrorBoundary fallbackTitle="Không thể hiển thị phân hệ này">
            <Suspense fallback={<PageLoader />}>
              {route.space === 'dashboard' && (
                <Dashboard
                  progressMap={progressMap}
                  streak={streak}
                  todayCount={todayCount}
                  weeklyActivity={weeklyActivity}
                  flowStats={flowStats}
                  lastLessonId={lastLessonId}
                  studyFlowMode={studyFlowMode}
                  examDates={examDates}
                  targets={targets}
                  roadmapStages={roadmapStages}
                  errorLog={errorLog}
                  completedSinceBackup={completedSinceBackup}
                  lastBackupAt={lastBackupAt}
                  onExportData={exportData}
                  onSetTargets={setTargets}
                  onToggleRoadmapTask={toggleRoadmapTask}
                  onAddRoadmapTask={addRoadmapTask}
                  onOpenLesson={handleOpenLesson}
                  onOpenSubject={handleOpenSubject}
                  onOpenErrorStation={handleOpenErrorStation}
                />
              )}

              {route.space === 'learn' &&
                (route.lessonId ? (
                  <LessonView
                    key={route.lessonId}
                    lessonId={route.lessonId}
                    onBack={() => navigateTo('#/learn')}
                    onSelectLesson={handleOpenLesson}
                    status={progressMap[route.lessonId] || 'not_started'}
                    onChangeStatus={(st) => setStatus(route.lessonId, st)}
                    note={notesMap[route.lessonId] || ''}
                    onSaveNote={(text) => saveNote(route.lessonId, text)}
                    savedPractice={practiceMap[route.lessonId]}
                    onSavePractice={(ans, chk) => saveLessonPractice(route.lessonId, ans, chk)}
                    onAddMistake={addMistake}
                    onRecordError={recordError}
                  />
                ) : (
                  <Roadmap
                    progressMap={progressMap}
                    studyFlowMode={studyFlowMode}
                    selectedSubject={roadmapSubject}
                    onSelectSubject={setRoadmapSubject}
                    onOpenLesson={handleOpenLesson}
                    errorLog={errorLog}
                    onOpenErrorStation={handleOpenErrorStation}
                  />
                ))}

              {route.space === 'labs' && <LabsHub initialLabId={route.labId} />}

              {route.space === 'arena' && (
                <div className="space-y-4">
                  <div className="inline-flex p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620]">
                    <button
                      type="button"
                      onClick={() => setArenaSubTab('exam')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                        arenaSubTab === 'exam'
                          ? 'bg-[#8B5CF6] text-white'
                          : 'text-zinc-600 dark:text-[#8B949E]'
                      }`}
                    >
                      <MonitorCheck className="w-3.5 h-3.5" />
                      Phòng Thi Thử
                    </button>
                    <button
                      type="button"
                      onClick={() => setArenaSubTab('mistakes')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                        arenaSubTab === 'mistakes'
                          ? 'bg-[#F43F5E] text-white'
                          : 'text-zinc-600 dark:text-[#8B949E]'
                      }`}
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Trạm Vá Lỗ Hổng ({unmasteredErrorsCount})
                    </button>
                  </div>
                  {arenaSubTab === 'exam' ? (
                    <MockExamRoom
                      mockHistory={mockHistory}
                      onSaveMockResult={addMockResult}
                      onAddMistake={addMistake}
                      onRecordError={recordError}
                    />
                  ) : (
                    <MistakeLog
                      mistakes={mistakes}
                      errorLog={errorLog}
                      onAddMistake={addMistake}
                      onMarkReviewed={markMistakeReviewed}
                      onDeleteMistake={deleteMistake}
                      onAttemptErrorReview={attemptErrorReview}
                      onDeleteErrorLogItem={deleteErrorLogItem}
                      onOpenLesson={handleOpenLesson}
                    />
                  )}
                </div>
              )}

              {route.space === 'hub' && (
                <div className="space-y-4">
                  <div className="inline-flex flex-wrap p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620]">
                    <button
                      type="button"
                      onClick={() => setHubSubTab('careers')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                        hubSubTab === 'careers'
                          ? 'bg-[#8B5CF6] text-white'
                          : 'text-zinc-600 dark:text-[#8B949E]'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      Ngành nghề &amp; Quy chế
                    </button>
                    <button
                      type="button"
                      onClick={() => setHubSubTab('corpus')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                        hubSubTab === 'corpus'
                          ? 'bg-[#06B6D4] text-white'
                          : 'text-zinc-600 dark:text-[#8B949E]'
                      }`}
                    >
                      <Globe2 className="w-3.5 h-3.5" />
                      Cẩm nang &amp; 34 Tỉnh/TP
                    </button>
                    <button
                      type="button"
                      onClick={() => setHubSubTab('settings')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                        hubSubTab === 'settings'
                          ? 'bg-[#8B5CF6] text-white'
                          : 'text-zinc-600 dark:text-[#8B949E]'
                      }`}
                    >
                      <SettingsIcon className="w-3.5 h-3.5" />
                      Cài đặt &amp; Sao lưu
                    </button>
                  </div>
                  {hubSubTab === 'careers' && (
                    <CareerMap
                      targets={targets}
                      onSetTargets={setTargets}
                      onSetStudyFlowMode={setStudyFlowMode}
                    />
                  )}
                  {hubSubTab === 'corpus' && <ExamPlaybook />}
                  {hubSubTab === 'settings' && (
                    <Settings
                      examDates={examDates}
                      onSetExamDates={setExamDates}
                      onExportData={exportData}
                      onImportData={importData}
                      onResetData={resetData}
                    />
                  )}
                </div>
              )}
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      {searchOpen && (
        <CommandPalette
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectAction={handleCommandAction}
        />
      )}
    </div>
  );
}
