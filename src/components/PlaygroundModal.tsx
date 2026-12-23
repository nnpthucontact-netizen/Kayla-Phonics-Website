import React from 'react';
import { ArrowRight, BookOpen, Store, Trees } from 'lucide-react';
import playgroundBannerImg from '../assets/images/playground_coming_soon_banner_1797956119041.jpg';
import { PLAYGROUND_COPY } from '../data/playgroundConfig';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { LandmarkModalShell } from './LandmarkModalShell';

interface PlaygroundModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  onGoToShopHouse: () => void;
  onGoToSchool: () => void;
}

export const PlaygroundModal: React.FC<PlaygroundModalProps> = ({
  open,
  onClose,
  lang,
  onGoToShopHouse,
  onGoToSchool,
}) => {
  const copy = PLAYGROUND_COPY[lang] ?? PLAYGROUND_COPY.vi;
  const common = TOWN_TRANSLATIONS[lang].common;

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={copy.modalTitle}
      subtitle={copy.modalSubtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#F4F9F0]"
      maxWidthClass="max-w-3xl"
      watermarkVariant="playground"
      theme="playground"
    >
      <div className="space-y-5" data-testid="playground-modal-content">
        <div className="overflow-hidden rounded-[22px] border border-[#CFE0C2] bg-[#FFFDF8] shadow-xs">
          <div className="relative h-56 w-full sm:h-64">
            <img
              src={playgroundBannerImg}
              alt={copy.modalTitle}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="space-y-2 p-5 sm:p-6">
            <h3 className="font-display flex items-center gap-2 text-xl font-bold text-[#2F3F2B] sm:text-2xl [text-wrap:balance]">
              <Trees className="h-5 w-5 shrink-0 text-[#5B8759]" aria-hidden="true" />
              <span>{copy.parkHeadline}</span>
            </h3>
            <p className="text-sm leading-relaxed text-[#4E5F49]">{copy.parkBody}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE6D2] bg-[#FBFDF8] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-[#4D5E48] sm:text-[13px]">{copy.visitShopNote}</p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoToSchool}
              className="kp-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#C6D5BD] bg-white px-3.5 py-1.5 text-xs font-bold text-[#3A4C36] hover:bg-[#F3F8EE] cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#5B8759]" aria-hidden="true" />
              <span>{copy.visitSchoolCta}</span>
            </button>
            <button
              type="button"
              onClick={onGoToShopHouse}
              data-testid="playground-goto-shophouse"
              className="kp-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#9A4E34] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#823E27] cursor-pointer whitespace-nowrap"
            >
              <Store className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.visitShopCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </LandmarkModalShell>
  );
};
