import { useRef, useState } from 'react';
import {
  Settings as SettingsIcon,
  Download,
  Upload,
  RotateCcw,
  CalendarClock,
  FileCode2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';

const LESSON_JSON_SCHEMA = `{
  "id": "toan-12-khao-sat-ham-so",
  "title": "Khảo sát & Cực trị hàm số",
  "subject": "toan",        // toan | vat_li | hoa_hoc | lich_su | dia_li | ngu_van | khtn_tsa
  "grade": "12",            // "10" | "11" | "12"
  "scope": "BOTH",          // "BOTH" | "HSA_ONLY" | "TSA_ONLY"
  "estimatedMinutes": 20,
  "tags": ["Giải tích", "Hàm số"],
  "essence3Min": "Giải thích bản chất trực quan bằng Markdown + $LaTeX$...",
  "coreFormulas": [
    { "label": "Điều kiện cực trị", "latex": "f'(x_0) = 0", "note": "Đổi dấu qua x_0" }
  ],
  "hsaStream": { "focus": "...", "tips": ["..."], "miniExample": "..." },
  "tsaStream": { "focus": "...", "tips": ["..."], "miniExample": "..." },
  "practice": [
    { "id": "q1", "question": "...", "options": ["A","B","C","D"], "correctIndex": 0, "explanation": "..." }
  ]
}`;

export default function Settings({
  examDates,
  onSetExamDates,
  onExportData,
  onImportData,
  onResetData,
  auditBadgeEnabled = false,
  onToggleAuditBadge,
  auditStats = { lessons: 166, labs: 19, katexWarnings: 0 },
}) {
  const fileRef = useRef(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImportData?.(file);
      setStatusMsg({ type: 'ok', text: 'Đã khôi phục dữ liệu từ file sao lưu thành công!' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err?.message || 'Không thể nhập file JSON.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="studio-card p-6 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
          <SettingsIcon className="w-4 h-4" /> Quản lý hệ thống &amp; Dữ liệu
        </div>
        <h1 className="text-2xl font-display font-extrabold text-[var(--text-primary)]">
          Cài đặt CoreHub v2
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Sao lưu tiến độ học tập, tùy chỉnh ngày thi mục tiêu và bật/tắt huy hiệu kiểm tra dữ liệu.
        </p>
      </div>

      {/* Dev/Audit Badge Toggle */}
      <section className="studio-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Huy hiệu Kiểm tra Dữ liệu (Dev / Audit Badge)
          </div>
          <p className="text-xs text-[var(--text-secondary)] tabular-nums">
            Hiển thị ở chân thanh bên trái: <strong>{auditStats.lessons}</strong> bài học •{' '}
            <strong>{auditStats.labs}</strong> phòng lab •{' '}
            <strong>{auditStats.katexWarnings}</strong> lưu ý KaTeX ở bài hiện tại.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={auditBadgeEnabled}
          onClick={onToggleAuditBadge}
          className={`px-4 py-2 rounded-lg text-xs font-bold border transition cursor-pointer shrink-0 ${
            auditBadgeEnabled
              ? 'bg-emerald-600 text-white border-transparent'
              : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
          }`}
        >
          {auditBadgeEnabled ? 'Đang bật' : 'Đang tắt'}
        </button>
      </section>

      {/* Ngày thi mục tiêu */}
      <section className="studio-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
          <CalendarClock className="w-4 h-4 text-[var(--accent)]" /> Ngày thi mục tiêu (Đếm ngược)
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              TSA 2027 (ĐHBK Hà Nội)
            </label>
            <input
              type="date"
              value={examDates?.tsaDate || '2027-03-20'}
              onChange={(e) => onSetExamDates?.({ tsaDate: e.target.value })}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Đợt 1 (16/01)', date: '2027-01-16' },
                { label: 'Đợt 2 (20/03)', date: '2027-03-20' },
                { label: 'Đợt 3 (22/05)', date: '2027-05-22' },
              ].map((p) => (
                <button
                  key={p.date}
                  type="button"
                  onClick={() => onSetExamDates?.({ tsaDate: p.date })}
                  className={`px-2 py-1 rounded text-[11px] font-mono border transition cursor-pointer ${
                    examDates?.tsaDate === p.date
                      ? 'bg-[var(--accent)] text-white dark:text-[#0B0F17] border-transparent'
                      : 'border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              HSA 2027 (ĐHQGHN)
            </label>
            <input
              type="date"
              value={examDates?.hsaDate || '2027-04-03'}
              onChange={(e) => onSetExamDates?.({ hsaDate: e.target.value })}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Đợt 1 (~06/03)', date: '2027-03-06' },
                { label: 'Đợt 2 (~20/03)', date: '2027-03-20' },
                { label: 'Đợt 3 (~03/04)', date: '2027-04-03' },
              ].map((p) => (
                <button
                  key={p.date}
                  type="button"
                  onClick={() => onSetExamDates?.({ hsaDate: p.date })}
                  className={`px-2 py-1 rounded text-[11px] font-mono border transition cursor-pointer ${
                    examDates?.hsaDate === p.date
                      ? 'bg-[var(--accent)] text-white dark:text-[#0B0F17] border-transparent'
                      : 'border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Backup JSON & Reset */}
      <section className="studio-card p-6 space-y-4">
        <div className="text-sm font-display font-bold text-[var(--text-primary)]">
          Sao lưu &amp; Khôi phục dữ liệu (LocalStorage)
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportData}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs cursor-pointer"
          >
            <Download className="w-4 h-4" /> Xuất core-hub-backup.json
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs cursor-pointer"
          >
            <Upload className="w-4 h-4" /> Nhập file sao lưu (.json)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer sm:ml-auto"
            >
              <RotateCcw className="w-4 h-4" /> Đặt lại toàn bộ tiến độ
            </button>
          ) : (
            <div className="flex items-center gap-2 sm:ml-auto">
              <button
                type="button"
                onClick={() => {
                  onResetData?.();
                  setConfirmReset(false);
                  setStatusMsg({ type: 'ok', text: 'Đã đặt lại toàn bộ dữ liệu về mặc định.' });
                }}
                className="px-3.5 py-2 rounded-lg bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Xác nhận xóa sạch
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn-secondary px-3 py-2 rounded-lg text-xs cursor-pointer"
              >
                Hủy
              </button>
            </div>
          )}
        </div>

        {statusMsg && (
          <div
            className={`rounded-lg p-3 text-xs font-semibold flex items-center gap-2 border ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-600/35 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-600/35 text-rose-700 dark:text-rose-300'
            }`}
          >
            {statusMsg.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
            {statusMsg.text}
          </div>
        )}
      </section>

      {/* Schema Guide */}
      <section className="studio-card p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
          <FileCode2 className="w-4 h-4 text-[var(--accent)]" /> Chuẩn file dữ liệu bài học (
          <code className="font-mono text-xs text-[var(--accent)]">src/data/lessons/*.json</code>)
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Toàn bộ 166 tệp JSON bài học gốc được bảo toàn nguyên vẹn và tự động làm sạch khi hiển thị qua{' '}
          <code className="font-mono">contentSanitizer.ts</code>.
        </p>
        <pre className="rounded-lg border border-[var(--border)] bg-[#0B0F17] text-[#CBD5E1] p-4 font-mono text-xs overflow-x-auto leading-relaxed">
          {LESSON_JSON_SCHEMA}
        </pre>
      </section>
    </div>
  );
}
