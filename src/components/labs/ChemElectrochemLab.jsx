import { useState, useMemo } from 'react';
import LabShell from './LabShell';
import {
  ELECTRODE_SERIES,
  MOLAR_GAS_VOLUME_GDPT2018,
  computeElectrolysis,
  computeGalvaniCell,
} from '../../utils/labEngines/chemistryEngine';

const PRESETS = [
  { id: 'galvani-zncu', label: 'Pin Galvani Zn − Cu', mode: 'galvani', a: 'Zn', c: 'Cu' },
  { id: 'galvani-feag', label: 'Pin Galvani Fe − Ag', mode: 'galvani', a: 'Fe', c: 'Ag' },
  { id: 'elec-cuso4', label: 'Điện phân CuSO₄', mode: 'elec', sol: 'cuso4' },
  { id: 'elec-mix', label: 'Điện phân CuSO₄ + NaCl (3 GĐ)', mode: 'elec', sol: 'cuso4-nacl' },
  { id: 'elec-nacl', label: 'Điện phân NaCl (màng ngăn)', mode: 'elec', sol: 'nacl-membrane' },
];

export default function ChemElectrochemLab({
  initialPreset = 'galvani-zncu',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'galvani-zncu';
  const initMeta = PRESETS.find((x) => x.id === validPreset) || PRESETS[0];
  const [presetId, setPresetId] = useState(validPreset);
  const [leftId, setLeftId] = useState(initMeta.a || 'Zn');
  const [rightId, setRightId] = useState(initMeta.c || 'Cu');
  const [currentA, setCurrentA] = useState(10);
  const [timeSec, setTimeSec] = useState(3860);

  const activeMeta = PRESETS.find((p) => p.id === presetId) || PRESETS[0];
  const isElec = activeMeta.mode === 'elec';

  const handleSelectPreset = (id) => {
    setPresetId(id);
    const p = PRESETS.find((x) => x.id === id);
    if (p?.mode === 'galvani') {
      setLeftId(p.a);
      setRightId(p.c);
    } else {
      setCurrentA(10);
      setTimeSec(3860);
    }
  };

  const cell = useMemo(() => computeGalvaniCell(leftId, rightId), [leftId, rightId]);
  const elec = useMemo(
    () => computeElectrolysis(activeMeta.sol || 'cuso4-nacl', currentA, timeSec, 0.2, 0.2),
    [activeMeta.sol, currentA, timeSec]
  );

  // Gas volume vs time curve for electrolysis
  const gasCurve = useMemo(() => {
    if (!isElec) return [];
    const pts = [];
    for (let t = 0; t <= 9650; t += 482.5) {
      pts.push({
        t,
        v: computeElectrolysis(activeMeta.sol || 'cuso4-nacl', currentA, t, 0.2, 0.2).totalGasL,
      });
    }
    return pts;
  }, [isElec, activeMeta.sol, currentA]);

  return (
    <LabShell
      labId="chem-electrochem"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={handleSelectPreset}
      onReset={() => handleSelectPreset(presetId)}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={
        isElec
          ? [
              `Bước 1: Tính số mol electron trao đổi n_e = (I · t) / 96500 = ${elec.nElectrons.toFixed(3)} mol.`,
              `Bước 2: Xét thứ tự điện phân ở Catot (Cu²⁺ > H₂O) và Anot (Cl⁻ > H₂O) ⇒ ${elec.stageLabel}.`,
              `Bước 3: Đổi thể tích khí ở điều kiện chuẩn GDPT 2018 (25°C, 1 bar): V = n_khí × ${MOLAR_GAS_VOLUME_GDPT2018} L/mol = ${elec.totalGasL.toFixed(2)} L.`,
            ]
          : [
              `Bước 1: So sánh thế điện cực chuẩn: ${cell.anode.couple} (${cell.anode.e0} V) < ${cell.cathode.couple} (${cell.cathode.e0} V).`,
              `Bước 2: Điện cực thế nhỏ hơn làm Anode (−, bị oxi hóa); thế lớn hơn làm Cathode (+, xảy ra khử).`,
              `Bước 3: Tính E°_pin = E°_cathode − E°_anode = ${cell.eCell.toFixed(2)} V.`,
            ]
      }
      liveBreakdown={
        isElec ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[#0D9488]">SỐ MOL e⁻ (It/F)</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[#0D9488]">
                  {elec.nElectrons.toFixed(3)} mol
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">TỔNG KHÍ (24.79 L)</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[var(--accent)]">
                  {elec.totalGasL.toFixed(2)} L
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs space-y-1">
              <div className="font-bold text-[var(--text-primary)]">{elec.stageLabel}</div>
              <div>• Catot (−): <strong>{elec.cathodeProducts}</strong></div>
              <div>• Anot (+): <strong>{elec.anodeProducts}</strong></div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="studio-subtle p-3 flex items-center justify-between">
              <span className="text-xs font-bold">Sức điện động chuẩn E°_pin</span>
              <span className="font-mono text-xl font-extrabold tabular-nums text-[#0D9488]">
                {cell.eCell.toFixed(2)} V
              </span>
            </div>
            <div className="studio-subtle p-2.5 text-xs space-y-1 font-mono">
              <div className="text-[var(--accent)] font-bold">{cell.electronFlow}</div>
              <div>Anode (−): {cell.anodeReaction}</div>
              <div>Cathode (+): {cell.cathodeReaction}</div>
              <div className="pt-1 border-t border-[var(--border)] text-[#0D9488] font-bold">
                PTPƯ: {cell.overallReaction}
              </div>
            </div>
          </div>
        )
      }
      trapWarning={
        isElec
          ? 'Bẫy Điện phân GDPT 2018: Thể tích mol khí ở điều kiện chuẩn (25°C, 1 bar) là 24.79 L/mol (KHÔNG dùng 22.4 L/mol cũ!). Khi hết Cl⁻ hoặc Cu²⁺, độ dốc đồ thị n_khí(t) sẽ gãy khúc!'
          : 'Bẫy Pin Galvani vs Bình Điện phân: Trong Pin Galvani, Anode là cực ÂM (−) còn Cathode là cực DƯƠNG (+); nhưng ở cả hai hệ, Anode LUÔN xảy ra sự OXI HÓA (AnOx — RedCat).'
      }
      microCheck={
        isElec
          ? {
              question: 'Điện phân dung dịch CuSO₄ dư với I = 10 A trong 1930 giây (F = 96500). Khối lượng Cu bám vào catot là bao nhiêu gam?',
              options: ['3.2 g', '6.4 g', '12.8 g', '9.6 g'],
              correctIndex: 1,
              explanation: 'n_e = (10 × 1930)/96500 = 0.2 mol ⇒ n_Cu = 0.1 mol ⇒ m_Cu = 6.4 g.',
            }
          : {
              question: 'Cho E°(Fe²⁺/Fe) = −0.44 V và E°(Ag⁺/Ag) = +0.80 V. Sức điện động chuẩn của pin Galvani Fe − Ag bằng:',
              options: ['0.36 V', '1.24 V', '1.16 V', '0.44 V'],
              correctIndex: 1,
              explanation: 'E°_pin = E°(Ag⁺/Ag) − E°(Fe²⁺/Fe) = 0.80 − (−0.44) = 1.24 V.',
            }
      }
    >
      {!isElec ? (
        <div className="space-y-4">
          {/* Interactive Galvani 2-Half-Cell SVG */}
          <svg viewBox="0 0 560 230" className="w-full h-[230px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
            {/* Wire & Voltmeter */}
            <path d="M 145 78 L 145 34 L 246 34" fill="none" stroke="#C2410C" strokeWidth="2.4" />
            <path d="M 314 34 L 415 34 L 415 78" fill="none" stroke="#C2410C" strokeWidth="2.4" />
            <circle cx="280" cy="34" r="26" fill="var(--bg-surface)" stroke="#0D9488" strokeWidth="2.4" />
            <text x="280" y="38" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono" fontWeight="800" fill="#0D9488">
              {cell.eCell.toFixed(2)}V
            </text>
            <text x="280" y="14" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="#C2410C">
              e⁻ → → →
            </text>

            {/* Salt Bridge */}
            <path d="M 190 135 L 190 88 Q 190 74 206 74 L 354 74 Q 370 74 370 88 L 370 135" fill="none" stroke="#94A3B8" strokeWidth="14" strokeLinecap="round" opacity="0.45" />
            <text x="280" y="88" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-secondary)">
              Cầu muối KCl
            </text>

            {/* Left Beaker (Anode) */}
            <rect x="82" y="106" width="136" height="104" rx="6" fill="rgba(2,132,199,0.12)" stroke="var(--text-primary)" strokeWidth="1.8" />
            <rect x="135" y="78" width="20" height="95" rx="3" fill="#64748B" />
            <text x="150" y="200" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
              Anode (−): {cell.anode.metal}
            </text>

            {/* Right Beaker (Cathode) */}
            <rect x="342" y="106" width="136" height="104" rx="6" fill="rgba(13,148,136,0.14)" stroke="var(--text-primary)" strokeWidth="1.8" />
            <rect x="405" y="78" width="20" height="95" rx="3" fill="#C2410C" />
            <text x="410" y="200" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
              Cathode (+): {cell.cathode.metal}
            </text>
          </svg>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="studio-subtle p-3 space-y-1.5">
              <label className="block text-xs font-bold">Bán pin 1</label>
              <select
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-mono font-bold"
              >
                {ELECTRODE_SERIES.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.couple} (E° = {e.e0 > 0 ? `+${e.e0}` : e.e0} V)
                  </option>
                ))}
              </select>
            </div>
            <div className="studio-subtle p-3 space-y-1.5">
              <label className="block text-xs font-bold">Bán pin 2</label>
              <select
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-mono font-bold"
              >
                {ELECTRODE_SERIES.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.couple} (E° = {e.e0 > 0 ? `+${e.e0}` : e.e0} V)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <svg viewBox="0 0 560 225" className="w-full h-[225px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
            {(() => {
              const maxV = Math.max(4, ...gasCurve.map((p) => p.v)) * 1.15;
              const toX = (t) => 52 + (t / 9650) * 485;
              const toY = (v) => 190 - (v / maxV) * 155;
              const pts = gasCurve.map((p) => `${toX(p.t)},${toY(p.v)}`).join(' ');
              return (
                <g>
                  <line x1="52" y1="22" x2="52" y2="190" stroke="var(--text-muted)" />
                  <line x1="52" y1="190" x2="540" y2="190" stroke="var(--text-muted)" />
                  <polyline points={pts} fill="none" stroke="#0D9488" strokeWidth="2.6" />
                  <circle cx={toX(Math.min(9650, timeSec))} cy={toY(elec.totalGasL)} r="6" fill="#C2410C" />
                  <text x="62" y="34" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
                    Đồ thị V_khí (L ở 25°C, 1 bar) theo thời gian t (s)
                  </text>
                  <text x="455" y="212" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">
                    t = {timeSec}s
                  </text>
                </g>
              );
            })()}
          </svg>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Cường độ dòng điện I</span>
                <span className="font-mono font-bold">{currentA} A</span>
              </div>
              <input type="range" min={2} max={20} step={1} value={currentA} onChange={(e) => setCurrentA(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Thời gian điện phân t</span>
                <span className="font-mono font-bold text-[var(--accent)]">{timeSec} s</span>
              </div>
              <input type="range" min={0} max={9650} step={193} value={timeSec} onChange={(e) => setTimeSec(Number(e.target.value))} className="w-full studio-slider" />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  );
}
