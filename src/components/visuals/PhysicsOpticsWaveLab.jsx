import { useMemo, useState } from 'react';
import katex from 'katex';
import { Sparkles } from 'lucide-react';

function Katex({ tex, className = '' }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: false }),
    [tex]
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

function wavelengthToColor(nm) {
  if (nm < 440) return '#8b5cf6';
  if (nm < 490) return '#3b82f6';
  if (nm < 510) return '#06b6d4';
  if (nm < 580) return '#22c55e';
  if (nm < 645) return '#f59e0b';
  return '#ef4444';
}

export default function PhysicsOpticsWaveLab() {
  const [lambdaNm, setLambdaNm] = useState(550); // 380..760 nm
  const [slitAMm, setSlitAMm] = useState(1.0); // 0.4..2.5 mm
  const [distDM, setDistDM] = useState(1.8); // 0.8..3.0 m

  const { fringeMm, color } = useMemo(() => {
    const iMm = ((lambdaNm * 1e-6) * (distDM * 1e3)) / slitAMm;
    return { fringeMm: iMm, color: wavelengthToColor(lambdaNm) };
  }, [lambdaNm, slitAMm, distDM]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-xs">
      <div className="lg:col-span-8 rounded-2xl bg-slate-950 border border-white/10 p-3 space-y-2">
        <svg viewBox="0 0 540 205" className="w-full h-auto rounded-xl bg-[#040814]">
          <text x="16" y="20" fill="#cbd5e1" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
            Hệ vân giao thoa khe Young • Màu quang phổ λ = {lambdaNm} nm
          </text>
          {/* Interference fringes across x in [-10mm .. +10mm] */}
          {Array.from({ length: 121 }, (_, idx) => {
            const xMm = -10 + idx * (20 / 120);
            const intensity = Math.pow(Math.cos((Math.PI * xMm) / fringeMm), 2);
            const sx = 25 + (idx / 120) * 490;
            return (
              <rect
                key={idx}
                x={sx}
                y={40}
                width={4.5}
                height={115}
                fill={color}
                opacity={0.06 + intensity * 0.94}
              />
            );
          })}
          <line x1="270" y1="35" x2="270" y2="165" stroke="#fff" strokeWidth="1" strokeDasharray="3 3" />
          <text x="242" y="182" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
            Vân trung tâm (k = 0)
          </text>
          <text x="20" y="196" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            Khoảng vân i = {fringeMm.toFixed(3)} mm
          </text>
        </svg>
      </div>
      <div className="lg:col-span-4 bento-card p-4 space-y-3">
        <div className="font-bold text-cyan-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Thí nghiệm Giao thoa Khe Young
        </div>
        <div className="p-2 rounded-xl bg-slate-900/80 text-center">
          <Katex tex="i = \\frac{\\lambda D}{a}" className="text-base text-violet-300" />
        </div>
        <label className="block space-y-0.5">
          <div className="flex justify-between font-mono text-[11px]">
            <span>Bước sóng λ:</span>
            <span style={{ color }} className="font-bold">{lambdaNm} nm</span>
          </div>
          <input type="range" min={380} max={760} step={10} value={lambdaNm} onChange={(e) => setLambdaNm(Number(e.target.value))} className="w-full accent-violet-500" />
        </label>
        <label className="block space-y-0.5">
          <div className="flex justify-between font-mono text-[11px]">
            <span>Khoảng cách 2 khe a:</span>
            <span className="text-cyan-300 font-bold">{slitAMm.toFixed(1)} mm</span>
          </div>
          <input type="range" min={0.4} max={2.5} step={0.1} value={slitAMm} onChange={(e) => setSlitAMm(Number(e.target.value))} className="w-full accent-cyan-400" />
        </label>
        <label className="block space-y-0.5">
          <div className="flex justify-between font-mono text-[11px]">
            <span>Khoảng cách màn D:</span>
            <span className="text-amber-300 font-bold">{distDM.toFixed(1)} m</span>
          </div>
          <input type="range" min={0.8} max={3.0} step={0.1} value={distDM} onChange={(e) => setDistDM(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 font-mono text-center">
          Khoảng vân i = <strong className="text-emerald-300">{fringeMm.toFixed(3)} mm</strong>
        </div>
      </div>
    </div>
  );
}
