import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

const ELEMENTS = [
  { z: 1, sym: 'H', name: 'Hydrogen', period: 1, group: 'IA', r: 53, en: 2.20, type: 'Phi kim', oxide: 'H₂O' },
  { z: 3, sym: 'Li', name: 'Lithium', period: 2, group: 'IA', r: 167, en: 0.98, type: 'Kim loại kiềm', oxide: 'Li₂O' },
  { z: 4, sym: 'Be', name: 'Beryllium', period: 2, group: 'IIA', r: 112, en: 1.57, type: 'Kim loại kiềm thổ', oxide: 'BeO' },
  { z: 6, sym: 'C', name: 'Carbon', period: 2, group: 'IVA', r: 67, en: 2.55, type: 'Phi kim', oxide: 'CO₂' },
  { z: 7, sym: 'N', name: 'Nitrogen', period: 2, group: 'VA', r: 56, en: 3.04, type: 'Phi kim', oxide: 'N₂O₅' },
  { z: 8, sym: 'O', name: 'Oxygen', period: 2, group: 'VIA', r: 48, en: 3.44, type: 'Phi kim mạnh', oxide: 'OF₂' },
  { z: 9, sym: 'F', name: 'Fluorine', period: 2, group: 'VIIA', r: 42, en: 3.98, type: 'Phi kim mạnh nhất', oxide: '—' },
  { z: 11, sym: 'Na', name: 'Sodium', period: 3, group: 'IA', r: 190, en: 0.93, type: 'Kim loại kiềm', oxide: 'Na₂O' },
  { z: 12, sym: 'Mg', name: 'Magnesium', period: 3, group: 'IIA', r: 145, en: 1.31, type: 'Kim loại kiềm thổ', oxide: 'MgO' },
  { z: 13, sym: 'Al', name: 'Aluminium', period: 3, group: 'IIIA', r: 118, en: 1.61, type: 'Kim loại (lưỡng tính)', oxide: 'Al₂O₃' },
  { z: 14, sym: 'Si', name: 'Silicon', period: 3, group: 'IVA', r: 111, en: 1.90, type: 'Phi kim / Bán dẫn', oxide: 'SiO₂' },
  { z: 15, sym: 'P', name: 'Phosphorus', period: 3, group: 'VA', r: 98, en: 2.19, type: 'Phi kim', oxide: 'P₂O₅' },
  { z: 16, sym: 'S', name: 'Sulfur', period: 3, group: 'VIA', r: 88, en: 2.58, type: 'Phi kim', oxide: 'SO₃' },
  { z: 17, sym: 'Cl', name: 'Chlorine', period: 3, group: 'VIIA', r: 79, en: 3.16, type: 'Halogen', oxide: 'Cl₂O₇' },
  { z: 19, sym: 'K', name: 'Potassium', period: 4, group: 'IA', r: 243, en: 0.82, type: 'Kim loại kiềm', oxide: 'K₂O' },
  { z: 20, sym: 'Ca', name: 'Calcium', period: 4, group: 'IIA', r: 194, en: 1.00, type: 'Kim loại kiềm thổ', oxide: 'CaO' },
];

export default function ChemPeriodicTrends() {
  const [zA, setZA] = useState(11);
  const [zB, setZB] = useState(17);

  const elA = ELEMENTS.find((e) => e.z === zA) || ELEMENTS[0];
  const elB = ELEMENTS.find((e) => e.z === zB) || ELEMENTS[1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {ELEMENTS.map((el) => {
          const isA = el.z === zA;
          const isB = el.z === zB;
          return (
            <button
              key={el.z}
              type="button"
              onClick={() => {
                if (isA || isB) return;
                setZA(zB);
                setZB(el.z);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                isA
                  ? 'hsa-gradient text-white border-transparent'
                  : isB
                  ? 'tsa-gradient text-white border-transparent'
                  : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-violet-400'
              }`}
            >
              {el.z} {el.sym}
            </button>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {[
          { el: elA, label: 'Nguyên tố A', cls: 'border-cyan-500/40 bg-cyan-500/5', fill: '#06B6D4' },
          { el: elB, label: 'Nguyên tố B', cls: 'border-rose-500/40 bg-rose-500/5', fill: '#F43F5E' },
        ].map(({ el, label, cls, fill }) => (
          <div key={el.z} className={`rounded-2xl border p-4 space-y-3 ${cls}`}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase text-slate-500">{label}</span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-slate-900/10 dark:bg-white/10">
                Chu kì {el.period} • Nhóm {el.group}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 90 90" className="w-20 h-20 shrink-0">
                <circle
                  cx="45"
                  cy="45"
                  r={Math.max(10, (el.r / 250) * 38)}
                  fill={fill}
                  fillOpacity="0.25"
                  stroke={fill}
                  strokeWidth="2"
                />
                <text x="45" y="49" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="bold">
                  {el.sym}
                </text>
              </svg>
              <div className="space-y-1 text-xs">
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  {el.name} (Z = {el.z})
                </div>
                <div>Loại: <strong>{el.type}</strong></div>
                <div>Bán kính: <strong className="font-mono">{el.r} pm</strong></div>
                <div>Độ âm điện (χ): <strong className="font-mono">{el.en}</strong></div>
                <div>Oxide cao nhất: <strong className="font-mono">{el.oxide}</strong></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl p-3.5 border border-violet-500/30 bg-violet-500/10 text-xs sm:text-sm flex items-start gap-2.5 text-slate-700 dark:text-slate-200">
        <ArrowLeftRight className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
        <div>
          <strong>So sánh trực quan ({elA.sym} vs {elB.sym}):</strong>{' '}
          Bán kính {elA.r > elB.r ? `${elA.sym} > ${elB.sym}` : elA.r < elB.r ? `${elA.sym} < ${elB.sym}` : `${elA.sym} = ${elB.sym}`} ({elA.r} vs {elB.r} pm);{' '}
          Độ âm điện {elA.en > elB.en ? `${elA.sym} > ${elB.sym}` : `${elA.sym} < ${elB.sym}`} ({elA.en} vs {elB.en}) →{' '}
          {elA.en > elB.en ? `${elA.sym} hút electron mạnh hơn (tính phi kim mạnh hơn)` : `${elB.sym} hút electron mạnh hơn (tính phi kim mạnh hơn)`}.
        </div>
      </div>
    </div>
  );
}
