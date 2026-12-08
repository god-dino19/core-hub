import { useState } from 'react';
import { Radio } from 'lucide-react';

const BANDS = [
  { name: 'Sóng vô tuyến', minExp: -1, maxExp: 4, color: '#64748B', app: 'Phát thanh, truyền hình, liên lạc vệ tinh (tầng điện ly).' },
  { name: 'Vi ba (Microwave)', minExp: -3, maxExp: -1, color: '#0EA5E9', app: 'Radar, Wi-Fi, lò vi sóng (làm nóng phân tử nước).' },
  { name: 'Hồng ngoại (IR)', minExp: -6.12, maxExp: -3, color: '#EF4444', app: 'Điều khiển từ xa, camera nhiệt, sấy khô, phổ IR hữu cơ.' },
  { name: 'Ánh sáng nhìn thấy', minExp: -6.42, maxExp: -6.12, color: '#22C55E', app: 'Đỏ (760 nm) → Tím (380 nm). Quang hợp, giao thoa Y-âng.' },
  { name: 'Tử ngoại (UV)', minExp: -8, maxExp: -6.42, color: '#8B5CF6', app: 'Tiệt trùng, chữa còi xương, quang điện ngoài kim loại.' },
  { name: 'Tia X (Rơnghen)', minExp: -11, maxExp: -8, color: '#06B6D4', app: 'Chụp X-quang y tế, kiểm tra khuyết tật kim loại.' },
  { name: 'Tia Gamma (γ)', minExp: -15, maxExp: -11, color: '#EC4899', app: 'Phóng xạ hạt nhân, xạ trị ung thư, đâm xuyên cực mạnh.' },
];

export default function PhysicsSpectrumMapper() {
  // log10(lambda in meters) from -14 to +3
  const [logLambda, setLogLambda] = useState(-6.25);

  const lambda = 10 ** logLambda;
  const c = 3e8;
  const h = 6.626e-34;
  const freq = c / lambda;
  const energyJ = h * freq;
  const energyEv = energyJ / 1.602e-19;

  const activeBand =
    BANDS.find((b) => logLambda >= b.minExp && logLambda < b.maxExp) ||
    (logLambda >= 3 ? BANDS[0] : BANDS[BANDS.length - 1]);

  const formatSci = (val) => {
    if (val >= 0.01 && val < 1000) return val.toFixed(3);
    const exp = Math.floor(Math.log10(val));
    const mant = val / 10 ** exp;
    return `${mant.toFixed(2)} × 10^${exp}`;
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-cyan-500">
            <Radio className="w-4 h-4" /> Thang Sóng Điện Từ (c = 3×10⁸ m/s)
          </div>
          <span
            className="px-3 py-1 rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: activeBand.color }}
          >
            {activeBand.name}
          </span>
        </div>

        {/* Visual gradient spectrum bar */}
        <div className="relative h-8 rounded-xl overflow-hidden border border-white/15 flex">
          <div className="flex-1 bg-gradient-to-r from-pink-600 via-violet-500 via-cyan-400 via-emerald-400 via-red-500 to-slate-600 opacity-85" />
          <div
            className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_#fff]"
            style={{ left: `${((logLambda + 14) / 17) * 100}%` }}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300">
            <span>Gamma (10⁻¹⁴ m)</span>
            <span>Ánh sáng nhìn thấy (380–760 nm)</span>
            <span>Vô tuyến (10³ m)</span>
          </div>
          <input
            type="range"
            min="-14"
            max="3"
            step="0.05"
            value={logLambda}
            onChange={(e) => setLogLambda(Number(e.target.value))}
            className="w-full accent-cyan-500"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900/5 dark:bg-slate-900 border border-slate-200 dark:border-white/10">
            <div className="text-slate-500">Bước sóng λ</div>
            <div className="text-sm font-bold text-cyan-600 dark:text-cyan-300">
              {formatSci(lambda)} m
            </div>
            <div className="text-[11px] text-slate-400">
              ≈ {formatSci(lambda * 1e9)} nm
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/5 dark:bg-slate-900 border border-slate-200 dark:border-white/10">
            <div className="text-slate-500">Tần số f = c / λ</div>
            <div className="text-sm font-bold text-violet-600 dark:text-violet-300">
              {formatSci(freq)} Hz
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/5 dark:bg-slate-900 border border-slate-200 dark:border-white/10">
            <div className="text-slate-500">Năng lượng lượng tử ε = hf</div>
            <div className="text-sm font-bold text-pink-600 dark:text-pink-300">
              {formatSci(energyEv)} eV
            </div>
            <div className="text-[11px] text-slate-400">{formatSci(energyJ)} J</div>
          </div>
        </div>

        <div className="rounded-xl p-3 bg-cyan-500/10 border border-cyan-500/30 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
          <strong>Đặc trưng & Ứng dụng:</strong> {activeBand.app}
        </div>
      </div>
    </div>
  );
}
