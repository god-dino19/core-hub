import { useState } from 'react';
import { Highlighter, Eye, RotateCcw } from 'lucide-react';

const PEN_TYPES = [
  {
    id: 'claim',
    label: 'Luận điểm',
    bgCls: 'bg-violet-500/30 border-b-2 border-violet-400 text-violet-950 dark:text-violet-100',
    btnCls: 'bg-violet-500 text-white',
  },
  {
    id: 'reason',
    label: 'Lý lẽ',
    bgCls: 'bg-cyan-500/30 border-b-2 border-cyan-400 text-cyan-950 dark:text-cyan-100',
    btnCls: 'bg-cyan-500 text-white',
  },
  {
    id: 'evidence',
    label: 'Bằng chứng',
    bgCls: 'bg-emerald-500/30 border-b-2 border-emerald-400 text-emerald-950 dark:text-emerald-100',
    btnCls: 'bg-emerald-500 text-white',
  },
  {
    id: 'trap',
    label: 'Từ khóa tuyệt đối hóa (Bẫy Đ/S)',
    bgCls: 'bg-rose-500/30 border-b-2 border-rose-400 text-rose-950 dark:text-rose-100',
    btnCls: 'bg-rose-500 text-white',
  },
];

const PASSAGES = [
  {
    id: 'ai-energy',
    title: 'Ngữ liệu 1: Trí tuệ nhân tạo & Năng lượng (Chuẩn TSA)',
    segments: [
      { id: 's1', text: 'Các mô hình AI đòi hỏi năng lượng ở hai giai đoạn chính: huấn luyện và suy luận.', answer: 'claim' },
      { id: 's2', text: 'Theo nghiên cứu của Đại học Massachusetts Amherst, huấn luyện một mô hình AI lớn có thể phát thải lượng carbon tương đương 5 chiếc ô tô chạy xăng suốt vòng đời.', answer: 'evidence' },
      { id: 's3', text: 'Tuy nhiên, giai đoạn suy luận — khi hàng tỷ người dùng truy vấn mỗi ngày — mới là yếu tố tiêu tốn điện năng dài hạn.', answer: 'claim' },
      { id: 's4', text: 'Một truy vấn AI tiêu tốn khoảng 2,9 Wh, gấp gần 10 lần tìm kiếm Google truyền thống (0,3 Wh).', answer: 'evidence' },
      { id: 's5', text: 'Vì trung tâm dữ liệu phải chạy liên tục 24/7 trong khi điện gió và mặt trời lại mang tính chập chờn phụ thuộc thời tiết, nhiều tập đoàn vẫn buộc phải ký hợp đồng nhiệt điện.', answer: 'reason' },
      { id: 's6', text: '[Mệnh đề bẫy luyện tập]: "Tất cả các trung tâm dữ liệu AI đều có thể vận hành hoàn toàn bằng năng lượng mặt trời mà không cần pin lưu trữ."', answer: 'trap' },
    ],
  },
  {
    id: 'urban-memory',
    title: 'Ngữ liệu 2: Ký ức Đô thị & Bảo tồn Di sản',
    segments: [
      { id: 'u1', text: 'Đô thị sẽ đi về đâu nếu một ngày kia mọi mảnh ký ức đều bị san phẳng?', answer: 'reason' },
      { id: 'u2', text: 'Khi những ngôi biệt thự vòm cửa cong bị đập bỏ nhường chỗ cho tháp kính tối màu, đô thị trở nên phẳng lì và vô cảm.', answer: 'evidence' },
      { id: 'u3', text: 'Đó không phải là bảo tồn, đó là hành vi "xác ướp hóa" di sản, biến di sản thành mô hình sân khấu phục vụ khách du lịch.', answer: 'claim' },
      { id: 'u4', text: 'Hoài niệm trong văn học đương đại không phải sự ủy mị, mà là một hành vi kháng cự văn hóa để đòi lại quyền được ký ức.', answer: 'reason' },
      { id: 'u5', text: '[Mệnh đề bẫy luyện tập]: "Mọi công trình cổ đều chỉ tồn tại duy nhất để phục vụ doanh thu du lịch."', answer: 'trap' },
    ],
  },
];

/**
 * Trạm Đọc Hiểu & Bóc Tách Văn Bản (lit-text-highlighter):
 * - Chọn 4 bút màu (Luận điểm, Lý lẽ, Bằng chứng, Từ khóa tuyệt đối hóa bẫy Đúng/Sai)
 * - Tô màu trực tiếp lên từng mảnh câu và bấm "Soi đáp án chuẩn" đối chiếu
 */
export default function LitTextHighlighterTool() {
  const [passageIdx, setPassageIdx] = useState(0);
  const [activePen, setActivePen] = useState('claim');
  const [userMarks, setUserMarks] = useState({});
  const [showKey, setShowKey] = useState(false);

  const passage = PASSAGES[passageIdx];

  const handleMark = (segId) => {
    setUserMarks((prev) => ({
      ...prev,
      [segId]: prev[segId] === activePen ? undefined : activePen,
    }));
  };

  const handleReset = () => {
    setUserMarks({});
    setShowKey(false);
  };

  const correctCount = passage.segments.filter((s) => userMarks[s.id] === s.answer).length;

  return (
    <div className="space-y-4">
      {/* Passage Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {PASSAGES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPassageIdx(idx);
                setUserMarks({});
                setShowKey(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                passageIdx === idx
                  ? 'prism-gradient text-white border-transparent'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* Pen Palette */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-3">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
          <Highlighter className="w-3.5 h-3.5" /> Chọn bút tô:
        </span>
        {PEN_TYPES.map((pen) => (
          <button
            key={pen.id}
            type="button"
            onClick={() => setActivePen(pen.id)}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
              activePen === pen.id
                ? `${pen.btnCls} ring-2 ring-white/40 shadow-sm`
                : 'border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            {pen.label}
          </button>
        ))}
      </div>

      {/* Interactive Passage */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-950/70 p-4 space-y-2.5 leading-relaxed text-sm">
        <div className="text-[11px] font-mono text-slate-400">
          Nhấn vào từng câu/mệnh đề bên dưới để tô màu theo bút đang chọn:
        </div>
        <div className="space-y-2">
          {passage.segments.map((seg) => {
            const markedId = userMarks[seg.id];
            const penObj = PEN_TYPES.find((p) => p.id === markedId);
            const answerObj = PEN_TYPES.find((p) => p.id === seg.answer);

            return (
              <div
                key={seg.id}
                onClick={() => handleMark(seg.id)}
                className={`p-2.5 rounded-xl cursor-pointer transition border border-transparent hover:border-slate-300 dark:hover:border-white/20 ${
                  penObj ? penObj.bgCls : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>{seg.text}</span>
                {showKey && (
                  <span className="ml-2 inline-block px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-900 text-white">
                    Chuẩn: {answerObj?.label}
                    {markedId === seg.answer ? ' ✓' : ' ✗'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowKey((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl hsa-gradient text-white text-xs font-bold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            {showKey ? 'Ẩn đáp án chuẩn' : 'Soi đáp án chuẩn'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Xóa tô màu
          </button>
        </div>

        {showKey && (
          <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-300">
            Khớp chuẩn: {correctCount} / {passage.segments.length} phân đoạn
          </span>
        )}
      </div>
    </div>
  );
}
