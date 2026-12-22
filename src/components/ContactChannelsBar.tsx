import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { KAYLA_EMAIL, KAYLA_KAKAOTALK_ID, KAYLA_ZALO_URL } from '../utils/enrollment';

interface ContactChannelsBarProps {
  lang: LangCode;
  variant?: 'compact' | 'cards';
  popoverPosition?: 'top' | 'bottom';
  className?: string;
}

const ZaloIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
    <rect width="36" height="36" rx="10" fill="#0068FF" />
    <text
      x="18"
      y="22.5"
      textAnchor="middle"
      fontFamily="Outfit, sans-serif"
      fontSize="11.5"
      fontWeight="700"
      fill="#FFFFFF"
    >
      Zalo
    </text>
  </svg>
);

const GmailIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
    <rect width="36" height="36" rx="10" fill="#FFFFFF" stroke="#F0D9D5" strokeWidth="1.2" />
    <path
      d="M7 12.5V24a2 2 0 0 0 2 2h3v-9.5l6 4.5 6-4.5V26h3a2 2 0 0 0 2-2V12.5a2 2 0 0 0-3.2-1.6L18 16.8l-7.8-5.9A2 2 0 0 0 7 12.5Z"
      fill="#EA4335"
    />
    <path d="M7 12.5V26h5v-9.5l-5-4Z" fill="#4285F4" />
    <path d="M29 12.5V26h-5v-9.5l5-4Z" fill="#34A853" />
  </svg>
);

const KakaoIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
    <rect width="36" height="36" rx="10" fill="#FEE500" />
    <path
      d="M18 8.5c-5.8 0-10.5 3.7-10.5 8.2 0 2.9 1.9 5.5 4.9 6.9l-1 4c-.1.4.3.7.7.5l4.6-3c.4 0 .9.1 1.3.1 5.8 0 10.5-3.7 10.5-8.2 0-4.6-4.7-8.5-10.5-8.5Z"
      fill="#3C1E1E"
    />
    <text
      x="18"
      y="18.6"
      textAnchor="middle"
      fontFamily="Outfit, sans-serif"
      fontSize="6.5"
      fontWeight="800"
      fill="#FEE500"
    >
      TALK
    </text>
  </svg>
);

export const ContactChannelsBar: React.FC<ContactChannelsBarProps> = ({
  lang,
  variant = 'compact',
  popoverPosition = 'bottom',
  className = '',
}) => {
  const common = TOWN_TRANSLATIONS[lang].common;
  const rec = TOWN_TRANSLATIONS[lang].receptionist;

  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const kakaoOpen = hoverOpen || pinnedOpen;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setHoverOpen(false);
        setPinnedOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHoverOpen(false);
        setPinnedOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
      if (closeTimeoutRef.current !== null) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  const handleOpenHover = () => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setHoverOpen(true);
  };

  const handleCloseHover = () => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = window.setTimeout(() => {
      setHoverOpen(false);
    }, 180);
  };

  const handleTriggerClick = () => {
    if (pinnedOpen) {
      setPinnedOpen(false);
      setHoverOpen(false);
    } else {
      setPinnedOpen(true);
    }
  };

  const handleCopyKakaoId = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(KAYLA_KAKAOTALK_ID);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = KAYLA_KAKAOTALK_ID;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const isCards = variant === 'cards';
  const popoverVerticalClass =
    popoverPosition === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-wrap items-center ${isCards ? 'gap-2.5' : 'gap-1.5'} ${className}`}
    >
      {/* 1. Zalo Direct Link */}
      <a
        href={KAYLA_ZALO_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="contact-zalo-link"
        aria-label={rec.zaloTitle}
        title={rec.zaloTitle}
        className={
          isCards
            ? 'inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#5B9AE2]/50 bg-[#EDF5FD] px-3.5 py-2 text-xs font-bold text-[#1B5EA8] transition-colors hover:bg-[#DCEBFA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5EA8]'
            : 'inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-[#5B9AE2]/45 bg-[#EDF5FD] px-2 py-1 text-[11px] font-bold text-[#1B5EA8] transition-colors hover:bg-[#DCEBFA] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5EA8]'
        }
      >
        <ZaloIcon className={isCards ? 'h-5 w-5' : 'h-4 w-4'} />
        <span>{isCards ? rec.zaloLabel : common.zaloShort}</span>
      </a>

      {/* 2. Gmail Direct mailto Link */}
      <a
        href={`mailto:${KAYLA_EMAIL}`}
        data-testid="contact-gmail-link"
        aria-label={`${rec.gmailTitle} (${KAYLA_EMAIL})`}
        title={`${rec.gmailTitle}: ${KAYLA_EMAIL}`}
        className={
          isCards
            ? 'inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#DF786B]/50 bg-[#FDF1EF] px-3.5 py-2 text-xs font-bold text-[#B44438] transition-colors hover:bg-[#FAE1DD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B44438]'
            : 'inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-[#DF786B]/45 bg-[#FDF1EF] px-2 py-1 text-[11px] font-bold text-[#B44438] transition-colors hover:bg-[#FAE1DD] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B44438]'
        }
      >
        <GmailIcon className={isCards ? 'h-5 w-5' : 'h-4 w-4'} />
        <span>{isCards ? rec.gmailLabel : common.gmailShort}</span>
      </a>

      {/* 3. KakaoTalk Interactive Trigger + Popover (ID: kaylakayla + Copy ID) */}
      <div
        className="relative inline-flex"
        onMouseEnter={handleOpenHover}
        onMouseLeave={handleCloseHover}
      >
        <button
          type="button"
          data-testid="contact-kakao-trigger"
          aria-expanded={kakaoOpen}
          aria-label={`${rec.kakaoTitle}: ${KAYLA_KAKAOTALK_ID}`}
          title={`${rec.kakaoTitle}: ${KAYLA_KAKAOTALK_ID}`}
          onClick={handleTriggerClick}
          className={
            isCards
              ? 'inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D4B018]/55 bg-[#FFFBEA] px-3.5 py-2 text-xs font-bold text-[#4A320A] transition-colors hover:bg-[#FEF3C7] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6890B] cursor-pointer'
              : 'inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-[#D4B018]/50 bg-[#FFFBEA] px-2 py-1 text-[11px] font-bold text-[#4A320A] transition-colors hover:bg-[#FEF3C7] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6890B] cursor-pointer'
          }
        >
          <KakaoIcon className={isCards ? 'h-5 w-5' : 'h-4 w-4'} />
          <span>{isCards ? rec.kakaoLabel : common.kakaoShort}</span>
        </button>

        {kakaoOpen && (
          <div
            role="dialog"
            aria-label="KakaoTalk ID"
            data-testid="kakaotalk-popover"
            onMouseEnter={handleOpenHover}
            onMouseLeave={handleCloseHover}
            className={`absolute right-0 sm:left-0 sm:right-auto z-50 w-60 rounded-2xl border-2 border-[#E3C12C]/70 bg-[#FFFDF7] p-3 text-left shadow-xl ${popoverVerticalClass}`}
          >
            <div className="flex items-center gap-2">
              <KakaoIcon className="h-5 w-5" />
              <span className="font-display text-xs font-bold text-[#3C1E1E]">
                KakaoTalk ID
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#E7D89E] bg-[#FFFBEB] px-2.5 py-1.5">
              <code
                data-testid="kakaotalk-id-value"
                className="font-mono text-xs font-bold text-[#2F1A08] select-all"
              >
                {KAYLA_KAKAOTALK_ID}
              </code>
              <button
                type="button"
                data-testid="kakaotalk-copy-btn"
                onClick={handleCopyKakaoId}
                className={`inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  copied
                    ? 'bg-[#10B981] text-white'
                    : 'bg-[#3C1E1E] text-[#FEE500] hover:bg-[#572E2E]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>{common.copiedIdBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>{common.copyIdBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
