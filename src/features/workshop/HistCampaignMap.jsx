import { useState } from 'react';
import { MapPin, Anchor } from 'lucide-react';

const CAMPAIGNS = [
  {
    id: 'vb1947',
    year: '1947',
    name: 'Việt Bắc Thu – Đông',
    x: 155,
    y: 42,
    type: 'Chống Pháp',
    meaning: 'Làm phá sản hoàn toàn chiến lược “đánh nhanh, thắng nhanh” của thực dân Pháp, bảo toàn cơ quan đầu não.',
  },
  {
    id: 'bg1950',
    year: '1950',
    name: 'Biên giới Thu – Đông',
    x: 195,
    y: 35,
    type: 'Chống Pháp',
    meaning: 'Chiến dịch chủ động tiến công lớn đầu tiên; khai thông đường liên lạc quốc tế, giành thế chủ động trên chiến trường chính Bắc Bộ.',
  },
  {
    id: 'dbp1954',
    year: '1954',
    name: 'Điện Biên Phủ',
    x: 92,
    y: 48,
    type: 'Chống Pháp',
    meaning: 'Đập tan hoàn toàn kế hoạch Nava, buộc Pháp ký Hiệp định Genève (21/7/1954), kết thúc 9 năm kháng chiến.',
  },
  {
    id: 'dk1960',
    year: '1960',
    name: 'Phong trào Đồng Khởi',
    x: 142,
    y: 235,
    type: 'Chống Mỹ',
    meaning: 'Chuyển cách mạng miền Nam từ thế giữ gìn lực lượng sang thế tiến công, làm lung lay chính quyền Ngô Đình Diệm.',
  },
  {
    id: 'hcm1975',
    year: '1975',
    name: 'Tổng tiến công Xuân 1975',
    x: 155,
    y: 215,
    type: 'Chống Mỹ',
    meaning: 'Gồm Tây Nguyên → Huế–Đà Nẵng → Chiến dịch Hồ Chí Minh (30/4/1975), giải phóng hoàn toàn miền Nam, thống nhất đất nước.',
  },
  {
    id: 'hs1974',
    year: '1974 / 1988',
    name: 'Hoàng Sa & Trường Sa',
    x: 245,
    y: 165,
    type: 'Chủ quyền Biển Đông',
    meaning: 'Việt Nam khẳng định chủ quyền lịch sử và pháp lý liên tục đối với 2 quần đảo Hoàng Sa & Trường Sa; thực thi UNCLOS 1982 và Luật Biển Việt Nam 2012.',
  },
];

export default function HistCampaignMap() {
  const [activeId, setActiveId] = useState(CAMPAIGNS[2].id);
  const active = CAMPAIGNS.find((c) => c.id === activeId) || CAMPAIGNS[0];

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-900 p-4 space-y-2">
        <div className="text-xs font-mono font-bold uppercase text-cyan-300 flex items-center gap-1.5">
          <MapPin className="w-4 h-4" /> Sơ đồ Chiến dịch & Chủ quyền Biển Đông (Bấm vào điểm)
        </div>
        <svg viewBox="0 0 300 280" className="w-full h-64 rounded-xl bg-slate-950 border border-white/10">
          {/* Stylized S-curve coastline of Vietnam */}
          <path
            d="M 130 22 Q 190 30 180 65 Q 145 100 178 140 Q 202 185 162 245 Q 130 260 115 235 Q 138 190 148 145 Q 112 95 92 55 Z"
            fill="rgba(139, 92, 246, 0.16)"
            stroke="#8B5CF6"
            strokeWidth="1.8"
          />
          {/* Sea label */}
          <text x="235" y="130" textAnchor="middle" fill="#38BDF8" fontSize="9" fontFamily="monospace" opacity="0.6">
            BIỂN ĐÔNG
          </text>
          {/* Points */}
          {CAMPAIGNS.map((c) => {
            const selected = c.id === activeId;
            return (
              <g
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={selected ? 9 : 6}
                  fill={c.type === 'Chủ quyền Biển Đông' ? '#06B6D4' : selected ? '#EC4899' : '#F43F5E'}
                  stroke="#fff"
                  strokeWidth={selected ? 2 : 1}
                />
                <text
                  x={c.x}
                  y={c.y - 11}
                  textAnchor="middle"
                  fill={selected ? '#FDE047' : '#CBD5E1'}
                  fontSize="8.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {c.year}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {CAMPAIGNS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveId(c.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition cursor-pointer ${
                  c.id === activeId
                    ? 'prism-gradient text-white border-transparent'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {c.year}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-500">
              <Anchor className="w-3.5 h-3.5" /> {active.type} • {active.year}
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {active.name}
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {active.meaning}
            </p>
          </div>
        </div>

        <div className="rounded-xl p-3 bg-violet-500/10 border border-violet-500/30 text-xs text-violet-700 dark:text-violet-200">
          Mẹo HSA Q02: Phân biệt <strong>Việt Bắc 1947</strong> (phản công, phá đánh nhanh thắng nhanh) vs <strong>Biên giới 1950</strong> (tiến công, giành thế chủ động).
        </div>
      </div>
    </div>
  );
}
