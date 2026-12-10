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
} from 'lucide-react';
import { LESSONS, LESSON_ORDER_MAP, matchesFlowMode } from '../data/lessons';
import { SUBJECTS, SUBJECT_MAP, GRADE_LEVELS } from '../data/subjects';

const SCOPE_OPTIONS = [
  { id: 'ALL', label: 'Tất cả phạm vi' },
  { id: 'BOTH', label: 'BOTH (Học 1 được 2)' },
  { id: 'HSA_ONLY', label: 'HSA_ONLY' },
  { id: 'TSA_ONLY', label: 'TSA_ONLY' },
];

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

  const flowLessons = useMemo(
    () => LESSONS.filter((l) => matchesFlowMode(l.scope, studyFlowMode)),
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

  // Group filtered lessons by Subject -> Grade/Track
  const groupedBySubject = useMemo(() => {
    const groups = [];
    for (const subj of SUBJECTS) {
      const subjLessons = filteredLessons.filter((l) => l.subject === subj.id);
      if (subjLessons.length === 0) continue;

      const subGroups = [];
      const bucketOrder = [
        { key: '10', label: 'Phần 1 · Lớp 10 (Nền tảng)' },
        { key: '11', label: 'Phần 2 · Lớp 11 (Trọng tâm sớm)' },
        { key: '12', label: 'Phần 3 · Lớp 12 (Chuyên sâu)' },
        { key: 'casio', label: 'Phần 4 · Học viện Casio 580/880' },
        { key: 'tsa_math', label: 'Phần 5 · Chuyên đề Tư duy Toán TSA' },
      ];

      for (const bucket of bucketOrder) {
        const items = subjLessons.filter((l) => {
          const idStr = String(l.id);
          const isCasio = idStr.startsWith('toan-casio-');
          const isTsaMath = idStr.startsWith('toan-tsa-');
          if (bucket.key === 'tsa_math') return isTsaMath;
          if (bucket.key === 'casio') return isCasio;
          if (isCasio || isTsaMath) return false;
          return String(l.grade) === bucket.key;
        });
        if (items.length > 0) {
          subGroups.push({ key: bucket.key, label: bucket.label, lessons: items });
        }
      }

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

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bento-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
            <Layers className="w-4 h-4" /> Lộ trình theo từng môn & thứ tự bài học
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Lộ trình &amp; Bài học
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Các môn được chia theo trình tự <strong className="text-slate-900 dark:text-white">Lớp 10 → 11 → 12</strong> và đánh số{' '}
            <span className="font-mono font-bold text-violet-600 dark:text-violet-300">Bài 01, Bài 02...</span> rõ ràng ({completedCount}/{totalCount} hoàn thành).
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 text-xs font-mono min-w-[200px]">
          <span className="px-3 py-1.5 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-700 dark:text-violet-300 font-bold">
            Luồng đang lọc: {studyFlowMode === 'BOTH' ? 'Học 1 được 2' : studyFlowMode === 'HSA_ONLY' ? 'Chỉ HSA' : 'Chỉ TSA'} ({completedPct}%)
          </span>
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full prism-gradient transition-all duration-300"
              style={{ width: `${completedPct}%` }}
            />
          </div>
        </div>
      </div>

      {unmasteredErrorsCount > 0 && onOpenErrorStation && (
        <div className="bento-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-rose-500/30 bg-rose-500/5">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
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

      {/* Bộ lọc 3 tầng: Môn học -> Khối lớp -> Phạm vi */}
      <div className="bento-card p-5 space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1. Môn học / Mảng năng lực
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubject('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedSubject === 'ALL'
                  ? 'prism-gradient text-white border-transparent'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-violet-400/50'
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
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-violet-400/50'
                  }`}
                >
                  <span>{subj.name}</span>
                  <span className="font-mono opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-1 border-t border-slate-200/70 dark:border-white/10">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. Khối lớp
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedGrade('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  selectedGrade === 'ALL'
                    ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-700 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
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
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách bài học phân nhóm theo Môn -> Phần/Lớp và đánh số Bài 01..N */}
      {groupedBySubject.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-3 border-dashed">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-500/10 border border-violet-500/30 text-violet-400 flex items-center justify-center">
            <Inbox className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Không có bài học khớp bộ lọc hiện tại
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Hãy đặt lại bộ lọc để xem toàn bộ lộ trình 118 chuyên đề.
          </p>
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
                {/* Subject Roadmap Header */}
                <div className="bento-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4 border-l-violet-500">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                        Lộ trình {subject.name}
                      </h2>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">
                        {total} bài
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {subject.description}
                    </p>
                  </div>

                  <div className="min-w-[180px] space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-500 dark:text-slate-400">Hoàn thành</span>
                      <span className="font-bold text-violet-600 dark:text-violet-300">
                        {done}/{total} ({subjPct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full prism-gradient transition-all duration-300"
                        style={{ width: `${subjPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Grade / Track Sub-groups */}
                <div className="space-y-5 pl-0 sm:pl-2">
                  {subGroups.map((sg) => (
                    <div key={sg.key} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                          {sg.label} • {sg.lessons.length} bài
                        </span>
                        <div className="flex-1 h-px bg-slate-200/80 dark:bg-white/10" />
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
                                    <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-extrabold prism-gradient text-white shadow-xs">
                                      Bài {numStr}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                                      {subj?.shortName || lesson.subject} • Lớp {lesson.grade}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/25">
                                      {lesson.scope}
                                    </span>
                                  </div>
                                  {st === 'completed' ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                                  ) : st === 'in_progress' ? (
                                    <CircleDot className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-slate-400/60 shrink-0" />
                                  )}
                                </div>

                                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors leading-snug">
                                  {lesson.title}
                                </h3>
                              </div>

                              <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70 dark:border-white/10 text-xs">
                                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-mono">
                                  <Clock className="w-3.5 h-3.5" /> {lesson.estimatedMinutes || 15} phút
                                </span>
                                <span className="inline-flex items-center gap-1 font-bold text-violet-600 dark:text-violet-300 group-hover:translate-x-0.5 transition-transform">
                                  <BookOpen className="w-3.5 h-3.5" /> Mở bài giảng <ArrowRight className="w-3.5 h-3.5" />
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
    </div>
  );
}
