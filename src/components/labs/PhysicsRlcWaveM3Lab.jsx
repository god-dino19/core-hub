import { lazy, Suspense, useMemo, useState } from 'react';
import { Activity, Radio, Waves, RotateCcw } from 'lucide-react';

const PhysicsShmLab = lazy(() => import('../../features/workshop/PhysicsShmLab'));
const PhysicsWaveLab = lazy(() => import('../../features/workshop/PhysicsWaveLab'));
const PhysicsOpticsWaveLab = lazy(() => import('../visuals/PhysicsOpticsWaveLab'));

export default function PhysicsRlcWaveM3Lab() {
  const [subTab, setSubTab] = useState('rlc'); // 'rlc' | 'shm' | 'wave' | 'optics'
  const [R, setR] = useState(50); // Ohm
  const [L_mH, setL] = useState(120); // mH
  const [C_uF, setC] = useState(40); // uF
  const [freq, setFreq] = useState(70); // Hz
  const [U, setU] = useState(220); // V

  const metrics = useMemo(() => {
    const L = L_mH * 1e-3;
    const C = C_uF * 1e-6;
    const w = 2 * Math.PI * freq;
    const ZL = w * L;
    const ZC = 1 / (w * C);
    const Z = Math.sqrt(R * R + (ZL - ZC) * (ZL - ZC));
    const I = U / Z;
    const UR = I * R;
    const UL = I * ZL;
    const UC = I * ZC;
    const phiRad = Math.atan2(ZL - ZC, R);
    const phiDeg = (phiRad * 180) / Math.PI;
    const cosPhi = R / Z;
    const P = U * I * cosPhi;
    const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
    const isResonant = Math.abs(freq - f0) <= 2.5;
    return { ZL, ZC, Z, I, UR, UL, UC, phiRad, phiDeg, cosPhi, P, f0, isResonant };
  }, [R, L_mH, C_uF, freq, U]);

  // Resonance curve I(f) across f in [15, 160] Hz
  const curve = useMemo(() => {
    const L = L_mH * 1e-3;
    const C = C_uF * 1e-6;
    const fMin = 15;
    const fMax = 160;
    const pts = [];
    const maxI = U / R;
    for (let f = fMin; f <= fMax; f += 1.5) {
      const w = 2 * Math.PI * f;
      const z = Math.sqrt(R * R + (w * L - 1 / (w * C)) ** 2);
      const curI = U / z;
      const x = 44 + ((f - fMin) / (fMax - fMin)) * 280;
      const y = 175 - (curI / maxI) * 140;
      pts.push(`${pts.length === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const fClamped = Math.max(fMin, Math.min(fMax, freq));
    const curX = 44 + ((fClamped - fMin) / (fMax - fMin)) * 280;
    const curY = 175 - (metrics.I / maxI) * 140;
    const f0Clamped = Math.max(fMin, Math.min(fMax, metrics.f0));
    const f0X = 44 + ((f0Clamped - fMin) / (fMax - fMin)) * 280;
    return { path: pts.join(' '), curX, curY, f0X, maxI };
  }, [R, L_mH, C_uF, freq, U, metrics.I, metrics.f0]);

  // Phasor geometry
  const maxU = Math.max(metrics.UR, Math.abs(metrics.UL - metrics.UC), metrics.UL, metrics.UC, 60);
  const scale = 68 / maxU;
  const cx = 105;
  const cy = 110;
  const urLen = metrics.UR * scale;
  const ulLen = metrics.UL * scale;
  const ucLen = metrics.UC * scale;
  const netY = (metrics.UC - metrics.UL) * scale; // SVG y down

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'rlc', label: 'Mạch RLC & Cộng hưởng', Icon: Activity },
            { id: 'shm', label: 'Dao động điều hòa', Icon: Waves },
            { id: 'wave', label: 'Sóng cơ & Sóng dừng', Icon: Waves },
            { id: 'optics', label: 'Giao thoa Khe Young', Icon: Radio },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                subTab === id
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {subTab === 'rlc' && (
          <button
            type="button"
            onClick={() => setFreq(Math.round(metrics.f0))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-semibold text-[#0284C7] hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Đưa về cộng hưởng (f₀ = {metrics.f0.toFixed(1)} Hz)
          </button>
        )}
      </div>

      {subTab === 'shm' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp mô phỏng dao động...</div>}>
          <PhysicsShmLab />
        </Suspense>
      )}
      {subTab === 'wave' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp mô phỏng sóng cơ...</div>}>
          <PhysicsWaveLab />
        </Suspense>
      )}
      {subTab === 'optics' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp mô phỏng khe Young...</div>}>
          <PhysicsOpticsWaveLab />
        </Suspense>
      )}

      {subTab === 'rlc' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {/* Phasor Diagram */}
              <div className="studio-card p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">Giản đồ vectơ pha (U–I)</span>
                  <span className="font-mono tabular text-[var(--text-muted)]">
                    φ = {metrics.phiDeg.toFixed(1)}°
                  </span>
                </div>
                <svg viewBox="0 0 240 210" className="w-full h-auto block">
                  {/* Axes */}
                  <line x1={20} y1={cy} x2={225} y2={cy} stroke="var(--border)" strokeWidth="1" />
                  <line x1={cx} y1={14} x2={cx} y2={198} stroke="var(--border)" strokeWidth="1" />
                  {/* I reference */}
                  <line x1={cx} y1={cy} x2={cx + 95} y2={cy} stroke="var(--text-muted)" strokeWidth="1.2" strokeDasharray="3 3" />
                  <text x={cx + 98} y={cy + 4} fill="var(--text-muted)" fontSize="10" fontFamily="JetBrains Mono">I</text>
                  {/* UR */}
                  <line x1={cx} y1={cy} x2={cx + urLen} y2={cy} stroke="#0D9488" strokeWidth="2.8" />
                  <text x={cx + urLen / 2} y={cy + 14} fill="#0D9488" fontSize="9.5" fontFamily="JetBrains Mono" textAnchor="middle">UR</text>
                  {/* UL */}
                  <line x1={cx} y1={cy} x2={cx} y2={cy - ulLen} stroke="#0284C7" strokeWidth="2.2" />
                  <text x={cx - 18} y={Math.max(16, cy - ulLen + 8)} fill="#0284C7" fontSize="9.5" fontFamily="JetBrains Mono">UL</text>
                  {/* UC */}
                  <line x1={cx} y1={cy} x2={cx} y2={cy + ucLen} stroke="#B45309" strokeWidth="2.2" />
                  <text x={cx - 18} y={Math.min(198, cy + ucLen)} fill="#B45309" fontSize="9.5" fontFamily="JetBrains Mono">UC</text>
                  {/* Dashed projection */}
                  <line x1={cx + urLen} y1={cy} x2={cx + urLen} y2={cy + netY} stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 3" />
                  <line x1={cx} y1={cy + netY} x2={cx + urLen} y2={cy + netY} stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 3" />
                  {/* Resultant U */}
                  <line x1={cx} y1={cy} x2={cx + urLen} y2={cy + netY} stroke="#C2410C" strokeWidth="3" />
                  <circle cx={cx + urLen} cy={cy + netY} r={3.5} fill="#C2410C" />
                  <text
                    x={Math.min(220, cx + urLen + 6)}
                    y={Math.max(16, Math.min(195, cy + netY + 4))}
                    fill="#C2410C"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono"
                    fontWeight="700"
                  >
                    U
                  </text>
                </svg>
              </div>

              {/* Resonance Curve I(f) */}
              <div className="studio-card p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">Đường cong cộng hưởng I(f)</span>
                  <span className={`font-mono font-bold tabular ${metrics.isResonant ? 'text-[#0D9488]' : 'text-[var(--text-muted)]'}`}>
                    {metrics.isResonant ? 'Đang cộng hưởng' : `f₀ = ${metrics.f0.toFixed(1)} Hz`}
                  </span>
                </div>
                <svg viewBox="0 0 340 210" className="w-full h-auto block">
                  <line x1={44} y1={24} x2={44} y2={175} stroke="var(--border-strong)" strokeWidth="1.2" opacity="0.45" />
                  <line x1={44} y1={175} x2={326} y2={175} stroke="var(--border-strong)" strokeWidth="1.2" opacity="0.45" />
                  {/* f0 marker */}
                  <line x1={curve.f0X} y1={28} x2={curve.f0X} y2={175} stroke="#0D9488" strokeWidth="1.2" strokeDasharray="4 4" />
                  <text x={curve.f0X} y={20} textAnchor="middle" fill="#0D9488" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="700">
                    f₀
                  </text>
                  {/* I(f) path */}
                  <path d={curve.path} fill="none" stroke="#0284C7" strokeWidth="2.4" />
                  {/* Current point */}
                  <circle cx={curve.curX} cy={curve.curY} r={5} fill="#C2410C" stroke="#FFFFFF" strokeWidth="1.5" />
                  <text x={324} y={194} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="JetBrains Mono">
                    Tần số f (Hz)
                  </text>
                  <text x={38} y={34} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="JetBrains Mono">
                    {curve.maxI.toFixed(1)}A
                  </text>
                  <text x={38} y={178} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="JetBrains Mono">
                    0
                  </text>
                </svg>
              </div>
            </div>

            {/* Live metrics strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Cảm kháng / Dung kháng</div>
                <div className="text-sm font-bold font-mono tabular text-[var(--text-primary)]">
                  Zʟ={metrics.ZL.toFixed(1)} · Zᴄ={metrics.ZC.toFixed(1)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {metrics.ZL > metrics.ZC ? 'Tính cảm kháng (u sớm pha)' : metrics.ZL < metrics.ZC ? 'Tính dung kháng (u trễ pha)' : 'Cộng hưởng điện'}
                </div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Tổng trở Z</div>
                <div className="text-lg font-bold font-mono tabular text-[#0284C7]">{metrics.Z.toFixed(1)} Ω</div>
                <div className="text-[11px] font-mono tabular text-[var(--text-muted)]">Z_min = {R} Ω</div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Cường độ dòng I</div>
                <div className="text-lg font-bold font-mono tabular text-[var(--accent)]">{metrics.I.toFixed(2)} A</div>
                <div className="text-[11px] font-mono tabular text-[var(--text-muted)]">cos φ = {metrics.cosPhi.toFixed(2)}</div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Công suất tiêu thụ P</div>
                <div className="text-lg font-bold font-mono tabular text-[#0D9488]">{metrics.P.toFixed(1)} W</div>
                <div className="text-[11px] font-mono tabular text-[var(--text-muted)]">P_max = {((U * U) / R).toFixed(0)} W</div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-4 studio-card p-4 space-y-3.5 text-xs">
            <div className="font-semibold text-sm text-[var(--text-primary)]">Thông số mạch nối tiếp</div>
            {[
              { label: 'Điện trở R (Ω)', val: R, set: setR, min: 15, max: 200, step: 5, disp: `${R} Ω` },
              { label: 'Độ tự cảm L (mH)', val: L_mH, set: setL, min: 20, max: 350, step: 10, disp: `${L_mH} mH` },
              { label: 'Điện dung C (µF)', val: C_uF, set: setC, min: 10, max: 120, step: 2, disp: `${C_uF} µF` },
              { label: 'Tần số f (Hz)', val: freq, set: setFreq, min: 15, max: 160, step: 1, disp: `${freq} Hz` },
              { label: 'Điện áp U hiệu dụng (V)', val: U, set: setU, min: 100, max: 240, step: 10, disp: `${U} V` },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between font-mono tabular mb-1">
                  <span className="text-[var(--text-secondary)] font-sans font-medium">{s.label}</span>
                  <span className="font-bold text-[var(--text-primary)]">{s.disp}</span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full studio-slider"
                />
              </div>
            ))}

            <div className="pt-3 border-t border-[var(--border)] text-[var(--text-secondary)] space-y-1">
              <div className="font-semibold text-[var(--text-primary)]">Trạng thái thực nghiệm</div>
              <p>
                {metrics.isResonant
                  ? 'Đang ở gần điểm cộng hưởng: Zʟ ≈ Zᴄ nên Z đạt cực tiểu bằng R, I và P đạt cực đại, u cùng pha với i.'
                  : metrics.ZL > metrics.ZC
                    ? `Tần số f > f₀ nên mạch có tính cảm kháng (Zʟ > Zᴄ). Điện áp sớm pha ${metrics.phiDeg.toFixed(1)}° so với dòng điện.`
                    : `Tần số f < f₀ nên mạch có tính dung kháng (Zᴄ > Zʟ). Điện áp trễ pha ${Math.abs(metrics.phiDeg).toFixed(1)}° so với dòng điện.`}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
