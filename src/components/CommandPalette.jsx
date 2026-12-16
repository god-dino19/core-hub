import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  X,
  BookOpen,
  FlaskConical,
  Compass,
  Globe2,
  BookOpenCheck,
  CornerDownLeft,
} from 'lucide-react';
import { LESSONS_META } from '../data/lessons';
import { SUBJECT_MAP } from '../data/subjects';

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export default function CommandPalette({ isOpen, onClose, onSelectAction }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [extraIndex, setExtraIndex] = useState(null);
  const inputRef = useRef(null);

  // Lazy-load heavy search corpora only when user opens Ctrl+K
  useEffect(() => {
    if (!isOpen || extraIndex) return;
    let cancelled = false;
    Promise.all([
      import('../data/playbookData'),
      import('../features/exam/hsaVietnameseExam'),
      import('../features/workshop/registry'),
    ])
      .then(([playbookMod, hvMod, regMod]) => {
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
          subtitle: `Kho Ngữ liệu 34 Tỉnh/TP • ${sec.badge || 'HSA/TSA'}`,
          searchText: stripAccents(`${sec.title} ${sec.badge || ''} ${(sec.content || '').slice(0, 300)}`),
          target: { space: 'hub', subTab: 'corpus' },
        }));
        const hanViet = (hvMod.HAN_VIET_100_PAIRS || []).map((hv) => ({
          kind: 'hanviet',
          id: `hv-${hv.id}`,
          title: hv.pair,
          subtitle: hv.meaningA,
          searchText: stripAccents(`${hv.pair} ${hv.meaningA} ${hv.meaningB} ${hv.example}`),
          target: { space: 'labs', labId: 'lit-vietnamese-arena' },
        }));
        const labs = (regMod.WORKSHOP_PLUGINS || []).map((p) => ({
          kind: 'lab',
          id: `lab-${p.id}`,
          title: p.title,
          subtitle: `${p.subjectLabel} • ${p.badge}`,
          searchText: stripAccents(`${p.id} ${p.title} ${p.subjectLabel} ${p.description}`),
          target: { space: 'labs', labId: p.id },
        }));
        setExtraIndex([...labs, ...topics, ...corpus, ...hanViet]);
      })
      .catch(() => {
        if (!cancelled) setExtraIndex([]);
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

    const pool = extraIndex ? [...lessonItems, ...extraIndex] : lessonItems;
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
    lesson: { label: 'Bài học', Icon: BookOpen, cls: 'text-violet-500 bg-violet-500/10' },
    lab: { label: 'Phòng Lab', Icon: FlaskConical, cls: 'text-cyan-500 bg-cyan-500/10' },
    playbook: { label: 'Bí kíp', Icon: Compass, cls: 'text-amber-500 bg-amber-500/10' },
    corpus: { label: '34 Tỉnh/TP', Icon: Globe2, cls: 'text-emerald-500 bg-emerald-500/10' },
    hanviet: { label: 'Hán Việt', Icon: BookOpenCheck, cls: 'text-rose-500 bg-rose-500/10' },
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-16 sm:pt-24 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm toàn cục"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121620] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200 dark:border-white/10">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleQueryChange}
            placeholder="Tìm 166 bài học, 47 Lab, mẹo 7 môn, 100 Hán Việt, 34 tỉnh/TP (gõ không dấu OK)..."
            className="w-full bg-transparent text-sm text-zinc-900 dark:text-[#E6EDF3] placeholder:text-zinc-400 dark:placeholder:text-[#8B949E] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-zinc-100 dark:divide-white/5">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500 dark:text-[#8B949E]">
              Không tìm thấy kết quả phù hợp với "{query}".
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
                    active
                      ? 'bg-zinc-100 dark:bg-[#1A2030]'
                      : 'hover:bg-zinc-50 dark:hover:bg-[#1A2030]/60'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`p-2 rounded-lg shrink-0 ${meta.cls}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-[#E6EDF3] truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-[#8B949E] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-[#8B949E]">
                      {meta.label}
                    </span>
                    {active && <CornerDownLeft className="w-3.5 h-3.5 text-violet-500" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-[#8B949E] bg-zinc-50 dark:bg-[#0B0E14]">
          <span>↑↓ Di chuyển • Enter Mở • Esc Đóng</span>
          <span>{results.length} kết quả</span>
        </div>
      </div>
    </div>
  );
}
