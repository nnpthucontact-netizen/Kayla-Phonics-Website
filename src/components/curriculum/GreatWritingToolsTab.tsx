import React, { useMemo, useState } from 'react';
import { BookOpen, Calculator, Calendar, CheckCircle2, Compass, Info, RotateCcw } from 'lucide-react';
import {
  calculateGreatWritingDuration,
  recommendGreatWritingLevel,
  type GreatWritingLevelId,
  type GreatWritingPace,
  type PlacementAnswers,
} from '../../utils/greatWritingTools';
import type {
  DurationCalculatorCopy,
  MergedGreatWritingLevel,
  PlacementToolCopy,
} from '../../data/greatWritingCurriculum';

interface GreatWritingToolsTabProps {
  levels: MergedGreatWritingLevel[];
  placementCopy: PlacementToolCopy;
  calculatorCopy: DurationCalculatorCopy;
  initialSelectedLevelId: GreatWritingLevelId;
  onInspectBookLevel: (levelId: GreatWritingLevelId) => void;
  onBookAssessment: (levelId: GreatWritingLevelId, goalSummary: string) => void;
}

const DEFAULT_ANSWERS: PlacementAnswers = {
  readingComprehension: 0,
  sentenceWriting: 0,
  basicGrammar: 0,
  paragraphWriting: 0,
  opinionExplanation: 0,
  priorExperience: 0,
};

export const GreatWritingToolsTab: React.FC<GreatWritingToolsTabProps> = ({
  levels,
  placementCopy,
  calculatorCopy,
  initialSelectedLevelId,
  onInspectBookLevel,
  onBookAssessment,
}) => {
  const [answers, setAnswers] = useState<PlacementAnswers>(DEFAULT_ANSWERS);
  const [calcLevelId, setCalcLevelId] = useState<GreatWritingLevelId>(initialSelectedLevelId);
  const [sessionsPerWeek, setSessionsPerWeek] = useState<1 | 2>(1);
  const [pace, setPace] = useState<GreatWritingPace>('standard');

  const placementResult = useMemo(() => recommendGreatWritingLevel(answers), [answers]);
  const recommendedItem =
    levels.find((l) => l.official.id === placementResult.recommendedLevelId) ?? levels[0];

  const activeCalcLevel =
    levels.find((l) => l.official.id === calcLevelId) ?? levels[0];

  const durationEstimate = useMemo(
    () =>
      calculateGreatWritingDuration({
        levelId: calcLevelId,
        sessionsPerWeek,
        sessionMinutes: activeCalcLevel.kayla.sessionMinutes,
        pace,
        overrideMinSessions: activeCalcLevel.kayla.estimatedMinSessions,
        overrideMaxSessions: activeCalcLevel.kayla.estimatedMaxSessions,
      }),
    [activeCalcLevel, calcLevelId, pace, sessionsPerWeek]
  );

  return (
    <div className="space-y-6" data-testid="gw-tools-tab">
      {/* PART 1: Find My Writing Level (6-question preliminary placement check) */}
      <section
        className="rounded-2xl border border-[#7CA678]/35 bg-[#FFFDF8] p-5 shadow-xs sm:p-6"
        data-testid="gw-placement-tool"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display flex items-center gap-2 text-xl font-bold text-[#2F3E2D]">
              <Compass className="h-5 w-5 text-[#4E7B4C]" aria-hidden="true" />
              <span>{placementCopy.heading}</span>
            </h3>
            <p className="mt-1 text-sm text-[#4C5C48]">{placementCopy.subtitle}</p>
            <p className="mt-1 text-xs font-medium text-[#5A6D54]">{placementCopy.ageGuidance}</p>
          </div>

          <button
            type="button"
            onClick={() => setAnswers(DEFAULT_ANSWERS)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#7CA678]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{placementCopy.resetCta}</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {placementCopy.questions.map((q) => {
            const currentVal = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#E2D9C8] bg-[#FCF9F2] p-3.5"
              >
                <div className="font-display text-xs font-bold text-[#2F3E2D] sm:text-sm">
                  {q.question}
                </div>
                <div className="mt-2.5 space-y-1.5" role="radiogroup" aria-label={q.question}>
                  {q.options.map((optLabel, scoreIdx) => {
                    const checked = currentVal === scoreIdx;
                    return (
                      <button
                        key={optLabel}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        data-testid={`placement-q-${q.id}-opt-${scoreIdx}`}
                        onClick={() => {
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: scoreIdx as 0 | 1 | 2 | 3,
                          }));
                        }}
                        className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#4E7B4C] bg-[#EDF5EB] font-semibold text-[#1F311D]'
                            : 'border-[#E6DEC9] bg-white text-[#465742] hover:bg-[#F7F3E8]'
                        }`}
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            checked ? 'text-[#4E7B4C]' : 'text-[#BCC7B7]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{optLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Preliminary Recommendation Card */}
        <div
          className="mt-5 rounded-2xl border-2 p-4 sm:p-5"
          style={{
            borderColor: recommendedItem.official.primaryColorHex,
            backgroundColor: recommendedItem.official.softTintHex,
          }}
          data-testid="gw-placement-result-card"
          data-recommended-level={recommendedItem.official.id}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div
                className="text-xs font-bold uppercase tracking-wide"
                style={{ color: recommendedItem.official.spineColorHex }}
              >
                {placementCopy.resultHeading} · {placementCopy.scoreLabel}:{' '}
                <span className="tabular-nums">
                  {placementResult.totalScore}/{placementResult.maxScore}
                </span>
              </div>
              <h4 className="font-display mt-1 text-lg font-bold text-[#2F3E2D] sm:text-xl">
                {recommendedItem.official.officialBookTitle} —{' '}
                <span style={{ color: recommendedItem.official.spineColorHex }}>
                  {recommendedItem.official.officialSubtitle}
                </span>
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#465742]">
                {recommendedItem.kayla.shortFocus}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setCalcLevelId(recommendedItem.official.id);
                  onInspectBookLevel(recommendedItem.official.id);
                }}
                data-testid="placement-view-book-btn"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#7CA678]/50 bg-white px-3.5 py-2 text-xs font-bold text-[#2F3E2D] hover:bg-[#F3F8EF] cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-[#4E7B4C]" aria-hidden="true" />
                <span>{placementCopy.viewBookCta}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onBookAssessment(
                    recommendedItem.official.id,
                    `${recommendedItem.official.officialBookTitle} (Placement score ${placementResult.totalScore}/18)`
                  )
                }
                data-testid="placement-book-assessment-btn"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: recommendedItem.official.spineColorHex }}
              >
                <span>{placementCopy.bookAssessmentCta}</span>
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl bg-white/85 px-3 py-2 text-[11px] leading-relaxed text-[#5A4C36]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7222]" aria-hidden="true" />
            <span>{placementCopy.disclaimerNote}</span>
          </div>
        </div>
      </section>

      {/* PART 2: Interactive Learning Duration Range Calculator (4.33 weeks/month) */}
      <section
        className="rounded-2xl border border-[#C8A252]/45 bg-[#FFFDF8] p-5 shadow-xs sm:p-6"
        data-testid="gw-duration-calculator"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-display flex items-center gap-2 text-xl font-bold text-[#2F3E2D]">
              <Calculator className="h-5 w-5 text-[#9A7222]" aria-hidden="true" />
              <span>{calculatorCopy.heading}</span>
            </h3>
            <p className="mt-1 text-sm text-[#4C5C48]">{calculatorCopy.subtitle}</p>
          </div>
          <span className="rounded-xl border border-[#C8A252]/40 bg-[#FAF6EC] px-3 py-1 text-xs font-bold text-[#7A5915]">
            {calculatorCopy.durationBadge}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Level Selector */}
          <div>
            <div className="mb-1.5 text-xs font-bold text-[#2F3E2D]">
              {calculatorCopy.levelLabel}
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {levels.map((lvl) => {
                const active = lvl.official.id === calcLevelId;
                return (
                  <button
                    key={lvl.official.id}
                    type="button"
                    aria-pressed={active}
                    data-testid={`calc-level-${lvl.official.levelCode}`}
                    onClick={() => setCalcLevelId(lvl.official.id)}
                    className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                      active
                        ? 'text-white shadow-xs'
                        : 'border-[#E2D9C8] bg-[#FCF9F2] text-[#3E4C3B] hover:bg-[#EFF5EC]'
                    }`}
                    style={{
                      backgroundColor: active ? lvl.official.spineColorHex : undefined,
                    }}
                  >
                    Level {lvl.official.levelCode}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weekly Frequency (1x vs 2x 60-min) */}
          <div>
            <div className="mb-1.5 text-xs font-bold text-[#2F3E2D]">
              {calculatorCopy.frequencyLabel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map((freq) => {
                const active = sessionsPerWeek === freq;
                return (
                  <button
                    key={freq}
                    type="button"
                    aria-pressed={active}
                    data-testid={`calc-freq-${freq}x`}
                    onClick={() => setSessionsPerWeek(freq)}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                      active
                        ? 'border-[#4E7B4C] bg-[#4E7B4C] text-white'
                        : 'border-[#E2D9C8] bg-[#FCF9F2] text-[#3E4C3B] hover:bg-[#EFF5EC]'
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{freq === 1 ? calculatorCopy.freq1Label : calculatorCopy.freq2Label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Learner Pace */}
          <div>
            <div className="mb-1.5 text-xs font-bold text-[#2F3E2D]">
              {calculatorCopy.paceLabel}
            </div>
            <div className="flex flex-col gap-1.5">
              {(['fast', 'standard', 'needs-reinforcement'] as GreatWritingPace[]).map((p) => {
                const active = pace === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    data-testid={`calc-pace-${p}`}
                    onClick={() => setPace(p)}
                    className={`min-h-[34px] rounded-xl border px-3 py-1.5 text-left text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#9A7222] bg-[#FAF1DA] text-[#5C410C]'
                        : 'border-[#E2D9C8] bg-[#FCF9F2] text-[#465742] hover:bg-[#FAF6EC]'
                    }`}
                  >
                    {calculatorCopy.paces[p]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Output Metrics (all tabular-nums) */}
        <div
          className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4"
          data-testid="gw-calc-results"
        >
          <div className="rounded-xl border border-[#E2D9C8] bg-[#FCF9F2] p-3.5">
            <div className="text-[11px] font-semibold text-[#5A6D54]">
              {calculatorCopy.outputs.sessionsLabel}
            </div>
            <div
              className="font-display mt-1 text-lg font-bold text-[#2F3E2D] tabular-nums"
              data-testid="gw-calc-sessions"
            >
              {durationEstimate.estimatedMinSessions}–{durationEstimate.estimatedMaxSessions}{' '}
              {calculatorCopy.sessionsUnit}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2D9C8] bg-[#FCF9F2] p-3.5">
            <div className="text-[11px] font-semibold text-[#5A6D54]">
              {calculatorCopy.outputs.hoursLabel}
            </div>
            <div
              className="font-display mt-1 text-lg font-bold text-[#2F3E2D] tabular-nums"
              data-testid="gw-calc-hours"
            >
              {durationEstimate.minHours}–{durationEstimate.maxHours} {calculatorCopy.hoursUnit}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2D9C8] bg-[#FCF9F2] p-3.5">
            <div className="text-[11px] font-semibold text-[#5A6D54]">
              {calculatorCopy.outputs.weeksLabel}
            </div>
            <div
              className="font-display mt-1 text-lg font-bold text-[#2F3E2D] tabular-nums"
              data-testid="gw-calc-weeks"
            >
              {durationEstimate.minWeeks}–{durationEstimate.maxWeeks} {calculatorCopy.weeksUnit}
            </div>
          </div>

          <div
            className="rounded-xl border p-3.5"
            style={{
              borderColor: `${activeCalcLevel.official.primaryColorHex}66`,
              backgroundColor: activeCalcLevel.official.softTintHex,
            }}
          >
            <div className="text-[11px] font-semibold text-[#465742]">
              {calculatorCopy.outputs.monthsLabel}
            </div>
            <div
              className="font-display mt-1 text-lg font-bold tabular-nums"
              style={{ color: activeCalcLevel.official.spineColorHex }}
              data-testid="gw-calc-months"
            >
              {durationEstimate.minMonths}–{durationEstimate.maxMonths}{' '}
              {calculatorCopy.monthsUnit}
            </div>
          </div>
        </div>

        {/* Recommended Home Routine & Disclaimers */}
        <div className="mt-4 rounded-xl border border-[#7CA678]/30 bg-[#F6FAF3] p-3.5 text-xs text-[#3E4C3B]">
          <div className="font-bold text-[#2F3E2D]">{calculatorCopy.outputs.routineLabel}</div>
          <p className="mt-1 leading-relaxed">{calculatorCopy.routinesByPace[pace]}</p>
        </div>

        <div className="mt-3 flex flex-col gap-1 text-[11px] text-[#5A6D54]">
          <div>
            • {calculatorCopy.outputs.monthsFormulaNote} {calculatorCopy.outputs.hoursInvariantNote}
          </div>
          <div>• {calculatorCopy.nonGuaranteeNote}</div>
        </div>
      </section>
    </div>
  );
};
