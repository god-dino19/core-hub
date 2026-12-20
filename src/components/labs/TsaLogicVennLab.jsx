import { useState, useMemo } from 'react';
import LabShell from './LabShell';
import {
  checkLogicEquivalence,
  computeVenn3,
} from '../../utils/labEngines/logicDataEngine';

const PRESETS = [
  { id: 'venn-3set', label: 'Biểu đồ Venn 3 tập hợp', mode: 'venn' },
  { id: 'logic-contrapositive', label: 'Phản đảo (P⇒Q ≡ ¬Q⇒¬P)', mode: 'logic', opB: 'NOTQ_IMP_NOTP' },
  { id: 'logic-converse-trap', label: 'Ngụy biện Đảo (Q⇒P)', mode: 'logic', opB: 'Q_IMP_P' },
  { id: 'logic-disjunction', label: 'Biến đổi (¬P ∨ Q)', mode: 'logic', opB: 'NOTP_OR_Q' },
];

const OP_LABELS = {
  P_IMP_Q: 'P ⇒ Q',
  NOTQ_IMP_NOTP: '¬Q ⇒ ¬P (Phản đảo)',
  Q_IMP_P: 'Q ⇒ P (Mệnh đề đảo)',
  NOTP_OR_Q: '¬P ∨ Q',
  NOTP_IMP_NOTQ: '¬P ⇒ ¬Q (Phủ định)',
  P_AND_NOTQ: 'P ∧ ¬Q (Phủ định của P⇒Q)',
};

export default function TsaLogicVennLab({
  initialPreset = 'venn-3set',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = PRESETS.some((p) => p.id === initialPreset) ? initialPreset : 'venn-3set';
  const initMeta = PRESETS.find((x) => x.id === validPreset) || PRESETS[0];
  const [presetId, setPresetId] = useState(validPreset);

  // Venn params
  const [totalU, setTotalU] = useState(50);
  const [nA, setNA] = useState(25);
  const [nB, setNB] = useState(20);
  const [nC, setNC] = useState(18);
  const [nAB, setNAB] = useState(8);
  const [nBC, setNBC] = useState(6);
  const [nCA, setNCA] = useState(5);
  const [nABC, setNABC] = useState(2);

  // Logic comparator
  const [opB, setOpB] = useState(initMeta.opB || 'NOTQ_IMP_NOTP');
  const isVenn = presetId === 'venn-3set';

  const handleSelectPreset = (id) => {
    setPresetId(id);
    const p = PRESETS.find((x) => x.id === id);
    if (p?.opB) setOpB(p.opB);
  };

  const venn = useMemo(
    () => computeVenn3(totalU, nA, nB, nC, nAB, nBC, nCA, nABC),
    [totalU, nA, nB, nC, nAB, nBC, nCA, nABC]
  );

  const logic = useMemo(() => checkLogicEquivalence('P_IMP_Q', opB), [opB]);

  return (
    <LabShell
      labId="tsa-logic-venn"
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={handleSelectPreset}
      onReset={() => {
        setTotalU(50);
        setNA(25);
        setNB(20);
        setNC(18);
        setNAB(8);
        setNBC(6);
        setNCA(5);
        setNABC(2);
        setOpB('NOTQ_IMP_NOTP');
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={
        isVenn
          ? [
              'Bước 1 (Điền từ trong ra ngoài): Luôn điền lõi giao 3 tập n(A∩B∩C) trước tiên.',
              'Bước 2 (Trừ lõi để tìm vùng giao 2): Chỉ (A∩B) = n(A∩B) − n(A∩B∩C).',
              'Bước 3 (Bao hàm – Loại trừ): n(A∪B∪C) = n(A)+n(B)+n(C) − n(AB) − n(BC) − n(CA) + n(ABC).',
            ]
          : [
              'Bước 1: Ghi nhớ P ⇒ Q chỉ SAI duy nhất khi P Đúng mà Q Sai (T → F = F).',
              'Bước 2: Lập đủ 4 dòng chân trị (T,T), (T,F), (F,T), (F,F) cho cả 2 mệnh đề.',
              'Bước 3: Hai mệnh đề tương đương logic khi và chỉ khi 4/4 dòng chân trị trùng khớp hoàn toàn.',
            ]
      }
      liveBreakdown={
        isVenn ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[#4F46E5]">HỢP n(A ∪ B ∪ C)</div>
                <div className="font-mono text-lg font-extrabold tabular-nums text-[#4F46E5]">
                  {venn.unionTotal}
                </div>
              </div>
              <div className="studio-subtle p-2.5">
                <div className="text-[10px] font-mono text-[var(--accent)]">NGOÀI CẢ 3 TẬP</div>
                <div className="font-mono text-lg font-extrabold tabular-nums text-[var(--accent)]">
                  {venn.outside}
                </div>
              </div>
            </div>
            <div className="studio-subtle p-2.5 text-xs font-mono space-y-1 tabular-nums">
              <div>Chỉ 1 tập: A={venn.onlyA}, B={venn.onlyB}, C={venn.onlyC}</div>
              <div>Chỉ 2 tập: AB={venn.abOnly}, BC={venn.bcOnly}, CA={venn.caOnly}</div>
              <div>Cả 3 tập (ABC): <strong>{venn.abc}</strong></div>
            </div>
            {!venn.isValid && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-800 dark:text-rose-200 space-y-1">
                <div className="font-bold">Dữ liệu tập hợp chưa hợp lệ:</div>
                <ul className="list-disc pl-4 space-y-0.5">
                  {venn.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div
              className={`p-3 rounded-lg border text-xs font-bold ${
                logic.equivalent
                  ? 'bg-emerald-500/10 border-emerald-600/35 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/10 border-rose-600/35 text-rose-700 dark:text-rose-300'
              }`}
            >
              {logic.equivalent
                ? `● TƯƠNG ĐƯƠNG LOGIC: (P ⇒ Q) ≡ (${OP_LABELS[opB]})`
                : `▲ KHÔNG TƯƠNG ĐƯƠNG: Có dòng phản ví dụ làm lệch chân trị!`}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Quy tắc vàng TSA: Mệnh đề <strong>P ⇒ Q</strong> tương đương đúng với{' '}
              <strong>¬Q ⇒ ¬P</strong> (phản đảo) và <strong>¬P ∨ Q</strong>; tuyệt đối KHÔNG tương đương với mệnh đề đảo Q ⇒ P!
            </p>
          </div>
        )
      }
      trapWarning={
        isVenn
          ? 'Bẫy Venn TSA: Đọc thật kỹ cụm "chỉ học Toán và Lý" (= n(A∩B) − n(A∩B∩C)) khác hoàn toàn với "học Toán và Lý" (= n(A∩B)).'
          : 'Ngụy biện đảo ngược (Affirming the Consequent): "Nếu trời mưa thì đường ướt. Thấy đường ướt ⇒ kết luận trời mưa" là SAI LOGIC (có thể do xe rửa đường).'
      }
      microCheck={
        isVenn
          ? {
              question: 'Lớp có 40 HS, trong đó 25 HS thích Toán, 20 HS thích Lí, 10 HS thích cả hai. Có bao nhiêu HS KHÔNG thích môn nào?',
              options: ['5', '10', '15', '0'],
              correctIndex: 0,
              explanation: 'n(T∪L) = 25 + 20 − 10 = 35 ⇒ Số HS không thích môn nào = 40 − 35 = 5.',
            }
          : {
              question: 'Mệnh đề nào sau đây tương đương logic với "Nếu n chia hết cho 4 thì n là số chẵn"?',
              options: [
                'Nếu n là số chẵn thì n chia hết cho 4',
                'Nếu n không phải số chẵn thì n không chia hết cho 4',
                'Nếu n không chia hết cho 4 thì n là số lẻ',
                'n chia hết cho 4 và n là số lẻ',
              ],
              correctIndex: 1,
              explanation: 'Mệnh đề phản đảo (¬Q ⇒ ¬P): "Nếu n không chẵn thì n không chia hết cho 4" luôn tương đương logic với P ⇒ Q.',
            }
      }
    >
      {isVenn ? (
        <div className="space-y-4">
          <svg viewBox="0 0 460 250" className="w-full h-[245px] rounded-lg border border-[var(--border)] bg-[var(--bg-page)]">
            <rect x="14" y="14" width="432" height="222" rx="8" fill="none" stroke="var(--border)" strokeDasharray="4 4" />
            <text x="26" y="34" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-muted)">
              U = {totalU} • Ngoài = {venn.outside}
            </text>

            {/* 3 Circles */}
            <circle cx="195" cy="108" r="68" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="2" />
            <circle cx="265" cy="108" r="68" fill="#0D9488" fillOpacity="0.16" stroke="#0D9488" strokeWidth="2" />
            <circle cx="230" cy="164" r="68" fill="#C2410C" fillOpacity="0.16" stroke="#C2410C" strokeWidth="2" />

            {/* Labels */}
            <text x="142" y="66" fontSize="12" fontWeight="800" fill="#2563EB">A ({nA})</text>
            <text x="302" y="66" fontSize="12" fontWeight="800" fill="#0D9488">B ({nB})</text>
            <text x="312" y="218" fontSize="12" fontWeight="800" fill="#C2410C">C ({nC})</text>

            {/* Region Counts */}
            <text x="165" y="102" textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono" fontWeight="800" fill="var(--text-primary)">{venn.onlyA}</text>
            <text x="295" y="102" textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono" fontWeight="800" fill="var(--text-primary)">{venn.onlyB}</text>
            <text x="230" y="202" textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono" fontWeight="800" fill="var(--text-primary)">{venn.onlyC}</text>
            <text x="230" y="92" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">{venn.abOnly}</text>
            <text x="196" y="154" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">{venn.caOnly}</text>
            <text x="264" y="154" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--text-primary)">{venn.bcOnly}</text>
            <text x="230" y="132" textAnchor="middle" fontSize="14" fontFamily="JetBrains Mono" fontWeight="800" fill="#C2410C">{venn.abc}</text>
          </svg>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: 'Tổng U', val: totalU, set: setTotalU, min: 30, max: 100 },
              { label: 'n(A)', val: nA, set: setNA, min: 8, max: 40 },
              { label: 'n(B)', val: nB, set: setNB, min: 8, max: 40 },
              { label: 'n(A∩B∩C)', val: nABC, set: setNABC, min: 0, max: 6 },
            ].map((s, idx) => (
              <div key={idx} className="studio-subtle p-2.5 space-y-1">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span>{s.label}</span>
                  <span className="font-mono font-bold">{s.val}</span>
                </div>
                <input type="range" min={s.min} max={s.max} value={s.val} onChange={(e) => s.set(Number(e.target.value))} className="w-full studio-slider" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold">So sánh P ⇒ Q với:</span>
            <select
              value={opB}
              onChange={(e) => setOpB(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-xs font-mono font-bold"
            >
              {Object.entries(OP_LABELS)
                .filter(([k]) => k !== 'P_IMP_Q')
                .map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
            <table className="w-full text-xs font-mono text-center">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="py-2.5 px-3">P</th>
                  <th className="py-2.5 px-3">Q</th>
                  <th className="py-2.5 px-3 text-[#2563EB]">P ⇒ Q</th>
                  <th className="py-2.5 px-3 text-[var(--accent)]">{OP_LABELS[opB]}</th>
                  <th className="py-2.5 px-3">Khớp?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {logic.rows.map((r, i) => (
                  <tr key={i} className={!r.match ? 'bg-rose-500/10' : ''}>
                    <td className="py-2.5 px-3 font-bold">{r.p ? 'Đúng (T)' : 'Sai (F)'}</td>
                    <td className="py-2.5 px-3 font-bold">{r.q ? 'Đúng (T)' : 'Sai (F)'}</td>
                    <td className="py-2.5 px-3 font-bold text-[#2563EB]">{r.a ? 'T' : 'F'}</td>
                    <td className="py-2.5 px-3 font-bold text-[var(--accent)]">{r.b ? 'T' : 'F'}</td>
                    <td className="py-2.5 px-3 font-bold">
                      {r.match ? (
                        <span className="text-emerald-600 dark:text-emerald-400">✓ Khớp</span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400">✗ Lệch</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </LabShell>
  );
}
