import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Play, Pause } from 'lucide-react';
import LabShell from './LabShell';
import {
  computeShmState,
  computeShmTransition,
  computeWaveInterferencePoint,
} from '../../utils/labEngines/physicsEngine';

const PRESETS = [
  { id: 'shm-phasor', label: 'Vòng tròn Pha & x(t)', mode: 'shm' },
  { id: 'shm-transition', label: 'Quét góc Δφ (A/2 → −A/2)', mode: 'shm-tr' },
  { id: 'wave-inphase', label: 'Giao thoa 2 nguồn cùng pha', mode: 'wave', inPhase: true },
  { id: 'wave-antiphase', label: 'Giao thoa 2 nguồn ngược pha', mode: 'wave', inPhase: false },
];

export default function PhysicsOscillationWaveLab({
  initialPreset = 'shm-phasor',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'shm-phasor';
  const [presetId, setPresetId] = useState(validPreset);
  const [amp, setAmp] = useState(8);
  const [period, setPeriod] = useState(2.0);
  const [timeT, setTimeT] = useState(0.25);
  const [playing, setPlaying] = useState(false);

  // Transition mode params
  const [x1Ratio, setX1Ratio] = useState(0.5);
  const [x2Ratio, setX2Ratio] = useState(-0.5);

  // Wave interference params
  const [lambda, setLambda] = useState(2.5);
  const [s1s2, setS1s2] = useState(12);
  const [d1, setD1] = useState(8.5);
  const [d2, setD2] = useState(13.5);
  const inPhase = presetId !== 'wave-antiphase';
  const isWave = presetId.startsWith('wave');

  const waveCanvasRef = useRef(null);

  useEffect(() => {
    if (!playing || isWave) return undefined;
    let rafId;
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setTimeT((prev) => (prev + dt * 0.65) % (period * 2));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, isWave, period]);

  const shm = useMemo(() => computeShmState(amp, period, 0, timeT), [amp, period, timeT]);
  const trans = useMemo(
    () => computeShmTransition(amp, period, amp * x1Ratio, 1, amp * x2Ratio, -1),
    [amp, period, x1Ratio, x2Ratio]
  );
  const wavePt = useMemo(
    () => computeWaveInterferencePoint(d1, d2, lambda, s1s2, inPhase),
    [d1, d2, lambda, s1s2, inPhase]
  );

  const drawWaveField = useCallback(() => {
    if (!isWave) return;
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width;
    const h = rect.height;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? '#0B0F17' : '#FAF9F6';
    ctx.fillRect(0, 0, w, h);

    // Draw concentric wavefront rings from S1 and S2
    const cx = w / 2;
    const cy = h * 0.62;
    const pxPerCm = Math.min(w * 0.68, 360) / Math.max(4, s1s2);
    const s1x = cx - (s1s2 * pxPerCm) / 2;
    const s2x = cx + (s1s2 * pxPerCm) / 2;
    const rStep = lambda * pxPerCm;

    // Hyperbola nodal & antinodal families
    const maxK = Math.floor(s1s2 / lambda);
    const startK = inPhase ? -maxK : -maxK - 1;
    for (let k = startK; k <= maxK; k += 1) {
      const dd = (inPhase ? k : k + 0.5) * lambda;
      if (Math.abs(dd) >= s1s2 - 0.05) continue;
      ctx.beginPath();
      let started = false;
      for (let py = 12; py < h - 10; py += 4) {
        const yCm = (cy - py) / pxPerCm;
        // Solve sqrt((x+c)^2+y^2) - sqrt((x-c)^2+y^2) = dd => x^2/a^2 - y^2/b^2 = 1
        const cHalf = s1s2 / 2;
        const aH = Math.abs(dd) / 2;
        if (aH < 1e-4) {
          const px = cx;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else ctx.lineTo(px, py);
        } else {
          const bSq = cHalf * cHalf - aH * aH;
          if (bSq <= 0) continue;
          const xCm = Math.sign(dd) * aH * Math.sqrt(1 + (yCm * yCm) / bSq);
          const px = cx + xCm * pxPerCm;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else ctx.lineTo(px, py);
        }
      }
      ctx.strokeStyle = k === 0 && inPhase ? '#C2410C' : 'rgba(2, 132, 199, 0.55)';
      ctx.lineWidth = k === 0 && inPhase ? 2.2 : 1.3;
      ctx.stroke();
    }

    // Concentric wavefronts
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(15,23,42,0.12)';
    ctx.lineWidth = 1;
    for (let r = rStep; r < w; r += rStep) {
      ctx.beginPath();
      ctx.arc(s1x, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s2x, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // S1-S2 baseline
    ctx.strokeStyle = isDark ? '#CBD5E1' : '#334155';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(s1x, cy);
    ctx.lineTo(s2x, cy);
    ctx.stroke();

    // Sources
    for (const [sx, label] of [
      [s1x, 'S₁'],
      [s2x, 'S₂'],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, cy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0284C7';
      ctx.fill();
      ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, sx - 8, cy + 20);
    }

    // Probe point M from (d1, d2) via law of cosines if triangle valid
    const cosA = (d1 * d1 + s1s2 * s1s2 - d2 * d2) / (2 * d1 * s1s2);
    if (cosA >= -1 && cosA <= 1) {
      const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
      const mx = s1x + d1 * cosA * pxPerCm;
      const my = cy - d1 * sinA * pxPerCm;
      ctx.save();
      ctx.strokeStyle = '#C2410C';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s1x, cy);
      ctx.lineTo(mx, my);
      ctx.lineTo(s2x, cy);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(mx, my, 6, 0, Math.PI * 2);
      ctx.fillStyle = wavePt.kind === 'max' ? '#059669' : wavePt.kind === 'min' ? '#DC2626' : '#C2410C';
      ctx.fill();
      ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(`M (k=${wavePt.kRatio.toFixed(2)})`, Math.min(w - 105, mx + 9), Math.max(16, my - 4));
    } else {
      ctx.fillStyle = '#DC2626';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText('Lưu ý: (d₁, d₂, S₁S₂) không lập thành tam giác — điều chỉnh lại d₁ hoặc d₂!', 12, 20);
    }
  }, [isWave, lambda, s1s2, d1, d2, inPhase, wavePt]);

  useEffect(() => {
    drawWaveField();
    const onResize = () => drawWaveField();
    const obs = new MutationObserver(() => drawWaveField());
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', onResize);
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [drawWaveField]);

  return (
    <LabShell
      labId="physics-oscillation-wave"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={(id) => {
        setPresetId(id);
        setPlaying(false);
      }}
      onReset={() => {
        setAmp(8);
        setPeriod(2);
        setTimeT(0.25);
        setLambda(2.5);
        setS1s2(12);
        setD1(8.5);
        setD2(13.5);
        setPlaying(false);
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={
        isWave
          ? [
              `Bước 1: Tính hiệu đường đi Δd = d₂ − d₁ = ${wavePt.deltaD.toFixed(2)} cm.`,
              `Bước 2: Chia cho bước sóng λ = ${lambda.toFixed(1)} cm ⇒ k = Δd/λ = ${wavePt.kRatio.toFixed(2)}.`,
              `Bước 3: Với 2 nguồn ${inPhase ? 'cùng pha' : 'ngược pha'}, số cực đại trên đoạn S₁S₂ là ${wavePt.maximaOnSegment}.`,
            ]
          : [
              `Bước 1: Tính tần số góc ω = 2π/T = ${shm.omega.toFixed(2)} rad/s.`,
              `Bước 2: Xác định pha dao động φ = ωt ⇒ chiếu lên trục Ox được x = A·cos(φ) = ${shm.x.toFixed(2)} cm.`,
              `Bước 3: Quét góc Δφ = ${trans.deltaPhiDeg.toFixed(1)}° cho thời gian Δt = (Δφ/360°)·T = ${trans.deltaT.toFixed(3)} s.`,
            ]
      }
      liveBreakdown={
        isWave ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--text-muted)]">TỈ SỐ Δd / λ</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[var(--text-primary)]">
                  {wavePt.kRatio.toFixed(2)}
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[#0284C7]">CỰC ĐẠI TRÊN S₁S₂</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[#0284C7]">
                  {wavePt.maximaOnSegment} vân
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs space-y-1">
              <div>
                Trạng thái tại M:{' '}
                <strong className="text-[var(--accent)]">
                  {wavePt.kind === 'max'
                    ? '● CỰC ĐẠI giao thoa (A_M = 2A)'
                    : wavePt.kind === 'min'
                      ? '▲ CỰC TIỂU giao thoa (A_M = 0)'
                      : `Trung gian (A_M = ${wavePt.amplitudeFactor.toFixed(2)}A)`}
                </strong>
              </div>
              <div className="font-mono text-[11px] text-[var(--text-muted)]">
                Δd = {wavePt.deltaD.toFixed(2)} cm • λ = {lambda.toFixed(1)} cm
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--text-muted)]">LI ĐỘ x(t)</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[#0284C7]">
                  {shm.x.toFixed(2)} cm
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">VẬN TỐC v(t)</div>
                <div className="font-mono text-base font-extrabold tabular-nums text-[var(--accent)]">
                  {shm.v.toFixed(1)} cm/s
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span>Gia tốc a = −ω²x:</span>
                <span className="font-bold">{shm.a.toFixed(1)} cm/s²</span>
              </div>
              <div className="flex justify-between">
                <span>Động năng / Thế năng:</span>
                <span className="font-bold">
                  {shm.kineticPct.toFixed(0)}% / {shm.potentialPct.toFixed(0)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Quét x₁ → x₂:</span>
                <span className="font-bold text-[#0D9488]">
                  Δt = {trans.deltaT.toFixed(2)}s (S = {trans.distance.toFixed(1)}cm)
                </span>
              </div>
            </div>
          </div>
        )
      }
      trapWarning={
        isWave
          ? 'Bẫy Giao thoa HSA/TSA: Luôn đọc kỹ 2 nguồn CÙNG PHA hay NGƯỢC PHA! Nếu ngược pha, đường trung trực S₁S₂ là vân CỰC TIỂU (không phải cực đại).'
          : 'Bẫy Vòng tròn lượng giác: Nửa DƯỚI vòng tròn là chiều dương (v > 0), nửa TRÊN là chiều âm (v < 0). Đừng nhầm với trục tọa độ toán học!'
      }
      microCheck={
        isWave
          ? {
              question: 'Hai nguồn sóng kết hợp cùng pha cách nhau S₁S₂ = 10 cm, bước sóng λ = 3 cm. Có bao nhiêu điểm cực đại trên đoạn S₁S₂?',
              options: ['5', '6', '7', '9'],
              correctIndex: 2,
              explanation: '−10/3 < k < 10/3 ⇒ −3.33 < k < 3.33 ⇒ k ∈ {−3, −2, −1, 0, 1, 2, 3} có 7 cực đại.',
            }
          : {
              question: 'Vật DĐĐH biên độ A = 10 cm, chu kì T = 1.2 s. Thời gian ngắn nhất đi từ x = +5 cm (v > 0) đến x = +5 cm (v < 0) là:',
              options: ['0.2 s', '0.4 s', '0.6 s', '0.3 s'],
              correctIndex: 1,
              explanation: 'Từ pha −60° đến +60° quét góc Δφ = 120° = T/3 = 1.2 / 3 = 0.4 s.',
            }
      }
      stageToolbar={
        !isWave ? (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="btn-primary inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Tạm dừng' : 'Chạy mô phỏng'}
          </button>
        ) : null
      }
    >
      {!isWave ? (
        <div className="space-y-4">
          {/* Synchronized Phasor Circle + x(t) Sine Graph */}
          <svg
            viewBox="0 0 600 240"
            className="w-full h-[240px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]"
            aria-label="Vòng tròn lượng giác đồng bộ đồ thị li độ x(t)"
          >
            {/* Left: Phasor Circle */}
            {(() => {
              const cx = 115;
              const cy = 120;
              const r = 78;
              const px = cx + r * Math.cos(shm.phaseRad);
              const py = cy - r * Math.sin(shm.phaseRad);
              return (
                <g>
                  <line x1={cx - r - 14} y1={cy} x2={cx + r + 14} y2={cy} stroke="var(--border)" strokeWidth="1.5" />
                  <line x1={cx} y1={cy - r - 14} x2={cx} y2={cy + r + 14} stroke="var(--border)" strokeWidth="1.5" />
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="#0284C7" strokeWidth="2" />
                  <line x1={cx} y1={cy} x2={px} y2={py} stroke="#C2410C" strokeWidth="2.4" />
                  <line x1={px} y1={py} x2={px} y2={cy} stroke="#0D9488" strokeWidth="1.4" strokeDasharray="4 3" />
                  <circle cx={px} cy={py} r="5.5" fill="#C2410C" />
                  <circle cx={px} cy={cy} r="4.5" fill="#0D9488" />
                  <text x={cx + r + 6} y={cy + 4} fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">+A</text>
                  <text x={cx - r - 24} y={cy + 4} fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">−A</text>
                  <text x={cx - 42} y={24} fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">v &lt; 0 (âm)</text>
                  <text x={cx - 45} y={226} fontSize="10" fontFamily="JetBrains Mono" fill="var(--text-muted)">v &gt; 0 (dương)</text>
                </g>
              );
            })()}

            {/* Right: x(t) Wave */}
            {(() => {
              const x0 = 240;
              const wWave = 335;
              const cy = 120;
              const yScale = 78 / Math.max(1, amp);
              const pts = [];
              for (let i = 0; i <= 120; i += 1) {
                const ti = (i / 120) * period * 2;
                const xi = amp * Math.cos(((2 * Math.PI) / period) * ti);
                pts.push(`${x0 + (i / 120) * wWave},${cy - xi * yScale}`);
              }
              const curX = x0 + (timeT / (period * 2)) * wWave;
              const curY = cy - shm.x * yScale;
              return (
                <g>
                  <line x1={x0} y1={cy} x2={x0 + wWave} y2={cy} stroke="var(--border)" strokeWidth="1.5" />
                  <polyline points={pts.join(' ')} fill="none" stroke="#0284C7" strokeWidth="2.4" />
                  <line x1={curX} y1={35} x2={curX} y2={205} stroke="#C2410C" strokeWidth="1.4" strokeDasharray="4 3" />
                  <circle cx={curX} cy={curY} r="5.5" fill="#C2410C" />
                  <text x={x0 + 6} y={28} fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">
                    x(t) = {amp}cos(2πt/{period.toFixed(1)})
                  </text>
                </g>
              );
            })()}
          </svg>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Thời điểm t</span>
                <span className="font-mono font-bold text-[var(--accent)]">{timeT.toFixed(2)} s</span>
              </div>
              <input type="range" min={0} max={period * 2} step={0.02} value={timeT} onChange={(e) => setTimeT(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Biên độ A</span>
                <span className="font-mono font-bold">{amp} cm</span>
              </div>
              <input type="range" min={2} max={15} step={1} value={amp} onChange={(e) => setAmp(Number(e.target.value))} className="w-full studio-slider" />
            </div>
            <div className="studio-subtle p-3 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Chu kì T</span>
                <span className="font-mono font-bold">{period.toFixed(1)} s</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4}
                step={0.1}
                value={period}
                onChange={(e) => {
                  const nextT = Number(e.target.value);
                  setPeriod(nextT);
                  setTimeT((prev) => Math.min(prev, nextT * 2));
                }}
                className="w-full studio-slider"
              />
            </div>
          </div>

          {presetId === 'shm-transition' && (
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="studio-subtle p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Điểm đầu x₁ / A (v &gt; 0)</span>
                  <span className="font-mono font-bold">{x1Ratio.toFixed(2)}A</span>
                </div>
                <input type="range" min={-0.95} max={0.95} step={0.05} value={x1Ratio} onChange={(e) => setX1Ratio(Number(e.target.value))} className="w-full studio-slider" />
              </div>
              <div className="studio-subtle p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Điểm cuối x₂ / A (v &lt; 0)</span>
                  <span className="font-mono font-bold">{x2Ratio.toFixed(2)}A</span>
                </div>
                <input type="range" min={-0.95} max={0.95} step={0.05} value={x2Ratio} onChange={(e) => setX2Ratio(Number(e.target.value))} className="w-full studio-slider" />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <canvas
            ref={waveCanvasRef}
            className="w-full h-[270px] sm:h-[310px] rounded-lg border border-[var(--border)]"
            aria-label="Trường giao thoa hai nguồn sóng kết hợp"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { label: 'Bước sóng λ', val: lambda, set: setLambda, min: 1, max: 5, step: 0.1, unit: 'cm' },
              { label: 'Khoảng cách S₁S₂', val: s1s2, set: setS1s2, min: 6, max: 20, step: 0.5, unit: 'cm' },
              { label: 'Khoảng cách d₁', val: d1, set: setD1, min: 3, max: 18, step: 0.25, unit: 'cm' },
              { label: 'Khoảng cách d₂', val: d2, set: setD2, min: 3, max: 18, step: 0.25, unit: 'cm' },
            ].map((s, idx) => (
              <div key={idx} className="studio-subtle p-2.5 space-y-1">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span>{s.label}</span>
                  <span className="font-mono font-bold">{s.val.toFixed(1)} {s.unit}</span>
                </div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={s.val} onChange={(e) => s.set(Number(e.target.value))} className="w-full studio-slider" />
              </div>
            ))}
          </div>
        </div>
      )}
    </LabShell>
  );
}
