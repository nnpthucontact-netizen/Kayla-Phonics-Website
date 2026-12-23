import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Lightbulb, Sparkles } from 'lucide-react';
import { TEACHING_AREAS_UI } from '../data/teachingAreas';
import { LandmarkId, LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { KaylaChibiAvatar } from './TownArtwork';

interface TownHeaderProps {
  lang: LangCode;
  onChangeLang: (lang: LangCode) => void;
  activeLandmark: LandmarkId | null;
  inspirationOpen: boolean;
  onSelectLandmark: (id: LandmarkId) => void;
  onOpenInspiration: () => void;
}

const LANDMARK_ORDER: LandmarkId[] = [
  'house-of-coffee',
  'school-of-joy',
  'post-office',
  'garden-of-feedback',
  'shop-house',
  'playground',
];

const LANGUAGES: { code: LangCode; nativeName: string; flag: string }[] = [
  { code: 'vi', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'en', nativeName: 'English', flag: '🇬🇧' },
  { code: 'ko', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'zh', nativeName: '中文', flag: '🇨🇳' },
  { code: 'ja', nativeName: '日本語', flag: '🇯🇵' },
];

export const TownHeader: React.FC<TownHeaderProps> = ({
  lang,
  onChangeLang,
  activeLandmark,
  inspirationOpen,
  onSelectLandmark,
  onOpenInspiration,
}) => {
  const t = TOWN_TRANSLATIONS[lang].header;
  const headerIntro = (TEACHING_AREAS_UI[lang] ?? TEACHING_AREAS_UI.vi).headerIntro;
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const activeLanguage = LANGUAGES.find((item) => item.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b-2 border-[#9B6B3B]/30 bg-[#FCF9F0] shadow-[0_3px_14px_rgba(62,76,59,0.08)]">
      {/* Subtle Storybook Garden Watercolor Watermark */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="/assets/aistudio/image_1364df3b.png"
          alt=""
          className="h-full w-full object-cover object-[center_42%] opacity-50 saturate-115 select-none"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(252,249,240,0.88) 0%, rgba(244,249,238,0.72) 50%, rgba(252,249,240,0.88) 100%)',
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-[68px] max-w-[1440px] flex-col justify-center gap-1 px-3 py-2 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          {/* Zone 1: Kayla Chibi Avatar + Brand + Short Personal Intro (full, balanced) */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-[#7D4C8C]/55 shadow-[0_2px_0_#5B3369]/25 sm:h-11 sm:w-11">
              <KaylaChibiAvatar className="h-full w-full" alt={t.brand} />
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-base font-bold tracking-tight text-[#273624] whitespace-nowrap sm:text-xl">
                  {t.brand}
                </span>
              </div>
              <p className="hidden text-xs font-semibold leading-snug text-[#3D5A38] sm:block">
                {headerIntro}
              </p>
            </div>
          </div>

          {/* Zone 2: Town Landmark Links + Inspiration (Desktop Wide) */}
          <nav
            aria-label="Town landmarks"
            className="hidden xl:flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-[#42543E]"
          >
            {LANDMARK_ORDER.map((id) => {
              const isActive = activeLandmark === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectLandmark(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`kp-pressable whitespace-nowrap shrink-0 rounded-full px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer ${
                    isActive
                      ? 'border border-[#C66B5B]/45 bg-[#FFF6F2] text-[#B85747] shadow-xs'
                      : 'border border-transparent hover:border-[#7CA678]/35 hover:bg-[#FFFDF8]/85 hover:text-[#2E3D2B]'
                  }`}
                >
                  {t.landmarks[id]}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenInspiration}
              aria-current={inspirationOpen ? 'page' : undefined}
              className={`kp-pressable inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B67E26] cursor-pointer ${
                inspirationOpen
                  ? 'border border-[#D4B475]/55 bg-[#F9F2DF] text-[#96651A] shadow-xs'
                  : 'border border-transparent hover:border-[#D4B475]/45 hover:bg-[#FFFDF8]/85 hover:text-[#2E3D2B]'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5 text-[#B67E26]" aria-hidden="true" />
              <span>{t.inspiration}</span>
            </button>
          </nav>

          {/* Zone 3: Book Trial CTA + Native Language Switcher (Zalo/Gmail/Kakao kept ONLY in footer!) */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectLandmark('receptionist')}
              data-testid="header-book-trial-cta"
              className="kp-pressable hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#C66B5B] px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_2px_0_#9B4A3C] hover:bg-[#B25949] hover:shadow-[0_3px_10px_rgba(198,107,91,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66B5B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.bookTrialCta}</span>
            </button>

            <div className="relative shrink-0" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                aria-label={`Language: ${activeLanguage.nativeName}`}
                data-testid="language-switcher-trigger"
                className="kp-pressable inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#7CA678]/45 bg-[#FFFDF8]/95 px-2.5 py-1.5 text-xs font-bold text-[#2F432B] shadow-xs hover:border-[#4E7B4C]/60 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer whitespace-nowrap"
              >
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#4E7B4C]" aria-hidden="true" />
                <span aria-hidden="true">{activeLanguage.flag}</span>
                <span>{activeLanguage.nativeName}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-[#5D7557] transition-transform duration-200 ${
                    langMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Language options"
                  data-testid="language-switcher-menu"
                  className="kp-motion-popover absolute right-0 top-[calc(100%+8px)] z-50 min-w-[164px] rounded-2xl border border-[#A6C89E]/65 bg-[#FFFDF8] p-1.5 shadow-[0_12px_28px_rgba(47,67,43,0.16)]"
                >
                  {LANGUAGES.map((item) => {
                    const active = lang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          onChangeLang(item.code);
                          setLangMenuOpen(false);
                        }}
                        className={`kp-pressable flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold cursor-pointer ${
                          active
                            ? 'bg-[#4E7B4C] text-white shadow-[0_1px_0_#3A5F38]'
                            : 'text-[#354832] hover:bg-[#EAF3E5]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                          <span aria-hidden="true" className="text-sm leading-none">
                            {item.flag}
                          </span>
                          <span>{item.nativeName}</span>
                        </span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile short intro + compact actions row */}
        <div className="flex items-center justify-between gap-2 sm:hidden">
          <p className="line-clamp-1 text-[11px] font-semibold leading-snug text-[#3D5A38]">
            {headerIntro}
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenInspiration}
              className="kp-pressable inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-[#D4B475]/55 bg-[#F9F2DF] px-2 py-0.5 text-[11px] font-bold text-[#8E5F16] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lightbulb className="h-3 w-3" aria-hidden="true" />
              <span>{t.inspiration}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectLandmark('receptionist')}
              className="kp-pressable inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-[#C66B5B] px-2.5 py-0.5 text-[11px] font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.bookTrialCta}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
