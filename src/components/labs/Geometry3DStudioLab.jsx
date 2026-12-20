import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Copy, Check, Eye, Axis3d, Rotate3d } from 'lucide-react';
import LabShell from './LabShell';
import {
  buildSolidPreset,
  computeSolidProjection,
  projectPoint3D,
} from '../../utils/labEngines/geometry3DEngine';

const PRESETS = [
  { id: 'pyramid-sa', label: 'Chóp S.ABCD (SA ⊥ đáy)' },
  { id: 'regular-pyramid', label: 'Chóp tứ giác đều' },
  { id: 'prism-standing', label: "Lăng trụ đứng ABC.A'B'C'" },
  { id: 'cube-oxyz', label: 'Lập phương Oxyz' },
  { id: 'tetrahedron-ortho', label: 'Tứ diện vuông O.ABC' },
];

const MICRO_CHECKS = {
  'pyramid-sa': {
    question: 'Chóp S.ABCD đáy vuông cạnh a = 3, SA ⊥ (ABCD), SA = 4. Khoảng cách d(A, (SBC)) bằng bao nhiêu?',
    options: ['2.4', '2.0', '3.0', '1.8'],
    correctIndex: 0,
    explanation: 'Kẻ AH ⊥ SB. Vì BC ⊥ (SAB) nên AH ⊥ (SBC) ⇒ d = (a·h)/√(a² + h²) = (3·4)/5 = 2.4.',
  },
  'regular-pyramid': {
    question: 'Chóp tứ giác đều S.ABCD cạnh đáy a = 2, đường cao SO = 2. Góc nhị diện [S, BC, O] có tan α bằng?',
    options: ['1', '2', '√2', '0.5'],
    correctIndex: 1,
    explanation: 'OM = a/2 = 1, SO = 2 ⇒ tan α = SO / OM = 2/1 = 2.',
  },
  'prism-standing': {
    question: "Lăng trụ đứng ABC.A'B'C' đáy vuông cân tại A (AB = AC = 2), AA' = 2. Tính 1/d²(A, (A'BC)):",
    options: ['3/4', '1/2', '3/2', '1'],
    correctIndex: 0,
    explanation: "Tứ diện vuông A.A'BC có 1/d² = 1/AB² + 1/AC² + 1/AA'² = 1/4 + 1/4 + 1/4 = 3/4.",
  },
  'cube-oxyz': {
    question: "Hình lập phương cạnh a. Tỉ số d(C', (A'BD)) / d(A, (A'BD)) bằng bao nhiêu?",
    options: ['1', '2', '√3', '3/2'],
    correctIndex: 1,
    explanation: "Đường chéo AC' cắt (A'BD) tại trọng tâm G chia AC' theo tỉ lệ AG = (1/3)AC', GC' = (2/3)AC' ⇒ tỉ số = 2.",
  },
  'tetrahedron-ortho': {
    question: 'Tứ diện vuông O.ABC với OA = 2, OB = 3, OC = 4. Thể tích V bằng bao nhiêu?',
    options: ['4', '6', '8', '12'],
    correctIndex: 0,
    explanation: 'V = (1/6)·OA·OB·OC = (1/6)·2·3·4 = 4.',
  },
};

export default function Geometry3DStudioLab({
  initialPreset = 'pyramid-sa',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'pyramid-sa';
  const [presetId, setPresetId] = useState(validPreset);
  const [sideA, setSideA] = useState(2.4);
  const [heightH, setHeightH] = useState(3.0);
  const [yaw, setYaw] = useState(0.62);
  const [pitch, setPitch] = useState(0.42);
  const [showOxyz, setShowOxyz] = useState(true);
  const [showHiddenDashed, setShowHiddenDashed] = useState(true);
  const [showAuxLines, setShowAuxLines] = useState(true);
  const [copiedGgb, setCopiedGgb] = useState(false);

  const canvasRef = useRef(null);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });

  const solid = useMemo(() => buildSolidPreset(presetId, sideA, heightH), [presetId, sideA, heightH]);

  const drawScene = useCallback(() => {
    const canvas = canvasRef.current;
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
    const bg = isDark ? '#0B0F17' : '#FAF9F6';
    const gridCol = isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.05)';
    const edgeSolid = isDark ? '#F8FAFC' : '#0F172A';
    const edgeHidden = isDark ? 'rgba(148,163,184,0.55)' : 'rgba(100,116,139,0.55)';
    const faceFill = isDark ? 'rgba(37, 99, 235, 0.14)' : 'rgba(37, 99, 235, 0.08)';
    const textCol = isDark ? '#F8FAFC' : '#0F172A';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle engineering blueprint grid
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    const step = 28;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    const maxSpan = Math.max(sideA, heightH, 2.2);
    const scalePx = Math.min(w, h) / (maxSpan * 2.15);

    const { projectedVertices, projectedEdges, visibleFaces, center } = computeSolidProjection(
      solid.vertices,
      solid.faces,
      solid.edges,
      yaw,
      pitch,
      w,
      h,
      scalePx
    );

    // 1. Optional Oxyz Axes
    if (showOxyz) {
      const origin = solid.axesOrigin || { x: 0, y: 0, z: 0 };
      const axisLen = maxSpan * 1.25;
      const axes = [
        { end: { x: origin.x + axisLen, y: origin.y, z: origin.z }, label: 'x', color: '#DC2626' },
        { end: { x: origin.x, y: origin.y + axisLen, z: origin.z }, label: 'y', color: '#059669' },
        { end: { x: origin.x, y: origin.y, z: origin.z + axisLen }, label: 'z', color: '#2563EB' },
      ];
      const oProj = projectPoint3D(origin, center, yaw, pitch, w, h, scalePx);
      for (const ax of axes) {
        const eProj = projectPoint3D(ax.end, center, yaw, pitch, w, h, scalePx);
        ctx.save();
        ctx.strokeStyle = ax.color;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(oProj.x2d, oProj.y2d);
        ctx.lineTo(eProj.x2d, eProj.y2d);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = ax.color;
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillText(ax.label, eProj.x2d + 5, eProj.y2d + 4);
        ctx.restore();
      }
    }

    // 2. Translucent front-facing faces
    for (const vf of visibleFaces) {
      if (vf.points.length < 3) continue;
      ctx.beginPath();
      ctx.moveTo(vf.points[0].x2d, vf.points[0].y2d);
      for (let i = 1; i < vf.points.length; i += 1) {
        ctx.lineTo(vf.points[i].x2d, vf.points[i].y2d);
      }
      ctx.closePath();
      ctx.fillStyle = faceFill;
      ctx.fill();
    }

    // 3. Edges (hidden dashed vs visible solid + auxiliary altitude/distance/section highlights)
    for (const edge of projectedEdges) {
      const isAux = edge.kind === 'altitude' || edge.kind === 'distance' || edge.kind === 'angle' || edge.kind === 'section';
      if (isAux && !showAuxLines) continue;

      ctx.save();
      if (edge.kind === 'distance') {
        ctx.strokeStyle = '#0D9488';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([5, 4]);
      } else if (edge.kind === 'altitude') {
        ctx.strokeStyle = '#C2410C';
        ctx.lineWidth = 2.4;
        ctx.setLineDash(edge.visible ? [] : [5, 4]);
      } else if (edge.kind === 'section' || edge.kind === 'angle') {
        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
      } else {
        const dashed = showHiddenDashed && !edge.visible;
        ctx.strokeStyle = dashed ? edgeHidden : edgeSolid;
        ctx.lineWidth = dashed ? 1.4 : 2.1;
        ctx.setLineDash(dashed ? [6, 5] : []);
      }

      ctx.beginPath();
      ctx.moveTo(edge.from.x2d, edge.from.y2d);
      ctx.lineTo(edge.to.x2d, edge.to.y2d);
      ctx.stroke();

      if (edge.label) {
        const mx = (edge.from.x2d + edge.to.x2d) / 2;
        const my = (edge.from.y2d + edge.to.y2d) / 2;
        ctx.setLineDash([]);
        ctx.fillStyle = edge.kind === 'distance' ? '#0D9488' : '#C2410C';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(edge.label, mx + 6, my - 4);
      }
      ctx.restore();
    }

    // 4. Vertices & Crisp Labels
    for (const v of projectedVertices) {
      ctx.beginPath();
      ctx.arc(v.x2d, v.y2d, v.color ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = v.color || edgeSolid;
      ctx.fill();

      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = v.color || textCol;
      ctx.fillText(v.id, v.x2d + 7, v.y2d - 5);
    }

    // Hint watermark
    ctx.fillStyle = isDark ? 'rgba(148,163,184,0.65)' : 'rgba(100,116,139,0.75)';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(
      `Kéo chuột/tay xoay 360° • Yaw ${Math.round((yaw * 180) / Math.PI)}° • Pitch ${Math.round((pitch * 180) / Math.PI)}°`,
      12,
      h - 12
    );
  }, [solid, yaw, pitch, sideA, heightH, showOxyz, showHiddenDashed, showAuxLines]);

  useEffect(() => {
    drawScene();
    const onResize = () => drawScene();
    const observer = new MutationObserver(() => drawScene());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [drawScene]);

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setYaw((y) => y + dx * 0.012);
    setPitch((p) => Math.max(-1.25, Math.min(1.25, p + dy * 0.01)));
  };

  const handlePointerUp = (e) => {
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleCopyGeoGebra = async () => {
    try {
      await navigator.clipboard.writeText(solid.geoGebraScript);
      setCopiedGgb(true);
      setTimeout(() => setCopiedGgb(false), 1800);
    } catch {
      setCopiedGgb(true);
      setTimeout(() => setCopiedGgb(false), 1800);
    }
  };

  const handleReset = () => {
    setSideA(2.4);
    setHeightH(3.0);
    setYaw(0.62);
    setPitch(0.42);
    setShowOxyz(true);
    setShowHiddenDashed(true);
    setShowAuxLines(true);
  };

  return (
    <LabShell
      labId="geometry-3d"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={(id) => {
        setPresetId(id);
        setYaw(0.62);
        setPitch(0.42);
      }}
      onReset={handleReset}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={[
        'Bước 1: Xác định chân đường cao (A hoặc O) và gắn gốc hệ trục Oxyz vào góc vuông đáy.',
        'Bước 2: Ghi tọa độ các đỉnh chính theo cạnh đáy a và đường cao h, kiểm tra nét khuất (nét đứt) vs nét thấy.',
        `Bước 3: Viết phương trình ${solid.metrics.planeLabel}: ${solid.metrics.planeEq.equationStr}.`,
        `Bước 4: Áp dụng công thức ${solid.metrics.distanceFormula} ⇒ ${solid.metrics.distanceLabel} = ${solid.metrics.distanceValue.toFixed(2)}.`,
      ]}
      liveBreakdown={
        <div className="space-y-2.5">
          <div className="font-bold text-[var(--text-primary)] text-sm">{solid.name}</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="studio-subtle p-2.5">
              <div className="text-[10px] font-mono text-[var(--text-muted)]">THỂ TÍCH V</div>
              <div className="font-mono text-base font-extrabold tabular-nums text-[var(--text-primary)]">
                {solid.metrics.volume.toFixed(2)}
              </div>
            </div>
            <div className="studio-subtle p-2.5">
              <div className="text-[10px] font-mono text-[#0D9488]">{solid.metrics.distanceLabel}</div>
              <div className="font-mono text-base font-extrabold tabular-nums text-[#0D9488]">
                {solid.metrics.distanceValue.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="studio-subtle p-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--text-muted)]">{solid.metrics.angleLabel}</span>
              <span className="font-mono font-bold tabular-nums text-[var(--accent)]">
                {solid.metrics.angleDeg.toFixed(1)}°
              </span>
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)]">
              {solid.metrics.angleFormula}
            </div>
          </div>

          <div className="studio-subtle p-2.5 space-y-1">
            <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
              {solid.metrics.planeLabel} (Oxyz)
            </div>
            <div className="font-mono text-xs font-bold text-[var(--text-primary)] break-all">
              {solid.metrics.planeEq.equationStr}
            </div>
          </div>

          <ul className="space-y-1 text-[11px] text-[var(--text-secondary)] list-disc pl-4">
            {solid.metrics.oxyzNotes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleCopyGeoGebra}
            className="btn-secondary w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs cursor-pointer"
          >
            {copiedGgb ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Đã sao chép lệnh GeoGebra 3D
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Sao chép lệnh GeoGebra 3D
              </>
            )}
          </button>
        </div>
      }
      trapWarning="Bẫy kinh điển HSA/TSA: Khi tính góc giữa đường thẳng d và mặt phẳng (P) bằng Oxyz, phải dùng sin α = |u·n|/(|u|·|n|) — KHÔNG dùng cos α! Ngoài ra luôn kiểm tra điểm đổi khoảng cách bằng tỉ lệ cắt mặt phẳng."
      microCheck={MICRO_CHECKS[presetId] || MICRO_CHECKS['pyramid-sa']}
      stageToolbar={
        <>
          <button
            type="button"
            onClick={() => setShowOxyz((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
              showOxyz
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Axis3d className="w-3.5 h-3.5" /> Hệ trục Oxyz
          </button>
          <button
            type="button"
            onClick={() => setShowHiddenDashed((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
              showHiddenDashed
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Nét khuất tự động
          </button>
          <button
            type="button"
            onClick={() => setShowAuxLines((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
              showAuxLines
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Rotate3d className="w-3.5 h-3.5" /> Đường cao &amp; Khoảng cách
          </button>
        </>
      }
    >
      <div className="text-xs text-[var(--text-muted)]">{solid.subtitle}</div>

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-[320px] sm:h-[380px] rounded-lg border border-[var(--border)] cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        aria-label="Sân khấu tương tác Hình học không gian 3D"
      />

      {/* Interactive Parameter Sliders */}
      <div className="grid sm:grid-cols-2 gap-3 pt-1">
        <div className="studio-subtle p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[var(--text-secondary)]">Cạnh đáy a</span>
            <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
              a = {sideA.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={0.2}
            value={sideA}
            onChange={(e) => setSideA(Number(e.target.value))}
            className="w-full studio-slider"
          />
        </div>
        <div className="studio-subtle p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[var(--text-secondary)]">
              {presetId === 'cube-oxyz' ? 'Chiều cao h (= cạnh a)' : 'Chiều cao h'}
            </span>
            <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
              h = {(presetId === 'cube-oxyz' ? sideA : heightH).toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={0.2}
            disabled={presetId === 'cube-oxyz'}
            value={presetId === 'cube-oxyz' ? sideA : heightH}
            onChange={(e) => setHeightH(Number(e.target.value))}
            className="w-full studio-slider disabled:opacity-45"
          />
          {presetId === 'cube-oxyz' && (
            <div className="text-[10px] font-mono text-[var(--text-muted)]">
              Hình lập phương luôn có h = a.
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[var(--text-primary)] inline-block" /> Cạnh thấy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" /> Nét khuất
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#C2410C] inline-block" /> Đường cao h
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#0D9488] inline-block" /> Khoảng cách d
        </span>
      </div>
    </LabShell>
  );
}
