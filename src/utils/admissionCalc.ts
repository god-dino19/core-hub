export interface SubjectGapResult {
  subject: string;
  current: number;
  max: number;
  recommendedGain: number;
  priority: 'high' | 'medium' | 'low';
  reason: string;
}

export interface PriorityDecayResult {
  areaBase: number;
  rawScore30: number;
  bonusApplied: number;
  finalScore30: number;
}

export const PRIORITY_AREA_BASE: Record<string, number> = {
  KV1: 0.75,
  KV2_NT: 0.5,
  KV2: 0.25,
  KV3: 0,
};

/**
 * Calculates Ministry of Education decayed priority bonus above 22.5/30:
 * bonus = ((30 - total) / 7.5) * baseBonus
 */
export function computePriorityDecay(
  rawScore30: number,
  areaCode: string,
  extraBonus = 0
): PriorityDecayResult {
  const clampedScore = Math.max(0, Math.min(30, Number(rawScore30) || 0));
  const areaBase = PRIORITY_AREA_BASE[areaCode] ?? 0;
  // Per Thông tư 95/2026: international certificate bonus capped at 0.50 on 30-point scale in 2027
  const cappedCert = Math.max(0, Math.min(0.5, Number(extraBonus) || 0));
  const combinedBase = areaBase + cappedCert;

  const bonusApplied =
    clampedScore < 22.5
      ? combinedBase
      : Math.max(0, ((30 - clampedScore) / 7.5) * combinedBase);

  const roundedBonus = Number(bonusApplied.toFixed(2));
  return {
    areaBase,
    rawScore30: Number(clampedScore.toFixed(2)),
    bonusApplied: roundedBonus,
    finalScore30: Number(Math.min(30, clampedScore + roundedBonus).toFixed(2)),
  };
}

/**
 * Estimates score conversion from THPT (30-point scale) or HSA/TSA to a unified 30-point scale
 * and computes realistic gap-closing suggestions by subject.
 */
export function simulateScoreGap(params: {
  examType: 'HSA' | 'TSA';
  targetTotal: number;
  currentSections: { subject: string; current: number; max: number }[];
}): {
  currentTotal: number;
  gap: number;
  achievable: boolean;
  suggestions: SubjectGapResult[];
} {
  const currentTotal = params.currentSections.reduce((sum, s) => sum + s.current, 0);
  const totalMax = params.currentSections.reduce((sum, s) => sum + s.max, 0);
  const clampedTarget = Math.max(0, Math.min(totalMax, params.targetTotal));
  const gap = Math.max(0, Number((clampedTarget - currentTotal).toFixed(1)));

  if (gap === 0) {
    return {
      currentTotal,
      gap: 0,
      achievable: true,
      suggestions: params.currentSections.map((s) => ({
        subject: s.subject,
        current: s.current,
        max: s.max,
        recommendedGain: 0,
        priority: 'low',
        reason: 'Đã chạm/vượt ngưỡng mục tiêu — giữ phong độ bằng đề tổng hợp.',
      })),
    };
  }

  // Weight allocation proportionally to remaining headroom (max - current)
  const totalHeadroom = params.currentSections.reduce(
    (sum, s) => sum + Math.max(0, s.max - s.current),
    0
  );

  let remainingGap = gap;
  const suggestions = params.currentSections
    .map((s, idx) => {
      const headroom = Math.max(0, s.max - s.current);
      if (headroom === 0 || totalHeadroom === 0) {
        return {
          subject: s.subject,
          current: s.current,
          max: s.max,
          recommendedGain: 0,
          priority: 'low' as const,
          reason: 'Đã tối đa khung điểm phần này.',
        };
      }
      const share = (headroom / totalHeadroom) * gap;
      const gain =
        idx === params.currentSections.length - 1
          ? Math.min(headroom, Math.max(0, Math.round(remainingGap)))
          : Math.min(headroom, Math.max(0, Math.round(share)));
      remainingGap -= gain;

      const pct = s.current / s.max;
      const priority: 'high' | 'medium' | 'low' =
        pct < 0.65 ? 'high' : pct < 0.8 ? 'medium' : 'low';
      const reason =
        priority === 'high'
          ? 'Dư địa tăng điểm lớn nhất — ưu tiên vá gốc & luyện M1–M2 trước.'
          : priority === 'medium'
            ? 'Tối ưu tốc độ & giảm sai ngớ ngẩn ở nhóm câu M2.'
            : 'Nền tốt — tập trung săn câu phân hóa M3 để bứt phá.';

      return {
        subject: s.subject,
        current: s.current,
        max: s.max,
        recommendedGain: gain,
        priority,
        reason,
      };
    })
    .sort((a, b) => b.recommendedGain - a.recommendedGain);

  return {
    currentTotal,
    gap,
    achievable: gap <= totalHeadroom,
    suggestions,
  };
}
