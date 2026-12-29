import { useState, useCallback, useEffect, useMemo, lazy, Suspense } from 'react';
import {
  MonitorCheck,
  ShieldAlert,
  GraduationCap,
  Globe2,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useProgress } from './hooks/useProgress';
import { LESSONS_META } from './data/lessons';
import {
  DEFAULT_TSA_DATE,
  DEFAULT_HSA_DATE,
  findTsaSession,
  findHsaSession,
  calcDaysLeft,
} from './data/examSessions';
import { WORKSHOP_PLUGINS } from './features/workshop/registry';
import WorkspaceShell from './layouts/WorkspaceShell';
import { WORKSPACE_SPACES } from './layouts/spaces';
import ErrorBoundary from './components/ErrorBoundary';
import CommandPalette from './components/CommandPalette';
import CasioQuickDrawer from './components/labs/CasioQuickDrawer';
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
    <div className="studio-card p-10 flex flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
      <div className="w-6 h-6 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
      <span className="text-xs font-mono font-semibold">Đang tải phân hệ...</span>
    </div>
  );
}

function parseHashRoute() {
  const raw = window.location.hash || '#/dashboard';
  const [pathPart, queryPart = ''] = raw.replace(/^#\/?/, '').split('?');
  const [spaceRaw, ...rest] = pathPart.split('/').filter(Boolean);
  const param = rest.join('/') || null;
  const params = new URLSearchParams(queryPart);
  const presetId = params.get('preset') || null;

  if (spaceRaw === 'learn' || spaceRaw === 'study') {
    if (param === 'signals') {
      return {
        space: 'learn',
        lessonId: null,
        labId: null,
        presetId: null,
        signalsView: true,
        signalMode: params.get('mode') === 'drill' ? 'drill' : 'hub',
        signalId: params.get('id') || null,
        signalQuery: params.get('q') || '',
        signalSubject: params.get('subject') || 'all',
      };
    }
    return { space: 'learn', lessonId: param, labId: null, presetId: null };
  }
  if (spaceRaw === 'labs') {
    return { space: 'labs', lessonId: null, labId: param, presetId };
  }
  if (spaceRaw === 'arena') {
    return { space: 'arena', lessonId: null, labId: null, presetId: null };
  }
  if (spaceRaw === 'hub' || spaceRaw === 'admission') {
    return { space: 'hub', lessonId: null, labId: null, presetId: null };
  }
  return { space: 'dashboard', lessonId: null, labId: null, presetId: null };
}

function getNearestCountdown(examDates, studyFlowMode = 'BOTH') {
  const tsaDate = examDates?.tsaDate || DEFAULT_TSA_DATE;
  const hsaDate = examDates?.hsaDate || DEFAULT_HSA_DATE;
  const tsaDays = calcDaysLeft(tsaDate);
  const hsaDays = calcDaysLeft(hsaDate);
  const tsaSession = findTsaSession(tsaDate);
  const hsaSession = findHsaSession(hsaDate);
  const tsaItem = {
    label: tsaSession ? `TSA ${tsaSession.code}` : 'TSA',
    days: tsaDays,
  };
  const hsaItem = {
    label: hsaSession ? `HSA ${hsaSession.code}` : 'HSA',
    days: hsaDays,
  };
  if (studyFlowMode === 'TSA_ONLY') return tsaItem;
  if (studyFlowMode === 'HSA_ONLY') return hsaItem;
  if (tsaDays === 0 && hsaDays > 0) return hsaItem;
  if (hsaDays === 0 && tsaDays > 0) return tsaItem;
  return tsaDays <= hsaDays ? tsaItem : hsaItem;
}

export default function App() {
  const {
    progressMap,
    notesMap,
    bookmarksMap,
    masteredLabs,
    sidebarCollapsed,
    practiceMap,
    mockHistory,
    mistakes,
    errorLog,
    lastLessonId,
    studyFlowMode,
    theme,
    auditBadgeEnabled,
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
    toggleBookmark,
    markLabMastered,
    setSidebarCollapsed,
    toggleAuditBadge,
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [casioOpen, setCasioOpen] = useState(false);
  const [readerFocusMode, setReaderFocusMode] = useState(false);
  const [katexWarningsCount, setKatexWarningsCount] = useState(0);

  const [roadmapSubject, setRoadmapSubject] = useState('ALL');
  const [arenaSubTab, setArenaSubTab] = useState('exam'); // 'exam' | 'mistakes'
  const [hubSubTab, setHubSubTab] = useState('careers'); // 'careers' | 'corpus' | 'settings'

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '#/dashboard';
    }
    const onHashChange = () => {
      const next = parseHashRoute();
      setRoute(next);
      setCasioOpen(false);
      if (next.space !== 'learn' || !next.lessonId) {
        setReaderFocusMode(false);
      }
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectSpace = useCallback(
    (spaceId) => {
      const target = WORKSPACE_SPACES.find((s) => s.id === spaceId);
      if (!target) return;
      if (spaceId === 'learn') {
        setRoadmapSubject('ALL');
      }
      setReaderFocusMode(false);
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

  const handleOpenLab = useCallback(
    (labId, presetId = null) => {
      if (!labId) {
        navigateTo('#/labs');
        return;
      }
      const query = presetId ? `?preset=${encodeURIComponent(presetId)}` : '';
      navigateTo(`#/labs/${labId}${query}`);
    },
    [navigateTo]
  );

  const handleOpenSignal = useCallback(
    (signalId = null, opts = {}) => {
      const qs = new URLSearchParams();
      if (opts.mode === 'drill') qs.set('mode', 'drill');
      if (signalId) qs.set('id', signalId);
      if (opts.query) qs.set('q', opts.query);
      if (opts.subject && opts.subject !== 'all') qs.set('subject', opts.subject);
      const query = qs.toString();
      setReaderFocusMode(false);
      navigateTo(`#/learn/signals${query ? `?${query}` : ''}`);
    },
    [navigateTo]
  );

  const handleChangeLearnSubTab = useCallback(
    (tab) => {
      if (tab === 'signals') navigateTo('#/learn/signals');
      else if (tab === 'drill') navigateTo('#/learn/signals?mode=drill');
      else navigateTo('#/learn');
    },
    [navigateTo]
  );

  const handleOpenErrorStation = useCallback(() => {
    setArenaSubTab('mistakes');
    navigateTo('#/arena');
  }, [navigateTo]);

  const handleCommandAction = useCallback(
    (target) => {
      if (!target) return;
      if (target.space === 'casio') {
        setCasioOpen(true);
      } else if (target.space === 'signals') {
        handleOpenSignal(target.signalId || null, { mode: target.mode });
      } else if (target.space === 'learn' && target.lessonId) {
        handleOpenLesson(target.lessonId);
      } else if (target.space === 'labs') {
        handleOpenLab(target.labId || null, target.presetId || null);
      } else if (target.space === 'hub') {
        setHubSubTab(target.subTab || 'corpus');
        navigateTo('#/hub');
      } else if (target.space === 'arena') {
        setArenaSubTab(target.subTab || 'exam');
        navigateTo('#/arena');
      }
    },
    [handleOpenLesson, handleOpenLab, handleOpenSignal, navigateTo]
  );

  const nearest = getNearestCountdown(examDates, studyFlowMode);
  const unmasteredErrorsCount = errorLog.filter((e) => !e.mastered).length;

  const breadcrumb = useMemo(() => {
    const spaceMeta = WORKSPACE_SPACES.find((s) => s.id === route.space);
    const items = ['CoreHub', spaceMeta?.label || 'Tổng quan'];
    if (route.space === 'learn' && route.signalsView) {
      items.push(route.signalMode === 'drill' ? 'Luyện Bắt Dạng 15s' : 'Từ khóa & Dạng bài');
    } else if (route.space === 'learn' && route.lessonId) {
      const lesson = LESSONS_META.find((l) => l.id === route.lessonId);
      if (lesson) items.push(lesson.title);
    } else if (route.space === 'labs' && route.labId) {
      const lab = WORKSHOP_PLUGINS.find((p) => p.id === route.labId);
      if (lab) items.push(lab.title);
    } else if (route.space === 'arena') {
      items.push(arenaSubTab === 'exam' ? 'Phòng thi thử' : 'Sổ tay lỗ hổng');
    } else if (route.space === 'hub') {
      items.push(
        hubSubTab === 'careers'
          ? 'Tính điểm & Xét tuyển'
          : hubSubTab === 'corpus'
            ? 'Cẩm nang 34 Tỉnh/TP'
            : 'Cài đặt & Sao lưu'
      );
    }
    return items;
  }, [route, arenaSubTab, hubSubTab]);

  const auditStats = useMemo(
    () => ({
      lessons: LESSONS_META.length,
      labs: WORKSHOP_PLUGINS.length,
      katexWarnings: katexWarningsCount,
    }),
    [katexWarningsCount]
  );

  return (
    <>
      <WorkspaceShell
        activeSpace={route.space}
        breadcrumb={breadcrumb}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        onSelectSpace={handleSelectSpace}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCasio={() => setCasioOpen(true)}
        onOpenSignals={() => handleOpenSignal()}
        studyFlowMode={studyFlowMode}
        onSetStudyFlowMode={setStudyFlowMode}
        nearestCountdown={nearest}
        onClickCountdown={() => {
          setHubSubTab('settings');
          navigateTo('#/hub');
        }}
        theme={theme}
        onToggleTheme={toggleTheme}
        flowStats={flowStats}
        unmasteredErrorsCount={unmasteredErrorsCount}
        auditBadgeEnabled={auditBadgeEnabled}
        auditStats={auditStats}
        focusMode={readerFocusMode && route.space === 'learn' && Boolean(route.lessonId)}
      >
        <ErrorBoundary fallbackTitle="Không thể hiển thị phân hệ này">
          <Suspense fallback={<PageLoader />}>
            {route.space === 'dashboard' && (
              <Dashboard
                progressMap={progressMap}
                bookmarksMap={bookmarksMap}
                masteredLabs={masteredLabs}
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
                onSetExamDates={setExamDates}
                onSetTargets={setTargets}
                onToggleRoadmapTask={toggleRoadmapTask}
                onAddRoadmapTask={addRoadmapTask}
                onOpenLesson={handleOpenLesson}
                onOpenSubject={handleOpenSubject}
                onOpenLab={handleOpenLab}
                onOpenArena={() => {
                  setArenaSubTab('exam');
                  navigateTo('#/arena');
                }}
                onOpenErrorStation={handleOpenErrorStation}
                onOpenCareer={() => {
                  setHubSubTab('careers');
                  navigateTo('#/hub');
                }}
                onOpenSettings={() => {
                  setHubSubTab('settings');
                  navigateTo('#/hub');
                }}
              />
            )}

            {route.space === 'learn' &&
              (route.lessonId ? (
                <LessonView
                  key={route.lessonId}
                  lessonId={route.lessonId}
                  onBack={() => {
                    setReaderFocusMode(false);
                    navigateTo('#/learn');
                  }}
                  onSelectLesson={handleOpenLesson}
                  onOpenLab={handleOpenLab}
                  masteredLabs={masteredLabs}
                  onMarkLabMastered={markLabMastered}
                  status={progressMap[route.lessonId] || 'not_started'}
                  onChangeStatus={(st) => setStatus(route.lessonId, st)}
                  note={notesMap[route.lessonId] || ''}
                  onSaveNote={(text) => saveNote(route.lessonId, text)}
                  isBookmarked={Boolean(bookmarksMap?.[route.lessonId])}
                  onToggleBookmark={() => toggleBookmark(route.lessonId)}
                  savedPractice={practiceMap[route.lessonId]}
                  onSavePractice={(ans, chk) => saveLessonPractice(route.lessonId, ans, chk)}
                  onAddMistake={addMistake}
                  onRecordError={recordError}
                  onOpenSignal={handleOpenSignal}
                  focusMode={readerFocusMode}
                  onToggleFocusMode={() => setReaderFocusMode((v) => !v)}
                  onOpenCasio={() => setCasioOpen(true)}
                  onReportKatexWarnings={setKatexWarningsCount}
                />
              ) : (
                <Roadmap
                  progressMap={progressMap}
                  bookmarksMap={bookmarksMap}
                  studyFlowMode={studyFlowMode}
                  selectedSubject={roadmapSubject}
                  onSelectSubject={setRoadmapSubject}
                  onOpenLesson={handleOpenLesson}
                  onOpenLab={handleOpenLab}
                  errorLog={errorLog}
                  onOpenErrorStation={handleOpenErrorStation}
                  subTab={
                    route.signalsView ? (route.signalMode === 'drill' ? 'drill' : 'signals') : 'lessons'
                  }
                  onChangeSubTab={handleChangeLearnSubTab}
                  initialSignalId={route.signalId || null}
                  initialSignalQuery={route.signalQuery || ''}
                  initialSignalSubject={route.signalSubject || 'all'}
                  onStartDrill={(subj) => handleOpenSignal(null, { mode: 'drill', subject: subj })}
                  onRecordError={recordError}
                  onAddMistake={addMistake}
                />
              ))}

            {route.space === 'labs' && (
              <LabsHub
                initialLabId={route.labId}
                initialPreset={route.presetId}
                masteredLabs={masteredLabs}
                onMarkLabMastered={markLabMastered}
                errorLog={errorLog}
                mockHistory={mockHistory}
                onOpenLesson={handleOpenLesson}
                onOpenLab={handleOpenLab}
                onOpenCasio={() => setCasioOpen(true)}
              />
            )}

            {route.space === 'arena' && (
              <div className="space-y-4">
                <div className="inline-flex p-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]">
                  <button
                    type="button"
                    onClick={() => setArenaSubTab('exam')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold cursor-pointer transition ${
                      arenaSubTab === 'exam'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <MonitorCheck className="w-3.5 h-3.5" />
                    Phòng Thi Thử
                  </button>
                  <button
                    type="button"
                    onClick={() => setArenaSubTab('mistakes')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold cursor-pointer transition ${
                      arenaSubTab === 'mistakes'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
                    onOpenSubject={handleOpenSubject}
                    onOpenLesson={handleOpenLesson}
                    onOpenLab={handleOpenLab}
                    onOpenSignal={handleOpenSignal}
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
                <div className="inline-flex flex-wrap p-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]">
                  <button
                    type="button"
                    onClick={() => setHubSubTab('careers')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold cursor-pointer transition ${
                      hubSubTab === 'careers'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    Tính điểm &amp; Xét tuyển
                  </button>
                  <button
                    type="button"
                    onClick={() => setHubSubTab('corpus')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold cursor-pointer transition ${
                      hubSubTab === 'corpus'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Globe2 className="w-3.5 h-3.5" />
                    Cẩm nang &amp; 34 Tỉnh/TP
                  </button>
                  <button
                    type="button"
                    onClick={() => setHubSubTab('settings')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold cursor-pointer transition ${
                      hubSubTab === 'settings'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <SettingsIcon className="w-3.5 h-3.5" />
                    Cài đặt &amp; Sao lưu
                  </button>
                </div>
                {hubSubTab === 'careers' && (
                  <CareerMap
                    targets={targets}
                    examDates={examDates}
                    onSetExamDates={setExamDates}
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
                    auditBadgeEnabled={auditBadgeEnabled}
                    onToggleAuditBadge={toggleAuditBadge}
                    auditStats={auditStats}
                  />
                )}
              </div>
            )}
          </Suspense>
        </ErrorBoundary>
      </WorkspaceShell>

      <CasioQuickDrawer isOpen={casioOpen} onClose={() => setCasioOpen(false)} />

      {searchOpen && (
        <CommandPalette
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectAction={handleCommandAction}
        />
      )}
    </>
  );
}
