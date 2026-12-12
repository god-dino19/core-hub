import { useMemo, useState } from 'react';
import { FlaskConical } from 'lucide-react';

const MOLECULES = [
  { id: 'but1ene', formula: 'CH₂=CH–CH₂–CH₃', name: 'But-1-ene', cls: 'Alkene', cisTrans: false, reason: 'C1 mang 2 nguyên tử H giống nhau (=CH₂) nên KHÔNG có đồng phân hình học.' },
  { id: 'but2ene', formula: 'CH₃–CH=CH–CH₃', name: 'But-2-ene', cls: 'Alkene', cisTrans: true, reason: 'Cả 2 carbon nối đôi đều liên kết với 2 nhóm khác nhau (H và CH₃) ⇒ CÓ đồng phân cis–trans.' },
  { id: '2mbutane', formula: 'CH₃–CH(CH₃)–CH₂–CH₃', name: '2-methylbutane', cls: 'Alkane', cisTrans: false, reason: 'Mạch chính 4C (butane), nhánh methyl ở vị trí C2.' },
  { id: 'propan2ol', formula: 'CH₃–CH(OH)–CH₃', name: 'Propan-2-ol', cls: 'Alcohol bậc II', cisTrans: false, reason: 'Nhóm -OH gắn vào C số 2 của mạch chính 3C.' },
  { id: 'ethanoic', formula: 'CH₃–COOH', name: 'Ethanoic acid', cls: 'Carboxylic acid', cisTrans: false, reason: 'Mạch chính 2C (ethane) + đuôi -oic acid.' },
  { id: 'methylacet', formula: 'CH₃–COO–CH₃', name: 'Methyl ethanoate', cls: 'Ester', cisTrans: false, reason: 'Tên gốc alcohol (methyl) + tên gốc acid (ethanoate).' },
];

export default function ChemIsomerIupacLab() {
  const [molId, setMolId] = useState('but2ene');
  const cur = useMemo(() => MOLECULES.find((m) => m.id === molId) || MOLECULES[0], [molId]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-xs">
      <div className="lg:col-span-5 bento-card p-4 space-y-2">
        <div className="font-bold text-emerald-300 flex items-center gap-1.5">
          <FlaskConical className="w-3.5 h-3.5" /> Chọn cấu trúc hữu cơ
        </div>
        <div className="space-y-1.5">
          {MOLECULES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMolId(m.id)}
              className={`w-full px-3 py-2 rounded-xl text-left font-mono cursor-pointer ${
                molId === m.id
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                  : 'bg-slate-900/70 text-slate-300 border border-white/10'
              }`}
            >
              {m.formula}
            </button>
          ))}
        </div>
      </div>
      <div className="lg:col-span-7 bento-card p-5 space-y-3">
        <div className="text-[11px] font-mono uppercase text-cyan-400">{cur.cls}</div>
        <div className="text-xl font-extrabold text-white font-mono">{cur.formula}</div>
        <div className="p-3 rounded-xl bg-violet-500/15 border border-violet-500/30">
          <span className="text-slate-300">Tên thay thế IUPAC: </span>
          <strong className="text-base text-violet-200">{cur.name}</strong>
        </div>
        <div className={`p-3 rounded-xl border ${cur.cisTrans ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-slate-900/80 border-white/10 text-slate-300'}`}>
          <strong>Kiểm tra đồng phân hình học (cis–trans):</strong> {cur.reason}
        </div>
      </div>
    </div>
  );
}
