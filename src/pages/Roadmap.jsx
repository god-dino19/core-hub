import { useState, useMemo } from 'react';
import {
  BookOpen,
  Clock,
  Sparkles,
  CheckCircle2,
  CircleDot,
  Circle,
  Inbox,
  ArrowRight,
  Layers,
  ShieldAlert,
  FileText,
  X,
  Bookmark,
  Columns2,
  Timer,
} from 'lucide-react';
import { LESSONS_META, LESSON_ORDER_MAP, matchesFlowMode } from '../data/lessons';
import { SUBJECTS, SUBJECT_MAP, GRADE_LEVELS, SUBJECT_ACCENT_HEX } from '../data/subjects';
import MathMarkdown from '../components/MathMarkdown';
import ProblemSignalsHub from '../components/signals/ProblemSignalsHub';
import SignalClassifierDrill from '../components/signals/SignalClassifierDrill';
import { PROBLEM_SIGNALS } from '../utils/problemSignalMatcher';

function LearnSubTabs({ active, onChange }) {
  const tabs = [
    { id: 'lessons', label: `Thư viện ${LESSONS_META.length} Bài học`, Icon: BookOpen },
    { id: 'signals', label: `Từ khóa & Dạng bài (${PROBLEM_SIGNALS.length})`, Icon: Sparkles },
    { id: 'drill', label: 'Luyện Bắt Dạng 15s', Icon: Timer },
  ];
  return (
    <div
      role="tablist"
      aria-label="Phân hệ học tập"
      className="flex flex-wrap gap-1 p-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] w-full sm:w-fit"
    >
      {tabs.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={active === id}
          onClick={() => onChange?.(id)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition ${
            active === id
              ? 'bg-[var(--accent)] text-white'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Icon className="w-3.5 h-3.5" />
          {label}
        </button>
      ))}
    </div>
  );
}

const MASTERY_OPTIONS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'not_started', label: 'Chưa học' },
  { id: 'in_progress', label: 'Cần ôn / Đang học' },
  { id: 'completed', label: 'Thành thạo' },
  { id: 'bookmarked', label: 'Đã lưu' },
];

const PLAYBOOK_ID_MAP = {
  toan: 'toan',
  vat_li: 'vat_li',
  hoa_hoc: 'hoa_hoc',
  ngu_van: 'ngu_van',
  lich_su: 'lich_su',
  dia_li: 'dia_li',
  khtn_tsa: 'sinh_tsa',
};

function buildSubGroupsForSubject(subjId, subjLessons) {
  const subGroups = [];

  if (subjId === 'toan') {
    const core = subjLessons.filter(
      (l) => !String(l.id).startsWith('toan-casio-') && !String(l.id).startsWith('toan-tsa-')
    );
    const casio = subjLessons.filter((l) => String(l.id).startsWith('toan-casio-'));
    const tsaMath = subjLessons.filter((l) => String(l.id).startsWith('toan-tsa-'));
    if (core.length > 0)
      subGroups.push({
        key: 'toan-core',
        label: 'Lõi Toán Chung THPT (Lớp 10–11–12)',
        lessons: core,
      });
    if (casio.length > 0)
      subGroups.push({
        key: 'toan-casio',
        label: 'Chiến thuật Casio & Điền số HSA',
        lessons: casio,
      });
    if (tsaMath.length > 0)
      subGroups.push({
        key: 'toan-tsa',
        label: 'Chuyên sâu Tư duy Toán TSA',
        lessons: tsaMath,
      });
    return subGroups;
  }

  if (subjId === 'ngu_van') {
    const thpt = subjLessons.filter(
      (l) => !String(l.id).startsWith('ngu-van-hsa-') && !String(l.id).startsWith('ngu-van-tsa-')
    );
    const hsa = subjLessons.filter((l) => String(l.id).startsWith('ngu-van-hsa-'));
    const tsa = subjLessons.filter((l) => String(l.id).startsWith('ngu-van-tsa-'));
    if (thpt.length > 0) subGroups.push({ key: 'nv-thpt', label: 'Ngữ văn THPT', lessons: thpt });
    if (hsa.length > 0)
      subGroups.push({ key: 'nv-hsa', label: 'Tư duy Định tính HSA', lessons: hsa });
    if (tsa.length > 0)
      subGroups.push({ key: 'nv-tsa', label: 'Tư duy Đọc hiểu TSA', lessons: tsa });
    return subGroups;
  }

  const bucketOrder = [
    { key: '10', label: 'Lớp 10 • Nền tảng' },
    { key: '11', label: 'Lớp 11 • Trọng tâm sớm' },
    { key: '12', label: 'Lớp 12 • Chuyên sâu' },
  ];
  for (const bucket of bucketOrder) {
    const items = subjLessons.filter((l) => String(l.grade) === bucket.key);
    if (items.length > 0) {
      subGroups.push({ key: bucket.key, label: bucket.label, lessons: items });
    }
  }
  return subGroups;
}

export default function Roadmap({
  progressMap = {},
  bookmarksMap = {},
  studyFlowMode = 'BOTH',
  selectedSubject: controlledSubject,
  onSelectSubject,
  onOpenLesson,
  onOpenLab,
  errorLog = [],
  onOpenErrorStation,
  subTab = 'lessons',
  onChangeSubTab,
  initialSignalId = null,
  initialSignalQuery = '',
  initialSignalSubject = 'all',
  onStartDrill,
  onRecordError,
  onAddMistake,
}) {
  const [localSubject, setLocalSubject] = useState('ALL');
  const selectedSubject = controlledSubject !== undefined ? controlledSubject : localSubject;
  const setSelectedSubject = onSelectSubject || setLocalSubject;

  const [selectedGrade, setSelectedGrade] = useState('ALL');
  const [masteryFilter, setMasteryFilter] = useState('ALL');

  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [cheatSheetData, setCheatSheetData] = useState(null);
  const [cheatSheetLoading, setCheatSheetLoading] = useState(false);

  const openCheatSheet = async (subjId) => {
    const pbId = PLAYBOOK_ID_MAP[subjId];
    if (!pbId) return;
    setCheatSheetOpen(true);
    setCheatSheetLoading(true);
    try {
      const mod = await import('../data/playbookData');
      const found = (mod.PLAYBOOK_SUBJECTS || []).find((s) => s.id === pbId) || null;
      setCheatSheetData(found);
    } catch {
      setCheatSheetData(null);
    } finally {
      setCheatSheetLoading(false);
    }
  };

  const flowLessons = useMemo(
    () => LESSONS_META.filter((l) => matchesFlowMode(l.scope, studyFlowMode)),
    [studyFlowMode]
  );

  const filteredLessons = useMemo(() => {
    return flowLessons.filter((lesson) => {
      if (selectedSubject !== 'ALL' && lesson.subject !== selectedSubject) return false;
      if (selectedGrade !== 'ALL' && String(lesson.grade) !== selectedGrade) return false;
      const st = progressMap[lesson.id] || 'not_started';
      if (masteryFilter === 'bookmarked' && !bookmarksMap?.[lesson.id]) return false;
      if (
        masteryFilter !== 'ALL' &&
        masteryFilter !== 'bookmarked' &&
        st !== masteryFilter
      ) {
        return false;
      }
      return true;
    });
  }, [flowLessons, selectedSubject, selectedGrade, masteryFilter, progressMap, bookmarksMap]);

  const groupedBySubject = useMemo(() => {
    const groups = [];
    for (const subj of SUBJECTS) {
      const subjLessons = filteredLessons.filter((l) => l.subject === subj.id);
      if (subjLessons.length === 0) continue;
      const subGroups = buildSubGroupsForSubject(subj.id, subjLessons);
      const doneInSubj = subjLessons.filter((l) => progressMap[l.id] === 'completed').length;
      groups.push({
        subject: subj,
        total: subjLessons.length,
        done: doneInSubj,
        subGroups,
      });
    }
    return groups;
  }, [filteredLessons, progressMap]);

  const totalCount = flowLessons.length;
  const completedCount = flowLessons.filter((l) => progressMap[l.id] === 'completed').length;
  const completedPct =
    totalCount > 0 ? Math.min(100, Math.max(0, Math.round((completedCount / totalCount) * 100))) : 0;

  const unmasteredErrorsCount = useMemo(
    () => errorLog.filter((e) => !e.mastered).length,
    [errorLog]
  );

  const activeSubjectObj = selectedSubject !== 'ALL' ? SUBJECT_MAP[selectedSubject] : null;

  if (subTab === 'signals' || subTab === 'drill') {
    return (
      <div className="space-y-5">
        <LearnSubTabs active={subTab} onChange={onChangeSubTab} />
        {subTab === 'signals' ? (
          <ProblemSignalsHub
            key={`${initialSignalId || ''}|${initialSignalQuery || ''}`}
            initialSignalId={initialSignalId}
            initialQuery={initialSignalQuery}
            onOpenLesson={onOpenLesson}
            onOpenLab={onOpenLab}
            onStartDrill={onStartDrill}
          />
        ) : (
          <SignalClassifierDrill
            key={initialSignalSubject}
            initialSubject={initialSignalSubject}
            onOpenLesson={onOpenLesson}
            onOpenLab={onOpenLab}
            onRecordError={onRecordError}
            onAddMistake={onAddMistake}
            onBackToHub={() => onChangeSubTab?.('signals')}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <LearnSubTabs active="lessons" onChange={onChangeSubTab} />
      {/* Header */}
      <div className="studio-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
            <Layers className="w-4 h-4" /> Thư viện Học &amp; Reader Mode
          </div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight text-[var(--text-primary)]">
            Thư viện 166 Bài học
          </h1>
          <p className="text-sm text-[var(--text-secondary)] tabular-nums">
            Đã thành thạo <strong>{completedCount}/{totalCount}</strong> bài ({completedPct}%) • Lọc nhanh theo môn, khối lớp và mức nắm vững.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenLab && (
            <button
              type="button"
              onClick={() => onOpenLab('reading-split-studio', 'perovskite')}
              className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs cursor-pointer"
            >
              <Columns2 className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
              Đọc hiểu Split-Screen
            </button>
          )}
        </div>
      </div>

      {unmasteredErrorsCount > 0 && onOpenErrorStation && (
        <div className="studio-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-rose-500/30 bg-rose-500/5">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[var(--text-primary)]">
            <ShieldAlert className="w-4 h-4 text-rose-700 dark:text-rose-300 shrink-0" />
            <span>
              Có <strong className="font-mono tabular-nums text-rose-700 dark:text-rose-300">{unmasteredErrorsCount}</strong> câu sai chưa vá trong Trạm vá lỗ hổng.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenErrorStation}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold shrink-0 cursor-pointer transition"
          >
            Vá lỗi ngay <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2-Tier Filter + Mastery Filter */}
      <div className="studio-card p-5 space-y-4">
        <div className="space-y-2">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Tầng 1 • Môn học
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubject('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                selectedSubject === 'ALL'
                  ? 'bg-[var(--accent)] text-white dark:text-[#0B0F17] border-transparent'
                  : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              Tất cả ({flowLessons.length})
            </button>
            {SUBJECTS.filter((subj) => matchesFlowMode(subj.scope, studyFlowMode)).map((subj) => {
              const count = flowLessons.filter((l) => l.subject === subj.id).length;
              const active = selectedSubject === subj.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => setSelectedSubject(subj.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[var(--accent)] text-white dark:text-[#0B0F17] border-transparent'
                      : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span>{subj.name}</span>
                  <span className="font-mono tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]">
          <div className="space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Tầng 2 • Giai đoạn / Khối lớp
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedGrade('ALL')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer transition ${
                  selectedGrade === 'ALL'
                    ? 'bg-[var(--text-primary)] text-[var(--bg-page)] border-transparent'
                    : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                Tất cả lớp
              </button>
              {GRADE_LEVELS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGrade(g.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer transition ${
                    selectedGrade === g.id
                      ? 'bg-[var(--text-primary)] text-[var(--bg-page)] border-transparent'
                      : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Mức độ thành thạo
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MASTERY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMasteryFilter(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer transition ${
                    masteryFilter === opt.id
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]'
                      : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Cheat-Sheet Bar when a single subject is active */}
      {activeSubjectObj && (
        <div
          className="studio-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            borderLeftWidth: '3px',
            borderLeftColor: SUBJECT_ACCENT_HEX[activeSubjectObj.id] || '#C2410C',
          }}
        >
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[var(--text-muted)] uppercase">
              <FileText className="w-3.5 h-3.5" />
              Cẩm nang nhanh • {activeSubjectObj.name}
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Tổng hợp thuật toán nhận diện nhanh, thao tác Casio &amp; bẫy thường gặp môn {activeSubjectObj.name}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCheatSheet(activeSubjectObj.id)}
            className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Mở Tờ phao {activeSubjectObj.shortName}
          </button>
        </div>
      )}

      {/* Lessons List */}
      {groupedBySubject.length === 0 ? (
        <div className="studio-card p-10 text-center space-y-3 border-dashed">
          <div className="w-11 h-11 mx-auto rounded-lg bg-[var(--bg-subtle)] text-[var(--text-muted)] flex items-center justify-center">
            <Inbox className="w-5 h-5" />
          </div>
          <h3 className="text-base font-display font-bold text-[var(--text-primary)]">
            Không có bài học khớp bộ lọc hiện tại
          </h3>
          <button
            type="button"
            onClick={() => {
              setSelectedSubject('ALL');
              setSelectedGrade('ALL');
              setMasteryFilter('ALL');
            }}
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Xem tất cả bài học
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedBySubject.map(({ subject, total, done, subGroups }) => {
            const subjPct = total > 0 ? Math.round((done / total) * 100) : 0;
            const accent = SUBJECT_ACCENT_HEX[subject.id] || '#C2410C';
            return (
              <section key={subject.id} className="space-y-4">
                <div
                  className="studio-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-display font-extrabold text-[var(--text-primary)]">
                        {subject.name}
                      </h2>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold tabular-nums bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                        {total} bài
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{subject.description}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openCheatSheet(subject.id)}
                      className="btn-secondary px-3 py-1.5 rounded-lg text-xs cursor-pointer whitespace-nowrap"
                    >
                      Tờ phao {subject.shortName}
                    </button>
                    <div className="min-w-[130px] space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                        <span className="text-[var(--text-muted)]">Hoàn thành</span>
                        <span className="font-bold text-[var(--text-primary)]">
                          {done}/{total} ({subjPct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{ width: `${subjPct}%`, backgroundColor: accent }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-5">
                  {subGroups.map((sg) => (
                    <div key={sg.key} className="space-y-2.5">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-[var(--text-secondary)]">
                          {sg.label} ({sg.lessons.length})
                        </span>
                        <div className="flex-1 h-px bg-[var(--border)]" />
                      </div>

                      <div className="grid md:grid-cols-2 gap-3">
                        {sg.lessons.map((lesson) => {
                          const st = progressMap[lesson.id] || 'not_started';
                          const saved = Boolean(bookmarksMap?.[lesson.id]);
                          const subj = SUBJECT_MAP[lesson.subject];
                          const meta = LESSON_ORDER_MAP[lesson.id];
                          const numStr = String(meta?.subjectIndex || 1).padStart(2, '0');

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => onOpenLesson?.(lesson.id)}
                              className="studio-card studio-card-hover p-4 text-left flex flex-col justify-between gap-3 cursor-pointer group"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className="px-2 py-0.5 rounded text-[11px] font-mono font-bold tabular-nums text-white"
                                      style={{ backgroundColor: accent }}
                                    >
                                      Bài {numStr}
                                    </span>
                                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                                      {subj?.shortName || lesson.subject} • L{lesson.grade}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-[var(--border)] text-[var(--text-muted)]">
                                      {lesson.scope}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {saved && (
                                      <Bookmark className="w-3.5 h-3.5 fill-current text-[var(--accent)]" />
                                    )}
                                    {st === 'completed' ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                    ) : st === 'in_progress' ? (
                                      <CircleDot className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-[var(--text-muted)]/50" />
                                    )}
                                  </div>
                                </div>

                                <h3 className="text-[15px] font-display font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                                  {lesson.title}
                                </h3>
                              </div>

                              <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border)] text-xs">
                                <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)] font-mono tabular-nums">
                                  <Clock className="w-3.5 h-3.5" />{' '}
                                  {lesson.duration || lesson.estimatedMinutes || 15}p •{' '}
                                  {lesson.questionCount || 5} câu
                                </span>
                                <span className="inline-flex items-center gap-1 font-bold text-[var(--accent)]">
                                  <BookOpen className="w-3.5 h-3.5" /> Mở bài
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Cheat-Sheet Slide-Over */}
      {cheatSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          onClick={() => setCheatSheetOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl h-full bg-[var(--bg-surface)] border-l border-[var(--border)] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono font-bold text-[var(--accent)] uppercase">
                  Tờ phao cẩm nang nhanh
                </div>
                <h2 className="text-lg font-display font-extrabold text-[var(--text-primary)]">
                  {cheatSheetData
                    ? `${cheatSheetData.label} (${cheatSheetData.badge})`
                    : 'Đang tải...'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheatSheetOpen(false)}
                aria-label="Đóng tờ phao"
                className="btn-secondary p-2 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cheatSheetLoading ? (
                <div className="py-12 text-center text-sm font-mono text-[var(--text-muted)]">
                  Đang nạp tờ phao...
                </div>
              ) : cheatSheetData ? (
                <>
                  {cheatSheetData.intro && (
                    <div className="studio-subtle p-4 text-sm">
                      <MathMarkdown content={cheatSheetData.intro} />
                    </div>
                  )}
                  {(cheatSheetData.topics || []).map((t, idx) => (
                    <div
                      key={idx}
                      className="studio-card p-4 space-y-2"
                    >
                      <h3 className="text-sm font-display font-bold text-[var(--accent)]">
                        {t.title}
                      </h3>
                      <MathMarkdown content={t.content} />
                    </div>
                  ))}
                </>
              ) : (
                <div className="py-12 text-center text-sm text-[var(--text-muted)]">
                  Chưa có dữ liệu tờ phao cho môn này.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
