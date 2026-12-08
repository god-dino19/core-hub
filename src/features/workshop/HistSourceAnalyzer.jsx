import { useState } from 'react';
import { ScrollText, Eye, CheckCircle2, XCircle } from 'lucide-react';

const SOURCES = [
  {
    id: 'paris-1973',
    title: 'Tư liệu 1: Hiệp định Paris (27/01/1973)',
    quote:
      '“Hoa Kỳ và các nước khác tôn trọng độc lập, chủ quyền, thống nhất và toàn vẹn lãnh thổ của nước Việt Nam như Hiệp định Genève năm 1954 về Việt Nam đã công nhận.” (Điều 1)',
    keywords: ['tôn trọng độc lập, chủ quyền', '1954', 'Hoa Kỳ và các nước khác'],
    questions: [
      {
        q: 'Điều 1 Hiệp định Paris buộc Hoa Kỳ phải cam kết điều gì?',
        options: [
          'Tôn trọng các quyền dân tộc cơ bản của Việt Nam',
          'Chấm dứt hoàn toàn chia cắt hai miền ngay trong tháng 1/1973',
          'Công nhận chính quyền Sài Gòn là duy nhất hợp pháp',
          'Rút quân Pháp khỏi Đông Dương',
        ],
        correctIndex: 0,
        explain: 'Các quyền dân tộc cơ bản gồm: độc lập, chủ quyền, thống nhất và toàn vẹn lãnh thổ.',
      },
      {
        q: 'Bẫy HSA Q02: Nhận định nào SAI khi nói về ý nghĩa của Hiệp định Paris 1973?',
        options: [
          'Đã hoàn thành sự nghiệp giải phóng hoàn toàn miền Nam',
          'Tạo thời cơ thuận lợi để nhân dân ta tiến lên giải phóng miền Nam',
          'Đánh dấu thắng lợi của chủ trương “đánh cho Mỹ cút”',
          'Buộc Mỹ rút hết quân viễn chinh khỏi miền Nam',
        ],
        correctIndex: 0,
        explain: 'Từ khóa bẫy “hoàn thành giải phóng hoàn toàn miền Nam” là kết quả của Đại thắng mùa Xuân 1975, không phải năm 1973!',
      },
    ],
  },
  {
    id: 'doimoi-1986',
    title: 'Tư liệu 2: Đại hội VI (12/1986)',
    quote:
      '“Đổi mới không phải là thay đổi mục tiêu của chủ nghĩa xã hội mà là làm cho mục tiêu ấy được thực hiện có hiệu quả bằng những quan niệm đúng đắn, những hình thức, bước đi và biện pháp thích hợp.”',
    keywords: ['không phải là thay đổi mục tiêu', 'hình thức, bước đi và biện pháp thích hợp'],
    questions: [
      {
        q: 'Theo tư liệu trên, trọng tâm của công cuộc Đổi mới từ 1986 là gì?',
        options: [
          'Đổi mới tư duy, bước đi và biện pháp thực hiện nhưng giữ vững mục tiêu XHCN',
          'Thay đổi hoàn toàn mục tiêu xây dựng đất nước sang tư bản chủ nghĩa',
          'Chỉ đổi mới văn hóa, giữ nguyên cơ chế bao cấp kinh tế',
          'Xóa bỏ mọi thành phần kinh tế ngoài nhà nước',
        ],
        correctIndex: 0,
        explain: 'Văn kiện nhấn mạnh “không phải là thay đổi mục tiêu” mà đổi mới quan niệm, bước đi, biện pháp.',
      },
    ],
  },
];

export default function HistSourceAnalyzer() {
  const [srcIdx, setSrcIdx] = useState(0);
  const [showTraps, setShowTraps] = useState(false);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);

  const src = SOURCES[srcIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {SOURCES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSrcIdx(i);
                setAnswers({});
                setChecked(false);
                setShowTraps(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                srcIdx === i
                  ? 'hsa-gradient text-white border-transparent'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" /> {s.title}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowTraps((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300 text-xs font-bold cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" /> {showTraps ? 'Ẩn từ khóa' : 'Soi từ khóa tư liệu'}
        </button>
      </div>

      <blockquote className="rounded-2xl border-l-4 border-cyan-500 bg-cyan-500/5 p-4 text-sm italic text-slate-800 dark:text-slate-100">
        {src.quote}
        {showTraps && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 not-italic">
            {src.keywords.map((kw, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-200 text-[11px] font-mono font-bold"
              >
                {kw}
              </span>
            ))}
          </div>
        )}
      </blockquote>

      <div className="space-y-3">
        {src.questions.map((q, qIdx) => {
          const picked = answers[qIdx];
          return (
            <div
              key={qIdx}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2.5"
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Câu {qIdx + 1}: {q.q}
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const active = picked === oIdx;
                  let cls = 'border-slate-200 dark:border-white/10 hover:border-cyan-400';
                  if (checked) {
                    if (oIdx === q.correctIndex) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500';
                    else if (active) cls = 'border-rose-500 bg-rose-500/15 text-rose-500';
                  } else if (active) {
                    cls = 'border-cyan-500 bg-cyan-500/15 text-cyan-500';
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => !checked && setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className={`text-left px-3 py-2 rounded-xl border text-xs sm:text-sm transition cursor-pointer ${cls}`}
                    >
                      {String.fromCharCode(65 + oIdx)}. {opt}
                    </button>
                  );
                })}
              </div>
              {checked && (
                <div className="text-xs flex items-start gap-1.5 text-slate-600 dark:text-slate-300 pt-1">
                  {picked === q.correctIndex ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  )}
                  <span>{q.explain}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setChecked(true)}
        className="px-4 py-2 rounded-xl hsa-gradient text-white text-xs font-bold cursor-pointer"
      >
        Chấm chùm câu hỏi tư liệu
      </button>
    </div>
  );
}
