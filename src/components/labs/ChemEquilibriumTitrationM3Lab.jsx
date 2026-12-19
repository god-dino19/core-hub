import { lazy, Suspense, useMemo, useState } from 'react';
import { FlaskConical, GitMerge, Zap, RotateCcw } from 'lucide-react';

const ChemOrganicPathway = lazy(() => import('../../features/workshop/ChemOrganicPathway'));
const ChemElectrolysisGraphLab = lazy(() => import('../../features/workshop/ChemElectrolysisGraphLab'));
const ChemElectrochemLab = lazy(() => import('../../features/workshop/ChemElectrochemLab'));

function computeTitrationPh({ acidType, vAcid, cAcid, cBase, vBase }) {
  const nA = vAcid * cAcid;
  const nB = vBase * cBase;
  const vTot = vAcid + vBase;
  const pKa = 4.76; // CH3COOH
  const Kw = 1e-14;

  if (acidType === 'strong') {
    const diff = nA - nB;
    if (Math.abs(diff) < 1e-6) return 7.0;
    if (diff > 0) return -Math.log10(diff / vTot);
    return 14 + Math.log10(-diff / vTot);
  }

  // Weak acid CH3COOH vs strong base NaOH
  if (vBase < 1e-5) {
    const Ka = Math.pow(10, -pKa);
    const H = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * cAcid)) / 2;
    return -Math.log10(H);
  }
  const diff = nA - nB;
  if (diff > 1e-5) {
    // Buffer region: Henderson-Hasselbalch
    return Math.min(13.5, Math.max(1.5, pKa + Math.log10(nB / diff)));
  }
  if (Math.abs(diff) <= 1e-5) {
    // Equivalence point: hydrolysis of CH3COO-
    const cSalt = nA / vTot;
    const Kb = Kw / Math.pow(10, -pKa);
    const OH = Math.sqrt(Kb * cSalt);
    return 14 + Math.log10(OH);
  }
  const cOH = -diff / vTot;
  return 14 + Math.log10(cOH);
}

const INDICATOR_INFO = {
  phenol: { name: 'Phenolphthalein', range: '8.2 – 10.0', note: 'Không màu → Hồng nhạt (chuẩn cho acid yếu + base mạnh).' },
  methyl: { name: 'Methyl da cam', range: '3.1 – 4.4', note: 'Đỏ → Da cam → Vàng (phù hợp acid mạnh + base yếu).' },
  litmus: { name: 'Quỳ tím', range: '5.5 – 8.0', note: 'Đỏ → Tím → Xanh (nhận biết trực quan điểm trung tính).' },
};

function indicatorColor(indicator, ph) {
  if (indicator === 'phenol') {
    if (ph < 8.2) return '#E2E8F0';
    if (ph < 9.5) return '#F9A8D4';
    return '#BE185D';
  }
  if (indicator === 'methyl') {
    if (ph < 3.1) return '#DC2626';
    if (ph < 4.4) return '#F59E0B';
    return '#FACC15';
  }
  if (ph < 5.5) return '#DC2626';
  if (ph <= 8.0) return '#64748B';
  return '#2563EB';
}

export default function ChemEquilibriumTitrationM3Lab() {
  const [subTab, setSubTab] = useState('titration'); // 'titration' | 'pathway' | 'electrolysis' | 'galvani'
  const [acidType, setAcidType] = useState('strong'); // 'strong' | 'weak'
  const [cAcid, setCAcid] = useState(0.1);
  const [vAcid, setVAcid] = useState(25);
  const [cBase, setCBase] = useState(0.1);
  const [vBase, setVBase] = useState(20);
  const [indicator, setIndicator] = useState('phenol');

  const vEq = (vAcid * cAcid) / cBase;
  const maxV = Math.max(40, Math.ceil(vEq * 1.65));

  const phNow = useMemo(
    () => computeTitrationPh({ acidType, vAcid, cAcid, cBase, vBase }),
    [acidType, vAcid, cAcid, cBase, vBase]
  );

  const phEq = useMemo(
    () => computeTitrationPh({ acidType, vAcid, cAcid, cBase, vBase: vEq }),
    [acidType, vAcid, cAcid, cBase, vEq]
  );

  const curvePath = useMemo(() => {
    const pts = [];
    const steps = 160;
    for (let i = 0; i <= steps; i += 1) {
      const vb = (i / steps) * maxV;
      const ph = computeTitrationPh({ acidType, vAcid, cAcid, cBase, vBase: vb });
      const x = 44 + (vb / maxV) * 516;
      const y = 216 - (Math.max(0, Math.min(14, ph)) / 14) * 188;
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [acidType, vAcid, cAcid, cBase, maxV]);

  const curX = 44 + (Math.min(maxV, vBase) / maxV) * 516;
  const curY = 216 - (Math.max(0, Math.min(14, phNow)) / 14) * 188;
  const eqX = 44 + (Math.min(maxV, vEq) / maxV) * 516;
  const eqY = 216 - (Math.max(0, Math.min(14, phEq)) / 14) * 188;

  // Conservation step-by-step numbers
  const nAcidMmol = vAcid * cAcid;
  const nBaseMmol = vBase * cBase;
  const nSaltMmol = Math.min(nAcidMmol, nBaseMmol);
  const nExcess = Math.abs(nAcidMmol - nBaseMmol);
  const excessLabel =
    nAcidMmol > nBaseMmol + 1e-4 ? 'Acid dư' : nBaseMmol > nAcidMmol + 1e-4 ? 'Base dư' : 'Vừa đủ (tương đương)';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'titration', label: 'Chuẩn độ pH & Bảo toàn mol', Icon: FlaskConical },
            { id: 'pathway', label: 'Chuỗi chuyển hóa Hữu cơ', Icon: GitMerge },
            { id: 'electrolysis', label: 'Đồ thị Điện phân (3 GĐ)', Icon: Zap },
            { id: 'galvani', label: 'Pin Galvani & E°pin', Icon: Zap },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                subTab === id
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {subTab === 'titration' && (
          <button
            type="button"
            onClick={() => setVBase(Number(vEq.toFixed(1)))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-semibold text-[#0D9488] hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Nhảy tới điểm tương đương ({vEq.toFixed(1)} mL)
          </button>
        )}
      </div>

      {subTab === 'pathway' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp chuỗi chuyển hóa...</div>}>
          <ChemOrganicPathway />
        </Suspense>
      )}
      {subTab === 'electrolysis' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp đồ thị điện phân...</div>}>
          <ChemElectrolysisGraphLab />
        </Suspense>
      )}
      {subTab === 'galvani' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Đang nạp pin điện hóa...</div>}>
          <ChemElectrochemLab />
        </Suspense>
      )}

      {subTab === 'titration' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="studio-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  Đường cong chuẩn độ {acidType === 'strong' ? 'HCl (mạnh)' : 'CH₃COOH (yếu, pKa=4.76)'} bằng NaOH
                </span>
                <span className="inline-flex items-center gap-2 font-mono tabular font-bold">
                  <span
                    className="inline-block w-3.5 h-3.5 rounded-full border border-[var(--border-strong)]/40"
                    style={{ backgroundColor: indicatorColor(indicator, phNow) }}
                  />
                  pH = {phNow.toFixed(2)}
                </span>
              </div>

              <svg viewBox="0 0 580 250" className="w-full h-auto block">
                {/* Indicator transition band */}
                {indicator === 'phenol' && (
                  <rect x={44} y={216 - (10 / 14) * 188} width={516} height={(1.8 / 14) * 188} fill="#BE185D" opacity="0.1" />
                )}
                {indicator === 'methyl' && (
                  <rect x={44} y={216 - (4.4 / 14) * 188} width={516} height={(1.3 / 14) * 188} fill="#F59E0B" opacity="0.14" />
                )}
                {indicator === 'litmus' && (
                  <rect x={44} y={216 - (8 / 14) * 188} width={516} height={(2.5 / 14) * 188} fill="#2563EB" opacity="0.08" />
                )}

                {/* Horizontal pH lines */}
                {[0, 3.5, 7, 10.5, 14].map((p) => {
                  const y = 216 - (p / 14) * 188;
                  return (
                    <g key={p}>
                      <line
                        x1={44}
                        y1={y}
                        x2={560}
                        y2={y}
                        stroke="var(--border)"
                        strokeWidth={p === 7 ? 1.2 : 0.7}
                        strokeDasharray={p === 7 ? '4 4' : undefined}
                      />
                      <text x={36} y={y + 3.5} textAnchor="end" fill="var(--text-muted)" fontSize="10" fontFamily="JetBrains Mono">
                        {p}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1={44} y1={28} x2={44} y2={216} stroke="var(--text-muted)" strokeWidth="1.2" />
                <line x1={44} y1={216} x2={560} y2={216} stroke="var(--text-muted)" strokeWidth="1.2" />

                {/* Equivalence vertical line */}
                <line x1={eqX} y1={28} x2={eqX} y2={216} stroke="#0D9488" strokeWidth="1.2" strokeDasharray="4 4" />
                <circle cx={eqX} cy={eqY} r={4.5} fill="var(--bg-surface)" stroke="#0D9488" strokeWidth="2.2" />
                <text x={eqX} y={22} textAnchor="middle" fill="#0D9488" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="700">
                  V_td={vEq.toFixed(1)} mL (pH {phEq.toFixed(2)})
                </text>

                {/* Titration curve */}
                <path d={curvePath} fill="none" stroke="#0D9488" strokeWidth="2.6" strokeLinejoin="round" />

                {/* Active cursor point */}
                <circle cx={curX} cy={curY} r={6} fill="#C2410C" stroke="#FFFFFF" strokeWidth="2" />
                <text x={556} y={238} textAnchor="end" fill="var(--text-muted)" fontSize="10" fontFamily="JetBrains Mono">
                  Thể tích NaOH thêm vào V (mL)
                </text>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <text key={t} x={44 + t * 516} y={230} textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="JetBrains Mono">
                    {Math.round(t * maxV)}
                  </text>
                ))}
              </svg>
            </div>

            {/* Step-by-step Conservation Tracker */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Mol acid ban đầu</div>
                <div className="text-lg font-bold font-mono tabular">{nAcidMmol.toFixed(2)} mmol</div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Mol NaOH đã thêm</div>
                <div className="text-lg font-bold font-mono tabular text-[#0D9488]">{nBaseMmol.toFixed(2)} mmol</div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Mol muối tạo thành</div>
                <div className="text-lg font-bold font-mono tabular">{nSaltMmol.toFixed(2)} mmol</div>
              </div>
              <div className="studio-subtle p-3">
                <div className="text-[11px] text-[var(--text-muted)]">{excessLabel}</div>
                <div className="text-lg font-bold font-mono tabular text-[var(--accent)]">{nExcess.toFixed(2)} mmol</div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-4 space-y-4">
            <div className="studio-card p-4 space-y-3.5 text-xs">
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
                {[
                  { id: 'strong', label: 'HCl (Mạnh)' },
                  { id: 'weak', label: 'CH₃COOH (Yếu)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAcidType(opt.id)}
                    className={`flex-1 py-1.5 rounded-md font-semibold transition ${
                      acidType === opt.id
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div>
                <div className="flex justify-between font-mono tabular mb-1">
                  <span className="font-sans font-medium text-[var(--text-secondary)]">Thể tích NaOH thêm vào</span>
                  <span className="font-bold text-[var(--accent)]">{vBase.toFixed(1)} mL</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={maxV}
                  step={0.5}
                  value={Math.min(maxV, vBase)}
                  onChange={(e) => setVBase(Number(e.target.value))}
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono tabular mb-1">
                  <span className="font-sans font-medium text-[var(--text-secondary)]">Nồng độ acid C_a</span>
                  <span className="font-bold">{cAcid.toFixed(2)} M</span>
                </div>
                <input type="range" min={0.05} max={0.25} step={0.01} value={cAcid} onChange={(e) => setCAcid(Number(e.target.value))} className="w-full studio-slider" />
              </div>

              <div>
                <div className="flex justify-between font-mono tabular mb-1">
                  <span className="font-sans font-medium text-[var(--text-secondary)]">Thể tích acid V_a</span>
                  <span className="font-bold">{vAcid} mL</span>
                </div>
                <input type="range" min={10} max={40} step={5} value={vAcid} onChange={(e) => setVAcid(Number(e.target.value))} className="w-full studio-slider" />
              </div>

              <div>
                <div className="flex justify-between font-mono tabular mb-1">
                  <span className="font-sans font-medium text-[var(--text-secondary)]">Nồng độ NaOH C_b</span>
                  <span className="font-bold">{cBase.toFixed(2)} M</span>
                </div>
                <input type="range" min={0.05} max={0.25} step={0.01} value={cBase} onChange={(e) => setCBase(Number(e.target.value))} className="w-full studio-slider" />
              </div>

              <div className="pt-2 border-t border-[var(--border)] space-y-2">
                <div className="font-semibold text-[var(--text-primary)]">Chỉ thị đổi màu</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {Object.entries(INDICATOR_INFO).map(([key, info]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setIndicator(key)}
                      className={`px-2 py-1.5 rounded-md border text-[11px] font-semibold transition ${
                        indicator === key
                          ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0D9488]'
                          : 'border-[var(--border)] text-[var(--text-muted)]'
                      }`}
                    >
                      {info.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  <strong>Khoảng pH {INDICATOR_INFO[indicator].range}:</strong> {INDICATOR_INFO[indicator].note}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
