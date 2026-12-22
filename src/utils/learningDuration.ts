export const MINUTES_PER_SESSION = 60;
export const WEEKS_PER_MONTH = 4.33;

export interface LearningPaceEstimate {
  sessionsPerWeek: 1 | 2;
  minutesPerSession: number;
  totalSessions: number;
  weeks: number;
  monthsApprox: number;
  totalHours: number;
}

export interface LearningDurationSummary {
  totalSessions: number;
  minutesPerSession: number;
  onePerWeek: LearningPaceEstimate;
  twoPerWeek: LearningPaceEstimate;
}

export function normalizeSessionCount(totalSessions: number): number {
  if (!Number.isFinite(totalSessions)) {
    return 1;
  }
  return Math.max(1, Math.round(totalSessions));
}

export function calculateScheduleEstimate(
  totalSessions: number,
  sessionsPerWeek: 1 | 2,
  minutesPerSession = MINUTES_PER_SESSION
): LearningPaceEstimate {
  const safeSessions = normalizeSessionCount(totalSessions);
  const safeMinutes = Math.max(15, Math.round(minutesPerSession));
  const weeks = Math.ceil(safeSessions / sessionsPerWeek);
  const monthsApprox = Math.round((weeks / WEEKS_PER_MONTH) * 10) / 10;
  const totalHours = Math.round(((safeSessions * safeMinutes) / 60) * 10) / 10;

  return {
    sessionsPerWeek,
    minutesPerSession: safeMinutes,
    totalSessions: safeSessions,
    weeks,
    monthsApprox,
    totalHours,
  };
}

export function calculateLearningDuration(
  totalSessions: number,
  minutesPerSession = MINUTES_PER_SESSION
): LearningDurationSummary {
  const safeSessions = normalizeSessionCount(totalSessions);
  const safeMinutes = Math.max(15, Math.round(minutesPerSession));

  return {
    totalSessions: safeSessions,
    minutesPerSession: safeMinutes,
    onePerWeek: calculateScheduleEstimate(safeSessions, 1, safeMinutes),
    twoPerWeek: calculateScheduleEstimate(safeSessions, 2, safeMinutes),
  };
}

export function stepLevelIndex(
  currentIndex: number,
  delta: -1 | 1,
  totalLevels = 5
): number {
  const maxIndex = Math.max(0, totalLevels - 1);
  return Math.min(maxIndex, Math.max(0, currentIndex + delta));
}

export function formatMonthsDisplay(months: number): string {
  const rounded = Math.round(months * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}
