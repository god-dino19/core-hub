import {
  Search,
  Sun,
  Moon,
  Calculator,
  PanelLeftClose,
  PanelLeftOpen,
  CalendarClock,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { STUDY_FLOW_MODES } from '../data/subjects';
import { WORKSPACE_SPACES } from './spaces';

export default function WorkspaceShell({
  activeSpace,
  breadcrumb = [],
  sidebarCollapsed,
  onToggleSidebar,
  onSelectSpace,
  onOpenSearch,
  onOpenCasio,
  onOpenSignals,
  studyFlowMode,
  onSetStudyFlowMode,
  nearestCountdown,
  onClickCountdown,
  theme,
  onToggleTheme,
  flowStats,
  unmasteredErrorsCount = 0,
  auditBadgeEnabled = false,
  auditStats = null,
  focusMode = false,
  children,
}) {
  if (focusMode) {
    return (
      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-page)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Desktop Left Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--border)] bg-[var(--bg-surface)] sticky top-0 h-screen transition-all duration-200 ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        {/* Brand */}
        <div className="h-14 px-3 flex items-center justify-between border-b border-[var(--border)]">
          <button
            type="button"
            onClick={() => onSelectSpace('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center shrink-0 font-display font-extrabold text-sm">
              CH
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 leading-tight">
                <div className="text-sm font-display font-extrabold tracking-tight truncate text-[var(--text-primary)]">
                  CoreHub v2
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)]">
                  HSA × TSA • 2027
                </div>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer transition"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Điều hướng chính" className="flex-1 px-2.5 py-4 space-y-1">
          {WORKSPACE_SPACES.map(({ id, label, Icon }) => {
            const active = activeSpace === id;
            return (
              <button
                key={id}
                type="button"
                title={sidebarCollapsed ? label : undefined}
                onClick={() => onSelectSpace(id)}
                className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  sidebarCollapsed ? 'justify-center' : ''
                } ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[var(--accent)]"
                  />
                )}
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
                {!sidebarCollapsed && id === 'arena' && unmasteredErrorsCount > 0 && (
                  <span className="ml-auto text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300">
                    {unmasteredErrorsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Casio Quick Trigger in Sidebar */}
        <div className="px-2.5 pb-2 space-y-1.5">
          {onOpenSignals && (
            <button
              type="button"
              onClick={onOpenSignals}
              title={sidebarCollapsed ? 'Từ khóa & Dạng bài' : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer ${
                sidebarCollapsed ? 'justify-center' : ''
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0 text-[var(--accent)]" />
              {!sidebarCollapsed && <span className="truncate">Từ khóa &amp; Dạng bài</span>}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCasio}
            title={sidebarCollapsed ? 'Casio fx-880BTG / 580VN X' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <Calculator className="w-4 h-4 shrink-0 text-[var(--accent)]" />
            {!sidebarCollapsed && <span className="truncate">Casio Quick Solver</span>}
          </button>
        </div>

        {/* Bottom Progress & Optional Audit */}
        {!sidebarCollapsed && (
          <div className="p-3.5 border-t border-[var(--border)] text-xs space-y-2">
            <div className="flex items-center justify-between text-[var(--text-muted)]">
              <span className="font-medium">Tiến độ luồng</span>
              <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                {flowStats.pct}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${flowStats.pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
              <span>
                {flowStats.completed}/{flowStats.total} bài xong
              </span>
              {nearestCountdown && (
                <span>
                  {nearestCountdown.label}: {nearestCountdown.days}d
                </span>
              )}
            </div>
            {auditBadgeEnabled && auditStats && (
              <div className="pt-2 mt-1 border-t border-[var(--border)] flex items-center gap-1.5 text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {auditStats.lessons} bài • {auditStats.labs} lab •{' '}
                  {auditStats.katexWarnings > 0 ? (
                    <span className="text-amber-600 dark:text-amber-400">
                      {auditStats.katexWarnings} lưu ý KaTeX
                    </span>
                  ) : (
                    '0 lỗi KaTeX'
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Slim 56px Top Bar */}
        <header className="sticky top-0 z-30 h-14 border-b border-[var(--border)] bg-[var(--bg-page)] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Brand / Desktop Breadcrumb */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onSelectSpace('dashboard')}
              className="lg:hidden w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center shrink-0 font-display font-extrabold text-xs cursor-pointer"
              aria-label="Về Tổng quan"
            >
              CH
            </button>

            <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-xs min-w-0">
              {breadcrumb.map((item, idx) => (
                <span key={`${item}-${idx}`} className="flex items-center gap-1.5 min-w-0">
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />}
                  <span
                    className={`truncate max-w-[180px] ${
                      idx === breadcrumb.length - 1
                        ? 'font-bold text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item}
                  </span>
                </span>
              ))}
            </nav>

            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs text-[var(--text-muted)] cursor-pointer transition min-w-0 flex-1 sm:flex-none sm:w-[232px] xl:w-[272px]"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Tìm bài, công thức, lab...</span>
              <kbd className="ml-auto hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-subtle)] text-[10px] font-mono leading-none whitespace-nowrap shrink-0">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Exam Target Switcher */}
            <div
              role="group"
              aria-label="Chọn kỳ thi mục tiêu"
              className="hidden sm:inline-flex p-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]"
            >
              {STUDY_FLOW_MODES.map((m) => {
                const active = studyFlowMode === m.id;
                const label =
                  m.id === 'BOTH' ? 'Cả hai' : m.id === 'HSA_ONLY' ? 'HSA' : 'TSA';
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSetStudyFlowMode(m.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {nearestCountdown && (
              <button
                type="button"
                onClick={onClickCountdown}
                title="Chỉnh ngày thi mục tiêu"
                className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-mono text-[11px] font-bold tabular-nums cursor-pointer transition whitespace-nowrap shrink-0"
              >
                <CalendarClock className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span className="2xl:hidden">
                  {nearestCountdown.label}: {nearestCountdown.days}d
                </span>
                <span className="hidden 2xl:inline">
                  {nearestCountdown.label}: {nearestCountdown.days} ngày
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCasio}
              aria-label="Mở bảng bấm nhanh Casio"
              title="Casio fx-880BTG / fx-580VN X"
              className="p-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer transition"
            >
              <Calculator className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="p-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-pointer transition"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--text-primary)]" />
              )}
            </button>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 pb-24 lg:pb-10 min-w-0">
          {children}
        </main>
      </div>

      {/* Mobile 5-Tab Bottom Dock */}
      <nav
        aria-label="Điều hướng di động"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[var(--bg-surface)] border-t border-[var(--border)] grid grid-cols-5"
      >
        {WORKSPACE_SPACES.map(({ id, shortLabel, Icon }) => {
          const active = activeSpace === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSpace(id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition cursor-pointer relative ${
                active ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-[2px] bg-[var(--accent)] rounded-b"
                />
              )}
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full px-0.5">{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
