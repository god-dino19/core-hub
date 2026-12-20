import { useState } from 'react';
import { CheckCircle2, XCircle, Search } from 'lucide-react';
import LabShell from './LabShell';

const CASES = [
  {
    id: 'missing-subject',
    label: 'Lỗi thiếu Chủ ngữ',
    prompt: 'Bấm vào cụm từ gây lỗi ngữ pháp trong câu chuẩn HSA sau:',
    tokens: [
      { id: 0, text: 'Qua tác phẩm "Vợ nhặt" của nhà văn Kim Lân,' },
      { id: 1, text: 'đã phản ánh sâu sắc' },
      { id: 2, text: 'nỗi khốn cùng và khát vọng sống của người nông dân năm 1945.' },
    ],
    errorIdx: 0,
    errorType: 'Thiếu chủ ngữ do dùng thừa quan hệ từ "Qua" ở đầu câu',
    fix: 'Bỏ từ "Qua" → Tác phẩm "Vợ nhặt" của nhà văn Kim Lân đã phản ánh sâu sắc...',
    trap: 'Cấu trúc "Qua / Với / Bằng / Trong + Cụm danh từ, đã + Vị ngữ" là bẫy thiếu chủ ngữ xuất hiện gần như MỌI ca thi HSA Phần 2!',
  },
  {
    id: 'han-viet-trap',
    label: 'Bẫy Hán Việt đồng âm',
    prompt: 'Bấm vào từ dùng SAI nghĩa Hán Việt trong câu sau:',
    tokens: [
      { id: 0, text: 'Bệnh viện vừa công bố' },
      { id: 1, text: 'quy trình chuẩn đoán' },
      { id: 2, text: 'sớm bệnh lý tim mạch bằng AI.' },
    ],
    errorIdx: 1,
    errorType: 'Dùng sai từ Hán Việt "chuẩn đoán" thay vì "chẩn đoán"',
    fix: 'Chẩn (khám, xem xét) + đoán (phán đoán) → "chẩn đoán" (KHÔNG có từ "chuẩn đoán").',
    trap: 'Các cặp Hán Việt dễ sai nhất HSA: chẩn đoán (≠ chuẩn đoán), tham quan (≠ thăm quan), xán lạn (≠ sáng lạn), bổ sung (≠ bổ xung), điểm yếu (≠ yếu điểm = điểm quan trọng).',
  },
  {
    id: 'logic-mismatch',
    label: 'Lỗi Quy chiếu & Logic',
    prompt: 'Bấm vào phần mắc lỗi logic / sắp xếp không cùng cấp loại:',
    tokens: [
      { id: 0, text: 'Vườn quốc gia bảo tồn nhiều loài quý hiếm như' },
      { id: 1, text: 'sao la, voọc chà vá, hổ Đông Dương' },
      { id: 2, text: 'và các loài động vật hoang dã khác.' },
    ],
    errorIdx: 2,
    errorType: 'Lỗi bao hàm logic (khái niệm lớn đặt ngang hàng khái niệm con)',
    fix: 'Sao la, voọc, hổ đã LÀ động vật hoang dã ⇒ sửa thành "...và nhiều loài động vật hoang dã quý hiếm khác" (tách rõ hoặc thay bằng loài cụ thể).',
    trap: 'Trong câu liệt kê A, B, C và D: nếu D bao trùm A, B, C thì mắc lỗi logic quan hệ bao hàm (rất hay gặp ở dạng Tìm câu sai HSA).',
  },
];

const HAN_VIET_PAIRS = [
  { a: 'Yếu điểm', meanA: 'Điểm quan trọng nhất (yếu = trọng yếu)', b: 'Điểm yếu', meanB: 'Nhược điểm, hạn chế' },
  { a: 'Chẩn đoán', meanA: 'Khám và kết luận bệnh (đúng chuẩn)', b: 'Chuẩn đoán', meanB: 'Sai chính tả' },
  { a: 'Bàng quan', meanA: 'Thờ ơ, đứng ngoài cuộc', b: 'Bàng quang', meanB: 'Cơ quan chứa nước tiểu (bọng đái)' },
  { a: 'Cứu cánh', meanA: 'Mục đích cuối cùng (KHÔNG phải phao cứu sinh)', b: 'Giải pháp cứu nguy', meanB: 'Cách khắc phục khẩn cấp' },
  { a: 'Tựu trung', meanA: 'Tóm lại, quy về một mối (đúng)', b: 'Tựu chung', meanB: 'Sai chính tả' },
  { a: 'Vô hình trung', meanA: 'Không cố ý nhưng lại thành ra thế (đúng)', b: 'Vô hình chung', meanB: 'Sai chính tả' },
];

export default function LanguageErrorSurgeonLab({
  initialPreset = 'missing-subject',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = CASES.some((c) => c.id === initialPreset) ? initialPreset : 'missing-subject';
  const [caseId, setCaseId] = useState(validPreset);
  const [picked, setPicked] = useState(null);
  const [hvQuery, setHvQuery] = useState('');

  const cur = CASES.find((c) => c.id === caseId) || CASES[0];
  const strip = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  const qNorm = strip(hvQuery.trim());
  const filteredHv = HAN_VIET_PAIRS.filter(
    (p) => !qNorm || strip(`${p.a} ${p.b} ${p.meanA} ${p.meanB}`).includes(qNorm)
  );

  return (
    <LabShell
      labId="language-error-surgeon"
      presets={CASES.map((c) => ({ id: c.id, label: c.label }))}
      activePresetId={caseId}
      onSelectPreset={(id) => {
        setCaseId(id);
        setPicked(null);
      }}
      onReset={() => {
        setPicked(null);
        setHvQuery('');
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={[
        'Bước 1 (Tách nòng cốt C–V trong 3 giây): Xóa tạm trạng ngữ mở đầu ("Qua...", "Với...", "Khi...") xem câu còn Chủ ngữ không.',
        'Bước 2 (Kiểm tra quy chiếu & bao hàm): Soi các phép liệt kê và đại từ thay thế.',
        'Bước 3 (Rà từ Hán Việt): Chú ý yếu điểm, cứu cánh, chẩn đoán, tựu trung, vô hình trung.',
      ]}
      liveBreakdown={
        <div className="space-y-2.5">
          <div className="font-bold text-[var(--text-primary)]">Kết quả Chẩn đoán X-Quang Câu</div>
          {picked === null ? (
            <p className="text-xs text-[var(--text-muted)]">
              Hãy bấm vào cụm từ chứa lỗi sai trong câu ở khung bên trái để kiểm tra phản xạ 3 giây.
            </p>
          ) : (
            <div
              className={`rounded-lg p-3 text-xs space-y-1.5 border ${
                picked === cur.errorIdx
                  ? 'bg-emerald-500/10 border-emerald-600/35 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-500/10 border-rose-600/35 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                {picked === cur.errorIdx ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Bắt đúng lỗi!
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" /> Chưa đúng vị trí lỗi
                  </>
                )}
              </div>
              <div>
                <strong>Bản chất:</strong> {cur.errorType}
              </div>
              <div>
                <strong>Cách sửa:</strong> {cur.fix}
              </div>
            </div>
          )}
        </div>
      }
      trapWarning={cur.trap}
      microCheck={{
        question: 'Trong tiếng Việt chuẩn, từ "cứu cánh" mang nghĩa chính xác nào sau đây?',
        options: [
          'Phương án giúp thoát khỏi nguy hiểm',
          'Mục đích cuối cùng cần đạt tới',
          'Sự giúp đỡ kịp thời lúc khó khăn',
          'Cánh tay đắc lực hỗ trợ công việc',
        ],
        correctIndex: 1,
        explanation: 'Trong Hán Việt, "cứu" là cùng tận/cuối cùng, "cánh" là kết thúc ⇒ "cứu cánh" nghĩa là MỤC ĐÍCH CUỐI CÙNG (rất hay bị dùng nhầm thành "phao cứu sinh").',
      }}
    >
      <div className="space-y-5">
        {/* Interactive Click-to-Diagnose Sentence */}
        <div className="space-y-2.5">
          <div className="text-xs font-mono font-bold text-[var(--accent)] uppercase">
            {cur.prompt}
          </div>
          <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] flex flex-wrap gap-2 leading-loose">
            {cur.tokens.map((tk) => {
              const isPicked = picked === tk.id;
              const isErr = tk.id === cur.errorIdx;
              let cls =
                'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]';
              if (picked !== null) {
                if (isErr) cls = 'border-emerald-600 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-bold';
                else if (isPicked) cls = 'border-rose-600 bg-rose-500/15 text-rose-800 dark:text-rose-200';
              }
              return (
                <button
                  key={tk.id}
                  type="button"
                  onClick={() => setPicked(tk.id)}
                  className={`px-3 py-1.5 rounded-lg border text-sm text-left transition cursor-pointer ${cls}`}
                >
                  {tk.text}
                </button>
              );
            })}
          </div>
        </div>

        {/* Searchable Hán-Việt Trap Matrix */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase text-[var(--text-muted)]">
              Từ điển Cặp Hán Việt hay bẫy HSA
            </span>
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={hvQuery}
                onChange={(e) => setHvQuery(e.target.value)}
                placeholder="Tra cứu (vd: yếu điểm, cứu cánh)..."
                className="w-full pl-8 pr-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] text-xs"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            {filteredHv.map((pair, idx) => (
              <div key={idx} className="studio-subtle p-3 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2 font-bold">
                  <span className="text-emerald-700 dark:text-emerald-300">{pair.a}</span>
                  <span className="text-[var(--text-muted)]">≠</span>
                  <span className="text-rose-700 dark:text-rose-300">{pair.b}</span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  • <strong>{pair.a}:</strong> {pair.meanA}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  • <strong>{pair.b}:</strong> {pair.meanB}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </LabShell>
  );
}
