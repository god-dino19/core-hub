import { useState } from 'react';
import { FlaskConical, Activity } from 'lucide-react';

const AMINO_ACIDS = [
  { id: 'glu', name: 'Glutamic acid (Glu)', pI: 3.2, color: '#F43F5E', groups: '1 -NH2, 2 -COOH' },
  { id: 'gly', name: 'Glycine (Gly)', pI: 6.0, color: '#06B6D4', groups: '1 -NH2, 1 -COOH' },
  { id: 'lys', name: 'Lysine (Lys)', pI: 9.7, color: '#8B5CF6', groups: '2 -NH2, 1 -COOH' },
];

const IR_MS_SAMPLES = [
  {
    id: 'ethyl-acetate',
    name: 'Ethyl acetate (CH3COOC2H5)',
    formula: 'C4H8O2 (k = 1)',
    mzMol: 88,
    mzBase: 43,
    baseFragment: 'CH3CO+ (m/z = 43)',
    irPeaks: [
      { wn: 1742, label: 'C=O ester (1742)', h: 92 },
      { wn: 1241, label: 'C-O ester (1241)', h: 80 },
      { wn: 2980, label: 'C-H no (2980)', h: 45 },
    ],
    hasOhBroad: false,
    note: 'Vắng dải tù O-H (2500–3600 cm⁻¹) → loại acid/alcohol. Peak m/z = 43 phân biệt với methyl propanoate (m/z = 57).',
  },
  {
    id: 'methyl-propanoate',
    name: 'Methyl propanoate (C2H5COOCH3)',
    formula: 'C4H8O2 (k = 1)',
    mzMol: 88,
    mzBase: 57,
    baseFragment: 'C2H5CO+ (m/z = 57)',
    irPeaks: [
      { wn: 1740, label: 'C=O ester (1740)', h: 90 },
      { wn: 1200, label: 'C-O ester (1200)', h: 75 },
      { wn: 2955, label: 'C-H no (2955)', h: 48 },
    ],
    hasOhBroad: false,
    note: 'Cùng M = 88 với ethyl acetate nhưng mảnh cơ bản m/z = 57 (C2H5CO+).',
  },
  {
    id: 'butanoic-acid',
    name: 'Butanoic acid (C3H7COOH)',
    formula: 'C4H8O2 (k = 1)',
    mzMol: 88,
    mzBase: 60,
    baseFragment: 'CH2=C(OH)2+ (m/z = 60)',
    irPeaks: [
      { wn: 1712, label: 'C=O acid (1712)', h: 90 },
      { wn: 2950, label: 'O-H rộng (2500–3300)', h: 84 },
    ],
    hasOhBroad: true,
    note: 'Dải hấp thụ cực rộng 2500–3300 cm⁻¹ đặc trưng của liên kết O-H carboxylic acid (chồng lên vùng C-H).',
  },
];

function getMigrationState(pH, pI) {
  const diff = pH - pI;
  if (Math.abs(diff) <= 0.35) {
    return {
      charge: '0 (Ion lưỡng cực)',
      direction: 'Đứng yên tại vạch xuất phát',
      offset: 0,
    };
  }
  if (diff < 0) {
    const mag = Math.min(1, Math.abs(diff) / 7);
    const chargeVal = pI > 8 && pH < 2.2 ? '+2' : '+1';
    return {
      charge: `${chargeVal} (Cation)`,
      direction: 'Di chuyển về cực âm Cathode (−)',
      offset: -Math.round(35 + mag * 85),
    };
  }
  const mag = Math.min(1, Math.abs(diff) / 7);
  const chargeVal = pI < 4 && pH > 10 ? '-2' : '-1';
  return {
    charge: `${chargeVal} (Anion)`,
    direction: 'Di chuyển về cực dương Anode (+)',
    offset: Math.round(35 + mag * 85),
  };
}

export default function ChemElectrophoresisIrLab() {
  const [mode, setMode] = useState('electrophoresis');
  const [pH, setPH] = useState(6.0);
  const [sampleId, setSampleId] = useState('ethyl-acetate');

  const sample = IR_MS_SAMPLES.find((s) => s.id === sampleId) || IR_MS_SAMPLES[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('electrophoresis')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
              mode === 'electrophoresis'
                ? 'prism-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Điện di Amino Acid theo pH
          </button>
          <button
            type="button"
            onClick={() => setMode('ir-ms')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
              mode === 'ir-ms'
                ? 'prism-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Giải mã Phổ IR + MS (3 bước)
          </button>
        </div>
      </div>

      {mode === 'electrophoresis' ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-700 dark:text-slate-200">
                Dung dịch đệm pH = <span className="font-mono text-cyan-600 dark:text-cyan-300">{pH.toFixed(1)}</span>
              </span>
              <div className="flex gap-1.5">
                {[1.5, 3.2, 6.0, 9.7].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPH(preset)}
                    className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-200/80 dark:bg-white/10 hover:bg-violet-500/20 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    pH {preset}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="range"
              min={1.0}
              max={12.0}
              step={0.1}
              value={pH}
              onChange={(e) => setPH(Number(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-4">
            <svg viewBox="0 0 560 190" className="w-full h-auto">
              <rect x="45" y="18" width="470" height="150" rx="12" fill="#0F172A" stroke="rgba(255,255,255,0.12)" />
              <rect x="20" y="25" width="22" height="136" rx="6" fill="#06B6D4" fillOpacity="0.25" stroke="#06B6D4" />
              <text x="31" y="96" textAnchor="middle" fill="#67E8F9" fontSize="13" fontWeight="bold">−</text>
              <text x="31" y="115" textAnchor="middle" fill="#67E8F9" fontSize="8">Cat</text>

              <rect x="518" y="25" width="22" height="136" rx="6" fill="#F43F5E" fillOpacity="0.25" stroke="#F43F5E" />
              <text x="529" y="96" textAnchor="middle" fill="#FDA4AF" fontSize="13" fontWeight="bold">+</text>
              <text x="529" y="115" textAnchor="middle" fill="#FDA4AF" fontSize="8">Ano</text>

              <line x1="280" y1="22" x2="280" y2="164" stroke="rgba(255,255,255,0.25)" strokeDasharray="4 4" />
              <text x="280" y="178" textAnchor="middle" fill="#94A3B8" fontSize="9">
                Vạch xuất phát
              </text>

              {AMINO_ACIDS.map((aa, i) => {
                const st = getMigrationState(pH, aa.pI);
                const cy = 50 + i * 42;
                const cx = 280 + st.offset;
                return (
                  <g key={aa.id}>
                    <line
                      x1="280"
                      y1={cy}
                      x2={cx}
                      y2={cy}
                      stroke={aa.color}
                      strokeWidth="2"
                      strokeOpacity="0.6"
                    />
                    <circle cx={cx} cy={cy} r="13" fill={aa.color} />
                    <text x={cx} y={cy + 3} textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold">
                      {aa.id.toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5">
            {AMINO_ACIDS.map((aa) => {
              const st = getMigrationState(pH, aa.pI);
              return (
                <div
                  key={aa.id}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-950/60 p-3 space-y-1 text-xs"
                >
                  <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>{aa.name}</span>
                    <span className="font-mono text-[11px]" style={{ color: aa.color }}>
                      pI {aa.pI}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{st.charge}</div>
                  <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{st.direction}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {IR_MS_SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSampleId(s.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  sampleId === s.id
                    ? 'hsa-gradient text-white border-transparent'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-4">
            <svg viewBox="0 0 560 175" className="w-full h-auto">
              <line x1="40" y1="20" x2="530" y2="20" stroke="#334155" strokeWidth="1.5" />
              <line x1="40" y1="145" x2="530" y2="145" stroke="#475569" strokeWidth="1" />
              {[4000, 3500, 3000, 2500, 2000, 1500, 1000].map((wn) => {
                const x = 40 + ((4000 - wn) / 3000) * 490;
                return (
                  <g key={wn}>
                    <line x1={x} y1="145" x2={x} y2="150" stroke="#64748B" />
                    <text x={x} y="162" textAnchor="middle" fill="#94A3B8" fontSize="9">
                      {wn}
                    </text>
                  </g>
                );
              })}

              {sample.hasOhBroad && (
                <path
                  d="M 105 20 Q 175 135 245 20"
                  fill="#F43F5E"
                  fillOpacity="0.2"
                  stroke="#F43F5E"
                  strokeWidth="2"
                />
              )}

              {sample.irPeaks.map((pk) => {
                const x = 40 + ((4000 - pk.wn) / 3000) * 490;
                const yBottom = 20 + (pk.h / 100) * 115;
                return (
                  <g key={pk.wn}>
                    <line x1={x} y1="20" x2={x} y2={yBottom} stroke="#06B6D4" strokeWidth="3" />
                    <circle cx={x} cy={yBottom} r="3.5" fill="#67E8F9" />
                    <text x={x} y={yBottom + 12} textAnchor="middle" fill="#67E8F9" fontSize="8.5" fontWeight="bold">
                      {pk.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5 grid sm:grid-cols-3 gap-3 text-xs">
            <div>
              <div className="font-mono text-[10px] text-violet-600 dark:text-violet-300 font-bold">PHỔ MS (M+ &amp; BASE PEAK)</div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                M = {sample.mzMol} • Base: m/z = {sample.mzBase}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">{sample.baseFragment}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="font-mono text-[10px] text-cyan-600 dark:text-cyan-300 font-bold">KẾT LUẬN ĐỐI CHIẾU 3 BƯỚC</div>
              <div className="text-slate-700 dark:text-slate-200 mt-0.5 leading-relaxed">{sample.note}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
