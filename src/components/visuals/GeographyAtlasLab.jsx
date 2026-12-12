import { useMemo, useState } from 'react';
import { BarChart3, Calculator, MapPin, Search, Wind } from 'lucide-react';

const TABS = [
  { id: 'chart_calc', label: '1. Chọn Biểu đồ & 10 Công thức', icon: BarChart3 },
  { id: 'climate', label: '2. Chuỗi Nhân–Quả Khí hậu', icon: Wind },
  { id: 'atlas34', label: '3. Atlas 34 Tỉnh & 13 Đặc khu', icon: MapPin },
];

const CHART_RULES = [
  {
    id: 'pie',
    keyword: 'Cơ cấu, tỉ trọng (1–3 năm, tổng = 100%)',
    chart: 'Biểu đồ TRÒN',
    note: 'Nếu có 2–3 năm và đổi quy mô, vẽ các hình tròn có bán kính tỉ lệ theo √Tổng.',
  },
  {
    id: 'area',
    keyword: 'Chuyển dịch cơ cấu nhiều năm (≥ 4 năm)',
    chart: 'Biểu đồ MIỀN',
    note: 'Trục tung luôn từ 0% đến 100%, tuyệt đối không dùng cho số liệu tuyệt đối.',
  },
  {
    id: 'line',
    keyword: 'Tốc độ tăng trưởng (%), năm gốc = 100%',
    chart: 'Biểu đồ ĐƯỜNG',
    note: 'Nhận diện qua cụm từ "tốc độ tăng trưởng", "chỉ số phát triển" qua nhiều năm.',
  },
  {
    id: 'bar',
    keyword: 'So sánh quy mô, sản lượng (đơn vị thực)',
    chart: 'Biểu đồ CỘT (đơn / ghép / chồng)',
    note: 'Dùng khi đề cho giá trị tuyệt đối (triệu tấn, tỉ kWh, nghìn ha).',
  },
  {
    id: 'combo',
    keyword: '2 đại lượng khác đơn vị (VD: Nhiệt độ °C & Lượng mưa mm)',
    chart: 'Biểu đồ KẾT HỢP (Cột + Đường)',
    note: 'Bắt buộc có 2 trục tung với 2 đơn vị khác nhau ở hai bên.',
  },
];

const GEO_FORMULAS = [
  { id: 'density', name: 'Mật độ dân số (người/km²)', aLabel: 'Dân số (triệu người)', bLabel: 'Diện tích (nghìn km²)', warn: 'Cảnh báo: Triệu người → ×1.000.000; Nghìn km² → ×1.000 (hệ số ×1.000)!', calc: (a, b) => (b ? (a * 1000) / b : 0), unit: 'người/km²' },
  { id: 'yield', name: 'Năng suất cây trồng (tạ/ha)', aLabel: 'Sản lượng (nghìn tấn)', bLabel: 'Diện tích (nghìn ha)', warn: 'Cảnh báo: 1 tấn = 10 tạ ⇒ Năng suất (tạ/ha) = (Sản lượng / Diện tích) × 10!', calc: (a, b) => (b ? (a / b) * 10 : 0), unit: 'tạ/ha' },
  { id: 'gdp_pc', name: 'GDP bình quân đầu người (USD)', aLabel: 'GDP (tỉ USD)', bLabel: 'Dân số (triệu người)', warn: 'Cảnh báo: Tỉ / Triệu = ×1.000 USD/người!', calc: (a, b) => (b ? (a * 1000) / b : 0), unit: 'USD/người' },
  { id: 'forest', name: 'Độ che phủ rừng (%)', aLabel: 'Diện tích rừng (nghìn ha)', bLabel: 'Tổng DT tự nhiên (nghìn ha)', warn: 'Cảnh báo: Phải cùng đơn vị ha hoặc km² (1 km² = 100 ha)!', calc: (a, b) => (b ? (a / b) * 100 : 0), unit: '%' },
  { id: 'trade', name: 'Cán cân xuất nhập khẩu', aLabel: 'Xuất khẩu (tỉ USD)', bLabel: 'Nhập khẩu (tỉ USD)', warn: 'Dương (>0) là Xuất siêu; Âm (<0) là Nhập siêu.', calc: (a, b) => a - b, unit: 'tỉ USD' },
];

const CLIMATE_CHAINS = [
  {
    id: 'ne',
    title: 'Gió mùa Đông Bắc (Tháng 11 – 4)',
    chain: ['Áp cao Xibia (50°B)', 'Gió hướng Đông Bắc thổi vào Miền Bắc', 'Nửa đầu đông: Lạnh khô', 'Nửa cuối đông (qua biển): Lạnh ẩm, mưa phùn', 'Bị chặn bởi dãy Bạch Mã (16°B)'],
  },
  {
    id: 'sw_fohn',
    title: 'Gió mùa Tây Nam & Hiệu ứng Phơn',
    chain: ['Áp cao Bắc Ấn Độ Dương (TBg)', 'Đầu hạ thổi hướng Tây Nam', 'Gây mưa lớn cho Tây Nguyên & Nam Bộ', 'Vượt dãy Trường Sơn sang Bắc Trung Bộ', 'Gió xuống núi nóng, khô (Gió Lào / Phơn)'],
  },
  {
    id: 'belts',
    title: '3 Đai cao khí hậu Việt Nam',
    chain: ['Đai nhiệt đới gió mùa (0–600/700m Bắc, 900/1000m Nam)', 'Đai cận nhiệt đới gió mùa trên núi (600/700m – 2600m)', 'Đai ôn đới gió mùa trên núi (> 2600m, chỉ có ở Hoàng Liên Sơn)'],
  },
];

const ATLAS_34 = [
  { name: 'Hà Nội', region: 'Đồng bằng sông Hồng', type: 'Thủ đô • TP TW' },
  { name: 'Hải Phòng', region: 'Đồng bằng sông Hồng', type: 'TP TW (gồm Hải Dương cũ)' },
  { name: 'Quảng Ninh', region: 'Đồng bằng sông Hồng', type: 'Tỉnh • Đặc khu Cô Tô, Vân Đồn' },
  { name: 'Bắc Ninh', region: 'Đồng bằng sông Hồng', type: 'Tỉnh (gồm Bắc Giang cũ)' },
  { name: 'Hưng Yên', region: 'Đồng bằng sông Hồng', type: 'Tỉnh (gồm Thái Bình cũ)' },
  { name: 'Ninh Bình', region: 'Đồng bằng sông Hồng', type: 'Tỉnh (gồm Hà Nam, Nam Định cũ)' },
  { name: 'Lào Cai', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh (gồm Yên Bái cũ)' },
  { name: 'Tuyên Quang', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh (gồm Hà Giang cũ)' },
  { name: 'Thái Nguyên', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh (gồm Bắc Kạn cũ)' },
  { name: 'Phú Thọ', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh (gồm Vĩnh Phúc, Hòa Bình cũ)' },
  { name: 'Lạng Sơn', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh' },
  { name: 'Cao Bằng', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh' },
  { name: 'Lai Châu', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh' },
  { name: 'Điện Biên', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh' },
  { name: 'Sơn La', region: 'Trung du và miền núi phía Bắc', type: 'Tỉnh' },
  { name: 'Thanh Hóa', region: 'Bắc Trung Bộ', type: 'Tỉnh' },
  { name: 'Nghệ An', region: 'Bắc Trung Bộ', type: 'Tỉnh' },
  { name: 'Hà Tĩnh', region: 'Bắc Trung Bộ', type: 'Tỉnh' },
  { name: 'Quảng Trị', region: 'Bắc Trung Bộ', type: 'Tỉnh (gồm Quảng Bình cũ)' },
  { name: 'Huế', region: 'Bắc Trung Bộ', type: 'TP TW' },
  { name: 'Đà Nẵng', region: 'Duyên hải Nam Trung Bộ & Tây Nguyên', type: 'TP TW (gồm Quảng Nam cũ • Đặc khu Hoàng Sa)' },
  { name: 'Quảng Ngãi', region: 'Duyên hải Nam Trung Bộ & Tây Nguyên', type: 'Tỉnh (gồm Kon Tum cũ • Đặc khu Lý Sơn)' },
  { name: 'Gia Lai', region: 'Duyên hải Nam Trung Bộ & Tây Nguyên', type: 'Tỉnh (gồm Bình Định cũ)' },
  { name: 'Đắk Lắk', region: 'Duyên hải Nam Trung Bộ & Tây Nguyên', type: 'Tỉnh (gồm Phú Yên cũ)' },
  { name: 'Khánh Hòa', region: 'Duyên hải Nam Trung Bộ & Tây Nguyên', type: 'Tỉnh (gồm Ninh Thuận cũ • Đặc khu Trường Sa)' },
  { name: 'Lâm Đồng', region: 'Duyên hải Nam Trung Bộ & Tây Nguyên', type: 'Tỉnh (gồm Đắk Nông, Bình Thuận cũ • Đặc khu Phú Quý)' },
  { name: 'TP. Hồ Chí Minh', region: 'Đông Nam Bộ', type: 'TP TW (gồm Bình Dương, BR-VT cũ • Đặc khu Côn Đảo)' },
  { name: 'Đồng Nai', region: 'Đông Nam Bộ', type: 'Tỉnh (gồm Bình Phước cũ)' },
  { name: 'Tây Ninh', region: 'Đông Nam Bộ', type: 'Tỉnh (gồm Long An cũ)' },
  { name: 'Cần Thơ', region: 'Đồng bằng sông Cửu Long', type: 'TP TW (gồm Sóc Trăng, Hậu Giang cũ)' },
  { name: 'Vĩnh Long', region: 'Đồng bằng sông Cửu Long', type: 'Tỉnh (gồm Bến Tre, Trà Vinh cũ)' },
  { name: 'Đồng Tháp', region: 'Đồng bằng sông Cửu Long', type: 'Tỉnh (gồm Tiền Giang cũ)' },
  { name: 'An Giang', region: 'Đồng bằng sông Cửu Long', type: 'Tỉnh (gồm Kiên Giang cũ • Đặc khu Phú Quốc, Kiên Hải, Thổ Châu)' },
  { name: 'Cà Mau', region: 'Đồng bằng sông Cửu Long', type: 'Tỉnh (gồm Bạc Liêu cũ)' },
];

export default function GeographyAtlasLab() {
  const [tab, setTab] = useState('chart_calc');
  const [chartId, setChartId] = useState('pie');
  const [formulaId, setFormulaId] = useState('density');
  const [valA, setValA] = useState(100);
  const [valB, setValB] = useState(331);
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');

  const curChart = CHART_RULES.find((c) => c.id === chartId) || CHART_RULES[0];
  const curFormula = GEO_FORMULAS.find((f) => f.id === formulaId) || GEO_FORMULAS[0];
  const calcResult = curFormula.calc(valA, valB);

  const regions = useMemo(() => ['ALL', ...new Set(ATLAS_34.map((p) => p.region))], []);
  const filteredProvinces = useMemo(
    () =>
      ATLAS_34.filter((p) => {
        const matchRegion = regionFilter === 'ALL' || p.region === regionFilter;
        const matchQ =
          !query.trim() ||
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.type.toLowerCase().includes(query.toLowerCase());
        return matchRegion && matchQ;
      }),
    [query, regionFilter]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'hsa-gradient text-white shadow-md shadow-cyan-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* === TAB 1: CHART ADVISOR & FORMULA CALCULATOR === */}
      {tab === 'chart_calc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-xs">
          <div className="lg:col-span-6 bento-card p-4 space-y-3">
            <div className="font-bold text-cyan-300">Máy chọn Biểu đồ 5 giây theo từ khóa đề thi</div>
            <div className="space-y-1.5">
              {CHART_RULES.map((cr) => (
                <button
                  key={cr.id}
                  type="button"
                  onClick={() => setChartId(cr.id)}
                  className={`w-full px-3 py-2 rounded-xl text-left cursor-pointer ${
                    chartId === cr.id
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                      : 'bg-slate-900/70 text-slate-300 border border-white/10'
                  }`}
                >
                  {cr.keyword}
                </button>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-1">
              <div className="text-sm font-extrabold text-amber-300">⇒ Chốt: {curChart.chart}</div>
              <div className="text-slate-300">{curChart.note}</div>
            </div>
          </div>

          <div className="lg:col-span-6 bento-card p-4 space-y-3">
            <div className="font-bold text-violet-300 flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5" /> Máy tính Công thức Địa lí &amp; Cảnh báo đổi đơn vị
            </div>
            <select
              value={formulaId}
              onChange={(e) => setFormulaId(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-white font-semibold"
            >
              {GEO_FORMULAS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2 font-mono">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">{curFormula.aLabel}</span>
                <input
                  type="number"
                  value={valA}
                  onChange={(e) => setValA(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">{curFormula.bLabel}</span>
                <input
                  type="number"
                  value={valB}
                  onChange={(e) => setValB(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-white"
                />
              </label>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-200">
              {curFormula.warn}
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 font-mono text-center">
              <span className="text-slate-300">Kết quả: </span>
              <strong className="text-lg text-emerald-300">
                {calcResult.toFixed(2)} {curFormula.unit}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: CLIMATE CAUSAL CHAINS === */}
      {tab === 'climate' && (
        <div className="space-y-3 text-xs">
          {CLIMATE_CHAINS.map((ch) => (
            <div key={ch.id} className="bento-card p-4 space-y-2.5">
              <div className="font-bold text-cyan-300 text-sm">{ch.title}</div>
              <div className="flex flex-wrap items-center gap-2">
                {ch.chain.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 text-slate-200">
                      {step}
                    </span>
                    {idx < ch.chain.length - 1 && <span className="text-amber-400 font-bold">→</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* === TAB 3: ATLAS 34 PROVINCES & 13 SPECIAL ZONES === */}
      {tab === 'atlas34' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tỉnh/TP, tên cũ hoặc đặc khu (VD: Phú Quốc, Lý Sơn)..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white outline-none"
              />
            </div>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-cyan-200 font-semibold"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r === 'ALL' ? 'Tất cả 6 Vùng kinh tế (34 Tỉnh/TP)' : r}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
            {filteredProvinces.map((p) => (
              <div key={p.name} className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-0.5">
                <div className="font-bold text-white">{p.name}</div>
                <div className="text-[11px] text-cyan-300">{p.region}</div>
                <div className="text-[10.5px] text-slate-400">{p.type}</div>
              </div>
            ))}
          </div>
          <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-violet-200 text-[11px]">
            <strong>13 Đặc khu (2025–2026):</strong> Cô Tô, Vân Đồn (Quảng Ninh); Cát Hải, Bạch Long Vĩ (Hải Phòng); Cồn Cỏ (Quảng Trị); Hoàng Sa (Đà Nẵng); Lý Sơn (Quảng Ngãi); Trường Sa (Khánh Hòa); Phú Quý (Lâm Đồng); Côn Đảo (TP.HCM); Phú Quốc, Kiên Hải, Thổ Châu (An Giang).
          </div>
        </div>
      )}
    </div>
  );
}
