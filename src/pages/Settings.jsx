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
import {
  TSA_2027_SESSIONS,
  HSA_2027_SESSIONS,
  DEFAULT_TSA_DATE,
  DEFAULT_HSA_DATE,
  EXAM_META_2027,
  HSA_MIN_GAP_DAYS,
  findHsaSession,
  formatShortDateVi,
  calcDaysLeft,
  getSignedDaysBetween,
} from '../data/examSessions';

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
  const [hsaAutoClearNote, setHsaAutoClearNote] = useState('');

  const tsaDateVal = examDates?.tsaDate || DEFAULT_TSA_DATE;
  const hsaDateVal = examDates?.hsaDate || DEFAULT_HSA_DATE;

  const handleChangePrimaryHsaDate = (nextDate) => {
    const prevSecond = examDates?.hsaDate2 || '';
    if (prevSecond) {
      const signedGap = getSignedDaysBetween(nextDate, prevSecond);
      if (signedGap !== null && signedGap < HSA_MIN_GAP_DAYS) {
        const secondObj = findHsaSession(prevSecond);
        const secondLabel = secondObj ? secondObj.code : formatShortDateVi(prevSecond);
        setHsaAutoClearNote(
          signedGap < 0
            ? `Đã tự bỏ Lượt 2 (${secondLabel}) vì diễn ra trước Lượt 1 vừa chọn.`
            : `Đã tự bỏ Lượt 2 (${secondLabel}) vì chỉ cách Lượt 1 ${signedGap} ngày (< ${HSA_MIN_GAP_DAYS} ngày).`
        );
        onSetExamDates?.({ hsaDate: nextDate, hsaDate2: '' });
        return;
      }
    }
    setHsaAutoClearNote('');
    onSetExamDates?.({ hsaDate: nextDate });
  };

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

      {/* Chọn đợt thi & Ngày thi mục tiêu TSA / HSA 2027 */}
      <section className="studio-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
            <CalendarClock className="w-4 h-4 text-[var(--accent)]" />
            Chọn đợt thi &amp; Ngày thi mục tiêu (TSA × HSA 2027)
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            Đồng bộ đếm ngược trên Trang chủ &amp; Thanh điều hướng
          </span>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* Cột TSA 2027 */}
          <div className="studio-subtle p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-display font-extrabold text-[#9F1239] dark:text-rose-300">
                  {EXAM_META_2027.tsa.shortTitle}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">
                  {EXAM_META_2027.tsa.summary}
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-rose-500/15 text-[#9F1239] dark:text-rose-300 font-mono text-xs font-bold tabular-nums">
                Còn {calcDaysLeft(tsaDateVal)} ngày
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                Chọn đợt thi TSA chính (Đếm ngược):
              </div>
              <div className="grid gap-1.5">
                {TSA_2027_SESSIONS.map((s) => {
                  const active = tsaDateVal === s.date;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        onSetExamDates?.({
                          tsaDate: s.date,
                          ...(examDates?.tsaDate2 === s.date ? { tsaDate2: '' } : {}),
                        })
                      }
                      className={`w-full px-3 py-2 rounded-lg border text-left flex flex-wrap items-center justify-between gap-2 transition cursor-pointer ${
                        active
                          ? 'bg-[var(--accent)] text-white border-transparent font-bold'
                          : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <span className="text-xs font-mono font-bold">
                        {s.code} • {s.dateRange}
                      </span>
                      <span
                        className={`text-[11px] ${
                          active ? 'text-white/90' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {s.regNote}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                Đợt TSA dự phòng (tùy chọn):
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onSetExamDates?.({ tsaDate2: '' })}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono border transition cursor-pointer ${
                    !examDates?.tsaDate2
                      ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] border-transparent font-bold'
                      : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  Không chọn
                </button>
                {TSA_2027_SESSIONS.map((s) => {
                  const isPrimary = tsaDateVal === s.date;
                  const active2 = examDates?.tsaDate2 === s.date;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={isPrimary}
                      onClick={() => onSetExamDates?.({ tsaDate2: s.date })}
                      className={`px-2.5 py-1 rounded text-[11px] font-mono border transition ${
                        isPrimary
                          ? 'opacity-40 cursor-not-allowed border-[var(--border)] text-[var(--text-muted)]'
                          : active2
                            ? 'bg-[#9F1239] text-white border-transparent font-bold cursor-pointer'
                            : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer'
                      }`}
                    >
                      {s.shortOption}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1 space-y-1">
              <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                Hoặc tự nhập ngày thi TSA khác (VD mùa 2028):
              </label>
              <input
                type="date"
                value={tsaDateVal}
                onChange={(e) =>
                  onSetExamDates?.({
                    tsaDate: e.target.value,
                    ...(examDates?.tsaDate2 === e.target.value ? { tsaDate2: '' } : {}),
                  })
                }
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>

          {/* Cột HSA 2027 */}
          <div className="studio-subtle p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-display font-extrabold text-[#0284C7] dark:text-sky-300">
                  {EXAM_META_2027.hsa.shortTitle}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">
                  {EXAM_META_2027.hsa.summary}
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-sky-500/15 text-[#0284C7] dark:text-sky-300 font-mono text-xs font-bold tabular-nums">
                Còn {calcDaysLeft(hsaDateVal)} ngày
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                Lượt 1 — Chọn đợt thi HSA chính (Đếm ngược):
              </div>
              <div className="grid sm:grid-cols-2 gap-1.5">
                {HSA_2027_SESSIONS.map((s) => {
                  const active = hsaDateVal === s.date;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleChangePrimaryHsaDate(s.date)}
                      className={`px-3 py-2 rounded-lg border text-left transition cursor-pointer ${
                        active
                          ? 'bg-[#0284C7] text-white border-transparent font-bold'
                          : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-primary)] hover:border-[#0284C7]'
                      }`}
                    >
                      <div className="text-xs font-mono font-bold">{s.code}</div>
                      <div
                        className={`text-[11px] font-mono ${
                          active ? 'text-white/90' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {s.dateRange}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                Lượt 2 HSA (Tối đa 02 lượt/năm • Bắt buộc cách Lượt 1 ≥ 28 ngày):
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setHsaAutoClearNote('');
                    onSetExamDates?.({ hsaDate2: '' });
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono border transition cursor-pointer ${
                    !examDates?.hsaDate2
                      ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] border-transparent font-bold'
                      : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  Chỉ 1 lượt
                </button>
                {HSA_2027_SESSIONS.map((s) => {
                  const gap = getSignedDaysBetween(hsaDateVal, s.date);
                  const invalid = gap === null || gap < HSA_MIN_GAP_DAYS;
                  const isEdge28 = gap === HSA_MIN_GAP_DAYS;
                  const active2 = examDates?.hsaDate2 === s.date;
                  const titleText =
                    gap === null
                      ? 'Ngày không hợp lệ'
                      : gap === 0
                        ? 'Trùng với Lượt 1'
                        : gap < 0
                          ? `Diễn ra trước Lượt 1 (${gap} ngày) — vui lòng chọn đợt sau`
                          : gap < HSA_MIN_GAP_DAYS
                            ? `Cách Lượt 1 ${gap} ngày (< ${HSA_MIN_GAP_DAYS} ngày — không đủ điều kiện đăng ký 2 đợt)`
                            : isEdge28
                              ? 'Cách ngày đầu–đầu đúng 28 ngày (lưu ý: CN Lượt 1 → T7 Lượt 2 chỉ còn 27 ngày)'
                              : `Cách Lượt 1 ${gap} ngày (hợp lệ ≥ ${HSA_MIN_GAP_DAYS} ngày)`;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={invalid}
                      title={titleText}
                      onClick={() => {
                        setHsaAutoClearNote('');
                        onSetExamDates?.({ hsaDate2: s.date });
                      }}
                      className={`px-2.5 py-1 rounded text-[11px] font-mono border transition ${
                        invalid
                          ? 'opacity-40 cursor-not-allowed border-[var(--border)] text-[var(--text-muted)] line-through'
                          : active2
                            ? 'bg-[#0284C7] text-white border-transparent font-bold cursor-pointer'
                            : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[#0284C7] cursor-pointer'
                      }`}
                    >
                      {s.code} ({s.dateRange.slice(0, 8)})
                    </button>
                  );
                })}
              </div>

              {hsaAutoClearNote && !examDates?.hsaDate2 && (
                <div className="rounded-lg px-3 py-2 text-[11px] font-mono border bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300">
                  ℹ {hsaAutoClearNote}
                </div>
              )}

              {examDates?.hsaDate2 && (() => {
                const gap = getSignedDaysBetween(hsaDateVal, examDates.hsaDate2);
                const valid = gap !== null && gap >= HSA_MIN_GAP_DAYS;
                const isEdge28 = gap === HSA_MIN_GAP_DAYS;
                return (
                  <div
                    className={`rounded-lg px-3 py-2 text-[11px] font-mono border space-y-1 ${
                      valid
                        ? isEdge28
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
                          : 'bg-emerald-500/10 border-emerald-600/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {valid
                          ? isEdge28
                            ? `⚠ Sát biên: 2 đợt HSA cách ngày đầu–đầu đúng ${gap} ngày.`
                            : `✓ Hợp lệ: 2 đợt HSA cách nhau ${gap} ngày (đạt chuẩn ≥ ${HSA_MIN_GAP_DAYS} ngày).`
                          : gap !== null && gap < 0
                            ? '⚠ Chưa hợp lệ: Lượt 2 diễn ra trước Lượt 1.'
                            : `⚠ Chưa hợp lệ: 2 đợt HSA chỉ cách nhau ${gap ?? '?'} ngày (tối thiểu ${HSA_MIN_GAP_DAYS} ngày).`}
                      </span>
                      {!valid && (
                        <button
                          type="button"
                          onClick={() => onSetExamDates?.({ hsaDate2: '' })}
                          className="underline font-bold shrink-0 cursor-pointer"
                        >
                          Bỏ Lượt 2
                        </button>
                      )}
                    </div>
                    {isEdge28 && (
                      <div className="text-[10px] leading-snug opacity-90">
                        Lưu ý: nếu thi ngày thứ 2 (Chủ Nhật) của Lượt 1 và ngày đầu (Thứ Bảy) của Lượt 2 thì khoảng cách thực tế chỉ còn 27 ngày — hãy chọn cùng ngày trong tuần hoặc lùi sang đợt sau để đủ ≥ 28 ngày.
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="pt-1 space-y-1">
              <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                Hoặc tự nhập ngày thi HSA khác (VD mùa 2028):
              </label>
              <input
                type="date"
                value={hsaDateVal}
                onChange={(e) => handleChangePrimaryHsaDate(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
              />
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
