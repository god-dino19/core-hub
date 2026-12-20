import { lazy, Suspense, useMemo, useState } from 'react';
import { Calculator, X, Search, ExternalLink } from 'lucide-react';

const CasioMasterAcademy = lazy(() => import('../../features/workshop/CasioMasterAcademy'));

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const QUICK_SOLVERS = [
  {
    id: 'verify',
    tag: 'Kiểm chứng',
    title: 'Verify ON (Thử Đúng/Sai biểu thức)',
    fx880: 'HOME → Verify → Nhập biểu thức → EXE (TRUE/FALSE)',
    fx580: 'MENU → C (Verify) — hoặc bấm SHIFT + [x] trong Calculate để bật Verify',
    tip: 'Dùng để thử nhanh đẳng thức logarit, lượng giác hoặc kết quả rút gọn.',
  },
  {
    id: 'table',
    tag: 'Hàm số',
    title: 'Table f(x) (Dò nghiệm, min/max, tiệm cận)',
    fx880: 'HOME → Table → Define f(x) → Table Range (Start/End/Step)',
    fx580: 'MENU → 8 (Table) → Nhập f(x) → Chọn khoảng Start/End/Step',
    tip: 'Tắt g(x) trong Setup để mở tối đa 45 dòng: Step = (End − Start) / 44 (nếu dùng 2 hàm f, g tối đa 30 dòng → chia 29).',
  },
  {
    id: 'solve',
    tag: 'Phương trình',
    title: 'Shift Solve (Dò nghiệm xấp xỉ f(x) = 0)',
    fx880: 'HOME → Equation → Solver → Nhập pt → Execute',
    fx580: 'Nhập pt → SHIFT → CALC (SOLVE) → Nhập giá trị mồi → =',
    tip: 'Sau khi ra nghiệm x₁, lấy pt chia cho (x − x₁) để dò nghiệm tiếp theo.',
  },
  {
    id: 'preans',
    tag: 'Dãy số TSA',
    title: 'PreAns (Truy hồi 2 bước uₙ₊₂ = a·uₙ₊₁ + b·uₙ)',
    fx880: 'Nhập u₁ EXE → u₂ EXE → Nhập a×Ans + b×PreAns → EXE liên tiếp',
    fx580: 'Không có PreAns; dùng biến nhớ A, B hoặc đếm tay từng bước',
    tip: 'Lợi thế tốc độ lớn của fx-880BTG trong câu dãy số quy nạp TSA.',
  },
  {
    id: 'stddev',
    tag: 'Thống kê',
    title: 'Phương sai & Độ lệch chuẩn ghép nhóm (σx)',
    fx880: 'HOME → Statistics → 1-Var → TOOLS → Frequency On → 1-Var Results',
    fx580: 'SHIFT → MENU → ↓ → 3 (Stats) → On → MENU → 6 → 1 → OPTN → 2',
    tip: 'Luôn lấy σx (chia cho N) theo SGK 2018; tránh nhầm với sx (mẫu n − 1).',
  },
  {
    id: 'vector',
    tag: 'Oxyz',
    title: 'Tích có hướng & Vô hướng Vector 3D',
    fx880: 'HOME → Vector → Nhập VctA, VctB → CATALOG → Vector → Cross/Dot',
    fx580: 'MENU → 5 (Vector) → OPTN → VctA × VctB hoặc Dot Product',
    tip: 'Áp dụng cho khoảng cách 2 đường chéo nhau, góc đường–mặt và thể tích.',
  },
  {
    id: 'deriv-int',
    tag: 'Giải tích',
    title: 'Đạo hàm tại x₀ & Tích phân xác định',
    fx880: 'CATALOG → Func Analysis → Derivative / Integration',
    fx580: 'SHIFT + phím ∫dx (đạo hàm) hoặc phím ∫dx (tích phân)',
    tip: 'Kiểm tra dấu đạo hàm tại x₀ ± 0.001 để xác định đồng biến/nghịch biến.',
  },
  {
    id: 'spreadsheet',
    tag: 'Lãi kép',
    title: 'Spreadsheet (Lập bảng lãi kép & trả góp)',
    fx880: 'HOME → Spreadsheet → Ô A2 = A1*(1+r)-X → TOOLS → Fill Formula',
    fx580: 'fx-580VN X không có Spreadsheet; dùng phím Ans lặp = cho dãy truy hồi',
    tip: 'Rất hiệu quả khi giải bài toán tài chính/tăng trưởng TSA nhiều kỳ.',
  },
  {
    id: 'prime',
    tag: 'Số học',
    title: 'Phân tích thừa số nguyên tố (FACT)',
    fx880: 'Nhập số → EXE → FORMAT → Prime Factor',
    fx580: 'Nhập số → = → SHIFT → FACT (phím °\'")',
    tip: 'Đếm số ước nguyên dương nhanh từ số mũ: (a+1)(b+1)...',
  },
];

export default function CasioQuickDrawer({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [fullAcademy, setFullAcademy] = useState(false);

  const filtered = useMemo(() => {
    const q = stripAccents(query.trim());
    if (!q) return QUICK_SOLVERS;
    return QUICK_SOLVERS.filter((c) => {
      const hay = stripAccents(`${c.title} ${c.tag} ${c.fx880} ${c.fx580} ${c.tip}`);
      return q.split(/\s+/).every((tk) => hay.includes(tk));
    });
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ngăn tra cứu nhanh Casio fx-880BTG và fx-580VN X"
    >
      <div
        className={`h-full bg-[var(--bg-surface)] border-l border-[var(--border)] flex flex-col w-full ${
          fullAcademy ? 'max-w-4xl' : 'max-w-lg'
        } transition-all duration-200`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Calculator className="w-5 h-5 text-[var(--accent)] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[var(--text-primary)] truncate">
                Casio fx-880BTG / fx-580VN X
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Tra cứu phím bấm nhanh cho Toán, Vật lí &amp; Hóa học
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setFullAcademy((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {fullAcademy ? 'Thu gọn' : 'Mở Học viện đầy đủ'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng ngăn Casio"
              className="p-2 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {fullAcademy ? (
            <Suspense
              fallback={
                <div className="py-12 text-center text-xs text-[var(--text-muted)]">
                  Đang nạp Học viện Casio...
                </div>
              }
            >
              <CasioMasterAcademy />
            </Suspense>
          ) : (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm: Verify, PreAns, Table, σx, Vector, Solve..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-page)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="space-y-3">
                {filtered.map((item) => (
                  <div key={item.id} className="studio-card p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h3>
                      <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
                        {item.tag}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <div className="studio-subtle p-2">
                        <span className="font-mono font-bold text-[#0284C7] mr-1.5">fx-880:</span>
                        <span className="font-mono text-[var(--text-primary)]">{item.fx880}</span>
                      </div>
                      <div className="studio-subtle p-2">
                        <span className="font-mono font-bold text-[var(--text-muted)] mr-1.5">fx-580:</span>
                        <span className="font-mono text-[var(--text-secondary)]">{item.fx580}</span>
                      </div>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">{item.tip}</p>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <p className="text-center text-sm text-[var(--text-muted)] py-8">
                    Không có thao tác Casio khớp từ khóa "{query}".
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
