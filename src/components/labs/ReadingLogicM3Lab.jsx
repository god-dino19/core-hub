import { lazy, Suspense, useMemo, useState } from 'react';
import { BookOpenText, Highlighter, Search, ScanText, Eraser } from 'lucide-react';

const TsaReadingSplitLab = lazy(() => import('../../features/workshop/TsaReadingSplitLab'));

const ARGUMENT_SIGNALS = [
  { key: 'cause', label: 'Nguyên nhân – Hệ quả', color: '#0284C7', terms: ['do đó', 'vì vậy', 'khiến', 'gây ra', 'dẫn đến', 'nhờ'] },
  { key: 'contrast', label: 'Phản biện – Tương phản', color: '#C2410C', terms: ['tuy nhiên', 'nhưng', 'trái lại', 'mặt khác', 'song', 'chưa thể'] },
  { key: 'claim', label: 'Luận điểm – Khẳng định', color: '#0D9488', terms: ['cốt lõi', 'điều kiện tiên quyết', 'xác lập', 'chìa khóa', 'chủ lực'] },
];

const DEFAULT_PASSAGE = [
  'Trong bối cảnh chuyển dịch năng lượng toàn cầu, pin Lithium-ion truyền thống đang tiệm cận giới hạn vật lý về mật độ năng lượng và an toàn nhiệt. Do đó, công nghệ pin thể rắn (SSB) thay thế dung môi lỏng bằng chất điện phân rắn được xem là bước đột phá cốt lõi nhằm triệt tiêu nguy cơ sợi nhánh dendrite gây đoản mạch.',
  'Tuy nhiên, pin thể rắn chưa thể thay thế hoàn toàn pin Li-ion trong ngắn hạn. Nguyên nhân khiến chi phí sản xuất còn cao nằm ở khe hở vi mô tại mặt tiếp xúc rắn – rắn và tính nhạy ẩm của nhóm vật liệu sulfide. Vì vậy, nhiều nhà sản xuất chọn pin bán thể rắn như bước đệm thực tế trước khi thương mại hóa đại trà.',
  'Mặt khác, sự bùng nổ của các trung tâm dữ liệu AI đòi hỏi nguồn điện nền ổn định 24/7 và lượng nước ngọt làm mát khổng lồ. Điều kiện tiên quyết để tăng trưởng bền vững là kết hợp hài hòa giữa nguồn điện nền sạch, hệ thống lưu trữ công suất lớn và công nghệ làm mát khép kín.',
];

function highlightText(sentence, keyword, showSignals) {
  if (keyword && keyword.trim().length >= 2) {
    const clean = keyword.trim();
    const re = new RegExp(`(${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = sentence.split(re);
    return parts.map((part, i) =>
      part.toLowerCase() === clean.toLowerCase() ? (
        <mark key={i} className="rounded bg-[#FFF1EA] dark:bg-[#FB923C]/25 px-1 text-[var(--accent)] font-semibold">
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  }
  if (!showSignals) return sentence;

  // Simple sequential signal highlight
  let nodes = [sentence];
  for (const sig of ARGUMENT_SIGNALS) {
    const nextNodes = [];
    for (const node of nodes) {
      if (typeof node !== 'string') {
        nextNodes.push(node);
        continue;
      }
      const pattern = new RegExp(`(${sig.terms.join('|')})`, 'gi');
      const parts = node.split(pattern);
      parts.forEach((p, idx) => {
        if (!p) return;
        const isHit = sig.terms.some((t) => t.toLowerCase() === p.toLowerCase());
        if (isHit) {
          nextNodes.push(
            <mark
              key={`${sig.key}-${idx}-${p}`}
              style={{ backgroundColor: `${sig.color}1F`, color: sig.color }}
              className="rounded px-1 font-semibold"
              title={sig.label}
            >
              {p}
            </mark>
          );
        } else {
          nextNodes.push(p);
        }
      });
    }
    nodes = nextNodes;
  }
  return nodes;
}

export default function ReadingLogicM3Lab() {
  const [subTab, setSubTab] = useState('analyzer'); // 'analyzer' | 'cbt'
  const [keyword, setKeyword] = useState('');
  const [showSignals, setShowSignals] = useState(true);
  const [notes, setNotes] = useState([]);
  const [selectedColor, setSelectedColor] = useState('yellow');

  const signalCounts = useMemo(() => {
    const joined = DEFAULT_PASSAGE.join(' ').toLowerCase();
    return ARGUMENT_SIGNALS.map((sig) => ({
      ...sig,
      count: sig.terms.reduce((sum, term) => {
        const matches = joined.match(new RegExp(term, 'gi'));
        return sum + (matches ? matches.length : 0);
      }, 0),
    }));
  }, []);

  const captureSelection = () => {
    const sel = window.getSelection();
    const text = sel ? sel.toString().trim() : '';
    if (!text || text.length < 4) return;
    setNotes((prev) => [{ id: Date.now(), text, color: selectedColor }, ...prev]);
    sel.removeAllRanges();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'analyzer', label: 'Phân tích Cấu trúc Lập luận & Dẫn chứng', Icon: ScanText },
            { id: 'cbt', label: 'Phòng Đọc Hiểu CBT 1.000 từ (Đủ 5 dạng TSA)', Icon: BookOpenText },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                subTab === id
                  ? 'bg-[#B45309] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'cbt' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp phòng đọc hiểu CBT...</div>}>
          <TsaReadingSplitLab />
        </Suspense>
      )}

      {subTab === 'analyzer' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* Left 50%+: Passage with live evidence highlighter */}
          <div className="lg:col-span-7 studio-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div className="text-sm font-bold text-[var(--text-primary)]">
                Ngữ liệu mẫu: Chuyển dịch năng lượng &amp; AI
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowSignals((v) => !v)}
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold ${
                    showSignals
                      ? 'border-[#B45309] bg-[#B45309]/10 text-[#B45309]'
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                >
                  {showSignals ? 'Đang tô từ nối lập luận' : 'Hiện từ nối lập luận'}
                </button>
              </div>
            </div>

            <div className="space-y-4 reader-prose text-[15.5px]">
              {DEFAULT_PASSAGE.map((para, idx) => (
                <p key={idx} className="leading-[1.78]">
                  <span className="font-mono text-xs text-[var(--text-muted)] mr-2">[{idx + 1}]</span>
                  {highlightText(para, keyword, showSignals)}
                </p>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)] text-xs">
              <span className="text-[var(--text-muted)]">Bôi đen văn bản rồi lưu dẫn chứng:</span>
              <div className="inline-flex p-0.5 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)]">
                {[
                  { id: 'yellow', label: 'Luận điểm' },
                  { id: 'terracotta', label: 'Phản biện/Bẫy' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c.id)}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      selectedColor === c.id ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={captureSelection}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md btn-primary text-[11px]"
              >
                <Highlighter className="w-3 h-3" /> Lưu dẫn chứng
              </button>
            </div>
          </div>

          {/* Right: Keyword Evidence Finder + Structure Map */}
          <div className="lg:col-span-5 space-y-4">
            <div className="studio-card p-4 space-y-3">
              <label htmlFor="reading-kw-search" className="block text-xs font-semibold text-[var(--text-primary)]">
                Tìm nhanh từ khóa dẫn chứng trên ngữ liệu
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="reading-kw-search"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="VD: dendrite, sulfide, nước ngọt..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-page)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['dendrite', 'sulfide', 'tuy nhiên', 'điện nền'].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setKeyword(chip)}
                    className="px-2 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {chip}
                  </button>
                ))}
                {keyword && (
                  <button
                    type="button"
                    onClick={() => setKeyword('')}
                    className="px-2 py-1 rounded-md text-[11px] font-semibold text-[var(--accent)]"
                  >
                    Xóa lọc
                  </button>
                )}
              </div>
            </div>

            <div className="studio-card p-4 space-y-3">
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                Thống kê tín hiệu lập luận
              </div>
              <div className="space-y-2">
                {signalCounts.map((s) => (
                  <div key={s.key} className="flex items-center justify-between text-xs py-1.5 border-b last:border-b-0 border-[var(--border)]">
                    <span className="font-medium" style={{ color: s.color }}>{s.label}</span>
                    <span className="font-mono font-bold tabular text-[var(--text-primary)]">{s.count} tín hiệu</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="studio-card p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Dẫn chứng đã trích xuất ({notes.length})
                </span>
                {notes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setNotes([])}
                    className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    <Eraser className="w-3 h-3" /> Xóa hết
                  </button>
                )}
              </div>
              {notes.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Chưa có trích dẫn. Bôi đen một cụm từ ở cột trái và bấm <strong>Lưu dẫn chứng</strong> để lập dàn ý nhanh.
                </p>
              ) : (
                <ul className="space-y-2 max-h-48 overflow-y-auto">
                  {notes.map((n) => (
                    <li
                      key={n.id}
                      className={`text-xs p-2.5 rounded-md border border-[var(--border)] ${
                        n.color === 'terracotta' ? 'bg-[var(--accent-soft)]' : 'bg-[#FEF3C7]/45 dark:bg-amber-500/10'
                      }`}
                    >
                      <span className="font-semibold mr-1.5 text-[var(--text-primary)]">
                        {n.color === 'terracotta' ? '[Phản biện]' : '[Luận điểm]'}
                      </span>
                      “{n.text}”
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
