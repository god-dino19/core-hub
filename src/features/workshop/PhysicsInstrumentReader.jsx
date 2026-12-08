import { useState } from 'react';
import { Ruler, Gauge, CheckCircle2, XCircle, Shuffle } from 'lucide-react';

const VERNIER_CASES = [
  { mainMm: 14, vernierIdx: 6, step: 0.05, note: 'Thước kẹp ĐCNN 0.05 mm' },
  { mainMm: 23, vernierIdx: 12, step: 0.05, note: 'Thước kẹp ĐCNN 0.05 mm' },
  { mainMm: 8, vernierIdx: 17, step: 0.02, note: 'Thước kẹp ĐCNN 0.02 mm' },
];

const METER_CASES = [
  { maxScale: 3.0, ticks: 30, value: 1.4, unit: 'A', label: 'Ampe kế (thang 3 A, ĐCNN 0.1 A)' },
  { maxScale: 6.0, ticks: 30, value: 3.8, unit: 'V', label: 'Vôn kế (thang 6 V, ĐCNN 0.2 V)' },
  { maxScale: 15.0, ticks: 30, value: 9.5, unit: 'V', label: 'Vôn kế (thang 15 V, ĐCNN 0.5 V)' },
];

export default function PhysicsInstrumentReader() {
  const [tab, setTab] = useState('vernier'); // 'vernier' | 'meter'
  const [vIdx, setVIdx] = useState(0);
  const [mIdx, setMIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);

  const vCase = VERNIER_CASES[vIdx];
  const mCase = METER_CASES[mIdx];

  const expectedVal =
    tab === 'vernier'
      ? Number((vCase.mainMm + vCase.vernierIdx * vCase.step).toFixed(2))
      : mCase.value;
  const userNum = Number(String(answer).replace(',', '.'));
  const isCorrect = checked && Math.abs(userNum - expectedVal) < 0.005;

  const handleRandom = () => {
    setChecked(false);
    setAnswer('');
    if (tab === 'vernier') setVIdx((i) => (i + 1) % VERNIER_CASES.length);
    else setMIdx((i) => (i + 1) % METER_CASES.length);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('vernier');
              setChecked(false);
              setAnswer('');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              tab === 'vernier'
                ? 'hsa-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" /> Thước kẹp Vernier
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('meter');
              setChecked(false);
              setAnswer('');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              tab === 'meter'
                ? 'tsa-gradient text-white border-transparent'
                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" /> Ampe kế / Vôn kế kim
          </button>
        </div>

        <button
          type="button"
          onClick={handleRandom}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold hover:border-cyan-400 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" /> Đổi mẫu đo
        </button>
      </div>

      {tab === 'vernier' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
          <div className="text-xs font-mono font-bold text-cyan-500">
            {vCase.note} — Vạch 0 du xích nằm ngay sau vạch {vCase.mainMm} mm; vạch thứ{' '}
            {vCase.vernierIdx} của du xích trùng khít vạch thước chính.
          </div>
          <svg viewBox="0 0 360 110" className="w-full h-32 rounded-xl bg-slate-900 border border-white/10">
            {/* Main scale */}
            <rect x="10" y="16" width="340" height="32" fill="#1E293B" rx="4" />
            {Array.from({ length: 31 }, (_, mm) => {
              const x = 22 + mm * 10;
              const isMajor = mm % 5 === 0;
              return (
                <g key={mm}>
                  <line x1={x} y1={48} x2={x} y2={isMajor ? 28 : 37} stroke="#CBD5E1" strokeWidth={isMajor ? 1.5 : 1} />
                  {isMajor && (
                    <text x={x} y={24} textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">
                      {mm}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Vernier scale shifted by mainMm + fractional */}
            {(() => {
              const shiftX = 22 + (vCase.mainMm + vCase.vernierIdx * vCase.step) * 10;
              return (
                <g>
                  <rect x={shiftX - 8} y="52" width="170" height="32" fill="#0F172A" stroke="#06B6D4" rx="4" />
                  {Array.from({ length: 21 }, (_, idx) => {
                    const vx = shiftX + idx * 9.5;
                    const isMatch = idx === vCase.vernierIdx;
                    return (
                      <g key={idx}>
                        <line
                          x1={vx}
                          y1={52}
                          x2={vx}
                          y2={isMatch ? 72 : 63}
                          stroke={isMatch ? '#F43F5E' : '#38BDF8'}
                          strokeWidth={isMatch ? 2 : 1}
                        />
                        {idx % 5 === 0 && (
                          <text x={vx} y={79} textAnchor="middle" fill="#67E8F9" fontSize="7.5" fontFamily="monospace">
                            {idx}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  <circle cx={shiftX + vCase.vernierIdx * 9.5} cy={50} r="4" fill="#F43F5E" />
                </g>
              );
            })()}
          </svg>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
          <div className="text-xs font-mono font-bold text-rose-400">{mCase.label}</div>
          <svg viewBox="0 0 320 150" className="w-full h-40 rounded-xl bg-slate-900 border border-white/10">
            <path d="M 40 130 A 120 120 0 0 1 280 130" fill="none" stroke="#334155" strokeWidth="18" />
            {Array.from({ length: mCase.ticks + 1 }, (_, i) => {
              const frac = i / mCase.ticks;
              const angle = Math.PI - frac * Math.PI;
              const x1 = 160 + Math.cos(angle) * 108;
              const y1 = 130 - Math.sin(angle) * 108;
              const isMajor = i % 5 === 0;
              const x2 = 160 + Math.cos(angle) * (isMajor ? 92 : 100);
              const y2 = 130 - Math.sin(angle) * (isMajor ? 92 : 100);
              const tx = 160 + Math.cos(angle) * 78;
              const ty = 130 - Math.sin(angle) * 78;
              return (
                <g key={i}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E2E8F0" strokeWidth={isMajor ? 2 : 1} />
                  {isMajor && (
                    <text x={tx} y={ty + 3} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                      {(frac * mCase.maxScale).toFixed(1)}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Needle */}
            {(() => {
              const frac = mCase.value / mCase.maxScale;
              const angle = Math.PI - frac * Math.PI;
              const nx = 160 + Math.cos(angle) * 98;
              const ny = 130 - Math.sin(angle) * 98;
              return (
                <g>
                  <line x1="160" y1="130" x2={nx} y2={ny} stroke="#F43F5E" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="160" cy="130" r="7" fill="#EC4899" />
                </g>
              );
            })()}
          </svg>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={tab === 'vernier' ? 'Nhập kết quả (mm), vd: 14.30' : `Nhập giá trị (${mCase.unit})`}
          className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-cyan-500"
        />
        <button
          type="button"
          onClick={() => setChecked(true)}
          disabled={!answer.trim()}
          className="px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
        >
          Kiểm tra số đọc
        </button>
      </div>

      {checked && (
        <div
          className={`rounded-xl p-3 text-xs sm:text-sm flex items-start gap-2 ${
            isCorrect
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
          <div>
            <strong>Đáp án chuẩn: {expectedVal} {tab === 'vernier' ? 'mm' : mCase.unit}.</strong>{' '}
            {tab === 'vernier'
              ? `Công thức: ${vCase.mainMm} + ${vCase.vernierIdx} × ${vCase.step} = ${expectedVal} mm. Sai số dụng cụ thường lấy bằng ±${vCase.step / 2} mm hoặc ±${vCase.step} mm theo đề bài.`
              : `ĐCNN = ${mCase.maxScale / mCase.ticks} ${mCase.unit}; sai số dụng cụ thường lấy bằng nửa ĐCNN (±${(mCase.maxScale / mCase.ticks / 2).toFixed(2)} ${mCase.unit}).`}
          </div>
        </div>
      )}
    </div>
  );
}
