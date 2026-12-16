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
  Microscope,
} from 'lucide-react';
import { LESSONS_META, LESSON_ORDER_MAP, matchesFlowMode } from '../data/lessons';
import { SUBJECTS, SUBJECT_MAP, GRADE_LEVELS } from '../data/subjects';
import MathMarkdown from '../components/MathMarkdown';

const SCOPE_OPTIONS = [
  { id: 'ALL', label: 'Tất cả phạm vi' },
  { id: 'BOTH', label: 'BOTH (Học 1 được 2)' },
  { id: 'HSA_ONLY', label: 'HSA_ONLY' },
  { id: 'TSA_ONLY', label: 'TSA_ONLY' },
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
    if (core.length > 0) subGroups.push({ key: 'toan-core', label: 'Tầng 1 · Lõi Toán Chung THPT (Lớp 10–11–12)', lessons: core });
    if (casio.length > 0) subGroups.push({ key: 'toan-casio', label: 'Tầng 2 · Học viện Casio & Chiến thuật HSA', lessons: casio });
    if (tsaMath.length > 0) subGroups.push({ key: 'toan-tsa', label: 'Tầng 3 · Chuyên sâu Tư duy Toán TSA', lessons: tsaMath });
    return subGroups;
  }

  if (subjId === 'ngu_van') {
    const thpt = subjLessons.filter(
      (l) => !String(l.id).startsWith('ngu-van-hsa-') && !String(l.id).startsWith('ngu-van-tsa-')
    );
    const hsa = subjLessons.filter((l) => String(l.id).startsWith('ngu-van-hsa-'));
    const tsa = subjLessons.filter((l) => String(l.id).startsWith('ngu-van-tsa-'));
    if (thpt.length > 0) subGroups.push({ key: 'nv-thpt', label: 'Tầng 1 · Ngữ văn THPT', lessons: thpt });
    if (hsa.length > 0) subGroups.push({ key: 'nv-hsa', label: 'Tầng 2 · Tư duy Định tính HSA', lessons: hsa });
    if (tsa.length > 0) subGroups.push({ key: 'nv-tsa', label: 'Tầng 3 · Tư duy Đọc hiểu TSA', lessons: tsa });
    return subGroups;
  }

  const bucketOrder = [
    { key: '10', label: 'Phần 1 · Lớp 10 (Nền tảng)' },
    { key: '11', label: 'Phần 2 · Lớp 11 (Trọng tâm sớm)' },
    { key: '12', label: 'Phần 3 · Lớp 12 (Chuyên sâu)' },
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
  studyFlowMode = 'BOTH',
  selectedSubject: controlledSubject,
  onSelectSubject,
  onOpenLesson,
  errorLog = [],
  onOpenErrorStation,
}) {
  const [localSubject, setLocalSubject] = useState('ALL');
  const selectedSubject = controlledSubject !== undefined ? controlledSubject : localSubject;
  const setSelectedSubject = onSelectSubject || setLocalSubject;

  const [selectedGrade, setSelectedGrade] = useState('ALL');
  const [selectedScope, setSelectedScope] = useState('ALL');

  // Playbook Quick Cheat-Sheet Drawer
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
      if (selectedScope !== 'ALL' && lesson.scope !== selectedScope) return false;
      return true;
    });
  }, [flowLessons, selectedSubject, selectedGrade, selectedScope]);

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

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bento-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-violet-500">
            <Layers className="w-4 h-4" /> Lộ trình theo từng môn &amp; thứ tự bài học
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Lộ trình &amp; Bài học
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#8B949E]">
            Phân luồng 3 tầng theo môn và đánh số{' '}
            <span className="font-mono font-bold text-violet-500">Bài 01, Bài 02...</span> ({completedCount}/{totalCount} hoàn thành).
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 text-xs font-mono min-w-[200px]">
          <span className="px-3 py-1.5 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-600 dark:text-violet-300 font-bold">
            Luồng: {studyFlowMode === 'BOTH' ? 'Học 1 được 2' : studyFlowMode === 'HSA_ONLY' ? 'Chỉ HSA' : 'Chỉ TSA'} ({completedPct}%)
          </span>
          <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full prism-gradient transition-all duration-300"
              style={{ width: `${completedPct}%` }}
            />
          </div>
        </div>
      </div>

      {unmasteredErrorsCount > 0 && onOpenErrorStation && (
        <div className="bento-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-rose-500/30 bg-rose-500/5">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
            <span>
              Bạn đang có <strong className="font-mono text-rose-500">{unmasteredErrorsCount}</strong> câu làm sai chưa vá trong{' '}
              <strong>Trạm Vá Lỗ Hổng (Error Log)</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenErrorStation}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl tsa-gradient text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Vá lỗ hổng ngay <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Bộ lọc 3 tầng */}
      <div className="bento-card p-5 space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8B949E]">
            1. Môn học / Mảng năng lực
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubject('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedSubject === 'ALL'
                  ? 'prism-gradient text-white border-transparent'
                  : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E] hover:border-violet-400/50'
              }`}
            >
              Tất cả ({flowLessons.length})
            </button>
            {SUBJECTS.filter((subj) => matchesFlowMode(subj.scope, studyFlowMode)).map((subj) => {
              const count = flowLessons.filter((l) => l.subject === subj.id).length;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => setSelectedSubject(subj.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                    selectedSubject === subj.id
                      ? 'prism-gradient text-white border-transparent'
                      : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E] hover:border-violet-400/50'
                  }`}
                >
                  <span>{subj.name}</span>
                  <span className="font-mono opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-200 dark:border-white/[0.08]">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8B949E]">
              2. Khối lớp
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedGrade('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  selectedGrade === 'ALL'
                    ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-700 dark:text-cyan-300'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                }`}
              >
                Tất cả lớp
              </button>
              {GRADE_LEVELS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGrade(g.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    selectedGrade === g.id
                      ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-700 dark:text-cyan-300'
                      : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8B949E]">
              3. Phạm vi kỳ thi
            </div>
            <div className="flex flex-wrap gap-2">
              {SCOPE_OPTIONS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScope(sc.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    selectedScope === sc.id
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-700 dark:text-rose-300'
                      : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tờ Phao Tổng Hợp 7 Môn (khi chọn 1 môn cụ thể) */}
      {activeSubjectObj && (
        <div className="bento-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4 border-l-cyan-500">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-600 dark:text-cyan-300">
              <FileText className="w-4 h-4" />
              TỜ PHAO CẨM NANG • {activeSubjectObj.name.toUpperCase()}
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-[#8B949E]">
              Mở nhanh toàn bộ thuật toán nhận diện 5 giây, thao tác Casio &amp; bẫy kinh điển môn {activeSubjectObj.name} ngay tại đây.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(activeSubjectObj.id === 'vat_li' || activeSubjectObj.id === 'hoa_hoc') &&
              matchesFlowMode('TSA_ONLY', studyFlowMode) && (
                <button
                  type="button"
                  onClick={() => setSelectedSubject('khtn_tsa')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-bold cursor-pointer"
                >
                  <Microscope className="w-3.5 h-3.5" />
                  Xem Thực nghiệm TSA
                </button>
              )}
            <button
              type="button"
              onClick={() => openCheatSheet(activeSubjectObj.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl hsa-gradient text-white text-xs font-bold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Mở Tờ phao {activeSubjectObj.shortName}
            </button>
          </div>
        </div>
      )}

      {/* Danh sách bài học */}
      {groupedBySubject.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-3 border-dashed">
          <div className="w-12 h-12 mx-auto rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400 flex items-center justify-center">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold">Không có bài học khớp bộ lọc hiện tại</h3>
          <button
            type="button"
            onClick={() => {
              setSelectedSubject('ALL');
              setSelectedGrade('ALL');
              setSelectedScope('ALL');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Xem toàn bộ lộ trình
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedBySubject.map(({ subject, total, done, subGroups }) => {
            const subjPct = total > 0 ? Math.min(100, Math.max(0, Math.round((done / total) * 100))) : 0;
            return (
              <section key={subject.id} className="space-y-4">
                <div className="bento-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4 border-l-violet-500">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg sm:text-xl font-extrabold">
                        Lộ trình {subject.name}
                      </h2>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
                        {total} bài
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-[#8B949E] mt-0.5">
                      {subject.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openCheatSheet(subject.id)}
                      className="px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Tờ phao {subject.shortName}
                    </button>
                    <div className="min-w-[150px] space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-500 dark:text-[#8B949E]">Xong</span>
                        <span className="font-bold text-violet-500">
                          {done}/{total} ({subjPct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full prism-gradient transition-all duration-300"
                          style={{ width: `${subjPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-5 pl-0 sm:pl-2">
                  {subGroups.map((sg) => (
                    <div key={sg.key} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                          {sg.label} • {sg.lessons.length} bài
                        </span>
                        <div className="flex-1 h-px bg-zinc-200 dark:bg-white/10" />
                      </div>

                      <div className="grid md:grid-cols-2 gap-3.5">
                        {sg.lessons.map((lesson) => {
                          const st = progressMap[lesson.id] || 'not_started';
                          const subj = SUBJECT_MAP[lesson.subject];
                          const meta = LESSON_ORDER_MAP[lesson.id];
                          const numStr = String(meta?.subjectIndex || 1).padStart(2, '0');

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => onOpenLesson?.(lesson.id)}
                              className="bento-card bento-card-hover p-4 sm:p-5 text-left flex flex-col justify-between gap-3.5 cursor-pointer group"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-extrabold prism-gradient text-white">
                                      Bài {numStr}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                                      {subj?.shortName || lesson.subject} • Lớp {lesson.grade}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-500/25">
                                      {lesson.scope}
                                    </span>
                                  </div>
                                  {st === 'completed' ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                  ) : st === 'in_progress' ? (
                                    <CircleDot className="w-5 h-5 text-amber-500 shrink-0" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-zinc-400/60 shrink-0" />
                                  )}
                                </div>

                                <h3 className="text-base font-bold group-hover:text-violet-500 transition-colors leading-snug">
                                  {lesson.title}
                                </h3>
                              </div>

                              <div className="flex items-center justify-between pt-2.5 border-t border-zinc-200 dark:border-white/[0.08] text-xs">
                                <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-[#8B949E] font-mono">
                                  <Clock className="w-3.5 h-3.5" /> {lesson.duration || lesson.estimatedMinutes || 15} phút • {lesson.questionCount || 5} câu
                                </span>
                                <span className="inline-flex items-center gap-1 font-bold text-violet-500">
                                  <BookOpen className="w-3.5 h-3.5" /> Mở bài <ArrowRight className="w-3.5 h-3.5" />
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

      {/* Drawer Tờ Phao Cẩm Nang */}
      {cheatSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex justify-end"
          onClick={() => setCheatSheetOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl h-full bg-white dark:bg-[#121620] border-l border-zinc-200 dark:border-white/[0.08] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono font-bold text-cyan-500 uppercase">
                  Tờ Phao Cẩm Nang Nhanh
                </div>
                <h2 className="text-lg font-extrabold">
                  {cheatSheetData ? `${cheatSheetData.label} (${cheatSheetData.badge})` : 'Đang tải...'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheatSheetOpen(false)}
                className="p-2 rounded-lg border border-zinc-200 dark:border-white/[0.08] hover:bg-zinc-100 dark:hover:bg-[#1A2030] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {cheatSheetLoading ? (
                <div className="py-12 text-center text-sm font-mono text-zinc-500">
                  Đang nạp tờ phao...
                </div>
              ) : cheatSheetData ? (
                <>
                  {cheatSheetData.intro && (
                    <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#0B0E14] border border-zinc-200 dark:border-white/[0.08] text-sm">
                      <MathMarkdown content={cheatSheetData.intro} />
                    </div>
                  )}
                  {(cheatSheetData.topics || []).map((t, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-zinc-200 dark:border-white/[0.08] space-y-2"
                    >
                      <h3 className="text-sm font-extrabold text-violet-600 dark:text-violet-300">
                        {t.title}
                      </h3>
                      <MathMarkdown content={t.content} />
                    </div>
                  ))}
                </>
              ) : (
                <div className="py-12 text-center text-sm text-zinc-500">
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
