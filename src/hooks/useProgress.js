import { useState, useEffect, useCallback, useMemo } from 'react';
import { LESSONS } from '../data/lessons';
import { DEFAULT_ROADMAP_STAGES } from '../data/subjects';

const STORAGE_KEY = 'core_hub_v1';
const VALID_STATUSES = new Set(['not_started', 'in_progress', 'completed']);
const VALID_FLOW_MODES = new Set(['BOTH', 'HSA_ONLY', 'TSA_ONLY']);
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateString(dateStr, deltaDays) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + deltaDays);
  return getLocalDateString(d);
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

const DEFAULT_STATE = {
  progressMap: {},
  notesMap: {},
  practiceMap: {},
  mockHistory: [],
  mistakes: [],
  errorLog: [],
  studyDates: [],
  completedDatesMap: {},
  lastLessonId: null,
  studyFlowMode: 'BOTH',
  theme: 'dark',
  examDates: {
    tsaDate: '2027-03-20',
    hsaDate: '2027-04-03',
  },
  targets: {
    hsaScore: 115,
    tsaScore: 76,
    targetSchoolGroup: 'DUAL',
  },
  roadmapStages: DEFAULT_ROADMAP_STAGES,
};

function sanitizeState(raw) {
  if (!isPlainObject(raw)) {
    return { ...DEFAULT_STATE };
  }

  const progressMap = {};
  if (isPlainObject(raw.progressMap)) {
    for (const [lessonId, status] of Object.entries(raw.progressMap)) {
      if (typeof lessonId === 'string' && VALID_STATUSES.has(status)) {
        progressMap[lessonId] = status;
      }
    }
  }

  const notesMap = {};
  if (isPlainObject(raw.notesMap)) {
    for (const [lessonId, note] of Object.entries(raw.notesMap)) {
      if (typeof lessonId === 'string' && typeof note === 'string') {
        notesMap[lessonId] = note;
      }
    }
  }

  const practiceMap = {};
  if (isPlainObject(raw.practiceMap)) {
    for (const [lessonId, entry] of Object.entries(raw.practiceMap)) {
      if (typeof lessonId === 'string' && isPlainObject(entry)) {
        practiceMap[lessonId] = {
          answers: isPlainObject(entry.answers) ? entry.answers : {},
          checkedMap: isPlainObject(entry.checkedMap) ? entry.checkedMap : {},
        };
      }
    }
  }

  const mockHistory = Array.isArray(raw.mockHistory)
    ? raw.mockHistory.filter((m) => isPlainObject(m) && typeof m.title === 'string').slice(0, 20)
    : [];

  const today = getLocalDateString();
  const mistakes = Array.isArray(raw.mistakes)
    ? raw.mistakes
        .filter((item) => isPlainObject(item))
        .map((item, idx) => {
          const date =
            typeof item.date === 'string' && DATE_REGEX.test(item.date)
              ? item.date
              : today;
          const nextReviewDate =
            typeof item.nextReviewDate === 'string' && DATE_REGEX.test(item.nextReviewDate)
              ? item.nextReviewDate
              : shiftDateString(date, 7);
          return {
            id:
              typeof item.id === 'string' || typeof item.id === 'number'
                ? String(item.id)
                : `mistake_${Date.now()}_${idx}`,
            date,
            nextReviewDate,
            reviewedCount: Number.isFinite(Number(item.reviewedCount))
              ? Number(item.reviewedCount)
              : 0,
            subject: typeof item.subject === 'string' ? item.subject : 'toan',
            problemName:
              typeof item.problemName === 'string' && item.problemName.trim()
                ? item.problemName
                : 'Câu hỏi chưa đặt tên',
            reason:
              typeof item.reason === 'string' && item.reason.trim()
                ? item.reason
                : 'Hổng gốc',
            keyTakeaway:
              typeof item.keyTakeaway === 'string' ? item.keyTakeaway : '',
          };
        })
    : [];

  const errorLog = Array.isArray(raw.errorLog)
    ? raw.errorLog
        .filter((item) => isPlainObject(item) && typeof item.questionId === 'string')
        .map((item) => {
          const lastWrongAt =
            typeof item.lastWrongAt === 'string' && DATE_REGEX.test(item.lastWrongAt)
              ? item.lastWrongAt
              : today;
          const nextReviewAt =
            typeof item.nextReviewAt === 'string' && DATE_REGEX.test(item.nextReviewAt)
              ? item.nextReviewAt
              : shiftDateString(lastWrongAt, 7);
          const consecutiveCorrect = Number.isFinite(Number(item.consecutiveCorrect))
            ? Math.max(0, Number(item.consecutiveCorrect))
            : 0;
          return {
            questionId: item.questionId,
            lessonId: typeof item.lessonId === 'string' ? item.lessonId : null,
            subjectId: typeof item.subjectId === 'string' ? item.subjectId : 'toan',
            source: item.source === 'exam' ? 'exam' : 'lesson',
            wrongCount: Number.isFinite(Number(item.wrongCount))
              ? Math.max(1, Number(item.wrongCount))
              : 1,
            consecutiveCorrect,
            lastWrongAt,
            nextReviewAt,
            mastered: Boolean(item.mastered) || consecutiveCorrect >= 2,
          };
        })
    : [];

  const studyDatesSet = new Set();
  if (Array.isArray(raw.studyDates)) {
    for (const d of raw.studyDates) {
      if (typeof d === 'string' && DATE_REGEX.test(d)) {
        studyDatesSet.add(d);
      }
    }
  }

  const completedDatesMap = {};
  if (isPlainObject(raw.completedDatesMap)) {
    for (const [lessonId, d] of Object.entries(raw.completedDatesMap)) {
      if (
        typeof lessonId === 'string' &&
        typeof d === 'string' &&
        DATE_REGEX.test(d) &&
        progressMap[lessonId] === 'completed'
      ) {
        completedDatesMap[lessonId] = d;
        studyDatesSet.add(d);
      }
    }
  }

  const studyDates = Array.from(studyDatesSet).sort();

  const studyFlowMode = VALID_FLOW_MODES.has(raw.studyFlowMode)
    ? raw.studyFlowMode
    : 'BOTH';

  const theme = raw.theme === 'light' ? 'light' : 'dark';

  const rawTsa =
    isPlainObject(raw.examDates) && DATE_REGEX.test(raw.examDates.tsaDate)
      ? raw.examDates.tsaDate
      : DEFAULT_STATE.examDates.tsaDate;
  const rawHsa =
    isPlainObject(raw.examDates) && DATE_REGEX.test(raw.examDates.hsaDate)
      ? raw.examDates.hsaDate
      : DEFAULT_STATE.examDates.hsaDate;

  const examDates = {
    tsaDate: rawTsa === '2028-01-16' ? DEFAULT_STATE.examDates.tsaDate : rawTsa,
    hsaDate: rawHsa === '2028-03-18' ? DEFAULT_STATE.examDates.hsaDate : rawHsa,
  };

  const VALID_TRACKS = new Set(['DUAL', 'TSA_HUST', 'HSA_NEU_UET', 'BOTH_FTU_PTIT']);
  const targets = {
    hsaScore:
      isPlainObject(raw.targets) && Number.isFinite(Number(raw.targets.hsaScore))
        ? Math.min(150, Math.max(0, Number(raw.targets.hsaScore)))
        : DEFAULT_STATE.targets.hsaScore,
    tsaScore:
      isPlainObject(raw.targets) && Number.isFinite(Number(raw.targets.tsaScore))
        ? Math.min(100, Math.max(0, Number(raw.targets.tsaScore)))
        : DEFAULT_STATE.targets.tsaScore,
    targetSchoolGroup:
      isPlainObject(raw.targets) && VALID_TRACKS.has(raw.targets.targetSchoolGroup)
        ? raw.targets.targetSchoolGroup
        : DEFAULT_STATE.targets.targetSchoolGroup,
  };

  const roadmapStages =
    Array.isArray(raw.roadmapStages) && raw.roadmapStages.length > 0
      ? raw.roadmapStages.map((st, idx) => ({
          ...(DEFAULT_ROADMAP_STAGES[idx] || {}),
          ...(isPlainObject(st) ? st : {}),
          tasks: Array.isArray(st?.tasks) ? st.tasks : [],
        }))
      : DEFAULT_ROADMAP_STAGES;

  return {
    progressMap,
    notesMap,
    practiceMap,
    mockHistory,
    mistakes,
    errorLog,
    studyDates,
    completedDatesMap,
    lastLessonId: typeof raw.lastLessonId === 'string' ? raw.lastLessonId : null,
    studyFlowMode,
    theme,
    examDates,
    targets,
    roadmapStages,
  };
}

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return sanitizeState(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function useProgress() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const setStatus = useCallback((lessonId, status) => {
    if (!lessonId || !VALID_STATUSES.has(status)) return;
    const today = getLocalDateString();

    setState((prev) => {
      const nextProgressMap = { ...prev.progressMap, [lessonId]: status };
      const nextCompletedDatesMap = { ...prev.completedDatesMap };

      if (status === 'completed') {
        nextCompletedDatesMap[lessonId] = nextCompletedDatesMap[lessonId] || today;
      } else {
        delete nextCompletedDatesMap[lessonId];
      }

      const studyDatesSet = new Set(prev.studyDates);
      if (status === 'in_progress' || status === 'completed') {
        studyDatesSet.add(today);
      }

      return {
        ...prev,
        progressMap: nextProgressMap,
        completedDatesMap: nextCompletedDatesMap,
        studyDates: Array.from(studyDatesSet).sort(),
        lastLessonId: lessonId,
      };
    });
  }, []);

  const saveNote = useCallback((lessonId, text) => {
    if (!lessonId) return;
    setState((prev) => ({
      ...prev,
      notesMap: {
        ...prev.notesMap,
        [lessonId]: typeof text === 'string' ? text : '',
      },
    }));
  }, []);

  const saveLessonPractice = useCallback((lessonId, answers, checkedMap) => {
    if (!lessonId) return;
    const today = getLocalDateString();
    setState((prev) => ({
      ...prev,
      practiceMap: {
        ...prev.practiceMap,
        [lessonId]: {
          answers: answers || {},
          checkedMap: checkedMap || {},
        },
      },
      studyDates: Array.from(new Set([...prev.studyDates, today])).sort(),
      lastLessonId: lessonId,
    }));
  }, []);

  const addMockResult = useCallback((entry) => {
    if (!entry) return;
    const today = getLocalDateString();
    const record = {
      id: `mock_${Date.now()}`,
      presetId: entry.presetId || 'demo',
      title: entry.title || 'Đề thi thử',
      date: today,
      score: Number(entry.score || 0),
      total: Number(entry.total || 0),
    };
    setState((prev) => ({
      ...prev,
      mockHistory: [record, ...(prev.mockHistory || [])].slice(0, 20),
      studyDates: Array.from(new Set([...prev.studyDates, today])).sort(),
    }));
  }, []);

  const addMistake = useCallback((item) => {
    const today = getLocalDateString();
    const newItem = {
      id: `mistake_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      date: today,
      nextReviewDate: item?.nextReviewDate || shiftDateString(today, 7),
      reviewedCount: 0,
      subject: item?.subject || 'toan',
      problemName: (item?.problemName || 'Câu hỏi chưa đặt tên').trim(),
      reason: item?.reason || 'Hổng gốc',
      keyTakeaway: (item?.keyTakeaway || '').trim(),
    };

    setState((prev) => ({
      ...prev,
      mistakes: [newItem, ...prev.mistakes],
      studyDates: Array.from(new Set([...prev.studyDates, today])).sort(),
    }));
    return newItem;
  }, []);

  const markMistakeReviewed = useCallback((id) => {
    const today = getLocalDateString();
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) =>
        m.id === id
          ? {
              ...m,
              reviewedCount: (m.reviewedCount || 0) + 1,
              nextReviewDate: shiftDateString(today, 7),
            }
          : m
      ),
    }));
  }, []);

  const deleteMistake = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.id !== id),
    }));
  }, []);

  const recordError = useCallback(({ questionId, lessonId = null, subjectId = 'toan', source = 'lesson' }) => {
    if (!questionId) return;
    const today = getLocalDateString();
    const nextReview = shiftDateString(today, 7);

    setState((prev) => {
      const list = prev.errorLog || [];
      const existingIdx = list.findIndex(
        (item) => item.questionId === questionId && (item.lessonId || null) === (lessonId || null)
      );

      let nextErrorLog;
      if (existingIdx >= 0) {
        nextErrorLog = list.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                wrongCount: (item.wrongCount || 1) + 1,
                consecutiveCorrect: 0,
                lastWrongAt: today,
                nextReviewAt: nextReview,
                mastered: false,
              }
            : item
        );
      } else {
        const entry = {
          questionId,
          lessonId: lessonId || null,
          subjectId: subjectId || 'toan',
          source: source === 'exam' ? 'exam' : 'lesson',
          wrongCount: 1,
          consecutiveCorrect: 0,
          lastWrongAt: today,
          nextReviewAt: nextReview,
          mastered: false,
        };
        nextErrorLog = [entry, ...list];
      }

      return {
        ...prev,
        errorLog: nextErrorLog,
        studyDates: Array.from(new Set([...prev.studyDates, today])).sort(),
      };
    });
  }, []);

  const attemptErrorReview = useCallback((questionId, lessonId, isCorrect) => {
    if (!questionId) return;
    const today = getLocalDateString();

    setState((prev) => ({
      ...prev,
      errorLog: (prev.errorLog || []).map((item) => {
        if (item.questionId !== questionId || (item.lessonId || null) !== (lessonId || null)) {
          return item;
        }
        if (isCorrect) {
          const nextConsecutive = (item.consecutiveCorrect || 0) + 1;
          const mastered = nextConsecutive >= 2;
          return {
            ...item,
            consecutiveCorrect: nextConsecutive,
            mastered,
            nextReviewAt: shiftDateString(today, mastered ? 30 : 7),
          };
        }
        return {
          ...item,
          wrongCount: (item.wrongCount || 1) + 1,
          consecutiveCorrect: 0,
          mastered: false,
          lastWrongAt: today,
          nextReviewAt: shiftDateString(today, 7),
        };
      }),
      studyDates: Array.from(new Set([...prev.studyDates, today])).sort(),
    }));
  }, []);

  const deleteErrorLogItem = useCallback((questionId, lessonId = null) => {
    setState((prev) => ({
      ...prev,
      errorLog: (prev.errorLog || []).filter(
        (item) => !(item.questionId === questionId && (item.lessonId || null) === (lessonId || null))
      ),
    }));
  }, []);

  const setStudyFlowMode = useCallback((mode) => {
    if (!VALID_FLOW_MODES.has(mode)) return;
    setState((prev) => ({ ...prev, studyFlowMode: mode }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setExamDates = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      examDates: { ...prev.examDates, ...updates },
    }));
  }, []);

  const setTargets = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      targets: { ...prev.targets, ...updates },
    }));
  }, []);

  const toggleRoadmapTask = useCallback((stageId, taskId) => {
    const today = getLocalDateString();
    setState((prev) => {
      let becameDone = false;
      const nextStages = prev.roadmapStages.map((stage) =>
        stage.id === stageId
          ? {
              ...stage,
              tasks: (stage.tasks || []).map((t) => {
                if (t.id !== taskId) return t;
                becameDone = !t.done;
                return { ...t, done: !t.done };
              }),
            }
          : stage
      );
      const nextStudyDates = becameDone
        ? Array.from(new Set([...prev.studyDates, today])).sort()
        : prev.studyDates;
      return {
        ...prev,
        roadmapStages: nextStages,
        studyDates: nextStudyDates,
      };
    });
  }, []);

  const addRoadmapTask = useCallback((stageId, text) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      roadmapStages: prev.roadmapStages.map((stage) =>
        stage.id === stageId
          ? {
              ...stage,
              tasks: [
                ...stage.tasks,
                { id: `task_${Date.now()}`, text: clean, done: false },
              ],
            }
          : stage
      ),
    }));
  }, []);

  const setLastLessonId = useCallback((lessonId) => {
    setState((prev) => ({ ...prev, lastLessonId: lessonId }));
  }, []);

  const exportData = useCallback(() => {
    const payload = {
      app: 'Core-Hub',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'core-hub-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [state]);

  const importData = useCallback((file) => {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('Chưa chọn tệp JSON.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          const candidate = parsed?.data && isPlainObject(parsed.data) ? parsed.data : parsed;
          const sanitized = sanitizeState(candidate);
          setState(sanitized);
          resolve(sanitized);
        } catch {
          reject(new Error('Tệp JSON không hợp lệ hoặc bị hỏng.'));
        }
      };
      reader.onerror = () => reject(new Error('Không thể đọc tệp đã chọn.'));
      reader.readAsText(file);
    });
  }, []);

  const resetData = useCallback(() => {
    setState({ ...DEFAULT_STATE });
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const streak = useMemo(() => {
    const dateSet = new Set(state.studyDates);
    if (dateSet.size === 0) return 0;
    const today = getLocalDateString();
    const yesterday = shiftDateString(today, -1);
    let cursor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null;
    if (!cursor) return 0;
    let count = 0;
    while (dateSet.has(cursor)) {
      count += 1;
      cursor = shiftDateString(cursor, -1);
    }
    return count;
  }, [state.studyDates]);

  const todayCount = useMemo(() => {
    const today = getLocalDateString();
    const validIds = new Set(LESSONS.map((l) => l.id));
    return Object.entries(state.completedDatesMap).filter(
      ([id, d]) => validIds.has(id) && d === today && state.progressMap[id] === 'completed'
    ).length;
  }, [state.completedDatesMap, state.progressMap]);

  return {
    ...state,
    streak,
    todayCount,
    setStatus,
    saveNote,
    saveLessonPractice,
    addMockResult,
    addMistake,
    markMistakeReviewed,
    deleteMistake,
    recordError,
    attemptErrorReview,
    deleteErrorLogItem,
    setStudyFlowMode,
    toggleTheme,
    setExamDates,
    setTargets,
    toggleRoadmapTask,
    addRoadmapTask,
    setLastLessonId,
    exportData,
    importData,
    resetData,
  };
}
