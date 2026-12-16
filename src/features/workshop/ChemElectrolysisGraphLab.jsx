import { useState, useMemo } from 'react';
import { Zap } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

const F = 96500;

function calcElectrolysisAt(ne, nCu, nCl) {
  // Cathode: Cu2+ + 2e -> Cu (needs 2*nCu), then 2H2O + 2e -> H2 + 2OH-
  const neCu = Math.min(ne, 2 * nCu);
  const molCu = neCu / 2;
  const neH2 = Math.max(0, ne - 2 * nCu);
  const molH2 = neH2 / 2;

  // Anode: 2Cl- -> Cl2 + 2e (needs nCl), then 2H2O -> O2 + 4H+ + 4e
  const neCl = Math.min(ne, nCl);
  const molCl2 = neCl / 2;
  const neO2 = Math.max(0, ne - nCl);
  const molO2 = neO2 / 4;

  return {
    molCu,
    massCu: molCu * 64,
    molCl2,
    molO2,
    molH2,
    totalGas: molCl2 + molO2 + molH2,
  };
}

export default function ChemElectrolysisGraphLab() {
  const [nCuSO4, setNCuSO4] = useState(0.3);
  const [nNaCl, setNNaCl] = useState(0.4);
  const [currentI, setCurrentI] = useState(5);
  const [neCurrent, setNeCurrent] = useState(0.5);

  const maxNe = Math.max(2 * nCuSO4, nNaCl) + 0.6;
  const safeNe = Math.min(neCurrent, maxNe);

  const t1Ne = Math.min(2 * nCuSO4, nNaCl);
  const t2Ne = Math.max(2 * nCuSO4, nNaCl);
  const tCurrentSec = Math.round((safeNe * F) / currentI);
  const t1Sec = Math.round((t1Ne * F) / currentI);
  const t2Sec = Math.round((t2Ne * F) / currentI);

  const stateNow = useMemo(
    () => calcElectrolysisAt(safeNe, nCuSO4, nNaCl),
    [safeNe, nCuSO4, nNaCl]
  );

  const stageInfo = useMemo(() => {
    if (safeNe <= t1Ne + 1e-6) {
      return {
        title: 'Giai đoạn 1: Điện phân CuCl₂ (Cu²⁺ ở catot & Cl⁻ ở anot)',
        cathode: '\\text{Cu}^{2+} + 2e \\rightarrow \\text{Cu}',
        anode: '2\\text{Cl}^- \\rightarrow \\text{Cl}_2 + 2e',
      };
    }
    if (safeNe <= t2Ne + 1e-6) {
      if (2 * nCuSO4 > nNaCl) {
        return {
          title: 'Giai đoạn 2: Hết Cl⁻, điện phân CuSO₄ dư (Cu²⁺ & H₂O tạo O₂)',
          cathode: '\\text{Cu}^{2+} + 2e \\rightarrow \\text{Cu}',
          anode: '2\\text{H}_2\\text{O} \\rightarrow \\text{O}_2 + 4\\text{H}^+ + 4e',
        };
      }
      return {
        title: 'Giai đoạn 2: Hết Cu²⁺, điện phân NaCl dư (H₂O tạo H₂ & Cl⁻ tạo Cl₂)',
        cathode: '2\\text{H}_2\\text{O} + 2e \\rightarrow \\text{H}_2 + 2\\text{OH}^-',
        anode: '2\\text{Cl}^- \\rightarrow \\text{Cl}_2 + 2e',
      };
    }
    return {
      title: 'Giai đoạn 3: Hết cả Cu²⁺ và Cl⁻ → Điện phân nước (H₂ + O₂)',
      cathode: '2\\text{H}_2\\text{O} + 2e \\rightarrow \\text{H}_2 + 2\\text{OH}^-',
      anode: '2\\text{H}_2\\text{O} \\rightarrow \\text{O}_2 + 4\\text{H}^+ + 4e',
    };
  }, [safeNe, t1Ne, t2Ne, nCuSO4, nNaCl]);

  // SVG chart helpers
  const W = 460;
  const H = 180;
  const pad = 28;
  const samples = useMemo(() => {
    const arr = [];
    const steps = 80;
    for (let i = 0; i <= steps; i += 1) {
      const ne = (i / steps) * maxNe;
      arr.push({ ne, ...calcElectrolysisAt(ne, nCuSO4, nNaCl) });
    }
    return arr;
  }, [maxNe, nCuSO4, nNaCl]);

  const maxGas = Math.max(0.5, samples[samples.length - 1]?.totalGas || 0.5);
  const maxCuMass = Math.max(10, nCuSO4 * 64 * 1.15);

  const mapX = (ne) => pad + (ne / maxNe) * (W - 2 * pad);
  const mapGasY = (g) => H - pad - (g / maxGas) * (H - 2 * pad);
  const mapCuY = (m) => H - pad - (m / maxCuMass) * (H - 2 * pad);

  const gasPath = samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${mapX(s.ne).toFixed(1)} ${mapGasY(s.totalGas).toFixed(1)}`)
    .join(' ');
  const cuPath = samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${mapX(s.ne).toFixed(1)} ${mapCuY(s.massCu).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-4">
      {/* Thử thách nhanh 30s */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
        <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong>Thử thách nhanh 30s:</strong> Đặt <code>n(CuSO₄) = 0,3</code> và{' '}
          <code>n(NaCl) = 0,4</code>, kéo thanh <code>nₑ</code> qua 2 điểm gãy{' '}
          <code>0,4 mol</code> và <code>0,6 mol</code> để quan sát độ dốc đường tổng số mol khí thay đổi ra sao!
        </div>
      </div>

      {/* Sliders */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono">
            <span>n(CuSO₄)</span>
            <strong className="text-cyan-500">{nCuSO4} mol</strong>
          </div>
          <input
            type="range"
            min={0.1}
            max={0.6}
            step={0.05}
            value={nCuSO4}
            onChange={(e) => setNCuSO4(Number(e.target.value))}
            className="w-full slider-cyan bg-zinc-200 dark:bg-white/10"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono">
            <span>n(NaCl)</span>
            <strong className="text-emerald-500">{nNaCl} mol</strong>
          </div>
          <input
            type="range"
            min={0.1}
            max={0.8}
            step={0.05}
            value={nNaCl}
            onChange={(e) => setNNaCl(Number(e.target.value))}
            className="w-full slider-cyan bg-zinc-200 dark:bg-white/10"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono">
            <span>Dòng điện I</span>
            <strong className="text-amber-500">{currentI} A</strong>
          </div>
          <input
            type="range"
            min={2}
            max={10}
            step={0.5}
            value={currentI}
            onChange={(e) => setCurrentI(Number(e.target.value))}
            className="w-full slider-coral bg-zinc-200 dark:bg-white/10"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono">
            <span>nₑ = It/F (t = {tCurrentSec}s)</span>
            <strong className="text-violet-500">{safeNe.toFixed(2)} mol</strong>
          </div>
          <input
            type="range"
            min={0}
            max={maxNe}
            step={0.02}
            value={safeNe}
            onChange={(e) => setNeCurrent(Number(e.target.value))}
            className="w-full slider-coral bg-zinc-200 dark:bg-white/10"
          />
        </div>
      </div>

      {/* Stage & Half-Reactions */}
      <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-4 space-y-2">
        <div className="text-xs sm:text-sm font-bold text-violet-600 dark:text-violet-300">
          {stageInfo.title}
        </div>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-white dark:bg-[#121620] border border-zinc-200 dark:border-white/[0.08]">
            <div className="font-mono text-[10px] text-cyan-500 font-bold mb-1">CATOT (−)</div>
            <MathMarkdown content={`$$${stageInfo.cathode}$$`} />
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-[#121620] border border-zinc-200 dark:border-white/[0.08]">
            <div className="font-mono text-[10px] text-rose-500 font-bold mb-1">ANOT (+)</div>
            <MathMarkdown content={`$$${stageInfo.anode}$$`} />
          </div>
        </div>
        <div className="text-xs font-mono text-zinc-600 dark:text-[#8B949E]">
          Bảo toàn e: nₑ = {safeNe.toFixed(2)} = 2·n(Cu) [{(2 * stateNow.molCu).toFixed(2)}] + 2·n(H₂) [{(2 * stateNow.molH2).toFixed(2)}] = 2·n(Cl₂) [{(2 * stateNow.molCl2).toFixed(2)}] + 4·n(O₂) [{(4 * stateNow.molO2).toFixed(2)}]
        </div>
      </div>

      {/* 2 SVG Graphs */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] p-4 space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="font-bold">Tổng số mol khí (Cl₂ + O₂ + H₂)</span>
            <strong className="text-emerald-500">{stateNow.totalGas.toFixed(3)} mol</strong>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-zinc-50 dark:bg-[#0B0E14] rounded-lg">
            {[t1Ne, t2Ne].map((bp, i) => (
              <line
                key={i}
                x1={mapX(bp)}
                y1={pad}
                x2={mapX(bp)}
                y2={H - pad}
                stroke="#F59E0B"
                strokeDasharray="4 4"
                strokeOpacity="0.6"
              />
            ))}
            <path d={gasPath} fill="none" stroke="#10B981" strokeWidth="2.5" />
            <circle cx={mapX(safeNe)} cy={mapGasY(stateNow.totalGas)} r="5" fill="#10B981" />
          </svg>
          <div className="flex flex-wrap gap-3 text-[11px] font-mono text-zinc-500 dark:text-[#8B949E]">
            <span>Cl₂: {stateNow.molCl2.toFixed(3)}</span>
            <span>O₂: {stateNow.molO2.toFixed(3)}</span>
            <span>H₂: {stateNow.molH2.toFixed(3)}</span>
            <span className="text-amber-500">Điểm gãy: t₁={t1Sec}s, t₂={t2Sec}s</span>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] p-4 space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="font-bold">Khối lượng Cu bám Catot (g)</span>
            <strong className="text-rose-500">{stateNow.massCu.toFixed(2)} g</strong>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-zinc-50 dark:bg-[#0B0E14] rounded-lg">
            <line
              x1={mapX(2 * nCuSO4)}
              y1={pad}
              x2={mapX(2 * nCuSO4)}
              y2={H - pad}
              stroke="#F59E0B"
              strokeDasharray="4 4"
              strokeOpacity="0.6"
            />
            <path d={cuPath} fill="none" stroke="#F43F5E" strokeWidth="2.5" />
            <circle cx={mapX(safeNe)} cy={mapCuY(stateNow.massCu)} r="5" fill="#F43F5E" />
          </svg>
          <div className="text-[11px] font-mono text-zinc-500 dark:text-[#8B949E]">
            n(Cu) = {stateNow.molCu.toFixed(3)} mol • Đạt tối đa m(Cu) = {(nCuSO4 * 64).toFixed(2)} g tại nₑ = {(2 * nCuSO4).toFixed(2)} mol
          </div>
        </div>
      </div>
    </div>
  );
}
