import { useMemo, useState } from 'react';
import katex from 'katex';
import { Dna, Droplets, FlaskConical } from 'lucide-react';

function Katex({ tex, className = '' }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: false }),
    [tex]
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const TABS = [
  { id: 'enzyme', label: '1. Động học Enzyme đa biến', icon: FlaskConical },
  { id: 'osmosis', label: '2. Màng sinh chất & Thẩm thấu', icon: Droplets },
  { id: 'hardy', label: '3. Hardy–Weinberg & Phả hệ', icon: Dna },
];

const OSMOSIS_MODES = [
  {
    id: 'hypertonic',
    label: 'Ưu trương (C_ngoài > C_trong)',
    desc: 'Nước thẩm thấu ra ngoài: Tế bào động vật bị teo bào; tế bào thực vật bị co nguyên sinh.',
    flow: 'H₂O đi RA →',
    radius: 34,
    color: '#f43f5e',
  },
  {
    id: 'isotonic',
    label: 'Đẳng trương (C_ngoài = C_trong)',
    desc: 'Tốc độ nước đi vào = đi ra: Tế bào giữ nguyên hình dạng ổn định.',
    flow: 'H₂O cân bằng ⇄',
    radius: 48,
    color: '#22d3ee',
  },
  {
    id: 'hypotonic',
    label: 'Nhược trương (C_ngoài < C_trong)',
    desc: 'Nước thẩm thấu vào trong: Tế bào động vật trương phồng (có thể vỡ); tế bào thực vật trương nước.',
    flow: '← H₂O đi VÀO',
    radius: 62,
    color: '#10b981',
  },
];

function enzymeActivity(temp, ph, inhibitor) {
  // Optimal T = 37°C, sharp denaturation above 55°C; optimal pH = 7.0
  const tFactor = temp <= 55 ? Math.exp(-Math.pow((temp - 37) / 16, 2)) : Math.exp(-Math.pow((temp - 37) / 9, 2));
  const phFactor = Math.exp(-Math.pow((ph - 7.0) / 2.3, 2));
  const inhFactor = inhibitor === 'none' ? 1.0 : inhibitor === 'competitive' ? 0.62 : 0.4;
  return Math.max(0, Math.min(100, 100 * tFactor * phFactor * inhFactor));
}

export default function TsaBioExperimentLab() {
  const [tab, setTab] = useState('enzyme');

  // Tab 1
  const [temp, setTemp] = useState(37);
  const [ph, setPh] = useState(7.0);
  const [inhibitor, setInhibitor] = useState('none');

  // Tab 2
  const [osmosisId, setOsmosisId] = useState('isotonic');

  // Tab 3
  const [alleleP, setAlleleP] = useState(0.6);

  const curActivity = useMemo(() => enzymeActivity(temp, ph, inhibitor), [temp, ph, inhibitor]);
  const curOsmosis = useMemo(
    () => OSMOSIS_MODES.find((m) => m.id === osmosisId) || OSMOSIS_MODES[1],
    [osmosisId]
  );

  const hw = useMemo(() => {
    const p = alleleP;
    const q = 1 - p;
    return {
      p,
      q,
      AA: p * p,
      Aa: 2 * p * q,
      aa: q * q,
      dom: p * p + 2 * p * q,
    };
  }, [alleleP]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'tsa-gradient text-white shadow-md shadow-rose-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* === TAB 1: ENZYME KINETICS === */}
      {tab === 'enzyme' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-white/10 p-3 space-y-3">
            <svg viewBox="0 0 500 205" className="w-full h-auto rounded-xl bg-[#040814]">
              <text x="16" y="20" fill="#cbd5e1" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                Đường cong hoạt tính Enzyme Catalase theo Nhiệt độ (pH={ph.toFixed(1)})
              </text>
              <line x1="40" y1="175" x2="475" y2="175" stroke="#475569" />
              <line x1="40" y1="30" x2="40" y2="175" stroke="#475569" />
              <polyline
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2.6"
                points={Array.from({ length: 66 }, (_, i) => {
                  const t = 10 + i;
                  const act = enzymeActivity(t, ph, inhibitor);
                  const x = 40 + ((t - 10) / 65) * 425;
                  const y = 175 - (act / 100) * 135;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
              />
              <circle
                cx={40 + ((temp - 10) / 65) * 425}
                cy={175 - (curActivity / 100) * 135}
                r="5.5"
                fill="#fbbf24"
                stroke="#fff"
                strokeWidth="1.5"
              />
              <text x="40" y="192" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                10°C
              </text>
              <text x="210" y="192" fill="#22d3ee" fontSize="9.5" fontFamily="monospace">
                37°C (Tối ưu)
              </text>
              <text x="445" y="192" fill="#f43f5e" fontSize="9.5" fontFamily="monospace">
                75°C
              </text>
            </svg>

            {/* TSA Experimental Design Table */}
            <div className="rounded-xl bg-slate-900/80 border border-white/10 p-2.5 text-[11px]">
              <div className="font-bold text-amber-300 mb-1.5">Bảng phân tích thiết kế thí nghiệm chuẩn TSA</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-300">
                <div className="p-2 rounded-lg bg-slate-950/80 border border-white/5">
                  <div className="text-cyan-400 font-bold">Biến độc lập</div>
                  <div>Nhiệt độ T, pH, Chất ức chế</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/80 border border-white/5">
                  <div className="text-pink-400 font-bold">Biến phụ thuộc</div>
                  <div>Tốc độ phân giải H₂O₂ (%)</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/80 border border-white/5">
                  <div className="text-violet-400 font-bold">Biến kiểm soát</div>
                  <div>Nồng độ cơ chất, lượng Catalase</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/80 border border-white/5">
                  <div className="text-emerald-400 font-bold">Mẫu đối chứng</div>
                  <div>Ống nghiệm không có Enzyme</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bento-card p-4 space-y-3 text-xs">
            <label className="block space-y-0.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Nhiệt độ T:</span>
                <span className="text-rose-300 font-bold">{temp}°C</span>
              </div>
              <input
                type="range"
                min={10}
                max={75}
                step={1}
                value={temp}
                onChange={(e) => setTemp(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Độ pH môi trường:</span>
                <span className="text-cyan-300 font-bold">{ph.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={3}
                max={11}
                step={0.5}
                value={ph}
                onChange={(e) => setPh(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-300">Chất ức chế:</div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'none', label: 'Không có' },
                  { id: 'competitive', label: 'Cạnh tranh' },
                  { id: 'noncomp', label: 'Không CT' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setInhibitor(opt.id)}
                    className={`py-1.5 rounded-lg font-semibold cursor-pointer ${
                      inhibitor === opt.id
                        ? 'bg-rose-500/20 text-rose-200 border border-rose-400/50'
                        : 'bg-slate-900/70 text-slate-400 border border-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 font-mono text-center">
              <div className="text-slate-400 text-[11px]">Hoạt tính Catalase hiện tại</div>
              <div className="text-xl font-extrabold text-amber-300">{curActivity.toFixed(1)}%</div>
              <div className="text-[11px] text-slate-300 mt-0.5">
                {temp > 55 ? 'Cảnh báo: Enzyme bị biến tính nhiệt!' : 'Enzyme hoạt động ổn định'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: OSMOSIS === */}
      {tab === 'osmosis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-white/10 p-3">
            <svg viewBox="0 0 500 205" className="w-full h-auto rounded-xl bg-[#040814]">
              <rect x="60" y="25" width="380" height="155" rx="18" fill="rgba(15,23,42,0.75)" stroke="#334155" strokeWidth="2" />
              <circle
                cx="250"
                cy="102"
                r={curOsmosis.radius}
                fill={`${curOsmosis.color}33`}
                stroke={curOsmosis.color}
                strokeWidth="3"
              />
              <circle cx="250" cy="102" r="14" fill="rgba(168,85,247,0.45)" stroke="#c084fc" />
              <text x="236" y="106" fill="#fff" fontSize="10" fontWeight="bold" fontFamily="monospace">
                Nhân
              </text>
              <text x="195" y="196" fill={curOsmosis.color} fontSize="11" fontWeight="bold" fontFamily="monospace">
                {curOsmosis.flow}
              </text>
            </svg>
          </div>
          <div className="lg:col-span-5 bento-card p-4 space-y-2.5 text-xs">
            <div className="font-bold text-cyan-300">Chọn môi trường thẩm thấu</div>
            {OSMOSIS_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setOsmosisId(m.id)}
                className={`w-full p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                  osmosisId === m.id
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                    : 'bg-slate-900/70 text-slate-300 border border-white/10'
                }`}
              >
                <div className="font-bold">{m.label}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{m.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* === TAB 3: HARDY-WEINBERG & PEDIGREE === */}
      {tab === 'hardy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-6 bento-card p-4 space-y-3 text-xs">
            <div className="font-bold text-violet-300">Cân bằng di truyền Hardy–Weinberg</div>
            <div className="p-2 rounded-xl bg-slate-900/80 text-center">
              <Katex tex="p^2 + 2pq + q^2 = 1 \\quad (p + q = 1)" className="text-violet-200" />
            </div>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Tần số alen trội p(A):</span>
                <span className="text-cyan-300 font-bold">p = {hw.p.toFixed(2)} | q = {hw.q.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.05}
                value={alleleP}
                onChange={(e) => setAlleleP(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </label>
            <div className="grid grid-cols-3 gap-2 font-mono text-center">
              <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/25">
                <div className="text-[10px] text-violet-300">AA (p²)</div>
                <div className="font-bold text-white">{(hw.AA * 100).toFixed(1)}%</div>
              </div>
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
                <div className="text-[10px] text-cyan-300">Aa (2pq)</div>
                <div className="font-bold text-white">{(hw.Aa * 100).toFixed(1)}%</div>
              </div>
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/25">
                <div className="text-[10px] text-rose-300">aa (q²)</div>
                <div className="font-bold text-white">{(hw.aa * 100).toFixed(1)}%</div>
              </div>
            </div>
            <div className="font-mono text-[11px] text-emerald-300">
              Kiểu hình trội (AA + Aa) = {(hw.dom * 100).toFixed(1)}%
            </div>
          </div>

          <div className="lg:col-span-6 bento-card p-4 space-y-2.5 text-xs">
            <div className="font-bold text-amber-300">Quy trình 3 bước đọc Phả hệ chuẩn TSA / HSA</div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1">
              <div className="font-bold text-cyan-300">Bước 1: Xác định Trội hay Lặn</div>
              <p className="text-slate-300">Bố mẹ bình thường sinh con bị bệnh ⇒ Bệnh do gen <strong>lặn</strong>. Bố mẹ đều bị bệnh sinh con bình thường ⇒ Bệnh do gen <strong>trội</strong>.</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1">
              <div className="font-bold text-pink-300">Bước 2: NST thường hay Giới tính X</div>
              <p className="text-slate-300">Nếu bệnh lặn: mẹ bị bệnh sinh con trai bình thường (hoặc bố bình thường sinh con gái bị bệnh) ⇒ Nằm trên <strong>NST thường</strong>.</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1">
              <div className="font-bold text-emerald-300">Bước 3: Tính xác suất có điều kiện</div>
              <p className="text-slate-300">Tìm tỷ lệ kiểu gen dị hợp (thường là <Katex tex="\\frac{2}{3}Aa" />) khi người bình thường có bố mẹ đều dị hợp <Katex tex="Aa \\times Aa" />.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
