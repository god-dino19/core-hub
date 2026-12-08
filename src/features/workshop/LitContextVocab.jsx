import { useState } from 'react';
import { BookOpen, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

const CONTEXT_ITEMS = [
  {
    word: 'bất khả kháng',
    passage:
      'Dù ban tổ chức đã chuẩn bị kỹ lưỡng, cơn bão đổ bộ bất ngờ là sự kiện **bất khả kháng** buộc hội thảo khoa học phải dời lịch.',
    options: [
      'Sự việc xảy ra ngoài tầm kiểm soát, không thể chống đỡ hay ngăn chặn được',
      'Sự việc xảy ra do thiếu trách nhiệm của ban tổ chức',
      'Sự việc có thể thương lượng để bỏ qua',
      'Sự việc lặp đi lặp lại theo chu kì dự báo trước',
    ],
    correctIndex: 0,
    clue: 'Cụm "đã chuẩn bị kỹ lưỡng" + "bão đổ bộ bất ngờ" cho thấy nguyên nhân khách quan ngoài ý muốn.',
  },
  {
    word: 'tiệm cận',
    passage:
      'Hiệu suất chuyển hóa năng lượng của pin mặt trời thế hệ mới đang **tiệm cận** giới hạn lí thuyết Shockley–Queisser (khoảng 33%).',
    options: [
      'Tiến lại rất gần nhưng chưa chạm hẳn hoặc vượt qua mức đó',
      'Vượt xa hoàn toàn so với giới hạn ban đầu',
      'Suy giảm nhanh chóng theo thời gian sử dụng',
      'Đứng yên không thay đổi trong nhiều thập kỉ',
    ],
    correctIndex: 0,
    clue: 'Từ khóa "tiệm" (dần dần) + "cận" (gần) gắn với "giới hạn lí thuyết 33%".',
  },
  {
    word: 'tương phản',
    passage:
      'Sự **tương phản** giữa nhịp sống hối hả nơi đô thị và khoảng lặng bình yên của làng quê là trục cảm xúc xuyên suốt tác phẩm.',
    options: [
      'Đối lập, làm nổi bật sự khác biệt rõ rệt giữa hai mặt',
      'Hòa quyện, đồng nhất hoàn toàn với nhau',
      'Nối tiếp nhau theo trình tự thời gian',
      'Phóng đại quá mức một chi tiết nhỏ',
    ],
    correctIndex: 0,
    clue: 'Hai vế đối nghịch nhau rõ rệt: "nhịp sống hối hả" vs "khoảng lặng bình yên".',
  },
];

export default function LitContextVocab() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);

  const item = CONTEXT_ITEMS[idx];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono font-bold text-violet-500">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Từ cần đoán: &ldquo;{item.word}&rdquo;
          </span>
          <span>Câu {idx + 1}/{CONTEXT_ITEMS.length}</span>
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-100 rounded-xl bg-white dark:bg-slate-900 p-3.5 border border-slate-200 dark:border-white/10">
          {item.passage}
        </p>

        <div className="grid gap-2">
          {item.options.map((opt, i) => {
            const active = selected === i;
            let cls = 'border-slate-200 dark:border-white/10 hover:border-violet-400';
            if (checked) {
              if (i === item.correctIndex) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500';
              else if (active) cls = 'border-rose-500 bg-rose-500/15 text-rose-500';
            } else if (active) {
              cls = 'border-violet-500 bg-violet-500/15 text-violet-500';
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() => !checked && setSelected(i)}
                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition cursor-pointer ${cls}`}
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={selected === null || checked}
            onClick={() => setChecked(true)}
            className="px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Kiểm tra nghĩa
          </button>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => (i + 1) % CONTEXT_ITEMS.length);
              setSelected(null);
              setChecked(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Ngữ cảnh khác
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
            <div><strong>Manh mối ngữ cảnh:</strong> {item.clue}</div>
          </div>
        )}
      </div>
    </div>
  );
}
