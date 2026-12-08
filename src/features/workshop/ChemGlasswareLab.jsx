import { useState } from 'react';
import { FlaskConical, Info } from 'lucide-react';

const LAB_TOOLS = [
  {
    id: 'distillation',
    title: 'Chưng cất (Ống sinh hàn)',
    summary: 'Tách các chất lỏng trộn lẫn có nhiệt độ sôi khác nhau (vd: Ethanol 78,3°C và Nước 100°C).',
    parts: [
      { name: 'Bình cầu chưng cất', desc: 'Chứa hỗn hợp lỏng cần tách, đun nóng đều (thường thêm đá bọt chống sôi trào).' },
      { name: 'Nhiệt kế', desc: 'Đặt đầu bầu thủy ngân ngang nhánh bình cầu để theo dõi nhiệt độ hơi bay sang.' },
      { name: 'Ống sinh hàn (Quan trọng!)', desc: 'Nước làm lạnh BẮT BUỘC đi VÀO TỪ ĐẦU THẤP (dưới) và RA Ở ĐẦU CAO (trên) để ngập đầy ống và làm lạnh ngược dòng hiệu quả.' },
    ],
  },
  {
    id: 'extraction',
    title: 'Phễu chiết (Tách 2 lớp)',
    summary: 'Tách 2 chất lỏng KHÔNG tan vào nhau (vd: Dầu ăn + Nước, hoặc Benzene + Nước).',
    parts: [
      { name: 'Lớp chất lỏng trên', desc: 'Chất có khối lượng riêng nhỏ hơn (nhẹ hơn, vd: dầu, hexane) nổi ở trên.' },
      { name: 'Lớp chất lỏng dưới', desc: 'Chất có khối lượng riêng lớn hơn (nặng hơn, vd: nước, CHCl₃) chìm ở dưới và được xả ra trước qua khóa.' },
    ],
  },
  {
    id: 'chromatography',
    title: 'Sắc kí cột',
    summary: 'Tách các chất dựa trên sự khác nhau về tốc độ di chuyển trong pha động (dung môi) qua pha tĩnh (chất hấp phụ).',
    parts: [
      { name: 'Pha tĩnh (Silica gel / Al₂O₃)', desc: 'Nhồi cố định trong cột thủy tinh; chất bị hấp phụ mạnh đi chậm hơn.' },
      { name: 'Pha động (Dung môi rửa giải)', desc: 'Chảy từ trên xuống, kéo chất ít bị hấp phụ ra khỏi cột trước.' },
    ],
  },
  {
    id: 'precision',
    title: 'Độ chính xác dụng cụ',
    summary: 'Phân biệt nhóm dụng cụ đo chính xác (chuẩn độ/pha dung dịch chuẩn) và nhóm đo ước lượng.',
    parts: [
      { name: 'Chính xác cao: Pipette, Burette, Bình định mức', desc: 'Dùng để lấy thể tích chuẩn (25,00 mL) trong phân tích chuẩn độ.' },
      { name: 'Đo ước lượng: Ống đong, Cốc chia vạch (Becher)', desc: 'Chỉ dùng đong sơ bộ, không dùng lấy thể tích chính xác khi chuẩn độ.' },
    ],
  },
];

export default function ChemGlasswareLab() {
  const [tab, setTab] = useState('distillation');
  const [selectedPart, setSelectedPart] = useState(0);
  const current = LAB_TOOLS.find((t) => t.id === tab) || LAB_TOOLS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {LAB_TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setSelectedPart(0);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              tab === t.id ? 'prism-gradient text-white' : 'border border-slate-200 dark:border-white/10 text-slate-500'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" /> {t.title}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-center">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-4">
          {tab === 'distillation' && (
            <svg viewBox="0 0 360 200" className="w-full h-auto font-mono">
              <circle cx={75} cy={135} r={32} fill="rgba(168,85,247,0.25)" stroke="#a855f7" strokeWidth={2} />
              <rect x={68} y={60} width={14} height={45} fill="none" stroke="#94a3b8" strokeWidth={2} />
              <line x1={75} y1={45} x2={75} y2={95} stroke="#f43f5e" strokeWidth={2} />
              <line x1={82} y1={75} x2={250} y2={125} stroke="#cbd5e1" strokeWidth={3} />
              <rect x={125} y={84} width={95} height={24} rx={6} transform="rotate(16 125 84)" fill="rgba(34,211,238,0.2)" stroke="#22d3ee" strokeWidth={1.5} />
              <text x={210} y={142} fill="#22d3ee" fontSize="10" fontWeight="bold">Nước VÀO (dưới)</text>
              <text x={115} y={70} fill="#38bdf8" fontSize="10" fontWeight="bold">Nước RA (trên)</text>
              <path d="M250 135 L270 135 L282 178 L238 178 Z" fill="rgba(52,211,153,0.25)" stroke="#34d399" strokeWidth={1.8} />
            </svg>
          )}
          {tab === 'extraction' && (
            <svg viewBox="0 0 360 200" className="w-full h-auto font-mono">
              <path d="M140 30 L220 30 L195 125 L165 125 Z" fill="rgba(251,191,36,0.35)" stroke="#cbd5e1" strokeWidth={2} />
              <path d="M156 85 L204 85 L195 125 L165 125 Z" fill="rgba(34,211,238,0.35)" />
              <rect x={176} y={125} width={8} height={35} fill="#94a3b8" />
              <rect x={166} y={138} width={28} height={6} rx={2} fill="#a855f7" />
              <text x={225} y={62} fill="#fde68a" fontSize="10">Lớp nhẹ (trên)</text>
              <text x={225} y={108} fill="#67e8f9" fontSize="10">Lớp nặng (dưới)</text>
            </svg>
          )}
          {tab === 'chromatography' && (
            <svg viewBox="0 0 360 200" className="w-full h-auto font-mono">
              <rect x={160} y={25} width={40} height={140} rx={4} fill="rgba(148,163,184,0.15)" stroke="#cbd5e1" strokeWidth={2} />
              <rect x={162} y={55} width={36} height={12} fill="#a855f7" />
              <rect x={162} y={95} width={36} height={12} fill="#22d3ee" />
              <rect x={162} y={135} width={36} height={12} fill="#34d399" />
              <text x={215} y={65} fill="#d8b4fe" fontSize="10">Chất bám mạnh (chậm)</text>
              <text x={215} y={145} fill="#6ee7b7" fontSize="10">Chất ra trước (nhanh)</text>
            </svg>
          )}
          {tab === 'precision' && (
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 space-y-1">
                <div className="font-bold">Đo chính xác cao</div>
                <div>• Pipette bầu / vạch</div>
                <div>• Burette chuẩn độ</div>
                <div>• Bình định mức</div>
              </div>
              <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-300 space-y-1">
                <div className="font-bold">Đo ước lượng</div>
                <div>• Ống đong chia vạch</div>
                <div>• Cốc thủy tinh (Becher)</div>
                <div>• Bình tam giác (Erlen)</div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-200">
            <strong>Nguyên tắc:</strong> {current.summary}
          </div>
          {current.parts.map((part, idx) => (
            <button
              key={part.name}
              type="button"
              onClick={() => setSelectedPart(idx)}
              className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                selectedPart === idx
                  ? 'border-violet-500 bg-violet-500/15 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-violet-400" /> {part.name}
              </div>
              <div className="mt-1 opacity-90">{part.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
