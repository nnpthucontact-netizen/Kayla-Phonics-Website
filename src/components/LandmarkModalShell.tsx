import React, { useEffect } from 'react';
import { Compass, X } from 'lucide-react';
import { FeltMotifWatermark, WatermarkVariant } from './FeltMotifWatermark';

export type ModalBuildingTheme =
  | 'cafe'
  | 'library'
  | 'post-office'
  | 'garden'
  | 'reception'
  | 'shop-house'
  | 'playground'
  | 'pond'
  | 'inspiration';

interface ThemeChromeSpec {
  outerBorder: string;
  frameBg: string;
  headerBg: string;
  headerBorder: string;
  titleColor: string;
  subtitleColor: string;
  focusRing: string;
  cornerColor: string;
  trimStyle: React.CSSProperties;
  trimClass: string;
  radiusClass: string;
  watermark: WatermarkVariant;
}

const THEME_SPECS: Record<ModalBuildingTheme, ThemeChromeSpec> = {
  cafe: {
    outerBorder: 'border-[#9F7652]/65',
    frameBg: 'bg-[#FFFBF4]',
    headerBg: 'bg-[#F5EADC]',
    headerBorder: 'border-dashed border-[#8E6542]/40',
    titleColor: 'text-[#3A281A]',
    subtitleColor: 'text-[#6A523B]',
    focusRing: 'focus-visible:ring-[#6F4E37]',
    cornerColor: '#8E6542',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #5C7C46 0px, #5C7C46 22px, #FAF2E6 22px, #FAF2E6 40px)',
    },
    radiusClass: 'rounded-[26px]',
    watermark: 'cafe',
  },
  library: {
    outerBorder: 'border-[#A87D4E]/65',
    frameBg: 'bg-[#FFFCF6]',
    headerBg: 'bg-[#F8EFE0]',
    headerBorder: 'border-solid border-[#C8A677]/50',
    titleColor: 'text-[#3A2918]',
    subtitleColor: 'text-[#6C543A]',
    focusRing: 'focus-visible:ring-[#8B5A2B]',
    cornerColor: '#8B5A2B',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #B55449 0px, #B55449 28px, #6E4926 28px, #6E4926 30px, #4D7B4A 30px, #4D7B4A 54px, #6E4926 54px, #6E4926 56px, #3F6B9B 56px, #3F6B9B 80px, #6E4926 80px, #6E4926 82px, #D49A3A 82px, #D49A3A 104px, #6E4926 104px, #6E4926 106px)',
    },
    radiusClass: 'rounded-[22px]',
    watermark: 'study',
  },
  'post-office': {
    outerBorder: 'border-[#5A82B2]/65',
    frameBg: 'bg-[#FFFDFA]',
    headerBg: 'bg-[#EEF4FB]',
    headerBorder: 'border-dashed border-[#5A82B2]/45',
    titleColor: 'text-[#203854]',
    subtitleColor: 'text-[#4D6988]',
    focusRing: 'focus-visible:ring-[#356BA8]',
    cornerColor: '#3B73B5',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(-45deg, #C95A63 0px, #C95A63 14px, #FFFFFF 14px, #FFFFFF 22px, #3B73B5 22px, #3B73B5 36px, #FFFFFF 36px, #FFFFFF 44px)',
    },
    radiusClass: 'rounded-[18px]',
    watermark: 'tuition',
  },
  garden: {
    outerBorder: 'border-[#7BA371]/65',
    frameBg: 'bg-[#FDFDF8]',
    headerBg: 'bg-[#ECF4E6]',
    headerBorder: 'border-dashed border-[#6F9965]/45',
    titleColor: 'text-[#2F422B]',
    subtitleColor: 'text-[#526B4D]',
    focusRing: 'focus-visible:ring-[#4E7B48]',
    cornerColor: '#5B8759',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #6EA85C 0px, #6EA85C 24px, #A8CF92 24px, #A8CF92 34px, #9C6F47 34px, #9C6F47 42px)',
    },
    radiusClass: 'rounded-[26px]',
    watermark: 'garden',
  },
  reception: {
    outerBorder: 'border-[#C99B55]/70',
    frameBg: 'bg-[#FFFCF4]',
    headerBg: 'bg-[#FAF0D8]',
    headerBorder: 'border-double border-b-[3px] border-[#C99B55]/60',
    titleColor: 'text-[#3F2F17]',
    subtitleColor: 'text-[#6E5631]',
    focusRing: 'focus-visible:ring-[#B9853E]',
    cornerColor: '#B9853E',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #D49A3A 0px, #D49A3A 22px, #FFF4D6 22px, #FFF4D6 40px)',
    },
    radiusClass: 'rounded-[24px]',
    watermark: 'schedule',
  },
  'shop-house': {
    outerBorder: 'border-[#C57D5D]/65',
    frameBg: 'bg-[#FFFBF6]',
    headerBg: 'bg-[#FBF0E3]',
    headerBorder: 'border-dashed border-[#C57D5D]/45',
    titleColor: 'text-[#3B2518]',
    subtitleColor: 'text-[#6F4F3B]',
    focusRing: 'focus-visible:ring-[#9A4E34]',
    cornerColor: '#B8543F',
    trimClass: 'h-3 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #C86446 0px, #C86446 20px, #FFF5E4 20px, #FFF5E4 40px)',
    },
    radiusClass: 'rounded-[22px]',
    watermark: 'shop',
  },
  playground: {
    outerBorder: 'border-[#7FB086]/65',
    frameBg: 'bg-[#FCFDF8]',
    headerBg: 'bg-[#EFF7EB]',
    headerBorder: 'border-dashed border-[#7FB086]/45',
    titleColor: 'text-[#2C422B]',
    subtitleColor: 'text-[#50684E]',
    focusRing: 'focus-visible:ring-[#5B8759]',
    cornerColor: '#6DB99C',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #6DB99C 0px, #6DB99C 20px, #F3C85B 20px, #F3C85B 40px, #6BA7DC 40px, #6BA7DC 60px, #E89EB0 60px, #E89EB0 80px)',
    },
    radiusClass: 'rounded-[28px]',
    watermark: 'playground',
  },
  pond: {
    outerBorder: 'border-[#6AB2CE]/70',
    frameBg: 'bg-[#FAFDFE]',
    headerBg: 'bg-[#E5F4FA]',
    headerBorder: 'border-dashed border-[#5CA7C6]/50',
    titleColor: 'text-[#1D3E4F]',
    subtitleColor: 'text-[#3F687B]',
    focusRing: 'focus-visible:ring-[#3B82A6]',
    cornerColor: '#3B82A6',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #4BA0C4 0px, #4BA0C4 26px, #A8E0F4 26px, #A8E0F4 44px, #D8C29F 44px, #D8C29F 54px)',
    },
    radiusClass: 'rounded-[26px]',
    watermark: 'pond',
  },
  inspiration: {
    outerBorder: 'border-[#CFA661]/65',
    frameBg: 'bg-[#FFFDF6]',
    headerBg: 'bg-[#FBF2DB]',
    headerBorder: 'border-dashed border-[#CFA661]/50',
    titleColor: 'text-[#3B2F18]',
    subtitleColor: 'text-[#6A5634]',
    focusRing: 'focus-visible:ring-[#B67E26]',
    cornerColor: '#B67E26',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #C66B5B 0px, #C66B5B 24px, #E5B95C 24px, #E5B95C 48px, #76A669 48px, #76A669 72px)',
    },
    radiusClass: 'rounded-[24px]',
    watermark: 'inspiration',
  },
};

function inferTheme(watermarkVariant?: WatermarkVariant): ModalBuildingTheme {
  switch (watermarkVariant) {
    case 'tuition':
      return 'post-office';
    case 'study':
      return 'library';
    case 'schedule':
      return 'reception';
    case 'inspiration':
      return 'inspiration';
    case 'cafe':
      return 'cafe';
    case 'shop':
      return 'shop-house';
    case 'playground':
      return 'playground';
    case 'pond':
      return 'pond';
    default:
      return 'garden';
  }
}

interface LandmarkModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  closeLabel: string;
  backToOverviewLabel?: string;
  accentBg?: string;
  maxWidthClass?: string;
  watermarkVariant?: WatermarkVariant;
  theme?: ModalBuildingTheme;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const LandmarkModalShell: React.FC<LandmarkModalShellProps> = ({
  open,
  onClose,
  title,
  subtitle,
  closeLabel,
  backToOverviewLabel,
  accentBg,
  maxWidthClass = 'max-w-3xl',
  watermarkVariant = 'garden',
  theme,
  headerExtra,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const spec = THEME_SPECS[theme ?? inferTheme(watermarkVariant)];
  const resolvedWatermark = theme ? spec.watermark : watermarkVariant;
  const resolvedHeaderBg = accentBg ?? spec.headerBg;

  return (
    <div
      className="kp-motion-backdrop fixed inset-0 z-40 flex items-center justify-center bg-[#2E382C]/50 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="landmark-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-building-theme={theme ?? inferTheme(watermarkVariant)}
        className={`kp-motion-modal relative flex max-h-[92vh] w-full ${maxWidthClass} flex-col overflow-hidden ${spec.radiusClass} border-2 ${spec.outerBorder} ${spec.frameBg} shadow-xl`}
      >
        {/* Building-matched architectural trim strip */}
        <div aria-hidden="true" className={`shrink-0 ${spec.trimClass}`} style={spec.trimStyle} />

        {/* Corner decorative bracket accents */}
        <svg
          aria-hidden="true"
          viewBox="0 0 28 28"
          className="pointer-events-none absolute left-2 top-4 h-6 w-6 opacity-35"
        >
          <path d="M 2 20 V 4 H 18" fill="none" stroke={spec.cornerColor} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 28 28"
          className="pointer-events-none absolute right-2 top-4 h-6 w-6 opacity-35"
        >
          <path d="M 26 20 V 4 H 10" fill="none" stroke={spec.cornerColor} strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        <div
          className={`flex items-center justify-between gap-3 border-b ${spec.headerBorder} ${resolvedHeaderBg} px-4 py-2.5 sm:px-5 sm:py-3`}
        >
          <div className="min-w-0 flex-1">
            <h2
              id="landmark-dialog-title"
              className={`font-display truncate text-base font-bold ${spec.titleColor} sm:text-lg`}
            >
              {title}
            </h2>
            <p className={`truncate text-[11px] font-medium ${spec.subtitleColor} sm:text-xs`}>
              {subtitle}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {headerExtra}
            {backToOverviewLabel && (
              <button
                type="button"
                onClick={onClose}
                className={`kp-pressable inline-flex h-8 items-center gap-1 rounded-xl border border-black/10 bg-white/90 px-2.5 text-xs font-semibold ${spec.titleColor} hover:bg-white hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 ${spec.focusRing} cursor-pointer whitespace-nowrap`}
              >
                <Compass className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                <span className="hidden sm:inline">{backToOverviewLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className={`kp-pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-white/90 ${spec.titleColor} hover:bg-white hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 ${spec.focusRing} cursor-pointer`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 overflow-y-auto p-4 sm:p-6">
          <FeltMotifWatermark variant={resolvedWatermark} />
          <div className="kp-motion-panel relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
};
