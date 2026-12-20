import { useState, useMemo } from 'react';
import { ArrowUpRight, ShieldAlert, Clock } from 'lucide-react';
import LabShell from './LabShell';
import { SUBJECT_MAP, SUBJECT_ACCENT_HEX } from '../../data/subjects';

const PRESETS = [
  { id: 'overview', label: 'Toàn cảnh Lỗ hổng của tôi' },
  { id: 'quadrant', label: 'Ma trận Tốc độ × Chính xác' },
  { id: 'pacing-90s', label: 'Chiến thuật Nhịp 90s / câu' },
];

const SUBJECT_DEFAULT_LAB = {
  toan: { labId: 'geometry-3d', preset: 'pyramid-sa', label: 'Lab 3D Oxyz' },
  vat_li: { labId: 'physics-oscillation-wave', preset: 'shm-phasor', label: 'Lab Dao động & Sóng' },
  hoa_hoc: { labId: 'chem-ph-equilibrium', preset: 'weak-acid-strong-base', label: 'Lab Chuẩn độ pH' },
  ngu_van: { labId: 'reading-split-studio', preset: 'perovskite', label: 'Lab Đọc hiểu 50/50' },
  lich_su: { labId: 'history-sync-matrix', preset: 'khang-chien-phap', label: 'Lab Lịch sử Đồng đại' },
  khtn_tsa: { labId: 'tsa-data-chart-lab', preset: 'pv-efficiency', label: 'Lab Biểu đồ TSA' },
  dia_li: { labId: 'tsa-data-chart-lab', preset: 'market-share', label: 'Lab Biểu đồ & Số liệu' },
};

export default function ErrorAutopsyPacerLab({
  initialPreset = 'overview',
  errorLog = [],
  mockHistory = [],
  onOpenLesson,
  onOpenLab,
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'overview';
  const [presetId, setPresetId] = useState(validPreset);
  const [targetSecPerQ, setTargetSecPerQ] = useState(78);

  const unmastered = useMemo(() => errorLog.filter((e) => !e.mastered), [errorLog]);

  // Aggregate real user error stats by subject
  const subjectPoints = useMemo(() => {
    const map = {};
    for (const e of errorLog) {
      const sid = e.subjectId || 'toan';
      if (!map[sid]) map[sid] = { subjId: sid, totalErr: 0, mastered: 0, wrongSum: 0, secSum: 0 };
      map[sid].totalErr += 1;
      if (e.mastered) map[sid].mastered += 1;
      map[sid].wrongSum += e.wrongCount || 1;
      map[sid].secSum += e.timeSpentSec || 85;
    }

    const entries = Object.values(map);
    if (entries.length === 0) {
      // Diagnostic baseline simulation when user has 0 errors yet so the Quadrant is still meaningful
      return [
        { subjId: 'toan', accuracy: 78, avgSec: 96, unmasteredCount: 0, simulated: true },
        { subjId: 'vat_li', accuracy: 82, avgSec: 72, unmasteredCount: 0, simulated: true },
        { subjId: 'hoa_hoc', accuracy: 74, avgSec: 65, unmasteredCount: 0, simulated: true },
        { subjId: 'ngu_van', accuracy: 86, avgSec: 84, unmasteredCount: 0, simulated: true },
        { subjId: 'khtn_tsa', accuracy: 68, avgSec: 102, unmasteredCount: 0, simulated: true },
      ];
    }

    return entries.map((item) => {
      const acc = Math.round((item.mastered / Math.max(1, item.totalErr)) * 100);
      const avgSec = Math.round(item.secSum / Math.max(1, item.totalErr));
      return {
        subjId: item.subjId,
        accuracy: acc,
        avgSec,
        unmasteredCount: item.totalErr - item.mastered,
        simulated: false,
      };
    });
  }, [errorLog]);

  const hsaTotalMin = Math.round((150 * targetSecPerQ) / 60);
  const tsaTotalMin = Math.round((100 * targetSecPerQ) / 60);

  return (
    <LabShell
      labId="error-autopsy-pacer"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={setPresetId}
      onReset={() => {
        setPresetId('overview');
        setTargetSecPerQ(78);
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={[
        'Bước 1 (Mổ xẻ nguyên nhân): Phân loại câu sai vào 4 nhóm: Hổng kiến thức, Bẫy cú pháp/đơn vị, Đọc lướt sót từ khóa, hoặc Sa lầy quá 120s.',
        'Bước 2 (Đọc Ma trận Tốc độ × Chính xác): Ưu tiên vá góc dưới-phải (Chậm & Sai nhiều) trước tiên vì đó là điểm rò rỉ điểm số lớn nhất.',
        'Bước 3 (Vòng lặp vá lỗi): Mở đúng bài học + mở Lab thực hành tương ứng để biến điểm yếu thành phản xạ tự động.',
      ]}
      liveBreakdown={
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="studio-subtle p-2.5">
              <div className="text-[10px] font-mono text-rose-700 dark:text-rose-300">LỖI CHƯA VÁ</div>
              <div className="font-mono text-lg font-extrabold tabular-nums text-rose-700 dark:text-rose-300">
                {unmastered.length} câu
              </div>
            </div>
            <div className="studio-subtle p-2.5">
              <div className="text-[10px] font-mono text-[#0284C7]">ĐỀ ĐÃ THI THỬ</div>
              <div className="font-mono text-lg font-extrabold tabular-nums text-[#0284C7]">
                {mockHistory.length} bài
              </div>
            </div>
          </div>

          <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
            <div className="flex justify-between">
              <span>Nhịp mục tiêu:</span>
              <span className="font-bold text-[var(--accent)]">{targetSecPerQ}s / câu</span>
            </div>
            <div className="flex justify-between">
              <span>Tổng giờ 150 câu HSA:</span>
              <span className={`font-bold ${hsaTotalMin <= 195 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                {hsaTotalMin} / 195 phút
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tổng giờ 100 câu TSA:</span>
              <span className={`font-bold ${tsaTotalMin <= 150 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                {tsaTotalMin} / 150 phút
              </span>
            </div>
          </div>
        </div>
      }
      trapWarning="Quy tắc sống còn phòng thi HSA (195 phút / 150 câu ≈ 78s/câu) & TSA (150 phút / 100 câu = 90s/câu): Nếu câu M3 nào suy nghĩ quá 90 giây chưa thấy hướng, BẮT BUỘC gắn cờ (phím F) bỏ qua để ăn trọn điểm M1/M2 trước!"
      microCheck={{
        question: 'Trong bài thi HSA gồm 150 câu trong 195 phút, thời gian trung bình tối đa cho mỗi câu hỏi là bao nhiêu giây?',
        options: ['60 giây', '78 giây', '90 giây', '120 giây'],
        correctIndex: 1,
        explanation: '195 phút = 11.700 giây; chia cho 150 câu được đúng 78 giây/câu.',
      }}
    >
      <div className="space-y-4">
        {/* Time-vs-Accuracy Quadrant SVG */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--text-primary)]">
              Ma trận Tốc độ (s/câu) × Tỉ lệ Thành thạo (%)
            </span>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              {errorLog.length === 0 ? 'Mẫu minh họa (chưa có câu sai nào)' : 'Đồng bộ trực tiếp từ Sổ lỗi của bạn'}
            </span>
          </div>
          <svg viewBox="0 0 540 230" className="w-full h-[225px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
            {/* 4 Quadrant Backgrounds */}
            <rect x="52" y="20" width="234" height="88" fill="rgba(5, 150, 105, 0.08)" />
            <rect x="286" y="20" width="234" height="88" fill="rgba(2, 132, 199, 0.08)" />
            <rect x="52" y="108" width="234" height="88" fill="rgba(217, 119, 6, 0.08)" />
            <rect x="286" y="108" width="234" height="88" fill="rgba(220, 38, 38, 0.09)" />

            <line x1="286" y1="20" x2="286" y2="196" stroke="var(--border)" strokeDasharray="4 4" />
            <line x1="52" y1="108" x2="520" y2="108" stroke="var(--border)" strokeDasharray="4 4" />

            <text x="62" y="36" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="#059669">NHANH &amp; CHÍNH XÁC</text>
            <text x="390" y="36" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="#0284C7">CHẮC NHƯNG CHẬM</text>
            <text x="62" y="188" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="#D97706">VỘI ẨU / DÍNH BẪY</text>
            <text x="382" y="188" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="#DC2626">ƯU TIÊN VÁ NGAY</text>

            {/* Plot subject dots */}
            {subjectPoints.map((pt) => {
              const clampedSec = Math.max(30, Math.min(130, pt.avgSec));
              const x = 52 + ((clampedSec - 30) / 100) * 468;
              const y = 196 - (Math.max(0, Math.min(100, pt.accuracy)) / 100) * 176;
              const col = SUBJECT_ACCENT_HEX[pt.subjId] || '#C2410C';
              const flipLeft = x > 390;
              return (
                <g key={pt.subjId}>
                  <circle cx={x} cy={y} r="7" fill={col} />
                  <text
                    x={flipLeft ? x - 10 : x + 10}
                    y={y + 4}
                    textAnchor={flipLeft ? 'end' : 'start'}
                    fontSize="10.5"
                    fontFamily="Plus Jakarta Sans"
                    fontWeight="700"
                    fill="var(--text-primary)"
                  >
                    {SUBJECT_MAP[pt.subjId]?.shortName || pt.subjId} ({pt.avgSec}s)
                  </text>
                </g>
              );
            })}

            <text x="245" y="218" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">
              Thời gian trung bình (30s → 130s/câu)
            </text>
          </svg>
        </div>

        {/* Pacer Slider */}
        <div className="studio-subtle p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              Mô phỏng tốc độ làm bài (giây / câu)
            </span>
            <span className="font-mono font-bold text-[var(--accent)]">{targetSecPerQ}s/câu</span>
          </div>
          <input
            type="range"
            min={45}
            max={120}
            step={1}
            value={targetSecPerQ}
            onChange={(e) => setTargetSecPerQ(Number(e.target.value))}
            className="w-full studio-slider"
          />
        </div>

        {/* Actionable Unmastered Error Queue with Deep-Links */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[var(--text-muted)]">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            Lộ trình Vá lỗi Đích danh ({unmastered.length} mục)
          </div>
          {unmastered.length === 0 ? (
            <div className="studio-subtle p-3.5 text-xs text-[var(--text-secondary)]">
              Tuyệt vời! Bạn chưa có lỗ hổng tồn đọng nào. Hãy vào <strong>Phòng Thi Thử</strong> để kiểm tra tốc độ và phát hiện điểm yếu thật.
            </div>
          ) : (
            <div className="space-y-2">
              {unmastered.slice(0, 5).map((err, idx) => {
                const labTarget = SUBJECT_DEFAULT_LAB[err.subjectId] || SUBJECT_DEFAULT_LAB.toan;
                return (
                  <div
                    key={`${err.questionId}-${idx}`}
                    className="studio-subtle p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[var(--text-primary)] truncate">
                        {SUBJECT_MAP[err.subjectId]?.name || err.subjectId} • Câu #{err.questionId}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">
                        Sai {err.wrongCount} lần • Hẹn ôn: {err.nextReviewAt}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {err.lessonId && onOpenLesson && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(err.lessonId)}
                          className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer"
                        >
                          Ôn bài <ArrowUpRight className="w-3 h-3" />
                        </button>
                      )}
                      {onOpenLab && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenLab(
                              err.linkedLabId || labTarget.labId,
                              err.linkedLabPreset || labTarget.preset
                            )
                          }
                          className="btn-primary inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer"
                        >
                          Mở {labTarget.label}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </LabShell>
  );
}
