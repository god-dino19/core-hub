import { useState, useMemo } from 'react';
import LabShell from './LabShell';
import {
  evaluateEquilibriumShift,
  generateTitrationCurve,
  solveTitrationPoint,
} from '../../utils/labEngines/chemistryEngine';

const PRESETS = [
  { id: 'strong-acid-strong-base', label: 'Chuẩn độ HCl + NaOH', mode: 'titration' },
  { id: 'weak-acid-strong-base', label: 'Chuẩn độ CH₃COOH + NaOH', mode: 'titration' },
  { id: 'strong-base-strong-acid', label: 'Chuẩn độ NaOH + HCl', mode: 'titration' },
  { id: 'le-chatelier-haber', label: 'Cân bằng Haber N₂ + 3H₂ ⇌ 2NH₃', mode: 'eq', dH: -92, dN: -2 },
  { id: 'le-chatelier-caco3', label: 'Nhiệt phân CaCO₃ ⇌ CaO + CO₂', mode: 'eq', dH: 178, dN: 1 },
];

export default function ChemPhEquilibriumLab({
  initialPreset = 'weak-acid-strong-base',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset)
    ? initialPreset
    : 'weak-acid-strong-base';
  const [presetId, setPresetId] = useState(validPreset);
  const [vTitrant, setVTitrant] = useState(25);
  const [cAnalyte, setCAnalyte] = useState(0.1);

  // Le Chatelier controls
  const [tempDelta, setTempDelta] = useState('none');
  const [pressDelta, setPressDelta] = useState('none');
  const [hasCatalyst, setHasCatalyst] = useState(false);

  const isEq = presetId.startsWith('le-chatelier');
  const eqPreset = PRESETS.find((p) => p.id === presetId) || PRESETS[3];

  const titPoint = useMemo(
    () =>
      !isEq
        ? solveTitrationPoint(presetId, cAnalyte, 25, 0.1, vTitrant, 4.76)
        : solveTitrationPoint('weak-acid-strong-base', 0.1, 25, 0.1, 25, 4.76),
    [isEq, presetId, cAnalyte, vTitrant]
  );

  const titCurve = useMemo(
    () => (!isEq ? generateTitrationCurve(presetId, cAnalyte, 25, 0.1, 50, 4.76) : []),
    [isEq, presetId, cAnalyte]
  );

  const eqShift = useMemo(
    () =>
      evaluateEquilibriumShift(
        eqPreset.dH ?? -92,
        eqPreset.dN ?? -2,
        tempDelta,
        pressDelta,
        hasCatalyst
      ),
    [eqPreset, tempDelta, pressDelta, hasCatalyst]
  );

  const beakerColor =
    titPoint.pH < 8.2
      ? 'rgba(148, 163, 184, 0.18)'
      : titPoint.pH < 10
        ? 'rgba(244, 114, 182, 0.35)'
        : 'rgba(219, 39, 119, 0.55)';

  return (
    <LabShell
      labId="chem-ph-equilibrium"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={(id) => {
        setPresetId(id);
        setTempDelta('none');
        setPressDelta('none');
        setHasCatalyst(false);
      }}
      onReset={() => {
        setVTitrant(25);
        setCAnalyte(0.1);
        setTempDelta('none');
        setPressDelta('none');
        setHasCatalyst(false);
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={
        isEq
          ? [
              `Bước 1: Đọc dấu ΔrH° = ${eqPreset.dH} kJ (${eqPreset.dH < 0 ? 'tỏa nhiệt' : 'thu nhiệt'}) và Δn_khí = ${eqPreset.dN}.`,
              'Bước 2: Áp dụng nguyên lí Le Chatelier: hệ luôn chuyển dịch theo chiều CHỐNG LẠI tác động bên ngoài.',
              'Bước 3: Xác nhận hằng số Kc chỉ thay đổi theo nhiệt độ T; xúc tác chỉ giảm năng lượng hoạt hóa Ea.',
            ]
          : [
              `Bước 1: Tính thể tích tương đương V_tđ = (C_mẫu · 25) / 0.1 = ${titPoint.vEqMl.toFixed(1)} mL.`,
              `Bước 2: Tại điểm tương đương, pH_tđ = ${titPoint.pHEq.toFixed(2)} (${titPoint.pHEq > 7.1 ? 'môi trường kiềm do thủy phân CH₃COO⁻' : 'trung tính pH = 7'}).`,
              `Bước 3: Chọn chỉ thị có khoảng đổi màu rơi vào bước nhảy pH (Phenolphthalein 8.2–10 phù hợp chuẩn độ acid yếu bằng NaOH).`,
            ]
      }
      liveBreakdown={
        isEq ? (
          <div className="space-y-2.5">
            <div className="studio-subtle p-3">
              <div className="text-[10px] font-mono text-[var(--accent)]">KẾT LUẬN CHUYỂN DỊCH</div>
              <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                {eqShift.directionLabel}
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs space-y-1">
              <div className="font-mono font-bold text-[#0D9488]">{eqShift.kcChange}</div>
              <p className="text-[var(--text-secondary)] leading-relaxed">{eqShift.explanation}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[#0D9488]">pH HIỆN TẠI</div>
                <div className="font-mono text-xl font-extrabold tabular-nums text-[#0D9488]">
                  {titPoint.pH.toFixed(2)}
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">V TƯƠNG ĐƯƠNG</div>
                <div className="font-mono text-xl font-extrabold tabular-nums text-[var(--accent)]">
                  {titPoint.vEqMl.toFixed(1)} mL
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs space-y-1">
              <div className="font-bold text-[var(--text-primary)]">{titPoint.regionLabel}</div>
              <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                • Phenolphthalein: <strong>{titPoint.indicators.phenolphthalein}</strong>
              </div>
              <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                • Methyl da cam: <strong>{titPoint.indicators.methylOrange}</strong>
              </div>
              <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                • Quỳ tím: <strong>{titPoint.indicators.litmus}</strong>
              </div>
            </div>
          </div>
        )
      }
      trapWarning={
        isEq
          ? 'Bẫy cực nặng HSA/TSA: Thêm CHẤT RẮN (như CaCO₃, C) hay CHẤT XÚC TÁC đều KHÔNG làm chuyển dịch cân bằng! Và hằng số cân bằng Kc CHỈ phụ thuộc nhiệt độ.'
          : 'Bẫy Chuẩn độ GDPT 2018: Chuẩn độ CH₃COOH bằng NaOH có điểm tương đương pH ≈ 8.72 > 7 (không phải pH = 7!), vì muối CH₃COONa bị thủy phân tạo OH⁻.'
      }
      microCheck={
        isEq
          ? {
              question: 'Cho cân bằng N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔrH°₂₉₈ = −92 kJ. Yếu tố nào làm cân bằng chuyển dịch theo chiều thuận và TĂNG hiệu suất NH₃?',
              options: ['Tăng nhiệt độ', 'Tăng áp suất chung của hệ', 'Thêm xúc tác Fe', 'Giảm nồng độ H₂'],
              correctIndex: 1,
              explanation: 'Chiều thuận giảm số mol khí (4 → 2 mol) nên tăng áp suất đẩy cân bằng sang phải. Xúc tác Fe chỉ tăng tốc độ, không tăng hiệu suất cân bằng.',
            }
          : {
              question: 'Khi chuẩn độ 25 mL dung dịch CH₃COOH 0.1 M bằng NaOH 0.1 M, tại điểm tương đương pH của dung dịch có giá trị:',
              options: ['pH < 7', 'pH = 7', 'pH > 7', 'pH = 4.76'],
              correctIndex: 2,
              explanation: 'Tại điểm tương đương thu được dung dịch CH₃COONa thủy phân kiềm nên pH ≈ 8.72 > 7.',
            }
      }
    >
      {!isEq ? (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-9">
              <svg viewBox="0 0 460 250" className="w-full h-[250px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
                {(() => {
                  const toX = (v) => 44 + (v / 50) * 395;
                  const toY = (ph) => 210 - (ph / 14) * 182;
                  const pts = titCurve.map((c) => `${toX(c.v)},${toY(c.pH)}`).join(' ');
                  return (
                    <g>
                      {/* Phenolphthalein indicator band (8.2 - 10) */}
                      <rect
                        x="44"
                        y={toY(10)}
                        width="395"
                        height={toY(8.2) - toY(10)}
                        fill="#DB2777"
                        fillOpacity="0.10"
                      />
                      <text x="305" y={toY(9.2)} fontSize="9.5" fontFamily="JetBrains Mono" fill="#DB2777">
                        Phenolphthalein (8.2–10)
                      </text>

                      <line x1="44" y1="22" x2="44" y2="210" stroke="var(--text-muted)" />
                      <line x1="44" y1="210" x2="442" y2="210" stroke="var(--text-muted)" />
                      <line x1="44" y1={toY(7)} x2="442" y2={toY(7)} stroke="var(--border)" strokeDasharray="4 4" />
                      <text x="16" y={toY(7) + 4} fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">7</text>
                      <text x="10" y={toY(14) + 6} fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">14</text>

                      {/* Equivalence vertical guide */}
                      <line
                        x1={toX(titPoint.vEqMl)}
                        y1="26"
                        x2={toX(titPoint.vEqMl)}
                        y2="210"
                        stroke="#0D9488"
                        strokeDasharray="4 3"
                      />
                      <polyline points={pts} fill="none" stroke="#0D9488" strokeWidth="2.6" />
                      <circle cx={toX(vTitrant)} cy={toY(titPoint.pH)} r="6" fill="#C2410C" />
                      <text x="365" y="232" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">
                        V (mL)
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Beaker Visual */}
            <div className="sm:col-span-3 studio-subtle p-3 text-center space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-[var(--text-muted)]">BÌNH TAM GIÁC</div>
              <svg viewBox="0 0 110 140" className="w-24 h-32 mx-auto">
                <path
                  d="M40 16 L40 48 L16 118 Q14 128 24 128 L86 128 Q96 128 94 118 L70 48 L70 16 Z"
                  fill={beakerColor}
                  stroke="var(--text-primary)"
                  strokeWidth="2"
                />
                <text x="55" y="102" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono" fontWeight="800" fill="var(--text-primary)">
                  pH {titPoint.pH.toFixed(1)}
                </text>
              </svg>
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {titPoint.indicators.phenolphthalein}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Thể tích chất chuẩn V (0.1 M)</span>
                <span className="font-mono font-bold text-[var(--accent)]">{vTitrant.toFixed(1)} mL</span>
              </div>
              <input type="range" min={0} max={50} step={0.5} value={vTitrant} onChange={(e) => setVTitrant(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Nồng độ mẫu (25 mL)</span>
                <span className="font-mono font-bold">{cAnalyte.toFixed(2)} M</span>
              </div>
              <input type="range" min={0.05} max={0.16} step={0.01} value={cAnalyte} onChange={(e) => setCAnalyte(Number(e.target.value))} className="w-full studio-slider" />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Reaction Coordinate Energy Profile */}
          <svg viewBox="0 0 540 220" className="w-full h-[220px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
            {(() => {
              const isExo = (eqPreset.dH ?? -92) < 0;
              const yReact = isExo ? 115 : 155;
              const yProd = isExo ? 165 : 105;
              const yPeakBase = 36;
              const yPeakCat = 78;
              return (
                <g>
                  <line x1="48" y1="20" x2="48" y2="195" stroke="var(--text-muted)" />
                  <line x1="48" y1="195" x2="515" y2="195" stroke="var(--text-muted)" />
                  {/* Uncatalyzed curve */}
                  <path
                    d={`M 65 ${yReact} L 145 ${yReact} C 205 ${yReact}, 225 ${yPeakBase}, 275 ${yPeakBase} C 325 ${yPeakBase}, 355 ${yProd}, 415 ${yProd} L 495 ${yProd}`}
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="2.2"
                    strokeDasharray={hasCatalyst ? '5 4' : undefined}
                  />
                  {/* Catalyzed curve */}
                  {hasCatalyst && (
                    <path
                      d={`M 65 ${yReact} L 145 ${yReact} C 205 ${yReact}, 225 ${yPeakCat}, 275 ${yPeakCat} C 325 ${yPeakCat}, 355 ${yProd}, 415 ${yProd} L 495 ${yProd}`}
                      fill="none"
                      stroke="#0D9488"
                      strokeWidth="3"
                    />
                  )}
                  <text x="68" y={yReact - 8} fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
                    Chất đầu
                  </text>
                  <text x="420" y={yProd - 8} fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
                    Sản phẩm
                  </text>
                  <text x="235" y={yPeakBase - 6} fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">
                    Ea không xúc tác
                  </text>
                  {hasCatalyst && (
                    <text x="235" y={yPeakCat - 6} fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="#0D9488">
                      Ea có xúc tác (giảm)
                    </text>
                  )}
                </g>
              );
            })()}
          </svg>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="studio-subtle p-3 space-y-2">
              <div className="text-xs font-bold">Nhiệt độ T°</div>
              <div className="flex gap-1">
                {[
                  { id: 'decrease', label: 'Giảm' },
                  { id: 'none', label: 'Giữ' },
                  { id: 'increase', label: 'Tăng' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTempDelta(opt.id)}
                    className={`flex-1 py-1 rounded text-xs font-bold cursor-pointer ${
                      tempDelta === opt.id ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-surface)] border border-[var(--border)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="studio-subtle p-3 space-y-2">
              <div className="text-xs font-bold">Áp suất P</div>
              <div className="flex gap-1">
                {[
                  { id: 'decrease', label: 'Giảm' },
                  { id: 'none', label: 'Giữ' },
                  { id: 'increase', label: 'Tăng' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPressDelta(opt.id)}
                    className={`flex-1 py-1 rounded text-xs font-bold cursor-pointer ${
                      pressDelta === opt.id ? 'bg-[#0D9488] text-white' : 'bg-[var(--bg-surface)] border border-[var(--border)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="studio-subtle p-3 flex items-center justify-between">
              <span className="text-xs font-bold">Thêm chất xúc tác</span>
              <button
                type="button"
                onClick={() => setHasCatalyst((c) => !c)}
                className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                  hasCatalyst ? 'bg-[#0D9488] text-white' : 'bg-[var(--bg-surface)] border border-[var(--border)]'
                }`}
              >
                {hasCatalyst ? 'Đang bật' : 'Tắt'}
              </button>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  );
}
