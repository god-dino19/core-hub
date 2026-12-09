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
} from 'lucide-react';

const LESSON_JSON_SCHEMA = `{
  "id": "toan-12-khao-sat-ham-so",
  "title": "Khảo sát & Cực trị hàm số",
  "subject": "toan",        // toan | vat_li | hoa_hoc | lich_su | ngu_van | khtn_tsa
  "grade": "12",            // "10" | "11" | "12"
  "scope": "BOTH",          // "BOTH" | "HSA_ONLY" | "TSA_ONLY"
  "estimatedMinutes": 20,
  "tags": ["Giải tích", "Hàm số"],
  "essence3Min": "Giải thích bản chất trực quan bằng Markdown + $LaTeX$...",
  "coreFormulas": [
    { "label": "Điều kiện cực trị", "latex": "f'(x_0) = 0", "note": "Đổi dấu qua x_0" }
  ],
  "hsaStream": {
    "focus": "Trọng tâm HSA...",
    "tips": ["Mẹo bấm máy..."],
    "miniExample": "Ví dụ nhanh..."
  },
  "tsaStream": {
    "focus": "Trọng tâm TSA...",
    "tips": ["Đọc đồ thị..."],
    "miniExample": "Ví dụ TSA..."
  },
  "practice": [
    {
      "id": "q1",
      "question": "Câu hỏi...",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0,
      "explanation": "Giải thích..."
    }
  ]
}`;

export default function Settings({
  examDates,
  onSetExamDates,
  onExportData,
  onImportData,
  onResetData,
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
      <div className="bento-card p-6 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-violet-500 dark:text-violet-300">
          <SettingsIcon className="w-4 h-4" /> Quản lý hệ thống & Dữ liệu
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Cài đặt Core-Hub
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Sao lưu tiến độ học tập, tùy chỉnh ngày thi mục tiêu và xem chuẩn JSON để nạp thêm chuyên đề sau này.
        </p>
      </div>

      {/* Ngày thi mục tiêu */}
      <section className="bento-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <CalendarClock className="w-4 h-4 text-cyan-400" /> Chỉnh ngày thi mục tiêu (Đếm ngược Header & Hero)
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              TSA 2027 (ĐHBK Hà Nội — Chính thức)
            </label>
            <input
              type="date"
              value={examDates?.tsaDate || '2027-03-20'}
              onChange={(e) => onSetExamDates?.({ tsaDate: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[
                { label: 'Đợt 1 (16/01)', date: '2027-01-16' },
                { label: 'Đợt 2 (20/03)', date: '2027-03-20' },
                { label: 'Đợt 3 (22/05)', date: '2027-05-22' },
              ].map((p) => (
                <button
                  key={p.date}
                  type="button"
                  onClick={() => onSetExamDates?.({ tsaDate: p.date })}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono border transition cursor-pointer ${
                    examDates?.tsaDate === p.date
                      ? 'tsa-gradient text-white border-transparent'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              HSA 2027 (ĐHQGHN — Dự kiến theo chu kỳ)
            </label>
            <input
              type="date"
              value={examDates?.hsaDate || '2027-04-03'}
              onChange={(e) => onSetExamDates?.({ hsaDate: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[
                { label: 'Đợt 1 (~06/03)', date: '2027-03-06' },
                { label: 'Đợt 2 (~20/03)', date: '2027-03-20' },
                { label: 'Đợt 3 (~03/04)', date: '2027-04-03' },
              ].map((p) => (
                <button
                  key={p.date}
                  type="button"
                  onClick={() => onSetExamDates?.({ hsaDate: p.date })}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono border transition cursor-pointer ${
                    examDates?.hsaDate === p.date
                      ? 'hsa-gradient text-white border-transparent'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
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
      <section className="bento-card p-6 space-y-4">
        <div className="text-sm font-bold text-slate-900 dark:text-white">
          Sao lưu & Khôi phục dữ liệu (LocalStorage)
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" /> Xuất core-hub-backup.json
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 text-xs font-bold cursor-pointer"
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-500 dark:text-rose-300 text-xs font-bold cursor-pointer ml-auto"
            >
              <RotateCcw className="w-4 h-4" /> Đặt lại toàn bộ tiến độ
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => {
                  onResetData?.();
                  setConfirmReset(false);
                  setStatusMsg({ type: 'ok', text: 'Đã đặt lại toàn bộ dữ liệu về mặc định.' });
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Xác nhận xóa sạch
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
            </div>
          )}
        </div>

        {statusMsg && (
          <div
            className={`rounded-xl p-3 text-xs font-semibold flex items-center gap-2 border ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300'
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

      {/* Hướng dẫn cấu trúc JSON bài học */}
      <section className="bento-card p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <FileCode2 className="w-4 h-4 text-violet-400" /> Chuẩn file dữ liệu bài học (Nạp vào <code className="text-violet-400">src/data/lessons/*.json</code>)
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Hệ thống tự động quét tất cả file <code>.json</code> trong thư mục <code>src/data/lessons/</code>. Khi thêm bài mới theo cấu trúc 4 khối dưới đây, mọi thống kê & bộ lọc tự động cập nhật:
        </p>
        <pre className="rounded-2xl border border-white/10 bg-slate-950 text-slate-200 p-4 font-mono text-xs overflow-x-auto leading-relaxed">
          {LESSON_JSON_SCHEMA}
        </pre>
      </section>
    </div>
  );
}
