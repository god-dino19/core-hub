function normalizeText(val) {
  return String(val ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function matchesAccepted(input, acceptedList = []) {
  const norm = normalizeText(input);
  if (!norm) return false;
  return acceptedList.some((acc) => normalizeText(acc) === norm);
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
