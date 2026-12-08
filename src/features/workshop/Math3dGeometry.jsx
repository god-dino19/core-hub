import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Move3d } from 'lucide-react';

const SCENES = [
  { id: 'oxyz_vectors', label: 'Oxyz & Tích có hướng [u, v]' },
  { id: 'sphere_plane', label: 'Mặt cầu & Mặt phẳng cắt' },
  { id: 'pyramid', label: 'Khối chóp S.ABCD & Lăng trụ' },
];

export default function Math3dGeometry() {
  const canvasRef = useRef(null);
  const [scene, setScene] = useState('oxyz_vectors');
  const [yaw, setYaw] = useState(0.65);
  const [pitch, setPitch] = useState(0.45);
  const [uVec, setUVec] = useState([2, 0.5, 1]);
  const [vVec, setVVec] = useState([-0.5, 2, 1]);
  const [planeZ, setPlaneZ] = useState(1.0);
  const dragRef = useRef({ active: false, x: 0, y: 0 });

  const cross = useMemo(
    () => [
      uVec[1] * vVec[2] - uVec[2] * vVec[1],
      uVec[2] * vVec[0] - uVec[0] * vVec[2],
      uVec[0] * vVec[1] - uVec[1] * vVec[0],
    ],
    [uVec, vVec]
  );
  const crossLen = Math.hypot(cross[0], cross[1], cross[2]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2 + 10;
    const scale = 52;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    // Project 3D (x, y, z) where z is UP
    const project = ([x, y, z]) => {
      const cyaw = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      // Rotate around Z (yaw)
      const x1 = x * cyaw - y * syaw;
      const y1 = x * syaw + y * cyaw;
      // Rotate around X (pitch)
      const y2 = y1 * cp - z * sp;
      const z2 = y1 * sp + z * cp;
      return [cx + x1 * scale, cy - z2 * scale, y2];
    };

    const drawLine = (p1, p2, color, width = 1.5, dashed = false) => {
      const [x1, y1] = project(p1);
      const [x2, y2] = project(p2);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const drawArrow = (p1, p2, color, label) => {
      const [x1, y1] = project(p1);
      const [x2, y2] = project(p2);
      drawLine(p1, p2, color, 2.4);
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 8 * Math.cos(ang - 0.4), y2 - 8 * Math.sin(ang - 0.4));
      ctx.lineTo(x2 - 8 * Math.cos(ang + 0.4), y2 - 8 * Math.sin(ang + 0.4));
      ctx.closePath();
      ctx.fill();
      if (label) {
        ctx.font = 'bold 12px monospace';
        ctx.fillText(label, x2 + 6, y2 - 4);
      }
    };

    // Draw Oxyz axes
    drawArrow([0, 0, 0], [3.2, 0, 0], '#475569', 'x');
    drawArrow([0, 0, 0], [0, 3.2, 0], '#475569', 'y');
    drawArrow([0, 0, 0], [0, 0, 3.0], '#475569', 'z');

    if (scene === 'oxyz_vectors') {
      drawArrow([0, 0, 0], uVec, '#a855f7', 'u');
      drawArrow([0, 0, 0], vVec, '#22d3ee', 'v');
      // Parallelogram formed by u and v
      const sum = [uVec[0] + vVec[0], uVec[1] + vVec[1], uVec[2] + vVec[2]];
      drawLine(uVec, sum, 'rgba(168,85,247,0.4)', 1.2, true);
      drawLine(vVec, sum, 'rgba(34,211,238,0.4)', 1.2, true);
      // Cross product vector scaled slightly if huge
      const cNorm = Math.min(2.8, crossLen) / (crossLen || 1);
      const cDraw = [cross[0] * cNorm, cross[1] * cNorm, cross[2] * cNorm];
      drawArrow([0, 0, 0], cDraw, '#fbbf24', '[u,v]');
    } else if (scene === 'sphere_plane') {
      const R = 2.1;
      // Draw latitude/longitude wireframe of sphere centered at O
      for (let lat = -60; lat <= 60; lat += 30) {
        const rad = (lat * Math.PI) / 180;
        const r = R * Math.cos(rad);
        const z = R * Math.sin(rad);
        for (let a = 0; a < 360; a += 15) {
          const t1 = (a * Math.PI) / 180;
          const t2 = ((a + 15) * Math.PI) / 180;
          drawLine([r * Math.cos(t1), r * Math.sin(t1), z], [r * Math.cos(t2), r * Math.sin(t2), z], 'rgba(168,85,247,0.45)', 1.2);
        }
      }
      for (let lon = 0; lon < 180; lon += 45) {
        const phi = (lon * Math.PI) / 180;
        for (let a = 0; a < 360; a += 15) {
          const t1 = (a * Math.PI) / 180;
          const t2 = ((a + 15) * Math.PI) / 180;
          drawLine(
            [R * Math.cos(t1) * Math.cos(phi), R * Math.cos(t1) * Math.sin(phi), R * Math.sin(t1)],
            [R * Math.cos(t2) * Math.cos(phi), R * Math.cos(t2) * Math.sin(phi), R * Math.sin(t2)],
            'rgba(168,85,247,0.35)',
            1.1
          );
        }
      }
      // Cutting plane z = planeZ
      const s = 2.6;
      drawLine([-s, -s, planeZ], [s, -s, planeZ], 'rgba(34,211,238,0.6)', 1.5);
      drawLine([s, -s, planeZ], [s, s, planeZ], 'rgba(34,211,238,0.6)', 1.5);
      drawLine([s, s, planeZ], [-s, s, planeZ], 'rgba(34,211,238,0.6)', 1.5);
      drawLine([-s, s, planeZ], [-s, -s, planeZ], 'rgba(34,211,238,0.6)', 1.5);
      if (Math.abs(planeZ) < R) {
        const rc = Math.sqrt(R * R - planeZ * planeZ);
        for (let a = 0; a < 360; a += 10) {
          const t1 = (a * Math.PI) / 180;
          const t2 = ((a + 10) * Math.PI) / 180;
          drawLine(
            [rc * Math.cos(t1), rc * Math.sin(t1), planeZ],
            [rc * Math.cos(t2), rc * Math.sin(t2), planeZ],
            '#fbbf24',
            2.4
          );
        }
      }
    } else {
      // Pyramid S.ABCD with S(0, 0, 2.4), base square on z = 0
      const A = [-1.5, -1.5, 0];
      const B = [1.5, -1.5, 0];
      const C = [1.5, 1.5, 0];
      const D = [-1.5, 1.5, 0];
      const S = [0, 0, 2.4];
      const Hpt = [0, 0, 0];
      drawLine(A, B, '#a855f7', 2);
      drawLine(B, C, '#a855f7', 2);
      drawLine(C, D, '#a855f7', 2, true);
      drawLine(D, A, '#a855f7', 2, true);
      drawLine(S, A, '#22d3ee', 2);
      drawLine(S, B, '#22d3ee', 2);
      drawLine(S, C, '#22d3ee', 2);
      drawLine(S, D, '#22d3ee', 1.5, true);
      drawLine(S, Hpt, '#fbbf24', 2, true);
      drawLine(A, C, 'rgba(148,163,184,0.35)', 1, true);
      drawLine(B, D, 'rgba(148,163,184,0.35)', 1, true);
    }
  }, [scene, yaw, pitch, uVec, vVec, planeZ, cross, crossLen]);

  const handlePointerDown = (e) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };
  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    setYaw((y) => y + dx * 0.01);
    setPitch((p) => Math.max(-1.4, Math.min(1.4, p + dy * 0.01)));
  };
  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScene(s.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                scene === s.id
                  ? 'prism-gradient text-white shadow-sm'
                  : 'border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-violet-400/50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setYaw(0.65);
            setPitch(0.45);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-500 hover:text-violet-400 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Góc nhìn chuẩn
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2 relative rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden bg-slate-950">
          <canvas
            ref={canvasRef}
            width={560}
            height={320}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-full h-auto cursor-grab active:cursor-grabbing touch-none"
          />
          <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-white/10 text-[11px] font-mono text-slate-300 flex items-center gap-1.5 pointer-events-none">
            <Move3d className="w-3.5 h-3.5 text-cyan-400" /> Kéo chuột để xoay góc nhìn 360°
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-xs">
          {scene === 'oxyz_vectors' && (
            <>
              <div className="font-bold text-violet-400">Vectơ u = ({uVec.join('; ')})</div>
              {(['x', 'y', 'z']).map((axis, i) => (
                <input
                  key={`u-${axis}`}
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.5}
                  value={uVec[i]}
                  onChange={(e) => {
                    const next = [...uVec];
                    next[i] = Number(e.target.value);
                    setUVec(next);
                  }}
                  className="w-full accent-violet-500"
                />
              ))}
              <div className="font-bold text-cyan-400 pt-1">Vectơ v = ({vVec.join('; ')})</div>
              {(['x', 'y', 'z']).map((axis, i) => (
                <input
                  key={`v-${axis}`}
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.5}
                  value={vVec[i]}
                  onChange={(e) => {
                    const next = [...vVec];
                    next[i] = Number(e.target.value);
                    setVVec(next);
                  }}
                  className="w-full accent-cyan-400"
                />
              ))}
              <div className="pt-2 border-t border-slate-200 dark:border-white/10 font-mono text-[11px] space-y-1 text-amber-300">
                <div>[u, v] = ({cross.map((c) => c.toFixed(1)).join('; ')})</div>
                <div>Diện tích hình bình hành = {crossLen.toFixed(2)}</div>
              </div>
            </>
          )}

          {scene === 'sphere_plane' && (
            <div className="space-y-3">
              <div className="font-bold text-cyan-400">Mặt cầu tâm O, bán kính R = 2.1</div>
              <label className="block space-y-1">
                <div className="flex justify-between font-mono">
                  <span>Cao độ mặt phẳng z =</span>
                  <span className="text-amber-300 font-bold">{planeZ.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.1}
                  value={planeZ}
                  onChange={(e) => setPlaneZ(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </label>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 font-mono text-[11px] text-slate-300">
                {Math.abs(planeZ) < 2.1
                  ? `Cắt theo đường tròn bán kính r = √(R² - d²) = ${Math.sqrt(2.1 * 2.1 - planeZ * planeZ).toFixed(2)}`
                  : 'Mặt phẳng nằm ngoài mặt cầu (không cắt).'}
              </div>
            </div>
          )}

          {scene === 'pyramid' && (
            <div className="space-y-2 text-slate-600 dark:text-slate-300">
              <div className="font-bold text-violet-400">Hình chóp đều S.ABCD</div>
              <p>Đường cao màu vàng <strong>SH ⊥ (ABCD)</strong> là khoảng cách từ đỉnh S tới mặt đáy.</p>
              <p>Xoay góc nhìn từ trên xuống để thấy hai đường chéo AC, BD vuông góc nhau tại tâm H.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
