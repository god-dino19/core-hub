import { useState, useMemo } from 'react';
import {
  BookMarked,
  Plus,
  Trash2,
  CalendarCheck,
  CheckCircle2,
  Filter,
  ShieldAlert,
} from 'lucide-react';
import { SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { getLocalDateString } from '../hooks/useProgress';
import ErrorLogStation from '../components/ErrorLogStation';

const REASON_TAGS = [
  'Hổng gốc',
  'Sai tính toán/Casio',
  'Sai cú pháp điền số',
  'Sập bẫy Đúng/Sai',
];

const REASON_STYLES = {
  'Hổng gốc': 'bg-rose-500/15 text-rose-500 dark:text-rose-300 border-rose-500/30',
  'Sai tính toán/Casio': 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  'Sai cú pháp điền số': 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
  'Sập bẫy Đúng/Sai': 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30',
};

export default function MistakeLog({
  mistakes = [],
  errorLog = [],
  onAddMistake,
  onMarkReviewed,
  onDeleteMistake,
  onAttemptErrorReview,
  onDeleteErrorLogItem,
  onOpenLesson,
}) {
  const [activeMode, setActiveMode] = useState('station'); // 'station' | 'manual'
  const [subject, setSubject] = useState('toan');
  const [problemName, setProblemName] = useState('');
  const [reason, setReason] = useState(REASON_TAGS[0]);
  const [keyTakeaway, setKeyTakeaway] = useState('');
  const [dueOnly, setDueOnly] = useState(false);
  const [filterReason, setFilterReason] = useState('ALL');

  const today = getLocalDateString();

  const dueCount = useMemo(
    () => mistakes.filter((m) => (m.nextReviewDate || today) <= today).length,
    [mistakes, today]
  );

  const visibleMistakes = useMemo(() => {
    return mistakes.filter((m) => {
      if (dueOnly && (m.nextReviewDate || today) > today) return false;
      if (filterReason !== 'ALL' && m.reason !== filterReason) return false;
      return true;
    });
  }, [mistakes, dueOnly, filterReason, today]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!problemName.trim()) return;
    onAddMistake?.({
      subject,
      problemName,
      reason,
      keyTakeaway,
    });
    setProblemName('');
    setKeyTakeaway('');
  };

  const unmasteredCount = useMemo(
    () => errorLog.filter((e) => !e.mastered).length,
    [errorLog]
  );

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-100/90 dark:bg-slate-900/80 border border-indigo-100/80 dark:border-white/10 w-fit">
        <button
          type="button"
          onClick={() => setActiveMode('station')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeMode === 'station'
              ? 'prism-gradient text-white shadow-md shadow-violet-600/20'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          Trạm Vá Lỗ Hổng ({unmasteredCount} cần vá)
        </button>
        <button
          type="button"
          onClick={() => setActiveMode('manual')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeMode === 'manual'
              ? 'prism-gradient text-white shadow-md shadow-violet-600/20'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookMarked className="w-4 h-4" />
          Ghi chú lỗi sai thủ công ({mistakes.length})
        </button>
      </div>

      {activeMode === 'station' ? (
        <div className="space-y-4">
          <div className="bento-card p-3.5 text-xs flex flex-wrap items-center justify-between gap-2 border-l-4 border-l-cyan-500">
            <span>
              <strong>Chu kỳ Leitner 1 – 3 – 7 ngày:</strong> Làm sai → ôn lại sau <code className="text-rose-500 font-bold">+1 ngày</code> • Đúng lần 1 → <code className="text-amber-500 font-bold">+3 ngày</code> • Đúng 2 lần liên tiếp → <code className="text-emerald-500 font-bold">Thành thạo (+7 ngày củng cố)</code>.
            </span>
          </div>
          <ErrorLogStation
            errorLog={errorLog}
            onAttemptReview={onAttemptErrorReview}
            onDeleteError={onDeleteErrorLogItem}
            onOpenLesson={onOpenLesson}
          />
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="bento-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-rose-500 dark:text-rose-300">
            <BookMarked className="w-4 h-4" /> Error Log & Spaced Repetition 7 ngày
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Sổ Tay Lỗi Sai
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Ghi lại câu sai kèm nhãn nguyên nhân và chìa khóa tư duy 2 dòng để không lặp lại lỗi trong phòng thi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDueOnly((d) => !d)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
            dueOnly
              ? 'tsa-gradient text-white border-transparent shadow-lg shadow-rose-500/20'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          Ôn lại câu đến hạn 7 ngày ({dueCount})
        </button>
      </div>

      {/* Form thêm lỗi sai */}
      <form onSubmit={handleSubmit} className="bento-card p-6 space-y-4">
        <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-violet-400" /> Ghi nhận lỗi sai mới
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Môn học
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Nhãn nguyên nhân
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {REASON_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Tên câu hỏi / Dạng bài
            </label>
            <input
              type="text"
              value={problemName}
              onChange={(e) => setProblemName(e.target.value)}
              placeholder="Vd: Câu 34 HSA — Tích phân hàm ẩn..."
              className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
            Chìa khóa tư duy 2 dòng
          </label>
          <textarea
            rows={2}
            value={keyTakeaway}
            onChange={(e) => setKeyTakeaway(e.target.value)}
            placeholder="Dòng 1: Bản chất sai ở đâu? — Dòng 2: Lần sau gặp dạng này làm bước nào trước?"
            className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Lưu vào Sổ tay
          </button>
        </div>
      </form>

      {/* Bộ lọc nhãn */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
          <Filter className="w-3.5 h-3.5" /> Lọc nguyên nhân:
        </span>
        <button
          type="button"
          onClick={() => setFilterReason('ALL')}
          className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
            filterReason === 'ALL'
              ? 'prism-gradient text-white border-transparent'
              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          Tất cả ({mistakes.length})
        </button>
        {REASON_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setFilterReason(tag)}
            className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
              filterReason === tag
                ? 'prism-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Danh sách lỗi sai */}
      {visibleMistakes.length === 0 ? (
        <div className="bento-card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {dueOnly
            ? 'Tuyệt vời! Không có câu nào đến hạn ôn hôm nay.'
            : 'Chưa có lỗi sai nào được ghi lại. Bạn có thể thêm trực tiếp ở trên hoặc đẩy từ bài luyện tập.'}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleMistakes.map((item) => {
            const subj = SUBJECT_MAP[item.subject];
            const isDue = (item.nextReviewDate || today) <= today;
            return (
              <div
                key={item.id}
                className="bento-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-500/15 text-slate-600 dark:text-slate-300">
                      {subj?.name || item.subject}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        REASON_STYLES[item.reason] || REASON_STYLES['Hổng gốc']
                      }`}
                    >
                      {item.reason}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      Ghi ngày: {item.date} • Ôn tiếp: {item.nextReviewDate}
                    </span>
                    {isDue && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-400">
                        Đến hạn ôn
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {item.problemName}
                  </h3>

                  {item.keyTakeaway && (
                    <div className="rounded-xl bg-violet-500/10 border border-violet-500/25 px-3.5 py-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">
                      <span className="font-bold text-violet-500 dark:text-violet-300 mr-1.5">
                        Chìa khóa 2 dòng:
                      </span>
                      {item.keyTakeaway}
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onMarkReviewed?.(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã ôn (+7 ngày)
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMistake?.(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs text-slate-400 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Xóa
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
}
