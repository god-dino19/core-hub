import { useState } from 'react';
import { Box, TrendingUp, Target } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

export default function MathOptimizationSim() {
  const [mode, setMode] = useState('box'); // 'box' | 'fence'
  // Box mode: cardboard width W=24, height H=18, cut x
  const [boardW, setBoardW] = useState(24);
  const [boardH, setBoardH] = useState(18);
  const [cutX, setCutX] = useState(3.4);

  // Fence mode: total wire L = 120m along river (3 sides: 2x + y = L)
  const [wireL, setWireL] = useState(120);
  const [sideX, setSideX] = useState(30);

  // Box math: V(x) = x(W-2x)(H-2x)
  const maxCut = Math.min(boardW, boardH) / 2 - 0.2;
  const clampedX = Math.min(Math.max(0.2, cutX), maxCut);
  const boxVol = clampedX * (boardW - 2 * clampedX) * (boardH - 2 * clampedX);
  // Optimal x for box: 12x^2 - 4(W+H)x + WH = 0
  const disc = 16 * (boardW + boardH) ** 2 - 48 * boardW * boardH;
  const optX = (4 * (boardW + boardH) - Math.sqrt(Math.max(0, disc))) / 24;
  const optVol = optX * (boardW - 2 * optX) * (boardH - 2 * optX);

  // Fence math: S(x) = x(L - 2x)
  const clampedFenceX = Math.min(Math.max(1, sideX), wireL / 2 - 1);
  const fenceY = wireL - 2 * clampedFenceX;
  const fenceArea = clampedFenceX * fenceY;
  const optFenceX = wireL / 4;
  const optFenceArea = optFenceX * (wireL - 2 * optFenceX);

  // SVG plot helper for Box V(x)
  const plotW = 280;
  const plotH = 160;
  const samples = 40;
  const boxPoints = Array.from({ length: samples + 1 }, (_, i) => {
    const x = (i / samples) * maxCut;
    const v = x * (boardW - 2 * x) * (boardH - 2 * x);
    return { x, v };
  });
  const maxVPlot = Math.max(optVol * 1.1, 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('box')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
            mode === 'box'
              ? 'prism-gradient text-white border-transparent'
              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Box className="w-3.5 h-3.5" /> Cắt góc bìa làm hộp V max
        </button>
        <button
          type="button"
          onClick={() => setMode('fence')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
            mode === 'fence'
              ? 'hsa-gradient text-white border-transparent'
              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" /> Rào vườn ven sông S max
        </button>
      </div>

      {mode === 'box' ? (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="text-xs font-mono font-bold uppercase text-violet-500 dark:text-violet-300">
              Phác họa tấm bìa {boardW} × {boardH} cm (cắt 4 góc vuông x)
            </div>
            <svg viewBox="0 0 280 200" className="w-full h-48 rounded-xl bg-slate-900/90 border border-white/10">
              {(() => {
                const scale = Math.min(230 / boardW, 160 / boardH);
                const rw = boardW * scale;
                const rh = boardH * scale;
                const ox = (280 - rw) / 2;
                const oy = (200 - rh) / 2;
                const cx = clampedX * scale;
                return (
                  <g>
                    <rect x={ox} y={oy} width={rw} height={rh} fill="#1E293B" stroke="#8B5CF6" strokeWidth="2" />
                    {/* 4 cut corners */}
                    {[
                      [ox, oy],
                      [ox + rw - cx, oy],
                      [ox, oy + rh - cx],
                      [ox + rw - cx, oy + rh - cx],
                    ].map(([px, py], i) => (
                      <rect
                        key={i}
                        x={px}
                        y={py}
                        width={cx}
                        height={cx}
                        fill="rgba(244, 63, 94, 0.35)"
                        stroke="#F43F5E"
                        strokeDasharray="3 2"
                      />
                    ))}
                    {/* Fold lines */}
                    <rect
                      x={ox + cx}
                      y={oy + cx}
                      width={Math.max(0, rw - 2 * cx)}
                      height={Math.max(0, rh - 2 * cx)}
                      fill="rgba(6, 182, 212, 0.18)"
                      stroke="#06B6D4"
                      strokeDasharray="4 3"
                    />
                    <text x="140" y="192" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontFamily="monospace">
                      Đáy hộp: {(boardW - 2 * clampedX).toFixed(1)} × {(boardH - 2 * clampedX).toFixed(1)} cm | Cao x = {clampedX.toFixed(2)} cm
                    </text>
                  </g>
                );
              })()}
            </svg>

            <div className="space-y-2 text-xs">
              <label className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                <span>Cạnh góc cắt x: {clampedX.toFixed(2)} cm</span>
                <span className="font-mono text-cyan-500">Tối ưu: x* ≈ {optX.toFixed(2)} cm</span>
              </label>
              <input
                type="range"
                min="0.3"
                max={maxCut.toFixed(2)}
                step="0.1"
                value={clampedX}
                onChange={(e) => setCutX(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-slate-500">Chiều dài W ({boardW} cm)</span>
                  <input
                    type="range"
                    min="14"
                    max="36"
                    step="2"
                    value={boardW}
                    onChange={(e) => setBoardW(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-500">Chiều rộng H ({boardH} cm)</span>
                  <input
                    type="range"
                    min="10"
                    max="28"
                    step="2"
                    value={boardH}
                    onChange={(e) => setBoardH(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="text-xs font-mono font-bold uppercase text-cyan-500 dark:text-cyan-300">
              Đồ thị hàm thể tích V(x) = x(W - 2x)(H - 2x)
            </div>
            <svg viewBox={`0 0 ${plotW} ${plotH}`} className="w-full h-44 rounded-xl bg-slate-900/90 border border-white/10">
              <polyline
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2.5"
                points={boxPoints
                  .map((p) => {
                    const px = 20 + (p.x / maxCut) * (plotW - 40);
                    const py = plotH - 22 - (p.v / maxVPlot) * (plotH - 40);
                    return `${px.toFixed(1)},${py.toFixed(1)}`;
                  })
                  .join(' ')}
              />
              {/* Optimal point */}
              <circle
                cx={20 + (optX / maxCut) * (plotW - 40)}
                cy={plotH - 22 - (optVol / maxVPlot) * (plotH - 40)}
                r="5"
                fill="#EC4899"
              />
              {/* Current x */}
              <circle
                cx={20 + (clampedX / maxCut) * (plotW - 40)}
                cy={plotH - 22 - (boxVol / maxVPlot) * (plotH - 40)}
                r="5"
                fill="#FACC15"
              />
            </svg>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-300">
                V hiện tại: <strong>{boxVol.toFixed(1)} cm³</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/30 text-pink-600 dark:text-pink-300">
                V max: <strong>{optVol.toFixed(1)} cm³</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCutX(Number(optX.toFixed(2)))}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
            >
              <Target className="w-3.5 h-3.5" /> Nhảy tới điểm cực đại x* = {optX.toFixed(2)} cm
            </button>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="text-xs font-mono font-bold uppercase text-cyan-500 dark:text-cyan-300">
              Mô phỏng rào 3 cạnh ven sông (2x + y = {wireL} m)
            </div>
            <svg viewBox="0 0 280 180" className="w-full h-44 rounded-xl bg-slate-900/90 border border-white/10">
              <rect x="0" y="0" width="280" height="36" fill="rgba(6,182,212,0.28)" />
              <text x="140" y="22" textAnchor="middle" fill="#67E8F9" fontSize="11" fontFamily="monospace">
                BỜ SÔNG (Không cần rào)
              </text>
              {(() => {
                const w = Math.min(220, Math.max(40, (fenceY / wireL) * 240));
                const h = Math.min(115, Math.max(25, (clampedFenceX / (wireL / 2)) * 110));
                const ox = (280 - w) / 2;
                return (
                  <g>
                    <rect x={ox} y="36" width={w} height={h} fill="rgba(16,185,129,0.2)" />
                    <polyline
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="3"
                      points={`${ox},36 ${ox},${36 + h} ${ox + w},${36 + h} ${ox + w},36`}
                    />
                    <text x="140" y={36 + h / 2 + 4} textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="bold">
                      S = {fenceArea.toFixed(0)} m²
                    </text>
                  </g>
                );
              })()}
            </svg>
            <div className="space-y-2 text-xs">
              <label className="flex justify-between font-semibold">
                <span>Cạnh vuông góc bờ sông x = {clampedFenceX} m (y = {fenceY} m)</span>
              </label>
              <input
                type="range"
                min="2"
                max={wireL / 2 - 2}
                step="1"
                value={clampedFenceX}
                onChange={(e) => setSideX(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
              <label className="flex justify-between">
                <span>Tổng chiều dài lưới L = {wireL} m</span>
              </label>
              <input
                type="range"
                min="60"
                max="200"
                step="10"
                value={wireL}
                onChange={(e) => setWireL(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3 flex flex-col justify-between">
            <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <div className="text-xs font-mono font-bold uppercase text-violet-500">
                Giải tích tối ưu hóa
              </div>
              <MathMarkdown
                content={`Ta có $2x + y = ${wireL} \\Rightarrow y = ${wireL} - 2x$.\n\nDiện tích khu vườn: $S(x) = x(${wireL} - 2x) = -2x^2 + ${wireL}x$.\n\nĐạo hàm $S'(x) = -4x + ${wireL} = 0 \\Rightarrow x^* = \\frac{${wireL}}{4} = ${optFenceX}\\text{ m}$, khi đó $y^* = ${wireL / 2}\\text{ m}$ và $S_{\\max} = ${optFenceArea}\\text{ m}^2$.`}
              />
            </div>
            <button
              type="button"
              onClick={() => setSideX(optFenceX)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl hsa-gradient text-white text-xs font-bold cursor-pointer"
            >
              <Target className="w-3.5 h-3.5" /> Đặt x = {optFenceX} m (S max = {optFenceArea} m²)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
