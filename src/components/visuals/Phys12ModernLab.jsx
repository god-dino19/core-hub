import { useMemo, useState } from 'react';
import katex from 'katex';
import { Atom, Flame, Gauge, Zap } from 'lucide-react';

function Katex({ tex, className = '' }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: false }),
    [tex]
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const TABS = [
  { id: 'thermal', label: '1. Nhiệt học & Chuyển thể', icon: Flame },
  { id: 'gas', label: '2. Khí lí tưởng (3 Đẳng)', icon: Gauge },
  { id: 'em_nuclear', label: '3. Cảm ứng ĐT & Phóng xạ', icon: Atom },
];

const GAS_MODES = [
  { id: 'isothermal', label: 'Đẳng nhiệt (T = const)', eq: 'p \\cdot V = \\text{const}' },
  { id: 'isobaric', label: 'Đẳng áp (p = const)', eq: '\\frac{V}{T} = \\text{const}' },
  { id: 'isochoric', label: 'Đẳng tích (V = const)', eq: '\\frac{p}{T} = \\text{const}' },
];

export default function Phys12ModernLab() {
  const [tab, setTab] = useState('thermal');

  // Tab 1: Q in [0..3200] kJ for 1 kg H2O starting at -20°C
  const [heatQ, setHeatQ] = useState(550);

  // Tab 2: Ideal Gas
  const [gasMode, setGasMode] = useState('isothermal');
  const [gasParam, setGasParam] = useState(50); // 10..100 slider

  // Tab 3: EM + Nuclear
  const [angleDeg, setAngleDeg] = useState(120);
  const [halfLifeRatio, setHalfLifeRatio] = useState(1.5); // t / T in [0..5]

  // === TAB 1 COMPUTATION ===
  const thermal = useMemo(() => {
    // 1 kg water: c_ice = 2.1 kJ/kgK, L_melt = 334 kJ/kg, c_water = 4.18 kJ/kgK, L_vap = 2260 kJ/kg, c_steam = 2.0 kJ/kgK
    const Q1 = 42; // -20 -> 0
    const Q2 = Q1 + 334; // 376: melt
    const Q3 = Q2 + 418; // 794: 0 -> 100
    const Q4 = Q3 + 2260; // 3054: boil

    let temp = 0;
    let phase = '';
    let iceRatio = 0;
    let waterRatio = 0;
    let steamRatio = 0;

    if (heatQ <= Q1) {
      temp = -20 + (heatQ / Q1) * 20;
      phase = 'Nước đá rắn (tăng nhiệt)';
      iceRatio = 1;
    } else if (heatQ <= Q2) {
      temp = 0;
      const frac = (heatQ - Q1) / 334;
      phase = `Đang nóng chảy ở 0°C (${Math.round(frac * 100)}% đã tan)`;
      iceRatio = 1 - frac;
      waterRatio = frac;
    } else if (heatQ <= Q3) {
      temp = ((heatQ - Q2) / 418) * 100;
      phase = 'Nước lỏng (tăng nhiệt)';
      waterRatio = 1;
    } else if (heatQ <= Q4) {
      temp = 100;
      const frac = (heatQ - Q3) / 2260;
      phase = `Đang sôi & hóa hơi ở 100°C (${Math.round(frac * 100)}% hóa hơi)`;
      waterRatio = 1 - frac;
      steamRatio = frac;
    } else {
      temp = 100 + (heatQ - Q4) / 2.0;
      phase = 'Hơi nước quá nhiệt (> 100°C)';
      steamRatio = 1;
    }

    const toX = (q) => 42 + (q / 3200) * 320;
    const toY = (t) => 170 - ((t + 25) / 210) * 140;

    const fullPts = [
      [0, -20],
      [Q1, 0],
      [Q2, 0],
      [Q3, 100],
      [Q4, 100],
      [3200, 173],
    ];
    const activePts = [[0, -20]];
    if (heatQ > Q1) activePts.push([Q1, 0]);
    if (heatQ > Q2) activePts.push([Q2, 0]);
    if (heatQ > Q3) activePts.push([Q3, 100]);
    if (heatQ > Q4) activePts.push([Q4, 100]);
    activePts.push([heatQ, temp]);

    return {
      temp,
      phase,
      iceRatio,
      waterRatio,
      steamRatio,
      fullPoly: fullPts.map(([q, t]) => `${toX(q).toFixed(1)},${toY(t).toFixed(1)}`).join(' '),
      activePoly: activePts.map(([q, t]) => `${toX(q).toFixed(1)},${toY(t).toFixed(1)}`).join(' '),
      curX: toX(heatQ),
      curY: toY(temp),
    };
  }, [heatQ]);

  // === TAB 2 COMPUTATION ===
  const gas = useMemo(() => {
    const s = gasParam / 100; // 0.1..1.0
    let p = 1;
    let V = 1;
    let T = 300;
    if (gasMode === 'isothermal') {
      T = 300;
      V = 0.4 + s * 1.6; // 0.56..2.0
      p = 1.6 / V;
    } else if (gasMode === 'isobaric') {
      p = 1.2;
      T = 200 + s * 300; // 230..500 K
      V = (T / 300) * 1.1;
    } else {
      V = 1.0;
      T = 200 + s * 300;
      p = (T / 300) * 1.2;
    }
    return { p, V, T };
  }, [gasMode, gasParam]);

  // === TAB 3 COMPUTATION ===
  const emNuc = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const phiNorm = Math.cos(rad); // Phi / Phi0
    const emfNorm = Math.sin(rad); // e / E0
    const nRemain = Math.pow(2, -halfLifeRatio);
    const nDecayed = 1 - nRemain;
    return { rad, phiNorm, emfNorm, nRemain, nDecayed };
  }, [angleDeg, halfLifeRatio]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'hsa-gradient text-white shadow-md shadow-cyan-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* === TAB 1: THERMAL === */}
      {tab === 'thermal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 rounded-2xl bg-slate-950 border border-white/10 p-3">
            <svg viewBox="0 0 540 220" className="w-full h-auto rounded-xl bg-[#040814]">
              {/* Axes for T(Q) */}
              <line x1="42" y1="185" x2="375" y2="185" stroke="#475569" strokeWidth="1.4" />
              <line x1="42" y1="20" x2="42" y2="185" stroke="#475569" strokeWidth="1.4" />
              <text x="360" y="200" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                Q (kJ)
              </text>
              <text x="10" y="22" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                T(°C)
              </text>
              {/* 0°C and 100°C ref */}
              <line x1="42" y1="153" x2="365" y2="153" stroke="rgba(148,163,184,0.18)" strokeDasharray="4 4" />
              <text x="16" y="156" fill="#64748b" fontSize="9.5" fontFamily="monospace">
                0°
              </text>
              <line x1="42" y1="86" x2="365" y2="86" stroke="rgba(148,163,184,0.18)" strokeDasharray="4 4" />
              <text x="10" y="89" fill="#64748b" fontSize="9.5" fontFamily="monospace">
                100°
              </text>

              <polyline fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="2" points={thermal.fullPoly} />
              <polyline fill="none" stroke="#f97316" strokeWidth="3" points={thermal.activePoly} />
              <circle cx={thermal.curX} cy={thermal.curY} r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.5" />

              {/* Beaker simulation on right */}
              <rect x="405" y="48" width="105" height="130" rx="10" fill="rgba(15,23,42,0.8)" stroke="#38bdf8" strokeWidth="2" />
              {thermal.waterRatio > 0 && (
                <rect
                  x="408"
                  y={175 - 95 * thermal.waterRatio}
                  width="99"
                  height={95 * thermal.waterRatio}
                  rx="6"
                  fill="rgba(6, 182, 212, 0.42)"
                />
              )}
              {thermal.iceRatio > 0 && (
                <rect
                  x="426"
                  y={115}
                  width="62"
                  height={56 * thermal.iceRatio}
                  rx="6"
                  fill="rgba(186, 230, 253, 0.72)"
                  stroke="#e0f2fe"
                />
              )}
              {thermal.steamRatio > 0 && (
                <g opacity={thermal.steamRatio}>
                  <circle cx="435" cy="34" r="7" fill="rgba(226,232,240,0.45)" />
                  <circle cx="460" cy="24" r="9" fill="rgba(226,232,240,0.4)" />
                  <circle cx="482" cy="35" r="6" fill="rgba(226,232,240,0.45)" />
                </g>
              )}
              <text x="416" y="198" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                1 kg H₂O ({thermal.temp.toFixed(1)}°C)
              </text>
            </svg>
          </div>
          <div className="lg:col-span-4 bento-card p-4 space-y-3 text-xs">
            <div className="font-bold text-orange-300">Cấp nhiệt lượng Q cho 1 kg nước đá (-20°C)</div>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Nhiệt lượng Q:</span>
                <span className="text-amber-300 font-bold">{heatQ} kJ</span>
              </div>
              <input
                type="range"
                min={0}
                max={3200}
                step={10}
                value={heatQ}
                onChange={(e) => setHeatQ(Number(e.target.value))}
                className="w-full accent-orange-400 cursor-pointer"
              />
            </label>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1">
              <div className="text-cyan-300 font-semibold">{thermal.phase}</div>
              <div className="font-mono text-slate-300">Nhiệt độ hiện tại: T = {thermal.temp.toFixed(1)}°C</div>
            </div>
            <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-center">
              <Katex tex="Q = mc\\Delta T, \\quad Q_{\\text{nc}} = \\lambda m, \\quad Q_{\\text{hh}} = Lm" className="text-violet-200" />
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: IDEAL GAS === */}
      {tab === 'gas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 rounded-2xl bg-slate-950 border border-white/10 p-3">
            <svg viewBox="0 0 540 210" className="w-full h-auto rounded-xl bg-[#040814]">
              {/* 3 synchronized charts: (p-V), (p-T), (V-T) */}
              {[
                { title: 'Đồ thị (p - V)', x0: 25, ox: 'V', oy: 'p' },
                { title: 'Đồ thị (p - T)', x0: 195, ox: 'T', oy: 'p' },
                { title: 'Đồ thị (V - T)', x0: 365, ox: 'T', oy: 'V' },
              ].map((g, idx) => {
                const bx = g.x0 + 20;
                const by = 175;
                const w = 125;
                const h = 125;
                const px =
                  idx === 0
                    ? bx + (gas.V / 2.2) * w
                    : bx + ((gas.T - 150) / 400) * w;
                const py =
                  idx === 2
                    ? by - (gas.V / 2.2) * h
                    : by - (gas.p / 3.0) * h;

                return (
                  <g key={g.title}>
                    <text x={bx} y="24" fill="#cbd5e1" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                      {g.title}
                    </text>
                    <line x1={bx} y1={by} x2={bx + w + 8} y2={by} stroke="#475569" strokeWidth="1.3" />
                    <line x1={bx} y1={by - h - 8} x2={bx} y2={by} stroke="#475569" strokeWidth="1.3" />
                    <text x={bx + w + 4} y={by + 12} fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                      {g.ox}
                    </text>
                    <text x={bx - 12} y={by - h} fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                      {g.oy}
                    </text>
                    {/* Guide curve */}
                    {idx === 0 && gasMode === 'isothermal' && (
                      <path
                        d={`M ${bx + 20},${by - 110} Q ${bx + 50},${by - 50} ${bx + 115},${by - 22}`}
                        fill="none"
                        stroke="#a855f7"
                        strokeWidth="2"
                      />
                    )}
                    {idx === 0 && gasMode === 'isobaric' && (
                      <line x1={bx + 15} y1={py} x2={bx + w} y2={py} stroke="#22d3ee" strokeWidth="2" />
                    )}
                    {idx === 0 && gasMode === 'isochoric' && (
                      <line x1={px} y1={by - 15} x2={px} y2={by - h} stroke="#fbbf24" strokeWidth="2" />
                    )}
                    {idx === 1 && gasMode === 'isochoric' && (
                      <line x1={bx} y1={by} x2={bx + w} y2={by - h + 15} stroke="#fbbf24" strokeWidth="2" />
                    )}
                    {idx === 2 && gasMode === 'isobaric' && (
                      <line x1={bx} y1={by} x2={bx + w} y2={by - h + 15} stroke="#22d3ee" strokeWidth="2" />
                    )}
                    <circle cx={Math.min(bx + w, Math.max(bx, px))} cy={Math.max(by - h, Math.min(by, py))} r="5" fill="#ec4899" stroke="#fff" strokeWidth="1.3" />
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="lg:col-span-4 bento-card p-4 space-y-3 text-xs">
            <div className="font-bold text-cyan-300">Chọn đẳng quá trình</div>
            <div className="space-y-1.5">
              {GAS_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setGasMode(m.id)}
                  className={`w-full px-3 py-1.5 rounded-xl text-left font-semibold cursor-pointer ${
                    gasMode === m.id
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                      : 'bg-slate-900/70 text-slate-400 border border-white/10'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <label className="block space-y-1 pt-1">
              <div className="flex justify-between font-mono text-[11px] text-slate-300">
                <span>Kéo pít-tông / thay đổi trạng thái</span>
                <span>{gasParam}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={gasParam}
                onChange={(e) => setGasParam(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
            <div className="grid grid-cols-3 gap-1.5 font-mono text-center">
              <div className="p-2 rounded-lg bg-slate-900/80 border border-white/10">
                <div className="text-[10px] text-slate-400">p (atm)</div>
                <div className="font-bold text-violet-300">{gas.p.toFixed(2)}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/80 border border-white/10">
                <div className="text-[10px] text-slate-400">V (L)</div>
                <div className="font-bold text-cyan-300">{gas.V.toFixed(2)}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/80 border border-white/10">
                <div className="text-[10px] text-slate-400">T (K)</div>
                <div className="font-bold text-amber-300">{Math.round(gas.T)}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 3: EM INDUCTION & RADIOACTIVITY === */}
      {tab === 'em_nuclear' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 rounded-2xl bg-slate-950 border border-white/10 p-3 space-y-2">
            <svg viewBox="0 0 540 220" className="w-full h-auto rounded-xl bg-[#040814]">
              {/* Left: Phi(t) & e(t) */}
              <text x="16" y="20" fill="#cbd5e1" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                Từ thông Φ(t) [cyan] &amp; Suất điện động e(t) [hồng] (lệch pha π/2)
              </text>
              <line x1="20" y1="75" x2="265" y2="75" stroke="#475569" />
              <polyline
                fill="none"
                stroke="#22d3ee"
                strokeWidth="2.2"
                points={Array.from({ length: 73 }, (_, i) => {
                  const deg = i * 10;
                  const x = 20 + (deg / 720) * 240;
                  const y = 75 - 38 * Math.cos((deg * Math.PI) / 180);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
              />
              <polyline
                fill="none"
                stroke="#ec4899"
                strokeWidth="2.2"
                strokeDasharray="4 3"
                points={Array.from({ length: 73 }, (_, i) => {
                  const deg = i * 10;
                  const x = 20 + (deg / 720) * 240;
                  const y = 75 - 38 * Math.sin((deg * Math.PI) / 180);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
              />
              <circle
                cx={20 + (angleDeg / 720) * 240}
                cy={75 - 38 * emNuc.phiNorm}
                r="4.5"
                fill="#22d3ee"
                stroke="#fff"
              />
              <circle
                cx={20 + (angleDeg / 720) * 240}
                cy={75 - 38 * emNuc.emfNorm}
                r="4.5"
                fill="#ec4899"
                stroke="#fff"
              />

              {/* Right: Decay N(t) = N0 * 2^(-t/T) */}
              <text x="290" y="20" fill="#cbd5e1" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                Đường cong phân rã N(t) = N₀·2^(-t/T)
              </text>
              <line x1="295" y1="185" x2="520" y2="185" stroke="#475569" />
              <line x1="295" y1="35" x2="295" y2="185" stroke="#475569" />
              <polyline
                fill="none"
                stroke="#a855f7"
                strokeWidth="2.6"
                points={Array.from({ length: 51 }, (_, i) => {
                  const r = i * 0.1;
                  const x = 295 + (r / 5) * 215;
                  const y = 185 - 135 * Math.pow(2, -r);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
              />
              <circle
                cx={295 + (halfLifeRatio / 5) * 215}
                cy={185 - 135 * emNuc.nRemain}
                r="5.5"
                fill="#fbbf24"
                stroke="#fff"
                strokeWidth="1.5"
              />
              <text x="300" y="203" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                t = {halfLifeRatio.toFixed(1)}T • Còn {(emNuc.nRemain * 100).toFixed(1)}% N₀
              </text>
            </svg>
          </div>
          <div className="lg:col-span-4 bento-card p-4 space-y-3 text-xs">
            <div className="font-bold text-pink-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Khung dây quay &amp; Phóng xạ
            </div>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Góc quay ωt:</span>
                <span className="text-cyan-300 font-bold">{angleDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={720}
                step={10}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
            <div className="p-2 rounded-lg bg-slate-900/80 border border-white/10 font-mono text-[11px] text-slate-300">
              Φ/Φ₀ = {emNuc.phiNorm.toFixed(2)} | e/E₀ = {emNuc.emfNorm.toFixed(2)}
            </div>
            <label className="block space-y-1 pt-2 border-t border-white/10">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Thời gian t / T:</span>
                <span className="text-amber-300 font-bold">{halfLifeRatio.toFixed(1)} T</span>
              </div>
              <input
                type="range"
                min={0}
                max={5}
                step={0.1}
                value={halfLifeRatio}
                onChange={(e) => setHalfLifeRatio(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </label>
            <div className="p-2 rounded-lg bg-violet-500/10 border border-violet-500/25 font-mono text-[11px] text-violet-200 space-y-0.5">
              <div>Hạt mẹ còn lại: {(emNuc.nRemain * 100).toFixed(1)}%</div>
              <div>Hạt con tạo thành: {(emNuc.nDecayed * 100).toFixed(1)}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
