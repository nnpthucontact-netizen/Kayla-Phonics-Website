import { WEEKS_PER_MONTH } from './learningDuration.ts';

export type GreatWritingLevelId = 'gw-f' | 'gw-1' | 'gw-2' | 'gw-3' | 'gw-4' | 'gw-5';
export type GreatWritingPace = 'fast' | 'standard' | 'needs-reinforcement';

export interface GreatWritingRangeConfig {
  levelId: GreatWritingLevelId;
  minSessions: number;
  maxSessions: number;
}

export const GREAT_WRITING_LEVEL_RANGES: Record<GreatWritingLevelId, GreatWritingRangeConfig> = {
  'gw-f': { levelId: 'gw-f', minSessions: 36, maxSessions: 50 },
  'gw-1': { levelId: 'gw-1', minSessions: 24, maxSessions: 32 },
  'gw-2': { levelId: 'gw-2', minSessions: 30, maxSessions: 40 },
  'gw-3': { levelId: 'gw-3', minSessions: 24, maxSessions: 34 },
  'gw-4': { levelId: 'gw-4', minSessions: 22, maxSessions: 30 },
  'gw-5': { levelId: 'gw-5', minSessions: 28, maxSessions: 40 },
};

export interface GreatWritingDurationInput {
  levelId: GreatWritingLevelId;
  sessionsPerWeek: 1 | 2;
  sessionMinutes?: number;
  pace: GreatWritingPace;
  overrideMinSessions?: number;
  overrideMaxSessions?: number;
}

export interface GreatWritingDurationEstimate {
  levelId: GreatWritingLevelId;
  sessionsPerWeek: 1 | 2;
  sessionMinutes: number;
  pace: GreatWritingPace;
  baseMinSessions: number;
  baseMaxSessions: number;
  estimatedMinSessions: number;
  estimatedMaxSessions: number;
  minHours: number;
  maxHours: number;
  minWeeks: number;
  maxWeeks: number;
  minMonths: number;
  maxMonths: number;
}

export function calculateGreatWritingDuration(
  input: GreatWritingDurationInput
): GreatWritingDurationEstimate {
  const defaults = GREAT_WRITING_LEVEL_RANGES[input.levelId] ?? GREAT_WRITING_LEVEL_RANGES['gw-f'];
  const rawMin = input.overrideMinSessions ?? defaults.minSessions;
  const rawMax = input.overrideMaxSessions ?? defaults.maxSessions;
  const baseMin = Math.max(4, Math.round(Math.min(rawMin, rawMax)));
  const baseMax = Math.max(baseMin, Math.round(Math.max(rawMin, rawMax)));

  const span = baseMax - baseMin;
  let estMin = baseMin;
  let estMax = baseMax;

  if (input.pace === 'fast') {
    estMin = baseMin;
    estMax = Math.max(baseMin, Math.round(baseMin + span * 0.4));
  } else if (input.pace === 'standard') {
    estMin = Math.round(baseMin + span * 0.25);
    estMax = Math.max(estMin, Math.round(baseMin + span * 0.75));
  } else {
    estMin = Math.round(baseMin + span * 0.55);
    estMax = baseMax;
  }

  const sessionsPerWeek: 1 | 2 = input.sessionsPerWeek === 2 ? 2 : 1;
  const sessionMinutes = Math.max(30, Math.round(input.sessionMinutes ?? 60));

  // Total instructional hours depend strictly on session count * duration, never weekly cadence
  const minHours = Math.round(((estMin * sessionMinutes) / 60) * 10) / 10;
  const maxHours = Math.round(((estMax * sessionMinutes) / 60) * 10) / 10;

  const minWeeks = Math.ceil(estMin / sessionsPerWeek);
  const maxWeeks = Math.ceil(estMax / sessionsPerWeek);

  const minMonths = Math.round((minWeeks / WEEKS_PER_MONTH) * 10) / 10;
  const maxMonths = Math.round((maxWeeks / WEEKS_PER_MONTH) * 10) / 10;

  return {
    levelId: input.levelId,
    sessionsPerWeek,
    sessionMinutes,
    pace: input.pace,
    baseMinSessions: baseMin,
    baseMaxSessions: baseMax,
    estimatedMinSessions: estMin,
    estimatedMaxSessions: estMax,
    minHours,
    maxHours,
    minWeeks,
    maxWeeks,
    minMonths,
    maxMonths,
  };
}

export interface PlacementAnswers {
  readingComprehension: 0 | 1 | 2 | 3;
  sentenceWriting: 0 | 1 | 2 | 3;
  basicGrammar: 0 | 1 | 2 | 3;
  paragraphWriting: 0 | 1 | 2 | 3;
  opinionExplanation: 0 | 1 | 2 | 3;
  priorExperience: 0 | 1 | 2 | 3;
}

export interface PlacementRecommendation {
  recommendedLevelId: GreatWritingLevelId;
  totalScore: number;
  maxScore: 18;
}

export function recommendGreatWritingLevel(answers: PlacementAnswers): PlacementRecommendation {
  const clamp = (v: number) => Math.max(0, Math.min(3, Math.round(v)));
  const reading = clamp(answers.readingComprehension);
  const sentence = clamp(answers.sentenceWriting);
  const grammar = clamp(answers.basicGrammar);
  const paragraph = clamp(answers.paragraphWriting);
  const opinion = clamp(answers.opinionExplanation);
  const experience = clamp(answers.priorExperience);

  const totalScore = reading + sentence + grammar + paragraph + opinion + experience;

  let recommendedLevelId: GreatWritingLevelId = 'gw-f';
  if (totalScore <= 3 || sentence === 0) {
    recommendedLevelId = 'gw-f';
  } else if (totalScore <= 6 || paragraph === 0) {
    recommendedLevelId = 'gw-1';
  } else if (totalScore <= 9 || (paragraph <= 1 && opinion <= 1)) {
    recommendedLevelId = 'gw-2';
  } else if (totalScore <= 12) {
    recommendedLevelId = 'gw-3';
  } else if (totalScore <= 15) {
    recommendedLevelId = 'gw-4';
  } else {
    recommendedLevelId = 'gw-5';
  }

  return {
    recommendedLevelId,
    totalScore,
    maxScore: 18,
  };
}
