import { useState } from 'react';
import { BatteryCharging, Search } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

const ELECTRODES = [
  { id: 'Mg', label: 'Mg²⁺ / Mg', ox: 'Mg²⁺', red: 'Mg', e0: -2.36 },
  { id: 'Al', label: 'Al³⁺ / Al', ox: 'Al³⁺', red: 'Al', e0: -1.66 },
  { id: 'Zn', label: 'Zn²⁺ / Zn', ox: 'Zn²⁺', red: 'Zn', e0: -0.76 },
  { id: 'Fe', label: 'Fe²⁺ / Fe', ox: 'Fe²⁺', red: 'Fe', e0: -0.44 },
  { id: 'Ni', label: 'Ni²⁺ / Ni', ox: 'Ni²⁺', red: 'Ni', e0: -0.26 },
  { id: 'Sn', label: 'Sn²⁺ / Sn', ox: 'Sn²⁺', red: 'Sn', e0: -0.14 },
  { id: 'Pb', label: 'Pb²⁺ / Pb', ox: 'Pb²⁺', red: 'Pb', e0: -0.13 },
  { id: 'H', label: '2H⁺ / H₂', ox: '2H⁺', red: 'H₂', e0: 0.0 },
  { id: 'Cu', label: 'Cu²⁺ / Cu', ox: 'Cu²⁺', red: 'Cu', e0: 0.34 },
  { id: 'Fe3', label: 'Fe³⁺ / Fe²⁺', ox: 'Fe³⁺', red: 'Fe²⁺', e0: 0.77 },
  { id: 'Ag', label: 'Ag⁺ / Ag', ox: 'Ag⁺', red: 'Ag', e0: 0.80 },
];

const IR_PEAKS = [
  { group: 'Alcohol / Phenol (O–H)', wave: '3600 – 3200 cm⁻¹', shape: 'Tù, rộng (do liên kết hydrogen)' },
  { group: 'Carboxylic acid (O–H)', wave: '3300 – 2500 cm⁻¹', shape: 'Rất rộng, trùm lên vùng C–H' },
  { group: 'Aldehyde / Ketone / Ester / Acid (C=O)', wave: '1750 – 1680 cm⁻¹', shape: 'Mũi nhọn, cường độ mạnh' },
  { group: 'Aldehyde (C–H nhóm CHO)', wave: '2850 – 2700 cm⁻¹', shape: '2 mũi đặc trưng (cặp đôi Fermi)' },
  { group: 'Amine bậc 1 (N–H)', wave: '3500 – 3300 cm⁻¹', shape: '2 mũi nhọn nhỏ' },
  { group: 'Alkene (C=C)', wave: '1680 – 1600 cm⁻¹', shape: 'Cường độ trung bình' },
];

export default function ChemElectroIrTool() {
  const [pairA, setPairA] = useState('Zn');
  const [pairB, setPairB] = useState('Cu');
  const [irQuery, setIrQuery] = useState('');

  const elA = ELECTRODES.find((e) => e.id === pairA) || ELECTRODES[2];
  const elB = ELECTRODES.find((e) => e.id === pairB) || ELECTRODES[8];

  const same = elA.id === elB.id;
  const anode = elA.e0 <= elB.e0 ? elA : elB;
  const cathode = elA.e0 <= elB.e0 ? elB : elA;
  const ePin = (cathode.e0 - anode.e0).toFixed(2);

  const filteredIR = IR_PEAKS.filter(
    (p) =>
      p.group.toLowerCase().includes(irQuery.toLowerCase()) ||
      p.wave.toLowerCase().includes(irQuery.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Máy tính Pin điện */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
          <BatteryCharging className="w-4 h-4" /> Tính Sức điện động chuẩn $E^\circ_&#123;\text&#123;pin&#125;&#125;$
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Cặp oxi hóa – khử 1
            </label>
            <select
              value={pairA}
              onChange={(e) => setPairA(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
            >
              {ELECTRODES.map((el) => (
                <option key={el.id} value={el.id}>
                  {el.label} (E° = {el.e0 > 0 ? `+${el.e0}` : el.e0} V)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Cặp oxi hóa – khử 2
            </label>
            <select
              value={pairB}
              onChange={(e) => setPairB(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
            >
              {ELECTRODES.map((el) => (
                <option key={el.id} value={el.id}>
                  {el.label} (E° = {el.e0 > 0 ? `+${el.e0}` : el.e0} V)
                </option>
              ))}
            </select>
          </div>
        </div>

        {same ? (
          <div className="text-xs text-amber-500">Hãy chọn 2 cặp điện cực khác nhau để tạo pin Galvani.</div>
        ) : (
          <div className="rounded-xl bg-white/80 dark:bg-slate-950/75 border border-emerald-500/20 p-3.5 grid sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <div>
              <div className="text-slate-500 dark:text-slate-400 text-xs">Anode (−, bị oxi hóa)</div>
              <div className="font-mono font-bold text-rose-500 dark:text-rose-300">
                {anode.label} ({anode.e0} V)
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400 text-xs">Cathode (+, bị khử)</div>
              <div className="font-mono font-bold text-cyan-600 dark:text-cyan-300">
                {cathode.label} ({cathode.e0 > 0 ? `+${cathode.e0}` : cathode.e0} V)
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400 text-xs">Sức điện động chuẩn</div>
              <div className="font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-300">
                E°pin = {ePin} V
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tra cứu phổ IR */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Bảng tra cứu nhanh Phổ hồng ngoại (IR) — Thực nghiệm TSA
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={irQuery}
              onChange={(e) => setIrQuery(e.target.value)}
              placeholder="Lọc nhóm chức hoặc số sóng..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950/70 text-xs text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-2.5">
          {filteredIR.map((item, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-1"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">{item.group}</div>
              <div className="font-mono text-xs font-extrabold text-emerald-600 dark:text-emerald-300">
                {item.wave}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                <MathMarkdown content={item.shape} inline />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
