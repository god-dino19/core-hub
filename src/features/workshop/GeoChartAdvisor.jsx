import { useState, useMemo } from 'react';
import {
  PieChart,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

const CHART_KEYWORDS = [
  {
    id: 'co_cau',
    label: 'Cơ cấu / Tỉ trọng / Quy mô & cơ cấu',
    hint: 'Ví dụ: "Cơ cấu GDP phân theo khu vực kinh tế năm 2020 và 2025"',
  },
  {
    id: 'chuyen_dich',
    label: 'Chuyển dịch cơ cấu / Thay đổi tỉ trọng nhiều năm',
    hint: 'Ví dụ: "Chuyển dịch cơ cấu nguồn điện giai đoạn 2015–2025"',
  },
  {
    id: 'quy_mo',
    label: 'Quy mô / So sánh / Sản lượng / Diện tích / Dân số',
    hint: 'Ví dụ: "Sản lượng lúa của các vùng năm 2025" hoặc "So sánh xuất – nhập khẩu"',
  },
  {
    id: 'toc_do',
    label: 'Tốc độ tăng trưởng / Diễn biến / Biến động (gốc 100%)',
    hint: 'Ví dụ: "Tốc độ tăng trưởng diện tích và sản lượng lúa 2015–2025"',
  },
  {
    id: 'ket_hop',
    label: '2 đại lượng khác đơn vị có mối quan hệ (không quy 100%)',
    hint: 'Ví dụ: "Diện tích (triệu ha) và năng suất lúa (tạ/ha) giai đoạn 2015–2025"',
  },
];

function adviseChart(keywordId, yearsBucket, unitType) {
  if (keywordId === 'toc_do') {
    return {
      chart: 'Biểu đồ Đường (Chỉ số %)',
      badge: 'Tốc độ tăng trưởng',
      color: 'cyan',
      why: 'Từ khóa "tốc độ tăng trưởng / diễn biến" yêu cầu quy đổi toàn bộ đối tượng về cùng năm gốc = 100% (đơn vị %). Biểu đồ Đường thể hiện rõ nhất xu hướng tăng/giảm qua các năm.',
      trap: 'Bẫy hay gặp: Bảng có 2 đơn vị khác nhau (triệu ha & triệu tấn) nhưng lệnh hỏi là "tốc độ tăng trưởng" → CHỌN ĐƯỜNG, KHÔNG chọn Kết hợp!',
      svgType: 'line',
    };
  }
  if (keywordId === 'ket_hop') {
    if (unitType === 'same') {
      return {
        chart: 'Biểu đồ Cột ghép',
        badge: 'Cùng đơn vị',
        color: 'violet',
        why: 'Nếu 2 đại lượng có CÙNG đơn vị đo và so sánh giá trị tuyệt đối qua các năm, dùng Cột ghép (tránh tách 2 trục tung gây rối).',
        trap: 'Chỉ dùng Kết hợp (Cột – Đường) khi 2 đại lượng KHÁC đơn vị đo (VD: triệu ha và tạ/ha; °C và mm).',
        svgType: 'bar',
      };
    }
    return {
      chart: 'Biểu đồ Kết hợp (Cột – Đường)',
      badge: '2 trục tung độc lập',
      color: 'amber',
      why: 'Có 2 nhóm đại lượng mang 2 đơn vị khác nhau nhưng liên hệ chặt chẽ (diện tích – sản lượng, lượng mưa – nhiệt độ, sản lượng – tốc độ).',
      trap: 'Không dùng Kết hợp nếu đề hỏi "tốc độ tăng trưởng" (khi đó phải đổi về % và vẽ Đường) hoặc nếu cả 2 đối tượng cùng đơn vị.',
      svgType: 'combo',
    };
  }
  if (keywordId === 'chuyen_dich') {
    if (yearsBucket === 'le3') {
      return {
        chart: 'Biểu đồ Tròn (hoặc Cột chồng %)',
        badge: '≤ 3 mốc thời gian',
        color: 'emerald',
        why: 'Khi hỏi cơ cấu/chuyển dịch nhưng chỉ có 1, 2 hoặc 3 mốc năm, biểu đồ Tròn (hoặc Cột chồng chuẩn hóa 100%) trực quan hơn Miền.',
        trap: 'Biểu đồ Miền BẮT BUỘC phải có từ 4 mốc thời gian liên tục trở lên.',
        svgType: 'pie',
      };
    }
    return {
      chart: 'Biểu đồ Miền',
      badge: '≥ 4 năm • Tổng = 100%',
      color: 'violet',
      why: 'Thể hiện sự chuyển dịch cơ cấu qua chuỗi ≥ 4 mốc thời gian liên tục (trục tung 0%–100%, tổng các thành phần bằng 100%).',
      trap: 'Không dùng Miền nếu bảng số liệu xếp theo vùng/quốc gia (không phải chuỗi thời gian) hoặc có < 4 năm.',
      svgType: 'area',
    };
  }
  if (keywordId === 'co_cau') {
    if (yearsBucket === 'ge4') {
      return {
        chart: 'Biểu đồ Miền',
        badge: '≥ 4 năm • Cơ cấu',
        color: 'violet',
        why: 'Bảng có ≥ 4 mốc năm và đề hỏi cơ cấu / tỉ trọng → loại Tròn, chọn Miền để thấy rõ xu hướng dịch chuyển tỉ trọng.',
        trap: 'Đề gài 4–5 năm nhưng vẫn đưa đáp án "Biểu đồ Tròn" để đánh lừa thí sinh đọc thiếu số năm.',
        svgType: 'area',
      };
    }
    return {
      chart: 'Biểu đồ Tròn',
      badge: '≤ 3 năm • Cơ cấu',
      color: 'emerald',
      why: 'Có ≤ 3 mốc thời gian (1, 2 hoặc 3 năm/địa điểm) và tổng các thành phần bằng 100%. Nếu kèm "quy mô và cơ cấu", vẽ bán kính R₂ = R₁√(S₂/S₁).',
      trap: 'Nếu bảng chỉ có 1 năm với nhiều vùng/nước và hỏi "so sánh quy mô" (không phải tỉ trọng nội bộ 100%) → chọn Cột, không chọn Tròn.',
      svgType: 'pie',
    };
  }
  return {
    chart: 'Biểu đồ Cột (Đơn / Ghép / Chồng)',
    badge: 'So sánh giá trị tuyệt đối',
    color: 'cyan',
    why: 'Dùng khi thể hiện quy mô, sản lượng, diện tích, dân số hoặc so sánh các đối tượng/vùng có cùng đơn vị (1 đối tượng → cột đơn; 2–3 đối tượng → cột ghép; tổng + thành phần tuyệt đối → cột chồng).',
    trap: 'Nếu có 2 đại lượng khác đơn vị qua nhiều năm (VD: diện tích & năng suất) → chọn Kết hợp thay vì Cột.',
    svgType: 'bar',
  };
}

function MiniChartPreview({ type }) {
  return (
    <svg viewBox="0 0 120 76" className="w-28 h-20 shrink-0 rounded-xl bg-slate-900/80 border border-white/10 p-1.5">
      {type === 'pie' && (
        <g transform="translate(60,38)">
          <circle r="26" fill="#06B6D4" fillOpacity="0.35" stroke="#06B6D4" strokeWidth="2" />
          <path d="M0,0 L0,-26 A26,26 0 0,1 24,10 Z" fill="#8B5CF6" fillOpacity="0.85" />
          <path d="M0,0 L24,10 A26,26 0 0,1 -18,19 Z" fill="#EC4899" fillOpacity="0.8" />
        </g>
      )}
      {type === 'area' && (
        <g>
          <polygon points="12,64 12,38 42,32 75,24 108,18 108,64" fill="#8B5CF6" fillOpacity="0.55" />
          <polygon points="12,64 12,48 42,46 75,40 108,35 108,64" fill="#06B6D4" fillOpacity="0.7" />
          <line x1="12" y1="14" x2="12" y2="64" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="12" y1="64" x2="108" y2="64" stroke="#94A3B8" strokeWidth="1.5" />
        </g>
      )}
      {type === 'bar' && (
        <g>
          <rect x="18" y="34" width="14" height="30" rx="2" fill="#06B6D4" />
          <rect x="38" y="22" width="14" height="42" rx="2" fill="#8B5CF6" />
          <rect x="64" y="28" width="14" height="36" rx="2" fill="#06B6D4" />
          <rect x="84" y="14" width="14" height="50" rx="2" fill="#8B5CF6" />
          <line x1="10" y1="64" x2="110" y2="64" stroke="#94A3B8" strokeWidth="1.5" />
        </g>
      )}
      {type === 'line' && (
        <g>
          <polyline points="14,52 42,40 74,30 106,16" fill="none" stroke="#06B6D4" strokeWidth="2.5" />
          <polyline points="14,52 42,46 74,42 106,34" fill="none" stroke="#EC4899" strokeWidth="2.5" />
          <circle cx="14" cy="52" r="3" fill="#fff" />
          <circle cx="106" cy="16" r="3" fill="#06B6D4" />
          <circle cx="106" cy="34" r="3" fill="#EC4899" />
          <line x1="10" y1="64" x2="110" y2="64" stroke="#94A3B8" strokeWidth="1.5" />
        </g>
      )}
      {type === 'combo' && (
        <g>
          <rect x="18" y="36" width="14" height="28" rx="2" fill="#06B6D4" fillOpacity="0.8" />
          <rect x="44" y="28" width="14" height="36" rx="2" fill="#06B6D4" fillOpacity="0.8" />
          <rect x="70" y="24" width="14" height="40" rx="2" fill="#06B6D4" fillOpacity="0.8" />
          <rect x="96" y="18" width="14" height="46" rx="2" fill="#06B6D4" fillOpacity="0.8" />
          <polyline points="25,44 51,32 77,36 103,16" fill="none" stroke="#FB923C" strokeWidth="2.5" />
          <circle cx="25" cy="44" r="2.5" fill="#FB923C" />
          <circle cx="103" cy="16" r="2.5" fill="#FB923C" />
          <line x1="10" y1="64" x2="114" y2="64" stroke="#94A3B8" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

const FORMULAS = [
  {
    id: 'density',
    name: '1. Mật độ dân số (người/km²)',
    formula: 'MĐDS = (Dân số (triệu người) × 1.000.000) / Diện tích (km²)',
    inputs: [
      { key: 'pop', label: 'Dân số (triệu người)', defaultVal: 102.3 },
      { key: 'area', label: 'Diện tích (km²)', defaultVal: 331344.8 },
    ],
    rounding: 'Làm tròn hàng đơn vị (số nguyên dương).',
    compute: (v) => {
      if (!v.area) return null;
      const raw = (v.pop * 1_000_000) / v.area;
      return {
        result: `${Math.round(raw)} người/km²`,
        steps: `(${v.pop} × 1.000.000) / ${v.area} = ${raw.toFixed(2)} ≈ ${Math.round(raw)} người/km²`,
      };
    },
  },
  {
    id: 'natural_growth',
    name: '2. Tỉ suất gia tăng dân số tự nhiên (%)',
    formula: 'Tg (%) = (Ts (‰) - Tt (‰)) / 10',
    inputs: [
      { key: 'ts', label: 'Tỉ suất sinh thô Ts (‰)', defaultVal: 13.7 },
      { key: 'tt', label: 'Tỉ suất tử thô Tt (‰)', defaultVal: 6.1 },
    ],
    rounding: 'Nhớ chia 10 để đổi từ phần nghìn (‰) sang phần trăm (%). Làm tròn 1 chữ số thập phân (tối đa 4 ký tự).',
    compute: (v) => {
      const pm = v.ts - v.tt;
      const pct = pm / 10;
      return {
        result: `${pct.toFixed(1).replace('.', ',')}% (${pm.toFixed(1).replace('.', ',')}‰)`,
        steps: `Tg = (${v.ts} - ${v.tt}) = ${pm.toFixed(2)}‰ → Chia 10 = ${pct.toFixed(2)}% ≈ ${pct.toFixed(1)}%`,
      };
    },
  },
  {
    id: 'yield',
    name: '3. Năng suất cây trồng (tạ/ha)',
    formula: 'Năng suất = (Sản lượng (triệu tấn) × 10) / Diện tích (triệu ha)',
    inputs: [
      { key: 'prod', label: 'Sản lượng (triệu tấn)', defaultVal: 43.4 },
      { key: 'area', label: 'Diện tích (triệu ha)', defaultVal: 7.12 },
    ],
    rounding: '1 tấn = 10 tạ; triệt tiêu bậc triệu rồi nhân 10. Làm tròn 1 chữ số thập phân.',
    compute: (v) => {
      if (!v.area) return null;
      const raw = (v.prod * 10) / v.area;
      return {
        result: `${raw.toFixed(1).replace('.', ',')} tạ/ha`,
        steps: `(${v.prod} × 10) / ${v.area} = ${raw.toFixed(3)} ≈ ${raw.toFixed(1)} tạ/ha`,
      };
    },
  },
  {
    id: 'food_per_capita',
    name: '4. Bình quân lương thực đầu người (kg/người)',
    formula: 'BQLT = (Sản lượng (triệu tấn) × 1.000) / Dân số (triệu người)',
    inputs: [
      { key: 'prod', label: 'Sản lượng lương thực (triệu tấn)', defaultVal: 43.4 },
      { key: 'pop', label: 'Dân số (triệu người)', defaultVal: 102.3 },
    ],
    rounding: '1 tấn = 1.000 kg; triệt tiêu bậc triệu rồi nhân 1.000. Làm tròn hàng đơn vị.',
    compute: (v) => {
      if (!v.pop) return null;
      const raw = (v.prod * 1000) / v.pop;
      return {
        result: `${Math.round(raw)} kg/người`,
        steps: `(${v.prod} × 1.000) / ${v.pop} = ${raw.toFixed(2)} ≈ ${Math.round(raw)} kg/người`,
      };
    },
  },
  {
    id: 'elec_per_capita',
    name: '5. Sản lượng điện bình quân đầu người (kWh/người)',
    formula: 'Điện/người = (Sản lượng điện (tỉ kWh) × 1.000) / Dân số (triệu người)',
    inputs: [
      { key: 'elec', label: 'Sản lượng điện (tỉ kWh)', defaultVal: 322.8 },
      { key: 'pop', label: 'Dân số (triệu người)', defaultVal: 102.3 },
    ],
    rounding: '1 tỉ / 1 triệu = 1.000. Làm tròn hàng đơn vị (VD: 3155 chiếm trọn 4 ô tô phiếu).',
    compute: (v) => {
      if (!v.pop) return null;
      const raw = (v.elec * 1000) / v.pop;
      return {
        result: `${Math.round(raw)} kWh/người`,
        steps: `(${v.elec} × 1.000) / ${v.pop} = ${raw.toFixed(2)} ≈ ${Math.round(raw)} kWh/người`,
      };
    },
  },
  {
    id: 'trade_balance',
    name: '6. Cán cân xuất nhập khẩu (tỉ USD)',
    formula: 'Cán cân XNK = Xuất khẩu (XK) - Nhập khẩu (NK)',
    inputs: [
      { key: 'xk', label: 'Xuất khẩu (tỉ USD)', defaultVal: 475.0 },
      { key: 'nk', label: 'Nhập khẩu (tỉ USD)', defaultVal: 454.9 },
    ],
    rounding: 'Dương (+) = Xuất siêu; Âm (-) = Nhập siêu (tô dấu - vào ô đầu tiên nếu âm).',
    compute: (v) => {
      const diff = v.xk - v.nk;
      const status = diff >= 0 ? 'Xuất siêu (thặng dư)' : 'Nhập siêu (thâm hụt)';
      return {
        result: `${diff.toFixed(1).replace('.', ',')} tỉ USD (${status})`,
        steps: `${v.xk} - ${v.nk} = ${diff.toFixed(2)} tỉ USD → ${status}`,
      };
    },
  },
  {
    id: 'trade_total',
    name: '7. Tổng kim ngạch XNK (tỉ USD)',
    formula: 'Tổng XNK = Xuất khẩu (XK) + Nhập khẩu (NK)',
    inputs: [
      { key: 'xk', label: 'Xuất khẩu (tỉ USD)', defaultVal: 475.0 },
      { key: 'nk', label: 'Nhập khẩu (tỉ USD)', defaultVal: 454.9 },
    ],
    rounding: 'Nếu biết trước Tổng (S) và Cán cân (D): XK = (S+D)/2; NK = (S-D)/2.',
    compute: (v) => {
      const sum = v.xk + v.nk;
      return {
        result: `${sum.toFixed(1).replace('.', ',')} tỉ USD`,
        steps: `${v.xk} + ${v.nk} = ${sum.toFixed(2)} tỉ USD (hàng đơn vị: ${Math.round(sum)})`,
      };
    },
  },
  {
    id: 'share',
    name: '8. Tỉ trọng cơ cấu (%)',
    formula: 'Tỉ trọng A (%) = (Giá trị A / Tổng giá trị) × 100',
    inputs: [
      { key: 'part', label: 'Giá trị thành phần A', defaultVal: 475.0 },
      { key: 'total', label: 'Tổng giá trị toàn bộ', defaultVal: 929.9 },
    ],
    rounding: 'So sánh biến động tỉ trọng giữa 2 năm dùng phép trừ, đơn vị là điểm phần trăm (%).',
    compute: (v) => {
      if (!v.total) return null;
      const raw = (v.part / v.total) * 100;
      return {
        result: `${raw.toFixed(1).replace('.', ',')}%`,
        steps: `(${v.part} / ${v.total}) × 100 = ${raw.toFixed(2)}% ≈ ${raw.toFixed(1)}%`,
      };
    },
  },
  {
    id: 'growth_rate',
    name: '9. Tốc độ tăng trưởng (gốc 100%)',
    formula: 'Chỉ số (%) = (Giá trị năm t / Giá trị năm gốc) × 100',
    inputs: [
      { key: 'valT', label: 'Giá trị năm t', defaultVal: 929.9 },
      { key: 'val0', label: 'Giá trị năm gốc', defaultVal: 786.9 },
    ],
    rounding: 'Phân biệt "Chỉ số tăng trưởng (%)" và "Mức tăng thêm (%) = Chỉ số - 100%".',
    compute: (v) => {
      if (!v.val0) return null;
      const idx = (v.valT / v.val0) * 100;
      const add = idx - 100;
      return {
        result: `Chỉ số: ${idx.toFixed(1).replace('.', ',')}% | Tăng thêm: ${add.toFixed(1).replace('.', ',')}%`,
        steps: `(${v.valT} / ${v.val0}) × 100 = ${idx.toFixed(2)}% | Tăng thêm = ${idx.toFixed(2)}% - 100% = ${add.toFixed(2)}%`,
      };
    },
  },
  {
    id: 'temp_amp',
    name: '10. Nhiệt độ TB năm & Biên độ nhiệt (°C)',
    formula: 't_TB = (Σ 12 tháng)/12  |  Δt = t_max - t_min',
    inputs: [
      { key: 'sum12', label: 'Tổng nhiệt độ 12 tháng (°C)', defaultVal: 299.5 },
      { key: 'tmax', label: 'Nhiệt độ tháng cao nhất (°C)', defaultVal: 31.4 },
      { key: 'tmin', label: 'Nhiệt độ tháng thấp nhất (°C)', defaultVal: 15.3 },
    ],
    rounding: 'Luôn dò đủ 12 tháng (tránh mặc định lấy tháng 7 trừ tháng 1 vì nhiều trạm cực đại tháng 4–6).',
    compute: (v) => {
      const avg = v.sum12 / 12;
      const amp = v.tmax - v.tmin;
      return {
        result: `TB: ${avg.toFixed(1).replace('.', ',')}°C | Biên độ: ${amp.toFixed(1).replace('.', ',')}°C`,
        steps: `TB = ${v.sum12} / 12 = ${avg.toFixed(3)} ≈ ${avg.toFixed(1)}°C | Biên độ = ${v.tmax} - ${v.tmin} = ${amp.toFixed(1)}°C`,
      };
    },
  },
];

export default function GeoChartAdvisor() {
  const [tab, setTab] = useState('chart'); // 'chart' | 'calc'
  const [keywordId, setKeywordId] = useState('co_cau');
  const [yearsBucket, setYearsBucket] = useState('le3'); // 'le3' | 'ge4'
  const [unitType, setUnitType] = useState('same'); // 'same' | 'diff'

  const [formulaId, setFormulaId] = useState(FORMULAS[0].id);
  const [inputsState, setInputsState] = useState(() => {
    const init = {};
    for (const f of FORMULAS) {
      init[f.id] = Object.fromEntries(f.inputs.map((inp) => [inp.key, String(inp.defaultVal)]));
    }
    return init;
  });

  const advice = useMemo(
    () => adviseChart(keywordId, yearsBucket, unitType),
    [keywordId, yearsBucket, unitType]
  );

  const activeFormula = FORMULAS.find((f) => f.id === formulaId) || FORMULAS[0];
  const activeVals = inputsState[activeFormula.id] || {};
  const numericVals = Object.fromEntries(
    Object.entries(activeVals).map(([k, v]) => [k, Number(String(v).replace(',', '.')) || 0])
  );
  const calcOut = activeFormula.compute(numericVals);

  const handleResetFormula = () => {
    setInputsState((prev) => ({
      ...prev,
      [activeFormula.id]: Object.fromEntries(
        activeFormula.inputs.map((inp) => [inp.key, String(inp.defaultVal)])
      ),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('chart')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            tab === 'chart'
              ? 'hsa-gradient text-white border-transparent shadow-sm shadow-cyan-500/25'
              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-cyan-400/50'
          }`}
        >
          <PieChart className="w-4 h-4" /> Bộ Nhận Diện 5 Loại Biểu Đồ
        </button>
        <button
          type="button"
          onClick={() => setTab('calc')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            tab === 'calc'
              ? 'prism-gradient text-white border-transparent shadow-sm shadow-violet-500/25'
              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-violet-400/50'
          }`}
        >
          <Calculator className="w-4 h-4" /> Máy Tính 10 Công Thức Địa Lí
        </button>
      </div>

      {tab === 'chart' ? (
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Chọn từ khóa lệnh hỏi trong đề
            </div>
            <div className="space-y-2">
              {CHART_KEYWORDS.map((kw) => (
                <button
                  key={kw.id}
                  type="button"
                  onClick={() => setKeywordId(kw.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                    keywordId === kw.id
                      ? 'border-cyan-400 bg-cyan-500/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-cyan-400/40'
                  }`}
                >
                  <div className="text-xs font-bold">{kw.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{kw.hint}</div>
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Số mốc thời gian
                </div>
                <div className="flex gap-2">
                  {[
                    { id: 'le3', label: '≤ 3 năm' },
                    { id: 'ge4', label: '≥ 4 năm' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setYearsBucket(opt.id)}
                      className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                        yearsBucket === opt.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-700 dark:text-cyan-200'
                          : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  3. Đơn vị bảng số liệu
                </div>
                <div className="flex gap-2">
                  {[
                    { id: 'same', label: 'Cùng đơn vị / %' },
                    { id: 'diff', label: '2 đơn vị khác' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setUnitType(opt.id)}
                      className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                        unitType === opt.id
                          ? 'bg-violet-500/20 border-violet-400 text-violet-700 dark:text-violet-200'
                          : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
                    <Sparkles className="w-3 h-3" /> {advice.badge}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-2">
                    {advice.chart}
                  </h3>
                </div>
                <MiniChartPreview type={advice.svgType} />
              </div>

              <div className="rounded-xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 p-3 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                <strong className="text-cyan-600 dark:text-cyan-300">Cơ sở nhận diện: </strong>
                {advice.why}
              </div>

              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-800 dark:text-amber-200 leading-relaxed flex gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <span>{advice.trap}</span>
              </div>
            </div>

            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Quy tắc 3 bước: (1) Đọc từ khóa lệnh hỏi → (2) Đếm số năm → (3) Soi đơn vị tính.
            </div>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {FORMULAS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormulaId(f.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  formulaId === f.id
                    ? 'prism-gradient text-white border-transparent shadow-sm'
                    : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-violet-400/50'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {activeFormula.name}
                </h3>
                <div className="mt-1 px-2.5 py-1 rounded-lg bg-slate-900 text-cyan-300 font-mono text-xs inline-block">
                  {activeFormula.formula}
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetFormula}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Mẫu 2025
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {activeFormula.inputs.map((inp) => (
                <label key={inp.key} className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {inp.label}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={activeVals[inp.key] ?? ''}
                    onChange={(e) =>
                      setInputsState((prev) => ({
                        ...prev,
                        [activeFormula.id]: {
                          ...prev[activeFormula.id],
                          [inp.key]: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-white/15 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                  />
                </label>
              ))}
            </div>

            {calcOut && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" /> Kết quả: <span className="font-mono text-sm">{calcOut.result}</span>
                </div>
                <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
                  {calcOut.steps}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
              <strong>Lưu ý đổi đơn vị &amp; làm tròn: </strong>
              {activeFormula.rounding}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
