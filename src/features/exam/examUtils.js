import {
  normalizeShortAnswer,
  scoreTrueFalseProgressive,
} from '../../utils/labEngines/logicDataEngine';

function normalizeText(val) {
  return String(val ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function matchesAccepted(input, acceptedList = []) {
  const norm = normalizeShortAnswer(String(input ?? ''));
  const textNorm = normalizeText(input);
  if (!norm && !textNorm) return false;
  return acceptedList.some((acc) => {
    const accShort = normalizeShortAnswer(String(acc ?? ''));
    const accText = normalizeText(acc);
    return (norm && accShort && norm === accShort) || (textNorm && accText && textNorm === accText);
  });
}

export function isQuestionAnswered(question, answer) {
  if (!question) return false;
  switch (question.type) {
    case 'single_choice':
      return typeof answer === 'number';
    case 'multi_choice':
      return Array.isArray(answer) && answer.length > 0;
    case 'true_false_matrix':
      return Boolean(
        answer &&
          typeof answer === 'object' &&
          question.statements.every((st) => typeof answer[st.id] === 'boolean')
      );
    case 'drag_drop':
      return (
        Array.isArray(answer) &&
        answer.length === question.correct.length &&
        answer.every((v) => typeof v === 'string' && v.length > 0)
      );
    case 'fill_in':
      if (Array.isArray(question.blanks)) {
        return (
          Array.isArray(answer) &&
          answer.length === question.blanks.length &&
          answer.every((v) => typeof v === 'string' && v.trim().length > 0)
        );
      }
      return typeof answer === 'string' && answer.trim().length > 0;
    default:
      return false;
  }
}

export function getTrueFalseCorrectCount(question, answer) {
  if (!question || question.type !== 'true_false_matrix' || !Array.isArray(question.statements)) {
    return { correctCount: 0, total: 0 };
  }
  const total = question.statements.length;
  if (!answer || typeof answer !== 'object') {
    return { correctCount: 0, total };
  }
  const correctCount = question.statements.filter((st) => answer[st.id] === st.correct).length;
  return { correctCount, total };
}

export function isQuestionCorrect(question, answer) {
  if (!question) return false;
  switch (question.type) {
    case 'single_choice':
      return answer === question.correct;
    case 'multi_choice': {
      if (!Array.isArray(answer)) return false;
      const sortedA = [...answer].sort((a, b) => a - b);
      const sortedC = [...question.correct].sort((a, b) => a - b);
      return (
        sortedA.length === sortedC.length &&
        sortedA.every((val, i) => val === sortedC[i])
      );
    }
    case 'true_false_matrix':
      return Boolean(
        answer &&
          question.statements.every((st) => answer[st.id] === st.correct)
      );
    case 'drag_drop': {
      if (!Array.isArray(answer) || answer.length !== question.correct.length) {
        return false;
      }
      if (Array.isArray(question.unorderedGroups)) {
        const matchedIndices = new Set();
        for (const group of question.unorderedGroups) {
          const expectedSet = group.map((idx) => question.correct[idx]).sort();
          const actualSet = group.map((idx) => answer[idx]).sort();
          if (expectedSet.some((val, i) => val !== actualSet[i])) {
            return false;
          }
          group.forEach((idx) => matchedIndices.add(idx));
        }
        return question.correct.every(
          (val, i) => matchedIndices.has(i) || answer[i] === val
        );
      }
      return question.correct.every((val, i) => answer[i] === val);
    }
    case 'fill_in':
      if (Array.isArray(question.blanks)) {
        return (
          Array.isArray(answer) &&
          question.blanks.every((blank, i) =>
            matchesAccepted(answer[i], blank.accepted)
          )
        );
      }
      return (
        typeof answer === 'string' && matchesAccepted(answer, question.accepted)
      );
    default:
      return false;
  }
}

/**
 * Returns question score in [0, 1].
 * For 4-statement GDPT 2018 true_false_matrix when progressiveTF = true:
 *   1 right -> 0.10, 2 right -> 0.25, 3 right -> 0.50, 4 right -> 1.00
 */
export function getQuestionScore(question, answer, { progressiveTF = true } = {}) {
  if (!question) return 0;
  if (
    progressiveTF &&
    question.type === 'true_false_matrix' &&
    Array.isArray(question.statements) &&
    question.statements.length === 4
  ) {
    const { correctCount } = getTrueFalseCorrectCount(question, answer);
    return scoreTrueFalseProgressive(correctCount);
  }
  return isQuestionCorrect(question, answer) ? 1 : 0;
}

export function getQuestionFormatKey(question) {
  if (!question) return 'single_choice';
  if (question.type === 'single_choice' && !(question.passage || question.passageText)) {
    return 'single_choice';
  }
  if (question.type === 'fill_in') return 'fill_in';
  if (question.type === 'true_false_matrix') return 'true_false_matrix';
  return 'cluster_interactive';
}

export function getQuestionFormatLabel(formatKey) {
  switch (formatKey) {
    case 'single_choice':
      return 'Trắc nghiệm 1/4';
    case 'fill_in':
      return 'Trả lời ngắn';
    case 'true_false_matrix':
      return 'Đúng / Sai (4 ý)';
    case 'cluster_interactive':
    default:
      return 'Ngữ liệu / Kéo thả / Đa chọn';
  }
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function diagnoseFillInSyntax(question, answer) {
  if (!question || question.type !== 'fill_in' || typeof answer !== 'string') return null;
  if (isQuestionCorrect(question, answer)) return null;

  const raw = answer.trim();
  if (!raw) return null;
  const accepted = Array.isArray(question.accepted) ? question.accepted : [];

  // 1. Space after minus sign: "- 1" -> "-1"
  if (/^-\s+\d/.test(raw)) {
    const fixed = raw.replace(/^-\s+/, '-');
    if (matchesAccepted(fixed, accepted)) {
      return `Lỗi cú pháp phòng máy: thừa khoảng trắng sau dấu âm ("${raw}" → phải viết liền "${fixed}").`;
    }
  }

  // 2. Attached units: "12 cm", "50%", "25 g", "40 ngày"
  const unitMatch = raw.match(/^(-?\d+(?:[.,]\d+)?(?:\/\d+)?)\s*([a-zA-ZÀ-ỹ%°/]+.*)$/);
  if (unitMatch) {
    const numericPart = unitMatch[1].replaceAll(',', '.');
    if (matchesAccepted(numericPart, accepted)) {
      return `Lỗi cú pháp phòng máy: dính đơn vị "${unitMatch[2]}" vào ô điền số ("${raw}" → chỉ nhập "${numericPart}").`;
    }
  }

  // 3. Unreduced fraction: "2/4" -> "1/2"
  const fracMatch = raw.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den !== 0) {
      const g = gcd(num, den);
      if (g > 1) {
        const reduced = `${num / g}/${den / g}`;
        if (matchesAccepted(reduced, accepted) || matchesAccepted(String(num / den), accepted)) {
          return `Lỗi cú pháp phân số: "${raw}" chưa rút gọn tối giản (viết "${reduced}").`;
        }
      }
    }
  }

  return null;
}

export function estimateTsaScore100(questions = [], answers = {}) {
  let weightedEarned = 0;
  let weightedTotal = 0;
  for (const q of questions) {
    if (!q) continue;
    const text = `${q.label || ''} ${q.prompt || ''}`;
    const weight =
      /M3/i.test(text) || q.type === 'true_false_matrix' || q.type === 'drag_drop'
        ? 3
        : /M2/i.test(text) || q.type === 'multi_choice'
          ? 3
          : 4;
    weightedTotal += weight;
    weightedEarned += weight * getQuestionScore(q, answers[q.id], { progressiveTF: true });
  }
  if (weightedTotal === 0) return 0;
  return Math.round((weightedEarned / weightedTotal) * 1000) / 10;
}
