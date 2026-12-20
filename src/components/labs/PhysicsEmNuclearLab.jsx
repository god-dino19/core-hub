import { useState, useMemo } from 'react';
import LabShell from './LabShell';
import {
  computeNuclearDecay,
  computeRlcCircuit,
} from '../../utils/labEngines/physicsEngine';

const PRESETS = [
  { id: 'rlc-resonance', label: 'Mạch RLC Cộng hưởng (50 Hz)', mode: 'rlc', R: 80, L: 0.318, C: 31.8, f: 50 },
  { id: 'rlc-inductive', label: 'Mạch RLC Cảm kháng (ZL > ZC)', mode: 'rlc', R: 60, L: 0.5, C: 45, f: 65 },
  { id: 'nuclear-po210', label: 'Phóng xạ Po-210 (T = 138 ngày)', mode: 'nuclear', T: 138, t: 276, A: 210, dm: 1.766 },
  { id: 'nuclear-u235', label: 'Hạt nhân U-235 (E_lk/A)', mode: 'nuclear', T: 70, t: 105, A: 235, dm: 1.915 },
];

export default function PhysicsEmNuclearLab({
  initialPreset = 'rlc-resonance',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'rlc-resonance';
  const initMeta = PRESETS.find((x) => x.id === validPreset) || PRESETS[0];
  const [presetId, setPresetId] = useState(validPreset);
  const [R, setR] = useState(initMeta.R ?? 80);
  const [L, setL] = useState(initMeta.L ?? 0.318);
  const [C, setC] = useState(initMeta.C ?? 31.8);
  const [freq, setFreq] = useState(initMeta.f ?? 50);

  // Nuclear params
  const [halfLife, setHalfLife] = useState(initMeta.T ?? 138);
  const [elapsed, setElapsed] = useState(initMeta.t ?? 276);
  const [massA, setMassA] = useState(initMeta.A ?? 210);
  const [deltaM, setDeltaM] = useState(initMeta.dm ?? 1.766);

  const isNuclear = presetId.startsWith('nuclear');

  const handleSelectPreset = (id) => {
    setPresetId(id);
    const p = PRESETS.find((x) => x.id === id);
    if (p?.mode === 'rlc') {
      setR(p.R);
      setL(p.L);
      setC(p.C);
      setFreq(p.f);
    } else if (p?.mode === 'nuclear') {
      setHalfLife(p.T);
      setElapsed(p.t);
      setMassA(p.A);
      setDeltaM(p.dm);
    }
  };

  const rlc = useMemo(() => computeRlcCircuit(220, R, L, C, freq), [R, L, C, freq]);
  const nuc = useMemo(
    () => computeNuclearDecay(100, halfLife, elapsed, massA, deltaM),
    [halfLife, elapsed, massA, deltaM]
  );

  // Resonance I(f) curve samples
  const freqCurve = useMemo(() => {
    const pts = [];
    for (let f = 15; f <= 120; f += 2.5) {
      pts.push({ f, I: computeRlcCircuit(220, R, L, C, f).currentI });
    }
    return pts;
  }, [R, L, C]);

  return (
    <LabShell
      labId="physics-em-nuclear"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={handleSelectPreset}
      onReset={() => handleSelectPreset(presetId)}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={
        isNuclear
          ? [
              `Bước 1: Tính số chu kì bán rã t/T = ${(elapsed / halfLife).toFixed(2)}.`,
              `Bước 2: Phần trăm hạt nhân mẹ còn lại N/N₀ = 2^(−t/T) = ${(nuc.remainingFraction * 100).toFixed(1)}%; hạt con tạo thành = ${(nuc.decayedFraction * 100).toFixed(1)}%.`,
              `Bước 3: Năng lượng liên kết riêng E_lk/A = (Δm·931.5)/A = ${nuc.bindingPerNucleonMeV.toFixed(2)} MeV/nucleon.`,
            ]
          : [
              `Bước 1: Tính cảm kháng ZL = 2πfL = ${rlc.zL.toFixed(1)} Ω và dung kháng ZC = 1/(2πfC) = ${rlc.zC.toFixed(1)} Ω.`,
              `Bước 2: Tổng trở Z = √(R² + (ZL − ZC)²) = ${rlc.zTotal.toFixed(1)} Ω ⇒ I = U/Z = ${rlc.currentI.toFixed(2)} A.`,
              `Bước 3: Tần số cộng hưởng f₀ = 1/(2π√LC) = ${rlc.fResonance.toFixed(1)} Hz (tại đó cos φ = 1, P_max = U²/R).`,
            ]
      }
      liveBreakdown={
        isNuclear ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[#0284C7]">N_MẸ CÒN LẠI</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[#0284C7]">
                  {(nuc.remainingFraction * 100).toFixed(1)}%
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">TỈ SỐ N_CON / N_MẸ</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[var(--accent)]">
                  {nuc.ratioDaughterToParent >= 9999 ? '>9999' : nuc.ratioDaughterToParent.toFixed(2)}
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span>Năng lượng liên kết E_lk:</span>
                <span className="font-bold">{nuc.bindingEnergyMeV.toFixed(1)} MeV</span>
              </div>
              <div className="flex justify-between">
                <span>Liên kết riêng E_lk/A:</span>
                <span className="font-bold text-[#0D9488]">{nuc.bindingPerNucleonMeV.toFixed(2)} MeV/nu</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--text-muted)]">CƯỜNG ĐỘ I</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[#0284C7]">
                  {rlc.currentI.toFixed(2)} A
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">CÔNG SUẤT P</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[var(--accent)]">
                  {rlc.powerW.toFixed(0)} W
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span>ZL / ZC / Z:</span>
                <span className="font-bold">{rlc.zL.toFixed(0)} / {rlc.zC.toFixed(0)} / {rlc.zTotal.toFixed(0)} Ω</span>
              </div>
              <div className="flex justify-between">
                <span>Lệch pha φ (cos φ):</span>
                <span className="font-bold">{rlc.phiDeg.toFixed(1)}° ({rlc.cosPhi.toFixed(2)})</span>
              </div>
              <div className="flex justify-between">
                <span>Tần số cộng hưởng f₀:</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  {rlc.fResonance.toFixed(1)} Hz {rlc.isResonant ? '● CỘNG HƯỞNG' : ''}
                </span>
              </div>
            </div>
          </div>
        )
      }
      trapWarning={
        isNuclear
          ? 'Bẫy Phóng xạ: Đề hỏi tỉ số KHỐI LƯỢNG m_con / m_mẹ khác tỉ số SỐ HẠT N_con / N_mẹ! Phải nhân thêm tỉ số số khối: m_con/m_mẹ = (A_con/A_mẹ)·(2^(t/T) − 1).'
          : 'Bẫy Mạch RLC: Mức độ bền vững hạt nhân phụ thuộc E_lk/A (liên kết riêng), còn trong mạch RLC khi cộng hưởng thì I_max, P_max, U_R = U nhưng U_L và U_C có thể lớn hơn U rất nhiều!'
      }
      microCheck={
        isNuclear
          ? {
              question: 'Sau thời gian t = 2T (2 chu kì bán rã), tỉ số số hạt nhân con sinh ra trên số hạt nhân mẹ còn lại N_con / N_mẹ bằng:',
              options: ['1', '2', '3', '4'],
              correctIndex: 2,
              explanation: 'N_con / N_mẹ = 2^(t/T) − 1 = 2² − 1 = 3.',
            }
          : {
              question: 'Mạch RLC nối tiếp đang có ZL = 100 Ω, ZC = 100 Ω, R = 100 Ω, U = 200 V. Cường độ hiệu dụng I bằng:',
              options: ['1 A', '2 A', '√2 A', '0.5 A'],
              correctIndex: 1,
              explanation: 'ZL = ZC ⇒ mạch cộng hưởng, Z = R = 100 Ω ⇒ I = U/R = 200/100 = 2 A.',
            }
      }
    >
      {!isNuclear ? (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            {/* Fresnel Phasor Diagram */}
            <svg viewBox="0 0 260 220" className="w-full h-[220px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
              {(() => {
                const ox = 45;
                const oy = 115;
                const scale = 82 / Math.max(240, rlc.uR, rlc.uL, rlc.uC, Math.abs(rlc.uL - rlc.uC));
                const urX = ox + rlc.uR * scale;
                const uNetY = oy - (rlc.uL - rlc.uC) * scale;
                return (
                  <g>
                    <line x1={ox} y1="20" x2={ox} y2="200" stroke="var(--border)" />
                    <line x1="20" y1={oy} x2="240" y2={oy} stroke="var(--border)" />
                    <line x1={ox} y1={oy} x2={urX} y2={oy} stroke="#0284C7" strokeWidth="2.8" />
                    <line x1={ox} y1={oy} x2={ox} y2={Math.max(20, oy - rlc.uL * scale)} stroke="#0D9488" strokeWidth="2.2" />
                    <line x1={ox} y1={oy} x2={ox} y2={Math.min(200, oy + rlc.uC * scale)} stroke="#B45309" strokeWidth="2.2" />
                    <line x1={ox} y1={oy} x2={urX} y2={uNetY} stroke="#C2410C" strokeWidth="3" />
                    <line x1={urX} y1={oy} x2={urX} y2={uNetY} stroke="#C2410C" strokeDasharray="3 3" strokeWidth="1.2" />
                    <text x="12" y="18" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-muted)">GIẢN ĐỒ FRESNEL</text>
                    <text x={urX + 5} y={oy + 4} fontSize="10" fontFamily="JetBrains Mono" fill="#0284C7">UR</text>
                    <text x={ox + 6} y="32" fontSize="10" fontFamily="JetBrains Mono" fill="#0D9488">UL</text>
                    <text x={ox + 6} y="196" fontSize="10" fontFamily="JetBrains Mono" fill="#B45309">UC</text>
                    <text x={urX + 5} y={uNetY} fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="#C2410C">U</text>
                  </g>
                );
              })()}
            </svg>

            {/* Resonance Curve I(f) */}
            <svg viewBox="0 0 280 220" className="w-full h-[220px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
              {(() => {
                const maxI = Math.max(1, ...freqCurve.map((p) => p.I)) * 1.15;
                const toX = (f) => 36 + ((f - 15) / 105) * 225;
                const toY = (I) => 190 - (I / maxI) * 150;
                const pts = freqCurve.map((p) => `${toX(p.f)},${toY(p.I)}`).join(' ');
                return (
                  <g>
                    <line x1="36" y1="24" x2="36" y2="190" stroke="var(--text-muted)" />
                    <line x1="36" y1="190" x2="265" y2="190" stroke="var(--text-muted)" />
                    <polyline points={pts} fill="none" stroke="#0284C7" strokeWidth="2.4" />
                    <circle cx={toX(freq)} cy={toY(rlc.currentI)} r="5.5" fill="#C2410C" />
                    <text x="44" y="20" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-muted)">
                      ĐƯỜNG CONG CỘNG HƯỞNG I(f)
                    </text>
                    <text x="210" y="208" fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">f (Hz)</text>
                  </g>
                );
              })()}
            </svg>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { label: 'Điện trở R', val: R, set: setR, min: 20, max: 200, step: 5, unit: 'Ω' },
              { label: 'Cuộn cảm L', val: L, set: setL, min: 0.1, max: 0.8, step: 0.02, unit: 'H' },
              { label: 'Tụ điện C', val: C, set: setC, min: 10, max: 80, step: 1, unit: 'µF' },
              { label: 'Tần số f', val: freq, set: setFreq, min: 20, max: 110, step: 1, unit: 'Hz' },
            ].map((s, idx) => (
              <div key={idx} className="studio-subtle p-2.5 space-y-1">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span>{s.label}</span>
                  <span className="font-mono font-bold">{s.val.toFixed(s.step < 1 ? 2 : 0)} {s.unit}</span>
                </div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={s.val} onChange={(e) => s.set(Number(e.target.value))} className="w-full studio-slider" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <svg viewBox="0 0 560 230" className="w-full h-[230px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
            {(() => {
              const tMax = halfLife * 4;
              const toX = (t) => 52 + (t / tMax) * 485;
              const toY = (pct) => 195 - (pct / 100) * 160;
              const parentPts = [];
              const daughterPts = [];
              for (let i = 0; i <= 80; i += 1) {
                const ti = (tMax * i) / 80;
                const rem = Math.pow(2, -ti / halfLife) * 100;
                parentPts.push(`${toX(ti)},${toY(rem)}`);
                daughterPts.push(`${toX(ti)},${toY(100 - rem)}`);
              }
              const curT = Math.min(tMax, elapsed);
              return (
                <g>
                  <line x1="52" y1="24" x2="52" y2="195" stroke="var(--text-muted)" />
                  <line x1="52" y1="195" x2="540" y2="195" stroke="var(--text-muted)" />
                  <polyline points={parentPts.join(' ')} fill="none" stroke="#0284C7" strokeWidth="2.6" />
                  <polyline points={daughterPts.join(' ')} fill="none" stroke="#C2410C" strokeWidth="2.4" strokeDasharray="5 3" />
                  <line x1={toX(curT)} y1="24" x2={toX(curT)} y2="195" stroke="var(--accent)" strokeDasharray="3 3" />
                  <circle cx={toX(curT)} cy={toY(nuc.remainingFraction * 100)} r="5" fill="#0284C7" />
                  <circle cx={toX(curT)} cy={toY(nuc.decayedFraction * 100)} r="5" fill="#C2410C" />
                  <text x="64" y="34" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="#0284C7">
                    — Hạt mẹ N(t) = N₀·2^(−t/T)
                  </text>
                  <text x="290" y="34" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="#C2410C">
                    --- Hạt con ΔN = N₀(1 − 2^(−t/T))
                  </text>
                </g>
              );
            })()}
          </svg>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Thời gian phân rã t</span>
                <span className="font-mono font-bold text-[var(--accent)]">
                  {elapsed} ngày ({(elapsed / halfLife).toFixed(2)}T)
                </span>
              </div>
              <input type="range" min={0} max={halfLife * 4} step={Math.max(1, Math.round(halfLife / 20))} value={elapsed} onChange={(e) => setElapsed(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Chu kì bán rã T</span>
                <span className="font-mono font-bold">{halfLife} ngày</span>
              </div>
              <input
                type="range"
                min={10}
                max={300}
                step={2}
                value={halfLife}
                onChange={(e) => {
                  const nextT = Number(e.target.value);
                  setHalfLife(nextT);
                  setElapsed((prev) => Math.min(prev, nextT * 4));
                }}
                className="w-full studio-slider"
              />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  );
}
