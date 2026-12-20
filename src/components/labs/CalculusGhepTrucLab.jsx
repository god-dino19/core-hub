import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import LabShell from './LabShell';
import {
  CALCULUS_PRESETS,
  buildGhepTrucTable,
  computeIntegralMetrics,
  countIntersectionsWithM,
  findExtrema,
} from '../../utils/labEngines/calculusEngine';

const ALL_PRESETS = [
  { id: 'cubic-m', label: 'Bậc 3 & y = m', mode: 'graph' },
  { id: 'quartic-w', label: 'Trùng phương W', mode: 'graph' },
  { id: 'rational-oblique', label: 'Phân thức + Tiệm cận', mode: 'graph' },
  { id: 'ghep-truc-quad', label: 'Ghép trục f(x² − 2x)', mode: 'ghep-truc', inner: 'quad' },
  { id: 'ghep-truc-sin', label: 'Ghép trục f(2sin x)', mode: 'ghep-truc', inner: 'sin' },
];

export default function CalculusGhepTrucLab({
  initialPreset = 'cubic-m',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = ALL_PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'cubic-m';
  const [presetId, setPresetId] = useState(validPreset);
  const activeMeta = ALL_PRESETS.find((p) => p.id === presetId) || ALL_PRESETS[0];

  const graphPreset =
    CALCULUS_PRESETS.find((p) => p.id === presetId) || CALCULUS_PRESETS[0];

  const [mValue, setMValue] = useState(
    activeMeta.mode === 'ghep-truc' ? 0 : graphPreset.defaultM
  );
  const [showArea, setShowArea] = useState(true);
  const [boundA, setBoundA] = useState(graphPreset.integralBounds[0]);
  const [boundB, setBoundB] = useState(graphPreset.integralBounds[1]);
  const [ghepShift, setGhepShift] = useState(0);

  const canvasRef = useRef(null);

  const handleSelectPreset = (id) => {
    setPresetId(id);
    const meta = ALL_PRESETS.find((p) => p.id === id);
    if (meta?.mode === 'graph') {
      const gp = CALCULUS_PRESETS.find((p) => p.id === id) || CALCULUS_PRESETS[0];
      setMValue(gp.defaultM);
      setBoundA(gp.integralBounds[0]);
      setBoundB(gp.integralBounds[1]);
    } else {
      setMValue(0);
      setGhepShift(0);
    }
  };

  // Graph computations
  const extrema = useMemo(
    () =>
      activeMeta.mode === 'graph'
        ? findExtrema(graphPreset.evalF, graphPreset.domain[0], graphPreset.domain[1])
        : [],
    [activeMeta.mode, graphPreset]
  );

  const rootsM = useMemo(
    () =>
      activeMeta.mode === 'graph'
        ? countIntersectionsWithM(graphPreset.evalF, mValue, graphPreset.domain[0], graphPreset.domain[1])
        : [],
    [activeMeta.mode, graphPreset, mValue]
  );

  const integral = useMemo(
    () =>
      activeMeta.mode === 'graph'
        ? computeIntegralMetrics(graphPreset.evalF, graphPreset.evalG, boundA, boundB)
        : null,
    [activeMeta.mode, graphPreset, boundA, boundB]
  );

  // Ghep Truc computation
  const ghepResult = useMemo(
    () =>
      activeMeta.mode === 'ghep-truc'
        ? buildGhepTrucTable(activeMeta.inner || 'quad', mValue, ghepShift)
        : null,
    [activeMeta.mode, activeMeta.inner, mValue, ghepShift]
  );

  const drawGraph = useCallback(() => {
    if (activeMeta.mode !== 'graph') return;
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
    const grid = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';
    const axisCol = isDark ? '#94A3B8' : '#475569';
    const curveCol = isDark ? '#60A5FA' : '#2563EB';
    const gCol = isDark ? '#94A3B8' : '#64748B';

    const [xMin, xMax] = graphPreset.domain;
    const [yMin, yMax] = graphPreset.yRange;
    const toX = (x) => ((x - xMin) / (xMax - xMin)) * w;
    const toY = (y) => h - ((y - yMin) / (yMax - yMin)) * h;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Gridlines
    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    for (let gx = Math.ceil(xMin); gx <= Math.floor(xMax); gx += 1) {
      const px = toX(gx);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }
    for (let gy = Math.ceil(yMin); gy <= Math.floor(yMax); gy += 1) {
      const py = toY(gy);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = axisCol;
    ctx.lineWidth = 1.5;
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath();
      ctx.moveTo(0, toY(0));
      ctx.lineTo(w, toY(0));
      ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath();
      ctx.moveTo(toX(0), 0);
      ctx.lineTo(toX(0), h);
      ctx.stroke();
    }

    // Shaded Area between f(x) and g(x) on [boundA, boundB] (skip if crossing discontinuity)
    if (showArea && Number.isFinite(integral?.enclosedArea)) {
      const lo = Math.min(boundA, boundB);
      const hi = Math.max(boundA, boundB);
      const steps = 120;
      const gFn = graphPreset.evalG || (() => 0);
      ctx.fillStyle = isDark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(37, 99, 235, 0.14)';
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= steps; i += 1) {
        const x = lo + ((hi - lo) * i) / steps;
        const y = graphPreset.evalF(x);
        if (!Number.isFinite(y) || Math.abs(y) > 30) continue;
        const px = toX(x);
        const py = toY(Math.max(yMin, Math.min(yMax, y)));
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      for (let i = steps; i >= 0; i -= 1) {
        const x = lo + ((hi - lo) * i) / steps;
        const y = gFn(x);
        if (!Number.isFinite(y)) continue;
        ctx.lineTo(toX(x), toY(Math.max(yMin, Math.min(yMax, y))));
      }
      ctx.closePath();
      ctx.fill();
    }

    // Vertical asymptote dashed guide for rational-oblique (x = 1)
    if (graphPreset.id === 'rational-oblique') {
      ctx.save();
      const vx = toX(1);
      ctx.strokeStyle = '#9F1239';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, h);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#9F1239';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText('TCĐ: x = 1', vx + 5, 16);
      ctx.restore();
    }

    // Secondary curve g(x)
    if (graphPreset.evalG) {
      ctx.save();
      ctx.strokeStyle = gCol;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 200; i += 1) {
        const x = xMin + ((xMax - xMin) * i) / 200;
        const y = graphPreset.evalG(x);
        const px = toX(x);
        const py = toY(y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Primary curve f(x)
    ctx.strokeStyle = curveCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    let penDown = false;
    for (let i = 0; i <= 400; i += 1) {
      const x = xMin + ((xMax - xMin) * i) / 400;
      const y = graphPreset.evalF(x);
      if (!Number.isFinite(y) || y < yMin - 4 || y > yMax + 4) {
        penDown = false;
        continue;
      }
      const px = toX(x);
      const py = toY(y);
      if (!penDown) {
        ctx.moveTo(px, py);
        penDown = true;
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();

    // Horizontal line y = m
    const ym = toY(mValue);
    ctx.save();
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(0, ym);
    ctx.lineTo(w, ym);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#C2410C';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`y = m (${mValue.toFixed(1)})`, 10, Math.max(16, ym - 6));
    ctx.restore();

    // Extrema dots
    for (const ex of extrema) {
      const px = toX(ex.x);
      const py = toY(ex.y);
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = ex.kind === 'max' ? '#0D9488' : '#0284C7';
      ctx.fill();
    }

    // Intersection dots
    for (const rx of rootsM) {
      const px = toX(rx);
      ctx.beginPath();
      ctx.arc(px, ym, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#C2410C';
      ctx.fill();
      ctx.strokeStyle = bg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, [activeMeta.mode, graphPreset, mValue, showArea, boundA, boundB, extrema, rootsM, integral]);

  useEffect(() => {
    drawGraph();
    const onResize = () => drawGraph();
    const obs = new MutationObserver(() => drawGraph());
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', onResize);
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [drawGraph]);

  const microCheck =
    activeMeta.mode === 'ghep-truc'
      ? {
          question:
            'Cho f(t) = t³ − 3t (cực trị tại t = ±1). Với u(x) = x² − 2x trên [−1; 3], hàm y = f(u(x)) có bao nhiêu điểm cực trị?',
          options: ['1', '2', '3', '5'],
          correctIndex: 2,
          explanation:
            'u(x) đi từ 3 → −1 → 3, cắt qua cực trị t = 1 của f(t) đúng 2 lần + 1 cực trị của u(x) tại x = 1 ⇒ tổng 3 điểm cực trị.',
        }
      : {
          question:
            'Cho f(x) = x³ − 3x + 1. Phương trình f(x) = m có đúng 3 nghiệm thực phân biệt khi và chỉ khi:',
          options: ['−1 < m < 3', '−1 ≤ m ≤ 3', 'm > 3 hoặc m < −1', '0 < m < 2'],
          correctIndex: 0,
          explanation:
            'f\'(x) = 3x² − 3 = 0 ⇔ x = ±1; y_CĐ = f(−1) = 3, y_CT = f(1) = −1 ⇒ có 3 nghiệm phân biệt khi −1 < m < 3.',
        };

  return (
    <LabShell
      labId="calculus-ghep-truc"
      presets={ALL_PRESETS}
      activePresetId={presetId}
      onSelectPreset={handleSelectPreset}
      onReset={() => handleSelectPreset(presetId)}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={
        activeMeta.mode === 'ghep-truc' && ghepResult
          ? ghepResult.steps
          : [
              `Bước 1: Tính đạo hàm f'(x) để tìm các điểm cực trị (${extrema.map((e) => `x ≈ ${e.x.toFixed(1)}`).join(', ') || 'không có'}).`,
              `Bước 2: Kéo đường thẳng ngang y = m (${mValue.toFixed(1)}) để đếm số giao điểm (${rootsM.length} nghiệm).`,
              `Bước 3: Dùng tích phân xác định trên [${Math.min(boundA, boundB).toFixed(1)}; ${Math.max(boundA, boundB).toFixed(1)}] tính S = ∫|f − g|dx và V = π∫f²dx.`,
            ]
      }
      liveBreakdown={
        activeMeta.mode === 'ghep-truc' && ghepResult ? (
          <div className="space-y-2.5">
            <div className="font-bold text-[var(--text-primary)]">
              Ghép trục: f(t) = t³ − 3t {ghepShift >= 0 ? `+ ${ghepShift}` : `− ${Math.abs(ghepShift)}`}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--text-muted)]">SỐ CỰC TRỊ f(u)</div>
                <div className="font-mono text-lg font-extrabold tabular-nums text-[#2563EB]">
                  {ghepResult.extremaCount}
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">NGHIỆM f(u) = m</div>
                <div className="font-mono text-lg font-extrabold tabular-nums text-[var(--accent)]">
                  {ghepResult.intersectionsWithM}
                </div>
              </div>
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Giá trị f(u) chạy trong đoạn{' '}
              <span className="font-mono font-bold text-[var(--text-primary)]">
                [{ghepResult.minVal}; {ghepResult.maxVal}]
              </span>
              . Các cột tô cam là điểm cực trị của hàm ngoài f(t) được chèn tự động.
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="font-mono font-bold text-[var(--text-primary)]">
              {graphPreset.formulaLabel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">GIAO ĐIỂM y = m</div>
                <div className="font-mono text-lg font-extrabold tabular-nums text-[var(--accent)]">
                  {rootsM.length} nghiệm
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[#0D9488]">DIỆN TÍCH S</div>
                <div className="font-mono text-lg font-extrabold tabular-nums text-[#0D9488]">
                  {integral && Number.isFinite(integral.enclosedArea)
                    ? integral.enclosedArea.toFixed(2)
                    : 'KĐ'}
                </div>
              </div>
            </div>
            {integral && (
              <div className="studio-subtle p-2.5 space-y-1 text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">∫ f(x)dx:</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {Number.isFinite(integral.signedIntegral)
                      ? integral.signedIntegral.toFixed(2)
                      : 'Gián đoạn'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">V = π∫ f²(x)dx:</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {Number.isFinite(integral.volumeRevolution)
                      ? integral.volumeRevolution.toFixed(2)
                      : 'Gián đoạn'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )
      }
      trapWarning={
        activeMeta.mode === 'ghep-truc'
          ? 'Bẫy Ghép trục M3: Khi u(x) đạt cực trị chạm đúng cực trị của f(t) (VD u = −1), điểm đó chỉ tính 1 lần — KHÔNG chèn lặp dẫn đến đếm dư cực trị!'
          : graphPreset.trapNote
      }
      microCheck={microCheck}
    >
      {activeMeta.mode === 'graph' ? (
        <>
          <canvas
            ref={canvasRef}
            className="w-full h-[300px] sm:h-[340px] rounded-lg border border-[var(--border)]"
            aria-label="Đồ thị khảo sát hàm số và tích phân"
          />

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="studio-subtle p-3 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Đường y = m</span>
                <span className="font-mono font-bold text-[var(--accent)]">{mValue.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={graphPreset.yRange[0] + 0.5}
                max={graphPreset.yRange[1] - 0.5}
                step={0.1}
                value={mValue}
                onChange={(e) => setMValue(Number(e.target.value))}
                className="w-full studio-slider"
              />
            </div>

            <div className="studio-subtle p-3 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Cận tích phân a</span>
                <span className="font-mono font-bold">{boundA.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={graphPreset.domain[0]}
                max={graphPreset.domain[1]}
                step={0.1}
                value={boundA}
                onChange={(e) => setBoundA(Number(e.target.value))}
                className="w-full studio-slider"
              />
            </div>

            <div className="studio-subtle p-3 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Cận tích phân b</span>
                <span className="font-mono font-bold">{boundB.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={graphPreset.domain[0]}
                max={graphPreset.domain[1]}
                step={0.1}
                value={boundB}
                onChange={(e) => setBoundB(Number(e.target.value))}
                className="w-full studio-slider"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={showArea}
              onChange={(e) => setShowArea(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Tô miền diện tích S = ∫|f(x) − g(x)|dx trên [{Math.min(boundA, boundB).toFixed(1)}; {Math.max(boundA, boundB).toFixed(1)}]
          </label>
        </>
      ) : (
        ghepResult && (
          <div className="space-y-4">
            {/* 3-Row Stitched Variation Table */}
            <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
              <table className="w-full text-xs font-mono text-center">
                <tbody>
                  <tr className="border-b border-[var(--border)] bg-[var(--bg-subtle)]">
                    <td className="px-3 py-2 font-bold text-left text-[var(--text-muted)] w-20">x</td>
                    {ghepResult.columns.map((c, idx) => (
                      <td key={idx} className="px-2 py-2 font-bold text-[var(--text-primary)]">
                        {c.xLabel}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="px-3 py-2 font-bold text-left text-[#2563EB]">u(x)</td>
                    {ghepResult.columns.map((c, idx) => (
                      <td
                        key={idx}
                        className={`px-2 py-2 font-bold ${
                          c.isInsertedRoot ? 'text-[var(--accent)] bg-[var(--accent-soft)]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {c.uVal}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-bold text-left text-[#0D9488]">f(u)</td>
                    {ghepResult.columns.map((c, idx) => (
                      <td key={idx} className="px-2 py-2 font-extrabold text-[var(--text-primary)]">
                        {c.fuVal}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Interactive SVG Zig-Zag Stitched Curve with horizontal line y = m */}
            {(() => {
              const cols = ghepResult.columns;
              const svgW = 560;
              const svgH = 210;
              const padX = 36;
              const padY = 26;
              const yLo = Math.min(ghepResult.minVal, mValue) - 1;
              const yHi = Math.max(ghepResult.maxVal, mValue) + 1;
              const toX = (i) =>
                padX + (cols.length > 1 ? (i / (cols.length - 1)) * (svgW - 2 * padX) : 0);
              const toY = (v) =>
                svgH - padY - ((v - yLo) / Math.max(0.1, yHi - yLo)) * (svgH - 2 * padY);
              const polyPts = cols.map((c, i) => `${toX(i)},${toY(c.fuVal)}`).join(' ');
              const mY = toY(mValue);

              return (
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-[210px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]"
                >
                  <line
                    x1={padX - 16}
                    x2={svgW - padX + 16}
                    y1={mY}
                    y2={mY}
                    stroke="#C2410C"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={padX - 12}
                    y={Math.max(16, mY - 6)}
                    fill="#C2410C"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    y = {mValue.toFixed(1)} ({ghepResult.intersectionsWithM} nghiệm)
                  </text>

                  <polyline
                    points={polyPts}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />

                  {cols.map((c, i) => (
                    <g key={i}>
                      <circle
                        cx={toX(i)}
                        cy={toY(c.fuVal)}
                        r={c.isInsertedRoot ? 5 : 4}
                        fill={c.isInsertedRoot ? '#C2410C' : '#2563EB'}
                      />
                      <text
                        x={toX(i)}
                        y={toY(c.fuVal) - 9}
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {c.fuVal}
                      </text>
                    </g>
                  ))}
                </svg>
              );
            })()}

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="studio-subtle p-3 space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Đường cắt y = m</span>
                  <span className="font-mono font-bold text-[var(--accent)]">{mValue.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={-4}
                  max={6}
                  step={0.2}
                  value={mValue}
                  onChange={(e) => setMValue(Number(e.target.value))}
                  className="w-full studio-slider"
                />
              </div>
              <div className="studio-subtle p-3 space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Dịch tịnh tiến f(t) + c</span>
                  <span className="font-mono font-bold">{ghepShift >= 0 ? `+${ghepShift}` : ghepShift}</span>
                </div>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={ghepShift}
                  onChange={(e) => setGhepShift(Number(e.target.value))}
                  className="w-full studio-slider"
                />
              </div>
            </div>
          </div>
        )
      )}
    </LabShell>
  );
}
