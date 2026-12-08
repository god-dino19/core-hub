import { useEffect, useRef, useState } from 'react';
import { Flame } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

const NUM_PARTICLES = 36;

/**
 * Mô phỏng Xi-lanh Piston Khí lí tưởng & Đồ thị p-V, p-T, V-T (phys-gas-thermo-lab):
 * - Hạt phân tử khí chuyển động nhiệt (tăng tốc theo căn bậc hai của T)
 * - 3 đẳng quá trình: Đẳng nhiệt (Boyle), Đẳng áp (Charles), Đẳng tích
 * - Bật/tắt đèn đốt nhiệt hoặc kéo pít-tông quan sát trực tiếp đồ thị p-V, p-T, V-T
 */
export default function PhysicsGasThermoLab() {
  const [processType, setProcessType] = useState('isothermal'); // 'isothermal' | 'isobaric' | 'isochoric'
  const [volumeL, setVolumeL] = useState(4.0); // 1.5 .. 6.0 L
  const [tempK, setTempK] = useState(300); // 200 .. 600 K
  const [heating, setHeating] = useState(false);

  const simCanvasRef = useRef(null);
  const graphCanvasRef = useRef(null);
  const particlesRef = useRef(
    Array.from({ length: NUM_PARTICLES }, (_, i) => ({
      x: 40 + ((i * 37) % 160),
      y: 60 + ((i * 53) % 120),
      angle: (i * 1.17) % (Math.PI * 2),
    }))
  );

  // Compute consistent ideal gas state (n = 0.2 mol => pV = nRT => p(atm) ≈ 0.082 * 0.2 * T / V)
  const nR_atm = 0.08206 * 0.2; // L*atm / K
  const fixedP = 1.23; // atm for isobaric
  const fixedV = 4.0; // L for isochoric

  let currentV = volumeL;
  let currentT = tempK;
  let currentP = (nR_atm * currentT) / currentV;

  if (processType === 'isothermal') {
    currentT = 300;
    currentV = volumeL;
    currentP = (nR_atm * currentT) / currentV;
  } else if (processType === 'isobaric') {
    currentP = fixedP;
    currentT = tempK;
    currentV = Math.min(6.0, Math.max(1.5, (nR_atm * currentT) / fixedP));
  } else if (processType === 'isochoric') {
    currentV = fixedV;
    currentT = tempK;
    currentP = (nR_atm * currentT) / fixedV;
  }

  // Heating auto-ramp effect
  useEffect(() => {
    if (!heating || processType === 'isothermal') return;
    const id = setInterval(() => {
      setTempK((prev) => (prev >= 580 ? 220 : prev + 8));
    }, 120);
    return () => clearInterval(id);
  }, [heating, processType]);

  // Animation loop for piston & molecules + 3 graphs
  useEffect(() => {
    let rafId = 0;

    const draw = () => {
      // 1. Cylinder & Piston
      const sCanvas = simCanvasRef.current;
      if (sCanvas) {
        const ctx = sCanvas.getContext('2d');
        const w = sCanvas.width;
        const h = sCanvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);

        const cylLeft = 40;
        const cylRight = 250;
        const cylBottom = 210;
        const maxChamberH = 155;
        const chamberH = (currentV / 6.0) * maxChamberH;
        const pistonY = cylBottom - chamberH;

        // 3D-shaded cylinder interior
        const grad = ctx.createLinearGradient(cylLeft, 0, cylRight, 0);
        grad.addColorStop(0, 'rgba(30,41,59,0.9)');
        grad.addColorStop(0.5, 'rgba(51,65,85,0.45)');
        grad.addColorStop(1, 'rgba(30,41,59,0.9)');
        ctx.fillStyle = grad;
        ctx.fillRect(cylLeft, pistonY, cylRight - cylLeft, chamberH);

        // Update & draw gas molecules (speed ~ sqrt(T))
        const speed = 1.2 + Math.sqrt(currentT / 200) * 1.9;
        const colorMix = Math.min(1, (currentT - 200) / 400);
        const r = Math.floor(56 + colorMix * 195);
        const g = Math.floor(189 - colorMix * 110);
        const b = Math.floor(248 - colorMix * 190);
        ctx.fillStyle = `rgb(${r},${g},${b})`;

        particlesRef.current.forEach((pt) => {
          pt.x += Math.cos(pt.angle) * speed;
          pt.y += Math.sin(pt.angle) * speed;

          if (pt.x < cylLeft + 6) {
            pt.x = cylLeft + 6;
            pt.angle = Math.PI - pt.angle;
          } else if (pt.x > cylRight - 6) {
            pt.x = cylRight - 6;
            pt.angle = Math.PI - pt.angle;
          }
          if (pt.y < pistonY + 6) {
            pt.y = pistonY + 6;
            pt.angle = -pt.angle;
          } else if (pt.y > cylBottom - 6) {
            pt.y = cylBottom - 6;
            pt.angle = -pt.angle;
          }

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Cylinder walls
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cylLeft, 30);
        ctx.lineTo(cylLeft, cylBottom);
        ctx.lineTo(cylRight, cylBottom);
        ctx.lineTo(cylRight, 30);
        ctx.stroke();

        // Piston head & rod
        const pGrad = ctx.createLinearGradient(cylLeft, pistonY - 14, cylRight, pistonY);
        pGrad.addColorStop(0, '#64748b');
        pGrad.addColorStop(0.5, '#cbd5e1');
        pGrad.addColorStop(1, '#475569');
        ctx.fillStyle = pGrad;
        ctx.fillRect(cylLeft + 2, pistonY - 14, cylRight - cylLeft - 4, 14);
        ctx.fillRect((cylLeft + cylRight) / 2 - 7, 10, 14, pistonY - 24);

        // Heater flame if active
        if (heating && processType !== 'isothermal') {
          ctx.fillStyle = '#f97316';
          for (let fx = cylLeft + 30; fx <= cylRight - 30; fx += 35) {
            ctx.beginPath();
            ctx.moveTo(fx - 8, cylBottom + 24);
            ctx.quadraticCurveTo(fx, cylBottom + 4, fx + 8, cylBottom + 24);
            ctx.fill();
          }
        }

        // Labels
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`V = ${currentV.toFixed(2)} L`, cylRight + 16, 85);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(`p = ${currentP.toFixed(2)} atm`, cylRight + 16, 112);
        ctx.fillStyle = '#fb923c';
        ctx.fillText(`T = ${currentT} K`, cylRight + 16, 139);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px sans-serif';
        ctx.fillText(`(${currentT - 273} °C)`, cylRight + 16, 158);
      }

      // 2. Draw 3 Mini-Graphs: p-V, p-T, V-T
      const gCanvas = graphCanvasRef.current;
      if (gCanvas) {
        const ctx = gCanvas.getContext('2d');
        const w = gCanvas.width;
        const h = gCanvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);

        const panelW = w / 3;
        const drawPanel = (idx, title, xLabel, yLabel, drawCurve, ptXNorm, ptYNorm) => {
          const ox = idx * panelW + 34;
          const oy = h - 30;
          const gw = panelW - 50;
          const gh = h - 62;

          // Axes
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(ox, oy - gh);
          ctx.lineTo(ox, oy);
          ctx.lineTo(ox + gw, oy);
          ctx.stroke();

          ctx.fillStyle = '#cbd5e1';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText(title, ox + 4, 20);
          ctx.fillStyle = '#94a3b8';
          ctx.font = '10px monospace';
          ctx.fillText(yLabel, ox - 18, oy - gh + 8);
          ctx.fillText(xLabel, ox + gw - 8, oy + 15);

          // Curve
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          drawCurve(ctx, ox, oy, gw, gh);

          // State point
          const px = ox + Math.max(0.05, Math.min(0.95, ptXNorm)) * gw;
          const py = oy - Math.max(0.05, Math.min(0.95, ptYNorm)) * gh;
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
        };

        const pNorm = Math.min(1, currentP / 3.5);
        const vNorm = currentV / 6.5;
        const tNorm = currentT / 650;

        // p-V
        drawPanel(
          0,
          'Hệ (p - V)',
          'V',
          'p',
          (ctx, ox, oy, gw, gh) => {
            ctx.beginPath();
            if (processType === 'isothermal') {
              for (let i = 0; i <= 30; i++) {
                const v = 1.5 + (i / 30) * 4.5;
                const p = (nR_atm * 300) / v;
                const x = ox + (v / 6.5) * gw;
                const y = oy - Math.min(1, p / 3.5) * gh;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
            } else if (processType === 'isobaric') {
              const y = oy - (fixedP / 3.5) * gh;
              ctx.moveTo(ox + 0.2 * gw, y);
              ctx.lineTo(ox + 0.9 * gw, y);
            } else {
              const x = ox + (fixedV / 6.5) * gw;
              ctx.moveTo(x, oy - 0.15 * gh);
              ctx.lineTo(x, oy - 0.85 * gh);
            }
            ctx.stroke();
          },
          vNorm,
          pNorm
        );

        // p-T
        drawPanel(
          1,
          'Hệ (p - T)',
          'T',
          'p',
          (ctx, ox, oy, gw, gh) => {
            ctx.beginPath();
            if (processType === 'isothermal') {
              const x = ox + (300 / 650) * gw;
              ctx.moveTo(x, oy - 0.15 * gh);
              ctx.lineTo(x, oy - 0.85 * gh);
            } else if (processType === 'isobaric') {
              const y = oy - (fixedP / 3.5) * gh;
              ctx.moveTo(ox + 0.2 * gw, y);
              ctx.lineTo(ox + 0.9 * gw, y);
            } else {
              ctx.moveTo(ox, oy);
              ctx.lineTo(ox + 0.9 * gw, oy - ((nR_atm * 585) / fixedV / 3.5) * gh);
            }
            ctx.stroke();
          },
          tNorm,
          pNorm
        );

        // V-T
        drawPanel(
          2,
          'Hệ (V - T)',
          'T',
          'V',
          (ctx, ox, oy, gw, gh) => {
            ctx.beginPath();
            if (processType === 'isothermal') {
              const x = ox + (300 / 650) * gw;
              ctx.moveTo(x, oy - 0.15 * gh);
              ctx.lineTo(x, oy - 0.85 * gh);
            } else if (processType === 'isobaric') {
              ctx.moveTo(ox, oy);
              ctx.lineTo(ox + 0.9 * gw, oy - ((nR_atm * 585) / fixedP / 6.5) * gh);
            } else {
              const y = oy - (fixedV / 6.5) * gh;
              ctx.moveTo(ox + 0.2 * gw, y);
              ctx.lineTo(ox + 0.9 * gw, y);
            }
            ctx.stroke();
          },
          tNorm,
          vNorm
        );
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [currentP, currentV, currentT, heating, processType, nR_atm]);

  const eAvg = 1.5 * 1.38e-23 * currentT;

  return (
    <div className="space-y-4">
      {/* Process Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10">
          {[
            { id: 'isothermal', label: 'Đẳng nhiệt (Boyle)' },
            { id: 'isobaric', label: 'Đẳng áp (Charles)' },
            { id: 'isochoric', label: 'Đẳng tích (V = const)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setProcessType(tab.id);
                setHeating(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                processType === tab.id
                  ? 'hsa-gradient text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {processType !== 'isothermal' && (
          <button
            type="button"
            onClick={() => setHeating((h) => !h)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              heating
                ? 'bg-orange-500 text-white border-orange-500'
                : 'border-orange-500/40 bg-orange-500/10 text-orange-600 dark:text-orange-300'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            {heating ? 'Tắt đèn đốt nhiệt' : 'Bật đèn đốt nhiệt'}
          </button>
        )}
      </div>

      {/* Sliders */}
      <div className="grid sm:grid-cols-2 gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4">
        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
            <span>Kéo Pít-tông (Thể tích V)</span>
            <span className="font-mono text-cyan-500">{currentV.toFixed(2)} L</span>
          </div>
          <input
            type="range"
            min="1.5"
            max="6.0"
            step="0.1"
            disabled={processType !== 'isothermal'}
            value={currentV}
            onChange={(e) => setVolumeL(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer disabled:opacity-45"
          />
        </label>

        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
            <span>Nhiệt độ tuyệt đối T</span>
            <span className="font-mono text-orange-400">{currentT} K ({currentT - 273} °C)</span>
          </div>
          <input
            type="range"
            min="200"
            max="600"
            step="10"
            disabled={processType === 'isothermal'}
            value={currentT}
            onChange={(e) => setTempK(Number(e.target.value))}
            className="w-full accent-orange-500 cursor-pointer disabled:opacity-45"
          />
        </label>
      </div>

      {/* Simulation & 3 Graphs */}
      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
          <canvas ref={simCanvasRef} width={380} height={240} className="w-full h-auto block" />
        </div>
        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
          <canvas ref={graphCanvasRef} width={540} height={240} className="w-full h-auto block" />
        </div>
      </div>

      <div className="text-xs text-slate-600 dark:text-slate-400">
        <MathMarkdown
          content={`Động năng tịnh tiến trung bình phân tử: $\\overline{E_đ} = \\frac{3}{2}kT \\approx ${(eAvg * 1e21).toFixed(2)}\\times 10^{-21}\\text{ J}$. Tăng $T$ làm phân tử chuyển động nhanh hơn rõ rệt.`}
          inline
        />
      </div>
    </div>
  );
}
