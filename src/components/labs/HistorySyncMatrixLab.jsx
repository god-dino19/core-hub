import { useState } from 'react';
import LabShell from './LabShell';

const ERAS = [
  {
    id: 'khang-chien-phap',
    label: '1945–1954 (Chống Pháp)',
    events: [
      {
        year: '1947',
        vn: 'Chiến dịch Việt Bắc Thu – Đông',
        world: 'Học thuyết Truman mở đầu Chiến tranh Lạnh (3/1947)',
        turning: 'Làm phá sản hoàn toàn chiến lược "đánh nhanh thắng nhanh" của Pháp.',
        coords: { x: 185, y: 52 },
      },
      {
        year: '1950',
        vn: 'Chiến dịch Biên giới Thu – Đông',
        world: 'Trung Quốc, Liên Xô công nhận & đặt quan hệ ngoại giao với VNDCCH',
        turning: 'Ta giành thế chủ động trên chiến trường chính Bắc Bộ (Lần đầu ta chủ động mở chiến dịch).',
        coords: { x: 215, y: 42 },
      },
      {
        year: '1954',
        vn: 'Chiến dịch Điện Biên Phủ & Hiệp định Giơ-ne-vơ',
        world: 'Phong trào giải phóng dân tộc châu Á – Phi dâng cao',
        turning: 'Đập tan kế hoạch Na-va, chấm dứt ách thống trị của thực dân Pháp ở Đông Dương.',
        coords: { x: 112, y: 66 },
      },
    ],
    trap: 'Bẫy HSA Lịch sử cực phổ biến: "Việt Bắc 1947" là chiến dịch PHẢN CÔNG (phá thế bao vây), còn "Biên giới 1950" mới là chiến dịch TIẾN CÔNG chủ động đầu tiên của ta!',
    microCheck: {
      question: 'Chiến thắng nào đánh dấu bước ngoặt quân ta giành được quyền chủ động trên chiến trường chính Bắc Bộ?',
      options: [
        'Chiến dịch Việt Bắc Thu – Đông 1947',
        'Chiến dịch Biên giới Thu – Đông 1950',
        'Chiến dịch Hòa Bình 1951–1952',
        'Chiến dịch Điện Biên Phủ 1954',
      ],
      correctIndex: 1,
      explanation: 'Chiến dịch Biên giới Thu – Đông 1950 là chiến dịch tiến công lớn đầu tiên, giúp ta khai thông biên giới Việt – Trung và giành quyền chủ động trên chiến trường chính Bắc Bộ.',
    },
  },
  {
    id: 'khang-chien-my',
    label: '1954–1975 (Chống Mỹ)',
    events: [
      {
        year: '1960',
        vn: 'Phong trào Đồng Khởi (Bến Tre)',
        world: '"Năm châu Phi" (17 nước châu Phi giành độc lập)',
        turning: 'Chuyển cách mạng miền Nam từ thế giữ gìn lực lượng sang thế TIẾN CÔNG.',
        coords: { x: 170, y: 204 },
      },
      {
        year: '1968',
        vn: 'Tổng tiến công và nổi dậy Tết Mậu Thân',
        world: 'ASEAN vừa thành lập (8/1967); phong trào phản chiến tại Mỹ bùng phát',
        turning: 'Làm lung lay ý chí xâm lược của Mỹ, buộc Mỹ ngồi vào bàn đàm phán Pa-ri.',
        coords: { x: 195, y: 122 },
      },
      {
        year: '1972',
        vn: '"Điện Biên Phủ trên không" (12 ngày đêm Hà Nội – Hải Phòng)',
        world: 'Mỹ – Trung ký Thông cáo Thượng Hải; hòa hoãn Đông – Tây',
        turning: 'Đánh bại cuộc tập kích B-52, buộc Mỹ ký Hiệp định Pa-ri (1/1973).',
        coords: { x: 178, y: 74 },
      },
      {
        year: '1975',
        vn: 'Tổng tiến công mùa Xuân 1975 (Tây Nguyên → Huế–Đà Nẵng → Hồ Chí Minh)',
        world: 'Định ước Hen-xin-ki (8/1975) xác lập cơ chế hợp tác châu Âu',
        turning: 'Giải phóng hoàn toàn miền Nam, thống nhất đất nước (30/4/1975).',
        coords: { x: 178, y: 192 },
      },
    ],
    trap: 'Phân biệt mốc ký Hiệp định Pa-ri (1973) do thắng lợi "Điện Biên Phủ trên không" 12/1972 quyết định, KHÔNG phải Tết Mậu Thân 1968 (Mậu Thân chỉ mở ra đàm phán Pa-ri).',
    microCheck: {
      question: 'Thắng lợi quân sự nào có tính chất quyết định buộc Mỹ phải ký Hiệp định Pa-ri (27/1/1973)?',
      options: [
        'Phong trào Đồng Khởi 1960',
        'Chiến thắng Ấp Bắc 1963',
        'Tổng tiến công Tết Mậu Thân 1968',
        'Chiến thắng "Điện Biên Phủ trên không" tháng 12/1972',
      ],
      correctIndex: 3,
      explanation: 'Chiến thắng 12 ngày đêm cuối năm 1972 đánh bại B-52 Mỹ trên bầu trời Hà Nội – Hải Phòng đã trực tiếp buộc Mỹ ký Hiệp định Pa-ri.',
    },
  },
  {
    id: 'doi-moi-asean',
    label: '1986–Nay (Đổi mới & Hội nhập)',
    events: [
      {
        year: '1986',
        vn: 'Đại hội VI — Mở đầu công cuộc Đổi mới toàn diện',
        world: 'Liên Xô cải tổ (Perestroika); xu thế toàn cầu hóa tăng tốc',
        turning: 'Chuyển sang kinh tế hàng hóa nhiều thành phần theo định hướng XHCN, trọng tâm đổi mới kinh tế.',
        coords: { x: 178, y: 74 },
      },
      {
        year: '1991',
        vn: 'Bình thường hóa quan hệ Việt – Trung; Cương lĩnh xây dựng đất nước',
        world: 'Liên Xô tan rã (12/1991) — Trật tự hai cực Ianta sụp đổ hoàn toàn',
        turning: 'Mở đường cho chính sách đối ngoại đa phương hóa, đa dạng hóa.',
        coords: { x: 185, y: 55 },
      },
      {
        year: '1995',
        vn: 'Gia nhập ASEAN (28/7/1995) & Bình thường hóa Việt – Mỹ (11/7/1995)',
        world: 'Tổ chức Thương mại Thế giới (WTO) chính thức hoạt động (1/1995)',
        turning: 'Phá vỡ hoàn toàn thế bao vây cấm vận, hội nhập sâu rộng khu vực và quốc tế.',
        coords: { x: 192, y: 128 },
      },
    ],
    trap: 'Bẫy GDPT 2018: Trọng tâm của đường lối Đổi mới 1986 ở Việt Nam là ĐỔI MỚI KINH TẾ (gắn với đổi mới chính trị từng bước vững chắc) — khác với Liên Xô ưu tiên cải tổ chính trị dẫn đến sụp đổ.',
    microCheck: {
      question: 'Sự kiện nào diễn ra trong năm 1995 đánh dấu bước ngoặt hội nhập khu vực của Việt Nam?',
      options: [
        'Việt Nam gia nhập Liên Hợp Quốc',
        'Việt Nam trở thành thành viên thứ 7 của ASEAN',
        'Việt Nam gia nhập WTO',
        'Việt Nam đăng cai Hội nghị APEC đầu tiên',
      ],
      correctIndex: 1,
      explanation: 'Ngày 28/7/1995, Việt Nam chính thức trở thành thành viên thứ 7 của ASEAN (LHQ là 1977, WTO là 2007).',
    },
  },
];

export default function HistorySyncMatrixLab({
  initialPreset = 'khang-chien-phap',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = ERAS.some((e) => e.id === initialPreset) ? initialPreset : 'khang-chien-phap';
  const [eraId, setEraId] = useState(validPreset);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const era = ERAS.find((e) => e.id === eraId) || ERAS[0];
  const curEv = era.events[selectedIdx] || era.events[0];

  return (
    <LabShell
      labId="history-sync-matrix"
      presets={ERAS.map((e) => ({ id: e.id, label: e.label }))}
      activePresetId={eraId}
      onSelectPreset={(id) => {
        setEraId(id);
        setSelectedIdx(0);
      }}
      onReset={() => setSelectedIdx(0)}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={[
        'Bước 1 (Gắn tọa độ thời gian đồng đại): Luôn đặt sự kiện Việt Nam cạnh bối cảnh Thế giới cùng năm để hiểu nguyên nhân khách quan.',
        'Bước 2 (Chốt từ khóa bước ngoặt): Mỗi chiến dịch chỉ cần nhớ 1 cụm từ khóa định danh duy nhất (VD: 1947 = phá đánh nhanh; 1950 = chủ động Bắc Bộ).',
        'Bước 3 (Loại nhiễu tuyệt đối hóa): Cảnh giác với các đáp án có từ "duy nhất", "hoàn toàn chấm dứt" sai mốc.',
      ]}
      liveBreakdown={
        <div className="space-y-2.5">
          <div className="font-mono text-xs font-bold text-[#9F1239] dark:text-rose-300">
            MỐC {curEv.year} • ĐỐI CHIẾU ĐỒNG ĐẠI
          </div>
          <div className="studio-subtle p-2.5 space-y-1 text-xs">
            <div className="font-bold text-[var(--text-primary)]">Việt Nam: {curEv.vn}</div>
            <div className="text-[var(--text-secondary)]">
              <strong>Thế giới cùng thời:</strong> {curEv.world}
            </div>
          </div>
          <div className="studio-subtle p-2.5 text-xs border-l-2 border-l-[#9F1239]">
            <strong className="text-[#9F1239] dark:text-rose-300">Bước ngoặt cần nhớ:</strong>{' '}
            {curEv.turning}
          </div>
        </div>
      }
      trapWarning={era.trap}
      microCheck={era.microCheck}
    >
      <div className="grid sm:grid-cols-12 gap-4 items-start">
        {/* Left: Sync Timeline Cards */}
        <div className="sm:col-span-7 space-y-2">
          {era.events.map((ev, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={ev.year}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full text-left p-3 rounded-lg border transition cursor-pointer space-y-1 ${
                  active
                    ? 'border-[#9F1239] bg-rose-500/10'
                    : 'border-[var(--border)] bg-[var(--bg-page)] hover:border-[var(--text-muted)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#9F1239] dark:text-rose-300">
                    {ev.year}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Bấm để soi đối chiếu
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                  {ev.vn}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  🌐 {ev.world}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Stylized Vietnam Campaign SVG Map */}
        <div className="sm:col-span-5 studio-subtle p-3 space-y-1.5">
          <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)] text-center">
            BẢN ĐỒ TỌA ĐỘ SỰ KIỆN
          </div>
          <svg viewBox="0 0 280 250" className="w-full h-[230px] rounded bg-[var(--bg-surface)]">
            {/* Stylized S-shape Vietnam silhouette */}
            <path
              d="M 110 38 C 145 25, 215 26, 224 55 C 218 82, 185 95, 194 118 C 212 142, 224 166, 204 192 C 188 214, 152 224, 146 208 C 145 192, 174 176, 175 152 C 175 128, 152 108, 134 92 C 115 76, 98 56, 110 38 Z"
              fill="rgba(159, 18, 57, 0.10)"
              stroke="#9F1239"
              strokeWidth="1.8"
            />
            {era.events.map((ev, idx) => {
              const active = idx === selectedIdx;
              return (
                <g
                  key={ev.year}
                  onClick={() => setSelectedIdx(idx)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={ev.coords.x}
                    cy={ev.coords.y}
                    r={active ? 8 : 5}
                    fill={active ? '#C2410C' : '#9F1239'}
                    fillOpacity={active ? 1 : 0.6}
                  />
                  <text
                    x={ev.coords.x + 11}
                    y={ev.coords.y + 4}
                    fontSize="10.5"
                    fontFamily="JetBrains Mono"
                    fontWeight="800"
                    fill={active ? '#C2410C' : 'var(--text-secondary)'}
                  >
                    {ev.year}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </LabShell>
  );
}
