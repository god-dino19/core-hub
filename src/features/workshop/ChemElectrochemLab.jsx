import { useState } from 'react';
import { BatteryCharging, Zap } from 'lucide-react';

const GALVANI_PAIRS = [
  { id: 'Zn-Cu', anode: 'Zn', cathode: 'Cu', eAnode: -0.76, eCathode: 0.34, solA: 'ZnSO₄', solC: 'CuSO₄' },
  { id: 'Fe-Ag', anode: 'Fe', cathode: 'Ag', eAnode: -0.44, eCathode: 0.80, solA: 'FeSO₄', solC: 'AgNO₃' },
  { id: 'Mg-Cu', anode: 'Mg', cathode: 'Cu', eAnode: -2.36, eCathode: 0.34, solA: 'MgSO₄', solC: 'CuSO₄' },
];

const ELECTROLYSIS_SYSTEMS = [
  { id: 'cuso4', label: 'CuSO₄ (aq) điện cực trơ', cathodeProd: 'Cu bám vào cực (−)', anodeProd: 'Khí O₂ thoát ra ở cực (+)' },
  { id: 'nacl_aq', label: 'NaCl (aq) có màng ngăn', cathodeProd: 'Khí H₂ thoát ra & tạo NaOH', anodeProd: 'Khí Cl₂ thoát ra ở cực (+)' },
  { id: 'nacl_melt', label: 'NaCl nóng chảy', cathodeProd: 'Kim loại Na ở cực (−)', anodeProd: 'Khí Cl₂ thoát ra ở cực (+)' },
];

export default function ChemElectrochemLab() {
  const [mode, setMode] = useState('galvani');
  const [pairId, setPairId] = useState('Zn-Cu');
  const [elecId, setElecId] = useState('cuso4');
  const [progress, setProgress] = useState(35);

  const pair = GALVANI_PAIRS.find((p) => p.id === pairId) || GALVANI_PAIRS[0];
  const ePin = (pair.eCathode - pair.eAnode).toFixed(2);
  const elec = ELECTROLYSIS_SYSTEMS.find((e) => e.id === elecId) || ELECTROLYSIS_SYSTEMS[0];

  const anodeW = Math.max(8, 22 - (progress / 100) * 10);
  const cathodeW = 22 + (progress / 100) * 10;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('galvani')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
            mode === 'galvani' ? 'prism-gradient text-white' : 'border border-slate-200 dark:border-white/10 text-slate-500'
          }`}
        >
          <BatteryCharging className="w-3.5 h-3.5" /> Pin Galvani (Tạo dòng điện)
        </button>
        <button
          type="button"
          onClick={() => setMode('electrolysis')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
            mode === 'electrolysis' ? 'prism-gradient text-white' : 'border border-slate-200 dark:border-white/10 text-slate-500'
          }`}
        >
          <Zap className="w-3.5 h-3.5" /> Bình Điện phân (Dùng dòng điện)
        </button>
      </div>

      {mode === 'galvani' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {GALVANI_PAIRS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPairId(p.id)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                  pairId === p.id ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50' : 'border border-white/10 text-slate-400'
                }`}
              >
                Pin {p.anode} – {p.cathode}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-3">
            <svg viewBox="0 0 500 240" className="w-full h-auto font-mono">
              {/* Wire & Voltmeter */}
              <polyline fill="none" stroke="#94a3b8" strokeWidth={2.5} points="115,90 115,35 385,35 385,90" />
              <circle cx={250} cy={35} r={22} fill="#0f172a" stroke="#a855f7" strokeWidth={2} />
              <text x={250} y={39} textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold">{ePin}V</text>

              {/* Electron flow */}
              <text x={175} y={24} fill="#22d3ee" fontSize="11">e⁻ ──▶</text>
              <text x={300} y={24} fill="#22d3ee" fontSize="11">──▶ e⁻</text>

              {/* Beaker Left (Anode) */}
              <rect x={60} y={110} width={110} height={105} rx={6} fill="rgba(56,189,248,0.12)" stroke="#64748b" strokeWidth={1.5} />
              <rect x={115 - anodeW / 2} y={85} width={anodeW} height={95} rx={3} fill="#94a3b8" />
              <text x={115} y={202} textAnchor="middle" fill="#cbd5e1" fontSize="10">{pair.solA}</text>
              <text x={115} y={230} textAnchor="middle" fill="#f43f5e" fontSize="11" fontWeight="bold">Anode (−): {pair.anode} mòn</text>

              {/* Beaker Right (Cathode) */}
              <rect x={330} y={110} width={110} height={105} rx={6} fill="rgba(59,130,246,0.22)" stroke="#64748b" strokeWidth={1.5} />
              <rect x={385 - cathodeW / 2} y={85} width={cathodeW} height={95} rx={3} fill="#f59e0b" />
              <text x={385} y={202} textAnchor="middle" fill="#cbd5e1" fontSize="10">{pair.solC}</text>
              <text x={385} y={230} textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="bold">Cathode (+): {pair.cathode} dày</text>

              {/* Salt Bridge */}
              <path d="M150 140 L150 95 Q150 85 160 85 L340 85 Q350 85 350 95 L350 140" fill="none" stroke="rgba(226,232,240,0.45)" strokeWidth={12} />
              <text x={250} y={89} textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="bold">Cầu muối KCl</text>
            </svg>
          </div>

          <label className="block text-xs space-y-1">
            <div className="flex justify-between font-mono text-slate-400">
              <span>Thời gian pin hoạt động</span>
              <span className="text-cyan-400 font-bold">{progress}%</span>
            </div>
            <input type="range" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {ELECTROLYSIS_SYSTEMS.map((sys) => (
              <button
                key={sys.id}
                type="button"
                onClick={() => setElecId(sys.id)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                  elecId === sys.id ? 'bg-violet-500/20 text-violet-300 border border-violet-500/50' : 'border border-white/10 text-slate-400'
                }`}
              >
                {sys.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 p-4 grid sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 space-y-1">
              <div className="font-bold text-cyan-300">Cathode (−, Nối cực âm nguồn)</div>
              <div className="text-slate-200">Quá trình khử cation / H₂O:</div>
              <div className="text-amber-300 font-bold">{elec.cathodeProd}</div>
            </div>
            <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 space-y-1">
              <div className="font-bold text-rose-300">Anode (+, Nối cực dương nguồn)</div>
              <div className="text-slate-200">Quá trình oxi hóa anion / H₂O:</div>
              <div className="text-amber-300 font-bold">{elec.anodeProd}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
