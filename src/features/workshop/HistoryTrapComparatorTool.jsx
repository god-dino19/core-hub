import { useState } from 'react';
import { Eye, EyeOff, Columns2, RefreshCw } from 'lucide-react';

const TRAP_GROUPS = [
  {
    id: 'hien-thuc-nhan-thuc',
    title: 'Hiện thực vs. Nhận thức lịch sử',
    columns: ['Hiện thực lịch sử', 'Nhận thức lịch sử'],
    rows: [
      { label: 'Bản chất tồn tại', values: ['Khách quan, độc lập với ý thức con người.', 'Chủ quan, phụ thuộc góc nhìn, sử liệu, trình độ.'] },
      { label: 'Tính biến đổi', values: ['Duy nhất, bất biến, chỉ xảy ra 1 lần.', 'Đa dạng, có thể thay đổi/bổ sung khi có tư liệu mới.'] },
      { label: 'Bẫy HSA hay gài', values: ['Nói hiện thực có thể sửa đổi theo thời đại → SAI.', 'Nói nhận thức luôn phản ánh 100% hiện thực → SAI.'] },
    ],
    flashcard: 'Hiện thực = Gốc (khách quan, bất biến) | Nhận thức = Ảnh phản chiếu (chủ quan, đa dạng).',
  },
  {
    id: 'khang-chien-phap',
    title: 'Việt Bắc 1947 vs. Biên giới 1950 vs. ĐBP 1954',
    columns: ['Việt Bắc (Thu–Đông 1947)', 'Biên giới (Thu–Đông 1950)', 'Điện Biên Phủ (1954)'],
    rows: [
      { label: 'Loại hình chiến dịch', values: ['Phản công', 'Chủ động tiến công', 'Tiến công chiến lược quyết định'] },
      { label: 'Kế hoạch địch bị phá', values: ['Đánh nhanh thắng nhanh', 'Kế hoạch Rơ-ve (khóa biên giới)', 'Kế hoạch Nava'] },
      { label: 'Ý nghĩa bước ngoặt', values: ['Bảo vệ cơ quan đầu não kháng chiến.', 'Giành thế chủ động trên chiến trường chính Bắc Bộ.', 'Buộc Pháp ký Hiệp định Giơ-ne-vơ.'] },
    ],
    flashcard: 'Việt Bắc 47 = Phản công | Biên giới 50 = Chủ động tiến công | Điện Biên Phủ 54 = Quyết chiến chiến lược.',
  },
  {
    id: 'khang-chien-my',
    title: 'Chiến tranh đặc biệt vs. Cục bộ vs. Việt Nam hóa',
    columns: ['Chiến tranh đặc biệt (1961–1965)', 'Chiến tranh cục bộ (1965–1968)', 'Việt Nam hóa chiến tranh (1969–1973)'],
    rows: [
      { label: 'Lực lượng nòng cốt', values: ['Quân đội Sài Gòn + cố vấn Mỹ.', 'Quân viễn chinh Mỹ + đồng minh + quân SG.', 'Quân đội Sài Gòn (rút dần quân Mỹ) + hỏa lực Mỹ.'] },
      { label: 'Thủ đoạn đặc trưng', values: ['Ấp chiến lược, trực thăng vận, thiết xa vận.', 'Tìm diệt & Bình định (2 gọng kìm).', 'Mở rộng chiến tranh sang Lào, Campuchia.'] },
      { label: 'Thắng lợi tiêu biểu', values: ['Ấp Bắc (1963), Bình Giã, Ba Gia.', 'Vạn Tường (1965), Tết Mậu Thân (1968).', 'Đường 9 – Nam Lào (1971), Tiến công 1972.'] },
    ],
    flashcard: 'Đặc biệt = Quân SG | Cục bộ = Quân Mỹ trực tiếp | Việt Nam hóa = Dùng người Việt đánh người Việt.',
  },
  {
    id: 'gionevo-pari',
    title: 'Hiệp định Giơ-ne-vơ (1954) vs. Pa-ri (1973)',
    columns: ['Hiệp định Giơ-ne-vơ (21/07/1954)', 'Hiệp định Pa-ri (27/01/1973)'],
    rows: [
      { label: 'Bối cảnh dẫn tới ký', values: ['Chiến thắng Điện Biên Phủ (07/05/1954).', 'Trận "Điện Biên Phủ trên không" (12/1972).'] },
      { label: 'Tính chất cuộc đàm phán', values: ['Hội nghị đa phương (có sự chi phối của nước lớn).', 'Đàm phán song phương/4 bên, Việt Nam giữ thế chủ động.'] },
      { label: 'Kết quả cốt lõi', values: ['Chấm dứt chiến tranh Đông Dương, tạm chia cắt ở vĩ tuyến 17.', 'Mỹ cam kết rút hết quân, công nhận độc lập chủ quyền toàn vẹn.'] },
    ],
    flashcard: 'Giơ-ne-vơ 1954: Pháp rút, tạm chia 2 miền | Pa-ri 1973: Mỹ cút, tạo thời cơ "đánh cho ngụy nhào".',
  },
  {
    id: 'cai-cach-phong-kien',
    title: 'Cải cách Hồ Quý Ly vs. Lê Thánh Tông vs. Minh Mạng',
    columns: ['Hồ Quý Ly (cuối TK XIV – đầu XV)', 'Lê Thánh Tông (nửa sau TK XV)', 'Minh Mạng (nửa đầu TK XIX)'],
    rows: [
      { label: 'Trọng tâm nổi bật', values: ['Hạn điền, hạn nô, tiền giấy Thông bảo hội sao, súng thần cơ.', 'Luật Hồng Đức, 13 đạo thừa tuyên, chế độ khoa cử Nho học.', 'Chia cả nước thành 30 tỉnh và 1 phủ Thừa Thiên, bỏ Bắc Thành/Gia Định Thành.'] },
      { label: 'Điểm chung mục tiêu', values: ['Tập trung quyền lực trung ương, ổn định xã hội.', 'Tăng cường quân chủ chuyên chế, thống nhất hành chính.', 'Củng cố bộ máy nhà nước thống nhất từ Bắc vào Nam.'] },
    ],
    flashcard: 'Hồ Quý Ly = Tiền giấy & Hạn điền/nô | Lê Thánh Tông = 13 đạo & Hồng Đức | Minh Mạng = 30 tỉnh & 1 phủ.',
  },
];

/**
 * Bảng Đối Chiếu 2–3 Cột Chống Bẫy HSA Q02 (hist-trap-comparator):
 * - Chọn cặp hay bị đánh tráo khái niệm
 * - Chế độ Ẩn ô để tự kiểm tra (Active Recall) + Flashcard từ khóa bản chất
 */
export default function HistoryTrapComparatorTool() {
  const [groupId, setGroupId] = useState(TRAP_GROUPS[0].id);
  const [activeRecall, setActiveRecall] = useState(false);
  const [revealedCells, setRevealedCells] = useState({});
  const [showFlashcard, setShowFlashcard] = useState(false);

  const group = TRAP_GROUPS.find((g) => g.id === groupId) || TRAP_GROUPS[0];

  const handleToggleRecall = () => {
    setActiveRecall((r) => !r);
    setRevealedCells({});
  };

  const toggleCell = (key) => {
    if (!activeRecall) return;
    setRevealedCells((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      {/* Selector */}
      <div className="flex flex-wrap gap-2">
        {TRAP_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              setGroupId(g.id);
              setRevealedCells({});
              setShowFlashcard(false);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              groupId === g.id
                ? 'hsa-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            {g.title}
          </button>
        ))}
      </div>

      {/* Active Recall Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
          <Columns2 className="w-4 h-4 text-cyan-500" />
          <span>Bảng đối chiếu chống bẫy đánh tráo khái niệm</span>
        </div>

        <button
          type="button"
          onClick={handleToggleRecall}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
            activeRecall
              ? 'bg-amber-500 text-white border-amber-500'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300'
          }`}
        >
          {activeRecall ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {activeRecall ? 'Đang bật Active Recall (Bấm vào ô để mở)' : 'Bật chế độ Ẩn ô tự kiểm tra'}
        </button>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/15">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-white/15">
              <th className="px-3 py-2.5 font-bold text-slate-900 dark:text-white border-r border-slate-200 dark:border-white/10 w-36">
                Tiêu chí
              </th>
              {group.columns.map((col, idx) => (
                <th
                  key={idx}
                  className="px-3 py-2.5 font-bold text-cyan-700 dark:text-cyan-300 border-r last:border-r-0 border-slate-200 dark:border-white/10"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {group.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="border-b last:border-b-0 border-slate-200 dark:border-white/10 odd:bg-white/60 even:bg-slate-50/60 dark:odd:bg-slate-950/40 dark:even:bg-slate-900/40"
              >
                <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white border-r border-slate-200 dark:border-white/10 align-top">
                  {row.label}
                </td>
                {row.values.map((val, cIdx) => {
                  const key = `${rIdx}-${cIdx}`;
                  const hidden = activeRecall && !revealedCells[key];
                  return (
                    <td
                      key={cIdx}
                      onClick={() => toggleCell(key)}
                      className={`px-3 py-2.5 align-top border-r last:border-r-0 border-slate-200 dark:border-white/10 transition ${
                        activeRecall ? 'cursor-pointer hover:bg-cyan-500/10' : ''
                      }`}
                    >
                      {hidden ? (
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                          Bấm để nhớ lại...
                        </span>
                      ) : (
                        <span className="text-slate-700 dark:text-slate-200">{val}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Flashcard Từ khóa bản chất */}
      <button
        type="button"
        onClick={() => setShowFlashcard((s) => !s)}
        className="w-full text-left rounded-2xl border border-cyan-500/35 bg-cyan-500/10 p-4 flex items-center justify-between gap-3 cursor-pointer"
      >
        <div className="space-y-1">
          <div className="text-[11px] font-mono font-bold text-cyan-600 dark:text-cyan-300 uppercase">
            Flashcard từ khóa bản chất (Bấm để {showFlashcard ? 'ẩn' : 'lật'})
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
            {showFlashcard ? group.flashcard : `Tóm tắt 1 dòng phân biệt: ${group.title}`}
          </div>
        </div>
        <RefreshCw className="w-4 h-4 text-cyan-500 shrink-0" />
      </button>
    </div>
  );
}
