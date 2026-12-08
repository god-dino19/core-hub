import { useState, useEffect } from 'react';
import { ScanLine, EyeOff, Eye, Timer, CheckCircle2, XCircle, RotateCcw, Zap } from 'lucide-react';

const SENTENCE_CASES = [
  {
    id: 1,
    adverbialPrefix: 'Qua báo cáo khảo sát của nhóm,',
    restOfSentence: 'đã cho thấy mức độ quan tâm ngày càng cao của học sinh đối với trí tuệ nhân tạo.',
    errorType: 'Thiếu Chủ ngữ (do thừa giới từ đầu câu)',
    explanation:
      'Khi che cụm "Qua báo cáo khảo sát của nhóm,", phần còn lại mở đầu bằng động từ "đã cho thấy..." mà không có danh từ chủ thể nào đứng trước.',
    fixed: 'Báo cáo khảo sát của nhóm đã cho thấy mức độ quan tâm ngày càng cao của học sinh đối với trí tuệ nhân tạo.',
  },
  {
    id: 2,
    adverbialPrefix: 'Với tấm lòng nhân đạo bao la của Nguyễn Du,',
    restOfSentence: 'đã xót thương sâu sắc cho số phận tài hoa bạc mệnh của nàng Kiều.',
    errorType: 'Chập cấu trúc & Thiếu Chủ ngữ',
    explanation:
      'Chủ thể "Nguyễn Du" bị nhốt trong cụm giới từ "Với tấm lòng nhân đạo... của Nguyễn Du", khiến câu bị cụt Chủ ngữ thực hiện hành động "đã xót thương".',
    fixed: 'Với tấm lòng nhân đạo bao la, Nguyễn Du đã xót thương sâu sắc cho số phận nàng Kiều.',
  },
  {
    id: 3,
    adverbialPrefix: 'Những bức ảnh về làng nghề truyền thống',
    restOfSentence: 'mà nhóm học sinh đã chụp trong chuyến khảo sát thực tế cuối tuần qua.',
    errorType: 'Thiếu Vị ngữ',
    explanation:
      'Cả câu thực chất chỉ là một Cụm danh từ dài có phần phụ chú "mà nhóm học sinh đã chụp...", thiếu hẳn Vị ngữ chính thông báo sự việc xảy ra với "Những bức ảnh".',
    fixed: 'Những bức ảnh về làng nghề truyền thống mà nhóm học sinh đã chụp được trưng bày tại thư viện trường.',
  },
  {
    id: 4,
    adverbialPrefix: 'Ở châu Úc,',
    restOfSentence: 'diện tích trồng ngô giảm một nửa nhưng năng suất lại tăng gấp đôi, nên tổng sản lượng nhờ thế tăng gần gấp đôi.',
    errorType: 'Sai logic định lượng (Toán học)',
    explanation:
      'Sản lượng = Diện tích × Năng suất. Khi diện tích giảm 1/2 và năng suất tăng 2 lần thì (1/2) × 2 = 1 — tổng sản lượng giữ nguyên, không thể tăng gần gấp đôi!',
    fixed: 'Ở châu Úc, diện tích trồng ngô giảm một nửa nhưng năng suất tăng gấp đôi, nên tổng sản lượng vẫn giữ nguyên.',
  },
  {
    id: 5,
    adverbialPrefix: 'Khi Nam gặp Hùng ở thư viện trường,',
    restOfSentence: 'cậu ấy đang ôm một chồng sách dày cộp trên tay.',
    errorType: 'Mơ hồ quy chiếu đại từ',
    explanation:
      'Vế trước có hai đối tượng cùng giới/ngôi là "Nam" và "Hùng", nên đại từ "cậu ấy" ở vế sau gây mơ hồ không rõ đang chỉ Nam hay Hùng.',
    fixed: 'Khi Nam gặp Hùng ở thư viện trường, Hùng đang ôm một chồng sách dày cộp trên tay.',
  },
  {
    id: 6,
    adverbialPrefix: 'Tôi rất băn khoăn,',
    restOfSentence: 'nửa muốn về, nửa muốn ở lại, nửa lại muốn đi luôn.',
    errorType: 'Sai logic định lượng (Toán học)',
    explanation:
      'Một chỉnh thể tối đa chỉ có hai "nửa" (1/2 + 1/2 = 1). Dùng 3 từ "nửa" tạo thành tổng 3/2 > 1 là phi logic.',
    fixed: 'Tôi rất băn khoăn, vừa muốn về, vừa muốn ở lại, lại vừa muốn đi luôn.',
  },
  {
    id: 7,
    adverbialPrefix: 'Bằng những trải nghiệm thực tế phong phú của bản thân,',
    restOfSentence: 'đã giúp cô vượt qua giai đoạn khó khăn nhất khi mới khởi nghiệp.',
    errorType: 'Thiếu Chủ ngữ (do thừa giới từ đầu câu)',
    explanation:
      'Mở đầu bằng giới từ "Bằng..." biến toàn bộ cụm danh từ thành Trạng ngữ, để lại động từ "đã giúp" đứng trơ trọi thiếu Chủ ngữ.',
    fixed: 'Những trải nghiệm thực tế phong phú của bản thân đã giúp cô vượt qua giai đoạn khó khăn nhất.',
  },
];

const ERROR_OPTIONS = [
  'Thiếu Chủ ngữ (do thừa giới từ đầu câu)',
  'Thiếu Vị ngữ',
  'Chập cấu trúc & Thiếu Chủ ngữ',
  'Sai logic định lượng (Toán học)',
  'Mơ hồ quy chiếu đại từ',
];

/**
 * Máy X-Quang Bắt Lỗi Câu 3 Giây (lit-sentence-xray):
 * - Nút "Che Trạng ngữ" làm mờ phần giới từ đầu câu để lộ ngay lỗi cụt Chủ ngữ
 * - Chế độ luyện phản xạ bấm giờ 20 giây/câu chuẩn HSA
 */
export default function LitSentenceXrayTool() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [hidePrefix, setHidePrefix] = useState(false);
  const [selectedError, setSelectedError] = useState(null);
  const [checked, setChecked] = useState(false);
  const [reflexMode, setReflexMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [score, setScore] = useState(0);

  const current = SENTENCE_CASES[caseIdx];

  useEffect(() => {
    if (!reflexMode || checked || secondsLeft <= 0) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [reflexMode, checked, secondsLeft]);

  const handleSelect = (opt) => {
    if (checked) return;
    setSelectedError(opt);
    setChecked(true);
    if (opt === current.errorType) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    setCaseIdx((i) => (i + 1) % SENTENCE_CASES.length);
    setHidePrefix(false);
    setSelectedError(null);
    setChecked(false);
    setSecondsLeft(20);
  };

  const handleToggleReflex = () => {
    setReflexMode((r) => !r);
    setSecondsLeft(20);
    setSelectedError(null);
    setChecked(false);
    setScore(0);
  };

  const isCorrect = selectedError === current.errorType;

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-pink-500/15 text-pink-600 dark:text-pink-300 text-xs font-mono font-bold">
            Câu {caseIdx + 1} / {SENTENCE_CASES.length}
          </span>
          <button
            type="button"
            onClick={() => setHidePrefix((h) => !h)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              hidePrefix
                ? 'bg-violet-500 text-white border-violet-500'
                : 'border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300'
            }`}
          >
            {hidePrefix ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {hidePrefix ? 'Hiện lại Trạng ngữ' : 'Che Trạng ngữ (Mẹo 3 giây)'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleReflex}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              reflexMode
                ? 'hsa-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {reflexMode ? `Phản xạ 20s • Điểm: ${score}` : 'Bật chế độ Phản xạ 20s/câu'}
          </button>
          {reflexMode && (
            <span
              className={`px-3 py-1 rounded-xl font-mono text-xs font-extrabold inline-flex items-center gap-1 ${
                secondsLeft <= 5
                  ? 'bg-rose-500/20 text-rose-500 border border-rose-500/40'
                  : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30'
              }`}
            >
              <Timer className="w-3.5 h-3.5" /> {secondsLeft}s
            </span>
          )}
        </div>
      </div>

      {/* Sentence X-Ray Box */}
      <div className="rounded-2xl border border-pink-500/30 bg-slate-900 p-5 space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-pink-400">
          <ScanLine className="w-3.5 h-3.5" /> Chụp X-Quang cấu trúc câu
        </div>
        <p className="text-base sm:text-lg leading-relaxed font-medium text-white">
          <span
            className={`transition-all duration-300 rounded px-1 ${
              hidePrefix
                ? 'bg-slate-800 text-slate-700 blur-[3px] select-none'
                : 'bg-amber-500/20 text-amber-200'
            }`}
          >
            {current.adverbialPrefix}
          </span>{' '}
          <span className={hidePrefix ? 'text-cyan-300 font-bold underline decoration-rose-400/70' : 'text-slate-100'}>
            {current.restOfSentence}
          </span>
        </p>
        {hidePrefix && (
          <p className="text-xs text-amber-300/90 font-mono">
            → Phần tô sáng còn lại: kiểm tra xem từ đầu tiên có phải Động từ trơ trọi thiếu Chủ ngữ không!
          </p>
        )}
      </div>

      {/* Options */}
      <div className="grid sm:grid-cols-2 gap-2.5">
        {ERROR_OPTIONS.map((opt) => {
          const isThis = selectedError === opt;
          let cls =
            'border-slate-200 dark:border-white/10 hover:border-pink-400/50 text-slate-700 dark:text-slate-200';
          if (checked) {
            if (opt === current.errorType) {
              cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
            } else if (isThis) {
              cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
            }
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelect(opt)}
              className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition cursor-pointer ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {/* Feedback & Next */}
      {checked && (
        <div
          className={`rounded-2xl p-4 space-y-2 text-xs sm:text-sm border ${
            isCorrect
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
            <span>{isCorrect ? 'Bắt bệnh chính xác!' : `Chưa đúng — Lỗi chuẩn: ${current.errorType}`}</span>
          </div>
          <p>{current.explanation}</p>
          <div className="rounded-xl bg-slate-900/10 dark:bg-slate-950/60 p-2.5 font-medium">
            <span className="font-bold text-emerald-600 dark:text-emerald-300 mr-1.5">Câu sửa chuẩn:</span>
            {current.fixed}
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Câu tiếp theo →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
