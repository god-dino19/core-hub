import { useState, useMemo, useRef } from 'react';
import { Highlighter, Eraser, Search, Compass } from 'lucide-react';
import LabShell from './LabShell';

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const PASSAGES = [
  {
    id: 'perovskite',
    label: 'Pin Perovskite–Silicon (TSA)',
    title: 'Pin Mặt Trời Tandem Perovskite–Silicon: Phá vỡ giới hạn Shockley–Queisser',
    sentences: [
      {
        id: 's1',
        text: 'Pin mặt trời silicon đơn lớp truyền thống bị giới hạn hiệu suất lý thuyết ở mức 29,4% (giới hạn Shockley–Queisser) do chỉ hấp thụ hiệu quả một dải hẹp của quang phổ mặt trời.',
        role: 'data',
      },
      {
        id: 's2',
        text: 'Để vượt ngưỡng này, kiến trúc tandem ghép lớp vật liệu Perovskite (hấp thụ ánh sáng bước sóng ngắn xanh–tím) lên trên nền Silicon (hấp thụ ánh sáng đỏ–hồng ngoại), đẩy hiệu suất phòng thí nghiệm lên trên 33,9% vào năm 2025.',
        role: 'claim',
      },
      {
        id: 's3',
        text: 'Tuy nhiên, rào cản thương mại hóa lớn nhất không nằm ở chi phí chế tạo mà ở độ bền suy giảm nhanh khi Perovskite tiếp xúc với hơi ẩm, nhiệt độ cao và tia cực tím.',
        role: 'contrast',
      },
      {
        id: 's4',
        text: 'Các nhóm nghiên cứu đang giải quyết bài toán này bằng lớp đóng gói kính–polymer kép và thay thế một phần ion chì bằng thiếc ổn định mạng tinh thể.',
        role: 'claim',
      },
      {
        id: 's5',
        text: 'Thử nghiệm lão hóa tăng tốc ở 85 °C và độ ẩm 85% cho thấy thế hệ pin mới duy trì trên 90% hiệu suất ban đầu sau hơn 3.000 giờ vận hành.',
        role: 'data',
      },
      {
        id: 's6',
        text: 'Tuy nhiên, thời gian bảo hành thương mại dự kiến vẫn chỉ khoảng 10 năm — ngắn hơn đáng kể so với mốc 25–30 năm của pin silicon phổ thông.',
        role: 'contrast',
      },
    ],
    evidenceCues: [
      { id: 'ec1', label: 'Giới hạn lý thuyết của silicon đơn lớp (29,4%)', sentenceId: 's1', kind: 'Số liệu' },
      { id: 'ec2', label: 'Cơ chế vượt ngưỡng bằng kiến trúc Tandem', sentenceId: 's2', kind: 'Luận điểm' },
      { id: 'ec3', label: 'Rào cản thương mại hóa lớn nhất (độ bền, không phải giá)', sentenceId: 's3', kind: 'Bẫy phủ định' },
      { id: 'ec4', label: 'Độ chênh thời gian bảo hành so với silicon', sentenceId: 's6', kind: 'Ngoại lệ' },
    ],
    trap: 'Đề TSA rất hay đánh tráo nguyên nhân: "Rào cản thương mại hóa lớn nhất là chi phí chế tạo" → SAI! Văn bản khẳng định rõ "không nằm ở chi phí chế tạo mà ở độ bền suy giảm nhanh".',
    microCheck: {
      question: 'Theo đoạn ngữ liệu, vì sao cấu trúc Tandem Perovskite–Silicon vượt được giới hạn hiệu suất 29,4% của silicon đơn lớp?',
      options: [
        'Do giảm giá thành sản xuất silicon xuống một nửa',
        'Do ghép 2 lớp hấp thụ bổ trợ các dải bước sóng khác nhau của quang phổ',
        'Do loại bỏ hoàn toàn ảnh hưởng của hơi ẩm và tia cực tím',
        'Do thay thế hoàn toàn silicon bằng vật liệu thiếc',
      ],
      correctIndex: 1,
      explanation: 'Câu 2 nêu rõ: Perovskite hấp thụ bước sóng ngắn (xanh–tím) còn Silicon hấp thụ bước sóng dài (đỏ–hồng ngoại), khai thác rộng hơn quang phổ mặt trời.',
    },
  },
  {
    id: 'cbam',
    label: 'Thuế Carbon CBAM (HSA/TSA)',
    title: 'Cơ chế Điều chỉnh Biên giới Carbon (CBAM) và Chuỗi cung ứng Thép – Xi măng',
    sentences: [
      {
        id: 'c1',
        text: 'Từ năm 2026, Liên minh châu Âu chính thức áp thuế biên giới carbon (CBAM) đối với 6 nhóm hàng phát thải cao nhập khẩu gồm thép, xi măng, nhôm, phân bón, điện và hydro.',
        role: 'data',
      },
      {
        id: 'c2',
        text: 'Mục tiêu cốt lõi của CBAM là ngăn chặn hiện tượng "rò rỉ carbon" — khi doanh nghiệp chuyển nhà máy sang các nước có tiêu chuẩn môi trường lỏng lẻo hơn để né thuế khí thải.',
        role: 'claim',
      },
      {
        id: 'c3',
        text: 'Mặc dù CBAM tạo áp lực chi phí ngắn hạn lên doanh nghiệp xuất khẩu Việt Nam, nhưng đây cũng là đòn bẩy thúc đẩy chuyển đổi sang lò hồ quang điện dùng năng lượng tái tạo.',
        role: 'contrast',
      },
      {
        id: 'c4',
        text: 'Nếu doanh nghiệp đã đóng thuế carbon tương đương trong nước, khoản thuế này sẽ được khấu trừ trực tiếp khi tính nghĩa vụ CBAM tại cửa khẩu EU.',
        role: 'claim',
      },
      {
        id: 'c5',
        text: 'Các chuyên gia ước tính ngành thép xuất khẩu sang EU có thể phát sinh chi phí tuân thủ tăng thêm từ 8% đến 14% nếu chưa giảm cường độ phát thải.',
        role: 'data',
      },
      {
        id: 'c6',
        text: 'Song quy định khấu trừ chỉ áp dụng khi hệ thống kiểm kê phát thải (MRV) trong nước được kiểm chứng độc lập theo chuẩn quốc tế.',
        role: 'contrast',
      },
    ],
    evidenceCues: [
      { id: 'ce1', label: '6 nhóm hàng chịu thuế CBAM từ 2026', sentenceId: 'c1', kind: 'Số liệu' },
      { id: 'ce2', label: 'Định nghĩa "rò rỉ carbon" (carbon leakage)', sentenceId: 'c2', kind: 'Khái niệm' },
      { id: 'ce3', label: 'Tác động hai mặt lên doanh nghiệp Việt Nam', sentenceId: 'c3', kind: 'Phản biện' },
      { id: 'ce4', label: 'Điều kiện bắt buộc để được khấu trừ thuế', sentenceId: 'c6', kind: 'Ngoại lệ' },
    ],
    trap: 'Bẫy suy diễn quá đà (Over-generalization): CBAM KHÔNG áp lên "mọi mặt hàng xuất khẩu" mà chỉ áp lên 6 nhóm hàng phát thải cao trong giai đoạn đầu.',
    microCheck: {
      question: 'Hiện tượng "rò rỉ carbon" (carbon leakage) trong văn bản dùng để chỉ điều gì?',
      options: [
        'Khí CO₂ bị rò rỉ khỏi hệ thống lưu trữ dưới lòng đất',
        'Doanh nghiệp chuyển sản xuất sang nước có quy định khí thải lỏng lẻo để né thuế',
        'EU miễn thuế carbon cho các mặt hàng nhập khẩu từ châu Á',
        'Lò hồ quang điện tiêu thụ điện năng tái tạo cao hơn lò cao',
      ],
      correctIndex: 1,
      explanation: 'Câu 2 định nghĩa trực tiếp: "rò rỉ carbon" là việc doanh nghiệp chuyển nhà máy sang nước có tiêu chuẩn môi trường lỏng lẻo hơn.',
    },
  },
  {
    id: 'literary-clock',
    label: 'Văn bản Nghị luận / Văn học (HSA)',
    title: 'Nhịp chậm của Tư duy Sâu trong Kỷ nguyên Lướt nhanh',
    sentences: [
      {
        id: 'l1',
        text: 'Trong nền kinh tế chú ý, dòng tin ngắn liên tục rèn cho não bộ phản xạ tiêu thụ thông tin theo từng mảnh rời rạc dưới 15 giây.',
        role: 'data',
      },
      {
        id: 'l2',
        text: 'Tuy nhiên, năng lực lập luận phản biện và sáng tạo khoa học lại đòi hỏi trạng thái "đọc sâu" — nơi người đọc đối thoại chậm rãi với cấu trúc logic của văn bản dài.',
        role: 'contrast',
      },
      {
        id: 'l3',
        text: 'Vì vậy, tốc độ lướt màn hình không đồng nghĩa với tốc độ hiểu; đôi khi dừng lại 30 giây để gạch chân một luận điểm giúp ta tiết kiệm hàng giờ đọc lại vô ích.',
        role: 'claim',
      },
      {
        id: 'l4',
        text: 'Các khảo sát giáo dục cho thấy người đọc văn bản in hoặc ghi chú chủ động có khả năng tái hiện lập luận cốt lõi cao hơn rõ rệt so với nhóm chỉ lướt trên điện thoại.',
        role: 'data',
      },
    ],
    evidenceCues: [
      { id: 'le1', label: 'Thực trạng tiêu thụ thông tin rời rạc < 15s', sentenceId: 'l1', kind: 'Số liệu' },
      { id: 'le2', label: 'Tín hiệu phản biện "Tuy nhiên" & khái niệm đọc sâu', sentenceId: 'l2', kind: 'Phản biện' },
      { id: 'le3', label: 'Câu kết luận thông điệp chính ("Vì vậy")', sentenceId: 'l3', kind: 'Luận điểm' },
    ],
    trap: 'Bẫy HSA Định tính: Phân biệt rõ thao tác lập luận BÁC BỎ / SO SÁNH với GIẢI THÍCH; câu 3 dùng kết từ "Vì vậy" đánh dấu câu KẾT LUẬN / THÔNG ĐIỆP chính.',
    microCheck: {
      question: 'Phương thức biểu đạt chính của đoạn văn trên là gì?',
      options: ['Tự sự', 'Miêu tả', 'Nghị luận', 'Biểu cảm'],
      correctIndex: 2,
      explanation: 'Đoạn văn trình bày quan điểm, đối chiếu thực trạng – bản chất ("Tuy nhiên") và rút ra kết luận ("Vì vậy") ⇒ Nghị luận.',
    },
  },
];

const HIGHLIGHT_TOOLS = [
  { id: 'claim', label: 'Vàng • Luận điểm', bg: 'bg-amber-300/45 dark:bg-amber-500/30 border-amber-500/50' },
  { id: 'data', label: 'Lam • Số liệu / Dẫn chứng', bg: 'bg-sky-300/40 dark:bg-sky-500/30 border-sky-500/50' },
  { id: 'contrast', label: 'Hồng • Phản biện / Ngoại lệ', bg: 'bg-rose-300/40 dark:bg-rose-500/30 border-rose-500/50' },
];

export default function ReadingSplitStudioLab({
  initialPreset = 'perovskite',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PASSAGES.some((p) => p.id === initialPreset) ? initialPreset : 'perovskite';
  const [passageId, setPassageId] = useState(validPreset);
  const [activeBrush, setActiveBrush] = useState('claim');
  const [marks, setMarks] = useState({}); // { sentenceId: 'claim' | 'data' | 'contrast' }
  const [keyword, setKeyword] = useState('');
  const [flashSentenceId, setFlashSentenceId] = useState(null);
  const sentenceRefs = useRef({});

  const passage = PASSAGES.find((p) => p.id === passageId) || PASSAGES[0];

  const handleJumpToEvidence = (sentenceId) => {
    setFlashSentenceId(sentenceId);
    const el = sentenceRefs.current[sentenceId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => {
      setFlashSentenceId((cur) => (cur === sentenceId ? null : cur));
    }, 1800);
  };

  const handleToggleSentence = (sid) => {
    setMarks((prev) => {
      if (prev[sid] === activeBrush) {
        const next = { ...prev };
        delete next[sid];
        return next;
      }
      return { ...prev, [sid]: activeBrush };
    });
  };

  const handleAutoAnalyze = () => {
    const next = {};
    for (const s of passage.sentences) {
      next[s.id] = s.role;
    }
    setMarks(next);
  };

  const counts = useMemo(() => {
    const c = { claim: 0, data: 0, contrast: 0 };
    for (const s of passage.sentences) {
      if (marks[s.id] && c[marks[s.id]] !== undefined) c[marks[s.id]] += 1;
    }
    return c;
  }, [passage, marks]);

  const kwNorm = stripAccents(keyword.trim());

  return (
    <LabShell
      labId="reading-split-studio"
      presets={PASSAGES.map((p) => ({ id: p.id, label: p.label }))}
      activePresetId={passageId}
      onSelectPreset={(id) => {
        setPassageId(id);
        setMarks({});
        setKeyword('');
      }}
      onReset={() => {
        setMarks({});
        setKeyword('');
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={[
        'Bước 1 (Skimming 20s): Đọc tiêu đề và câu mở đầu/kết thúc để nắm trục luận điểm (tô Vàng).',
        'Bước 2 (Quét tín hiệu chuyển hướng): Khoanh ngay các từ "Tuy nhiên", "Mặc dù", "Ngược lại" (tô Hồng) — 70% câu hỏi bẫy rơi vào đây.',
        'Bước 3 (Đối chiếu số liệu): Tô Xanh lam các mốc năm, %, định nghĩa và loại trừ phương án suy diễn quá đà.',
      ]}
      liveBreakdown={
        <div className="space-y-2.5">
          <div className="font-bold text-[var(--text-primary)]">Thống kê Bóc tách Văn bản</div>
          <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs tabular-nums">
            <div className="studio-subtle p-2">
              <div className="text-[10px] text-amber-700 dark:text-amber-300 font-bold">LUẬN ĐIỂM</div>
              <div className="text-base font-extrabold">{counts.claim}</div>
            </div>
            <div className="studio-subtle p-2">
              <div className="text-[10px] text-sky-700 dark:text-sky-300 font-bold">SỐ LIỆU</div>
              <div className="text-base font-extrabold">{counts.data}</div>
            </div>
            <div className="studio-subtle p-2">
              <div className="text-[10px] text-rose-700 dark:text-rose-300 font-bold">PHẢN BIỆN</div>
              <div className="text-base font-extrabold">{counts.contrast}</div>
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Bấm trực tiếp vào từng câu trong văn bản bên trái để tô màu phân loại, hoặc bấm{' '}
            <strong>Tự động bóc tách</strong> để xem đáp án cấu trúc.
          </p>
        </div>
      }
      trapWarning={passage.trap}
      microCheck={passage.microCheck}
      stageToolbar={
        <div className="flex flex-wrap items-center gap-1.5 w-full">
          {HIGHLIGHT_TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => setActiveBrush(tool.id)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer transition ${
                activeBrush === tool.id
                  ? `${tool.bg} text-[var(--text-primary)] ring-1 ring-[var(--accent)]`
                  : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              <Highlighter className="w-3 h-3" /> {tool.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleAutoAnalyze}
            className="btn-secondary px-2.5 py-1 rounded-md text-xs cursor-pointer"
          >
            Tự động bóc tách
          </button>
          <button
            type="button"
            onClick={() => setMarks({})}
            className="btn-secondary inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs cursor-pointer"
            title="Xóa hết tô màu"
          >
            <Eraser className="w-3 h-3" />
          </button>
          <div className="relative ml-auto w-full sm:w-48">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Định vị từ khóa..."
              className="w-full pl-8 pr-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs"
            />
          </div>
        </div>
      }
    >
      <div className="space-y-3">
        <h3 className="text-base font-display font-extrabold text-[var(--text-primary)]">
          {passage.title}
        </h3>
        {/* True 50/50 Split-Screen Stage with independent vertical scroll */}
        <div className="grid lg:grid-cols-2 gap-3.5 items-start">
          {/* Left Pane: Passage + 3-color highlighter */}
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-page)]/50 p-3 space-y-2.5 lg:max-h-[380px] lg:overflow-y-auto">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Ngữ liệu gốc (chạm từng câu để tô màu)
            </div>
            <div className="space-y-2 reader-prose text-[13.5px] leading-relaxed">
              {passage.sentences.map((s, idx) => {
                const mark = marks[s.id];
                const tool = HIGHLIGHT_TOOLS.find((t) => t.id === mark);
                const kwHit = kwNorm && stripAccents(s.text).includes(kwNorm);
                const isFlashed = flashSentenceId === s.id;
                return (
                  <p
                    key={s.id}
                    ref={(el) => {
                      if (el) sentenceRefs.current[s.id] = el;
                    }}
                    onClick={() => handleToggleSentence(s.id)}
                    className={`p-2.5 rounded-lg border transition cursor-pointer select-none ${
                      tool
                        ? `${tool.bg} text-[var(--text-primary)]`
                        : 'border-transparent hover:border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    } ${kwHit || isFlashed ? 'ring-2 ring-[var(--accent)]' : ''}`}
                  >
                    <span className="font-mono text-[11px] font-bold text-[var(--accent)] mr-1.5">
                      [{idx + 1}]
                    </span>
                    {s.text}
                  </p>
                );
              })}
            </div>
          </div>

          {/* Right Pane: Independent-scroll Evidence Navigator */}
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-page)]/50 p-3 space-y-2.5 lg:max-h-[380px] lg:overflow-y-auto">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
              <Compass className="w-3.5 h-3.5" />
              Định vị dẫn chứng 1 chạm (Split 50/50)
            </div>
            <div className="space-y-2">
              {(passage.evidenceCues || []).map((cue) => {
                const idx = passage.sentences.findIndex((s) => s.id === cue.sentenceId);
                const active = flashSentenceId === cue.sentenceId;
                return (
                  <button
                    key={cue.id}
                    type="button"
                    onClick={() => handleJumpToEvidence(cue.sentenceId)}
                    className={`w-full text-left p-2.5 rounded-lg border transition cursor-pointer space-y-1 ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold text-[var(--accent)]">
                        {cue.kind}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                        Nhảy tới Câu [{idx + 1}] →
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--text-primary)] leading-snug">
                      {cue.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </LabShell>
  );
}
