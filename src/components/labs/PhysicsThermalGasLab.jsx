import { useState, useMemo } from 'react';
import LabShell from './LabShell';
import {
  computeGasProcess,
  computeWaterHeatingCurve,
} from '../../utils/labEngines/physicsEngine';

const PRESETS = [
  { id: 'isothermal', label: 'Đẳng nhiệt (Boyle)', mode: 'gas' },
  { id: 'isobaric', label: 'Đẳng áp (Charles)', mode: 'gas' },
  { id: 'isochoric', label: 'Đẳng tích (Gay-Lussac)', mode: 'gas' },
  { id: 'adiabatic', label: 'Đoạn nhiệt (Q = 0)', mode: 'gas' },
  { id: 'heating-curve', label: 'Chuyển thể T(Q) Nước đá → Hơi', mode: 'heat' },
];

export default function PhysicsThermalGasLab({
  initialPreset = 'isothermal',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'isothermal';
  const [presetId, setPresetId] = useState(validPreset);
  const [p1, setP1] = useState(2.0);
  const [v1, setV1] = useState(12.0);
  const [ratio, setRatio] = useState(1.8);

  // Heating curve params
  const [massKg, setMassKg] = useState(0.5);
  const [tStart, setTStart] = useState(-10);
  const [tEnd, setTEnd] = useState(110);

  const isHeat = presetId === 'heating-curve';

  const gas = useMemo(
    () =>
      !isHeat
        ? computeGasProcess(presetId, p1, v1, ratio)
        : computeGasProcess('isothermal', p1, v1, ratio),
    [isHeat, presetId, p1, v1, ratio]
  );

  const heat = useMemo(
    () => computeWaterHeatingCurve(massKg, tStart, Math.max(tStart + 5, tEnd)),
    [massKg, tStart, tEnd]
  );

  return (
    <LabShell
      labId="physics-thermal-gas"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={setPresetId}
      onReset={() => {
        setP1(2.0);
        setV1(12.0);
        setRatio(1.8);
        setMassKg(0.5);
        setTStart(-10);
        setTEnd(110);
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={
        isHeat
          ? [
              'Bước 1: Tách quá trình tăng nhiệt độ thành các đoạn tăng nhiệt (Q = mcΔT) và đoạn chuyển thể đẳng nhiệt (Q = λm ở 0°C, Q = Lm ở 100°C).',
              'Bước 2: Nhiệt dung riêng nước đá c = 2100, nước lỏng c = 4200, hơi c = 2000 J/(kg·K).',
              `Bước 3: Cộng tổng nhiệt lượng Q_tổng = ${heat.totalHeatKJ.toFixed(1)} kJ.`,
            ]
          : [
              `Bước 1: Xác định trạng thái 1: p₁ = ${gas.p1.toFixed(2)} atm, V₁ = ${gas.v1.toFixed(1)} L, T₁ = ${gas.t1.toFixed(0)} K.`,
              `Bước 2: Áp dụng đẳng quá trình suy ra trạng thái 2: p₂ = ${gas.p2.toFixed(2)} atm, V₂ = ${gas.v2.toFixed(1)} L, T₂ = ${gas.t2.toFixed(0)} K.`,
              `Bước 3: Áp dụng Nguyên lí I GDPT 2018 (ΔU = A + Q): ΔU = ${gas.deltaUJ.toFixed(0)} J, A = ${gas.workJ.toFixed(0)} J ⇒ Q = ${gas.heatQJ.toFixed(0)} J.`,
            ]
      }
      liveBreakdown={
        isHeat ? (
          <div className="space-y-2.5">
            <div className="studio-subtle p-3">
              <div className="text-[10px] font-mono text-[var(--accent)]">TỔNG NHIỆT LƯỢNG CẦN CUNG CẤP</div>
              <div className="font-mono text-xl font-extrabold tabular-nums text-[var(--accent)]">
                {heat.totalHeatKJ.toFixed(1)} kJ
              </div>
            </div>
            <div className="space-y-1.5">
              {heat.segments.map((seg, i) => (
                <div key={i} className="studio-subtle p-2 flex items-center justify-between text-xs gap-2">
                  <span className="truncate text-[var(--text-secondary)]">{seg.label}</span>
                  <span className="font-mono font-bold tabular-nums shrink-0 text-[var(--text-primary)]">
                    +{(seg.qEndKJ - seg.qStartKJ).toFixed(1)} kJ
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="studio-subtle p-2">
                <div className="text-[10px] font-mono text-[var(--text-muted)]">ΔU (J)</div>
                <div className="font-mono text-sm font-extrabold tabular-nums text-[var(--text-primary)]">
                  {gas.deltaUJ >= 0 ? `+${gas.deltaUJ.toFixed(0)}` : gas.deltaUJ.toFixed(0)}
                </div>
              </div>
              <div className="studio-subtle p-2">
                <div className="text-[10px] font-mono text-[#0284C7]">CÔNG A (J)</div>
                <div className="font-mono text-sm font-extrabold tabular-nums text-[#0284C7]">
                  {gas.workJ >= 0 ? `+${gas.workJ.toFixed(0)}` : gas.workJ.toFixed(0)}
                </div>
              </div>
              <div className="studio-subtle p-2">
                <div className="text-[10px] font-mono text-[var(--accent)]">NHIỆT Q (J)</div>
                <div className="font-mono text-sm font-extrabold tabular-nums text-[var(--accent)]">
                  {gas.heatQJ >= 0 ? `+${gas.heatQJ.toFixed(0)}` : gas.heatQJ.toFixed(0)}
                </div>
              </div>
            </div>

            <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span>Trạng thái (1):</span>
                <span>{gas.p1.toFixed(2)} atm • {gas.v1.toFixed(1)} L • {gas.t1.toFixed(0)} K</span>
              </div>
              <div className="flex justify-between">
                <span>Trạng thái (2):</span>
                <span className="font-bold text-[var(--accent)]">
                  {gas.p2.toFixed(2)} atm • {gas.v2.toFixed(1)} L • {gas.t2.toFixed(0)} K
                </span>
              </div>
            </div>
          </div>
        )
      }
      trapWarning={
        isHeat
          ? 'Bẫy Vật lí Nhiệt GDPT 2018: Trong suốt giai đoạn NÓNG CHẢY (0°C) và SÔI (100°C), đồ thị nằm ngang (ΔT = 0) nhưng vật VẪN thu nhiệt lượng rất lớn (L = 2.26×10⁶ J/kg) để phá vỡ liên kết phân tử!'
          : 'Bẫy Quy ước dấu GDPT 2018: ΔU = A + Q. Khí GIÃN NỞ thực hiện công ⇒ A < 0; khí BỊ NÉN nhận công ⇒ A > 0. Luôn đổi nhiệt độ sang Kelvin T(K) = t(°C) + 273!'
      }
      microCheck={
        isHeat
          ? {
              question: 'Cần cung cấp bao nhiêu kJ nhiệt lượng để làm nóng chảy hoàn toàn 1 kg nước đá ở 0°C rồi đun nước lên 100°C? (λ = 334 kJ/kg, c = 4.2 kJ/kg·K)',
              options: ['420 kJ', '754 kJ', '334 kJ', '2260 kJ'],
              correctIndex: 1,
              explanation: 'Q = λm + mcΔT = 334·1 + 4.2·1·100 = 754 kJ.',
            }
          : {
              question: 'Một khối khí lí tưởng thực hiện công 400 J (giãn nở) và nhận nhiệt lượng 650 J. Độ biến thiên nội năng ΔU bằng:',
              options: ['+1050 J', '+250 J', '−250 J', '−1050 J'],
              correctIndex: 1,
              explanation: 'Thực hiện công ⇒ A = −400 J; nhận nhiệt ⇒ Q = +650 J ⇒ ΔU = A + Q = −400 + 650 = +250 J.',
            }
      }
    >
      {!isHeat ? (
        <div className="space-y-4">
          {/* p-V Diagram + Visual Cylinder Piston */}
          <div className="grid sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-8">
              <svg
                viewBox="0 0 420 245"
                className="w-full h-[245px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]"
                aria-label="Đồ thị p-V khí lí tưởng"
              >
                {(() => {
                  const maxV = Math.max(40, gas.v1, gas.v2) * 1.1;
                  const maxP = Math.max(5, gas.p1, gas.p2) * 1.15;
                  const toX = (v) => 46 + (v / maxV) * 345;
                  const toY = (p) => 205 - (p / maxP) * 170;
                  const curvePts = gas.samplesPV.map((pt) => `${toX(pt.v)},${toY(pt.p)}`).join(' ');
                  const areaPts = `${toX(gas.samplesPV[0].v)},205 ${curvePts} ${toX(
                    gas.samplesPV[gas.samplesPV.length - 1].v
                  )},205`;

                  return (
                    <g>
                      <line x1="46" y1="20" x2="46" y2="205" stroke="var(--text-muted)" strokeWidth="1.5" />
                      <line x1="46" y1="205" x2="400" y2="205" stroke="var(--text-muted)" strokeWidth="1.5" />
                      <text x="12" y="28" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">p (atm)</text>
                      <text x="366" y="224" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">V (L)</text>

                      {presetId !== 'isochoric' && (
                        <polygon points={areaPts} fill="#0284C7" fillOpacity="0.16" />
                      )}
                      <polyline points={curvePts} fill="none" stroke="#C2410C" strokeWidth="2.8" />

                      <circle cx={toX(gas.v1)} cy={toY(gas.p1)} r="5.5" fill="#0284C7" />
                      <text x={toX(gas.v1) + 8} y={toY(gas.p1) - 6} fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="#0284C7">
                        (1)
                      </text>

                      <circle cx={toX(gas.v2)} cy={toY(gas.p2)} r="5.5" fill="#C2410C" />
                      <text x={toX(gas.v2) + 8} y={toY(gas.p2) - 6} fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="#C2410C">
                        (2)
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Live Piston Chamber */}
            <div className="sm:col-span-4 studio-subtle p-3 space-y-2 text-center">
              <div className="text-[11px] font-mono font-bold text-[var(--text-muted)]">
                XI-LANH &amp; PISTON
              </div>
              <svg viewBox="0 0 140 175" className="w-full h-[170px] mx-auto">
                {(() => {
                  const fillFrac = Math.min(0.88, Math.max(0.18, gas.v2 / 42));
                  const gasH = fillFrac * 130;
                  const pistonY = 152 - gasH;
                  const tempHue = Math.max(10, Math.min(210, 210 - ((gas.t2 - 250) / 700) * 200));
                  return (
                    <g>
                      <rect x="24" y="18" width="92" height="136" rx="4" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="2" />
                      <rect x="26" y={pistonY} width="88" height={152 - pistonY} fill={`hsl(${tempHue}, 80%, 55%)`} fillOpacity="0.28" />
                      <rect x="26" y={pistonY - 10} width="88" height="10" fill="var(--text-secondary)" />
                      <rect x="65" y="4" width="10" height={Math.max(4, pistonY - 14)} fill="var(--text-muted)" />
                      <text x="70" y="168" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
                        V₂={gas.v2.toFixed(1)}L • {gas.t2.toFixed(0)}K
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Áp suất đầu p₁</span>
                <span className="font-mono font-bold">{p1.toFixed(1)} atm</span>
              </div>
              <input type="range" min={0.5} max={4} step={0.1} value={p1} onChange={(e) => setP1(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Thể tích đầu V₁</span>
                <span className="font-mono font-bold">{v1.toFixed(0)} L</span>
              </div>
              <input type="range" min={5} max={25} step={1} value={v1} onChange={(e) => setV1(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>{presetId === 'isochoric' ? 'Tỉ số T₂/T₁' : 'Tỉ số V₂/V₁'}</span>
                <span className="font-mono font-bold text-[var(--accent)]">×{ratio.toFixed(2)}</span>
              </div>
              <input type="range" min={0.4} max={2.8} step={0.05} value={ratio} onChange={(e) => setRatio(Number(e.target.value))} className="w-full studio-slider" />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <svg
            viewBox="0 0 560 250"
            className="w-full h-[250px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]"
            aria-label="Đường cong nhiệt độ theo nhiệt lượng T(Q)"
          >
            {(() => {
              const qMax = Math.max(100, heat.totalHeatKJ * 1.08);
              const toX = (q) => 54 + (q / qMax) * 480;
              const toY = (t) => 205 - ((t + 30) / 180) * 175;
              return (
                <g>
                  <line x1="54" y1="22" x2="54" y2="205" stroke="var(--text-muted)" strokeWidth="1.5" />
                  <line x1="54" y1="205" x2="542" y2="205" stroke="var(--text-muted)" strokeWidth="1.5" />
                  {/* 0°C and 100°C reference lines */}
                  {[0, 100].map((refT) => (
                    <g key={refT}>
                      <line x1="54" x2="540" y1={toY(refT)} y2={toY(refT)} stroke="var(--border)" strokeDasharray="4 4" />
                      <text x="12" y={toY(refT) + 4} fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">
                        {refT}°C
                      </text>
                    </g>
                  ))}

                  {heat.segments.map((seg, i) => {
                    const isPlateau = seg.tStartC === seg.tEndC;
                    return (
                      <g key={i}>
                        <line
                          x1={toX(seg.qStartKJ)}
                          y1={toY(seg.tStartC)}
                          x2={toX(seg.qEndKJ)}
                          y2={toY(seg.tEndC)}
                          stroke={isPlateau ? '#C2410C' : '#0284C7'}
                          strokeWidth={isPlateau ? 3.2 : 2.5}
                        />
                        <circle cx={toX(seg.qEndKJ)} cy={toY(seg.tEndC)} r="3.5" fill="var(--text-primary)" />
                      </g>
                    );
                  })}

                  <text x="450" y="228" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
                    Q (kJ) → {heat.totalHeatKJ.toFixed(0)} kJ
                  </text>
                </g>
              );
            })()}
          </svg>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Khối lượng m</span>
                <span className="font-mono font-bold">{massKg.toFixed(2)} kg</span>
              </div>
              <input type="range" min={0.1} max={2} step={0.1} value={massKg} onChange={(e) => setMassKg(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Nhiệt độ đầu T₁</span>
                <span className="font-mono font-bold">{tStart}°C</span>
              </div>
              <input type="range" min={-25} max={90} step={5} value={tStart} onChange={(e) => setTStart(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Nhiệt độ cuối T₂</span>
                <span className="font-mono font-bold text-[var(--accent)]">{Math.max(tStart + 5, tEnd)}°C</span>
              </div>
              <input type="range" min={0} max={135} step={5} value={tEnd} onChange={(e) => setTEnd(Number(e.target.value))} className="w-full studio-slider" />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  );
}
