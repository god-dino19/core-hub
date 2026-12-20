import { useState, useMemo } from 'react';
import LabShell from './LabShell';
import {
  compareGrowthVsPoints,
  computeLinearRegression,
} from '../../utils/labEngines/logicDataEngine';

const DATASETS = [
  {
    id: 'pv-efficiency',
    label: 'Hiệu suất Pin (Trục Y cắt cụt)',
    title: 'Hiệu suất Pin Mặt Trời theo thế hệ (%) — Bẫy cắt cụt trục tung',
    unit: '%',
    points: [
      { label: '2021', x: 1, y: 24.0 },
      { label: '2022', x: 2, y: 25.2 },
      { label: '2023', x: 3, y: 26.8 },
      { label: '2024', x: 4, y: 28.1 },
      { label: '2025', x: 5, y: 30.0 },
    ],
    defaultTruncate: true,
    v1: 24,
    v2: 30,
  },
  {
    id: 'bacteria-log',
    label: 'Tăng trưởng Vi khuẩn (Tuyến tính vs Log₁₀)',
    title: 'Mật độ vi khuẩn E. coli (CFU/mL) theo thời gian (giờ)',
    unit: 'CFU',
    points: [
      { label: '0h', x: 0, y: 10 },
      { label: '2h', x: 2, y: 100 },
      { label: '4h', x: 4, y: 1000 },
      { label: '6h', x: 6, y: 10000 },
      { label: '8h', x: 8, y: 100000 },
    ],
    defaultTruncate: false,
    v1: 10,
    v2: 100,
  },
  {
    id: 'market-share',
    label: 'Bẫy % Tăng trưởng vs Điểm %',
    title: 'Thị phần Xe điện (% tổng lượng xe bán ra)',
    unit: '%',
    points: [
      { label: 'Q1', x: 1, y: 10 },
      { label: 'Q2', x: 2, y: 12 },
      { label: 'Q3', x: 3, y: 15 },
      { label: 'Q4', x: 4, y: 18 },
      { label: 'Q5', x: 5, y: 20 },
    ],
    defaultTruncate: false,
    v1: 10,
    v2: 15,
  },
];

export default function TsaDataChartLab({
  initialPreset = 'pv-efficiency',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = DATASETS.some((d) => d.id === initialPreset)
    ? initialPreset
    : 'pv-efficiency';
  const initDs = DATASETS.find((d) => d.id === validPreset) || DATASETS[0];
  const [presetId, setPresetId] = useState(validPreset);
  const [useLogScale, setUseLogScale] = useState(validPreset === 'bacteria-log');
  const [truncateAxis, setTruncateAxis] = useState(initDs.defaultTruncate);
  const [compareA, setCompareA] = useState(initDs.v1);
  const [compareB, setCompareB] = useState(initDs.v2);

  const ds = DATASETS.find((d) => d.id === presetId) || DATASETS[0];

  const handleSelectPreset = (id) => {
    setPresetId(id);
    const target = DATASETS.find((d) => d.id === id) || DATASETS[0];
    setUseLogScale(id === 'bacteria-log');
    setTruncateAxis(target.defaultTruncate);
    setCompareA(target.v1);
    setCompareB(target.v2);
  };

  const transformedPoints = useMemo(
    () =>
      ds.points.map((p) => ({
        ...p,
        plotY: useLogScale ? Math.log10(Math.max(1e-6, p.y)) : p.y,
      })),
    [ds, useLogScale]
  );

  const reg = useMemo(
    () => computeLinearRegression(transformedPoints.map((p) => ({ x: p.x, y: p.plotY }))),
    [transformedPoints]
  );

  const growth = useMemo(() => compareGrowthVsPoints(compareA, compareB), [compareA, compareB]);

  return (
    <LabShell
      labId="tsa-data-chart-lab"
      presets={DATASETS.map((d) => ({ id: d.id, label: d.label }))}
      activePresetId={presetId}
      onSelectPreset={handleSelectPreset}
      onReset={() => handleSelectPreset(presetId)}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={[
        'Bước 1 (Soi trục trước khi đọc hình): Kiểm tra gốc trục tung có bắt đầu từ 0 không và đơn vị có phải thang log₁₀ không.',
        'Bước 2 (Phân biệt tăng tuyệt đối vs tăng tương đối): Tăng từ 10% lên 15% là +5 điểm % nhưng tốc độ tăng trưởng là +50%!',
        `Bước 3 (Kiểm định xu hướng): Đường hồi quy tuyến tính có hệ số góc m = ${reg.slope.toFixed(2)} và R² = ${reg.rSquared.toFixed(3)}.`,
      ]}
      liveBreakdown={
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="studio-subtle p-2.5">
              <div className="text-[10px] font-mono text-[var(--text-muted)]">CHÊNH LỆCH (ĐIỂM %)</div>
              <div className="font-mono text-base font-extrabold tabular-nums text-[var(--text-primary)]">
                {growth.absoluteDiff >= 0 ? `+${growth.absoluteDiff.toFixed(1)}` : growth.absoluteDiff.toFixed(1)}
              </div>
            </div>
            <div className="studio-subtle p-2.5">
              <div className="text-[10px] font-mono text-[var(--accent)]">TỐC ĐỘ TĂNG (%)</div>
              <div className="font-mono text-base font-extrabold tabular-nums text-[var(--accent)]">
                {growth.relativeGrowthPct >= 0
                  ? `+${growth.relativeGrowthPct.toFixed(1)}%`
                  : `${growth.relativeGrowthPct.toFixed(1)}%`}
              </div>
            </div>
          </div>

          <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
            <div className="flex justify-between">
              <span>Hệ số tương quan R²:</span>
              <span className="font-bold text-[#4F46E5]">{reg.rSquared.toFixed(3)}</span>
            </div>
            <div className="flex justify-between">
              <span>Thang đo hiện tại:</span>
              <span className="font-bold">{useLogScale ? 'Logarithmic (log₁₀)' : 'Tuyến tính (Linear)'}</span>
            </div>
            {truncateAxis && !useLogScale && (
              <div className="text-amber-700 dark:text-amber-300 font-sans font-semibold pt-1">
                ▲ Cảnh báo thị giác: Trục Y đang bị cắt cụt (không bắt đầu từ 0), cột cuối trông cao vượt trội dù thực tế chỉ tăng{' '}
                {(((ds.points[ds.points.length - 1].y - ds.points[0].y) / Math.max(1e-6, ds.points[0].y)) * 100).toFixed(1)}%!
              </div>
            )}
          </div>
        </div>
      }
      trapWarning={growth.trapExplanation}
      microCheck={{
        question: 'Thị phần xe điện tăng từ 10% (năm 2023) lên 15% (năm 2024). Nhận định nào ĐÚNG chuẩn Tư duy Khoa học TSA?',
        options: [
          'Thị phần tăng 5% so với năm 2023',
          'Thị phần tăng 5 điểm phần trăm, tương ứng tốc độ tăng 50%',
          'Thị phần tăng 50 điểm phần trăm',
          'Thị phần tăng gấp 1.5 điểm phần trăm',
        ],
        correctIndex: 1,
        explanation: 'Chênh lệch tuyệt đối là 15 − 10 = 5 điểm phần trăm; tốc độ tăng tương đối là (15 − 10)/10 × 100% = 50%.',
      }}
      stageToolbar={
        <>
          <button
            type="button"
            onClick={() => setUseLogScale((v) => !v)}
            className={`px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer ${
              useLogScale
                ? 'bg-[#4F46E5] text-white border-transparent'
                : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            Thang đo: {useLogScale ? 'Log₁₀ (Bật)' : 'Tuyến tính'}
          </button>
          <button
            type="button"
            onClick={() => setTruncateAxis((v) => !v)}
            disabled={useLogScale}
            className={`px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer disabled:opacity-40 ${
              truncateAxis && !useLogScale
                ? 'bg-amber-600 text-white border-transparent'
                : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {truncateAxis && !useLogScale ? 'Trục Y bị cắt cụt (Bẫy)' : 'Trục Y chuẩn từ 0'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="text-sm font-bold text-[var(--text-primary)]">{ds.title}</div>

        <svg
          viewBox="0 0 560 245"
          className="w-full h-[245px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]"
          aria-label="Biểu đồ phân tích dữ liệu TSA"
        >
          {(() => {
            const ys = transformedPoints.map((p) => p.plotY);
            const rawMin = Math.min(...ys);
            const rawMax = Math.max(...ys);
            const yMin = !useLogScale && truncateAxis ? Math.max(0, rawMin * 0.92) : 0;
            const yMax = Math.max(yMin + 1, rawMax * 1.12);
            const toY = (v) => 205 - ((v - yMin) / (yMax - yMin)) * 170;
            const barW = 460 / transformedPoints.length;

            // Trendline endpoints
            const xFirst = transformedPoints[0].x;
            const xLast = transformedPoints[transformedPoints.length - 1].x;
            const trendY1 = reg.slope * xFirst + reg.intercept;
            const trendY2 = reg.slope * xLast + reg.intercept;

            return (
              <g>
                <line x1="56" y1="22" x2="56" y2="205" stroke="var(--text-muted)" />
                <line x1="56" y1="205" x2="532" y2="205" stroke="var(--text-muted)" />

                {/* Y ticks */}
                {[0, 0.5, 1].map((frac, idx) => {
                  const val = yMin + (yMax - yMin) * frac;
                  const py = toY(val);
                  return (
                    <g key={idx}>
                      <line x1="56" x2="530" y1={py} y2={py} stroke="var(--border)" strokeDasharray="3 4" />
                      <text x="50" y={py + 4} textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--text-muted)">
                        {useLogScale ? `10^${val.toFixed(1)}` : val.toFixed(0)}
                      </text>
                    </g>
                  );
                })}

                {/* Bars */}
                {transformedPoints.map((pt, idx) => {
                  const cx = 56 + idx * barW + barW / 2;
                  const topY = toY(pt.plotY);
                  return (
                    <g key={pt.label}>
                      <rect
                        x={cx - 24}
                        y={topY}
                        width="48"
                        height={Math.max(2, 205 - topY)}
                        rx="4"
                        fill="#4F46E5"
                        fillOpacity="0.78"
                      />
                      <text x={cx} y={topY - 6} textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
                        {pt.y}
                      </text>
                      <text x={cx} y="222" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">
                        {pt.label}
                      </text>
                    </g>
                  );
                })}

                {/* Regression Trendline */}
                <line
                  x1={56 + barW / 2}
                  y1={toY(trendY1)}
                  x2={56 + (transformedPoints.length - 0.5) * barW}
                  y2={toY(trendY2)}
                  stroke="#C2410C"
                  strokeWidth="2.4"
                  strokeDasharray="6 3"
                />
              </g>
            );
          })()}
        </svg>

        {/* Interactive % vs Percentage-Point Comparator */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="studio-subtle p-3 space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span>Giá trị mốc đầu (v₁)</span>
              <span className="font-mono font-bold">{compareA}%</span>
            </div>
            <input type="range" min={2} max={80} step={1} value={compareA} onChange={(e) => setCompareA(Number(e.target.value))} className="w-full studio-slider" />
          </div>
          <div className="studio-subtle p-3 space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span>Giá trị mốc sau (v₂)</span>
              <span className="font-mono font-bold text-[var(--accent)]">{compareB}%</span>
            </div>
            <input type="range" min={2} max={95} step={1} value={compareB} onChange={(e) => setCompareB(Number(e.target.value))} className="w-full studio-slider" />
          </div>
        </div>
      </div>
    </LabShell>
  );
}
