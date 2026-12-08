import { useState } from 'react';
import { ArrowLeftRight, LineChart } from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';

const CONVERTERS = {
  temp: {
    label: 'Nhiệt độ (°C ↔ K)',
    units: ['°C', 'K'],
    convert: (val, from, to) => {
      if (from === to) return val;
      return from === '°C' ? val + 273.15 : val - 273.15;
    },
    tip: 'Trong phương trình trạng thái khí lí tưởng $pV = nRT$, $T$ luôn tính bằng Kelvin ($K = t^\\circ\\text{C} + 273$).',
  },
  pressure: {
    label: 'Áp suất (atm ↔ Pa ↔ mmHg)',
    units: ['atm', 'Pa', 'kPa', 'mmHg'],
    toSI: { atm: 101325, Pa: 1, kPa: 1000, mmHg: 101325 / 760 },
    convert: (val, from, to) => {
      const map = { atm: 101325, Pa: 1, kPa: 1000, mmHg: 101325 / 760 };
      return (val * map[from]) / map[to];
    },
    tip: '$1\\text{ atm} \\approx 1{,}013\\times 10^5\\text{ Pa} \\approx 760\\text{ mmHg}$.',
  },
  energy: {
    label: 'Năng lượng (eV ↔ MeV ↔ J)',
    units: ['eV', 'MeV', 'J'],
    convert: (val, from, to) => {
      const map = { eV: 1.602e-19, MeV: 1.602e-13, J: 1 };
      return (val * map[from]) / map[to];
    },
    tip: '$1\\text{ eV} = 1{,}602\\times 10^{-19}\\text{ J}$; $1\\text{ MeV} = 10^6\\text{ eV}$.',
  },
  wavelength: {
    label: 'Bước sóng (nm ↔ µm ↔ m)',
    units: ['nm', 'µm', 'm'],
    convert: (val, from, to) => {
      const map = { nm: 1e-9, 'µm': 1e-6, m: 1 };
      return (val * map[from]) / map[to];
    },
    tip: 'Ánh sáng nhìn thấy: $380\\text{ nm} \\to 760\\text{ nm}$. Luôn đổi về mét (m) khi tính $\\varepsilon = hc/\\lambda$.',
  },
};

const GRAPH_GUIDES = [
  { graph: '$x - t$', slope: 'Vận tốc tức thời $v$', area: 'Không có ý nghĩa vật lí trực tiếp' },
  { graph: '$v - t$', slope: 'Gia tốc tức thời $a$', area: 'Độ dịch chuyển $\\Delta x$ (hoặc quãng đường)' },
  { graph: '$F - x$', slope: 'Độ cứng $-k$ (lực kéo về)', area: 'Công cơ học $A = \\int F\\,dx$' },
  { graph: '$p - V$', slope: 'Tốc độ biến thiên áp suất', area: 'Công chất khí thực hiện $A = \\int p\\,dV$' },
];

export default function PhysicsUnitGraphTool() {
  const [cat, setCat] = useState('temp');
  const [value, setValue] = useState('27');
  const [fromUnit, setFromUnit] = useState('°C');
  const [toUnit, setToUnit] = useState('K');

  const current = CONVERTERS[cat];

  const handleCatChange = (newCat) => {
    setCat(newCat);
    setFromUnit(CONVERTERS[newCat].units[0]);
    setToUnit(CONVERTERS[newCat].units[1]);
    setValue('1');
  };

  const numVal = Number(value);
  const result = Number.isFinite(numVal)
    ? current.convert(numVal, fromUnit, toUnit)
    : NaN;

  const formattedResult = Number.isFinite(result)
    ? Math.abs(result) > 0 && (Math.abs(result) < 1e-3 || Math.abs(result) >= 1e6)
      ? result.toExponential(4)
      : Number(result.toFixed(4)).toString()
    : '—';

  return (
    <div className="space-y-5">
      {/* Category buttons */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(CONVERTERS).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => handleCatChange(key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              cat === key
                ? 'hsa-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Converter Box */}
      <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
        <div className="grid sm:grid-cols-11 gap-2.5 items-center">
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="sm:col-span-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white"
          />
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
          >
            {current.units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          <div className="sm:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setFromUnit(toUnit);
                setToUnit(fromUnit);
              }}
              className="p-2 rounded-xl bg-cyan-500/15 text-cyan-500 hover:bg-cyan-500/25 cursor-pointer"
              title="Đảo chiều"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <div className="sm:col-span-3 rounded-xl border border-cyan-500/40 bg-slate-900/5 dark:bg-slate-950/80 px-3 py-2 font-mono text-sm font-extrabold text-cyan-600 dark:text-cyan-300">
            {formattedResult}
          </div>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
          >
            {current.units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-300">
          <MathMarkdown content={current.tip} inline />
        </div>
      </div>

      {/* TSA Graph Slope & Area Table */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <LineChart className="w-4 h-4 text-cyan-400" /> Bảng đọc nhanh Độ dốc & Diện tích đồ thị (TSA)
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-3.5 py-2.5 font-bold">Đồ thị</th>
                <th className="px-3.5 py-2.5 font-bold">Ý nghĩa Độ dốc (Slope)</th>
                <th className="px-3.5 py-2.5 font-bold">Ý nghĩa Diện tích (Area)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/10">
              {GRAPH_GUIDES.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="px-3.5 py-2.5 font-mono font-bold text-cyan-600 dark:text-cyan-300">
                    <MathMarkdown content={row.graph} inline />
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200">
                    <MathMarkdown content={row.slope} inline />
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                    <MathMarkdown content={row.area} inline />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
