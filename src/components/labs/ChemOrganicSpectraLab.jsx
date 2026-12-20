import { useState, useMemo } from 'react';
import LabShell from './LabShell';
import {
  IR_MS_COMPOUNDS,
  matchIrMsCompound,
} from '../../utils/labEngines/chemistryEngine';

const PRESETS = IR_MS_COMPOUNDS.map((c) => ({
  id: c.id,
  label: `${c.formula} (${c.functionalGroup.split(' ')[0]})`,
}));

export default function ChemOrganicSpectraLab({
  initialPreset = 'acetic-acid',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = IR_MS_COMPOUNDS.some((c) => c.id === initialPreset)
    ? initialPreset
    : 'acetic-acid';
  const initComp = IR_MS_COMPOUNDS.find((c) => c.id === validPreset) || IR_MS_COMPOUNDS[1];
  const [compoundId, setCompoundId] = useState(validPreset);
  const [selectedBand, setSelectedBand] = useState(0);

  // Interactive Mystery Matcher state initialized to match active preset
  const [probeM, setProbeM] = useState(initComp.molarMass);
  const [probeOH, setProbeOH] = useState(
    initComp.irBands.some((b) => b.waveNumber >= 2900 && b.shape === 'broad')
  );
  const [probeCO, setProbeCO] = useState(
    initComp.irBands.some((b) => b.waveNumber >= 1680 && b.waveNumber <= 1760)
  );

  const comp = IR_MS_COMPOUNDS.find((c) => c.id === compoundId) || IR_MS_COMPOUNDS[1];
  const matched = useMemo(() => matchIrMsCompound(probeM, probeOH, probeCO), [probeM, probeOH, probeCO]);

  // Build realistic IR transmittance curve from bands (4000 -> 500 cm^-1)
  const irPath = useMemo(() => {
    const pts = [];
    for (let wn = 4000; wn >= 500; wn -= 25) {
      let trans = 94;
      for (const b of comp.irBands) {
        const sigma = b.shape === 'broad' ? 190 : 48;
        const depth = b.shape === 'broad' ? 58 : 74;
        trans -= depth * Math.exp(-Math.pow(wn - b.waveNumber, 2) / (2 * sigma * sigma));
      }
      const x = 44 + ((4000 - wn) / 3500) * 485;
      const y = 20 + ((100 - Math.max(10, trans)) / 100) * 145;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [comp]);

  return (
    <LabShell
      labId="chem-organic-spectra"
      presets={PRESETS}
      activePresetId={compoundId}
      onSelectPreset={(id) => {
        setCompoundId(id);
        setSelectedBand(0);
        const target = IR_MS_COMPOUNDS.find((c) => c.id === id);
        if (target) {
          setProbeM(target.molarMass);
          setProbeOH(target.irBands.some((b) => b.waveNumber >= 2900 && b.shape === 'broad'));
          setProbeCO(target.irBands.some((b) => b.waveNumber >= 1680 && b.waveNumber <= 1760));
        }
      }}
      onReset={() => {
        const target = IR_MS_COMPOUNDS.find((c) => c.id === compoundId) || IR_MS_COMPOUNDS[1];
        setSelectedBand(0);
        setProbeM(target.molarMass);
        setProbeOH(target.irBands.some((b) => b.waveNumber >= 2900 && b.shape === 'broad'));
        setProbeCO(target.irBands.some((b) => b.waveNumber >= 1680 && b.waveNumber <= 1760));
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={[
        `Bước 1 (Đọc phổ MS): Tìm đỉnh ion phân tử [M]⁺ có m/z lớn nhất bên phải ⇒ M = ${comp.molarMass} g/mol.`,
        `Bước 2 (Đọc phổ IR vùng 3600–1650 cm⁻¹): Quét đỉnh tù O−H (3200–3600 hoặc 2500–3300) và đỉnh sắc C=O (~1700–1750).`,
        `Bước 3 (Khớp công thức cấu tạo): ${comp.formula} (${comp.name}) có nhóm chức ${comp.functionalGroup}.`,
      ]}
      liveBreakdown={
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm text-[var(--text-primary)]">{comp.name}</span>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
              M = {comp.molarMass}
            </span>
          </div>
          <div className="studio-subtle p-2.5 space-y-1.5 text-xs">
            <div className="font-mono font-bold text-[#0D9488]">Nhóm chức: {comp.functionalGroup}</div>
            {comp.irBands.map((b, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedBand(i)}
                className={`w-full text-left px-2 py-1 rounded border text-[11px] font-mono cursor-pointer transition ${
                  selectedBand === i
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-bold'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {b.waveNumber} cm⁻¹ • {b.label}
              </button>
            ))}
          </div>

          {/* Interactive Mystery Matcher */}
          <div className="studio-subtle p-2.5 space-y-2">
            <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
              Tra cứu ngược từ dữ kiện đề bài
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span>[M]⁺ =</span>
              <select
                value={probeM}
                onChange={(e) => setProbeM(Number(e.target.value))}
                className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-surface)] font-mono font-bold"
              >
                {[46, 58, 60, 88].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={probeOH} onChange={(e) => setProbeOH(e.target.checked)} /> O−H
              </label>
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={probeCO} onChange={(e) => setProbeCO(e.target.checked)} /> C=O
              </label>
            </div>
            <div className="text-[11px] font-semibold text-[#0D9488]">
              Khớp: {matched.length > 0 ? matched.map((m) => `${m.formula} (${m.name})`).join(', ') : 'Không khớp chất nào trong bộ chuẩn'}
            </div>
          </div>
        </div>
      }
      trapWarning={comp.trapNote}
      microCheck={{
        question: 'Hợp chất hữu cơ X có phổ MS cho đỉnh [M]⁺ = 60 và phổ IR có đỉnh sắc nhọn ở 1715 cm⁻¹ cùng dải tù rất rộng ở 2500–3300 cm⁻¹. X là chất nào?',
        options: ['HCOOCH₃ (Ester)', 'CH₃COOH (Carboxylic acid)', 'C₃H₇OH (Alcohol)', 'CH₃COCH₃ (Ketone)'],
        correctIndex: 1,
        explanation: 'M = 60 có thể là CH₃COOH, HCOOCH₃ hoặc C₃H₇OH; nhưng có ĐỒNG THỜI đỉnh C=O (1715) và O−H acid rộng (2500–3300) nên chắc chắn là CH₃COOH.',
      }}
    >
      <div className="space-y-4">
        {/* Pane 1: IR Spectrum */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
            <span className="font-bold text-[var(--text-primary)]">1. PHỔ HỒNG NGOẠI IR (% Truyền qua theo số sóng cm⁻¹)</span>
            <span>4000 → 500 cm⁻¹</span>
          </div>
          <svg viewBox="0 0 560 190" className="w-full h-[185px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
            <line x1="44" y1="16" x2="44" y2="168" stroke="var(--text-muted)" />
            <line x1="44" y1="168" x2="532" y2="168" stroke="var(--text-muted)" />
            {[4000, 3500, 3000, 2500, 2000, 1700, 1500, 1000, 500].map((wn) => {
              const x = 44 + ((4000 - wn) / 3500) * 485;
              return (
                <g key={wn}>
                  <line x1={x} y1="16" x2={x} y2="168" stroke="var(--border)" strokeDasharray="3 4" />
                  <text x={x} y="182" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--text-muted)">
                    {wn}
                  </text>
                </g>
              );
            })}
            <polyline points={irPath} fill="none" stroke="#0D9488" strokeWidth="2.4" />
            {comp.irBands.map((b, i) => {
              const x = 44 + ((4000 - b.waveNumber) / 3500) * 485;
              const active = i === selectedBand;
              return (
                <g key={i} onClick={() => setSelectedBand(i)} className="cursor-pointer">
                  <line x1={x} y1="22" x2={x} y2="162" stroke={active ? '#C2410C' : 'transparent'} strokeWidth="1.4" strokeDasharray="3 3" />
                  <circle cx={x} cy={b.shape === 'broad' ? 115 : 138} r={active ? 5.5 : 4} fill={active ? '#C2410C' : '#0284C7'} />
                  <text x={x} y="14" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="700" fill={active ? '#C2410C' : 'var(--text-secondary)'}>
                    {b.waveNumber}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Pane 2: MS Mass Spectrum */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
            <span className="font-bold text-[var(--text-primary)]">2. PHỔ KHỐI LƯỢNG MS (Cường độ tương đối % theo m/z)</span>
            <span className="text-[var(--accent)] font-bold">[M]⁺ = {comp.molarMass}</span>
          </div>
          <svg viewBox="0 0 560 150" className="w-full h-[145px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
            <line x1="44" y1="14" x2="44" y2="124" stroke="var(--text-muted)" />
            <line x1="44" y1="124" x2="532" y2="124" stroke="var(--text-muted)" />
            {comp.msFragments.map((f, i) => {
              const maxMz = Math.max(100, comp.molarMass + 12);
              const x = 44 + (f.mz / maxMz) * 470;
              const hBar = (f.intensity / 100) * 95;
              const isMol = f.mz === comp.molarMass;
              return (
                <g key={i}>
                  <line
                    x1={x}
                    y1={124}
                    x2={x}
                    y2={124 - hBar}
                    stroke={isMol ? '#C2410C' : '#2563EB'}
                    strokeWidth={isMol ? 5 : 3.5}
                  />
                  <text x={x} y={118 - hBar} textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="700" fill={isMol ? '#C2410C' : 'var(--text-primary)'}>
                    {f.label || f.mz}
                  </text>
                  <text x={x} y="138" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--text-muted)">
                    {f.mz}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </LabShell>
  );
}
