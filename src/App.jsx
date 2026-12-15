import { useState, useCallback, lazy, Suspense } from 'react';
import {
  LayoutDashboard,
  Map,
  Wrench,
  MonitorCheck,
  BookMarked,
  Settings as SettingsIcon,
  Sun,
  Moon,
  CalendarClock,
  Hexagon,
  Compass,
  GraduationCap,
  FlaskConical,
} from 'lucide-react';
import { useProgress } from './hooks/useProgress';
import { STUDY_FLOW_MODES } from './data/subjects';
import Dashboard from './pages/Dashboard';

const Roadmap = lazy(() => import('./pages/Roadmap'));
const LessonView = lazy(() => import('./pages/LessonView'));
const SubjectWorkshop = lazy(() => import('./pages/SubjectWorkshop'));
const MockExamRoom = lazy(() => import('./pages/MockExamRoom'));
const MistakeLog = lazy(() => import('./pages/MistakeLog'));
const ExamPlaybook = lazy(() => import('./pages/ExamPlaybook'));
const CareerMap = lazy(() => import('./pages/CareerMap'));
const Settings = lazy(() => import('./pages/Settings'));
const AllLabsHub = lazy(() => import('./components/visuals/AllLabsHub'));

function PageLoader() {
  return (
    <div className="bento-card p-10 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
      <div className="w-7 h-7 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      <span className="text-xs font-mono font-semibold">Đang tải phân hệ...</span>
    </div>
  );
}

const NAV_TABS = [
  { id: 'dashboard', label: 'Tổng quan', Icon: LayoutDashboard },
  { id: 'roadmap', label: 'Lộ trình & Bài học', Icon: Map },
  { id: 'labs', label: 'Phòng Lab Học Tập', Icon: FlaskConical },
  { id: 'workshop', label: 'Xưởng Môn Học', Icon: Wrench },
  { id: 'playbook', label: 'Cẩm Nang', Icon: Compass },
  { id: 'careers', label: 'Ngành nghề', Icon: GraduationCap },
  { id: 'exam', label: 'Phòng Thi Thử', Icon: MonitorCheck },
  { id: 'mistakes', label: 'Sổ Tay Lỗi Sai', Icon: BookMarked },
  { id: 'settings', label: 'Cài đặt', Icon: SettingsIcon },
];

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

  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [roadmapSubject, setRoadmapSubject] = useState('ALL');

  const handleSelectTab = useCallback((tabId) => {
    setActiveTab(tabId);
    setActiveLessonId(null);
    if (tabId === 'roadmap') {
      setRoadmapSubject('ALL');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSubject = useCallback((subjectId) => {
    setRoadmapSubject(subjectId || 'ALL');
    setActiveLessonId(null);
    setActiveTab('roadmap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLesson = useCallback(
    (lessonId) => {
      if (!lessonId) return;
      setLastLessonId(lessonId);
      if (!progressMap[lessonId] || progressMap[lessonId] === 'not_started') {
        setStatus(lessonId, 'in_progress');
      }
      setActiveLessonId(lessonId);
      setActiveTab('roadmap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progressMap, setLastLessonId, setStatus]
  );

  const nearest = getNearestCountdown(examDates);

  return (
    <div className="min-h-screen flex flex-col text-slate-800 dark:text-slate-100">
      {/* Sticky Obsidian / Pearl Glass Header */}
      <header className="sticky top-0 z-40 border-b border-indigo-100/90 dark:border-white/10 bg-white/85 dark:bg-[#070B14]/85 backdrop-blur-xl shadow-xs shadow-indigo-500/5 dark:shadow-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="py-2.5 flex flex-wrap xl:flex-nowrap items-center justify-between gap-2.5">
            {/* Left: Glowing Core-Hub Logo */}
            <button
              type="button"
              onClick={() => handleSelectTab('dashboard')}
              className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
            >
              <div className="relative w-9 h-9 rounded-xl prism-gradient text-white flex items-center justify-center shadow-lg shadow-violet-600/25 group-hover:scale-105 transition-transform">
                <Hexagon className="w-5 h-5" />
                <span className="absolute w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#fff]" />
              </div>
              <div className="flex items-center gap-2 leading-tight">
                <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Core-Hub
                </span>
                <span className="hidden sm:inline-flex font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/10 dark:bg-white/5 text-violet-700 dark:text-violet-300 border border-violet-300/60 dark:border-white/10">
                  HSA × TSA • 2027
                </span>
              </div>
            </button>

            {/* Center: 6 Compact Floating Pill Nav Tabs */}
            <nav
              aria-label="Điều hướng chính"
              className="order-3 xl:order-2 w-full xl:w-auto flex items-center justify-start sm:justify-between xl:justify-center gap-1 p-1 rounded-full bg-slate-100/90 dark:bg-slate-900/80 border border-indigo-100/80 dark:border-white/10 overflow-x-auto"
            >
              {NAV_TABS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    className={`sm:flex-1 xl:flex-initial justify-center px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'prism-gradient text-white shadow-sm shadow-violet-600/25'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right: Flow Switcher + Countdown + Theme Toggle */}
            <div className="order-2 xl:order-3 flex items-center gap-2 shrink-0">
              {/* Study Flow Mode Switcher */}
              <div className="hidden sm:inline-flex p-0.5 rounded-full bg-slate-100/90 dark:bg-slate-900/90 border border-indigo-100/80 dark:border-white/10">
                {STUDY_FLOW_MODES.map((m) => {
                  const active = studyFlowMode === m.id;
                  const activeCls =
                    m.id === 'HSA_ONLY'
                      ? 'hsa-gradient text-white shadow-xs'
                      : m.id === 'TSA_ONLY'
                        ? 'tsa-gradient text-white shadow-xs'
                        : 'prism-gradient text-white shadow-xs';
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setStudyFlowMode(m.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                        active
                          ? activeCls
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {m.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Countdown pill */}
              <button
                type="button"
                onClick={() => handleSelectTab('settings')}
                title="Nhấn để chỉnh ngày thi mục tiêu"
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-cyan-300/70 dark:border-cyan-500/30 bg-cyan-50/90 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-mono text-[11px] font-bold cursor-pointer hover:border-cyan-400 transition whitespace-nowrap"
              >
                <CalendarClock className="w-3.5 h-3.5" />
                {nearest.label}: {nearest.days}d
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Chuyển giao diện Sáng/Tối"
                className="p-2 rounded-full border border-indigo-100 dark:border-white/10 bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:border-violet-400/60 shadow-xs cursor-pointer transition"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-300" />
                ) : (
                  <Moon className="w-4 h-4 text-violet-600" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Suspense fallback={<PageLoader />}>
        {activeTab === 'dashboard' && (
          <Dashboard
            progressMap={progressMap}
            streak={streak}
            todayCount={todayCount}
            lastLessonId={lastLessonId}
            studyFlowMode={studyFlowMode}
            examDates={examDates}
            targets={targets}
            roadmapStages={roadmapStages}
            errorLog={errorLog}
            onSetTargets={setTargets}
            onToggleRoadmapTask={toggleRoadmapTask}
            onAddRoadmapTask={addRoadmapTask}
            onOpenLesson={handleOpenLesson}
            onOpenSubject={handleOpenSubject}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'roadmap' &&
          (activeLessonId ? (
            <LessonView
              key={activeLessonId}
              lessonId={activeLessonId}
              onBack={() => setActiveLessonId(null)}
              onSelectLesson={handleOpenLesson}
              status={progressMap[activeLessonId] || 'not_started'}
              onChangeStatus={(st) => setStatus(activeLessonId, st)}
              note={notesMap[activeLessonId] || ''}
              onSaveNote={(text) => saveNote(activeLessonId, text)}
              savedPractice={practiceMap[activeLessonId]}
              onSavePractice={(ans, chk) => saveLessonPractice(activeLessonId, ans, chk)}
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
              onOpenErrorStation={() => handleSelectTab('mistakes')}
            />
          ))}

        {activeTab === 'labs' && <AllLabsHub />}

        {activeTab === 'workshop' && <SubjectWorkshop />}

        {activeTab === 'playbook' && <ExamPlaybook />}

        {activeTab === 'careers' && (
          <CareerMap
            targets={targets}
            onSetTargets={setTargets}
            onSetStudyFlowMode={setStudyFlowMode}
          />
        )}

        {activeTab === 'exam' && (
          <MockExamRoom
            mockHistory={mockHistory}
            onSaveMockResult={addMockResult}
            onAddMistake={addMistake}
            onRecordError={recordError}
          />
        )}

        {activeTab === 'mistakes' && (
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

        {activeTab === 'settings' && (
          <Settings
            examDates={examDates}
            onSetExamDates={setExamDates}
            onExportData={exportData}
            onImportData={importData}
            onResetData={resetData}
          />
        )}
        </Suspense>
      </main>
    </div>
  );
}
