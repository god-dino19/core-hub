import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Sparkles,
  BookOpen,
  FlaskConical,
  AlertTriangle,
  Lightbulb,
  Timer,
  X,
  ArrowLeftRight,
  Sigma,
} from 'lucide-react';
import {
  SIGNAL_SUBJECT_LABELS,
  SIGNAL_SUBJECT_TO_APP,
  searchProblemSignals,
  getSignalCountsBySubject,
  findHighlightSpans,
  stripVietnameseDiacritics,
} from '../../utils/problemSignalMatcher';
import { SUBJECT_ACCENT_HEX } from '../../data/subjects';

const SAMPLE_QUERIES = [
  'co dung 2 nghiem',
  'dang nhiet',
  'diem tuong duong',
  'tang them diem phan tram',
  'phan dao',
  'ngoai tru',
  'nguyen nhan sau xa',
];

const SUBJECT_KEYS = ['toan', 'ly', 'hoa', 'van', 'tsa', 'su'];
const TIER_OPTIONS = ['all', 'M1', 'M2', 'M3'];
const EXAM_OPTIONS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'HSA', label: 'HSA' },
  { id: 'TSA', label: 'TSA' },
  { id: 'Cả hai', label: 'Cả hai' },
];

function renderMarkedStem(text, phrases) {
  const spans = findHighlightSpans(
    text,
    (phrases || []).map((phrase) => ({ phrase }))
  );
  if (spans.length === 0) return text;
  const parts = [];
  let cursor = 0;
  spans.forEach((sp, i) => {
    if (sp.start > cursor) parts.push(<span key={`t-${i}`}>{text.slice(cursor, sp.start)}</span>);
    parts.push(
      <mark
        key={`m-${i}`}
        className="rounded-sm px-0.5 font-semibold bg-amber-300/45 dark:bg-amber-500/30 text-[var(--text-primary)] border-b-2 border-amber-500"
      >
        {text.slice(sp.start, sp.end)}
      </mark>
    );
    cursor = sp.end;
  });
  if (cursor < text.length) parts.push(<span key="end">{text.slice(cursor)}</span>);
  return parts;
}

export default function ProblemSignalsHub({
  initialSignalId = null,
  initialQuery = '',
  onOpenLesson,
  onOpenLab,
  onStartDrill,
}) {
  const [query, setQuery] = useState(initialSignalId ? '' : initialQuery || '');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [examFilter, setExamFilter] = useState('all');
  const [focusedId, setFocusedId] = useState(initialSignalId || null);
  const [visibleLimit, setVisibleLimit] = useState(initialSignalId ? 200 : 30);
  const cardRefs = useRef({});

  const counts = useMemo(() => getSignalCountsBySubject(), []);

  useEffect(() => {
    if (!initialSignalId) return undefined;
    const t = setTimeout(() => {
      const el = cardRefs.current[initialSignalId];
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
    return () => clearTimeout(t);
  }, [initialSignalId]);

  const results = useMemo(
    () =>
      searchProblemSignals(query, {
        subject: subjectFilter,
        tier: tierFilter,
        examFocus: examFilter,
      }),
    [query, subjectFilter, tierFilter, examFilter]
  );

  const visibleResults = results.slice(0, visibleLimit);
  const qNorm = stripVietnameseDiacritics(query);

  return (
    <div className="space-y-5">
      {/* Hero / Reverse-lookup Bar */}
      <section className="studio-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="w-3.5 h-3.5" /> Tra cứu ngược • Từ khóa nhận diện đề → Dạng bài
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-extrabold tracking-tight text-[var(--text-primary)]">
              Kho {counts.total} Tín hiệu Bắt dạng Đề HSA &amp; TSA
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Dán nguyên câu đề hoặc gõ không dấu (VD: <span className="font-mono">diem tuong duong</span>, <span className="font-mono">phan dao</span>) để xác định ngay Bước 1, Công thức, Dạng dễ nhầm và Lab tương ứng.
            </p>
          </div>
          {onStartDrill && (
            <button
              type="button"
              onClick={() => onStartDrill(subjectFilter)}
              className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer"
            >
              <Timer className="w-4 h-4" />
              Luyện Bắt Dạng Bài 15s →
            </button>
          )}
        </div>

        {/* Instant Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setFocusedId(null);
            }}
            placeholder="Dán cả câu đề hoặc gõ từ khóa không dấu: co dung 2 nghiem, dang nhiet, ngoai tru..."
            className="w-full pl-10 pr-10 py-3 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] transition"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sample chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-[var(--text-muted)] mr-1">Thử nhanh:</span>
          {SAMPLE_QUERIES.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => {
                setQuery(sq);
                setFocusedId(null);
              }}
              className="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] text-[11px] font-mono text-[var(--text-secondary)] cursor-pointer transition"
            >
              {sq}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="grid gap-3 pt-3 border-t border-[var(--border)] lg:grid-cols-[1fr_auto_auto]">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSubjectFilter('all')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                subjectFilter === 'all'
                  ? 'bg-[var(--accent)] text-white border-transparent'
                  : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              Tất cả ({counts.total})
            </button>
            {SUBJECT_KEYS.map((sk) => {
              const active = subjectFilter === sk;
              const accent = SUBJECT_ACCENT_HEX[SIGNAL_SUBJECT_TO_APP[sk]] || '#4F46E5';
              return (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setSubjectFilter(sk)}
                  style={active ? { backgroundColor: accent, borderColor: accent } : undefined}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                    active
                      ? 'text-white'
                      : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {SIGNAL_SUBJECT_LABELS[sk]} ({counts[sk]})
                </button>
              );
            })}
          </div>

          <div className="inline-flex p-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] self-start">
            {TIER_OPTIONS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold cursor-pointer transition ${
                  tierFilter === tier
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tier === 'all' ? 'Mọi mức' : tier}
              </button>
            ))}
          </div>

          <div className="inline-flex p-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] self-start">
            {EXAM_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setExamFilter(opt.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition whitespace-nowrap ${
                  examFilter === opt.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] px-1">
        <span className="tabular-nums">
          Hiển thị <strong className="text-[var(--text-primary)]">{visibleResults.length}</strong> / {results.length} dạng bài phù hợp
        </span>
        {(subjectFilter !== 'all' || tierFilter !== 'all' || examFilter !== 'all' || query) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSubjectFilter('all');
              setTierFilter('all');
              setExamFilter('all');
              setFocusedId(null);
            }}
            className="text-[var(--accent-text)] hover:underline font-sans font-semibold cursor-pointer"
          >
            Đặt lại bộ lọc
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {results.length === 0 ? (
        <div className="studio-card p-10 text-center space-y-2">
          <p className="text-sm font-bold text-[var(--text-primary)]">
            Chưa thấy dạng bài khớp với &ldquo;{query}&rdquo;
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Thử gõ ngắn hơn (2–4 từ khóa đặc trưng) hoặc đặt lại bộ lọc Môn / Mức độ / Kỳ thi.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visibleResults.map(({ signal, matchedPhrases }) => {
            const accent = SUBJECT_ACCENT_HEX[SIGNAL_SUBJECT_TO_APP[signal.subject]] || '#4F46E5';
            const isFocused = focusedId === signal.id;
            const matchedSet = new Set(matchedPhrases);

            return (
              <article
                key={signal.id}
                ref={(el) => {
                  if (el) cardRefs.current[signal.id] = el;
                }}
                style={{ borderLeftWidth: '4px', borderLeftColor: accent }}
                className={`studio-card p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition ${
                  isFocused ? 'ring-2 ring-[var(--accent)] shadow-lg' : ''
                }`}
              >
                <div className="space-y-3">
                  {/* Top Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono font-bold">
                      <span
                        className="px-2 py-0.5 rounded text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {SIGNAL_SUBJECT_LABELS[signal.subject]}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                        {signal.topic}
                      </span>
                      <span className="px-1.5 py-0.5 rounded border border-[var(--border)] text-[var(--text-muted)]">
                        {signal.tier}
                      </span>
                      <span className="px-1.5 py-0.5 rounded border border-[var(--border)] text-[var(--text-muted)]">
                        {signal.examFocus}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      {signal.id}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-display font-bold text-[var(--text-primary)] leading-snug">
                    {signal.problemType}
                  </h3>

                  {/* Signal Phrase Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {signal.signalPhrases.map((phrase) => {
                      const isHit =
                        matchedSet.has(phrase) ||
                        (qNorm && stripVietnameseDiacritics(phrase).includes(qNorm));
                      return (
                        <span
                          key={phrase}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                            isHit
                              ? 'bg-amber-300/45 dark:bg-amber-500/30 border-amber-500 text-amber-950 dark:text-amber-100'
                              : 'bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--text-secondary)]'
                          }`}
                        >
                          &ldquo;{phrase}&rdquo;
                        </span>
                      );
                    })}
                  </div>

                  {/* Example Stem */}
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                    <span className="font-mono font-bold text-[10px] uppercase text-[var(--text-muted)] mr-1.5">
                      Đề mẫu:
                    </span>
                    {renderMarkedStem(signal.exampleStem, signal.signalPhrases)}
                  </div>

                  {/* 4 Structured Guidance Rows */}
                  <div className="grid gap-2 text-xs">
                    <div className="rounded-lg bg-sky-500/10 border border-sky-500/25 p-2.5 flex items-start gap-2">
                      <Lightbulb className="w-3.5 h-3.5 text-sky-700 dark:text-sky-300 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-sky-800 dark:text-sky-200 mr-1">
                          Bước 1 (5–10s):
                        </span>
                        <span className="text-[var(--text-primary)]">{signal.firstMove}</span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] p-2.5 flex items-start gap-2">
                      <Sigma className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-[var(--text-primary)] mr-1">
                          Công thức / Casio:
                        </span>
                        <span className="text-[var(--text-secondary)]">{signal.methodOrFormula}</span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-indigo-500/10 border border-indigo-500/25 p-2.5 flex items-start gap-2">
                      <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-300 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-indigo-800 dark:text-indigo-200 mr-1">
                          Dễ nhầm với:
                        </span>
                        <span className="text-[var(--text-secondary)]">{signal.confusionPair}</span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-amber-500/10 border border-amber-500/35 p-2.5 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-amber-800 dark:text-amber-200 mr-1">
                          Bẫy kinh điển:
                        </span>
                        <span className="text-amber-900 dark:text-amber-200">{signal.trapWarning}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Links */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)]">
                  {onOpenLesson && (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(signal.linkedLessonId)}
                      className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#0284C7] dark:text-sky-300" />
                      Mở Bài học
                    </button>
                  )}
                  {onOpenLab && signal.linkedLabId && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(signal.linkedLabId, signal.linkedLabPreset || null)}
                      className="btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      Mở Lab đúng Preset
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {visibleResults.length < results.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleLimit((prev) => prev + 30)}
            className="btn-secondary px-5 py-2.5 rounded-lg text-xs font-bold cursor-pointer"
          >
            Xem thêm ({results.length - visibleResults.length} dạng bài còn lại)
          </button>
        </div>
      )}
    </div>
  );
}
