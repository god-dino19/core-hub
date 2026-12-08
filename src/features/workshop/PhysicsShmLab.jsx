import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

/**
 * Mô phỏng Dao động điều hòa & Đồ thị đồng bộ (phys-shm-lab):
 * - Con lắc lò xo + Con lắc đơn chạy thời gian thực
 * - Vòng tròn lượng giác đồng bộ pha (ωt + φ)
 * - Đồ thị x(t), v(t), a(t) vẽ song song theo thời gian thực
 */
export default function PhysicsShmLab() {
  const [amplitude, setAmplitude] = useState(6); // cm (2..10)
  const [omega, setOmega] = useState(3.0); // rad/s (1..8)
  const [phiDeg, setPhiDeg] = useState(0); // deg (-180..180)
  const [running, setRunning] = useState(true);
  const [time, setTime] = useState(0);

  const animCanvasRef = useRef(null);
  const graphCanvasRef = useRef(null);
  const timeRef = useRef(0);
  const lastFrameRef = useRef(null);

  const phiRad = (phiDeg * Math.PI) / 180;

  useEffect(() => {
    let rafId = 0;

    const drawFrame = (now) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.05);
      lastFrameRef.current = now;

      if (running) {
        timeRef.current += dt;
        setTime(timeRef.current);
      }

      const t = timeRef.current;
      const phase = omega * t + phiRad;
      const x = amplitude * Math.cos(phase); // cm
      const v = -omega * amplitude * Math.sin(phase); // cm/s
      const a = -omega * omega * x; // cm/s^2

      // 1. Draw Spring-Mass + Pendulum + Unit Circle on animCanvas
      const animCanvas = animCanvasRef.current;
      if (animCanvas) {
        const ctx = animCanvas.getContext('2d');
        const w = animCanvas.width;
        const h = animCanvas.height;
        ctx.clearRect(0, 0, w, h);

        // Background grid
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(148,163,184,0.12)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 24) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += 24) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }

        // --- Left top: Con lắc lò xo ---
        const springAnchorX = 28;
        const eqX = 165;
        const scalePx = 9.5; // px per cm
        const massX = eqX + x * scalePx;
        const springY = 58;

        // Wall
        ctx.fillStyle = '#334155';
        ctx.fillRect(14, springY - 26, 14, 52);

        // Equilibrium dashed line
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(56,189,248,0.45)';
        ctx.beginPath();
        ctx.moveTo(eqX, springY - 28);
        ctx.lineTo(eqX, springY + 28);
        ctx.stroke();
        ctx.restore();

        // Coils
        const coils = 12;
        const startX = springAnchorX;
        const endX = massX - 18;
        const stepX = (endX - startX) / coils;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(startX, springY);
        for (let i = 1; i < coils; i++) {
          const cx = startX + i * stepX;
          const cy = springY + (i % 2 === 0 ? -10 : 10);
          ctx.lineTo(cx, cy);
        }
        ctx.lineTo(endX, springY);
        ctx.stroke();

        // Mass block
        ctx.fillStyle = '#8b5cf6';
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(massX - 18, springY - 18, 36, 36, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('m', massX, springY + 4);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Con lắc lò xo (O ở giữa)', 20, 22);

        // --- Left bottom: Con lắc đơn ---
        const pivotX = 165;
        const pivotY = 122;
        const rodLen = 88;
        const maxAngle = (amplitude / 10) * 0.42; // rad
        const theta = maxAngle * Math.cos(phase);
        const bobX = pivotX + rodLen * Math.sin(theta);
        const bobY = pivotY + rodLen * Math.cos(theta);

        ctx.fillStyle = '#475569';
        ctx.fillRect(pivotX - 30, pivotY - 4, 60, 4);

        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(148,163,184,0.35)';
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(pivotX, pivotY + rodLen + 14);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();

        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bobX, bobY, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Con lắc đơn đồng bộ pha', 20, 126);

        // --- Right side: Vòng tròn lượng giác ---
        const cx = 395;
        const cy = 122;
        const R = amplitude * 7.2;

        // Axes
        ctx.strokeStyle = 'rgba(148,163,184,0.4)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - 88, cy);
        ctx.lineTo(cx + 88, cy);
        ctx.moveTo(cx, cy - 88);
        ctx.lineTo(cx, cy + 88);
        ctx.stroke();

        // Circle
        ctx.strokeStyle = 'rgba(56,189,248,0.5)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();

        // Rotating point M (canvas Y is inverted, so -sin for CCW angle)
        const mx = cx + R * Math.cos(phase);
        const my = cy - R * Math.sin(phase);

        // Projection line to x-axis
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#a78bfa';
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx, cy);
        ctx.stroke();
        ctx.restore();

        // Radius vector
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(mx, my);
        ctx.stroke();

        // Point M and projection P
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(mx, cy, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Vòng tròn pha (Ox)', cx, 22);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText('+A', cx + R + 12, cy + 12);
        ctx.fillText('-A', cx - R - 14, cy + 12);
      }

      // 2. Draw synchronized x(t), v(t), a(t) graphs on graphCanvas
      const gCanvas = graphCanvasRef.current;
      if (gCanvas) {
        const ctx = gCanvas.getContext('2d');
        const w = gCanvas.width;
        const h = gCanvas.height;
        ctx.clearRect(0, 0, w, h);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);

        const midY = h / 2;
        ctx.strokeStyle = 'rgba(148,163,184,0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, midY);
        ctx.lineTo(w, midY);
        ctx.stroke();

        const windowSec = 4.5;
        const tStart = Math.max(0, t - windowSec);
        const samples = 220;

        const plotCurve = (color, evalFn) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const ti = tStart + (i / samples) * windowSec;
            const px = (i / samples) * (w - 20);
            const valNorm = evalFn(ti); // normalized in [-1, 1]
            const py = midY - valNorm * (h * 0.38);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        };

        // Normalized x, v, a curves
        plotCurve('#38bdf8', (ti) => Math.cos(omega * ti + phiRad));
        plotCurve('#34d399', (ti) => -Math.sin(omega * ti + phiRad));
        plotCurve('#fb7185', (ti) => -Math.cos(omega * ti + phiRad));

        // Current time marker
        const curX = ((t - tStart) / windowSec) * (w - 20);
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath();
        ctx.moveTo(curX, 8);
        ctx.lineTo(curX, h - 8);
        ctx.stroke();

        // Dots at current time
        const dotAt = (color, norm) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(curX, midY - norm * (h * 0.38), 4, 0, Math.PI * 2);
          ctx.fill();
        };
        dotAt('#38bdf8', x / amplitude);
        dotAt('#34d399', v / (omega * amplitude));
        dotAt('#fb7185', a / (omega * omega * amplitude));
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    lastFrameRef.current = null;
    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [amplitude, omega, phiRad, running]);

  const handleReset = () => {
    timeRef.current = 0;
    setTime(0);
  };

  const phaseNow = omega * time + phiRad;
  const xNow = amplitude * Math.cos(phaseNow);
  const vNow = -omega * amplitude * Math.sin(phaseNow);
  const aNow = -omega * omega * xNow;
  const period = (2 * Math.PI) / omega;

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="grid sm:grid-cols-3 gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4">
        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
            <span>Biên độ A</span>
            <span className="font-mono text-cyan-500">{amplitude} cm</span>
          </div>
          <input
            type="range"
            min="2"
            max="10"
            step="0.5"
            value={amplitude}
            onChange={(e) => setAmplitude(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </label>

        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
            <span>Tần số góc ω</span>
            <span className="font-mono text-violet-400">{omega.toFixed(1)} rad/s</span>
          </div>
          <input
            type="range"
            min="1"
            max="8"
            step="0.5"
            value={omega}
            onChange={(e) => setOmega(Number(e.target.value))}
            className="w-full accent-violet-500 cursor-pointer"
          />
        </label>

        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
            <span>Pha ban đầu φ</span>
            <span className="font-mono text-rose-400">{phiDeg}°</span>
          </div>
          <input
            type="range"
            min="-180"
            max="180"
            step="15"
            value={phiDeg}
            onChange={(e) => setPhiDeg(Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
        </label>
      </div>

      {/* Action Buttons & Live Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Dừng đọc trạng thái' : 'Chạy tiếp'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-cyan-400 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Đặt lại t = 0
          </button>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-slate-500/10 text-slate-700 dark:text-slate-200">
            t = {time.toFixed(2)}s (T = {period.toFixed(2)}s)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
            x = {xNow.toFixed(2)} cm
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            v = {vNow.toFixed(1)} cm/s
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300">
            a = {aNow.toFixed(1)} cm/s²
          </span>
        </div>
      </div>

      {/* Canvases */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
          <canvas
            ref={animCanvasRef}
            width={520}
            height={240}
            className="w-full h-auto block"
          />
        </div>

        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 flex flex-col bg-slate-900">
          <div className="flex items-center justify-between px-3 py-2 text-[11px] font-mono border-b border-white/10 text-slate-300">
            <span>Đồ thị đồng bộ theo thời gian (chuẩn hóa)</span>
            <div className="flex items-center gap-3">
              <span className="text-cyan-400">● x(t)</span>
              <span className="text-emerald-400">● v(t)</span>
              <span className="text-rose-400">● a(t)</span>
            </div>
          </div>
          <canvas
            ref={graphCanvasRef}
            width={520}
            height={208}
            className="w-full h-auto block"
          />
        </div>
      </div>

      <div className="text-xs text-slate-600 dark:text-slate-400">
        <MathMarkdown
          content="Nhận xét nhanh: Đường $v(t)$ (xanh lá) sớm pha $\\frac{\\pi}{2}$ so với $x(t)$ (xanh dương), còn $a(t)$ (đỏ) luôn ngược pha $\\pi$ với $x(t)$."
          inline
        />
      </div>
    </div>
  );
}
