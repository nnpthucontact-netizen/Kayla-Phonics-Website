import React from 'react';
import {
  BellRing,
  BookOpen,
  Coffee,
  Fish,
  Flower2,
  Info,
  Lightbulb,
  Mail,
  Shapes,
  Store,
} from 'lucide-react';
import { LandmarkId, LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { STUDENT_POND_UI } from '../data/studentFishConfig';
import { FeltMotifWatermark } from './FeltMotifWatermark';
import { FeltCampsiteBanner, KaylaChibiAvatar } from './TownArtwork';

interface TownMap2DFallbackProps {
  lang: LangCode;
  webglUnavailable: boolean;
  reducedMotion: boolean;
  onOpenLandmark: (id: LandmarkId) => void;
  onOpenPartnerPond: (fishId?: string) => void;
  onOpenInspiration: () => void;
}

const LANDMARK_CARDS: Array<{
  id: LandmarkId;
  icon: React.ComponentType<{ className?: string }>;
  cardClass: string;
  accentClass: string;
  badgeClass: string;
  topAccent: 'cafe' | 'library' | 'post' | 'garden' | 'reception' | 'playground' | 'shop-house';
}> = [
  {
    id: 'house-of-coffee',
    icon: Coffee,
    cardClass: 'bg-[#FAF2E6] border-[#A88259]/55',
    accentClass: 'bg-[#6F4E37]',
    badgeClass: 'bg-[#5A7844] text-[#FFFDF5] border-[#3F572E]/40',
    topAccent: 'cafe',
  },
  {
    id: 'school-of-joy',
    icon: BookOpen,
    cardClass: 'bg-[#FCF6EC] border-[#B89056]/55',
    accentClass: 'bg-[#9E4E43]',
    badgeClass: 'bg-[#8B5A2B] text-[#FFFDF5] border-[#5D3A1A]/40',
    topAccent: 'library',
  },
  {
    id: 'post-office',
    icon: Mail,
    cardClass: 'bg-[#F4F8FD] border-[#78A2CE]/55',
    accentClass: 'bg-[#356BA8]',
    badgeClass: 'bg-[#356BA8] text-[#FFFDF5] border-[#214B7A]/40',
    topAccent: 'post',
  },
  {
    id: 'garden-of-feedback',
    icon: Flower2,
    cardClass: 'bg-[#F1F8EC] border-[#7AA66F]/55',
    accentClass: 'bg-[#4B8242]',
    badgeClass: 'bg-[#4B8242] text-[#FFFDF5] border-[#2F5929]/40',
    topAccent: 'garden',
  },
  {
    id: 'receptionist',
    icon: BellRing,
    cardClass: 'bg-[#FDF6E1] border-[#D4A74A]/60',
    accentClass: 'bg-[#C48224]',
    badgeClass: 'bg-[#C48224] text-[#FFFDF5] border-[#8A5610]/40',
    topAccent: 'reception',
  },
  {
    id: 'shop-house',
    icon: Store,
    cardClass: 'bg-[#FBF1E6] border-[#C87759]/55',
    accentClass: 'bg-[#B8543F]',
    badgeClass: 'bg-[#9A4E34] text-[#FFFDF5] border-[#743622]/40',
    topAccent: 'shop-house',
  },
  {
    id: 'playground',
    icon: Shapes,
    cardClass: 'bg-[#F2F8EE] border-[#7DA873]/55',
    accentClass: 'bg-[#5B8759]',
    badgeClass: 'bg-[#5B8759] text-[#FFFDF5] border-[#3C5F3A]/40',
    topAccent: 'playground',
  },
];

function renderThemeAccentStrip(
  kind: 'cafe' | 'library' | 'post' | 'garden' | 'reception' | 'playground' | 'shop-house'
) {
  if (kind === 'cafe') {
    return (
      <div
        aria-hidden="true"
        className="h-2.5 w-full"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #5C7C46 0px, #5C7C46 18px, #FAF2E6 18px, #FAF2E6 34px)',
        }}
      />
    );
  }
  if (kind === 'library') {
    return (
      <div
        aria-hidden="true"
        className="flex h-2.5 w-full gap-0.5 bg-[#6E4926] px-1 pt-0.5"
      >
        <span className="h-full flex-1 rounded-t-xs bg-[#B55449]" />
        <span className="h-full flex-1 rounded-t-xs bg-[#4D7B4A]" />
        <span className="h-full flex-1 rounded-t-xs bg-[#3F6B9B]" />
        <span className="h-full flex-1 rounded-t-xs bg-[#D49A3A]" />
        <span className="h-full flex-1 rounded-t-xs bg-[#7E5B8E]" />
        <span className="h-full flex-1 rounded-t-xs bg-[#4F8A8B]" />
      </div>
    );
  }
  if (kind === 'post') {
    return (
      <div
        aria-hidden="true"
        className="h-2.5 w-full"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-45deg, #D15B64 0px, #D15B64 12px, #FFFFFF 12px, #FFFFFF 20px, #3B73B5 20px, #3B73B5 32px, #FFFFFF 32px, #FFFFFF 40px)',
        }}
      />
    );
  }
  if (kind === 'garden') {
    return (
      <div
        aria-hidden="true"
        className="h-2.5 w-full"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #6EA85C 0px, #6EA85C 24px, #8BC076 24px, #8BC076 32px, #9C6F47 32px, #9C6F47 40px)',
        }}
      />
    );
  }
  if (kind === 'shop-house') {
    return (
      <div
        aria-hidden="true"
        className="h-2.5 w-full"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #C86446 0px, #C86446 16px, #FFF5E4 16px, #FFF5E4 32px)',
        }}
      />
    );
  }
  if (kind === 'playground') {
    return (
      <div
        aria-hidden="true"
        className="h-2.5 w-full"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #6DB99C 0px, #6DB99C 16px, #F3C85B 16px, #F3C85B 32px, #6BA7DC 32px, #6BA7DC 48px)',
        }}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="h-2.5 w-full"
      style={{
        backgroundImage:
          'repeating-linear-gradient(90deg, #D49A3A 0px, #D49A3A 20px, #F6DC9D 20px, #F6DC9D 36px)',
      }}
    />
  );
}

const SUBURBAN_LANE_LABELS: Record<LangCode, string> = {
  vi: 'Đường ngoại ô · Khu tách biệt ngoài thị trấn chính',
  en: 'Suburban Lane · Just outside the main town square',
  ko: '외곽 길 · 중심 광장 바깥쪽 한적한 공간',
  zh: '郊外小路 · 位于主镇广场外侧',
  ja: '郊外の通り · メイン広場から少し離れたエリア',
};

export const TownMap2DFallback: React.FC<TownMap2DFallbackProps> = ({
  lang,
  webglUnavailable,
  reducedMotion,
  onOpenLandmark,
  onOpenPartnerPond,
  onOpenInspiration,
}) => {
  const t = TOWN_TRANSLATIONS[lang];
  const pondUi = STUDENT_POND_UI[lang] ?? STUDENT_POND_UI.vi;
  const coreCards = LANDMARK_CARDS.filter(
    (c) => c.id !== 'shop-house' && c.id !== 'playground'
  );
  const suburbanCards = LANDMARK_CARDS.filter(
    (c) => c.id === 'shop-house' || c.id === 'playground'
  );

  return (
    <div
      data-testid="town-2d-fallback"
      className="relative flex h-full w-full flex-col overflow-y-auto bg-gradient-to-b from-[#CBEAFB] via-[#E1F1D9] to-[#C6E2B7] px-4 pb-24 pt-5 sm:px-8"
    >
      <FeltMotifWatermark variant="garden" />
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 700"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-35"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M 120 180 Q 420 260 600 220 T 1060 200"
          fill="none"
          stroke="#F6EAD2"
          strokeWidth="44"
          strokeLinecap="round"
        />
        <path
          d="M 600 220 Q 590 420 240 540"
          fill="none"
          stroke="#F6EAD2"
          strokeWidth="36"
          strokeLinecap="round"
        />
        <path
          d="M 960 60 Q 1030 330 820 660"
          fill="none"
          stroke="#A8D8F0"
          strokeWidth="32"
          strokeLinecap="round"
        />
        <ellipse cx="220" cy="540" rx="140" ry="75" fill="#9FD6F2" />
      </svg>

      <div className="relative mx-auto w-full max-w-5xl">
        {webglUnavailable && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[#7CA678]/45 bg-[#FFFDF8]/95 px-4 py-3 text-xs font-medium text-[#3E4C3B] shadow-xs"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5B8759]" aria-hidden="true" />
            <span>{t.map.viewMode.webglFallbackBanner}</span>
          </div>
        )}

        <div className="mb-5 overflow-hidden rounded-3xl border-2 border-[#A6C89E]/60 bg-[#FFFDF8]/95 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5">
              <FeltCampsiteBanner
                className="h-36 w-full md:h-full"
                alt={t.map.viewMode.map2dTitle}
              />
            </div>
            <div className="flex flex-col justify-center px-5 py-4 text-center md:col-span-7 md:text-left">
              <h1 className="font-display text-xl font-bold text-[#2E3F2B] sm:text-2xl">
                {t.map.viewMode.map2dTitle}
              </h1>
              <p className="mt-1 text-xs font-medium text-[#475E42] sm:text-sm">
                {t.map.viewMode.map2dSubtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Core Town Square Landmarks (5 core + Student Pond) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coreCards.map((card) => {
            const Icon = card.icon;
            const title = t.header.landmarks[card.id];
            const subtitle = t.map.landmarkSubtitles[card.id];
            const dockLabel = t.map.dockNav[card.id];
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onOpenLandmark(card.id)}
                className={`group flex min-h-[152px] flex-col overflow-hidden rounded-3xl border-2 text-left shadow-sm ${
                  reducedMotion
                    ? 'transition-colors'
                    : 'kp-card-lift hover:shadow-lg'
                } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer ${card.cardClass}`}
              >
                {renderThemeAccentStrip(card.topAccent)}
                <div className="relative flex flex-1 flex-col justify-between p-5">
                  <Icon
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-3 -right-3 h-20 w-20 opacity-[0.08] text-[#3A2E20]"
                  />
                  <div className="relative flex items-start justify-between gap-3">
                    {card.id === 'house-of-coffee' ? (
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border-2 border-[#8F653E]/55 bg-white shadow-xs">
                        <KaylaChibiAvatar className="h-full w-full" alt={title} />
                      </span>
                    ) : (
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs ${card.accentClass}`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                    )}
                    <span
                      className={`rounded-xl border px-2.5 py-0.5 font-display text-[11px] font-bold shadow-xs ${card.badgeClass}`}
                    >
                      {dockLabel}
                    </span>
                  </div>
                  <div className="relative mt-3">
                    <div className="font-display text-lg font-bold text-[#323A2E]">{title}</div>
                    <div className="mt-0.5 text-xs font-medium text-[#525E4C]">{subtitle}</div>
                  </div>
                </div>
              </button>
            );
          })}

          {/* 6th Themed Card: Student Fish Pond */}
          <button
            type="button"
            onClick={() => onOpenPartnerPond('student-pond')}
            data-testid="map-2d-student-pond"
            className={`group flex min-h-[152px] flex-col overflow-hidden rounded-3xl border-2 border-[#6BB2CE]/60 bg-[#EBF7FC] text-left shadow-sm ${
              reducedMotion ? 'transition-colors' : 'kp-card-lift hover:shadow-lg'
            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82A6] cursor-pointer`}
          >
            <div
              aria-hidden="true"
              className="h-2.5 w-full"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, #4BA0C4 0px, #4BA0C4 22px, #A8E0F4 22px, #A8E0F4 36px, #68B8D8 36px, #68B8D8 50px)',
              }}
            />
            <div className="relative flex flex-1 flex-col justify-between p-5">
              <Fish
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-3 h-20 w-20 opacity-[0.09] text-[#1D5A76]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#3B82A6] text-white shadow-xs">
                  <Fish className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-xl border border-[#245A76]/40 bg-[#3B82A6] px-2.5 py-0.5 font-display text-[11px] font-bold text-[#FFFDF5] shadow-xs">
                  {pondUi.signLabel}
                </span>
              </div>
              <div className="relative mt-3">
                <div className="font-display text-lg font-bold text-[#1E3B4A]">
                  {pondUi.signLabel}
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#3C6072]">
                  {pondUi.cardSubtitle}
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Outer Suburban Lane Row (Shop House & Playground) */}
        <div className="mt-5 rounded-3xl border-2 border-dashed border-[#B7A077]/65 bg-[#FAF4E6]/75 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#6E5634]">
            <span className="h-2 w-2 rounded-full bg-[#B8874A]" aria-hidden="true" />
            <span>{SUBURBAN_LANE_LABELS[lang]}</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {suburbanCards.map((card) => {
              const Icon = card.icon;
              const title = t.header.landmarks[card.id];
              const subtitle = t.map.landmarkSubtitles[card.id];
              const dockLabel = t.map.dockNav[card.id];
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onOpenLandmark(card.id)}
                  className={`group flex min-h-[136px] flex-col overflow-hidden rounded-3xl border-2 text-left shadow-sm ${
                    reducedMotion
                      ? 'transition-colors'
                      : 'kp-card-lift hover:shadow-lg'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer ${card.cardClass}`}
                >
                  {renderThemeAccentStrip(card.topAccent)}
                  <div className="relative flex flex-1 flex-col justify-between p-5">
                    <Icon
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-3 -right-3 h-20 w-20 opacity-[0.08] text-[#3A2E20]"
                    />
                    <div className="relative flex items-start justify-between gap-3">
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs ${card.accentClass}`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span
                        className={`rounded-xl border px-2.5 py-0.5 font-display text-[11px] font-bold shadow-xs ${card.badgeClass}`}
                      >
                        {dockLabel}
                      </span>
                    </div>
                    <div className="relative mt-3">
                      <div className="font-display text-lg font-bold text-[#323A2E]">{title}</div>
                      <div className="mt-0.5 text-xs font-medium text-[#525E4C]">{subtitle}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inspiration Hub Banner Card */}
        <button
          type="button"
          onClick={onOpenInspiration}
          className={`mt-4 flex w-full items-center justify-between gap-4 rounded-3xl border-2 border-[#D4B475]/55 bg-[#F9F2DF] px-5 py-4 text-left shadow-sm ${
            reducedMotion ? 'transition-colors' : 'kp-card-lift'
          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B67E26] cursor-pointer`}
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#B67E26] text-white">
              <Lightbulb className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-base font-bold text-[#3E4C3B]">
                {t.header.inspiration}
              </div>
              <div className="text-xs font-medium text-[#5A4B2E]">{t.header.tagline}</div>
            </div>
          </div>
          <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#96651A] shadow-xs whitespace-nowrap">
            {t.map.openLabel}
          </span>
        </button>
      </div>
    </div>
  );
};
