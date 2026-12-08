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
} from 'lucide-react';
import { LESSONS, matchesFlowMode } from '../data/lessons';
import { SUBJECTS, SUBJECT_MAP, GRADE_LEVELS } from '../data/subjects';

const SCOPE_OPTIONS = [
  { id: 'ALL', label: 'Tất cả phạm vi' },
  { id: 'BOTH', label: 'BOTH (Học 1 được 2)' },
  { id: 'HSA_ONLY', label: 'HSA_ONLY' },
  { id: 'TSA_ONLY', label: 'TSA_ONLY' },
];

export default function Roadmap({ progressMap = {}, studyFlowMode = 'BOTH', onOpenLesson }) {
  const [selectedSubject, setSelectedSubject] = useState('ALL');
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

  const totalCount = flowLessons.length;
  const completedCount = flowLessons.filter((l) => progressMap[l.id] === 'completed').length;
  const completedPct =
    totalCount > 0 ? Math.min(100, Math.max(0, Math.round((completedCount / totalCount) * 100))) : 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bento-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-violet-500 dark:text-violet-300">
            <Layers className="w-4 h-4" /> Kho chuyên đề 4 khối chuẩn hóa
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Lộ trình & Bài học
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Hiển thị tự động từ <code className="text-violet-400">src/data/lessons/*.json</code>. Hiện có{' '}
            <span className="font-mono font-bold text-slate-900 dark:text-white">{totalCount}</span> bài học đã nạp
            ({completedCount}/{totalCount} hoàn thành).
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 text-xs font-mono min-w-[200px]">
          <span className="px-3 py-1.5 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-600 dark:text-violet-300 font-bold">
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
            {SUBJECTS.map((subj) => {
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

      {/* Danh sách bài học hoặc Trạng thái sẵn sàng nạp liệu */}
      {filteredLessons.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-3 border-dashed">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-500/10 border border-violet-500/30 text-violet-400 flex items-center justify-center">
            <Inbox className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Sẵn sàng nạp liệu cho bộ lọc hiện tại
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Chưa có bài học nào khớp với môn/khối lớp bạn chọn. Chỉ cần thêm file{' '}
            <code className="text-violet-400">.json</code> theo chuẩn 4 khối vào{' '}
            <code className="text-violet-400">src/data/lessons/</code>, giao diện sẽ tự động hiển thị ngay.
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
            <Sparkles className="w-3.5 h-3.5" /> Xem bài mẫu hiện có
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredLessons.map((lesson) => {
            const st = progressMap[lesson.id] || 'not_started';
            const subj = SUBJECT_MAP[lesson.subject];

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson?.(lesson.id)}
                className="bento-card bento-card-hover p-5 text-left flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
                        {subj?.name || lesson.subject} • Lớp {lesson.grade}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
                        {lesson.scope}
                      </span>
                    </div>
                    {st === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : st === 'in_progress' ? (
                      <CircleDot className="w-5 h-5 text-amber-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400/60 shrink-0" />
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-violet-400 transition-colors">
                    {lesson.title}
                  </h3>

                  <div className="flex flex-wrap gap-1.5">
                    {(lesson.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-white/10 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-mono">
                    <Clock className="w-3.5 h-3.5" /> {lesson.estimatedMinutes || 15} phút • 4 khối chuẩn
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-violet-500 dark:text-violet-300 group-hover:translate-x-0.5 transition-transform">
                    <BookOpen className="w-3.5 h-3.5" /> Mở bài giảng <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
