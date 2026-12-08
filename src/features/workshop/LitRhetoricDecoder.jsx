import { useState } from 'react';
import { Sparkles, CheckCircle2, XCircle, Eye, RotateCcw } from 'lucide-react';

const RHETORIC_ITEMS = [
  {
    id: 'r1',
    type: 'Biện pháp tu từ',
    excerpt: '“Ngày ngày mặt trời đi qua trên lăng / Thấy một mặt trời trong lăng rất đỏ.” (Viễn Phương)',
    signal: '"mặt trời" câu 2 chỉ Bác Hồ dựa trên nét tương đồng tỏa sáng, ấm áp',
    options: ['Ẩn dụ', 'Hoán dụ', 'So sánh', 'Nói quá'],
    correctIndex: 0,
    explanation: '“Mặt trời” ở câu 1 là tả thực, còn “mặt trời trong lăng” là ẨN DỤ (liên tưởng tương đồng phẩm chất, ánh sáng dẫn đường của Bác).',
  },
  {
    id: 'r2',
    type: 'Biện pháp tu từ',
    excerpt: '“Áo chàm đưa buổi phân ly / Cầm tay nhau biết nói gì hôm nay.” (Tố Hữu)',
    signal: '"Áo chàm" (trang phục) đại diện cho đồng bào Việt Bắc',
    options: ['Hoán dụ', 'Ẩn dụ', 'Nhân hóa', 'Điệp ngữ'],
    correctIndex: 0,
    explanation: '“Áo chàm” lấy dấu hiệu trang phục đặc trưng để chỉ người dân Việt Bắc → quan hệ gần gũi/liên đới → HOÁN DỤ.',
  },
  {
    id: 'r3',
    type: 'Thao tác lập luận',
    excerpt: '“Có ý kiến cho rằng đọc sách giấy đã lỗi thời. Thực tế chứng minh sách giấy giúp não bộ ghi nhớ không gian trang sách tốt hơn 30% so với màn hình.”',
    signal: 'Nêu ý kiến trái chiều ("Có ý kiến cho rằng...") rồi dùng dẫn chứng bác lại',
    options: ['Bác bỏ', 'Giải thích', 'Chứng minh', 'Phân tích'],
    correctIndex: 0,
    explanation: 'Cấu trúc “Có ý kiến cho rằng A… Thực tế chứng minh ngược lại…” là dấu hiệu đặc trưng của thao tác BÁC BỎ.',
  },
  {
    id: 'r4',
    type: 'Biện pháp tu từ',
    excerpt: '“Gươm mài đá, đá núi cũng mòn / Voi uống nước, nước sông phải cạn.” (Bình Ngô đại cáo)',
    signal: 'Đẩy mức độ lên cực hạn ("đá núi mòn", "nước sông cạn") + cấu trúc đối xứng',
    options: ['Nói quá (Phóng đại) & Đối', 'Nói giảm nói tránh', 'Chơi chữ', 'Liệt kê'],
    correctIndex: 0,
    explanation: 'Dùng hình ảnh phóng đại sức mạnh nghĩa quân Lam Sơn (Nói quá) kết hợp 2 vế cân xứng (Đối).',
  },
];

export default function LitRhetoricDecoder() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const [showSignal, setShowSignal] = useState(false);

  const item = RHETORIC_ITEMS[idx];

  const handleNext = () => {
    setIdx((i) => (i + 1) % RHETORIC_ITEMS.length);
    setSelected(null);
    setChecked(false);
    setShowSignal(false);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-pink-500">
            Ngữ liệu {idx + 1}/{RHETORIC_ITEMS.length} • {item.type}
          </span>
          <button
            type="button"
            onClick={() => setShowSignal((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300 text-xs font-bold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> {showSignal ? 'Ẩn tín hiệu' : 'Soi tín hiệu nhận diện'}
          </button>
        </div>

        <blockquote className="rounded-xl border-l-4 border-pink-500 bg-pink-500/5 p-3.5 text-sm sm:text-base italic text-slate-800 dark:text-slate-100">
          {item.excerpt}
        </blockquote>

        {showSignal && (
          <div className="rounded-xl p-2.5 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Tín hiệu: {item.signal}</span>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-2.5">
          {item.options.map((opt, i) => {
            const active = selected === i;
            let cls = 'border-slate-200 dark:border-white/10 hover:border-pink-400';
            if (checked) {
              if (i === item.correctIndex) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500';
              else if (active) cls = 'border-rose-500 bg-rose-500/15 text-rose-500';
            } else if (active) {
              cls = 'border-pink-500 bg-pink-500/15 text-pink-500';
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() => !checked && setSelected(i)}
                className={`text-left px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition cursor-pointer ${cls}`}
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            disabled={selected === null || checked}
            onClick={() => setChecked(true)}
            className="px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Kiểm tra
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Câu tiếp
          </button>
        </div>

        {checked && (
          <div
            className={`rounded-xl p-3 text-xs sm:text-sm flex items-start gap-2 ${
              selected === item.correctIndex
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            {selected === item.correctIndex ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
            <span>{item.explanation}</span>
          </div>
        )}
      </div>
    </div>
  );
}
