import { useState } from 'react';
import {
  Calculator,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Sparkles,
  Lightbulb,
  Columns2,
} from 'lucide-react';
import MathMarkdown from '../../components/MathMarkdown';
import { CASIO_CORE_COMPARISON, CASIO_MODULES } from './casioAcademyData';

function getKeycapStyle(label) {
  const upper = String(label).toUpperCase();
  if (upper.includes('SHIFT')) {
    return 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/50';
  }
  if (upper.includes('ALPHA') || upper.includes('VARIABLE')) {
    return 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/50';
  }
  if (upper.includes('MENU') || upper.includes('HOME') || upper.includes('SETTINGS')) {
    return 'bg-violet-500/20 text-violet-700 dark:text-violet-200 border-violet-500/50';
  }
  if (
    upper.includes('OPTN') ||
    upper.includes('CATALOG') ||
    upper.includes('TOOLS') ||
    upper.includes('FORMAT') ||
    upper.includes('S⇔D') ||
    upper.includes('STO') ||
    upper.includes('CALC')
  ) {
    return 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-200 border-cyan-500/50';
  }
  if (upper === '=' || upper === 'EXE' || upper === 'OK') {
    return 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 border-emerald-500/50';
  }
  return 'bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-white/20';
}

function KeySequence({ keys }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {keys.map((k, idx) => {
        if (k === '→') {
          return (
            <ArrowRight key={idx} className="w-3.5 h-3.5 text-slate-400 mx-0.5 shrink-0" />
          );
        }
        return (
          <span
            key={idx}
            className={`inline-flex items-center px-2 py-0.5 rounded-md border-b-2 border text-[11px] font-mono font-bold shadow-xs ${getKeycapStyle(
              k
            )}`}
          >
            [{k}]
          </span>
        );
      })}
    </div>
  );
}

export default function CasioMasterAcademy() {
  const [machineMode, setMachineMode] = useState('BOTH'); // 'BOTH' | '580' | '880'
  const [activeId, setActiveId] = useState(CASIO_MODULES[0].id);
  const [inputs, setInputs] = useState({});
  const [checkedMap, setCheckedMap] = useState({});
  const [showStepsMap, setShowStepsMap] = useState({});

  const activeMod = CASIO_MODULES.find((m) => m.id === activeId) || CASIO_MODULES[0];
  const userVal = inputs[activeMod.id] || '';
  const isChecked = Boolean(checkedMap[activeMod.id]);
  const isCorrect = activeMod.practice.accepted.some(
    (acc) => acc.trim().toLowerCase() === userVal.trim().replace(/\s+/g, '').toLowerCase()
  );

  const show580 = machineMode === 'BOTH' || machineMode === '580';
  const show880 = machineMode === 'BOTH' || machineMode === '880';

  return (
    <div className="space-y-6">
      {/* Top Bar: Machine Mode Switcher */}
      <div className="rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl prism-gradient text-white flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
              Học viện Bấm Máy Tính Thực Chiến HSA & TSA
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Chuyển đổi hoặc so sánh song song từng phím bấm giữa fx-580VN X và fx-880BTG.
            </div>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setMachineMode('BOTH')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
              machineMode === 'BOTH'
                ? 'prism-gradient text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" /> Song song 580 vs 880
          </button>
          <button
            type="button"
            onClick={() => setMachineMode('580')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              machineMode === '580'
                ? 'bg-cyan-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Casio fx-580VN X
          </button>
          <button
            type="button"
            onClick={() => setMachineMode('880')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              machineMode === '880'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Casio fx-880BTG
          </button>
        </div>
      </div>

      {/* Quick 8 Module Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {CASIO_MODULES.map((m) => {
          const active = m.id === activeMod.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveId(m.id)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                active
                  ? 'border-violet-500 bg-violet-500/15 ring-2 ring-violet-500/30'
                  : 'border-slate-200 dark:border-white/10 hover:border-violet-400/50'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono font-bold text-violet-600 dark:text-violet-300">
                <span>Chuyên đề {m.number}</span>
                {checkedMap[m.id] && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">
                {m.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Module Detail */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-slate-950/50 p-5 space-y-5">
        <div className="space-y-1.5">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
            {activeMod.badge}
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {activeMod.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {activeMod.summary}
          </p>
        </div>

        {/* Core Comparison Table on Module 01 */}
        {activeMod.id === 'casio-01' && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-900/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2.5 font-bold">Thao tác cốt lõi</th>
                  {show580 && <th className="px-3 py-2.5 font-bold text-cyan-600 dark:text-cyan-300">Casio fx-580VN X</th>}
                  {show880 && <th className="px-3 py-2.5 font-bold text-rose-600 dark:text-rose-300">Casio fx-880BTG</th>}
                  <th className="px-3 py-2.5 font-bold">Lưu ý thực chiến</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                {CASIO_CORE_COMPARISON.map((row, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                      {row.feature}
                    </td>
                    {show580 && (
                      <td className="px-3 py-2.5">
                        <KeySequence keys={row.keys580} />
                      </td>
                    )}
                    {show880 && (
                      <td className="px-3 py-2.5">
                        <KeySequence keys={row.keys880} />
                      </td>
                    )}
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Keystroke Workflows */}
        <div className="space-y-3">
          {activeMod.workflows.map((wf, idx) => (
            <div key={idx} className="space-y-2">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-500" /> {wf.label}
              </div>
              <div className={`grid gap-3 ${machineMode === 'BOTH' ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
                {show580 && (
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-3.5 space-y-2">
                    <div className="text-[11px] font-mono font-bold uppercase text-cyan-600 dark:text-cyan-300">
                      [Casio fx-580VN X]
                    </div>
                    <KeySequence keys={wf.keys580} />
                  </div>
                )}
                {show880 && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5 space-y-2">
                    <div className="text-[11px] font-mono font-bold uppercase text-rose-600 dark:text-rose-300">
                      [Casio fx-880BTG]
                    </div>
                    <KeySequence keys={wf.keys880} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Tips */}
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300 flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4" /> Kinh nghiệm phòng máy ăn điểm nhanh
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
            {activeMod.tips.map((tip, i) => (
              <li key={i}>
                <MathMarkdown content={tip} inline />
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Practice */}
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
            Thực hành bấm máy & Kiểm chứng từng bước
          </div>
          <div className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
            <MathMarkdown content={activeMod.practice.prompt} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={userVal}
              onChange={(e) => {
                setInputs((prev) => ({ ...prev, [activeMod.id]: e.target.value }));
                setCheckedMap((prev) => ({ ...prev, [activeMod.id]: false }));
              }}
              placeholder={activeMod.practice.placeholder}
              className="w-full sm:w-56 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950/80 px-3.5 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              disabled={!userVal.trim()}
              onClick={() => setCheckedMap((prev) => ({ ...prev, [activeMod.id]: true }))}
              className="px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              Kiểm chứng đáp số
            </button>
            <button
              type="button"
              onClick={() =>
                setShowStepsMap((prev) => ({ ...prev, [activeMod.id]: !prev[activeMod.id] }))
              }
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              {showStepsMap[activeMod.id] ? 'Ẩn chuỗi phím' : 'Xem chuỗi phím chuẩn'}
            </button>
          </div>

          {showStepsMap[activeMod.id] && (
            <div className={`grid gap-3 pt-1 ${machineMode === 'BOTH' ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
              {show580 && (
                <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 border border-cyan-500/30 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-cyan-600 dark:text-cyan-300">
                    Chuỗi phím fx-580VN X:
                  </div>
                  <KeySequence keys={activeMod.practice.steps580} />
                </div>
              )}
              {show880 && (
                <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 border border-rose-500/30 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-300">
                    Chuỗi phím fx-880BTG:
                  </div>
                  <KeySequence keys={activeMod.practice.steps880} />
                </div>
              )}
            </div>
          )}

          {isChecked && (
            <div
              className={`rounded-xl p-3 text-xs flex items-start gap-2 border ${
                isCorrect
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-200'
                  : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-200'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div>
                <span className="font-bold mr-1">
                  {isCorrect ? 'Chính xác!' : `Chưa khớp (Đáp số: ${activeMod.practice.accepted[0]}):`}
                </span>
                <MathMarkdown content={activeMod.practice.explanation} inline />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
