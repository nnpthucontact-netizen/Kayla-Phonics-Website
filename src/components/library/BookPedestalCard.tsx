import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ExternalLink, ImagePlus, ShoppingBag } from 'lucide-react';
import type { BookLibraryUiBundle } from '../../data/bookLibraryUi';
import type { BookLevelDisplayEntry } from '../../utils/bookLibrary';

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
      className="group flex h-full w-full min-w-[264px] max-w-[300px] shrink-0 flex-col rounded-2xl border border-[#DDD2BE] bg-[#FFFDF9] p-4 text-left shadow-[0_2px_10px_rgba(47,62,45,0.05)] transition-all duration-200 hover:border-[#7CA678]/70 hover:shadow-[0_12px_28px_rgba(47,62,45,0.1)]"
    >
      {/* Interactive Stage + Book Metadata button (never nests <a> inside <button>) */}
      <button
        type="button"
        onClick={() => onSelect(level.id)}
        className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] rounded-xl cursor-pointer"
      >
        {/* Museum Exhibition Pedestal Stage (Flat front-facing 2D cover(s) over circular disc) */}
        <div
          className="relative flex h-[252px] w-full flex-col items-center justify-end overflow-hidden rounded-xl border border-[#EFE6D5] px-3 pb-4 pt-5"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #FAF5EA 68%, #F1E9D8 100%)',
          }}
        >
          {/* Subtle gallery lighting halo */}
          <div
            className="pointer-events-none absolute inset-x-5 top-3 h-28 rounded-full opacity-55 blur-xl"
            style={{ backgroundColor: level.soft_tint_hex || '#F4F8F2' }}
            aria-hidden="true"
          />

          {/* Upright 2D Real Cover Container */}
          <div className="relative z-10 flex flex-1 w-full items-end justify-center pb-0.5 transition-transform duration-200 ease-out group-hover:-translate-y-1.5">
            {showRealCover && showCompanionCover ? (
              <div className="flex items-end justify-center gap-2">
                <div className="flex flex-col items-center">
                  <img
                    src={resolvedCoverUrl!}
                    alt={`${series.title} — ${level.level_name} ${ui.purchase.studentBookTag}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    data-testid={`book-cover-img-${level.id}`}
                    className="h-[176px] w-auto max-w-[116px] rounded-[4px] border border-[#D8CCB7]/80 bg-white object-contain shadow-[0_14px_22px_-8px_rgba(32,44,30,0.34)]"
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
                    className="h-[164px] w-auto max-w-[106px] rounded-[4px] border border-[#D8CCB7]/80 bg-white object-contain shadow-[0_12px_20px_-8px_rgba(32,44,30,0.28)]"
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
                className="max-h-[192px] w-auto max-w-[158px] rounded-[4px] border border-[#D8CCB7]/80 bg-white object-contain shadow-[0_14px_22px_-8px_rgba(32,44,30,0.34)]"
              />
            ) : (
              <div
                data-testid={`book-cover-placeholder-${level.id}`}
                className="flex h-[188px] w-[142px] flex-col items-center justify-between rounded-[5px] border border-[#C8B99E] bg-[#FDFBF5] p-3 text-center shadow-[0_14px_22px_-8px_rgba(32,44,30,0.22)]"
                style={{
                  borderTopWidth: '4px',
                  borderTopColor: level.accent_color_hex || series.accent_color_hex || '#4E7B4C',
                }}
              >
                <div className="w-full">
                  <div className="text-[8.5px] font-bold uppercase leading-tight tracking-wider text-[#6A7865]">
                    {series.publisher}
                  </div>
                  <div className="mt-1 line-clamp-2 font-display text-xs font-bold leading-snug text-[#2F3E2D]">
                    {level.level_name}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1.5 px-1">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D6C7AA] bg-[#F7F1E3] text-[#8B6A2B]">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-bold text-[#6E5625]">
                    {ui.card.missingCoverTitle}
                  </span>
                </div>

                <div className="w-full border-t border-[#E9DFCD] pt-1.5 text-[9px] font-medium leading-tight text-[#788473]">
                  {ui.card.missingCoverHint}
                </div>
              </div>
            )}
          </div>

          {/* Circular Museum Exhibition Display Disc Underneath Book */}
          <div
            className="relative z-0 -mt-3 flex w-[242px] flex-col items-center"
            aria-hidden="true"
          >
            {/* Soft book-to-disc contact shadow */}
            <div className="relative z-20 -mb-5 h-3.5 w-[184px] rounded-[50%] bg-[#243222]/24 blur-[4px] transition-all duration-200 group-hover:w-[170px] group-hover:opacity-75" />

            {/* Top circular disc face in perspective */}
            <div
              className="relative z-10 flex h-9 w-full items-center justify-center rounded-[50%] border border-[#C8A252]/65 shadow-[inset_0_2px_6px_rgba(255,255,255,0.95)]"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 35%, #FFFFFF 0%, #F5ECDA 58%, #E3D3B4 100%)',
              }}
            >
              <div className="h-5 w-[198px] rounded-[50%] border border-[#C8A252]/35" />
            </div>

            {/* Subtle plinth thickness beneath circular disc */}
            <div
              className="-mt-4 h-3.5 w-[234px] rounded-b-[50%] border-x border-b border-[#C2B08C]/75 shadow-[0_8px_16px_rgba(47,62,45,0.18)]"
              style={{
                background:
                  'linear-gradient(90deg, #D5C4A1 0%, #F4EBDA 45%, #D9C8A5 100%)',
              }}
            />
          </div>
        </div>

        {/* Book Metadata (Clean editorial typography, zero-pill separators) */}
        <div className="mt-3.5 flex flex-1 flex-col justify-between">
          <div>
            <div className="truncate text-[11px] font-bold uppercase tracking-wide text-[#5B7758]">
              {series.publisher} · {series.subject}
            </div>
            <h4 className="mt-1 line-clamp-2 font-display text-base font-bold leading-snug text-[#2F3E2D]">
              {level.level_name}
            </h4>
            {level.subtitle && (
              <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[#5A6D54]">
                {level.subtitle}
              </p>
            )}
          </div>

          <div className="mt-3 border-t border-[#ECE4D5] pt-2.5">
            {level.age_group && (
              <div className="text-[11px] font-semibold text-[#5A6D54] tabular-nums">
                {level.age_group}
              </div>
            )}

            <div className="mt-1 flex items-center justify-between gap-2 text-xs font-bold text-[#3E4C3B]">
              <span className="inline-flex items-center gap-1 tabular-nums text-[#4E7B4C]">
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {unitCount} {ui.card.unitsLabel} · {totalLessons} {ui.card.lessonsLabel}
                </span>
              </span>
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 text-[#4E7B4C] transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </button>

      {/* External Purchase & Platform Links (outside <button> for valid HTML semantics) */}
      {hasLinks && (
        <div className="mt-3 flex flex-col gap-1.5 border-t border-[#ECE4D5] pt-2.5">
          {level.order_set_url && (
            <a
              href={level.order_set_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`card-order-set-link-${level.id}`}
              className="inline-flex min-h-[34px] items-center justify-between gap-2 rounded-xl border border-[#C8A252]/55 bg-[#FAF4E3] px-3 py-1.5 text-[11px] font-bold text-[#7A5915] transition-colors hover:bg-[#F3E7C8]"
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
              className="inline-flex min-h-[34px] items-center justify-between gap-2 rounded-xl border border-[#7CA678]/45 bg-[#F2F7F0] px-3 py-1.5 text-[11px] font-semibold text-[#365B34] transition-colors hover:bg-[#E6F1E3]"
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
              className="inline-flex min-h-[34px] items-center justify-between gap-2 rounded-xl border border-[#5B8AC2]/45 bg-[#F1F6FC] px-3 py-1.5 text-[11px] font-semibold text-[#2E527F] transition-colors hover:bg-[#E4EEF9]"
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
