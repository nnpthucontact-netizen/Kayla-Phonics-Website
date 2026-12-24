import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, ExternalLink, Lightbulb, Sparkles } from 'lucide-react';
import {
  INSPIRATION_CONTENT,
  InspirationCategory,
  KAYLA_TIKTOK_URL,
} from '../data/inspirationContent';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { ContactChannelsBar } from './ContactChannelsBar';
import { LandmarkModalShell } from './LandmarkModalShell';
import { FeltCampsiteBanner } from './TownArtwork';

interface InspirationModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  onExploreCurriculum: () => void;
  onBookTrial: () => void;
}

const CATEGORIES: InspirationCategory[] = [
  'all',
  'phonics',
  'montessori',
  'parenting',
  'home-activity',
];

export const InspirationModal: React.FC<InspirationModalProps> = ({
  open,
  onClose,
  lang,
  onExploreCurriculum,
  onBookTrial,
}) => {
  const [category, setCategory] = useState<InspirationCategory>('all');
  const content = INSPIRATION_CONTENT[lang];
  const common = TOWN_TRANSLATIONS[lang].common;

  const visibleArticles = useMemo(() => {
    if (category === 'all') return content.articles;
    return content.articles.filter((art) => art.category === category);
  }, [content.articles, category]);

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={content.title}
      subtitle={content.subtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#FBF2DB]"
      maxWidthClass="max-w-4xl"
      watermarkVariant="inspiration"
      theme="inspiration"
    >
      {/* Handcrafted Needle-Felted Storybook Campsite Banner */}
      <div className="mb-4 overflow-hidden rounded-2xl border border-[#D4B475]/45 bg-[#FFFDF8] shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <FeltCampsiteBanner
              className="h-36 w-full sm:h-full"
              alt={content.title}
            />
          </div>
          <div className="flex flex-col justify-center p-4 sm:col-span-7">
            <h3 className="font-display text-base font-bold text-[#3E4C3B]">
              {content.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#5A4B2E]">
              {content.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Official TikTok @kaylaphonics Showcase Card */}
      <a
        href={KAYLA_TIKTOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="inspiration-tiktok-link"
        className="kp-pressable mb-4 flex flex-col gap-3 rounded-2xl border-2 border-[#C8DCE4] bg-gradient-to-r from-[#172126] via-[#1C2A32] to-[#23323C] p-4 text-white shadow-sm transition-transform hover:scale-[1.005] sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/25">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M16.5 3v3.1c1.1 1 2.4 1.6 3.9 1.7V11c-1.5-.1-2.8-.6-3.9-1.4V15a5.5 5.5 0 1 1-4.7-5.4v3.3a2.3 2.3 0 1 0 1.6 2.2V3h3.1Z"
                fill="#FFFFFF"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#8FE5EA]">
              {content.tiktokEyebrow}
            </div>
            <div className="font-display text-sm font-bold text-white sm:text-base">
              {content.tiktokTitle}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-white/80">
              {content.tiktokDesc}
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl bg-[#FE2C55] px-4 py-2 text-xs font-bold text-white shadow-xs sm:self-center">
          <span>{content.tiktokCta}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </a>

      {/* Category Filter */}
      <div
        className="mb-5 flex flex-wrap gap-1.5 rounded-2xl border border-[#D4B475]/35 bg-[#FCF8ED] p-1.5"
        role="group"
        aria-label="Inspiration topics"
      >
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={active}
              className={`min-h-[34px] rounded-xl px-3.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B67E26] cursor-pointer ${
                active
                  ? 'bg-[#B67E26] text-white'
                  : 'text-[#5A4B2E] hover:bg-white/80'
              }`}
            >
              {content.categories[cat]}
            </button>
          );
        })}
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" data-testid="inspiration-articles-grid">
        {visibleArticles.map((article) => (
          <article
            key={article.id}
            className="flex flex-col justify-between rounded-2xl border border-[#D4B475]/40 bg-[#FFFDF8] p-5"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                <span className="rounded-lg bg-[#F9F2DF] px-2.5 py-1 text-[#96651A]">
                  {content.categories[article.category]}
                </span>
                <span className="inline-flex items-center gap-2 text-[#6B604C]">
                  <span>{article.ageTag}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {article.readTime}
                  </span>
                </span>
              </div>

              <h3 className="mt-3 font-display text-base font-bold leading-snug text-[#3E4C3B]">
                {article.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#54664F]">{article.summary}</p>

              <div className="mt-3.5 border-t border-[#D4B475]/25 pt-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5B8759]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{content.takeawaysHeading}</span>
                </div>
                <ul className="mt-1.5 space-y-1.5 text-xs text-[#465742]">
                  {article.keyTakeaways.map((point) => (
                    <li key={point} className="flex items-start gap-1.5">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B8759]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#8EB685]/35 bg-[#F4F9F1] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#497047]">
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{content.homeActionHeading}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#3E4C3B]">{article.homeAction}</p>
            </div>
          </article>
        ))}
      </div>

      {/* Guided Journey Action Bar + Direct Contact Channels */}
      <div className="mt-6 flex flex-col gap-3 border-t border-[#D4B475]/30 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <ContactChannelsBar lang={lang} variant="compact" popoverPosition="top" />
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onExploreCurriculum}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#7CA678]/40 bg-[#F4F8F0] px-4 py-2 text-xs font-semibold text-[#3E4C3B] transition-colors hover:bg-[#E7F1E2] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#5B8759]" aria-hidden="true" />
            <span>{content.ctaToCurriculum}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onBookTrial}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C66B5B] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#AE5849] cursor-pointer"
          >
            <span>{content.ctaToTrial}</span>
          </button>
        </div>
      </div>
    </LandmarkModalShell>
  );
};
