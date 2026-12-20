import { useState, useMemo } from 'react';
import LabShell from './LabShell';
import {
  computeGroupedStats,
  solveBayesTree,
} from '../../utils/labEngines/logicDataEngine';

const PRESETS = [
  { id: 'bayes-medical', label: 'Bayes Xét nghiệm Y khoa', mode: 'bayes', pA: 0.02, pBA: 0.95, pBNotA: 0.05 },
  { id: 'bayes-factory', label: 'Bayes 2 Nhà máy Phế phẩm', mode: 'bayes', pA: 0.4, pBA: 0.03, pBNotA: 0.01 },
  { id: 'stats-scores', label: 'Thống kê Điểm thi HSA', mode: 'stats' },
  { id: 'stats-skewed', label: 'Mẫu lệch phải & Outlier', mode: 'stats-skewed' },
];

const DEFAULT_BINS = [
  { lo: 50, hi: 70, freq: 6 },
  { lo: 70, hi: 90, freq: 14 },
  { lo: 90, hi: 110, freq: 22 },
  { lo: 110, hi: 130, freq: 12 },
  { lo: 130, hi: 150, freq: 6 },
];

const SKEWED_BINS = [
  { lo: 0, hi: 10, freq: 18 },
  { lo: 10, hi: 20, freq: 14 },
  { lo: 20, hi: 30, freq: 6 },
  { lo: 30, hi: 40, freq: 3 },
  { lo: 40, hi: 50, freq: 1 },
];

export default function ProbStatsBayesLab({
  initialPreset = 'bayes-medical',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'bayes-medical';
  const initMeta = PRESETS.find((x) => x.id === validPreset) || PRESETS[0];
  const [presetId, setPresetId] = useState(validPreset);
  const [pA, setPA] = useState(initMeta.pA ?? 0.02);
  const [pBA, setPBA] = useState(initMeta.pBA ?? 0.95);
  const [pBNotA, setPBNotA] = useState(initMeta.pBNotA ?? 0.05);
  const [bins, setBins] = useState(validPreset === 'stats-skewed' ? SKEWED_BINS : DEFAULT_BINS);

  const isBayes = presetId.startsWith('bayes');

  const handleSelectPreset = (id) => {
    setPresetId(id);
    const p = PRESETS.find((x) => x.id === id);
    if (p?.mode === 'bayes') {
      setPA(p.pA);
      setPBA(p.pBA);
      setPBNotA(p.pBNotA);
    } else if (id === 'stats-skewed') {
      setBins(SKEWED_BINS);
    } else {
      setBins(DEFAULT_BINS);
    }
  };

  const bayes = useMemo(() => solveBayesTree(pA, pBA, pBNotA), [pA, pBA, pBNotA]);
  const stats = useMemo(() => computeGroupedStats(bins), [bins]);

  const maxFreq = Math.max(1, ...bins.map((b) => b.freq));

  return (
    <LabShell
      labId="prob-stats-bayes"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={handleSelectPreset}
      onReset={() => handleSelectPreset(presetId)}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={
        isBayes
          ? [
              `Bước 1: Xác định P(A) = ${(bayes.pA * 100).toFixed(1)}% và P(Ā) = ${(bayes.pNotA * 100).toFixed(1)}%.`,
              `Bước 2: Áp dụng công thức xác suất toàn phần: P(B) = P(A)·P(B|A) + P(Ā)·P(B|Ā) = ${bayes.pB.toFixed(4)}.`,
              `Bước 3: Áp dụng công thức Bayes: P(A|B) = P(A∩B) / P(B) = ${(bayes.pAgivenB * 100).toFixed(2)}%.`,
            ]
          : [
              `Bước 1: Tổng cỡ mẫu N = ${stats.n}, tính giá trị đại diện mỗi nhóm xᵢ = (aᵢ + bᵢ)/2.`,
              `Bước 2: Xác định nhóm chứa Q₁ (N/4 = ${(stats.n * 0.25).toFixed(1)}), Q₂ (N/2 = ${(stats.n * 0.5).toFixed(1)}), Q₃ (3N/4 = ${(stats.n * 0.75).toFixed(1)}).`,
              `Bước 3: Nội suy tứ phân vị ⇒ IQR = Q₃ − Q₁ = ${stats.iqr.toFixed(2)}, độ lệch chuẩn σ = ${stats.stdDev.toFixed(2)}.`,
            ]
      }
      liveBreakdown={
        isBayes ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--text-muted)]">P(B) TOÀN PHẦN</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[var(--text-primary)]">
                  {(bayes.pB * 100).toFixed(2)}%
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">P(A | B) BAYES</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[var(--accent)]">
                  {(bayes.pAgivenB * 100).toFixed(2)}%
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">P(A ∩ B):</span>
                <span className="font-bold">{bayes.pAandB.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">P(Ā ∩ B):</span>
                <span className="font-bold">{bayes.pNotAandB.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">P(A | B̄):</span>
                <span className="font-bold">{(bayes.pAgivenNotB * 100).toFixed(2)}%</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--text-muted)]">TRUNG BÌNH x̄</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[var(--text-primary)]">
                  {stats.mean.toFixed(2)}
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[#2563EB]">ĐỘ LỆCH CHUẨN σ</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[#2563EB]">
                  {stats.stdDev.toFixed(2)}
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span>Q₁ / Q₂ / Q₃:</span>
                <span className="font-bold">
                  {stats.q1.toFixed(1)} / {stats.q2.toFixed(1)} / {stats.q3.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Khoảng tứ phân vị IQR:</span>
                <span className="font-bold text-[var(--accent)]">{stats.iqr.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Ngưỡng ngoại lệ:</span>
                <span className="font-bold">
                  [{stats.lowerFence.toFixed(1)}; {stats.upperFence.toFixed(1)}]
                </span>
              </div>
            </div>
          </div>
        )
      }
      trapWarning={
        isBayes
          ? 'Nghịch lí tỉ lệ nền (Base-Rate Fallacy): Dù test nhạy 95% và dương tính giả chỉ 5%, khi tỉ lệ bệnh nền chỉ 2% thì xác suất mắc bệnh thật khi dương tính P(A|B) chỉ khoảng 27.9%!'
          : 'Bẫy Casio GDPT 2018: Phải bật Frequency: ON mới nhập được bảng ghép nhóm, và nhớ đọc σ (độ lệch chuẩn tổng thể) thay vì s (mẫu hiệu chỉnh) trừ khi đề yêu cầu.'
      }
      microCheck={
        isBayes
          ? {
              question: 'Nếu P(A) = 0.2, P(B|A) = 0.5, P(B|Ā) = 0.1 thì P(B) bằng bao nhiêu?',
              options: ['0.18', '0.60', '0.10', '0.30'],
              correctIndex: 0,
              explanation: 'P(B) = 0.2 × 0.5 + 0.8 × 0.1 = 0.10 + 0.08 = 0.18.',
            }
          : {
              question: 'Một mẫu số liệu có Q₁ = 12, Q₃ = 20. Khoảng tứ phân vị ΔQ (IQR) bằng bao nhiêu?',
              options: ['8', '16', '32', '4'],
              correctIndex: 0,
              explanation: 'ΔQ = Q₃ − Q₁ = 20 − 12 = 8.',
            }
      }
    >
      {isBayes ? (
        <div className="space-y-4">
          {/* Interactive SVG Bayes Probability Tree */}
          <svg
            viewBox="0 0 580 250"
            className="w-full h-[240px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]"
            aria-label="Sơ đồ cây xác suất Bayes"
          >
            {/* Root -> A and Not A */}
            <line x1="55" y1="125" x2="210" y2="62" stroke="#2563EB" strokeWidth="2.4" />
            <line x1="55" y1="125" x2="210" y2="188" stroke="#64748B" strokeWidth="2" />

            {/* A -> B, Not B */}
            <line x1="210" y1="62" x2="395" y2="34" stroke="#C2410C" strokeWidth="2.8" />
            <line x1="210" y1="62" x2="395" y2="90" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />

            {/* Not A -> B, Not B */}
            <line x1="210" y1="188" x2="395" y2="160" stroke="#C2410C" strokeWidth="2.4" />
            <line x1="210" y1="188" x2="395" y2="216" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />

            {/* Nodes */}
            <circle cx="55" cy="125" r="14" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="2" />
            <text x="55" y="129" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">Ω</text>

            <circle cx="210" cy="62" r="14" fill="#2563EB" />
            <text x="210" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFF">A</text>

            <circle cx="210" cy="188" r="14" fill="#64748B" />
            <text x="210" y="192" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFF">Ā</text>

            {/* Branch Labels */}
            <text x="122" y="80" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="#2563EB">
              {(bayes.pA * 100).toFixed(1)}%
            </text>
            <text x="120" y="176" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-muted)">
              {(bayes.pNotA * 100).toFixed(1)}%
            </text>

            <text x="285" y="38" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="#C2410C">
              P(B|A)={(pBA * 100).toFixed(0)}%
            </text>
            <text x="285" y="96" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">
              {(100 - pBA * 100).toFixed(0)}%
            </text>
            <text x="285" y="164" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="#C2410C">
              P(B|Ā)={(pBNotA * 100).toFixed(0)}%
            </text>
            <text x="285" y="222" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">
              {(100 - pBNotA * 100).toFixed(0)}%
            </text>

            {/* Leaves */}
            {[
              { y: 34, label: `A∩B: ${bayes.pAandB.toFixed(4)}`, hi: true },
              { y: 90, label: `A∩B̄: ${bayes.pAandNotB.toFixed(4)}`, hi: false },
              { y: 160, label: `Ā∩B: ${bayes.pNotAandB.toFixed(4)}`, hi: true },
              { y: 216, label: `Ā∩B̄: ${bayes.pNotAandNotB.toFixed(4)}`, hi: false },
            ].map((leaf, i) => (
              <g key={i}>
                <circle cx="395" cy={leaf.y} r="5" fill={leaf.hi ? '#C2410C' : '#94A3B8'} />
                <text
                  x="408"
                  y={leaf.y + 4}
                  fontSize="11"
                  fontFamily="JetBrains Mono"
                  fontWeight={leaf.hi ? '700' : '500'}
                  fill={leaf.hi ? '#C2410C' : 'var(--text-muted)'}
                >
                  {leaf.label}
                </text>
              </g>
            ))}
          </svg>

          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { label: 'Tỉ lệ nền P(A)', val: pA, set: setPA, min: 0.01, max: 0.9 },
              { label: 'Độ nhạy P(B|A)', val: pBA, set: setPBA, min: 0.05, max: 0.99 },
              { label: 'Dương tính giả P(B|Ā)', val: pBNotA, set: setPBNotA, min: 0.01, max: 0.6 },
            ].map((s, idx) => (
              <div key={idx} className="studio-subtle p-3 space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{s.label}</span>
                  <span className="font-mono font-bold text-[var(--accent)]">
                    {(s.val * 100).toFixed(0)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={0.01}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full studio-slider"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Interactive Histogram + Box-Plot SVG */}
          <svg
            viewBox="0 0 560 250"
            className="w-full h-[250px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]"
            aria-label="Biểu đồ Histogram và Box-Plot"
          >
            {bins.map((b, idx) => {
              const barW = 460 / bins.length;
              const x = 50 + idx * barW;
              const hBar = (b.freq / maxFreq) * 125;
              const y = 165 - hBar;
              return (
                <g key={idx}>
                  <rect
                    x={x + 4}
                    y={y}
                    width={barW - 8}
                    height={hBar}
                    rx="4"
                    fill="#2563EB"
                    fillOpacity="0.82"
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 5}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono"
                    fill="var(--text-primary)"
                  >
                    {b.freq}
                  </text>
                  <text
                    x={x + barW / 2}
                    y={182}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="JetBrains Mono"
                    fill="var(--text-muted)"
                  >
                    [{b.lo};{b.hi})
                  </text>
                </g>
              );
            })}

            {/* Box-Plot Strip underneath */}
            {(() => {
              const minX = bins[0].lo;
              const maxX = bins[bins.length - 1].hi;
              const mapX = (v) => 50 + ((v - minX) / Math.max(1, maxX - minX)) * 460;
              const xQ1 = mapX(stats.q1);
              const xQ2 = mapX(stats.q2);
              const xQ3 = mapX(stats.q3);
              const xMin = mapX(minX);
              const xMax = mapX(maxX);
              return (
                <g>
                  <line x1={xMin} x2={xMax} y1="215" y2="215" stroke="var(--text-muted)" strokeWidth="1.5" />
                  <rect
                    x={xQ1}
                    y="203"
                    width={Math.max(4, xQ3 - xQ1)}
                    height="24"
                    rx="3"
                    fill="#C2410C"
                    fillOpacity="0.22"
                    stroke="#C2410C"
                    strokeWidth="2"
                  />
                  <line x1={xQ2} x2={xQ2} y1="201" y2="229" stroke="#C2410C" strokeWidth="2.8" />
                  <text x={xQ1} y="242" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-secondary)">
                    Q₁={stats.q1.toFixed(1)}
                  </text>
                  <text x={xQ2} y="200" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono" fill="#C2410C">
                    Me={stats.q2.toFixed(1)}
                  </text>
                  <text x={xQ3} y="242" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-secondary)">
                    Q₃={stats.q3.toFixed(1)}
                  </text>
                </g>
              );
            })()}
          </svg>

          {/* Editable Frequencies */}
          <div className="grid grid-cols-5 gap-2">
            {bins.map((b, idx) => (
              <div key={idx} className="studio-subtle p-2 text-center space-y-1">
                <div className="text-[10px] font-mono text-[var(--text-muted)]">
                  [{b.lo};{b.hi})
                </div>
                <input
                  type="range"
                  min={0}
                  max={35}
                  value={b.freq}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setBins((prev) => prev.map((item, i) => (i === idx ? { ...item, freq: val } : item)));
                  }}
                  className="w-full studio-slider"
                />
                <div className="font-mono text-xs font-bold">{b.freq}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </LabShell>
  );
}
