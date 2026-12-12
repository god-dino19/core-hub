import { useRef, useState } from 'react';
import {
  Atom,
  BookOpenText,
  Box,
  Dna,
  FlaskConical,
  Globe2,
  Landmark,
  LineChart,
  Sparkles,
} from 'lucide-react';
import MathGraphExplorer from '../../features/workshop/MathGraphExplorer';
import Math3dGeometry from '../../features/workshop/Math3dGeometry';
import Phys12ModernLab from './Phys12ModernLab';
import ChemLabSimulator from './ChemLabSimulator';
import TsaBioExperimentLab from './TsaBioExperimentLab';
import LiteratureOutlineLab from './LiteratureOutlineLab';
import HistoryMindmapLab from './HistoryMindmapLab';
import GeographyAtlasLab from './GeographyAtlasLab';

const PRO_LABS = [
  {
    id: 'math-graph-explorer',
    subject: 'Toán 2D',
    badge: '4 Chế độ Pro',
    title: 'Phòng Lab Vẽ Hình Toán 2D Đa Năng',
    desc: 'Khảo sát hàm bậc 3 & phân thức 1/1–2/1, Quy hoạch tuyến tính Max/Min, Ba đường Conic & Lượng giác đồng bộ.',
    accent: 'violet',
    Icon: LineChart,
    component: MathGraphExplorer,
  },
  {
    id: 'math-3d-geometry',
    subject: 'Toán 3D & Oxyz',
    badge: 'Xoay 360° • 2 Tab',
    title: 'Phòng Lab Không Gian 3D & Hệ Trục Oxyz',
    desc: '8 mô hình hình học 11–12 dựng từng bước + chiếu phẳng đáy 2D và máy vẽ tọa độ Oxyz tự do.',
    accent: 'violet',
    Icon: Box,
    component: Math3dGeometry,
  },
  {
    id: 'phys12-modern-lab',
    subject: 'Vật lí 12',
    badge: '3 Tab Thực nghiệm',
    title: 'Phòng Lab Vật Lí 12 Hiện Đại',
    desc: 'Đồ thị chuyển thể T(Q), 3 đẳng quá trình khí lí tưởng đồng bộ, cảm ứng điện từ Φ–e và phân rã phóng xạ.',
    accent: 'cyan',
    Icon: Atom,
    component: Phys12ModernLab,
  },
  {
    id: 'chem-lab-simulator',
    subject: 'Hóa học',
    badge: '3 Tab Mô phỏng',
    title: 'Phòng Thí Nghiệm Hóa Học Tổng Hợp',
    desc: 'Chuẩn độ Acid–Base & Le Chatelier, Pin Galvani & Điện phân Faraday, máy đọc Phổ IR & Phổ khối MS.',
    accent: 'emerald',
    Icon: FlaskConical,
    component: ChemLabSimulator,
  },
  {
    id: 'tsa-bio-experiment-lab',
    subject: 'Sinh học TSA',
    badge: 'Đa biến TSA',
    title: 'Phòng Lab Thí Nghiệm Sinh Học Đa Biến',
    desc: 'Động học Enzyme Catalase đa biến, Thẩm thấu màng sinh chất, Cân bằng Hardy–Weinberg & 3 bước Phả hệ.',
    accent: 'rose',
    Icon: Dna,
    component: TsaBioExperimentLab,
  },
  {
    id: 'literature-outline-lab',
    subject: 'Ngữ văn & Đọc hiểu',
    badge: 'THPT • HSA • TSA',
    title: 'Xưởng Dàn Ý & Giải Mã Đọc Hiểu Ngữ Văn',
    desc: 'Dàn ý khung ngoài SGK, công cụ cắt tỉa Chủ–Vị phát hiện lỗi câu đơn HSA, Hán Việt & quét bẫy đọc hiểu TSA.',
    accent: 'pink',
    Icon: BookOpenText,
    component: LiteratureOutlineLab,
  },
  {
    id: 'history-mindmap-lab',
    subject: 'Lịch sử',
    badge: 'HSA KHXH',
    title: 'Trục Thời Gian & Ma Trận So Sánh Lịch Sử',
    desc: 'Thẻ nhớ trọng tâm 4 dòng, bảng đối chiếu song song sự kiện/chiến dịch và giải mã tư liệu gốc.',
    accent: 'amber',
    Icon: Landmark,
    component: HistoryMindmapLab,
  },
  {
    id: 'geography-atlas-lab',
    subject: 'Địa lí',
    badge: 'Atlas 34 Tỉnh/TP',
    title: 'Xưởng Biểu Đồ, Nhân–Quả & Atlas 34 Tỉnh/Thành',
    desc: 'Máy chọn biểu đồ 5 giây, máy tính 10 công thức cảnh báo đổi đơn vị, gió mùa–Phơn & tra cứu 34 tỉnh + 13 đặc khu.',
    accent: 'cyan',
    Icon: Globe2,
    component: GeographyAtlasLab,
  },
];

export default function AllLabsHub() {
  const [activeId, setActiveId] = useState(PRO_LABS[0].id);
  const stageRef = useRef(null);

  const activeLab = PRO_LABS.find((l) => l.id === activeId) || PRO_LABS[0];
  const ActiveComp = activeLab.component;

  const handlePick = (id) => {
    setActiveId(id);
    if (stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bento-card p-6 border-l-4 border-l-cyan-400 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
            <Sparkles className="w-4 h-4" /> Trung tâm Phòng Lab Học Tập • 8 Bộ Lab Pro
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Phòng Lab Tương Tác Toàn Diện (Toán – Lý – Hóa – Sinh – Văn – Sử – Địa)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Chọn bất kỳ bộ Lab nào bên dưới để thực hành trực quan ngay lập tức, đồng bộ hoàn toàn với 166 bài học HSA &amp; TSA.
          </p>
        </div>
      </div>

      {/* 8 Lab Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {PRO_LABS.map((lab) => {
          const Icon = lab.Icon;
          const isSelected = lab.id === activeId;
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => handlePick(lab.id)}
              className={`bento-card p-4 text-left space-y-2 transition-all cursor-pointer ${
                isSelected
                  ? 'border-cyan-400 ring-2 ring-cyan-500/35 shadow-lg shadow-cyan-500/15'
                  : 'bento-card-hover'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">
                  <Icon className="w-3 h-3" /> {lab.subject}
                </span>
                <span className="font-mono text-[10px] text-cyan-300">{lab.badge}</span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {lab.title}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {lab.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Lab Stage */}
      <div ref={stageRef} className="bento-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
              {activeLab.subject} • {activeLab.badge}
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {activeLab.title}
            </h2>
          </div>
        </div>
        <ActiveComp />
      </div>
    </div>
  );
}
