import { lazy, Suspense, useMemo, useState } from 'react';
import { BarChart3, Scale, Timer, TrendingUp } from 'lucide-react';

const ScienceChartBlitz = lazy(() => import('../../features/workshop/ScienceChartBlitz'));
const TsaHypothesisConflictLab = lazy(() => import('../../features/workshop/TsaHypothesisConflictLab'));

const DATASETS = [
  {
    id: 'enzyme',
    title: 'Động học Enzyme Catalase theo nhiệt độ',
    unit: 'mg O₂/phút',
    xLabel: 'Nhiệt độ (°C)',
    canLog: false,
    points: [
      { x: 15, y: 0.9, note: 'Chuyển động nhiệt thấp, va chạm hiệu quả ít.' },
      { x: 25, y: 2.3, note: 'Hoạt tính tăng đều theo quy tắc Van’t Hoff.' },
      { x: 37, y: 5.4, note: 'Đỉnh tối ưu sinh lý: tốc độ cực đại.' },
      { x: 45, y: 3.1, note: 'Bắt đầu biến tính nhẹ cấu trúc không gian.' },
      { x: 55, y: 0.8, note: 'Trung tâm hoạt động bị phá vỡ rõ rệt.' },
      { x: 65, y: 0.1, note: 'Biến tính hoàn toàn, gần như mất xúc tác.' },
    ],
    hypothesis: 'Nhiệt độ càng cao thì tốc độ phản ứng enzyme luôn tăng tuyến tính.',
    verdict: 'Bác bỏ giả thuyết: tốc độ chỉ tăng tới 37°C rồi giảm mạnh do protein biến tính.',
  },
  {
    id: 'bacteria',
    title: 'Tăng trưởng vi khuẩn (Bẫy thang tuyến tính vs log₁₀)',
    unit: 'CFU/mL',
    xLabel: 'Thời gian (giờ)',
    canLog: true,
    points: [
      { x: 0, y: 1000, note: 'Pha tiềm phát (10³ CFU/mL).' },
      { x: 2, y: 10000, note: 'Tăng gấp 10 lần (+1 đơn vị trên thang log₁₀).' },
      { x: 4, y: 100000, note: 'Pha lũy thừa (10⁵ CFU/mL).' },
      { x: 6, y: 1000000, note: 'Đạt 10⁶ CFU/mL — gấp 1.000 lần lúc t = 0.' },
      { x: 8, y: 1200000, note: 'Pha cân bằng: dinh dưỡng bắt đầu giới hạn.' },
    ],
    hypothesis: 'Từ t = 0 đến t = 6 giờ, số lượng vi khuẩn chỉ tăng gấp 2 lần (do log₁₀ tăng từ 3 → 6).',
    verdict: 'Bác bỏ giả thuyết (Bẫy TSA): thang log₁₀ cộng 3 nghĩa là giá trị thực nhân 10³ = 1.000 lần.',
  },
  {
    id: 'grid',
    title: 'Chuyển dịch nguồn điện & Cường độ phát thải CO₂',
    unit: 'g CO₂/kWh',
    xLabel: 'Năm khảo sát',
    canLog: false,
    points: [
      { x: 2020, y: 540, note: 'Tỷ trọng nhiệt điện than chiếm mức cao.' },
      { x: 2022, y: 495, note: 'Điện mặt trời & điện gió hòa lưới mạnh.' },
      { x: 2024, y: 455, note: 'Hiệu quả lưới truyền tải cải thiện.' },
      { x: 2026, y: 410, note: 'Thí điểm lưu trữ BESS & giảm giờ phát cao điểm than.' },
      { x: 2028, y: 360, note: 'Tích hợp điện gió ngoài khơi theo QHĐ VIII.' },
    ],
    hypothesis: 'Cường độ phát thải giảm đều trung bình > 20 g CO₂/kWh mỗi năm giai đoạn 2020–2028.',
    verdict: 'Xác nhận: (540 − 360) / 8 = 22.5 g CO₂/kWh mỗi năm — ủng hộ giả thuyết.',
  },
];

export default function TsaDataLogicM3Lab() {
  const [subTab, setSubTab] = useState('analyzer'); // 'analyzer' | 'blitz' | 'hypothesis'
  const [datasetId, setDatasetId] = useState('bacteria');
  const [useLogScale, setUseLogScale] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(3);
  const [baseIdx, setBaseIdx] = useState(0);

  const ds = DATASETS.find((d) => d.id === datasetId) || DATASETS[0];
  const logActive = ds.canLog && useLogScale;

  const stats = useMemo(() => {
    const vals = ds.points.map((p) => (logActive ? Math.log10(p.y) : p.y));
    const maxV = Math.max(...vals);
    const minV = Math.min(...vals);
    const peakIndex = ds.points.reduce((best, p, i, arr) => (p.y > arr[best].y ? i : best), 0);
    const safeSel = Math.min(selectedIdx, ds.points.length - 1);
    const safeBase = Math.min(baseIdx, ds.points.length - 1);
    const pA = ds.points[safeBase];
    const pB = ds.points[safeSel];
    const ratio = pA.y > 0 ? pB.y / pA.y : 0;
    const pctChange = pA.y > 0 ? ((pB.y - pA.y) / pA.y) * 100 : 0;
    return { vals, maxV, minV, peakIndex, pA, pB, ratio, pctChange, safeSel, safeBase };
  }, [ds, logActive, selectedIdx, baseIdx]);

  const W = 560;
  const H = 240;
  const padL = 58;
  const padR = 24;
  const padT = 26;
  const padB = 38;

  const coords = ds.points.map((p, i) => {
    const x = padL + (i / Math.max(1, ds.points.length - 1)) * (W - padL - padR);
    const v = stats.vals[i];
    const range = Math.max(1e-6, stats.maxV - stats.minV);
    const y = H - padB - ((v - stats.minV) / range) * (H - padT - padB);
    return { x, y, v, raw: p };
  });

  const linePath = coords.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'analyzer', label: 'Phân tích Biểu đồ & Tăng trưởng', Icon: BarChart3 },
            { id: 'blitz', label: 'Luyện đọc nhanh 45s', Icon: Timer },
            { id: 'hypothesis', label: 'Giả thuyết xung đột & Đối chứng', Icon: Scale },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                subTab === id
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'blitz' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp bài luyện nhanh...</div>}>
          <ScienceChartBlitz />
        </Suspense>
      )}
      {subTab === 'hypothesis' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp đấu trường giả thuyết...</div>}>
          <TsaHypothesisConflictLab />
        </Suspense>
      )}

      {subTab === 'analyzer' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {DATASETS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(d.id);
                    setBaseIdx(0);
                    setSelectedIdx(Math.min(2, d.points.length - 1));
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                    datasetId === d.id
                      ? 'border-[#4F46E5] bg-[#4F46E5]/10 text-[#4F46E5]'
                      : 'border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  {d.id === 'enzyme' ? 'Enzyme – Nhiệt độ' : d.id === 'bacteria' ? 'Vi khuẩn – Thang log₁₀' : 'Lưới điện – CO₂'}
                </button>
              ))}
            </div>

            {ds.canLog && (
              <div className="inline-flex p-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-xs">
                <button
                  type="button"
                  onClick={() => setUseLogScale(false)}
                  className={`px-2.5 py-1 rounded-md font-semibold ${!useLogScale ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-muted)]'}`}
                >
                  Tuyến tính
                </button>
                <button
                  type="button"
                  onClick={() => setUseLogScale(true)}
                  className={`px-2.5 py-1 rounded-md font-semibold ${useLogScale ? 'bg-[#4F46E5] text-white' : 'text-[var(--text-muted)]'}`}
                >
                  Thang log₁₀
                </button>
              </div>
            )}
          </div>

          <div className="grid lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-3">
              <div className="studio-card p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">{ds.title}</span>
                  <span className="font-mono text-[var(--text-muted)]">
                    Đỉnh cực đại: {ds.points[stats.peakIndex].x} ({ds.points[stats.peakIndex].y.toLocaleString('vi-VN')} {ds.unit})
                  </span>
                </div>

                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                  {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const y = H - padB - t * (H - padT - padB);
                    const val = stats.minV + t * (stats.maxV - stats.minV);
                    return (
                      <g key={t}>
                        <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="var(--border)" strokeWidth="0.8" />
                        <text x={padL - 8} y={y + 3.5} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="JetBrains Mono">
                          {logActive ? `10^${val.toFixed(1)}` : val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}

                  <path d={linePath} fill="none" stroke="#4F46E5" strokeWidth="2.5" strokeLinejoin="round" />

                  {coords.map((pt, i) => {
                    const isBase = i === stats.safeBase;
                    const isSel = i === stats.safeSel;
                    return (
                      <g key={i} className="cursor-pointer" onClick={() => setSelectedIdx(i)}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSel || isBase ? 7 : 5}
                          fill={isSel ? '#C2410C' : isBase ? '#0D9488' : '#FFFFFF'}
                          stroke={isSel ? '#FFFFFF' : isBase ? '#FFFFFF' : '#4F46E5'}
                          strokeWidth="2.2"
                        />
                        <text x={pt.x} y={H - padB + 16} textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="JetBrains Mono">
                          {pt.raw.x}
                        </text>
                      </g>
                    );
                  })}

                  <text x={W - padR} y={H - 6} textAnchor="end" fill="var(--text-muted)" fontSize="10" fontFamily="JetBrains Mono">
                    {ds.xLabel}
                  </text>
                </svg>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--text-muted)] pt-1">
                  <span>Nhấp điểm trên đồ thị để chọn mốc so sánh <strong>Mốc B</strong>.</span>
                  <span className="font-mono">Mốc gốc A = {stats.pA.x} · Mốc B = {stats.pB.x}</span>
                </div>
              </div>

              {/* Interactive data table */}
              <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]">
                <table className="w-full text-xs text-left tabular font-mono">
                  <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border)]">
                    <tr>
                      <th className="px-3 py-2 font-sans font-semibold text-[var(--text-primary)]">{ds.xLabel}</th>
                      <th className="px-3 py-2 font-sans font-semibold text-[var(--text-primary)]">Giá trị ({ds.unit})</th>
                      {ds.canLog && <th className="px-3 py-2 font-sans font-semibold text-[var(--text-primary)]">log₁₀(y)</th>}
                      <th className="px-3 py-2 font-sans font-semibold text-[var(--text-primary)]">Chọn mốc</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ds.points.map((p, i) => (
                      <tr key={i} className="border-b last:border-b-0 border-[var(--border)]">
                        <td className="px-3 py-2 font-semibold">{p.x}</td>
                        <td className="px-3 py-2">{p.y.toLocaleString('vi-VN')}</td>
                        {ds.canLog && <td className="px-3 py-2 text-[#4F46E5]">{Math.log10(p.y).toFixed(2)}</td>}
                        <td className="px-3 py-2 font-sans">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setBaseIdx(i)}
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                i === stats.safeBase ? 'bg-[#0D9488] text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                              }`}
                            >
                              Mốc A
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedIdx(i)}
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                i === stats.safeSel ? 'bg-[#C2410C] text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                              }`}
                            >
                              Mốc B
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Growth & Hypothesis Verdict Deck */}
            <div className="lg:col-span-4 space-y-4">
              <div className="studio-card p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                  <TrendingUp className="w-4 h-4 text-[#4F46E5]" />
                  Tính nhanh Tốc độ tăng trưởng (A → B)
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="studio-subtle p-2.5">
                    <div className="text-[11px] text-[var(--text-muted)]">Tỷ số B / A</div>
                    <div className="text-lg font-bold font-mono tabular text-[#4F46E5]">
                      {stats.ratio >= 100 ? stats.ratio.toFixed(0) : stats.ratio.toFixed(2)}×
                    </div>
                  </div>
                  <div className="studio-subtle p-2.5">
                    <div className="text-[11px] text-[var(--text-muted)]">Biến thiên %</div>
                    <div className="text-lg font-bold font-mono tabular text-[var(--accent)]">
                      {stats.pctChange >= 0 ? '+' : ''}
                      {Math.abs(stats.pctChange) >= 1000
                        ? `${Math.round(stats.pctChange).toLocaleString('vi-VN')}%`
                        : `${stats.pctChange.toFixed(1)}%`}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  <strong>Nhận xét tại điểm B ({stats.pB.x}):</strong> {stats.pB.note}
                </p>
              </div>

              <div className="studio-card p-4 space-y-2.5 text-xs">
                <div className="font-semibold text-[var(--text-primary)]">Kiểm định giả thuyết TSA</div>
                <p className="studio-subtle p-3 italic text-[var(--text-secondary)]">“{ds.hypothesis}”</p>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  <strong className="text-[var(--accent)]">Kết luận:</strong> {ds.verdict}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
