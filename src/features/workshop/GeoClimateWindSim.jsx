import { useState } from 'react';
import { Wind, Mountain, Thermometer, Droplets } from 'lucide-react';

const SEASONS = [
  {
    id: 'winter',
    label: 'Mùa Đông (T11 – T4)',
    badge: 'Gió mùa Đông Bắc & Tín phong BCB',
    windMain: 'Gió mùa Đông Bắc (từ áp cao Xi-bia)',
    windSecondary: 'Tín phong bán cầu Bắc (khô, ổn định)',
    regions: [
      {
        name: 'Miền Bắc (Bắc Bộ)',
        desc: 'Đầu mùa (T11–T1): lạnh khô, ít mưa. Cuối mùa (T2–T4): qua biển gây mưa phùn ẩm ướt.',
      },
      {
        name: 'Miền Trung (Bắc & Nam Trung Bộ)',
        desc: 'Gió ĐB + Tín phong gặp dãy Trường Sơn gây mưa vào thu – đông cho duyên hải miền Trung; chặn lại ở dãy Bạch Mã.',
      },
      {
        name: 'Tây Nguyên & Nam Bộ',
        desc: 'Tín phong BCB chiếm ưu thế → mùa khô sâu sắc, nắng nóng, ít mưa.',
      },
    ],
  },
  {
    id: 'early_summer',
    label: 'Đầu Mùa Hạ (T5 – T7)',
    badge: 'Gió Tây Nam (Bắc Ấn Độ Dương) & Phơn',
    windMain: 'Gió Tây Nam từ vịnh Ben-gan (TBg)',
    windSecondary: 'Hiệu ứng Phơn vượt dãy Trường Sơn',
    regions: [
      {
        name: 'Nam Bộ & Tây Nguyên',
        desc: 'Đón trực tiếp khối khí ẩm Tây Nam từ vịnh Ben-gan → gây mưa lớn đầu mùa hạ.',
      },
      {
        name: 'Đồng bằng ven biển Bắc Trung Bộ',
        desc: 'Gió Tây Nam trút mưa bên sườn Tây (Lào), vượt dãy Trường Sơn xuống sườn Đông bị biến tính → gió Phơn Tây Nam khô nóng.',
      },
      {
        name: 'Bắc Bộ',
        desc: 'Chịu tác động kết hợp của gió mùa Đông Nam (từ vịnh Bắc Bộ) và áp thấp nóng phía Tây.',
      },
    ],
  },
  {
    id: 'late_summer',
    label: 'Giữa – Cuối Hạ (T6 – T10)',
    badge: 'Gió mùa Tây Nam & Dải hội tụ nhiệt đới',
    windMain: 'Gió mùa Tây Nam từ áp cao cận chí tuyến Nam (Tm)',
    windSecondary: 'Dải hội tụ nhiệt đới (ITCZ) & Bão Biển Đông',
    regions: [
      {
        name: 'Cả nước (Tây Nguyên, Nam Bộ, Bắc Bộ)',
        desc: 'Khối khí ẩm sâu dày kết hợp dải hội tụ nhiệt đới gây mưa lớn trên diện rộng cả nước.',
      },
      {
        name: 'Trung Bộ (T8 – T11)',
        desc: 'Dải hội tụ nhiệt đới lùi dần từ Bắc vào Nam + bão từ Biển Đông → mùa mưa lệch hẳn sang thu – đông.',
      },
      {
        name: 'Sườn Đông Trường Sơn',
        desc: 'Mưa lớn kéo dài vào thu – đông khi gió ĐB đầu mùa kết hợp dải hội tụ và nhiễu động nhiệt đới.',
      },
    ],
  },
];

function getElevationBelt(elev) {
  if (elev < 650) {
    return {
      belt: 'Đai Nhiệt đới gió mùa (0 – 600/700m miền Bắc; 0 – 900/1.000m miền Nam)',
      soil: 'Đất phù sa (24% diện tích đồng bằng) & Đất Feralit đỏ vàng vùng đồi núi thấp.',
      flora: 'Rừng nhiệt đới ẩm lá rộng thường xanh, rừng ngập mặn ven biển, rừng tràm.',
      color: 'emerald',
    };
  }
  if (elev <= 2600) {
    return {
      belt: 'Đai Cận nhiệt đới gió mùa trên núi (600/700m – 2.600m)',
      soil: 'Đất feralit có mùn (600–1.700m) chuyển lên đất mùn (> 1.700m), quá trình phong hóa yếu dần.',
      flora: 'Rừng cận nhiệt lá rộng (dẻ, re) & lá kim (pơ mu, thông), rêu và địa y phủ thân cây.',
      color: 'cyan',
    };
  }
  return {
    belt: 'Đai Ôn đới gió mùa trên núi (> 2.600m — chỉ có ở dãy Hoàng Liên Sơn)',
    soil: 'Đất mùn thô (nhiệt độ trung bình năm < 15°C, mùa đông < 5°C).',
    flora: 'Thực vật ôn đới đặc trưng: đỗ quyên, lãnh sam, thiết sam.',
    color: 'violet',
  };
}

export default function GeoClimateWindSim() {
  const [seasonId, setSeasonId] = useState('early_summer');
  const [elevation, setElevation] = useState(1200);
  const [baseTemp, setBaseTemp] = useState(28);
  const [foehnMode, setFoehnMode] = useState(false);

  const season = SEASONS.find((s) => s.id === seasonId) || SEASONS[0];
  const beltInfo = getElevationBelt(elevation);

  // Temperature calculation: -0.6°C per 100m upward
  const tempAtElev = Number((baseTemp - (elevation / 100) * 0.6).toFixed(1));
  // If Foehn mode is active: descends leeward side at +1.0°C per 100m
  const leewardTemp = Number((tempAtElev + (elevation / 100) * 1.0).toFixed(1));

  return (
    <div className="space-y-5">
      {/* PART 1: 2D MONSOON CIRCULATION */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-600 dark:text-cyan-300">
            <Wind className="w-4 h-4" /> Mô phỏng 2D Hoàn lưu Gió mùa Việt Nam
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SEASONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSeasonId(s.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  seasonId === s.id
                    ? 'hsa-gradient text-white border-transparent shadow-sm shadow-cyan-500/25'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-cyan-400/50'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-4 items-stretch">
          {/* SVG Vietnam Stylized Map */}
          <div className="lg:col-span-6 rounded-2xl bg-[#070B14] border border-white/10 p-3 flex flex-col items-center justify-center relative overflow-hidden">
            <svg viewBox="0 0 320 340" className="w-full max-w-[300px] h-auto">
              <defs>
                <marker id="arrowCyan" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#06B6D4" />
                </marker>
                <marker id="arrowRose" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#F43F5E" />
                </marker>
                <marker id="arrowAmber" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#FB923C" />
                </marker>
              </defs>

              {/* Stylized Vietnam Silhouette */}
              <path
                d="M115,25 L165,30 L185,55 L160,80 L152,115 L170,155 L190,195 L186,235 L162,270 L125,305 L108,285 L128,255 L145,220 L142,175 L125,130 L102,90 L88,52 Z"
                fill="#1E293B"
                stroke="#475569"
                strokeWidth="2"
              />

              {/* Truong Son Range */}
              <path
                d="M115,105 L138,155 L155,210"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="3"
                strokeDasharray="4 3"
              />
              <text x="86" y="162" fill="#94A3B8" fontSize="9" fontWeight="bold">
                Trường Sơn
              </text>

              {/* Bach Ma Barrier */}
              <line x1="142" y1="158" x2="175" y2="158" stroke="#F59E0B" strokeWidth="2.5" />
              <text x="178" y="161" fill="#FBBF24" fontSize="9" fontWeight="bold">
                Bạch Mã (~16°B)
              </text>

              {/* Hoang Sa & Truong Sa */}
              <circle cx="245" cy="155" r="4" fill="#06B6D4" />
              <text x="252" y="158" fill="#67E8F9" fontSize="8">
                Hoàng Sa
              </text>
              <circle cx="255" cy="255" r="4" fill="#06B6D4" />
              <text x="262" y="258" fill="#67E8F9" fontSize="8">
                Trường Sa
              </text>

              {/* Wind Arrows by Season */}
              {seasonId === 'winter' && (
                <g>
                  <line x1="195" y1="15" x2="145" y2="65" stroke="#06B6D4" strokeWidth="3" markerEnd="url(#arrowCyan)" />
                  <line x1="220" y1="35" x2="165" y2="90" stroke="#06B6D4" strokeWidth="3" markerEnd="url(#arrowCyan)" />
                  <line x1="210" y1="105" x2="168" y2="142" stroke="#06B6D4" strokeWidth="2.5" strokeDasharray="5 3" markerEnd="url(#arrowCyan)" />
                  <line x1="240" y1="205" x2="180" y2="245" stroke="#FB923C" strokeWidth="2.5" markerEnd="url(#arrowAmber)" />
                  <text x="198" y="24" fill="#22D3EE" fontSize="10" fontWeight="bold">
                    Gió mùa ĐB
                  </text>
                  <text x="200" y="202" fill="#FB923C" fontSize="9" fontWeight="bold">
                    Tín phong BCB (khô)
                  </text>
                </g>
              )}

              {seasonId === 'early_summer' && (
                <g>
                  <line x1="65" y1="285" x2="122" y2="245" stroke="#06B6D4" strokeWidth="3" markerEnd="url(#arrowCyan)" />
                  <line x1="55" y1="225" x2="115" y2="185" stroke="#06B6D4" strokeWidth="3" markerEnd="url(#arrowCyan)" />
                  {/* Foehn crossing Truong Son */}
                  <line x1="75" y1="150" x2="120" y2="132" stroke="#06B6D4" strokeWidth="2.5" markerEnd="url(#arrowCyan)" />
                  <line x1="130" y1="130" x2="168" y2="118" stroke="#F43F5E" strokeWidth="3" markerEnd="url(#arrowRose)" />
                  <text x="18" y="215" fill="#22D3EE" fontSize="9.5" fontWeight="bold">
                    Tây Nam (Ben-gan)
                  </text>
                  <text x="172" y="116" fill="#FB7185" fontSize="9.5" fontWeight="bold">
                    Phơn khô nóng
                  </text>
                </g>
              )}

              {seasonId === 'late_summer' && (
                <g>
                  <line x1="70" y1="295" x2="135" y2="245" stroke="#06B6D4" strokeWidth="3" markerEnd="url(#arrowCyan)" />
                  <line x1="65" y1="245" x2="145" y2="195" stroke="#06B6D4" strokeWidth="3" markerEnd="url(#arrowCyan)" />
                  <line x1="210" y1="75" x2="155" y2="62" stroke="#22D3EE" strokeWidth="2.5" markerEnd="url(#arrowCyan)" />
                  {/* ITCZ band */}
                  <path d="M90,145 Q165,130 245,148" fill="none" stroke="#EC4899" strokeWidth="3" strokeDasharray="6 4" />
                  <text x="176" y="132" fill="#F472B6" fontSize="9.5" fontWeight="bold">
                    Dải hội tụ NĐ (ITCZ)
                  </text>
                  <text x="38" y="298" fill="#22D3EE" fontSize="9.5" fontWeight="bold">
                    Gió mùa Tây Nam ẩm
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Season Detail Cards */}
          <div className="lg:col-span-6 space-y-3">
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-3.5">
              <div className="text-[11px] font-mono font-bold text-cyan-600 dark:text-cyan-300 uppercase">
                {season.badge}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                Luồng chính: {season.windMain}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Phối hợp: {season.windSecondary}
              </div>
            </div>

            <div className="space-y-2">
              {season.regions.map((reg) => (
                <div
                  key={reg.name}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 p-3"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{reg.name}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {reg.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: ELEVATION BELTS & LAPSE RATE SLIDER */}
      <div className="rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-violet-600 dark:text-violet-300">
            <Mountain className="w-4 h-4" /> Thanh Trượt Độ Cao (0m → 3.000m) &amp; 3 Đai Cao Tự Nhiên
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={foehnMode}
              onChange={(e) => setFoehnMode(e.target.checked)}
              className="accent-rose-500"
            />
            Bật hiệu ứng Phơn (+1,0°C/100m sườn khuất gió)
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 items-center">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-600 dark:text-slate-300">Độ cao địa hình:</span>
              <span className="font-bold text-cyan-600 dark:text-cyan-300">{elevation} m</span>
            </div>
            <input
              type="range"
              min="0"
              max="3000"
              step="50"
              value={elevation}
              onChange={(e) => setElevation(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>0m (Chân núi)</span>
              <span>650m</span>
              <span>2.600m</span>
              <span>3.000m</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-600 dark:text-slate-300">Nhiệt độ chân núi (0m):</span>
              <span className="font-bold text-amber-500">{baseTemp}°C</span>
            </div>
            <input
              type="range"
              min="18"
              max="34"
              step="0.5"
              value={baseTemp}
              onChange={(e) => setBaseTemp(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-3 text-xs font-mono">
              <span className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-300 font-bold">
                <Thermometer className="w-3.5 h-3.5" /> Đỉnh/Độ cao {elevation}m: {tempAtElev}°C
              </span>
              {foehnMode && (
                <span className="inline-flex items-center gap-1 text-rose-500 font-bold">
                  <Droplets className="w-3.5 h-3.5" /> Chân sườn khuất gió: {leewardTemp}°C (khô nóng)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 p-3.5 space-y-1.5">
          <div className="text-xs font-extrabold text-violet-600 dark:text-violet-300">
            {beltInfo.belt}
          </div>
          <div className="text-xs text-slate-700 dark:text-slate-300">
            <strong>Đất đặc trưng:</strong> {beltInfo.soil}
          </div>
          <div className="text-xs text-slate-700 dark:text-slate-300">
            <strong>Thảm thực vật:</strong> {beltInfo.flora}
          </div>
        </div>
      </div>
    </div>
  );
}
