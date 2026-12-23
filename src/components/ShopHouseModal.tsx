import React, { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Home,
  Layers,
  MessageCircle,
  PenTool,
  Shapes,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import shopHouseBannerImg from '../assets/images/shop_house_banner_1797989616135.jpg';
import { SHOP_HOUSE_COPY, ShopShelfIcon } from '../data/shopHouseConfig';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { ContactChannelsBar } from './ContactChannelsBar';
import { LandmarkModalShell } from './LandmarkModalShell';

interface ShopHouseModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  onGoToReceptionist: () => void;
}

function renderShelfIcon(icon: ShopShelfIcon) {
  switch (icon) {
    case 'layers':
      return Layers;
    case 'shapes':
      return Shapes;
    case 'book-open':
      return BookOpen;
    case 'pen-tool':
      return PenTool;
    case 'sparkles':
      return Sparkles;
    case 'home':
      return Home;
  }
}

export const ShopHouseModal: React.FC<ShopHouseModalProps> = ({
  open,
  onClose,
  lang,
  onGoToReceptionist,
}) => {
  const copy = SHOP_HOUSE_COPY[lang] ?? SHOP_HOUSE_COPY.vi;
  const common = TOWN_TRANSLATIONS[lang].common;
  const [activeShelf, setActiveShelf] = useState<string>('all');

  const visibleItems =
    activeShelf === 'all' ? copy.items : copy.items.filter((i) => i.id === activeShelf);

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={copy.modalTitle}
      subtitle={copy.modalSubtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#FBF3E8]"
      maxWidthClass="max-w-5xl"
      watermarkVariant="shop"
      theme="shop-house"
    >
      <div className="space-y-6" data-testid="shop-house-modal-content">
        {/* Boutique Storefront Split Hero */}
        <section className="overflow-hidden rounded-[22px] border border-[#D8BFA3] bg-[#FFFDF9] shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-12 md:items-stretch">
            <div className="relative h-52 w-full md:col-span-6 md:h-auto md:min-h-[250px]">
              <img
                src={shopHouseBannerImg}
                alt={copy.modalTitle}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2C1C10]/30 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#2C1C10]/10"
              />
            </div>

            <div className="flex flex-col justify-center gap-3 p-5 sm:p-7 md:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-[#9A4E34]">
                {copy.awningKicker}
              </p>
              <h3 className="font-display text-xl font-bold leading-snug text-[#2E231A] sm:text-2xl [text-wrap:balance]">
                {copy.heroTitle}
              </h3>
              <p className="text-sm leading-relaxed text-[#5A493A]">{copy.heroBody}</p>
            </div>
          </div>
        </section>

        {/* Shelf Filter Tabs + Product Shelf Grid */}
        <section aria-labelledby="shop-house-shelves-heading" className="space-y-4">
          <div className="flex flex-col gap-3 border-b border-[#E7D8C3] pb-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h4
                id="shop-house-shelves-heading"
                className="font-display text-lg font-bold text-[#2E231A]"
              >
                {copy.shelfSectionTitle}
              </h4>
              <p className="mt-0.5 text-xs text-[#6B5846]">{copy.shelfSectionSub}</p>
            </div>

            <div
              role="tablist"
              aria-label={copy.shelfSectionTitle}
              className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F4EADD] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeShelf === 'all'}
                onClick={() => setActiveShelf('all')}
                className={`kp-pressable rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                  activeShelf === 'all'
                    ? 'bg-[#FFFDF9] text-[#2E231A] shadow-xs'
                    : 'text-[#6A5745] hover:text-[#2E231A]'
                }`}
              >
                {copy.filterAll}
              </button>
              {copy.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeShelf === item.id}
                  onClick={() => setActiveShelf(item.id)}
                  className={`kp-pressable rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                    activeShelf === item.id
                      ? 'bg-[#FFFDF9] text-[#9A4E34] shadow-xs'
                      : 'text-[#6A5745] hover:text-[#2E231A]'
                  }`}
                >
                  {item.shelfNo}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => {
              const IconComp = renderShelfIcon(item.icon);
              return (
                <article
                  key={item.id}
                  data-testid={`shop-house-shelf-${item.id}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DFCEB8] bg-[#FFFDF9] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Wooden shelf top trim matching the physical shop house */}
                  <div
                    aria-hidden="true"
                    className="h-1.5 w-full"
                    style={{ backgroundColor: item.accentHex }}
                  />

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: item.softBgHex,
                          color: item.accentHex,
                        }}
                      >
                        <IconComp className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <span className="text-[11px] font-medium text-[#7B6855] tabular-nums">
                        {item.shelfNo}
                        <span aria-hidden="true" className="mx-1.5 text-[#C5B29A]">·</span>
                        {item.ageHint}
                      </span>
                    </div>

                    <h5 className="font-display mt-4 text-base font-bold leading-snug text-[#2E231A]">
                      {item.title}
                    </h5>
                    <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-[#5C4B3C]">
                      {item.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-dashed border-[#E7D8C3] pt-3.5">
                      {item.shopeeUrl ? (
                        <a
                          href={item.shopeeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="kp-pressable inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#D94A2A] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#BC3D20]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{copy.buttonOpenShopee}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#D6C1A6] bg-[#F8F1E7] px-4 py-2 text-xs font-semibold text-[#7E6A56] cursor-not-allowed"
                        >
                          <ShoppingBag className="h-3.5 w-3.5 opacity-65" aria-hidden="true" />
                          <span>{copy.buttonUpcoming}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Shopkeeper Note & Direct Contact */}
        <section className="flex flex-col gap-4 rounded-2xl border border-[#DFCEB8] bg-[#FAF3E8]/75 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="space-y-2">
            <div className="flex items-start gap-2.5">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#4A7344]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-[#2E231A]">{copy.noteTitle}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#5C4B3C]">{copy.noteBody}</p>
              </div>
            </div>
            <ContactChannelsBar lang={lang} variant="compact" popoverPosition="top" />
          </div>
          <button
            type="button"
            onClick={onGoToReceptionist}
            className="kp-pressable inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl bg-[#9A4E34] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#823E27] cursor-pointer whitespace-nowrap"
          >
            {copy.ctaLabel}
          </button>
        </section>
      </div>
    </LandmarkModalShell>
  );
};
