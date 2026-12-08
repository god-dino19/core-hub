import { useState, useCallback } from 'react';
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
} from 'lucide-react';
import { useProgress } from './hooks/useProgress';
import { STUDY_FLOW_MODES } from './data/subjects';
import Dashboard from './pages/Dashboard';
import Roadmap from './pages/Roadmap';
import LessonView from './pages/LessonView';
import SubjectWorkshop from './pages/SubjectWorkshop';
import MockExamRoom from './pages/MockExamRoom';
import MistakeLog from './pages/MistakeLog';
import Settings from './pages/Settings';

const NAV_TABS = [
  { id: 'dashboard', label: 'Tổng quan', Icon: LayoutDashboard },
  { id: 'roadmap', label: 'Lộ trình & Bài học', Icon: Map },
  { id: 'workshop', label: 'Xưởng Môn Học', Icon: Wrench },
  { id: 'exam', label: 'Phòng Thi Thử', Icon: MonitorCheck },
  { id: 'mistakes', label: 'Sổ Tay Lỗi Sai', Icon: BookMarked },
  { id: 'settings', label: 'Cài đặt', Icon: SettingsIcon },
];

function getNearestCountdown(examDates) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tsa = new Date(`${examDates?.tsaDate || '2028-01-16'}T00:00:00`);
  const hsa = new Date(`${examDates?.hsaDate || '2028-03-18'}T00:00:00`);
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
    mistakes,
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
    addMistake,
    markMistakeReviewed,
    deleteMistake,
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

  const handleSelectTab = useCallback((tabId) => {
    setActiveTab(tabId);
    setActiveLessonId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLesson = useCallback(
    (lessonId) => {
      if (!lessonId) return;
      setLastLessonId(lessonId);
      setActiveLessonId(lessonId);
      setActiveTab('roadmap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setLastLessonId]
  );

  const nearest = getNearestCountdown(examDates);

  return (
    <div className="min-h-screen flex flex-col text-slate-800 dark:text-slate-100">
      {/* Sticky Obsidian Glass Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#070B14]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
            {/* Left: Glowing Core-Hub Logo */}
            <button
              type="button"
              onClick={() => handleSelectTab('dashboard')}
              className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
            >
              <div className="relative w-9 h-9 rounded-xl prism-gradient text-white flex items-center justify-center shadow-lg shadow-violet-600/35 group-hover:scale-105 transition-transform">
                <Hexagon className="w-5 h-5" />
                <span className="absolute w-2 h-2 rounded-full bg-white shadow-[0_0_8px_#fff]" />
              </div>
              <div className="leading-tight">
                <div className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Core-Hub</span>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
                    HSA × TSA • 2028
                  </span>
                </div>
              </div>
            </button>

            {/* Center: 6 Floating Nav Tabs */}
            <nav className="order-3 xl:order-2 w-full xl:w-auto flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 overflow-x-auto">
              {NAV_TABS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                      isActive
                        ? 'prism-gradient text-white shadow-md shadow-violet-600/25'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right: Flow Switcher + Countdown + Theme Toggle */}
            <div className="order-2 xl:order-3 flex items-center gap-2 shrink-0">
              {/* Study Flow Mode Switcher */}
              <div className="hidden sm:inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-white/10">
                {STUDY_FLOW_MODES.map((m) => {
                  const active = studyFlowMode === m.id;
                  const activeCls =
                    m.id === 'HSA_ONLY'
                      ? 'hsa-gradient text-white'
                      : m.id === 'TSA_ONLY'
                        ? 'tsa-gradient text-white'
                        : 'prism-gradient text-white';
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setStudyFlowMode(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        active ? activeCls : 'text-slate-500 dark:text-slate-400'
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
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 font-mono text-[11px] font-bold cursor-pointer"
              >
                <CalendarClock className="w-3.5 h-3.5" />
                {nearest.label}: {nearest.days}d
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Chuyển giao diện Sáng/Tối"
                className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:border-violet-400/50 cursor-pointer"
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
            onSetTargets={setTargets}
            onToggleRoadmapTask={toggleRoadmapTask}
            onAddRoadmapTask={addRoadmapTask}
            onOpenLesson={handleOpenLesson}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'roadmap' &&
          (activeLessonId ? (
            <LessonView
              key={activeLessonId}
              lessonId={activeLessonId}
              onBack={() => setActiveLessonId(null)}
              status={progressMap[activeLessonId] || 'not_started'}
              onChangeStatus={(st) => setStatus(activeLessonId, st)}
              note={notesMap[activeLessonId] || ''}
              onSaveNote={(text) => saveNote(activeLessonId, text)}
              onAddMistake={addMistake}
            />
          ) : (
            <Roadmap
              progressMap={progressMap}
              studyFlowMode={studyFlowMode}
              onOpenLesson={handleOpenLesson}
            />
          ))}

        {activeTab === 'workshop' && <SubjectWorkshop />}

        {activeTab === 'exam' && <MockExamRoom onAddMistake={addMistake} />}

        {activeTab === 'mistakes' && (
          <MistakeLog
            mistakes={mistakes}
            onAddMistake={addMistake}
            onMarkReviewed={markMistakeReviewed}
            onDeleteMistake={deleteMistake}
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
      </main>
    </div>
  );
}
