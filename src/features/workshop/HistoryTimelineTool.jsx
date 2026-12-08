import { useState } from 'react';
import { Clock, RefreshCw, ArrowUp, ArrowDown, CheckCircle2, XCircle, Shuffle } from 'lucide-react';

const ERAS = [
  {
    id: '1919-1945',
    label: '1919–1945',
    events: [
      { year: '02/1930', title: 'Thành lập Đảng Cộng sản Việt Nam', note: 'Hợp nhất 3 tổ chức cộng sản tại Hương Cảng (Trung Quốc).' },
      { year: '05/1941', title: 'Hội nghị Trung ương 8 (Pác Bó)', note: 'Đặt nhiệm vụ giải phóng dân tộc lên hàng đầu, lập Mặt trận Việt Minh.' },
      { year: '12/1944', title: 'Thành lập Đội Việt Nam Tuyên truyền Giải phóng quân', note: 'Tiền thân của Quân đội nhân dân Việt Nam.' },
      { year: '08/1945', title: 'Cách mạng tháng Tám thành công', note: 'Ngày 02/09/1945: Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập.' },
    ],
  },
  {
    id: '1945-1954',
    label: 'Kháng chiến chống Pháp',
    events: [
      { year: '19/12/1946', title: 'Toàn quốc kháng chiến', note: 'Chủ tịch Hồ Chí Minh ra Lời kêu gọi toàn quốc kháng chiến.' },
      { year: 'Thu–Đông 1947', title: 'Chiến dịch Việt Bắc', note: 'Phản công bảo vệ cơ quan đầu não, phá sản "đánh nhanh thắng nhanh".' },
      { year: 'Thu–Đông 1950', title: 'Chiến dịch Biên giới', note: 'Chủ động tiến công, khai thông biên giới Việt–Trung, giành thế chủ động.' },
      { year: '07/05/1954', title: 'Chiến thắng Điện Biên Phủ', note: 'Đập tan kế hoạch Nava, dẫn tới Hiệp định Giơ-ne-vơ (21/07/1954).' },
    ],
  },
  {
    id: '1954-1975',
    label: 'Kháng chiến chống Mỹ',
    events: [
      { year: '1959–1960', title: 'Phong trào Đồng Khởi (Bến Tre)', note: 'Chuyển cách mạng miền Nam từ giữ gìn lực lượng sang thế tiến công.' },
      { year: '1968', title: 'Tổng tiến công và nổi dậy Tết Mậu Thân', note: 'Mở ra bước ngoặt buộc Mỹ chấp nhận đàm phán tại Pa-ri.' },
      { year: '12/1972', title: 'Điện Biên Phủ trên không', note: 'Đánh bại cuộc tập kích B-52 của Mỹ, buộc ký Hiệp định Pa-ri (27/01/1973).' },
      { year: '30/04/1975', title: 'Chiến dịch Hồ Chí Minh toàn thắng', note: 'Giải phóng hoàn toàn miền Nam, thống nhất đất nước.' },
    ],
  },
  {
    id: '1986-2026',
    label: 'ASEAN & Đổi mới 1986–2026',
    events: [
      { year: '08/08/1967', title: 'Thành lập ASEAN (Tuyên bố Băng Cốc)', note: '5 nước sáng lập: Indonesia, Malaysia, Philippines, Singapore, Thái Lan.' },
      { year: '02/1976', title: 'Hiệp ước Bali (Hữu nghị & Hợp tác)', note: 'Đặt nền móng nguyên tắc hoạt động tôn trọng chủ quyền, giải quyết hòa bình.' },
      { year: '12/1986', title: 'Đại hội VI — Khởi xướng Đổi mới', note: 'Chuyển sang kinh tế hàng hóa nhiều thành phần, xóa bỏ cơ chế bao cấp.' },
      { year: '28/07/1995', title: 'Việt Nam gia nhập ASEAN', note: 'Trở thành thành viên thứ 7 của ASEAN, mở rộng hội nhập khu vực.' },
    ],
  },
];

const FLASHCARDS = [
  {
    front: 'Chiến dịch Việt Bắc (1947) vs Chiến dịch Biên giới (1950)',
    back: '• Việt Bắc 1947: Ta phản công, bảo vệ cơ quan đầu não, làm phá sản chiến lược "đánh nhanh thắng nhanh".\n• Biên giới 1950: Ta chủ động mở chiến dịch tiến công, khai thông biên giới Việt–Trung, giành thế chủ động trên chiến trường chính.',
  },
  {
    front: 'Tuyên bố Băng Cốc (1967) vs Hiệp ước Bali (1976)',
    back: '• Băng Cốc (08/1967): Khai sinh tổ chức ASEAN.\n• Bali (02/1976): Đặt nền móng nguyên tắc hoạt động (tôn trọng chủ quyền, không can thiệp công việc nội bộ, giải quyết tranh chấp bằng hòa bình).',
  },
  {
    front: 'Hội nghị I-an-ta (02/1945) vs Hội nghị Pốt-xđam (07/1945)',
    back: '• I-an-ta: Phân chia khu vực ảnh hưởng giữa Mỹ–Anh–Liên Xô, thành lập LHQ.\n• Pốt-xđam: Giao quân Trung Hoa Dân quốc (Bắc vĩ tuyến 16) và quân Anh (Nam vĩ tuyến 16) giải giáp quân Nhật ở Đông Dương.',
  },
];

function createShuffled(events) {
  const arr = events.map((ev, idx) => ({ ...ev, correctOrder: idx }));
  // Deterministic rotation/swap so it's always out of order initially
  return [arr[2], arr[0], arr[3], arr[1]].filter(Boolean);
}

export default function HistoryTimelineTool() {
  const [eraId, setEraId] = useState('1919-1945');
  const [mode, setMode] = useState('timeline'); // 'timeline' | 'sort'
  const [sortItems, setSortItems] = useState(() => createShuffled(ERAS[0].events));
  const [sortChecked, setSortChecked] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const era = ERAS.find((e) => e.id === eraId) || ERAS[0];
  const card = FLASHCARDS[cardIdx];

  const handleSelectEra = (newEraId) => {
    setEraId(newEraId);
    const nextEra = ERAS.find((e) => e.id === newEraId) || ERAS[0];
    setSortItems(createShuffled(nextEra.events));
    setSortChecked(false);
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sortItems.length) return;
    const next = [...sortItems];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSortItems(next);
    setSortChecked(false);
  };

  const isAllSorted = sortItems.every((item, idx) => item.correctOrder === idx);

  return (
    <div className="space-y-5">
      {/* Mode + Era Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {ERAS.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => handleSelectEra(e.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                eraId === e.id
                  ? 'hsa-gradient text-white border-transparent'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={() => setMode('timeline')}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'timeline' ? 'prism-gradient text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Xem Trục Thời Gian
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('sort');
              setSortItems(createShuffled(era.events));
              setSortChecked(false);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'sort' ? 'prism-gradient text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Luyện Xếp Thứ Tự
          </button>
        </div>
      </div>

      {mode === 'timeline' ? (
        <div className="relative pl-5 border-l-2 border-cyan-500/40 space-y-3">
          {era.events.map((ev, i) => (
            <div
              key={i}
              className="relative rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-3.5"
            >
              <span className="absolute -left-[27px] top-4 w-3 h-3 rounded-full bg-cyan-400 ring-4 ring-slate-900/80" />
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-cyan-600 dark:text-cyan-300 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {ev.year}
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{ev.title}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{ev.note}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-cyan-700 dark:text-cyan-300">
              Sắp xếp các sự kiện dưới đây theo đúng trình tự thời gian từ sớm nhất (1) đến muộn nhất ({sortItems.length}):
            </span>
            <button
              type="button"
              onClick={() => {
                setSortItems(createShuffled(era.events));
                setSortChecked(false);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-cyan-600 dark:text-cyan-300 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" /> Trộn lại
            </button>
          </div>

          <div className="space-y-2">
            {sortItems.map((item, idx) => {
              const isPosCorrect = sortChecked && item.correctOrder === idx;
              return (
                <div
                  key={item.title}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                    sortChecked
                      ? isPosCorrect
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-rose-500 bg-rose-500/10'
                      : 'border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-950/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </div>
                      {sortChecked && (
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          Mốc chuẩn: {item.year}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortItems.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSortChecked(true)}
              className="px-4 py-1.5 rounded-xl hsa-gradient text-white text-xs font-bold cursor-pointer"
            >
              Kiểm tra trình tự
            </button>
            {sortChecked && (
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  isAllSorted ? 'text-emerald-600 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'
                }`}
              >
                {isAllSorted ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {isAllSorted ? 'Tuyệt đối chính xác trình tự nhân – quả!' : 'Chưa khớp hoàn toàn, hãy điều chỉnh lại vị trí.'}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Flashcard đối chiếu cặp sự kiện dễ nhầm */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Flashcard đối chiếu cặp sự kiện dễ nhầm ({cardIdx + 1}/{FLASHCARDS.length})
          </span>
          <button
            type="button"
            onClick={() => {
              setCardIdx((i) => (i + 1) % FLASHCARDS.length);
              setFlipped(false);
            }}
            className="text-xs font-bold text-cyan-500 dark:text-cyan-300 hover:underline cursor-pointer"
          >
            Thẻ tiếp theo →
          </button>
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="w-full text-left rounded-2xl border border-cyan-500/35 bg-cyan-500/10 p-5 space-y-2 cursor-pointer transition hover:border-cyan-400"
        >
          <div className="flex items-center justify-between text-[11px] font-mono font-bold text-cyan-500 dark:text-cyan-300">
            <span>{flipped ? 'MẶT SAU • PHÂN BIỆT CỐT LÕI' : 'MẶT TRƯỚC • BẤM ĐỂ LẬT'}</span>
            <RefreshCw className="w-3.5 h-3.5" />
          </div>
          {!flipped ? (
            <div className="text-base font-extrabold text-slate-900 dark:text-white">{card.front}</div>
          ) : (
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {card.back}
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
