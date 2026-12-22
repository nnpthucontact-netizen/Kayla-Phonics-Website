import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import type { GalleryUiCopy } from '../../data/oxfordPhonicsCurriculum';
import {
  calculateLearningDuration,
  formatMonthsDisplay,
} from '../../utils/learningDuration';

interface LearningDurationCalculatorProps {
  estimatedSessions: number;
  ui: GalleryUiCopy;
  accentHex: string;
  softTintHex: string;
}

export const LearningDurationCalculator: React.FC<LearningDurationCalculatorProps> = ({
  estimatedSessions,
  ui,
  accentHex,
  softTintHex,
}) => {
  const duration = calculateLearningDuration(estimatedSessions);

  return (
    <section
      aria-label={ui.durationTitle}
      className="rounded-2xl border border-[#7CA678]/35 bg-[#FFFDF9] p-4"
      data-testid="learning-duration-calculator"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="font-display flex items-center gap-2 text-sm font-bold text-[#3E4C3B]">
            <Clock className="h-4 w-4 shrink-0" style={{ color: accentHex }} aria-hidden="true" />
            <span>{ui.durationTitle}</span>
          </h4>
          <p className="mt-0.5 text-xs text-[#5A6D54]">{ui.durationSubtitle}</p>
        </div>

        <div
          className="rounded-xl px-3 py-1.5 text-right tabular-nums"
          style={{ backgroundColor: softTintHex }}
        >
          <div className="text-[11px] font-semibold text-[#5A6D54]">
            {ui.estimatedSessionsLabel}
          </div>
          <div className="font-display text-sm font-bold" style={{ color: accentHex }}>
            {duration.totalSessions} {ui.sessionsUnit} · {ui.sessionMinutesNote}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div
          className="rounded-xl border border-[#E2D9C8] bg-[#FCF9F2] p-3"
          data-testid="duration-pace-1x"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#465742]">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7E66]" aria-hidden="true" />
            <span>{ui.paceOneLabel}</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="font-display text-lg font-bold text-[#2F3E2D]">
              {duration.onePerWeek.weeks} {ui.weeksUnit}
            </span>
            <span className="text-xs font-medium text-[#5A6D54]">
              ({ui.monthsPrefix} {formatMonthsDisplay(duration.onePerWeek.monthsApprox)}{' '}
              {ui.monthsUnit} · {duration.onePerWeek.totalHours} {ui.hoursUnit})
            </span>
          </div>
        </div>

        <div
          className="rounded-xl border bg-[#FFFDF9] p-3"
          style={{ borderColor: `${accentHex}55`, backgroundColor: softTintHex }}
          data-testid="duration-pace-2x"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: accentHex }}>
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{ui.paceTwoLabel}</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="font-display text-lg font-bold text-[#2F3E2D]">
              {duration.twoPerWeek.weeks} {ui.weeksUnit}
            </span>
            <span className="text-xs font-medium text-[#465742]">
              ({ui.monthsPrefix} {formatMonthsDisplay(duration.twoPerWeek.monthsApprox)}{' '}
              {ui.monthsUnit} · {duration.twoPerWeek.totalHours} {ui.hoursUnit})
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
