import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Timer,
  CheckCircle2,
  XCircle,
  BookOpen,
  FlaskConical,
  BookmarkPlus,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Flame,
  AlertTriangle,
  Lightbulb,
  ArrowLeftRight,
} from 'lucide-react';
import {
  PROBLEM_SIGNALS,
  SIGNAL_SUBJECT_LABELS,
  SIGNAL_SUBJECT_TO_APP,
  findHighlightSpans,
  stripVietnameseDiacritics,
} from '../../utils/problemSignalMatcher';
import { SUBJECT_ACCENT_HEX } from '../../data/subjects';

const SESSION_SIZE = 10;
const ROUND_SECONDS = 15;
const SUBJECT_KEYS = ['toan', 'ly', 'hoa', 'van', 'tsa', 'su'];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Pick 3 plausible same-subject distractors, prioritizing signals overlapping topic or confusionPair.
 */
function buildOptionsForSignal(target) {
  const sameSubject = PROBLEM_SIGNALS.filter(
    (s) => s.subject === target.subject && s.id !== target.id
  );
  const confNorm = stripVietnameseDiacritics(target.confusionPair || '');
  const topicNorm = stripVietnameseDiacritics(target.topic || '');
  const confWords = confNorm
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);

  const scored = sameSubject.map((cand) => {
    const cBlob = stripVietnameseDiacritics(`${cand.topic} ${cand.problemType}`);
    let score = Math.random() * 2;
    if (stripVietnameseDiacritics(cand.topic) === topicNorm) score += 8;
    for (const w of confWords) {
      if (cBlob.includes(w)) score += 3;
    }
    return { cand, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const distractors = scored.slice(0, 3).map((x) => x.cand);
  return shuffle([target, ...distractors]);
}

function createSessionDeck(subject) {
  const pool =
    subject === 'all'
      ? PROBLEM_SIGNALS
      : PROBLEM_SIGNALS.filter((s) => s.subject === subject);
  const picked = shuffle(pool).slice(0, Math.min(SESSION_SIZE, pool.length));
  return picked.map((sig) => ({
    signal: sig,
    options: buildOptionsForSignal(sig),
  }));
}

function renderStemWithHighlights(text, phrases) {
  const spans = findHighlightSpans(
    text,
    (phrases || []).map((phrase) => ({ phrase }))
  );
  if (spans.length === 0) return text;
  const out = [];
  let cursor = 0;
  spans.forEach((sp, i) => {
    if (sp.start > cursor) out.push(<span key={`t-${i}`}>{text.slice(cursor, sp.start)}</span>);
    out.push(
      <mark
        key={`m-${i}`}
        className="rounded-sm px-1 py-0.5 font-bold bg-amber-300/60 dark:bg-amber-500/35 text-[var(--text-primary)] border-b-2 border-amber-500"
      >
        {text.slice(sp.start, sp.end)}
      </mark>
    );
    cursor = sp.end;
  });
  if (cursor < text.length) out.push(<span key="e">{text.slice(cursor)}</span>);
  return out;
}

export default function SignalClassifierDrill({
  initialSubject = 'all',
  onOpenLesson,
  onOpenLab,
  onRecordError,
  onAddMistake,
  onBackToHub,
}) {
  const [subject, setSubject] = useState(
    SUBJECT_KEYS.includes(initialSubject) ? initialSubject : 'all'
  );
  const [deck, setDeck] = useState(() =>
    createSessionDeck(SUBJECT_KEYS.includes(initialSubject) ? initialSubject : 'all')
  );
  const [idx, setIdx] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(ROUND_SECONDS * 1000);
  const [selectedId, setSelectedId] = useState(null);
  const [timedOut, setTimedOut] = useState(false);
  const [results, setResults] = useState([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [savedMistakeIds, setSavedMistakeIds] = useState({});
  const roundStartRef = useRef(0);

  const isDone = idx >= deck.length;
  const current = !isDone ? deck[idx] : null;
  const revealed = selectedId !== null || timedOut;

  const commitAnswer = useCallback(
    (pickedId, isTimeout) => {
      if (!current || selectedId !== null || timedOut) return;
      const sig = current.signal;
      const elapsedSec = Math.min(
        ROUND_SECONDS,
        Math.max(0.2, Math.round(((Date.now() - roundStartRef.current) / 1000) * 10) / 10)
      );
      const isCorrect = !isTimeout && pickedId === sig.id;
      setSelectedId(pickedId || '__timeout__');
      setTimedOut(isTimeout);

      setResults((prev) => [
        ...prev,
        { signalId: sig.id, isCorrect, isTimeout, elapsedSec },
      ]);

      if (isCorrect) {
        setStreak((s) => {
          const next = s + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
      } else {
        setStreak(0);
        onRecordError?.({
          questionId: `signal-drill:${sig.id}`,
          lessonId: sig.linkedLessonId,
          subjectId: SIGNAL_SUBJECT_TO_APP[sig.subject] || 'toan',
          source: 'exam',
          timeSpentSec: Math.round(elapsedSec),
          linkedLabId: sig.linkedLabId || undefined,
          linkedLabPreset: sig.linkedLabPreset || undefined,
        });
      }
    },
    [current, selectedId, timedOut, onRecordError]
  );

  // 15-second countdown timer
  useEffect(() => {
    if (isDone || revealed) return undefined;
    roundStartRef.current = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - roundStartRef.current;
      const rem = Math.max(0, ROUND_SECONDS * 1000 - elapsed);
      setTimeLeftMs(rem);
      if (rem === 0) {
        clearInterval(interval);
        commitAnswer(null, true);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [idx, deck, isDone, revealed, commitAnswer]);

  const restartWithSubject = (nextSubj) => {
    setSubject(nextSubj);
    setDeck(createSessionDeck(nextSubj));
    setIdx(0);
    setSelectedId(null);
    setTimedOut(false);
    setResults([]);
    setStreak(0);
    setBestStreak(0);
    setSavedMistakeIds({});
    setTimeLeftMs(ROUND_SECONDS * 1000);
  };

  const handleNext = () => {
    setSelectedId(null);
    setTimedOut(false);
    setTimeLeftMs(ROUND_SECONDS * 1000);
    setIdx((i) => i + 1);
  };

  const stats = useMemo(() => {
    const correctCount = results.filter((r) => r.isCorrect).length;
    const avgSec =
      results.length > 0
        ? (results.reduce((sum, r) => sum + r.elapsedSec, 0) / results.length).toFixed(1)
        : '0.0';
    return { correctCount, avgSec };
  }, [results]);

  const timerPct = Math.max(0, Math.min(100, (timeLeftMs / (ROUND_SECONDS * 1000)) * 100));
  const timerColor =
    timerPct > 50 ? 'bg-emerald-500' : timerPct > 25 ? 'bg-amber-500' : 'bg-rose-500';

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <section className="studio-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
              <Timer className="w-3.5 h-3.5" /> Speed Classifier • 15 giây / câu
            </div>
            <h2 className="text-xl font-display font-extrabold text-[var(--text-primary)]">
              Luyện Bắt Dạng Bài Cấp Tốc
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onBackToHub && (
              <button
                type="button"
                onClick={onBackToHub}
                className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Kho Từ khóa
              </button>
            )}
            <button
              type="button"
              onClick={() => restartWithSubject(subject)}
              className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Bộ đề mới
            </button>
          </div>
        </div>

        {/* Subject filter */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => restartWithSubject('all')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
              subject === 'all'
                ? 'bg-[var(--accent)] text-white border-transparent'
                : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            Tất cả 6 môn
          </button>
          {SUBJECT_KEYS.map((sk) => {
            const active = subject === sk;
            return (
              <button
                key={sk}
                type="button"
                onClick={() => restartWithSubject(sk)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                  active
                    ? 'bg-[var(--accent)] text-white border-transparent'
                    : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {SIGNAL_SUBJECT_LABELS[sk]}
              </button>
            );
          })}
        </div>
      </section>

      {isDone ? (
        <section className="studio-card p-6 sm:p-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] font-mono text-xs font-bold">
            Hoàn thành phiên {deck.length} câu
          </div>
          <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-[var(--text-primary)] tabular-nums">
            {stats.correctCount}/{deck.length} đúng ({Math.round((stats.correctCount / deck.length) * 100)}%)
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-mono tabular-nums text-[var(--text-secondary)]">
            <div>
              Tốc độ TB: <strong className="text-[var(--text-primary)]">{stats.avgSec}s/câu</strong>
            </div>
            <div className="inline-flex items-center gap-1">
              <Flame className="w-4 h-4 text-amber-500" /> Chuỗi đúng tốt nhất:{' '}
              <strong className="text-[var(--text-primary)]">{bestStreak}</strong>
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
            Mọi câu nhận diện sai hoặc hết giờ đã được tự động ghi vào <strong>Trạm vá lỗ hổng</strong> (trong Đấu trường) để bạn ôn lại theo lịch ngắt quãng.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => restartWithSubject(subject)}
              className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Luyện lượt mới
            </button>
            {onBackToHub && (
              <button
                type="button"
                onClick={onBackToHub}
                className="btn-secondary px-5 py-2.5 rounded-lg text-xs font-bold cursor-pointer"
              >
                Quay lại Kho Từ khóa
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="studio-card p-5 sm:p-6 space-y-5">
          {/* Status + Timer Bar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[var(--text-primary)]">
                  Câu {idx + 1}/{deck.length}
                </span>
                <span
                  className="px-2 py-0.5 rounded text-white font-bold"
                  style={{
                    backgroundColor:
                      SUBJECT_ACCENT_HEX[SIGNAL_SUBJECT_TO_APP[current.signal.subject]] || '#4F46E5',
                  }}
                >
                  {SIGNAL_SUBJECT_LABELS[current.signal.subject]}
                </span>
                <span className="px-2 py-0.5 rounded border border-[var(--border)] text-[var(--text-muted)]">
                  {current.signal.tier}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                  <Flame className="w-3.5 h-3.5" /> {streak}
                </span>
                <span className="font-bold text-[var(--text-primary)]">
                  Đúng {stats.correctCount}/{results.length}
                </span>
                <span
                  className={`font-bold ${
                    timerPct <= 25 ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {(timeLeftMs / 1000).toFixed(1)}s
                </span>
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${timerColor}`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>

          {/* Prompt Stem */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 sm:p-5 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-bold">
              Nhìn nhanh đề bài — đây là DẠNG BÀI nào?
            </div>
            <p className="text-base sm:text-lg font-semibold text-[var(--text-primary)] leading-relaxed">
              {revealed
                ? renderStemWithHighlights(current.signal.exampleStem, current.signal.signalPhrases)
                : current.signal.exampleStem}
            </p>
          </div>

          {/* 4 Same-Subject Distractors */}
          <div className="grid sm:grid-cols-2 gap-3">
            {current.options.map((opt, oIdx) => {
              const isTarget = opt.id === current.signal.id;
              const isPicked = selectedId === opt.id;
              let cls =
                'border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-primary)]';
              if (revealed) {
                if (isTarget) {
                  cls =
                    'border-emerald-600 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200';
                } else if (isPicked) {
                  cls = 'border-rose-600 bg-rose-500/15 text-rose-900 dark:text-rose-200';
                } else {
                  cls = 'border-[var(--border)] bg-[var(--bg-subtle)]/50 text-[var(--text-muted)] opacity-70';
                }
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={revealed}
                  onClick={() => commitAnswer(opt.id, false)}
                  className={`text-left p-3.5 rounded-xl border text-sm font-semibold transition flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="font-mono text-xs font-bold opacity-80 mt-0.5 shrink-0">
                    {String.fromCharCode(65 + oIdx)}.
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div>{opt.problemType}</div>
                    <div className="text-[11px] font-mono opacity-75">{opt.topic}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Instant Feedback */}
          {revealed && (
            <div className="space-y-3 pt-2 border-t border-[var(--border)]">
              <div
                className={`rounded-lg p-3.5 border flex items-start gap-2.5 text-xs sm:text-sm ${
                  selectedId === current.signal.id
                    ? 'bg-emerald-500/10 border-emerald-600/35 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-500/10 border-rose-600/35 text-rose-800 dark:text-rose-200'
                }`}
              >
                {selectedId === current.signal.id ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="font-bold">
                    {selectedId === current.signal.id
                      ? 'Bắt dạng chuẩn xác!'
                      : timedOut
                        ? 'Hết 15 giây! Đã ghi vào Trạm vá lỗ hổng.'
                        : 'Bắt nhầm dạng — Đã ghi vào Trạm vá lỗ hổng.'}
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span>Từ khóa nhận diện:</span>
                    {current.signal.signalPhrases.map((p) => (
                      <span
                        key={p}
                        className="px-1.5 py-0.5 rounded bg-amber-300/45 dark:bg-amber-500/30 font-semibold text-[var(--text-primary)]"
                      >
                        &ldquo;{p}&rdquo;
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg bg-sky-500/10 border border-sky-500/25 p-3 space-y-1">
                  <div className="font-mono font-bold text-[10px] uppercase text-sky-700 dark:text-sky-300 inline-flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5" /> Bước 1 (5–10s)
                  </div>
                  <p className="text-[var(--text-primary)] leading-relaxed">{current.signal.firstMove}</p>
                </div>
                <div className="rounded-lg bg-indigo-500/10 border border-indigo-500/25 p-3 space-y-1">
                  <div className="font-mono font-bold text-[10px] uppercase text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
                    <ArrowLeftRight className="w-3.5 h-3.5" /> Dễ nhầm với
                  </div>
                  <p className="text-[var(--text-secondary)] leading-relaxed">{current.signal.confusionPair}</p>
                </div>
                <div className="rounded-lg bg-amber-500/10 border border-amber-500/35 p-3 space-y-1">
                  <div className="font-mono font-bold text-[10px] uppercase text-amber-800 dark:text-amber-300 inline-flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Bẫy kinh điển
                  </div>
                  <p className="text-amber-900 dark:text-amber-200 leading-relaxed">{current.signal.trapWarning}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {onOpenLesson && (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(current.signal.linkedLessonId)}
                      className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#0284C7] dark:text-sky-300" />
                      Mở Bài học
                    </button>
                  )}
                  {onOpenLab && current.signal.linkedLabId && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLab(current.signal.linkedLabId, current.signal.linkedLabPreset || null)
                      }
                      className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                    >
                      <FlaskConical className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                      Mở Lab
                    </button>
                  )}
                  {selectedId !== current.signal.id && onAddMistake && (
                    <button
                      type="button"
                      disabled={Boolean(savedMistakeIds[current.signal.id])}
                      onClick={() => {
                        onAddMistake({
                          subject: SIGNAL_SUBJECT_TO_APP[current.signal.subject] || 'toan',
                          problemName: `Bắt dạng đề: ${current.signal.problemType}`,
                          reason: 'Nhầm tín hiệu nhận diện đề',
                          keyTakeaway: `${current.signal.firstMove} | Bẫy: ${current.signal.trapWarning}`,
                        });
                        setSavedMistakeIds((prev) => ({ ...prev, [current.signal.id]: true }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      {savedMistakeIds[current.signal.id] ? 'Đã lưu Sổ tay' : 'Lưu vào Sổ tay'}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                >
                  {idx + 1 < deck.length ? 'Câu tiếp theo' : 'Xem tổng kết'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
