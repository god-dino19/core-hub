import {
  matchSignalsForText,
  type ProblemSignal,
} from './problemSignalMatcher.ts';

export interface EnrichableQuestion {
  id: string;
  subject?: string;
  label?: string;
  prompt?: string;
  options?: string[];
  statements?: Array<{ text?: string }>;
  coreLogic?: string;
  trapWarning?: string;
  linkedLessonId?: string | null;
  linkedLabId?: string | null;
  linkedLabPreset?: string | null;
  problemType?: string;
  signalIds?: string[];
  triggerPhrases?: string[];
  primarySignalId?: string;
  [key: string]: unknown;
}

function cleanStemForMatching(text: string): string {
  return String(text || '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\circ/g, '°')
    .replace(/\\prime/g, "'")
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\int/g, '∫')
    .replace(/\\angle/g, '∠')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\$/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Attach verified problemType, signalIds[], triggerPhrases[], and fill missing/thin
 * coreLogic & trapWarning without overwriting richer existing editorial content.
 */
export function enrichQuestionWithSignals<T extends EnrichableQuestion>(q: T): T {
  if (!q || !q.prompt || typeof q.prompt !== 'string') {
    return q;
  }

  const promptClean = cleanStemForMatching(`${q.prompt} ${q.label || ''}`);
  let matches = matchSignalsForText(promptClean, q.subject, 3);

  if (matches.length === 0) {
    const stmtText = Array.isArray(q.statements) ? q.statements.map((s) => s.text || '').join(' ') : '';
    const optText = Array.isArray(q.options) ? q.options.join(' ') : '';
    const fallbackClean = cleanStemForMatching(`${promptClean} ${stmtText} ${optText}`);
    matches = matchSignalsForText(fallbackClean, q.subject, 2);
  }

  const primarySignal: ProblemSignal | undefined = matches[0]?.signal;
  const signalIds: string[] = matches.map((m) => m.signal.id);
  const triggerPhrases: string[] = Array.from(
    new Set(matches.flatMap((m) => m.matchedPhrases))
  ).slice(0, 4);

  // Only tag when the stem itself contains a verified trigger phrase (no lesson-link guessing).
  if (!primarySignal || triggerPhrases.length === 0) {
    return q;
  }

  const existingCore = typeof q.coreLogic === 'string' ? q.coreLogic.trim() : '';
  const existingTrap = typeof q.trapWarning === 'string' ? q.trapWarning.trim() : '';

  return {
    ...q,
    problemType: q.problemType || primarySignal.problemType,
    signalIds: q.signalIds && q.signalIds.length > 0 ? q.signalIds : signalIds,
    triggerPhrases:
      q.triggerPhrases && q.triggerPhrases.length > 0 ? q.triggerPhrases : triggerPhrases,
    primarySignalId: q.primarySignalId || primarySignal.id,
    coreLogic:
      existingCore.length >= 16
        ? q.coreLogic
        : `${primarySignal.firstMove} (${primarySignal.methodOrFormula})`,
    trapWarning: existingTrap.length >= 12 ? q.trapWarning : primarySignal.trapWarning,
    linkedLessonId: q.linkedLessonId || primarySignal.linkedLessonId,
    linkedLabId: q.linkedLabId || primarySignal.linkedLabId || null,
    linkedLabPreset: q.linkedLabPreset || primarySignal.linkedLabPreset || null,
  };
}

export function enrichQuestionMap<T extends Record<string, EnrichableQuestion>>(questionMap: T): T {
  const out: Record<string, EnrichableQuestion> = {};
  for (const [id, q] of Object.entries(questionMap)) {
    out[id] = enrichQuestionWithSignals(q);
  }
  return out as T;
}
