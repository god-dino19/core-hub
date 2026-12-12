import { useMemo, useState } from 'react';
import katex from 'katex';
import { Activity, BatteryCharging, FlaskConical, SlidersHorizontal } from 'lucide-react';

function Katex({ tex, className = '' }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: false }),
    [tex]
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const TABS = [
  { id: 'titration', label: '1. Chuẩn độ & Le Chatelier', icon: FlaskConical },
  { id: 'electro', label: '2. Pin Galvani & Điện phân', icon: BatteryCharging },
  { id: 'spectra', label: '3. Phổ IR & Phổ khối MS', icon: Activity },
];

const IR_SAMPLES = [
  {
    id: 'ethanol',
    name: 'Ethanol (C₂H₅OH)',
    M: 46,
    peaks: [
      { id: 'oh', wn: 3350, label: '3350 cm⁻¹ (Tù rộng)', group: '-OH (Alcohol)', note: 'Dao động hóa trị liên kết O-H có liên kết hydrogen.' },
      { id: 'ch', wn: 2970, label: '2970 cm⁻¹', group: 'C-H (no)', note: 'Dao động hóa trị C-H của gốc alkyl.' },
      { id: 'co', wn: 1050, label: '1050 cm⁻¹', group: 'C-O', note: 'Dao động hóa trị C-O của alcohol bậc I.' },
    ],
  },
  {
    id: 'acetic',
    name: 'Acetic acid (CH₃COOH)',
    M: 60,
    peaks: [
      { id: 'oh_acid', wn: 3000, label: '2500–3300 cm⁻¹ (Rất rộng)', group: '-OH (Carboxylic)', note: 'Dải rộng đặc trưng của nhóm -OH acid.' },
      { id: 'co_double', wn: 1715, label: '1715 cm⁻¹ (Mạnh, nhọn)', group: 'C=O (Acid)', note: 'Đỉnh carbonyl C=O đặc trưng của carboxylic acid.' },
      { id: 'co_single', wn: 1280, label: '1280 cm⁻¹', group: 'C-O', note: 'Dao động liên kết đơn C-O trong -COOH.' },
    ],
  },
  {
    id: 'ester',
    name: 'Ethyl acetate (CH₃COOC₂H₅)',
    M: 88,
    peaks: [
      { id: 'ch', wn: 2980, label: '2980 cm⁻¹', group: 'C-H (no)', note: 'Không có dải -OH ở 3200–3600 cm⁻¹.' },
      { id: 'co_ester', wn: 1740, label: '1740 cm⁻¹ (Mạnh, nhọn)', group: 'C=O (Ester)', note: 'Đỉnh C=O ester thường ở ~1735–1750 cm⁻¹.' },
      { id: 'co_s', wn: 1240, label: '1240 cm⁻¹', group: 'C-O-C', note: 'Đặc trưng liên kết ester C-O.' },
    ],
  },
  {
    id: 'acetone',
    name: 'Acetone (CH₃COCH₃)',
    M: 58,
    peaks: [
      { id: 'ch', wn: 2960, label: '2960 cm⁻¹', group: 'C-H', note: 'Gốc methyl -CH₃.' },
      { id: 'co_ketone', wn: 1715, label: '1715 cm⁻¹ (Mạnh)', group: 'C=O (Ketone)', note: 'Nhóm carbonyl ketone.' },
    ],
  },
];

function calcTitrationPH(vNaOH) {
  // 25 mL HCl 0.1M + vNaOH mL NaOH 0.1M
  const nH = 2.5;
  const nOH = 0.1 * vNaOH;
  const vTot = 25 + vNaOH;
  if (Math.abs(nH - nOH) < 1e-4) return 7.0;
  if (nH > nOH) return -Math.log10((nH - nOH) / vTot);
  return 14 + Math.log10((nOH - nH) / vTot);
}

export default function ChemLabSimulator() {
  const [tab, setTab] = useState('titration');

  // Tab 1
  const [vNaOH, setVNaOH] = useState(24);
  const [tempC, setTempC] = useState(400);
  const [pressAtm, setPressAtm] = useState(200);

  // Tab 2
  const [electroI, setElectroI] = useState(2.5); // Ampe
  const [electroMin, setElectroMin] = useState(32.16); // minutes

  // Tab 3
  const [sampleId, setSampleId] = useState('acetic');
  const [selectedPeakIdx, setSelectedPeakIdx] = useState(1);

  const curPH = useMemo(() => calcTitrationPH(vNaOH), [vNaOH]);
  const indicatorColor = curPH >= 8.2 ? 'rgba(236, 72, 153, 0.65)' : 'rgba(56, 189, 248, 0.25)';

  // Le Chatelier N2 + 3H2 <-> 2NH3 (dH < 0)
  const nh3Yield = useMemo(() => {
    const base = 35;
    const tEffect = (450 - tempC) * 0.08; // lower T -> higher yield
    const pEffect = (pressAtm - 150) * 0.07; // higher P -> higher yield
    return Math.max(5, Math.min(88, base + tEffect + pEffect));
  }, [tempC, pressAtm]);

  // Faraday CuSO4 electrolysis: Cu2+ + 2e -> Cu (A=64, n=2), 2H2O -> O2 + 4H+ + 4e
  const faraday = useMemo(() => {
    const tSec = electroMin * 60;
    const ne = (electroI * tSec) / 96500;
    const mCu = (64 * ne) / 2;
    const vO2 = (ne / 4) * 24.79; // đkc 25°C, 1 bar
    return { ne, mCu, vO2 };
  }, [electroI, electroMin]);

  const activeSample = useMemo(
    () => IR_SAMPLES.find((s) => s.id === sampleId) || IR_SAMPLES[0],
    [sampleId]
  );
  const activePeak = activeSample.peaks[selectedPeakIdx] || activeSample.peaks[0];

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
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-md shadow-emerald-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* === TAB 1: TITRATION & LE CHATELIER === */}
      {tab === 'titration' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-white/10 p-3">
            <svg viewBox="0 0 500 220" className="w-full h-auto rounded-xl bg-[#040814]">
              {/* Titration Curve */}
              <text x="20" y="20" fill="#cbd5e1" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                Đường cong chuẩn độ 25 mL HCl 0.1M bằng NaOH 0.1M
              </text>
              <line x1="40" y1="190" x2="320" y2="190" stroke="#475569" />
              <line x1="40" y1="35" x2="40" y2="190" stroke="#475569" />
              <line x1="40" y1={190 - (7 / 14) * 145} x2="315" y2={190 - (7 / 14) * 145} stroke="rgba(148,163,184,0.25)" strokeDasharray="4 4" />
              <text x="14" y={193 - (7 / 14) * 145} fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                pH=7
              </text>
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.4"
                points={Array.from({ length: 51 }, (_, i) => {
                  const v = i;
                  const ph = calcTitrationPH(v);
                  const x = 40 + (v / 50) * 270;
                  const y = 190 - (ph / 14) * 145;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
              />
              <circle
                cx={40 + (vNaOH / 50) * 270}
                cy={190 - (curPH / 14) * 145}
                r="5.5"
                fill="#ec4899"
                stroke="#fff"
                strokeWidth="1.5"
              />

              {/* Flask with Phenolphthalein */}
              <polygon points="395,85 435,85 460,180 370,180" fill="rgba(15,23,42,0.8)" stroke="#94a3b8" strokeWidth="2" />
              <polygon points="382,135 448,135 458,178 372,178" fill={indicatorColor} />
              <text x="366" y="200" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                pH = {curPH.toFixed(2)} {curPH >= 8.2 ? '(Hồng)' : '(Không màu)'}
              </text>
            </svg>
          </div>
          <div className="lg:col-span-5 bento-card p-4 space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Thể tích NaOH 0.1M nhỏ vào:</span>
                <span className="text-pink-300 font-bold">{vNaOH} mL</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={0.5}
                value={vNaOH}
                onChange={(e) => setVNaOH(Number(e.target.value))}
                className="w-full accent-pink-400 cursor-pointer"
              />
            </label>
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Cân bằng Le Chatelier:
              </div>
              <div className="text-center p-2 rounded-lg bg-slate-900/70">
                <Katex tex="\\text{N}_2 + 3\\text{H}_2 \\rightleftharpoons 2\\text{NH}_3 \\quad (\\Delta H < 0)" className="text-emerald-200" />
              </div>
              <label className="block space-y-0.5">
                <div className="flex justify-between font-mono text-[11px]">
                  <span>Nhiệt độ T:</span>
                  <span className="text-orange-300">{tempC}°C</span>
                </div>
                <input
                  type="range"
                  min={250}
                  max={600}
                  step={10}
                  value={tempC}
                  onChange={(e) => setTempC(Number(e.target.value))}
                  className="w-full accent-orange-400 cursor-pointer"
                />
              </label>
              <label className="block space-y-0.5">
                <div className="flex justify-between font-mono text-[11px]">
                  <span>Áp suất P:</span>
                  <span className="text-cyan-300">{pressAtm} atm</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={400}
                  step={10}
                  value={pressAtm}
                  onChange={(e) => setPressAtm(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </label>
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 font-mono text-[11px] text-emerald-200">
                Hiệu suất tạo NH₃: <strong>{nh3Yield.toFixed(1)}%</strong>{' '}
                ({tempC < 400 && pressAtm > 200 ? 'Chuyển dịch thuận mạnh' : tempC > 500 ? 'Chuyển dịch nghịch' : 'Cân bằng trung bình'})
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: GALVANIC & ELECTROLYSIS === */}
      {tab === 'electro' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-white/10 p-3">
            <svg viewBox="0 0 500 215" className="w-full h-auto rounded-xl bg-[#040814]">
              <text x="20" y="20" fill="#cbd5e1" fontSize="11" fontWeight="bold" fontFamily="monospace">
                Pin Galvani Zn – Cu (E° = 1.10 V) • Chiều dòng electron e⁻ →
              </text>
              {/* Left beaker Zn */}
              <rect x="45" y="75" width="130" height="110" rx="8" fill="rgba(56,189,248,0.12)" stroke="#475569" strokeWidth="2" />
              <rect x="75" y="55" width="22" height="105" rx="3" fill="#94a3b8" />
              <text x="64" y="202" fill="#94a3b8" fontSize="10" fontFamily="monospace">Anode (-) Zn → Zn²⁺+2e</text>
              {/* Right beaker Cu */}
              <rect x="325" y="75" width="130" height="110" rx="8" fill="rgba(59,130,246,0.2)" stroke="#475569" strokeWidth="2" />
              <rect x="405" y="55" width="22" height="105" rx="3" fill="#f97316" />
              <text x="320" y="202" fill="#fdba74" fontSize="10" fontFamily="monospace">Cathode (+) Cu²⁺+2e → Cu</text>
              {/* Salt bridge */}
              <path d="M 145,115 L 145,55 L 355,55 L 355,115" fill="none" stroke="#eab308" strokeWidth="10" strokeLinecap="round" opacity="0.55" />
              <text x="205" y="48" fill="#fde047" fontSize="9.5" fontFamily="monospace">Cầu muối KNO₃</text>
              {/* Wire & Voltmeter */}
              <polyline fill="none" stroke="#22d3ee" strokeWidth="2.5" points="86,55 86,32 416,32 416,55" />
              <circle cx="250" cy="32" r="14" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
              <text x="234" y="36" fill="#22d3ee" fontSize="9.5" fontWeight="bold" fontFamily="monospace">1.1V</text>
              <text x="155" y="24" fill="#22d3ee" fontSize="10" fontFamily="monospace">e⁻ ──▶</text>
              <text x="310" y="24" fill="#22d3ee" fontSize="10" fontFamily="monospace">──▶ e⁻</text>
            </svg>
          </div>
          <div className="lg:col-span-5 bento-card p-4 space-y-3 text-xs">
            <div className="font-bold text-amber-300">Bình Điện phân dung dịch CuSO₄ (điện cực trơ)</div>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Cường độ dòng I:</span>
                <span className="text-cyan-300 font-bold">{electroI} A</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={10}
                step={0.5}
                value={electroI}
                onChange={(e) => setElectroI(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span>Thời gian t:</span>
                <span className="text-violet-300 font-bold">{electroMin.toFixed(1)} phút</span>
              </div>
              <input
                type="range"
                min={5}
                max={120}
                step={1}
                value={electroMin}
                onChange={(e) => setElectroMin(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </label>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-center">
              <Katex tex="m = \\frac{A \\cdot I \\cdot t}{n \\cdot F}, \\quad F = 96500" className="text-violet-200" />
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 font-mono text-[11px] text-emerald-200 space-y-1">
              <div>Số mol e trao đổi: n_e = {faraday.ne.toFixed(3)} mol</div>
              <div>Cathode (-): m_Cu = <strong>{faraday.mCu.toFixed(2)} g</strong></div>
              <div>Anode (+): V_O₂ (đkc) = <strong>{faraday.vO2.toFixed(2)} L</strong></div>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 3: IR & MS SPECTRA === */}
      {tab === 'spectra' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-white/10 p-3">
            <svg viewBox="0 0 500 215" className="w-full h-auto rounded-xl bg-[#040814]">
              <text x="16" y="20" fill="#cbd5e1" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                Phổ Hồng ngoại (IR) • {activeSample.name} (M = {activeSample.M})
              </text>
              <line x1="25" y1="35" x2="475" y2="35" stroke="#475569" />
              <line x1="25" y1="185" x2="475" y2="185" stroke="#475569" />
              {[4000, 3000, 2000, 1500, 1000, 500].map((wn) => {
                const x = 25 + ((4000 - wn) / 3500) * 450;
                return (
                  <g key={wn}>
                    <line x1={x} y1="35" x2={x} y2="185" stroke="rgba(148,163,184,0.12)" />
                    <text x={x - 14} y="200" fill="#64748b" fontSize="9.5" fontFamily="monospace">
                      {wn}
                    </text>
                  </g>
                );
              })}
              {/* Peaks dipping downward from baseline y=40 */}
              {activeSample.peaks.map((pk, idx) => {
                const x = 25 + ((4000 - pk.wn) / 3500) * 450;
                const isSel = pk.id === activePeak.id;
                return (
                  <g key={pk.id} onClick={() => setSelectedPeakIdx(idx)} className="cursor-pointer">
                    <path
                      d={`M ${x - 14},40 Q ${x},175 ${x + 14},40`}
                      fill={isSel ? 'rgba(236,72,153,0.25)' : 'rgba(56,189,248,0.12)'}
                      stroke={isSel ? '#ec4899' : '#38bdf8'}
                      strokeWidth={isSel ? 2.6 : 1.8}
                    />
                    <circle cx={x} cy="112" r="6" fill={isSel ? '#ec4899' : '#38bdf8'} />
                    <text x={x - 18} y="176" fill={isSel ? '#f9a8d4' : '#94a3b8'} fontSize="9.5" fontFamily="monospace">
                      {pk.wn}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="lg:col-span-5 bento-card p-4 space-y-3 text-xs">
            <div className="font-bold text-cyan-300">Chọn hợp chất hữu cơ mẫu</div>
            <div className="grid grid-cols-2 gap-1.5">
              {IR_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSampleId(s.id);
                    setSelectedPeakIdx(0);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-left font-semibold cursor-pointer ${
                    sampleId === s.id
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                      : 'bg-slate-900/70 text-slate-400 border border-white/10'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              <div className="text-slate-400 font-semibold">Bấm vào từng pic để giải mã:</div>
              <div className="flex flex-wrap gap-1.5">
                {activeSample.peaks.map((pk, idx) => (
                  <button
                    key={pk.id}
                    type="button"
                    onClick={() => setSelectedPeakIdx(idx)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] cursor-pointer ${
                      idx === selectedPeakIdx
                        ? 'bg-pink-500/20 text-pink-200 border border-pink-400/50'
                        : 'bg-slate-900 text-slate-300 border border-white/10'
                    }`}
                  >
                    {pk.wn} cm⁻¹
                  </button>
                ))}
              </div>
            </div>
            {activePeak && (
              <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10 space-y-1">
                <div className="font-bold text-pink-300">
                  Nhóm chức: {activePeak.group} ({activePeak.label})
                </div>
                <div className="text-slate-300">{activePeak.note}</div>
                <div className="font-mono text-amber-300 pt-1">
                  Phổ MS: Đỉnh ion phân tử [M⁺] ở m/z = {activeSample.M}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
