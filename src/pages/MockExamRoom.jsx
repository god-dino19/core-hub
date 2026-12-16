import { useState, useEffect, useCallback, useMemo } from 'react';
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
} from 'lucide-react';
import { EXAM_PRESETS, DEMO_QUESTIONS } from '../features/exam/demoExam';
import QuestionRenderer from '../features/exam/QuestionRenderer';
import MathMarkdown from '../components/MathMarkdown';
import { SUBJECTS } from '../data/subjects';
import { loadLessonsBySubject } from '../data/lessons';
import {
  isQuestionAnswered,
  isQuestionCorrect,
  diagnoseFillInSyntax,
  estimateTsaScore100,
} from '../features/exam/examUtils';

const ACTIVE_EXAM_KEY = 'core_hub_active_exam';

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
    return {
      id: `${lesson.id}__${q.id}`,
      type: 'true_false_matrix',
      subject: lesson.subject,
      label: lesson.title,
      passage: q.passage || null,
      prompt: q.question,
      statements: q.statements,
      explanation: q.explanation,
    };
  }
  if (q.type === 'fill_in') {
    return {
      id: `${lesson.id}__${q.id}`,
      type: 'fill_in',
      subject: lesson.subject,
      label: lesson.title,
      passage: q.passage || null,
      prompt: q.question,
      accepted: q.accepted || [],
      explanation: q.explanation,
    };
  }
  return {
    id: `${lesson.id}__${q.id}`,
    type: 'single_choice',
    subject: lesson.subject,
    label: lesson.title,
    passage: q.passage || null,
    prompt: q.question,
    options: q.options || [],
    correct: q.correctIndex ?? 0,
    explanation: q.explanation,
  };
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function MockExamRoom({
  mockHistory = [],
  onSaveMockResult,
  onAddMistake,
  onRecordError,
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
  const [passageHighlights, setPassageHighlights] = useState({}); // { qId: [str...] }

  const questionLookup = useMemo(
    () => ({ ...DEMO_QUESTIONS, ...dynamicBank }),
    [dynamicBank]
  );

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
      const mergedBank = { ...DEMO_QUESTIONS, ...(bank || {}) };
      const allIds = presetObj.sections.flatMap((s) => s.questionIds);
      let correctCount = 0;
      for (const qId of allIds) {
        const q = mergedBank[qId];
        if (isQuestionCorrect(q, currentAnswers[qId])) {
          correctCount += 1;
        } else if (q) {
          onRecordError?.({
            questionId: qId,
            lessonId: null,
            subjectId: q.subject || 'toan',
            source: 'exam',
          });
        }
      }
      onSaveMockResult?.({
        presetId: presetObj.id,
        title: presetObj.title,
        score: correctCount,
        total: allIds.length,
      });
      try {
        window.localStorage.removeItem(ACTIVE_EXAM_KEY);
      } catch {
        // Ignore
      }
      setSubmitted(true);
    },
    [onRecordError, onSaveMockResult]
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
    setPendingRecovery(null);
    setEndTimestamp(Date.now() + durSec * 1000);
    setSecondsLeft(durSec);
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

  const handleHighlightSelection = (qId) => {
    const sel = window.getSelection();
    const txt = sel ? sel.toString().trim() : '';
    if (!txt || txt.length < 2) return;
    setPassageHighlights((prev) => ({
      ...prev,
      [qId]: [...(prev[qId] || []), txt],
    }));
    sel.removeAllRanges();
  };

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
        <div className="bento-card p-6 space-y-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-violet-500">
              <MonitorCheck className="w-4 h-4" /> Phòng Thi CBT Thực Chiến • Auto-Save F5
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Phòng Thi Thử HSA × TSA</h1>
            <p className="text-sm text-zinc-600 dark:text-[#8B949E]">
              Đồng hồ mốc tuyệt đối chống trôi giờ, khóa chuyển phần 1 chiều, tự động Split-Screen cho ngữ liệu dài (&gt;120 từ) và chẩn đoán lỗi cú pháp điền số HSA.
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
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  selectMode === id
                    ? 'bg-[#8B5CF6] text-white border-transparent'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Rule Reminder */}
        <div className="bento-card p-4 border-l-4 border-l-cyan-500 text-xs space-y-1 text-zinc-600 dark:text-[#8B949E]">
          <div className="font-bold text-zinc-900 dark:text-[#E6EDF3]">
            Nhắc luật phòng máy trước khi bấm Bắt đầu:
          </div>
          <p>
            • <strong>HSA:</strong> Điền số viết âm liền dấu <code>-1</code> (cấm <code>- 1</code>), thập phân dùng dấu chấm <code>1.5</code>, phân số tối giản <code>-3/4</code>, tuyệt đối không ghi đơn vị.
          </p>
          <p>
            • <strong>TSA:</strong> Câu Đúng/Sai nhiều ý và Kéo thả chấm theo luật <strong>All-or-Nothing</strong> (sai 1 ý mất trắng cả câu); điểm quy đổi thang 100 tính theo trọng số <code>M1:M2:M3 = 4:3:3</code>.
          </p>
        </div>

        {selectMode === 'presets' && (
          <div className="grid md:grid-cols-2 gap-4">
            {EXAM_PRESETS.map((preset) => {
              const totalQ = preset.comboOptions
                ? preset.comboOptions[hsaCombo].sections.reduce((acc, s) => acc + s.questionIds.length, 0)
                : preset.sections.reduce((acc, s) => acc + s.questionIds.length, 0);
              return (
                <div key={preset.id} className="bento-card p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-500/15 text-violet-600 dark:text-violet-300">
                        {preset.badge}
                      </span>
                      <span className="font-mono text-xs text-zinc-500 dark:text-[#8B949E]">
                        {preset.totalMinutes} phút • {totalQ} câu
                      </span>
                    </div>
                    <h2 className="text-base font-bold">{preset.title}</h2>
                    <p className="text-xs text-zinc-500 dark:text-[#8B949E]">{preset.description}</p>

                    {preset.comboOptions && (
                      <div className="pt-2 space-y-1.5">
                        <div className="text-[11px] font-mono font-bold text-cyan-500">
                          Chọn tổ hợp Phần 3:
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {Object.entries(preset.comboOptions).map(([code, opt]) => (
                            <button
                              key={code}
                              type="button"
                              onClick={() => setHsaCombo(code)}
                              className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                hsaCombo === code
                                  ? 'hsa-gradient text-white border-transparent'
                                  : 'border-zinc-200 dark:border-white/[0.08]'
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
                    onClick={() => startExam(preset)}
                    className="w-full py-2.5 rounded-xl prism-gradient text-white text-sm font-bold cursor-pointer"
                  >
                    Bắt đầu làm bài
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {selectMode === 'quick15' && (
          <div className="bento-card p-6 space-y-4">
            <h2 className="text-lg font-bold">Luyện nhanh 15 phút (10 câu ngẫu nhiên từ kho 1.560+ câu)</h2>
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setQuickSubject(s.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    quickSubject === s.id
                      ? 'bg-[#06B6D4] text-white border-transparent'
                      : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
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
              className="px-5 py-2.5 rounded-xl bg-[#06B6D4] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
            >
              {buildingExam ? 'Đang bốc đề...' : 'Bắt đầu 15 phút (10 câu)'}
            </button>
          </div>
        )}

        {selectMode === 'm3' && (
          <div className="bento-card p-6 space-y-4 border-l-4 border-l-rose-500">
            <h2 className="text-lg font-bold">Đấu trường M3 — Săn 115+ HSA / 80+ TSA</h2>
            <p className="text-sm text-zinc-600 dark:text-[#8B949E]">
              Lọc tự động 12 câu Vận dụng cao (M3) &amp; Đúng/Sai All-or-Nothing từ các môn Toán, Lí, Hóa, KHTN TSA. Mọi câu làm sai sẽ tự động ghi vào Trạm Vá Lỗ Hổng theo chu kỳ Leitner 1–3–7 ngày.
            </p>
            <button
              type="button"
              disabled={buildingExam}
              onClick={startM3Arena}
              className="px-5 py-2.5 rounded-xl bg-[#F43F5E] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
            >
              {buildingExam ? 'Đang tổng hợp câu M3...' : 'Vào Đấu trường M3 (20 phút • 12 câu)'}
            </button>
          </div>
        )}

        {mockHistory.length > 0 && (
          <div className="bento-card p-5 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8B949E]">
              Lịch sử thi thử gần đây ({mockHistory.length}/50)
            </h2>
            <div className="space-y-2">
              {mockHistory.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs sm:text-sm"
                >
                  <div>
                    <div className="font-semibold">{item.title}</div>
                    <div className="text-[11px] font-mono text-zinc-500">{item.date}</div>
                  </div>
                  <div className="font-mono font-extrabold text-violet-500">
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
  const isTsaExam = /TSA/i.test(selectedPreset.id || selectedPreset.title);
  const tsaEst100 = isTsaExam ? estimateTsaScore100(allQuestionsList, answers) : null;

  const rawPassage = currentQ?.passageText || currentQ?.passage || '';
  const isSplitScreen = !submitted && countWords(rawPassage) > 120;

  return (
    <div className="space-y-5">
      {/* Top CBT Bar */}
      <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono font-bold text-cyan-500">{currentSection.title}</div>
          <div className="text-sm font-bold">{selectedPreset.title}</div>
        </div>

        <div className="flex items-center gap-3">
          {!submitted ? (
            <div
              className={`px-3 py-1.5 rounded-lg font-mono text-sm font-extrabold inline-flex items-center gap-1.5 border ${
                secondsLeft < 300
                  ? 'border-rose-500 bg-rose-500/15 text-rose-500'
                  : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatClock(secondsLeft)}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-mono text-sm font-extrabold">
                {totalCorrect}/{allQuestionIds.length} câu
              </div>
              {tsaEst100 !== null && (
                <div className="px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-600 dark:text-rose-300 font-mono text-xs font-bold">
                  Quy đổi TSA: ~{tsaEst100}/100
                </div>
              )}
            </div>
          )}

          {!submitted ? (
            <button
              type="button"
              onClick={() => finishExam(selectedPreset, answers, dynamicBank)}
              className="px-4 py-2 rounded-xl tsa-gradient text-white text-xs font-bold cursor-pointer"
            >
              Nộp bài
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSelectedPreset(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs font-semibold cursor-pointer"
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
          <div className="lg:col-span-3 bento-card p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
              <span className="font-mono text-xs font-bold text-violet-500">
                Câu {questionIdx + 1} / {currentSection.questionIds.length}
              </span>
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
                <div className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] p-4 space-y-3 lg:max-h-[500px] lg:overflow-y-auto">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-200 dark:border-white/[0.08]">
                    <span className="text-[11px] font-mono font-bold text-cyan-500 uppercase">
                      {currentQ?.passageTitle || 'Ngữ liệu đọc hiểu'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleHighlightSelection(currentQId)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold cursor-pointer"
                      >
                        <Highlighter className="w-3 h-3" /> Tô vàng
                      </button>
                      {(passageHighlights[currentQId] || []).length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPassageHighlights((prev) => ({ ...prev, [currentQId]: [] }))
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-zinc-300 dark:border-white/10 text-[11px] cursor-pointer"
                        >
                          <Eraser className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  {(passageHighlights[currentQId] || []).length > 0 && (
                    <div className="text-[11px] bg-amber-500/10 border border-amber-500/25 rounded-lg p-2 space-y-1">
                      <span className="font-bold text-amber-600 dark:text-amber-300">Đã tô vàng:</span>{' '}
                      {(passageHighlights[currentQId] || []).map((h, i) => (
                        <span key={i} className="inline-block mr-1.5 px-1.5 py-0.5 rounded bg-amber-300/40">
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="text-sm leading-7">
                    <MathMarkdown content={rawPassage} />
                  </div>
                </div>

                <div className="lg:col-span-5 lg:max-h-[500px] lg:overflow-y-auto pr-1">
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
          <aside className="bento-card p-4 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8B949E]">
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
                        ? 'ring-2 ring-violet-500 border-violet-500 bg-violet-500/20'
                        : flagged
                          ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                          : done
                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : 'border-zinc-200 dark:border-white/[0.08] text-zinc-500'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {selectedPreset.sections.length > 1 && (
              <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.08] space-y-2">
                <div className="text-[11px] font-mono font-bold text-zinc-500">TIẾN TRÌNH CÁC PHẦN</div>
                {selectedPreset.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                      idx === sectionIdx
                        ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300 font-bold'
                        : idx < sectionIdx
                          ? 'bg-zinc-200/60 dark:bg-white/5 text-zinc-400 line-through'
                          : 'text-zinc-500'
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
        <div className="space-y-4">
          <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>
                Kết quả chi tiết ({totalCorrect}/{allQuestionIds.length} câu đúng)
              </span>
            </div>
            <div className="inline-flex p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  reviewFilter === 'all' ? 'bg-[#8B5CF6] text-white' : 'text-zinc-500'
                }`}
              >
                Tất cả ({allQuestionIds.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  reviewFilter === 'wrong' ? 'bg-[#F43F5E] text-white' : 'text-zinc-500'
                }`}
              >
                Chỉ câu sai ({allQuestionIds.length - totalCorrect})
              </button>
            </div>
          </div>

          {allQuestionIds
            .filter((qId) => reviewFilter === 'all' || !isQuestionCorrect(questionLookup[qId], answers[qId]))
            .map((qId) => {
              const q = questionLookup[qId];
              if (!q) return null;
              const ok = isQuestionCorrect(q, answers[qId]);
              const syntaxWarning = !ok ? diagnoseFillInSyntax(q, answers[qId]) : null;
              const trapTag = classifyM3Trap(q);

              return (
                <div
                  key={qId}
                  className={`bento-card p-5 space-y-3 border-l-4 ${
                    ok ? 'border-l-emerald-500' : 'border-l-rose-500'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        ok
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                      }`}
                    >
                      {ok ? 'Chính xác' : `Sai • ${trapTag}`}
                    </span>

                    {!ok && (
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
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        {pushedMistakes[qId] ? 'Đã đẩy Sổ tay' : 'Lưu vào Sổ tay'}
                      </button>
                    )}
                  </div>

                  {syntaxWarning && (
                    <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>{syntaxWarning}</span>
                    </div>
                  )}

                  <QuestionRenderer
                    question={q}
                    value={answers[qId]}
                    onChange={() => {}}
                    showSolution
                  />
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
