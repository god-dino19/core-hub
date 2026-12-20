import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  X,
  BookOpen,
  FlaskConical,
  Compass,
  Globe2,
  BookOpenCheck,
  Calculator,
  ClipboardCheck,
  CornerDownLeft,
  Sparkles,
} from 'lucide-react';
import { LESSONS_META } from '../data/lessons';
import { SUBJECT_MAP } from '../data/subjects';
import { WORKSHOP_PLUGINS } from '../features/workshop/registry';
import { PROBLEM_SIGNALS, SIGNAL_SUBJECT_LABELS } from '../data/problemSignals';

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const EXAM_QUICK_ITEMS = [
  {
    kind: 'exam',
    id: 'exam-hsa-full',
    title: 'Đề thi thử HSA chuẩn hóa (ĐHQGHN)',
    subtitle: 'Phòng thi thử • Bấm giờ + phím tắt 1-4 / N / P / F',
    searchText: stripAccents('de thi thu hsa dhqghn phong thi bam gio'),
    target: { space: 'arena', subTab: 'exam' },
  },
  {
    kind: 'exam',
    id: 'exam-tsa-full',
    title: 'Đề thi thử TSA chuẩn hóa (Bách Khoa)',
    subtitle: 'Phòng thi thử • Tư duy Toán, Đọc hiểu, Khoa học',
    searchText: stripAccents('de thi thu tsa bach khoa hust phong thi bam gio'),
    target: { space: 'arena', subTab: 'exam' },
  },
  {
    kind: 'casio',
    id: 'casio-drawer',
    title: 'Mở Casio fx-880BTG / fx-580VN X Quick Solver',
    subtitle: 'Tra nhanh lệnh SOLVE, TABLE, tích phân, phương sai, số phức',
    searchText: stripAccents('casio fx880 fx580 may tinh cam tay solve table tich phan'),
    target: { space: 'casio' },
  },
  {
    kind: 'signal',
    id: 'signal-drill',
    title: 'Luyện Bắt Dạng Bài (15s)',
    subtitle: 'Speed classifier • nhìn đề → chọn đúng dạng trong 15 giây',
    searchText: stripAccents('luyen bat dang bai 15s speed classifier tu khoa nhan dien de drill'),
    target: { space: 'signals', mode: 'drill' },
  },
];

const SIGNAL_ITEMS = PROBLEM_SIGNALS.map((s) => ({
  kind: 'signal',
  id: `signal-${s.id}`,
  title: s.problemType,
  subtitle: `${SIGNAL_SUBJECT_LABELS[s.subject]} • ${s.topic} • ${s.tier} • “${s.signalPhrases.slice(0, 2).join('”, “')}”`,
  searchText: stripAccents(
    `dang bai tu khoa ${s.problemType} ${s.topic} ${s.signalPhrases.join(' ')} ${s.exampleStem} ${s.methodOrFormula} ${SIGNAL_SUBJECT_LABELS[s.subject]}`
  ),
  target: { space: 'signals', signalId: s.id },
}));

export default function CommandPalette({ isOpen, onClose, onSelectAction }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [extraIndex, setExtraIndex] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen || extraIndex) return;
    let cancelled = false;
    Promise.all([
      import('../data/playbookData'),
      import('../features/exam/hsaVietnameseExam'),
    ])
      .then(([playbookMod, hvMod]) => {
        if (cancelled) return;
        const topics = [];
        for (const subj of playbookMod.PLAYBOOK_SUBJECTS || []) {
          for (const t of subj.topics || []) {
            topics.push({
              kind: 'playbook',
              id: `pb-${subj.id}-${t.title}`,
              title: t.title,
              subtitle: `Bí kíp ${subj.label}`,
              searchText: stripAccents(`${subj.label} ${t.title} ${t.content.slice(0, 220)}`),
              target: { space: 'hub', subTab: 'corpus' },
            });
          }
        }
        const corpus = (playbookMod.REPORT_03_SECTIONS || []).map((sec) => ({
          kind: 'corpus',
          id: `rep-${sec.id}`,
          title: sec.title,
          subtitle: `Ngữ liệu 34 Tỉnh/TP • ${sec.badge || 'HSA/TSA'}`,
          searchText: stripAccents(
            `${sec.title} ${sec.badge || ''} ${(sec.content || '').slice(0, 300)}`
          ),
          target: { space: 'hub', subTab: 'corpus' },
        }));
        const hanViet = (hvMod.HAN_VIET_100_PAIRS || []).map((hv) => ({
          kind: 'hanviet',
          id: `hv-${hv.id}`,
          title: hv.pair,
          subtitle: hv.meaningA,
          searchText: stripAccents(`${hv.pair} ${hv.meaningA} ${hv.meaningB} ${hv.example}`),
          target: { space: 'labs', labId: 'language-error-surgeon', presetId: 'han-viet-trap' },
        }));
        const labs = [];
        for (const p of WORKSHOP_PLUGINS || []) {
          const presetLabels = (p.presets || []).map((pr) => pr.label).join(' ');
          labs.push({
            kind: 'lab',
            id: `lab-${p.id}`,
            title: p.title,
            subtitle: `${p.subjectLabel} • ${p.difficulty}${p.flagship ? ' Flagship' : ''} • ${p.examFocus || 'BOTH'}`,
            searchText: stripAccents(
              `${p.id} ${p.title} ${p.subjectLabel} ${p.difficulty} ${p.examFocus || ''} ${p.badge || ''} ${p.description} ${presetLabels}`
            ),
            target: { space: 'labs', labId: p.id, presetId: p.defaultPreset || null },
          });
          for (const pr of p.presets || []) {
            labs.push({
              kind: 'lab',
              id: `lab-${p.id}-${pr.id}`,
              title: `${pr.label} — ${p.subjectLabel}`,
              subtitle: `Preset Lab: ${p.title}`,
              searchText: stripAccents(`${pr.id} ${pr.label} ${p.id} ${p.title} ${p.subjectLabel}`),
              target: { space: 'labs', labId: p.id, presetId: pr.id },
            });
          }
        }
        setExtraIndex([...EXAM_QUICK_ITEMS, ...labs, ...topics, ...corpus, ...hanViet]);
      })
      .catch(() => {
        if (!cancelled) setExtraIndex(EXAM_QUICK_ITEMS);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, extraIndex]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = stripAccents(query.trim());
    const lessonItems = LESSONS_META.map((l) => ({
      kind: 'lesson',
      id: `lesson-${l.id}`,
      title: l.title,
      subtitle: `${SUBJECT_MAP[l.subject]?.name || l.subject} • Lớp ${l.grade} • ${l.scope}`,
      searchText: l.searchKeywords || stripAccents(`${l.title} ${l.id}`),
      target: { space: 'learn', lessonId: l.id },
    }));

    const pool = extraIndex
      ? [...EXAM_QUICK_ITEMS, ...lessonItems, ...SIGNAL_ITEMS, ...extraIndex.slice(EXAM_QUICK_ITEMS.length)]
      : [...EXAM_QUICK_ITEMS, ...lessonItems, ...SIGNAL_ITEMS];
    if (!q) {
      return pool.slice(0, 12);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return pool
      .filter((item) => tokens.every((tk) => item.searchText.includes(tk)))
      .slice(0, 20);
  }, [query, extraIndex]);

  const handleQueryChange = (e) => {
    setQuery(e.target.value);
    setActiveIdx(0);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      onSelectAction(results[activeIdx].target);
      onClose();
    }
  };

  if (!isOpen) return null;

  const KIND_META = {
    lesson: { label: 'Bài học', Icon: BookOpen, cls: 'text-[#2563EB] bg-blue-500/10 dark:text-blue-300' },
    lab: { label: 'Lab', Icon: FlaskConical, cls: 'text-[var(--accent)] bg-[var(--accent-soft)]' },
    exam: { label: 'Thi thử', Icon: ClipboardCheck, cls: 'text-[#0D9488] bg-teal-500/10 dark:text-teal-300' },
    casio: { label: 'Casio', Icon: Calculator, cls: 'text-[#B45309] bg-amber-500/10 dark:text-amber-300' },
    playbook: { label: 'Bí kíp', Icon: Compass, cls: 'text-[#4F46E5] bg-indigo-500/10 dark:text-indigo-300' },
    corpus: { label: '34 Tỉnh/TP', Icon: Globe2, cls: 'text-[#0F766E] bg-emerald-500/10 dark:text-emerald-300' },
    hanviet: { label: 'Hán Việt', Icon: BookOpenCheck, cls: 'text-[#9F1239] bg-rose-500/10 dark:text-rose-300' },
    signal: { label: 'Dạng bài & Từ khóa', Icon: Sparkles, cls: 'text-[#B45309] bg-amber-500/15 dark:text-amber-300' },
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-16 sm:pt-24 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm toàn cục"
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleQueryChange}
            placeholder="Tìm 166 bài học, 107 dạng bài & từ khóa, 16 Lab, đề thi thử, Casio (gõ không dấu OK)..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-[var(--border)]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--text-muted)]">
              Không tìm thấy kết quả phù hợp với &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const meta = KIND_META[item.kind] || KIND_META.lesson;
              const Icon = meta.Icon;
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    onSelectAction(item.target);
                    onClose();
                  }}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                    active ? 'bg-[var(--bg-subtle)]' : 'hover:bg-[var(--bg-subtle)]/60'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`p-2 rounded-lg shrink-0 ${meta.cls}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-[var(--border)] text-[var(--text-muted)]">
                      {meta.label}
                    </span>
                    {active && <CornerDownLeft className="w-3.5 h-3.5 text-[var(--accent)]" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border)] flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] bg-[var(--bg-subtle)]">
          <span>↑↓ Di chuyển • Enter Mở • Esc Đóng</span>
          <span className="tabular-nums">{results.length} kết quả</span>
        </div>
      </div>
    </div>
  );
}
