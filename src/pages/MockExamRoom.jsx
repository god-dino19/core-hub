import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  MonitorCheck,
  Clock,
  Flag,
  Lock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  BookmarkPlus,
  RotateCcw,
  AlertTriangle,
  Zap,
  Swords,
  Highlighter,
  Eraser,
  Play,
  Trash2,
  BarChart3,
  ArrowUpRight,
  BookOpen,
  FlaskConical,
} from 'lucide-react';
import { DEMO_QUESTIONS, EXAM_PRESETS } from '../features/exam/demoExam';
import { hydrateHsaFullQuestions } from '../features/exam/hsaFullExam';
import { hydrateTsaFullQuestions } from '../features/exam/tsaFullExam';
import { enrichQuestionWithSignals } from '../utils/examSignalEnricher.ts';
import QuestionRenderer from '../features/exam/QuestionRenderer';
import MathMarkdown from '../components/MathMarkdown';
import { SUBJECTS, SUBJECT_MAP, SUBJECT_ACCENT_HEX } from '../data/subjects';
import { loadLessonsBySubject } from '../data/lessons';
import {
  isQuestionAnswered,
  isQuestionCorrect,
  getQuestionScore,
  getQuestionFormatKey,
  getQuestionFormatLabel,
  diagnoseFillInSyntax,
  estimateTsaScore100,
} from '../features/exam/examUtils';

const ACTIVE_EXAM_KEY = 'core_hub_active_exam';
const HIGHLIGHT_PALETTE = [
  { id: 'yellow', label: 'Vàng • Ý chính', badgeCls: 'bg-amber-300/45 text-amber-950 dark:bg-amber-500/30 dark:text-amber-100', btnCls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40' },
  { id: 'blue', label: 'Lam • Số liệu', badgeCls: 'bg-sky-300/45 text-sky-950 dark:bg-sky-500/30 dark:text-sky-100', btnCls: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/40' },
  { id: 'pink', label: 'Hồng • Ngoại lệ', badgeCls: 'bg-rose-300/45 text-rose-950 dark:bg-rose-500/30 dark:text-rose-100', btnCls: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/40' },
];

function formatClock(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function countWords(text) {
  if (!text || typeof text !== 'string') return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function classifyM3Trap(q) {
  if (!q) return 'Hổng gốc';
  if (q.subject === 'vat_li') return 'Đổi đơn vị SI / Kelvin & Đồ thị';
  if (q.subject === 'hoa_hoc') return 'Phản ứng phụ / Màng ngăn / Phức chất';
  if (q.subject === 'lich_su' || q.subject === 'ngu_van') return 'Từ khóa tuyệt đối hóa & Ngữ liệu';
  if (q.subject === 'khtn_tsa') return 'Nhiễu biến Ceteris paribus (TSA)';
  if (q.type === 'true_false_matrix') return 'Sập bẫy All-or-Nothing (Đúng/Sai)';
  if (q.type === 'fill_in') return 'Sai số / Cú pháp điền số M3';
  return 'Tư duy phân hóa M3';
}

function loadSavedActiveExam() {
  try {
    const raw = window.localStorage.getItem(ACTIVE_EXAM_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.preset || !parsed.endTimestamp) return null;
    if (parsed.endTimestamp <= Date.now()) {
      window.localStorage.removeItem(ACTIVE_EXAM_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function convertLessonQToExamQ(lesson, q) {
  if (q.type === 'true_false_matrix' && Array.isArray(q.statements)) {
    return enrichQuestionWithSignals({
      id: `${lesson.id}__${q.id}`,
      type: 'true_false_matrix',
      subject: lesson.subject,
      label: lesson.title,
      passage: q.passage || null,
      prompt: q.question,
      statements: q.statements,
      explanation: q.explanation,
      linkedLessonId: lesson.id,
      linkedLabId: lesson.visualModelId || null,
    });
  }
  if (q.type === 'fill_in') {
    return enrichQuestionWithSignals({
      id: `${lesson.id}__${q.id}`,
      type: 'fill_in',
      subject: lesson.subject,
      label: lesson.title,
      passage: q.passage || null,
      prompt: q.question,
      accepted: q.accepted || [],
      explanation: q.explanation,
      linkedLessonId: lesson.id,
      linkedLabId: lesson.visualModelId || null,
    });
  }
  return enrichQuestionWithSignals({
    id: `${lesson.id}__${q.id}`,
    type: 'single_choice',
    subject: lesson.subject,
    label: lesson.title,
    passage: q.passage || null,
    prompt: q.question,
    options: q.options || [],
    correct: q.correctIndex ?? 0,
    explanation: q.explanation,
    linkedLessonId: lesson.id,
    linkedLabId: lesson.visualModelId || null,
  });
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const SUBJECT_TO_FLAGSHIP_LAB = {
  toan: { id: 'geometry-3d', preset: 'pyramid-sa' },
  vat_li: { id: 'physics-oscillation-wave', preset: 'shm-phasor' },
  hoa_hoc: { id: 'chem-ph-equilibrium', preset: 'weak-acid-strong-base' },
  ngu_van: { id: 'reading-split-studio', preset: 'perovskite' },
  khtn_tsa: { id: 'tsa-data-chart-lab', preset: 'pv-efficiency' },
  lich_su: { id: 'history-sync-matrix', preset: 'khang-chien-phap' },
  dia_li: { id: 'tsa-data-chart-lab', preset: 'market-share' },
};

export default function MockExamRoom({
  mockHistory = [],
  onSaveMockResult,
  onAddMistake,
  onRecordError,
  onOpenSubject,
  onOpenLesson,
  onOpenLab,
  onOpenSignal,
}) {
  const [selectMode, setSelectMode] = useState('presets'); // 'presets' | 'quick15' | 'm3'
  const [quickSubject, setQuickSubject] = useState('toan');
  const [buildingExam, setBuildingExam] = useState(false);

  const [pendingRecovery, setPendingRecovery] = useState(loadSavedActiveExam);
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [dynamicBank, setDynamicBank] = useState({});
  const [hsaCombo, setHsaCombo] = useState('Q02');
  const [sectionIdx, setSectionIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState({});
  const [endTimestamp, setEndTimestamp] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [pushedMistakes, setPushedMistakes] = useState({});
  const [lockNotice, setLockNotice] = useState('');
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'wrong'
  const [activeHighlightColor, setActiveHighlightColor] = useState('yellow');
  const [passageHighlights, setPassageHighlights] = useState({}); // { qId: [{ text, color }] }
  const [questionTimes, setQuestionTimes] = useState({}); // { qId: seconds }
  const questionTimesRef = useRef({});
  const questionEnterRef = useRef({ qId: null, ts: 0 });

  const questionLookup = useMemo(
    () => ({ ...DEMO_QUESTIONS, ...dynamicBank }),
    [dynamicBank]
  );

  const flushCurrentQuestionTime = useCallback(() => {
    const { qId, ts } = questionEnterRef.current;
    if (!qId || !ts) return;
    const elapsedSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
    questionTimesRef.current = {
      ...questionTimesRef.current,
      [qId]: (questionTimesRef.current[qId] || 0) + elapsedSec,
    };
    setQuestionTimes(questionTimesRef.current);
    questionEnterRef.current = { qId, ts: Date.now() };
  }, []);

  // Persist active exam to localStorage
  useEffect(() => {
    if (!selectedPreset || submitted || !endTimestamp) return;
    try {
      window.localStorage.setItem(
        ACTIVE_EXAM_KEY,
        JSON.stringify({
          preset: selectedPreset,
          dynamicBank,
          sectionIdx,
          questionIdx,
          answers,
          flags,
          endTimestamp,
          startedAt: Date.now(),
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [selectedPreset, dynamicBank, sectionIdx, questionIdx, answers, flags, endTimestamp, submitted]);

  const finishExam = useCallback(
    (presetObj, currentAnswers, bank) => {
      if (!presetObj) return;
      flushCurrentQuestionTime();
      const mergedBank = { ...DEMO_QUESTIONS, ...(bank || {}) };
      const allIds = presetObj.sections.flatMap((s) => s.questionIds);
      let totalPoints = 0;
      for (const qId of allIds) {
        const q = mergedBank[qId];
        const pts = getQuestionScore(q, currentAnswers[qId], { progressiveTF: true });
        totalPoints += pts;
        if (pts < 1 && q) {
          const fallbackLab = SUBJECT_TO_FLAGSHIP_LAB[q.subject || 'toan'] || SUBJECT_TO_FLAGSHIP_LAB.toan;
          onRecordError?.({
            questionId: qId,
            lessonId: q.linkedLessonId || null,
            subjectId: q.subject || 'toan',
            source: 'exam',
            timeSpentSec: questionTimesRef.current[qId] || 0,
            linkedLabId: q.linkedLabId || fallbackLab.id,
            linkedLabPreset: q.linkedLabPreset || fallbackLab.preset,
          });
        }
      }
      onSaveMockResult?.({
        presetId: presetObj.id,
        title: presetObj.title,
        score: Math.round(totalPoints * 100) / 100,
        total: allIds.length,
      });
      try {
        window.localStorage.removeItem(ACTIVE_EXAM_KEY);
      } catch {
        // Ignore
      }
      setSubmitted(true);
    },
    [flushCurrentQuestionTime, onRecordError, onSaveMockResult]
  );

  // Absolute endTimestamp timer (zero drift)
  useEffect(() => {
    if (!selectedPreset || submitted || !endTimestamp) return undefined;
    const tick = setInterval(() => {
      const rem = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0) {
        clearInterval(tick);
        const isSectionTimed = Boolean(selectedPreset.sections[sectionIdx]?.durationMinutes);
        const isLast = sectionIdx === selectedPreset.sections.length - 1;
        if (isSectionTimed && !isLast) {
          const nextIdx = sectionIdx + 1;
          const nextSec = selectedPreset.sections[nextIdx];
          const nextDurSec = (nextSec.durationMinutes || 60) * 60;
          setLockNotice(
            `Hết giờ Phần ${sectionIdx + 1}! Hệ thống đã tự động khóa Phần ${sectionIdx + 1} và chuyển sang Phần ${nextIdx + 1}.`
          );
          setSectionIdx(nextIdx);
          setQuestionIdx(0);
          setEndTimestamp(Date.now() + nextDurSec * 1000);
          setSecondsLeft(nextDurSec);
        } else {
          finishExam(selectedPreset, answers, dynamicBank);
        }
      }
    }, 500);
    return () => clearInterval(tick);
  }, [selectedPreset, submitted, endTimestamp, sectionIdx, answers, dynamicBank, finishExam]);

  const startExam = (preset, extraBank = {}) => {
    const resolvedPreset = preset.comboOptions
      ? {
          ...preset,
          title: `${preset.title} (${hsaCombo})`,
          sections: preset.comboOptions[hsaCombo].sections,
        }
      : preset;

    const firstSec = resolvedPreset.sections[0];
    const durationMin = firstSec?.durationMinutes || resolvedPreset.totalMinutes || 15;
    const durSec = durationMin * 60;

    setDynamicBank(extraBank);
    setSelectedPreset(resolvedPreset);
    setSectionIdx(0);
    setQuestionIdx(0);
    setAnswers({});
    setFlags({});
    setSubmitted(false);
    setPushedMistakes({});
    setLockNotice('');
    setReviewFilter('all');
    setPassageHighlights({});
    questionTimesRef.current = {};
    setQuestionTimes({});
    questionEnterRef.current = { qId: null, ts: Date.now() };
    setPendingRecovery(null);
    setEndTimestamp(Date.now() + durSec * 1000);
    setSecondsLeft(durSec);
  };

  const handleLaunchPreset = async (preset) => {
    if (preset?.id === 'HSA_FULL_150') {
      setBuildingExam(true);
      try {
        const hydrated = await hydrateHsaFullQuestions();
        startExam(preset, hydrated);
      } finally {
        setBuildingExam(false);
      }
      return;
    }
    if (preset?.id === 'TSA_FULL_100') {
      setBuildingExam(true);
      try {
        const hydrated = await hydrateTsaFullQuestions();
        startExam(preset, hydrated);
      } finally {
        setBuildingExam(false);
      }
      return;
    }
    startExam(preset);
  };

  const handleRecoverExam = () => {
    if (!pendingRecovery) return;
    const rem = Math.max(1, Math.ceil((pendingRecovery.endTimestamp - Date.now()) / 1000));
    setDynamicBank(pendingRecovery.dynamicBank || {});
    setSelectedPreset(pendingRecovery.preset);
    setSectionIdx(pendingRecovery.sectionIdx || 0);
    setQuestionIdx(pendingRecovery.questionIdx || 0);
    setAnswers(pendingRecovery.answers || {});
    setFlags(pendingRecovery.flags || {});
    setEndTimestamp(pendingRecovery.endTimestamp);
    setSecondsLeft(rem);
    setSubmitted(false);
    setPendingRecovery(null);
  };

  const handleDiscardRecovery = () => {
    try {
      window.localStorage.removeItem(ACTIVE_EXAM_KEY);
    } catch {
      // Ignore
    }
    setPendingRecovery(null);
  };

  const startQuick15 = async () => {
    setBuildingExam(true);
    try {
      const demoPool = Object.values(DEMO_QUESTIONS).filter((q) => q.subject === quickSubject);
      const lessons = await loadLessonsBySubject(quickSubject);
      const lessonPool = lessons.flatMap((l) =>
        (l.practice || []).map((q) => convertLessonQToExamQ(l, q))
      );
      const combined = shuffleArray([...demoPool, ...lessonPool]).slice(0, 10);
      const bank = Object.fromEntries(combined.map((q) => [q.id, q]));
      const subjLabel = SUBJECTS.find((s) => s.id === quickSubject)?.name || quickSubject;
      startExam(
        {
          id: `QUICK15_${quickSubject}`,
          title: `Luyện nhanh 15 phút • ${subjLabel} (10 câu)`,
          badge: 'Quick 15m',
          totalMinutes: 15,
          sections: [
            {
              id: 'sec-quick',
              title: `10 câu ngẫu nhiên môn ${subjLabel}`,
              questionIds: combined.map((q) => q.id),
            },
          ],
        },
        bank
      );
    } finally {
      setBuildingExam(false);
    }
  };

  const startM3Arena = async () => {
    setBuildingExam(true);
    try {
      const demoM3 = Object.values(DEMO_QUESTIONS).filter((q) =>
        /M3|All-or-Nothing|Bayes|KHTN/i.test(`${q.label || ''} ${q.prompt || ''}`)
      );
      const coreSubjects = await Promise.all([
        loadLessonsBySubject('toan'),
        loadLessonsBySubject('vat_li'),
        loadLessonsBySubject('hoa_hoc'),
        loadLessonsBySubject('khtn_tsa'),
      ]);
      const lessonM3 = coreSubjects
        .flat()
        .flatMap((l) =>
          (l.practice || [])
            .filter((q) => /\[M3\]/i.test(q.question || '') || q.type === 'true_false_matrix')
            .map((q) => convertLessonQToExamQ(l, q))
        );
      const picked = shuffleArray([...demoM3, ...lessonM3]).slice(0, 12);
      const bank = Object.fromEntries(picked.map((q) => [q.id, q]));
      startExam(
        {
          id: 'M3_CHALLENGE_DYNAMIC',
          title: 'Đấu trường M3 • Săn 115+ HSA / 80+ TSA (12 câu)',
          badge: 'M3 Arena',
          totalMinutes: 20,
          sections: [
            {
              id: 'sec-m3',
              title: '12 câu Vận dụng cao (M3) tổng hợp',
              questionIds: picked.map((q) => q.id),
            },
          ],
        },
        bank
      );
    } finally {
      setBuildingExam(false);
    }
  };

  const handleNextSection = () => {
    if (!selectedPreset) return;
    if (sectionIdx < selectedPreset.sections.length - 1) {
      const nextIdx = sectionIdx + 1;
      const nextSec = selectedPreset.sections[nextIdx];
      setLockNotice(
        `Đã khóa Phần ${sectionIdx + 1}: "${selectedPreset.sections[sectionIdx].title}". Bạn không thể quay lại phần đã khóa.`
      );
      setSectionIdx(nextIdx);
      setQuestionIdx(0);
      if (nextSec?.durationMinutes) {
        const durSec = nextSec.durationMinutes * 60;
        setEndTimestamp(Date.now() + durSec * 1000);
        setSecondsLeft(durSec);
      }
    }
  };

  const handleHighlightSelection = (qId, colorId = activeHighlightColor) => {
    const sel = window.getSelection();
    const txt = sel ? sel.toString().trim() : '';
    if (!txt || txt.length < 2) return;
    setPassageHighlights((prev) => ({
      ...prev,
      [qId]: [...(prev[qId] || []), { text: txt, color: colorId }],
    }));
    sel.removeAllRanges();
  };

  // Track active question dwell time
  const activeQuestionId =
    selectedPreset && !submitted
      ? selectedPreset.sections?.[sectionIdx]?.questionIds?.[questionIdx] || null
      : null;

  useEffect(() => {
    if (!activeQuestionId) return;
    const prev = questionEnterRef.current;
    if (prev.qId && prev.qId !== activeQuestionId && prev.ts) {
      const elapsedSec = Math.max(0, Math.round((Date.now() - prev.ts) / 1000));
      questionTimesRef.current = {
        ...questionTimesRef.current,
        [prev.qId]: (questionTimesRef.current[prev.qId] || 0) + elapsedSec,
      };
      setQuestionTimes(questionTimesRef.current);
    }
    questionEnterRef.current = { qId: activeQuestionId, ts: Date.now() };
  }, [activeQuestionId]);

  // Keyboard shortcuts during active exam: 1-4 select option, N next, P prev, F flag
  useEffect(() => {
    if (!selectedPreset || submitted) return undefined;
    const sec = selectedPreset.sections[sectionIdx];
    const qId = sec?.questionIds?.[questionIdx];
    const q = qId ? questionLookup[qId] : null;
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      const key = e.key.toLowerCase();
      if (['1', '2', '3', '4'].includes(key) && q && q.type === 'single_choice') {
        const idx = Number(key) - 1;
        if (idx >= 0 && idx < (q.options || []).length) {
          e.preventDefault();
          setAnswers((prev) => ({ ...prev, [qId]: idx }));
        }
      } else if (key === 'n') {
        e.preventDefault();
        setQuestionIdx((i) => Math.min(sec.questionIds.length - 1, i + 1));
      } else if (key === 'p') {
        e.preventDefault();
        setQuestionIdx((i) => Math.max(0, i - 1));
      } else if (key === 'f' && qId) {
        e.preventDefault();
        setFlags((prev) => ({ ...prev, [qId]: !prev[qId] }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPreset, submitted, sectionIdx, questionIdx, questionLookup]);

  // === SELECTION SCREEN ===
  if (!selectedPreset) {
    return (
      <div className="space-y-6">
        {pendingRecovery && (
          <div className="bento-card p-4 sm:p-5 border-amber-500/40 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-mono font-bold text-amber-600 dark:text-amber-300 uppercase">
                Phát hiện bài thi chưa nộp
              </div>
              <div className="text-sm font-bold">
                Khôi phục bài thi đang làm dở: {pendingRecovery.preset.title}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRecoverExam}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> Khôi phục ngay
              </button>
              <button
                type="button"
                onClick={handleDiscardRecovery}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-300 dark:border-white/15 text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hủy
              </button>
            </div>
          </div>
        )}

        {/* Header + 3 Mode Switcher */}
        <div className="studio-card p-6 space-y-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
              <MonitorCheck className="w-4 h-4" /> Phòng Thi Chuẩn Hóa • Phím tắt 1–4 / N / P / F
            </div>
            <h1 className="text-2xl font-display font-extrabold tracking-tight text-[var(--text-primary)]">
              Phòng Thi Thử HSA × TSA
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Đồng hồ mốc tuyệt đối chống trôi giờ, auto-save F5, Split-Screen cho ngữ liệu dài (&gt;120 từ) và bảng chẩn đoán điểm yếu theo môn sau khi nộp.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'presets', label: '1. Đề Full-Test & Đề Mẫu', Icon: MonitorCheck },
              { id: 'quick15', label: '2. Luyện nhanh 15 phút (10 câu)', Icon: Zap },
              { id: 'm3', label: '3. Đấu trường M3 (Săn 115+ / 80+)', Icon: Swords },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelectMode(id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  selectMode === id
                    ? 'bg-[var(--accent)] text-white border-transparent'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Rule Reminder */}
        <div className="studio-card p-4 border-l-[3px] border-l-[#0284C7] text-xs space-y-1 text-[var(--text-secondary)]">
          <div className="font-bold text-[var(--text-primary)]">
            Quy chuẩn 4 định dạng phòng thi (GDPT 2018):
          </div>
          <p>
            • <strong>Trả lời ngắn:</strong> Tự chuẩn hóa <code>2,5</code> = <code>2.5</code>, vẫn cảnh báo lỗi dính đơn vị hoặc phân số chưa rút gọn.
          </p>
          <p>
            • <strong>Đúng / Sai (4 ý):</strong> Áp dụng thang lũy tiến GDPT 2018 (<code>1 ý → 0.1đ</code>, <code>2 ý → 0.25đ</code>, <code>3 ý → 0.5đ</code>, <code>4 ý → 1.0đ</code>).
          </p>
        </div>

        {selectMode === 'presets' && (
          <div className="grid md:grid-cols-2 gap-4">
            {EXAM_PRESETS.map((preset) => {
              const totalQ = preset.comboOptions
                ? preset.comboOptions[hsaCombo].sections.reduce((acc, s) => acc + s.questionIds.length, 0)
                : preset.sections.reduce((acc, s) => acc + s.questionIds.length, 0);
              return (
                <div key={preset.id} className="studio-card p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-[var(--accent-soft)] text-[var(--accent-text)]">
                        {preset.badge}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                        {preset.totalMinutes} phút • {totalQ} câu
                      </span>
                    </div>
                    <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
                      {preset.title}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {preset.description}
                    </p>

                    {preset.comboOptions && (
                      <div className="pt-2 space-y-1.5">
                        <div className="text-[11px] font-mono font-bold text-[var(--accent-text)]">
                          Chọn tổ hợp Phần 3:
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {Object.entries(preset.comboOptions).map(([code, opt]) => (
                            <button
                              key={code}
                              type="button"
                              onClick={() => setHsaCombo(code)}
                              className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                                hsaCombo === code
                                  ? 'bg-[var(--accent)] text-white border-transparent'
                                  : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={buildingExam}
                    onClick={() => handleLaunchPreset(preset)}
                    className="btn-primary w-full py-2.5 rounded-lg text-sm font-bold disabled:opacity-60 cursor-pointer"
                  >
                    {buildingExam ? 'Đang nạp đề chuẩn...' : 'Bắt đầu làm bài'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {selectMode === 'quick15' && (
          <div className="studio-card p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
              Luyện nhanh 15 phút (10 câu ngẫu nhiên từ kho 1.560+ câu)
            </h2>
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setQuickSubject(s.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    quickSubject === s.id
                      ? 'bg-[var(--accent)] text-white border-transparent'
                      : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={buildingExam}
              onClick={startQuick15}
              className="btn-primary px-5 py-2.5 rounded-lg text-sm font-bold disabled:opacity-50 cursor-pointer"
            >
              {buildingExam ? 'Đang bốc đề...' : 'Bắt đầu 15 phút (10 câu)'}
            </button>
          </div>
        )}

        {selectMode === 'm3' && (
          <div className="studio-card p-6 space-y-4 border-l-[3px] border-l-rose-700">
            <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
              Đấu trường M3 — Săn 115+ HSA / 80+ TSA
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Lọc tự động 12 câu Vận dụng cao (M3) &amp; Đúng/Sai All-or-Nothing từ các môn Toán, Lí, Hóa, KHTN TSA. Mọi câu làm sai sẽ tự động ghi vào Trạm Vá Lỗ Hổng theo chu kỳ Leitner 1–3–7 ngày.
            </p>
            <button
              type="button"
              disabled={buildingExam}
              onClick={startM3Arena}
              className="px-5 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-sm font-bold disabled:opacity-50 cursor-pointer transition"
            >
              {buildingExam ? 'Đang tổng hợp câu M3...' : 'Vào Đấu trường M3 (20 phút • 12 câu)'}
            </button>
          </div>
        )}

        {mockHistory.length > 0 && (
          <div className="studio-card p-5 space-y-3">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Lịch sử thi thử gần đây ({mockHistory.length}/50)
            </h2>
            <div className="space-y-2">
              {mockHistory.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-xs sm:text-sm"
                >
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">{item.title}</div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">{item.date}</div>
                  </div>
                  <div className="font-mono font-extrabold tabular-nums text-[var(--accent-text)]">
                    {item.score}/{item.total}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // === ACTIVE EXAM / REVIEW SCREEN ===
  const currentSection = selectedPreset.sections[sectionIdx];
  const currentQId = currentSection.questionIds[questionIdx];
  const currentQ = questionLookup[currentQId];
  const isLastSection = sectionIdx === selectedPreset.sections.length - 1;
  const allQuestionIds = selectedPreset.sections.flatMap((s) => s.questionIds);
  const allQuestionsList = allQuestionIds.map((id) => questionLookup[id]).filter(Boolean);
  const totalCorrect = allQuestionIds.filter((qId) =>
    isQuestionCorrect(questionLookup[qId], answers[qId])
  ).length;
  const totalScorePoints =
    Math.round(
      allQuestionIds.reduce(
        (acc, qId) =>
          acc + getQuestionScore(questionLookup[qId], answers[qId], { progressiveTF: true }),
        0
      ) * 100
    ) / 100;
  const isTsaExam = /TSA/i.test(selectedPreset.id || selectedPreset.title);
  const tsaEst100 = isTsaExam ? estimateTsaScore100(allQuestionsList, answers) : null;

  const rawPassage = currentQ?.passageText || currentQ?.passage || '';
  const isSplitScreen = !submitted && (countWords(rawPassage) > 65 || Boolean(currentQ?.passageTitle));

  return (
    <div className="space-y-5">
      {/* Top CBT Bar */}
      <div className="studio-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono font-bold text-[var(--accent-text)]">
            {currentSection.title}
          </div>
          <div className="text-sm font-bold text-[var(--text-primary)]">{selectedPreset.title}</div>
        </div>

        <div className="flex items-center gap-3">
          {!submitted ? (
            <div
              className={`px-3 py-1.5 rounded-lg font-mono text-sm font-extrabold tabular-nums inline-flex items-center gap-1.5 border ${
                secondsLeft < 300
                  ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300'
                  : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              <Clock className="w-4 h-4 text-[var(--accent-text)]" />
              {formatClock(secondsLeft)}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-600/35 text-emerald-700 dark:text-emerald-300 font-mono text-sm font-extrabold tabular-nums">
                {totalScorePoints}/{allQuestionIds.length} điểm ({totalCorrect} câu trọn vẹn)
              </div>
              {tsaEst100 !== null && (
                <div className="px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/35 text-[var(--accent-text)] font-mono text-xs font-bold tabular-nums">
                  Quy đổi TSA: ~{tsaEst100}/100
                </div>
              )}
            </div>
          )}

          {!submitted ? (
            <button
              type="button"
              onClick={() => finishExam(selectedPreset, answers, dynamicBank)}
              className="btn-primary px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
            >
              Nộp bài
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSelectedPreset(null)}
              className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Chọn đề khác
            </button>
          )}
        </div>
      </div>

      {lockNotice && (
        <div className="bento-card p-3.5 border-amber-500/40 bg-amber-500/10 text-xs sm:text-sm text-amber-700 dark:text-amber-300 flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          <span>{lockNotice}</span>
        </div>
      )}

      {!submitted ? (
        <div className="grid lg:grid-cols-4 gap-5">
          {/* Question Workspace (Auto Split-Screen if passage > 120 words) */}
          <div className="lg:col-span-3 studio-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent)]">
                  Câu {questionIdx + 1} / {currentSection.questionIds.length}
                </span>
                <span className="hidden sm:inline font-mono text-[10px] px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                  Phím: 1–4 chọn • N tiếp • P trước • F cờ
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFlags((prev) => ({ ...prev, [currentQId]: !prev[currentQId] }))}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                  flags[currentQId]
                    ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-500'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flags[currentQId] ? 'Đã gắn cờ' : 'Gắn cờ'}
              </button>
            </div>

            {isSplitScreen ? (
              <div className="grid lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-6 studio-subtle p-4 space-y-3 lg:max-h-[520px] lg:overflow-y-auto">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                    <span className="text-[11px] font-mono font-bold text-[var(--accent-text)] uppercase">
                      {currentQ?.passageTitle || 'Ngữ liệu đọc hiểu Split-Screen'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {HIGHLIGHT_PALETTE.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setActiveHighlightColor(p.id);
                            handleHighlightSelection(currentQId, p.id);
                          }}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[10px] font-bold cursor-pointer transition ${
                            activeHighlightColor === p.id
                              ? `${p.btnCls} ring-1 ring-current`
                              : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                          }`}
                        >
                          <Highlighter className="w-3 h-3" /> {p.label.split('•')[0].trim()}
                        </button>
                      ))}
                      {(passageHighlights[currentQId] || []).length > 0 && (
                        <button
                          type="button"
                          title="Xóa toàn bộ đánh dấu"
                          onClick={() =>
                            setPassageHighlights((prev) => ({ ...prev, [currentQId]: [] }))
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] text-[10px] text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"
                        >
                          <Eraser className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  {(passageHighlights[currentQId] || []).length > 0 && (
                    <div className="text-[11px] bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-2.5 space-y-1.5">
                      <div className="font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
                        Trích dẫn đã tô ({(passageHighlights[currentQId] || []).length}):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(passageHighlights[currentQId] || []).map((h, i) => {
                          const entry = typeof h === 'string' ? { text: h, color: 'yellow' } : h;
                          const pal =
                            HIGHLIGHT_PALETTE.find((p) => p.id === entry.color) || HIGHLIGHT_PALETTE[0];
                          return (
                            <span
                              key={i}
                              className={`inline-block px-2 py-0.5 rounded font-medium ${pal.badgeCls}`}
                            >
                              {entry.text}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div className="text-[15px] leading-[1.78] text-[var(--text-primary)]">
                    <MathMarkdown content={rawPassage} />
                  </div>
                </div>

                <div className="lg:col-span-6 lg:max-h-[520px] lg:overflow-y-auto pr-1">
                  <QuestionRenderer
                    question={currentQ}
                    value={answers[currentQId]}
                    onChange={(val) => setAnswers((prev) => ({ ...prev, [currentQId]: val }))}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {rawPassage && (
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-sm leading-relaxed">
                    <MathMarkdown content={rawPassage} />
                  </div>
                )}
                <QuestionRenderer
                  question={currentQ}
                  value={answers[currentQId]}
                  onChange={(val) => setAnswers((prev) => ({ ...prev, [currentQId]: val }))}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-zinc-200 dark:border-white/[0.08]">
              <button
                type="button"
                disabled={questionIdx === 0}
                onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Câu trước
              </button>

              {questionIdx < currentSection.questionIds.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setQuestionIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
                >
                  Câu tiếp <ChevronRight className="w-4 h-4" />
                </button>
              ) : !isLastSection ? (
                <button
                  type="button"
                  onClick={handleNextSection}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl hsa-gradient text-white text-xs font-bold cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" /> Khóa phần &amp; Chuyển Phần {sectionIdx + 2}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finishExam(selectedPreset, answers, dynamicBank)}
                  className="px-5 py-2 rounded-xl tsa-gradient text-white text-xs font-bold cursor-pointer"
                >
                  Hoàn thành &amp; Nộp bài
                </button>
              )}
            </div>
          </div>

          {/* Right Navigator */}
          <aside className="studio-card p-4 space-y-4">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Bảng câu hỏi ({currentSection.title})
            </div>
            <div className="grid grid-cols-5 gap-2">
              {currentSection.questionIds.map((qId, idx) => {
                const q = questionLookup[qId];
                const done = isQuestionAnswered(q, answers[qId]);
                const flagged = Boolean(flags[qId]);
                const active = idx === questionIdx;
                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => setQuestionIdx(idx)}
                    className={`h-9 rounded-lg font-mono text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'ring-2 ring-[var(--accent)] border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : flagged
                          ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : done
                            ? 'border-emerald-600/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {selectedPreset.sections.length > 1 && (
              <div className="pt-3 border-t border-[var(--border)] space-y-2">
                <div className="text-[11px] font-mono font-bold text-[var(--text-muted)]">
                  TIẾN TRÌNH CÁC PHẦN
                </div>
                {selectedPreset.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                      idx === sectionIdx
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-bold'
                        : idx < sectionIdx
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-muted)] line-through'
                          : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <span className="truncate">{sec.title}</span>
                    {idx < sectionIdx && <Lock className="w-3 h-3 shrink-0" />}
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Post-Exam Diagnostic Breakdown (By Subject + By Question Format) */}
          {(() => {
            const bySubject = {};
            const byFormat = {};
            let totalSec = 0;
            for (const qId of allQuestionIds) {
              const q = questionLookup[qId];
              if (!q) continue;
              const subjId = q.subject || 'toan';
              if (!bySubject[subjId]) {
                bySubject[subjId] = { subjId, points: 0, total: 0, timeSec: 0 };
              }
              const fmtKey = getQuestionFormatKey(q);
              if (!byFormat[fmtKey]) {
                byFormat[fmtKey] = { fmtKey, points: 0, total: 0, timeSec: 0 };
              }
              const pts = getQuestionScore(q, answers[qId], { progressiveTF: true });
              const t = questionTimes[qId] || 0;
              bySubject[subjId].total += 1;
              bySubject[subjId].timeSec += t;
              bySubject[subjId].points += pts;

              byFormat[fmtKey].total += 1;
              byFormat[fmtKey].timeSec += t;
              byFormat[fmtKey].points += pts;

              totalSec += t;
            }
            const subjectRows = Object.values(bySubject).sort(
              (a, b) => a.points / a.total - b.points / b.total
            );
            const formatRows = Object.values(byFormat).sort(
              (a, b) => a.points / a.total - b.points / b.total
            );
            const avgSec = allQuestionIds.length > 0 ? Math.round(totalSec / allQuestionIds.length) : 0;
            const bottleneck =
              subjectRows.find((r) => r.timeSec / r.total > 95) ||
              (avgSec > 95 ? subjectRows[0] : null);

            return (
              <section className="studio-card p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                  <div className="inline-flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
                    <BarChart3 className="w-4 h-4 text-[var(--accent-text)]" />
                    Báo cáo Chẩn đoán sau thi (Theo Môn học &amp; 4 Định dạng)
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                      TB: <strong className="text-[var(--text-primary)]">{avgSec}s</strong>/câu
                    </span>
                    {onOpenLab && (
                      <button
                        type="button"
                        onClick={() => onOpenLab('error-autopsy-pacer', 'quadrant')}
                        className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer"
                      >
                        <FlaskConical className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                        Giải phẫu Tốc độ × Lỗi
                      </button>
                    )}
                  </div>
                </div>

                {bottleneck && (
                  <div className="p-3 rounded-lg border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>
                      <strong>Điểm nghẽn thời gian:</strong> Môn{' '}
                      {SUBJECT_MAP[bottleneck.subjId]?.name || bottleneck.subjId} tốn trung bình{' '}
                      <span className="font-mono font-bold tabular-nums">
                        {Math.round(bottleneck.timeSec / bottleneck.total)}s
                      </span>
                      /câu (mục tiêu phòng thi nên &lt; 90s).
                    </span>
                  </div>
                )}

                {/* By Subject */}
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    1. Phân tích theo Môn học
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {subjectRows.map((r) => {
                      const pct = Math.round((r.points / r.total) * 100);
                      const accent = SUBJECT_ACCENT_HEX[r.subjId] || '#C2410C';
                      const avgSubj = Math.round(r.timeSec / r.total);
                      const labTarget = SUBJECT_TO_FLAGSHIP_LAB[r.subjId];
                      return (
                        <div
                          key={r.subjId}
                          className="studio-subtle p-3.5 space-y-2.5"
                          style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-primary)]">
                            <span className="truncate">
                              {SUBJECT_MAP[r.subjId]?.name || r.subjId}
                            </span>
                            <span className="font-mono tabular-nums shrink-0">
                              {Math.round(r.points * 100) / 100}/{r.total} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
                            <div
                              className="h-full transition-all"
                              style={{ width: `${pct}%`, backgroundColor: accent }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                            <span>TB: {avgSubj}s/câu</span>
                            <div className="flex items-center gap-2">
                              {onOpenSubject && (
                                <button
                                  type="button"
                                  onClick={() => onOpenSubject(r.subjId)}
                                  className="text-[var(--accent-text)] hover:underline font-sans font-semibold cursor-pointer inline-flex items-center gap-0.5"
                                >
                                  Ôn bài <ArrowUpRight className="w-3 h-3" />
                                </button>
                              )}
                              {onOpenLab && labTarget && (
                                <button
                                  type="button"
                                  onClick={() => onOpenLab(labTarget.id, labTarget.preset)}
                                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline font-sans font-semibold cursor-pointer"
                                >
                                  Mở Lab
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* By Question Format */}
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    2. Phân tích theo Định dạng câu hỏi
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {formatRows.map((f) => {
                      const pct = Math.round((f.points / f.total) * 100);
                      return (
                        <div key={f.fmtKey} className="studio-subtle p-3 space-y-1.5">
                          <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                            {getQuestionFormatLabel(f.fmtKey)}
                          </div>
                          <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
                            <span className="font-extrabold text-[var(--accent-text)]">
                              {Math.round(f.points * 100) / 100}/{f.total}đ
                            </span>
                            <span className="text-[var(--text-muted)]">
                              {pct}% • {Math.round(f.timeSec / f.total)}s/câu
                            </span>
                          </div>
                          <div className="w-full h-1 rounded-full bg-[var(--border)] overflow-hidden">
                            <div
                              className="h-full bg-[var(--accent)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })()}

          <div className="studio-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span className="tabular-nums">
                Kết quả chi tiết ({totalScorePoints}/{allQuestionIds.length} điểm • {totalCorrect} câu đúng hoàn toàn)
              </span>
            </div>
            <div className="inline-flex p-1 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  reviewFilter === 'all'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Tất cả ({allQuestionIds.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  reviewFilter === 'wrong'
                    ? 'bg-rose-700 text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Chưa tối đa ({allQuestionIds.length - totalCorrect})
              </button>
            </div>
          </div>

          {allQuestionIds
            .filter(
              (qId) =>
                reviewFilter === 'all' || !isQuestionCorrect(questionLookup[qId], answers[qId])
            )
            .map((qId) => {
              const q = questionLookup[qId];
              if (!q) return null;
              const ok = isQuestionCorrect(q, answers[qId]);
              const pts = getQuestionScore(q, answers[qId], { progressiveTF: true });
              const syntaxWarning = !ok ? diagnoseFillInSyntax(q, answers[qId]) : null;
              const trapTag = classifyM3Trap(q);
              const fallbackLab =
                SUBJECT_TO_FLAGSHIP_LAB[q.subject || 'toan'] || SUBJECT_TO_FLAGSHIP_LAB.toan;
              const targetLabId = q.linkedLabId || fallbackLab.id;
              const targetLabPreset = q.linkedLabPreset || fallbackLab.preset;

              return (
                <div
                  key={qId}
                  className={`studio-card p-5 space-y-3.5 border-l-4 ${
                    ok
                      ? 'border-l-emerald-600'
                      : pts > 0
                        ? 'border-l-amber-500'
                        : 'border-l-rose-600'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                          ok
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : pts > 0
                              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {ok
                          ? 'Chính xác (+1.00đ)'
                          : pts > 0
                            ? `Đúng một phần (+${pts.toFixed(2)}đ) • ${trapTag}`
                            : `Sai • ${trapTag}`}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                        ⏱ {questionTimes[qId] || 0}s
                      </span>
                    </div>

                    {!ok && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            q.linkedLessonId && onOpenLesson
                              ? onOpenLesson(q.linkedLessonId)
                              : onOpenSubject?.(q.subject || 'toan')
                          }
                          className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#0284C7] dark:text-sky-300" />
                          Ôn lại bài học
                        </button>
                        {onOpenLab && (
                          <button
                            type="button"
                            onClick={() => onOpenLab(targetLabId, targetLabPreset)}
                            className="btn-primary inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs cursor-pointer"
                          >
                            <FlaskConical className="w-3.5 h-3.5" />
                            Mở Lab vá lỗ hổng
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={Boolean(pushedMistakes[qId])}
                          onClick={() => {
                            onAddMistake?.({
                              subject: q.subject || 'toan',
                              problemName: `${selectedPreset.title} — ${q.label || qId}`,
                              reason: trapTag,
                              keyTakeaway: q.explanation || '',
                            });
                            setPushedMistakes((prev) => ({ ...prev, [qId]: true }));
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          {pushedMistakes[qId] ? 'Đã đẩy Sổ tay' : 'Lưu vào Sổ tay'}
                        </button>
                      </div>
                    )}
                  </div>

                  {syntaxWarning && (
                    <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{syntaxWarning}</span>
                    </div>
                  )}

                  <QuestionRenderer
                    question={q}
                    value={answers[qId]}
                    onChange={() => {}}
                    showSolution
                    onOpenSignal={onOpenSignal}
                    onOpenLesson={onOpenLesson}
                    onOpenLab={onOpenLab}
                  />
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
