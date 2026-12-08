import { useState } from 'react';
import { FlaskConical, ArrowRight, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

const PATHWAYS = [
  {
    id: 'ester-chain',
    title: 'Chuỗi Ester – Alcohol – Acid (Hóa 12)',
    steps: [
      { node: 'CH₂=CH₂', reagent: '+ H₂O (H⁺, t°)' },
      { node: '[ ? ] (X)', reagent: '+ O₂ (men giấm)' },
      { node: 'CH₃COOH', reagent: '+ C₂H₅OH (H₂SO₄ đặc, t°)' },
      { node: '[ ? ] (Y)', reagent: '+ NaOH, t° (xà phòng hóa)' },
      { node: 'CH₃COONa + C₂H₅OH', reagent: null },
    ],
    blanks: [
      {
        label: 'Chất (X)',
        options: ['C₂H₅OH (Ethanol)', 'CH₃CHO', 'CH₃OH', 'C₂H₆'],
        correctIndex: 0,
      },
      {
        label: 'Chất (Y)',
        options: ['CH₃COOC₂H₅ (Ethyl acetate)', 'C₂H₅COOCH₃', 'HCOOC₂H₅', 'CH₃COOCH₃'],
        correctIndex: 0,
      },
    ],
    note: 'Ester hóa là phản ứng thuận nghịch (H₂SO₄ đặc vừa làm xúc tác vừa hút nước); xà phòng hóa trong kiềm là phản ứng 1 chiều.',
  },
  {
    id: 'hydrocarbon-chain',
    title: 'Chuỗi Hydrocarbon – Polymer (Hóa 11–12)',
    steps: [
      { node: 'CH₄', reagent: '1500°C, làm lạnh nhanh' },
      { node: '[ ? ] (X)', reagent: '+ H₂ (xt Lindlar / Pd/PbCO₃)' },
      { node: 'CH₂=CH₂', reagent: 'Trùng hợp (xt, t°, p)' },
      { node: '[ ? ] (Y)', reagent: null },
    ],
    blanks: [
      {
        label: 'Chất (X)',
        options: ['CH≡CH (Acetylene)', 'C₂H₆', 'C₆H₆', 'C₃H₆'],
        correctIndex: 0,
      },
      {
        label: 'Polymer (Y)',
        options: ['PE (-CH₂-CH₂-)ₙ', 'PVC', 'PP', 'PS'],
        correctIndex: 0,
      },
    ],
    note: 'Xúc tác Lindlar (Pd/PbCO₃) dừng phản ứng cộng H₂ ở nối đôi alkene, không cộng tiếp thành alkane!',
  },
];

export default function ChemOrganicPathway() {
  const [chainIdx, setChainIdx] = useState(0);
  const [picks, setPicks] = useState({});
  const [checked, setChecked] = useState(false);

  const chain = PATHWAYS[chainIdx];
  const allCorrect =
    checked && chain.blanks.every((b, i) => picks[i] === b.correctIndex);

  const handleSwitch = (idx) => {
    setChainIdx(idx);
    setPicks({});
    setChecked(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PATHWAYS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleSwitch(idx)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              chainIdx === idx
                ? 'prism-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" /> {p.title}
          </button>
        ))}
      </div>

      {/* Visual Flow */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          {chain.steps.map((st, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div
                className={`px-3 py-2 rounded-xl font-mono text-xs font-bold border ${
                  st.node.includes('[ ? ]')
                    ? 'border-violet-500 bg-violet-500/15 text-violet-600 dark:text-violet-300'
                    : 'border-slate-200 dark:border-white/15 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
                }`}
              >
                {st.node}
              </div>
              {st.reagent && (
                <div className="flex flex-col items-center px-1">
                  <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-300 whitespace-nowrap">
                    {st.reagent}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Blank selectors */}
      <div className="grid sm:grid-cols-2 gap-4">
        {chain.blanks.map((b, bIdx) => (
          <div
            key={bIdx}
            className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2.5"
          >
            <div className="text-xs font-bold text-violet-500 dark:text-violet-300">
              Chọn {b.label}:
            </div>
            <div className="grid gap-2">
              {b.options.map((opt, oIdx) => {
                const active = picks[bIdx] === oIdx;
                let cls = 'border-slate-200 dark:border-white/10 hover:border-violet-400';
                if (checked) {
                  if (oIdx === b.correctIndex) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500';
                  else if (active) cls = 'border-rose-500 bg-rose-500/15 text-rose-500';
                } else if (active) {
                  cls = 'border-violet-500 bg-violet-500/15 text-violet-500';
                }
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => !checked && setPicks((prev) => ({ ...prev, [bIdx]: oIdx }))}
                    className={`text-left px-3 py-2 rounded-xl border text-xs font-mono font-semibold transition cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setChecked(true)}
          disabled={Object.keys(picks).length < chain.blanks.length || checked}
          className="px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
        >
          Kiểm tra chuỗi chuyển hóa
        </button>
        <button
          type="button"
          onClick={() => {
            setPicks({});
            setChecked(false);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Làm lại
        </button>
      </div>

      {checked && (
        <div
          className={`rounded-xl p-3 text-xs sm:text-sm flex items-start gap-2 ${
            allCorrect
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {allCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
          <div>{chain.note}</div>
        </div>
      )}
    </div>
  );
}
