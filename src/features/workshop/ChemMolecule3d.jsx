import { useEffect, useRef, useState } from 'react';
import { Move3d, RotateCcw } from 'lucide-react';

const MOLECULES = {
  H2O: {
    label: 'H₂O (Góc 104.5°)',
    hBond: true,
    note: 'Phân tử dạng chữ V (góc 104.5°), phân cực mạnh và tạo liên kết hydrogen liên phân tử nên nhiệt độ sôi cao (100°C).',
    atoms: [
      { pos: [0, 0, 0], el: 'O', r: 16, col: '#ef4444' },
      { pos: [1.1, 0.7, 0], el: 'H', r: 10, col: '#e2e8f0' },
      { pos: [-1.1, 0.7, 0], el: 'H', r: 10, col: '#e2e8f0' },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  NH3: {
    label: 'NH₃ (Chóp tam giác)',
    hBond: true,
    note: 'Cấu trúc chóp tam giác (107°), tan tốt trong nước nhờ tạo liên kết hydrogen với H₂O.',
    atoms: [
      { pos: [0, 0, 0.6], el: 'N', r: 16, col: '#3b82f6' },
      { pos: [1.1, 0, -0.4], el: 'H', r: 10, col: '#e2e8f0' },
      { pos: [-0.55, 0.95, -0.4], el: 'H', r: 10, col: '#e2e8f0' },
      { pos: [-0.55, -0.95, -0.4], el: 'H', r: 10, col: '#e2e8f0' },
    ],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  CH4: {
    label: 'CH₄ (Tứ diện đều)',
    hBond: false,
    note: 'Cấu trúc tứ diện đều (109.5°), không phân cực, không có liên kết hydrogen nên là chất khí.',
    atoms: [
      { pos: [0, 0, 0], el: 'C', r: 16, col: '#64748b' },
      { pos: [0, 0, 1.3], el: 'H', r: 10, col: '#e2e8f0' },
      { pos: [1.2, 0, -0.45], el: 'H', r: 10, col: '#e2e8f0' },
      { pos: [-0.6, 1.05, -0.45], el: 'H', r: 10, col: '#e2e8f0' },
      { pos: [-0.6, -1.05, -0.45], el: 'H', r: 10, col: '#e2e8f0' },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  C6H6: {
    label: 'C₆H₆ (Benzene phẳng)',
    hBond: false,
    note: 'Vòng 6 cạnh phẳng đều (120°), hệ liên hợp π bền vững (dễ thế, khó cộng).',
    atoms: [
      ...[0, 1, 2, 3, 4, 5].map((i) => ({
        pos: [1.3 * Math.cos((i * Math.PI) / 3), 1.3 * Math.sin((i * Math.PI) / 3), 0],
        el: 'C',
        r: 14,
        col: '#64748b',
      })),
      ...[0, 1, 2, 3, 4, 5].map((i) => ({
        pos: [2.15 * Math.cos((i * Math.PI) / 3), 2.15 * Math.sin((i * Math.PI) / 3), 0],
        el: 'H',
        r: 9,
        col: '#e2e8f0',
      })),
    ],
    bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]],
  },
  ETHANOL: {
    label: 'C₂H₅OH (Ethanol)',
    hBond: true,
    note: 'Có nhóm –OH tạo liên kết hydrogen liên phân tử → nhiệt độ sôi (78,3°C) cao hơn hẳn ether đồng phân.',
    atoms: [
      { pos: [-1.2, 0, 0], el: 'C', r: 15, col: '#64748b' },
      { pos: [0, 0.3, 0], el: 'C', r: 15, col: '#64748b' },
      { pos: [1.1, -0.3, 0], el: 'O', r: 15, col: '#ef4444' },
      { pos: [1.9, 0.2, 0], el: 'H', r: 10, col: '#e2e8f0' },
    ],
    bonds: [[0, 1], [1, 2], [2, 3]],
  },
};

export default function ChemMolecule3d() {
  const canvasRef = useRef(null);
  const [molKey, setMolKey] = useState('H2O');
  const [yaw, setYaw] = useState(0.5);
  const [pitch, setPitch] = useState(0.35);
  const dragRef = useRef({ active: false, x: 0, y: 0 });
  const mol = MOLECULES[molKey];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const proj = mol.atoms.map((a, idx) => {
      const [x, y, z] = a.pos;
      const x1 = x * cyaw - y * syaw;
      const y1 = x * syaw + y * cyaw;
      const y2 = y1 * cp - z * sp;
      const z2 = y1 * sp + z * cp;
      return { idx, sx: W / 2 + x1 * 65, sy: H / 2 - z2 * 65, depth: y2, ...a };
    });

    // Draw bonds
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    for (const [i, j] of mol.bonds) {
      ctx.beginPath();
      ctx.moveTo(proj[i].sx, proj[i].sy);
      ctx.lineTo(proj[j].sx, proj[j].sy);
      ctx.stroke();
    }

    // Painter's algorithm sort by depth
    const sorted = [...proj].sort((a, b) => a.depth - b.depth);
    for (const at of sorted) {
      ctx.beginPath();
      ctx.arc(at.sx, at.sy, at.r, 0, Math.PI * 2);
      ctx.fillStyle = at.col;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = at.el === 'H' ? '#0f172a' : '#ffffff';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(at.el, at.sx, at.sy);
    }
  }, [mol, yaw, pitch]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(MOLECULES).map(([k, m]) => (
            <button
              key={k}
              type="button"
              onClick={() => setMolKey(k)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                molKey === k ? 'prism-gradient text-white' : 'border border-slate-200 dark:border-white/10 text-slate-500'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setYaw(0.5);
            setPitch(0.35);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-500 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 items-center">
        <div className="lg:col-span-2 relative rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 overflow-hidden">
          <canvas
            ref={canvasRef}
            width={480}
            height={260}
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              dragRef.current = { active: true, x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.x;
              const dy = e.clientY - dragRef.current.y;
              dragRef.current = { active: true, x: e.clientX, y: e.clientY };
              setYaw((y) => y + dx * 0.012);
              setPitch((p) => Math.max(-1.4, Math.min(1.4, p + dy * 0.012)));
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
            onPointerLeave={() => {
              dragRef.current.active = false;
            }}
            className="w-full h-auto cursor-grab active:cursor-grabbing touch-none"
          />
          <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-white/10 text-[11px] font-mono text-slate-300 flex items-center gap-1.5 pointer-events-none">
            <Move3d className="w-3.5 h-3.5 text-emerald-400" /> Kéo chuột xoay phân tử 3D
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-xs">
          <div className="font-bold text-emerald-400">{mol.label}</div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{mol.note}</p>
          <div className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-bold ${mol.hBond ? 'bg-cyan-500/15 text-cyan-300' : 'bg-slate-500/15 text-slate-400'}`}>
            {mol.hBond ? '✓ Có liên kết Hydrogen liên phân tử' : '✗ Không có liên kết Hydrogen'}
          </div>
        </div>
      </div>
    </div>
  );
}
