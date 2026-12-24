import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ExternalLink, ImagePlus, ShoppingBag } from 'lucide-react';
import type { BookLibraryUiBundle } from '../../data/bookLibraryUi';
import type { BookLevelDisplayEntry } from '../../utils/bookLibrary';
import { isOxfordReadingTreeLevel, OxfordReadingTreeCover } from './OxfordReadingTreeCover';

interface BookPedestalCardProps {
  entry: BookLevelDisplayEntry;
  ui: BookLibraryUiBundle;
  onSelect: (levelId: string) => void;
}

export const BookPedestalCard: React.FC<BookPedestalCardProps> = ({
  entry,
  ui,
  onSelect,
}) => {
  const { series, level, resolvedCoverUrl, unitCount, totalLessons } = entry;
  const [imgError, setImgError] = useState(false);
  const [companionError, setCompanionError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedCoverUrl]);

  useEffect(() => {
    setCompanionError(false);
  }, [level.companion_cover_url]);

  const showRealCover = Boolean(resolvedCoverUrl && !imgError);
  const showCompanionCover = Boolean(level.companion_cover_url && !companionError);
  const hasLinks = Boolean(
    level.order_set_url || level.practice_workbook_url || level.companion_platform_url
  );

  return (
    <article
      data-testid={`book-pedestal-card-${level.id}`}
      className="group flex h-full w-full min-w-0 max-w-full flex-col rounded-2xl border border-[#D4E3E8] bg-white p-3.5 text-left shadow-[0_4px_16px_rgba(32,72,88,0.06)] transition-all duration-200 hover:border-[#5EA4C6] hover:shadow-[0_14px_30px_rgba(32,72,88,0.12)] sm:min-w-[264px] sm:max-w-[300px] sm:shrink-0 sm:p-4"
    >
      {/* Interactive Stage + Book Metadata button (never nests <a> inside <button>) */}
      <button
        type="button"
        onClick={() => onSelect(level.id)}
        className="flex flex-1 min-w-0 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3A84A8] rounded-xl cursor-pointer"
      >
        {/* Airy Pastel Gallery Stage (Flat front-facing 2D cover(s) floating over soft pastel oval) */}
        <div
          className="relative flex h-[236px] w-full flex-col items-center justify-end overflow-hidden rounded-xl border border-[#E2EEF2] px-3 pb-4 pt-5 sm:h-[248px]"
          style={{
            background: `radial-gradient(circle at 50% 30%, #FFFFFF 0%, ${level.soft_tint_hex || '#EEF6FA'} 78%, #E4F0F4 100%)`,
          }}
        >
          {/* Decorative corner accent bar */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 h-1.5 w-8 rounded-full opacity-75"
            style={{ backgroundColor: level.accent_color_hex || series.accent_color_hex || '#3A84A8' }}
          />

          {/* Upright 2D Cover Container */}
          <div className="relative z-10 flex w-full flex-1 items-end justify-center pb-1 transition-transform duration-200 ease-out group-hover:-translate-y-1.5">
            {isOxfordReadingTreeLevel(level.id) ? (
              <OxfordReadingTreeCover levelId={level.id} size="card" />
            ) : showRealCover && showCompanionCover ? (
              <div className="flex items-end justify-center gap-2">
                <div className="flex flex-col items-center">
                  <img
                    src={resolvedCoverUrl!}
                    alt={`${series.title} — ${level.level_name} ${ui.purchase.studentBookTag}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    data-testid={`book-cover-img-${level.id}`}
                    className="h-[168px] w-auto max-w-[106px] rounded-[6px] border border-white bg-white object-contain shadow-[0_14px_24px_-8px_rgba(24,56,68,0.3)] sm:h-[176px] sm:max-w-[116px]"
                  />
                </div>
                <div className="flex flex-col items-center">
                  <img
                    src={level.companion_cover_url!}
                    alt={`${series.title} — ${level.level_name} ${ui.purchase.workbookTag}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setCompanionError(true)}
                    data-testid={`book-companion-cover-img-${level.id}`}
                    className="h-[154px] w-auto max-w-[96px] rounded-[6px] border border-white bg-white object-contain shadow-[0_12px_22px_-8px_rgba(24,56,68,0.24)] sm:h-[164px] sm:max-w-[106px]"
                  />
                </div>
              </div>
            ) : showRealCover ? (
              <img
                src={resolvedCoverUrl!}
                alt={`${series.title} — ${level.level_name}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                data-testid={`book-cover-img-${level.id}`}
                className="max-h-[186px] w-auto max-w-[156px] rounded-[6px] border border-white bg-white object-contain shadow-[0_14px_24px_-8px_rgba(24,56,68,0.3)]"
              />
            ) : (
              <div
                data-testid={`book-cover-placeholder-${level.id}`}
                className="flex h-[180px] w-[138px] flex-col items-center justify-between rounded-[8px] border border-[#CFE0E6] bg-white p-3 text-center shadow-[0_14px_24px_-8px_rgba(24,56,68,0.18)]"
                style={{
                  borderTopWidth: '4px',
                  borderTopColor: level.accent_color_hex || series.accent_color_hex || '#3A84A8',
                }}
              >
                <div className="w-full">
                  <div className="text-[8.5px] font-bold uppercase leading-tight tracking-wider text-[#58747D]">
                    {series.publisher}
                  </div>
                  <div className="mt-1 line-clamp-2 font-display text-xs font-bold leading-snug text-[#1B3A42]">
                    {level.level_name}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1.5 px-1">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFE0E6] bg-[#F2F8FB] text-[#3A84A8]">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-bold text-[#2E5E73]">
                    {ui.card.missingCoverTitle}
                  </span>
                </div>

                <div className="w-full border-t border-[#E6F0F4] pt-1.5 text-[9px] font-medium leading-tight text-[#6A838A]">
                  {ui.card.missingCoverHint}
                </div>
              </div>
            )}
          </div>

          {/* Crisp Frosted Gallery Display Oval Underneath Book */}
          <div className="relative z-0 -mt-2 flex w-[82%] max-w-[228px] flex-col items-center" aria-hidden="true">
            <div className="h-3.5 w-[86%] rounded-[50%] bg-[#1F424D]/16 blur-[4px] transition-all duration-200 group-hover:w-[76%] group-hover:opacity-70" />
            <div className="-mt-2.5 h-4 w-full rounded-[50%] border border-white bg-white/85 shadow-[0_6px_14px_rgba(32,72,88,0.12)]" />
          </div>
        </div>

        {/* Book Metadata */}
        <div className="mt-3.5 flex min-w-0 flex-1 flex-col justify-between">
          <div className="min-w-0">
            <div className="truncate text-[11px] font-bold uppercase tracking-wide text-[#3A84A8]">
              {series.publisher} · {series.subject}
            </div>
            <h4 className="mt-1 line-clamp-2 font-display text-base font-bold leading-snug text-[#1B3A42]">
              {level.level_name}
            </h4>
            {level.subtitle && (
              <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[#526E76]">
                {level.subtitle}
              </p>
            )}
          </div>

          <div className="mt-3 border-t border-[#E5EFF3] pt-2.5">
            {level.age_group && (
              <div className="text-[11px] font-semibold text-[#526E76] tabular-nums">
                {level.age_group}
              </div>
            )}

            <div className="mt-1 flex items-center justify-between gap-2 text-xs font-bold text-[#1F424A]">
              <span className="inline-flex min-w-0 items-center gap-1 tabular-nums text-[#2F7558]">
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {unitCount} {ui.card.unitsLabel} · {totalLessons} {ui.card.lessonsLabel}
                </span>
              </span>
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 text-[#3A84A8] transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </button>

      {/* External Purchase & Platform Links */}
      {hasLinks && (
        <div className="mt-3 flex min-w-0 flex-col gap-1.5 border-t border-[#E5EFF3] pt-2.5">
          {level.order_set_url && (
            <a
              href={level.order_set_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`card-order-set-link-${level.id}`}
              className="inline-flex min-h-[34px] max-w-full items-center justify-between gap-2 rounded-xl border border-[#F0CFC9] bg-[#FDF4F2] px-3 py-1.5 text-[11px] font-bold text-[#A14536] transition-colors hover:bg-[#FCE6E2]"
            >
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {level.order_label || ui.purchase.orderSetShortLabel}
                </span>
              </span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
            </a>
          )}

          {level.practice_workbook_url && (
            <a
              href={level.practice_workbook_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`card-practice-link-${level.id}`}
              className="inline-flex min-h-[34px] max-w-full items-center justify-between gap-2 rounded-xl border border-[#BFE3CF] bg-[#F1FAF5] px-3 py-1.5 text-[11px] font-semibold text-[#236345] transition-colors hover:bg-[#E2F4EA]"
            >
              <span className="min-w-0 truncate">
                {ui.purchase.practiceShortPrefix}: {level.practice_workbook_title || level.level_name}
                {level.practice_workbook_note ? ` (${level.practice_workbook_note})` : ''}
              </span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
            </a>
          )}

          {level.companion_platform_url && (
            <a
              href={level.companion_platform_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`card-platform-link-${level.id}`}
              className="inline-flex min-h-[34px] max-w-full items-center justify-between gap-2 rounded-xl border border-[#BDDCEB] bg-[#F0F7FB] px-3 py-1.5 text-[11px] font-semibold text-[#215C7C] transition-colors hover:bg-[#E1F0F8]"
            >
              <span className="min-w-0 truncate">
                {level.companion_platform_label || 'Online Platform'}
              </span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </article>
  );
};
