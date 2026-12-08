import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Waves } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

/**
 * Mô phỏng Giao thoa sóng 2 nguồn & Sóng dừng (phys-wave-lab):
 * - Chế độ 1: Giao thoa 2 nguồn trên mặt nước (2D ripples + đếm vân cực đại/cực tiểu)
 * - Chế độ 2: Sóng dừng trên dây (2 đầu cố định hoặc 1 cố định 1 tự do, chỉnh số bó sóng k)
 */
export default function PhysicsWaveLab() {
  const [mode, setMode] = useState('interference'); // 'interference' | 'standing'
  const [wavelength, setWavelength] = useState(2.4); // cm (1.2 .. 4.0)
  const [sourceDist, setSourceDist] = useState(12); // cm (6 .. 20)
  const [samePhase, setSamePhase] = useState(true);
  const [harmonics, setHarmonics] = useState(3); // k bó sóng (1..6)
  const [twoFixedEnds, setTwoFixedEnds] = useState(true);
  const [running, setRunning] = useState(true);

  const canvasRef = useRef(null);
  const phaseRef = useRef(0);
  const lastTimeRef = useRef(null);

  useEffect(() => {
    let rafId = 0;

    const render = (now) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      if (running) {
        phaseRef.current += dt * 4.5;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        if (mode === 'interference') {
          // Draw 2D interference field using coarse pixel grid for 60fps smoothness
          const step = 4;
          const pxPerCm = 22;
          const cx = w / 2;
          const cy = h / 2;
          const s1x = cx - (sourceDist * pxPerCm) / 2;
          const s2x = cx + (sourceDist * pxPerCm) / 2;
          const kWave = (2 * Math.PI) / (wavelength * pxPerCm);
          const phiShift = samePhase ? 0 : Math.PI;
          const omegaT = phaseRef.current;

          for (let y = 0; y < h; y += step) {
            for (let x = 0; x < w; x += step) {
              const d1 = Math.hypot(x - s1x, y - cy);
              const d2 = Math.hypot(x - s2x, y - cy);
              const u1 = Math.cos(omegaT - kWave * d1);
              const u2 = Math.cos(omegaT - kWave * d2 + phiShift);
              const u = (u1 + u2) * 0.5; // [-1, 1]

              // Color mapping: positive = cyan/sky, negative = deep slate, zero = node
              const intensity = Math.floor(((u + 1) / 2) * 255);
              const r = Math.floor(intensity * 0.14);
              const g = Math.floor(intensity * 0.72);
              const b = Math.floor(40 + intensity * 0.84);
              ctx.fillStyle = `rgb(${r},${g},${b})`;
              ctx.fillRect(x, y, step, step);
            }
          }

          // Draw source S1, S2 markers
          const drawSource = (sx, label) => {
            ctx.fillStyle = '#f43f5e';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sx, cy, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(label, sx, cy - 12);
          };
          drawSource(s1x, 'S1');
          drawSource(s2x, 'S2');
        } else {
          // Standing wave mode
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, w, h);

          const padX = 48;
          const lenPx = w - padX * 2;
          const midY = h / 2;
          const maxAmp = 68;

          // Center axis
          ctx.save();
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = 'rgba(148,163,184,0.35)';
          ctx.beginPath();
          ctx.moveTo(padX, midY);
          ctx.lineTo(w - padX, midY);
          ctx.stroke();
          ctx.restore();

          const nFactor = twoFixedEnds ? harmonics : harmonics - 0.5;
          const timeOsc = Math.cos(phaseRef.current);

          // Envelope (upper & lower)
          ctx.strokeStyle = 'rgba(56,189,248,0.22)';
          ctx.lineWidth = 1.5;
          [1, -1].forEach((sign) => {
            ctx.beginPath();
            for (let i = 0; i <= 200; i++) {
              const frac = i / 200;
              const px = padX + frac * lenPx;
              const env = Math.sin(nFactor * Math.PI * frac) * maxAmp * sign;
              if (i === 0) ctx.moveTo(px, midY - env);
              else ctx.lineTo(px, midY - env);
            }
            ctx.stroke();
          });

          // Live vibrating string
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= 200; i++) {
            const frac = i / 200;
            const px = padX + frac * lenPx;
            const py = midY - Math.sin(nFactor * Math.PI * frac) * maxAmp * timeOsc;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Mark nodes (Nút) and antinodes (Bụng)
          const nodeCount = twoFixedEnds ? harmonics + 1 : harmonics;
          for (let i = 0; i < nodeCount; i++) {
            const frac = i / nFactor;
            const nx = padX + frac * lenPx;
            ctx.fillStyle = '#f43f5e';
            ctx.beginPath();
            ctx.arc(nx, midY, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fda4af';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('Nút', nx, midY + 18);
          }

          for (let i = 0; i < harmonics; i++) {
            const frac = (i + 0.5) / nFactor;
            if (frac <= 1.01) {
              const bx = padX + Math.min(frac, 1) * lenPx;
              ctx.fillStyle = '#34d399';
              ctx.beginPath();
              ctx.arc(bx, midY - maxAmp * timeOsc, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Fixed wall at left (and right if 2 fixed ends)
          ctx.fillStyle = '#64748b';
          ctx.fillRect(padX - 8, midY - 40, 8, 80);
          if (twoFixedEnds) {
            ctx.fillRect(w - padX, midY - 40, 8, 80);
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    lastTimeRef.current = null;
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mode, wavelength, sourceDist, samePhase, harmonics, twoFixedEnds, running]);

  // Count maxima & minima on S1S2
  const ratio = sourceDist / wavelength;
  const maxCount = samePhase
    ? 2 * Math.floor(ratio) + 1
    : 2 * Math.floor(ratio + 0.5);
  const minCount = samePhase
    ? 2 * Math.floor(ratio + 0.5)
    : 2 * Math.floor(ratio) + 1;

  const totalNodes = twoFixedEnds ? harmonics + 1 : harmonics;

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={() => setMode('interference')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              mode === 'interference'
                ? 'hsa-gradient text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Giao thoa sóng 2 nguồn
          </button>
          <button
            type="button"
            onClick={() => setMode('standing')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              mode === 'standing'
                ? 'prism-gradient text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sóng dừng trên dây
          </button>
        </div>

        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 text-xs font-bold cursor-pointer"
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? 'Tạm dừng' : 'Tiếp tục'}
        </button>
      </div>

      {/* Controls */}
      {mode === 'interference' ? (
        <div className="grid sm:grid-cols-3 gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
              <span>Bước sóng λ</span>
              <span className="font-mono text-cyan-500">{wavelength.toFixed(1)} cm</span>
            </div>
            <input
              type="range"
              min="1.2"
              max="4.0"
              step="0.2"
              value={wavelength}
              onChange={(e) => setWavelength(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </label>

          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
              <span>Khoảng cách S₁S₂</span>
              <span className="font-mono text-violet-400">{sourceDist} cm</span>
            </div>
            <input
              type="range"
              min="6"
              max="20"
              step="1"
              value={sourceDist}
              onChange={(e) => setSourceDist(Number(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />
          </label>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Pha 2 nguồn:</span>
            <button
              type="button"
              onClick={() => setSamePhase((s) => !s)}
              className="px-3 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-bold cursor-pointer"
            >
              {samePhase ? 'Cùng pha (Δφ = 0)' : 'Ngược pha (Δφ = π)'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
              <span>Số bó / bụng sóng (k)</span>
              <span className="font-mono text-cyan-500">{harmonics} bụng</span>
            </div>
            <input
              type="range"
              min="1"
              max="6"
              step="1"
              value={harmonics}
              onChange={(e) => setHarmonics(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </label>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Điều kiện biên:</span>
            <button
              type="button"
              onClick={() => setTwoFixedEnds((v) => !v)}
              className="px-3 py-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300 font-bold cursor-pointer"
            >
              {twoFixedEnds ? '2 đầu cố định' : '1 cố định, 1 tự do'}
            </button>
          </div>
        </div>
      )}

      {/* Canvas */}
      <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
        <canvas ref={canvasRef} width={680} height={270} className="w-full h-auto block" />
      </div>

      {/* Live Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <Waves className="w-4 h-4 text-cyan-500" />
          {mode === 'interference' ? (
            <MathMarkdown
              content={`Trên đoạn $S_1S_2$: có **${maxCount} cực đại** và **${minCount} cực tiểu** (vân sáng/tối xen kẽ cách nhau $\\frac{\\lambda}{2} = ${(wavelength / 2).toFixed(2)}\\text{ cm}$).`}
              inline
            />
          ) : (
            <MathMarkdown
              content={`Quan sát được **${harmonics} bụng sóng** (xanh lá) và **${totalNodes} nút sóng** (đỏ). ${twoFixedEnds ? 'Công thức $L = k\\frac{\\lambda}{2}$.' : 'Công thức $L = (2k-1)\\frac{\\lambda}{4}$.'}`}
              inline
            />
          )}
        </div>
      </div>
    </div>
  );
}
