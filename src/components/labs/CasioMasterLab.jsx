import { useState } from 'react';
import { Calculator } from 'lucide-react';
import LabShell from './LabShell';
import MathMarkdown from '../MathMarkdown';
import { CASIO_CORE_COMPARISON, CASIO_MODULES } from '../../features/workshop/casioAcademyData';

const PRESETS = [
  { id: 'casio-02', label: 'TABLE Quét 45 dòng' },
  { id: 'casio-03', label: 'SOLVE & Giới hạn' },
  { id: 'casio-04', label: 'Tích phân & Ẩn a, b' },
  { id: 'casio-05', label: 'Vectơ Oxyz 3D' },
  { id: 'casio-06', label: 'Thống kê Freq: ON' },
];

function KeycapRow({ keys = [], accent = false }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {keys.map((k, idx) => (
        <kbd
          key={`${k}-${idx}`}
          className={`px-2 py-1 rounded-md border text-[11px] font-mono font-bold shadow-xs ${
            accent
              ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          {k}
        </kbd>
      ))}
    </div>
  );
}

export default function CasioMasterLab({
  initialPreset = 'casio-02',
  isMastered = false,
  onMarkMastered,
}) {
  const validPreset = CASIO_MODULES.some((m) => m.id === initialPreset)
    ? initialPreset
    : 'casio-02';
  const [moduleId, setModuleId] = useState(validPreset);
  const [modelMode, setModelMode] = useState('BOTH'); // '880' | '580' | 'BOTH'

  const mod = CASIO_MODULES.find((m) => m.id === moduleId) || CASIO_MODULES[1];

  return (
    <LabShell
      labId="casio-master"
      presets={PRESETS}
      activePresetId={moduleId}
      onSelectPreset={setModuleId}
      onReset={() => {
        setModuleId('casio-02');
        setModelMode('BOTH');
      }}
      isMastered={isMastered}
      onMarkMastered={onMarkMastered}
      steps={mod.tips.map((t) => t.replace(/\*\*/g, ''))}
      liveBreakdown={
        <div className="space-y-2.5">
          <div className="font-bold text-[var(--text-primary)]">
            Chuyên đề {mod.number}: {mod.title}
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{mod.summary}</p>

          <div className="space-y-2 pt-1">
            <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
              Đối chiếu phím nhanh 580 ↔ 880
            </div>
            {CASIO_CORE_COMPARISON.slice(0, 3).map((row, idx) => (
              <div key={idx} className="studio-subtle p-2 space-y-1">
                <div className="text-[11px] font-semibold text-[var(--text-primary)]">{row.feature}</div>
                <div className="flex flex-wrap gap-2 text-[10px] font-mono text-[var(--text-muted)]">
                  <span>580: {row.keys580.join(' ')}</span>
                  <span>•</span>
                  <span className="text-[var(--accent)]">880: {row.keys880.join(' ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      }
      trapWarning="5 lỗi bấm máy chết người: (1) Quên chuyển Radian khi bấm tích phân/đạo hàm lượng giác; (2) Làm tròn trung gian quá sớm; (3) Quên bật Frequency: ON; (4) Step trong TABLE quá lớn bỏ qua cực trị; (5) Dùng SOLVE khi PT có mẫu số triệt tiêu."
      microCheck={{
        type: 'short',
        question: mod.practice.prompt.replace(/\$[^$]+\$/g, (m) => m.replaceAll('$', '')),
        accepted: mod.practice.accepted,
        placeholder: mod.practice.placeholder,
        explanation: mod.practice.explanation.replaceAll('$', ''),
      }}
      stageToolbar={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex flex-wrap gap-1.5">
            {CASIO_MODULES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModuleId(m.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold border cursor-pointer ${
                  m.id === moduleId
                    ? 'bg-[var(--text-primary)] text-[var(--bg-page)] border-transparent'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                #{m.number}
              </button>
            ))}
          </div>
          <div className="inline-flex p-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]">
            {[
              { id: 'BOTH', label: 'Song song' },
              { id: '880', label: 'fx-880BTG' },
              { id: '580', label: 'fx-580VN X' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setModelMode(opt.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                  modelMode === opt.id
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
          <Calculator className="w-4 h-4 text-[var(--accent)]" />
          <span>{mod.title}</span>
        </div>

        {/* Keycap Sequence Simulator */}
        <div className={`grid gap-3 ${modelMode === 'BOTH' ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
          {(modelMode === 'BOTH' || modelMode === '880') && (
            <div className="studio-subtle p-4 space-y-2.5" style={{ borderLeftWidth: '3px', borderLeftColor: '#C2410C' }}>
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                CASIO fx-880BTG (Chính quy 2027)
              </div>
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {mod.workflows[0]?.label}
              </div>
              <KeycapRow keys={mod.workflows[0]?.keys880} accent />
              <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
                  Tổ hợp phím bài thực hành mẫu
                </div>
                <KeycapRow keys={mod.practice.steps880} />
              </div>
            </div>
          )}

          {(modelMode === 'BOTH' || modelMode === '580') && (
            <div className="studio-subtle p-4 space-y-2.5" style={{ borderLeftWidth: '3px', borderLeftColor: '#2563EB' }}>
              <div className="text-xs font-mono font-bold text-[#2563EB]">
                CASIO fx-580VN X (Kinh điển)
              </div>
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {mod.workflows[0]?.label}
              </div>
              <KeycapRow keys={mod.workflows[0]?.keys580} />
              <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
                  Tổ hợp phím bài thực hành mẫu
                </div>
                <KeycapRow keys={mod.practice.steps580} />
              </div>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-page)] p-3.5 space-y-1.5">
          <div className="text-[11px] font-mono font-bold uppercase text-[var(--text-muted)]">
            Kỹ thuật phòng thi cần nhớ
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-4">
            {mod.tips.map((tip, idx) => (
              <li key={idx}>
                <MathMarkdown content={tip} inline />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LabShell>
  );
}
