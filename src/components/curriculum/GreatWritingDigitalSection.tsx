import React from 'react';
import { BookOpen, Compass, ExternalLink, Info, Laptop, Sparkles } from 'lucide-react';
import {
  NGL_OFFICIAL_SERIES_URL,
  NGL_OFFICIAL_TOC_PDF_URL,
  NGL_SPARK_PLATFORM_URL,
  type DigitalCompanionCopy,
  type HomePracticeJourneyCopy,
} from '../../data/greatWritingCurriculum';

interface GreatWritingDigitalSectionProps {
  digitalCopy: DigitalCompanionCopy;
  homePracticeCopy?: HomePracticeJourneyCopy;
  compact?: boolean;
  levelOnlineNote?: string;
}

export const GreatWritingDigitalSection: React.FC<GreatWritingDigitalSectionProps> = ({
  digitalCopy,
  homePracticeCopy,
  compact = false,
  levelOnlineNote,
}) => {
  const iconByCardId = {
    ebook: BookOpen,
    'online-practice': Laptop,
    'guided-tasks': Sparkles,
    progress: Compass,
  } as const;

  if (compact) {
    return (
      <section
        className="rounded-2xl border border-[#C8A252]/40 bg-[#FAF6EC] p-4"
        data-testid="gw-level-digital-compact"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#9A7222]">
              {digitalCopy.sparkBadge}
            </span>
            <h4 className="font-display mt-0.5 text-sm font-bold text-[#2F3E2D]">
              {digitalCopy.heading}
            </h4>
          </div>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-[#4C5C48]">
          {levelOnlineNote ?? digitalCopy.sparkDescription}
        </p>

        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {digitalCopy.cards.slice(0, 2).map((card) => {
            const Icon = iconByCardId[card.id];
            return (
              <div
                key={card.id}
                className="rounded-xl border border-[#E2D9C8] bg-[#FFFDF9] p-2.5 text-xs"
              >
                <div className="flex items-center gap-1.5 font-bold text-[#2F3E2D]">
                  <Icon className="h-3.5 w-3.5 text-[#9A7222]" aria-hidden="true" />
                  <span>{card.title}</span>
                </div>
                <p className="mt-1 text-[11px] text-[#54664F]">{card.summary}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-white/80 px-2.5 py-2 text-[11px] leading-relaxed text-[#5A4C36]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7222]" aria-hidden="true" />
          <span>{digitalCopy.eligibilityDisclaimer}</span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2">
          <a
            href={NGL_SPARK_PLATFORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-[#C8A252]/45 bg-white px-2.5 py-1 text-[11px] font-bold text-[#7A5915] hover:bg-[#F9F2DF]"
          >
            <span>{digitalCopy.officialSparkLinkLabel}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6" data-testid="gw-digital-companion-section">
      {/* Main NGL Spark Ecosystem Hero */}
      <section className="rounded-2xl border border-[#C8A252]/45 bg-[#FFFDF8] p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#9A7222]">
              {digitalCopy.sparkBadge}
            </div>
            <h3 className="font-display mt-1 text-xl font-bold text-[#2F3E2D] sm:text-2xl">
              {digitalCopy.heading}
            </h3>
            <p className="mt-1 text-sm text-[#4C5C48]">{digitalCopy.subtitle}</p>
          </div>
        </div>

        <p className="mt-3 rounded-xl border border-[#E2D9C8] bg-[#FAF6EC] px-4 py-3 text-xs leading-relaxed text-[#465742] sm:text-sm">
          {digitalCopy.sparkDescription}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {digitalCopy.cards.map((card) => {
            const Icon = iconByCardId[card.id];
            return (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-[#7CA678]/30 bg-[#FCF9F2] p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EFE6CF] text-[#8A5D18]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h4 className="font-display text-sm font-bold text-[#2F3E2D] sm:text-base">
                      {card.title}
                    </h4>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#3E4C3B]">{card.summary}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#54664F]">
                    {card.detailNote}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Eligibility Disclaimer & Official External Links */}
        <div className="mt-4 rounded-xl border border-[#C8A252]/40 bg-[#F9F2DF]/70 p-3.5 text-xs leading-relaxed text-[#5A4C36]">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7222]" aria-hidden="true" />
            <span>{digitalCopy.eligibilityDisclaimer}</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={NGL_SPARK_PLATFORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#C8A252]/55 bg-white px-3.5 py-1.5 text-xs font-bold text-[#7A5915] hover:bg-[#FAF3E1]"
          >
            <span>{digitalCopy.officialSparkLinkLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={NGL_OFFICIAL_SERIES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#7CA678]/40 bg-white px-3.5 py-1.5 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC]"
          >
            <span>{digitalCopy.officialSeriesLinkLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={NGL_OFFICIAL_TOC_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#7CA678]/40 bg-white px-3.5 py-1.5 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC]"
          >
            <span>{digitalCopy.officialTocLinkLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Optional 5-Step Home Practice Flow */}
      {homePracticeCopy && (
        <section className="rounded-2xl border border-[#7CA678]/35 bg-[#FFFDF8] p-5 shadow-xs sm:p-6">
          <h4 className="font-display text-lg font-bold text-[#2F3E2D]">
            {homePracticeCopy.heading}
          </h4>
          <p className="mt-1 text-xs text-[#54664F] sm:text-sm">{homePracticeCopy.subtitle}</p>

          <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
            {homePracticeCopy.steps.map((step) => (
              <li
                key={step.stepNumber}
                className="flex flex-col rounded-xl border border-[#E2D9C8] bg-[#FCF9F2] p-3"
              >
                <span className="font-display flex h-7 w-7 items-center justify-center rounded-lg bg-[#4E7B4C] text-xs font-bold text-white tabular-nums">
                  {step.stepNumber}
                </span>
                <div className="mt-2 font-display text-xs font-bold text-[#2F3E2D]">
                  {step.title}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#54664F]">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};
