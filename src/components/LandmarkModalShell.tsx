import React, { useEffect } from 'react';
import { Compass, X } from 'lucide-react';
import { FeltMotifWatermark, WatermarkVariant } from './FeltMotifWatermark';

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
  accentBg = 'bg-[#EFF5EC]',
  maxWidthClass = 'max-w-3xl',
  watermarkVariant = 'garden',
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

  return (
    <div
      className="kp-motion-backdrop fixed inset-0 z-40 flex items-center justify-center bg-[#3E4C3B]/50 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="landmark-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`kp-motion-modal relative flex max-h-[92vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-3xl border-2 border-[#A6C89E]/60 bg-[#FFFDF8] shadow-xl`}
      >
        <div
          className={`flex items-center justify-between gap-3 border-b border-dashed border-[#7CA678]/40 ${accentBg} px-4 py-2.5 sm:px-5 sm:py-3`}
        >
          <div className="min-w-0 flex-1">
            <h2
              id="landmark-dialog-title"
              className="font-display truncate text-base font-bold text-[#3E4C3B] sm:text-lg"
            >
              {title}
            </h2>
            <p className="truncate text-[11px] font-medium text-[#5A6D54] sm:text-xs">{subtitle}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {headerExtra}
            {backToOverviewLabel && (
              <button
                type="button"
                onClick={onClose}
                className="kp-pressable inline-flex h-8 items-center gap-1 rounded-xl border border-[#7CA678]/35 bg-white/85 px-2.5 text-xs font-semibold text-[#3E4C3B] hover:bg-white hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B8759] cursor-pointer whitespace-nowrap"
              >
                <Compass className="h-3.5 w-3.5 text-[#5B8759]" aria-hidden="true" />
                <span className="hidden sm:inline">{backToOverviewLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="kp-pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/85 text-[#3E4C3B] hover:bg-white hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B8759] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 overflow-y-auto p-4 sm:p-6">
          <FeltMotifWatermark variant={watermarkVariant} />
          <div className="kp-motion-panel relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
};
