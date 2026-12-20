import { useState } from 'react';
import {
  Sparkles,
  RotateCcw,
  Maximize2,
  Minimize2,
  ListOrdered,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Zap,
  Activity,
} from 'lucide-react';
import { normalizeShortAnswer } from '../../utils/labEngines/logicDataEngine';
import MathMarkdown from '../MathMarkdown';

/**
 * Unified 3-Zone Pedagogical LabShell for all 16 CoreHub v2 Labs:
 * 1. Top Preset Strip ("Mẫu đề thực chiến (1 chạm)") + Reset / Step-by-Step Guide / Fullscreen Stage
 * 2. Center Interactive Stage (DPI-aware Canvas/SVG + controls)
 * 3. Right Pedagogical Panel (Live Formula Breakdown, HSA/TSA Trap Warning, 30s Adaptive Micro-Check)
 */
export default function LabShell({
  labId,
  presets = [],
  activePresetId,
  onSelectPreset,
  onReset,
  steps = [],
  liveBreakdown,
  trapWarning,
  microCheck,
  isMastered = false,
  onMarkMastered,
  stageToolbar = null,
  children,
}) {
  const [fullscreen, setFullscreen] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  // Micro-check local state keyed by activePresetId so switching presets offers a fresh check if preset-specific
  const checkKey = `${labId || 'lab'}:${activePresetId || 'default'}`;
  const [selectedChoice, setSelectedChoice] = useState({});
  const [shortInput, setShortInput] = useState({});
  const [checkedMap, setCheckedMap] = useState({});

  const curChoice = selectedChoice[checkKey];
  const curInput = shortInput[checkKey] ?? '';
  const isChecked = Boolean(checkedMap[checkKey]);

  const isCorrect = (() => {
    if (!microCheck || !isChecked) return false;
    if (microCheck.type === 'short') {
      const norm = normalizeShortAnswer(curInput);
      return (microCheck.accepted || []).some((a) => normalizeShortAnswer(a) === norm);
    }
    return curChoice === microCheck.correctIndex;
  })();

  const handleCheckMicro = () => {
    if (!microCheck) return;
    setCheckedMap((prev) => ({ ...prev, [checkKey]: true }));
    let passed = false;
    if (microCheck.type === 'short') {
      const norm = normalizeShortAnswer(curInput);
      passed = (microCheck.accepted || []).some((a) => normalizeShortAnswer(a) === norm);
    } else {
      passed = curChoice === microCheck.correctIndex;
    }
    if (passed && labId) {
      onMarkMastered?.(labId);
    }
  };

  const handleRetryMicro = () => {
    setCheckedMap((prev) => ({ ...prev, [checkKey]: false }));
    setSelectedChoice((prev) => {
      const next = { ...prev };
      delete next[checkKey];
      return next;
    });
    setShortInput((prev) => ({ ...prev, [checkKey]: '' }));
  };

  return (
    <div
      className={`space-y-4 ${
        fullscreen
          ? 'fixed inset-0 z-50 bg-[var(--bg-page)] p-4 sm:p-6 overflow-y-auto'
          : ''
      }`}
    >
      {/* ZONE 1: Top Preset Strip + Stage Actions */}
      <div className="studio-subtle p-3 sm:p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)] mr-1 shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            Mẫu đề thực chiến (1 chạm):
          </span>
          {presets.map((p) => {
            const active = p.id === activePresetId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPreset?.(p.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white border-transparent'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {isMastered && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Đã thực hành
            </span>
          )}
          {steps.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSteps((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition cursor-pointer ${
                showSteps
                  ? 'bg-[var(--text-primary)] text-[var(--bg-page)] border-transparent'
                  : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              Xem từng bước giải
            </button>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer"
              title="Đặt lại thông số mặc định"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đặt lại
            </button>
          )}
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer"
            title={fullscreen ? 'Thu nhỏ sân khấu' : 'Mở rộng sân khấu toàn màn hình'}
          >
            {fullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" /> Thu gọn
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" /> Toàn màn hình
              </>
            )}
          </button>
        </div>
      </div>

      {/* ZONE 2 & ZONE 3: Split Stage (Left/Center 65%) + Pedagogical Panel (Right 35%) */}
      <div className={`grid gap-4 items-start ${fullscreen ? 'lg:grid-cols-12' : 'lg:grid-cols-12'}`}>
        {/* Center Interactive Stage */}
        <div className="lg:col-span-8 space-y-3 min-w-0">
          {stageToolbar && <div className="flex flex-wrap items-center gap-2">{stageToolbar}</div>}

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3.5 sm:p-4 space-y-3.5 overflow-hidden">
            {children}
          </div>

          {showSteps && steps.length > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
                Lộ trình giải từng bước (HSA / TSA)
              </div>
              <ol className="space-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)] list-decimal pl-5">
                {steps.map((st, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {st}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Right Pedagogical Panel */}
        <aside className="lg:col-span-4 space-y-3.5 min-w-0">
          {/* 3A: Live Formula Breakdown */}
          {liveBreakdown && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
                <Activity className="w-3.5 h-3.5" />
                Phân tích trực tiếp
              </div>
              <div className="text-xs sm:text-[13px] text-[var(--text-secondary)] space-y-2">
                {liveBreakdown}
              </div>
            </div>
          )}

          {/* 3B: HSA/TSA Trap Warning */}
          {trapWarning && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Cảnh báo Bẫy HSA / TSA
              </div>
              <p className="text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
                {trapWarning}
              </p>
            </div>
          )}

          {/* 3C: 30-second Adaptive Micro-Check */}
          {microCheck && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
                  <Zap className="w-3.5 h-3.5" />
                  Kiểm nhanh 30 giây
                </span>
                {isChecked && isCorrect && (
                  <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    Đạt chuẩn ✓
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-[13px] font-semibold text-[var(--text-primary)] leading-relaxed">
                <MathMarkdown content={microCheck.question} inline />
              </p>

              {microCheck.type === 'short' ? (
                <input
                  type="text"
                  disabled={isChecked}
                  value={curInput}
                  onChange={(e) =>
                    setShortInput((prev) => ({ ...prev, [checkKey]: e.target.value }))
                  }
                  placeholder={microCheck.placeholder || 'Nhập đáp án (VD: 2.5)...'}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] font-mono text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              ) : (
                <div className="space-y-1.5">
                  {(microCheck.options || []).map((opt, idx) => {
                    const active = curChoice === idx;
                    let cls =
                      'border-[var(--border)] bg-[var(--bg-subtle)]/60 text-[var(--text-secondary)] hover:border-[var(--accent)]';
                    if (isChecked) {
                      if (idx === microCheck.correctIndex) {
                        cls =
                          'border-emerald-600 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold';
                      } else if (active) {
                        cls = 'border-rose-600 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                      }
                    } else if (active) {
                      cls = 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isChecked}
                        onClick={() =>
                          setSelectedChoice((prev) => ({ ...prev, [checkKey]: idx }))
                        }
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition cursor-pointer flex items-start gap-2 ${cls}`}
                      >
                        <span className="font-mono font-bold shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="min-w-0">
                          <MathMarkdown content={opt} inline />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-2">
                {!isChecked ? (
                  <button
                    type="button"
                    disabled={
                      microCheck.type === 'short'
                        ? !curInput.trim()
                        : typeof curChoice !== 'number'
                    }
                    onClick={handleCheckMicro}
                    className="btn-primary px-3.5 py-1.5 rounded-lg text-xs disabled:opacity-40 cursor-pointer"
                  >
                    Chấm ngay
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRetryMicro}
                    className="btn-secondary px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                  >
                    Thử lại
                  </button>
                )}
              </div>

              {isChecked && (
                <div
                  className={`rounded-lg p-2.5 text-xs flex items-start gap-2 border ${
                    isCorrect
                      ? 'bg-emerald-500/10 border-emerald-600/35 text-emerald-800 dark:text-emerald-200'
                      : 'bg-rose-500/10 border-rose-600/35 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <div className="leading-relaxed">
                    <strong>{isCorrect ? 'Chính xác! ' : 'Chưa đúng: '}</strong>
                    <MathMarkdown content={microCheck.explanation} inline />
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
