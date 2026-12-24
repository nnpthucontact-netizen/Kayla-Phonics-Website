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
    outerBorder: 'border-[#7FB0A2]/65',
    frameBg: 'bg-white',
    headerBg: 'bg-[#EEF6F4]',
    headerBorder: 'border-dashed border-[#7FB0A2]/45',
    titleColor: 'text-[#1E3B35]',
    subtitleColor: 'text-[#4C6E65]',
    focusRing: 'focus-visible:ring-[#3A846C]',
    cornerColor: '#3A846C',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #4A9E82 0px, #4A9E82 22px, #F4FAF8 22px, #F4FAF8 40px)',
    },
    radiusClass: 'rounded-[26px]',
    watermark: 'cafe',
  },
  library: {
    outerBorder: 'border-[#7DAFC4]/65',
    frameBg: 'bg-white',
    headerBg: 'bg-[#F0F7FA]',
    headerBorder: 'border-solid border-[#B8D7E4]/65',
    titleColor: 'text-[#1B3A42]',
    subtitleColor: 'text-[#4D6C76]',
    focusRing: 'focus-visible:ring-[#3A84A8]',
    cornerColor: '#3A84A8',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #CC6B5C 0px, #CC6B5C 28px, #FFFFFF 28px, #FFFFFF 30px, #4A9E82 30px, #4A9E82 56px, #FFFFFF 56px, #FFFFFF 58px, #3A84A8 58px, #3A84A8 84px, #FFFFFF 84px, #FFFFFF 86px, #8B8DC7 86px, #8B8DC7 110px, #FFFFFF 110px, #FFFFFF 112px)',
    },
    radiusClass: 'rounded-[22px]',
    watermark: 'study',
  },
  'post-office': {
    outerBorder: 'border-[#6795C4]/65',
    frameBg: 'bg-white',
    headerBg: 'bg-[#EEF5FC]',
    headerBorder: 'border-dashed border-[#6795C4]/45',
    titleColor: 'text-[#1E3A58]',
    subtitleColor: 'text-[#4D6C8C]',
    focusRing: 'focus-visible:ring-[#356BA8]',
    cornerColor: '#3B73B5',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(-45deg, #D06C61 0px, #D06C61 14px, #FFFFFF 14px, #FFFFFF 22px, #3B73B5 22px, #3B73B5 36px, #FFFFFF 36px, #FFFFFF 44px)',
    },
    radiusClass: 'rounded-[18px]',
    watermark: 'tuition',
  },
  garden: {
    outerBorder: 'border-[#7CB084]/65',
    frameBg: 'bg-white',
    headerBg: 'bg-[#EEF7F0]',
    headerBorder: 'border-dashed border-[#7CB084]/45',
    titleColor: 'text-[#20402A]',
    subtitleColor: 'text-[#4C6D56]',
    focusRing: 'focus-visible:ring-[#3C8A64]',
    cornerColor: '#4A9E82',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #5BB07A 0px, #5BB07A 24px, #A8DFC0 24px, #A8DFC0 36px, #F2A7A0 36px, #F2A7A0 44px)',
    },
    radiusClass: 'rounded-[26px]',
    watermark: 'garden',
  },
  reception: {
    outerBorder: 'border-[#7CB0A0]/65',
    frameBg: 'bg-white',
    headerBg: 'bg-[#EFF8F5]',
    headerBorder: 'border-double border-b-[3px] border-[#88BDAE]/60',
    titleColor: 'text-[#1E3F36]',
    subtitleColor: 'text-[#4A6E63]',
    focusRing: 'focus-visible:ring-[#3A846C]',
    cornerColor: '#3A846C',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #4A9E82 0px, #4A9E82 22px, #E6F4F0 22px, #E6F4F0 40px)',
    },
    radiusClass: 'rounded-[24px]',
    watermark: 'schedule',
  },
  'shop-house': {
    outerBorder: 'border-[#DF9588]/65',
    frameBg: 'bg-white',
    headerBg: 'bg-[#FDF3F1]',
    headerBorder: 'border-dashed border-[#DF9588]/50',
    titleColor: 'text-[#4E2620]',
    subtitleColor: 'text-[#7F4D45]',
    focusRing: 'focus-visible:ring-[#C45D4E]',
    cornerColor: '#CC6B5C',
    trimClass: 'h-3 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #D06C61 0px, #D06C61 20px, #FFF5F3 20px, #FFF5F3 40px)',
    },
    radiusClass: 'rounded-[22px]',
    watermark: 'shop',
  },
  playground: {
    outerBorder: 'border-[#7FB8A0]/65',
    frameBg: 'bg-white',
    headerBg: 'bg-[#EFF8F4]',
    headerBorder: 'border-dashed border-[#7FB8A0]/45',
    titleColor: 'text-[#1E4034]',
    subtitleColor: 'text-[#4A6E62]',
    focusRing: 'focus-visible:ring-[#3C8A64]',
    cornerColor: '#5BA992',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #5BB096 0px, #5BB096 20px, #8ECAE6 20px, #8ECAE6 40px, #F2A7A0 40px, #F2A7A0 60px, #B4B6E2 60px, #B4B6E2 80px)',
    },
    radiusClass: 'rounded-[28px]',
    watermark: 'playground',
  },
  pond: {
    outerBorder: 'border-[#6AB2CE]/70',
    frameBg: 'bg-white',
    headerBg: 'bg-[#EAF6FB]',
    headerBorder: 'border-dashed border-[#5CA7C6]/50',
    titleColor: 'text-[#1B3E4F]',
    subtitleColor: 'text-[#3F687B]',
    focusRing: 'focus-visible:ring-[#3B82A6]',
    cornerColor: '#3B82A6',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #4BA0C4 0px, #4BA0C4 26px, #A8E0F4 26px, #A8E0F4 44px, #E3F6FC 44px, #E3F6FC 54px)',
    },
    radiusClass: 'rounded-[26px]',
    watermark: 'pond',
  },
  inspiration: {
    outerBorder: 'border-[#9DA0D4]/65',
    frameBg: 'bg-white',
    headerBg: 'bg-[#F3F3FC]',
    headerBorder: 'border-dashed border-[#9DA0D4]/50',
    titleColor: 'text-[#2B2D52]',
    subtitleColor: 'text-[#595B82]',
    focusRing: 'focus-visible:ring-[#666AB0]',
    cornerColor: '#666AB0',
    trimClass: 'h-2.5 w-full',
    trimStyle: {
      backgroundImage:
        'repeating-linear-gradient(90deg, #CC6B5C 0px, #CC6B5C 24px, #5EA4C6 24px, #5EA4C6 48px, #4A9E82 48px, #4A9E82 72px)',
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
