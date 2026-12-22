import React, { useEffect, useRef, useState } from 'react';
import { ChevronUp, Laptop, MapPin } from 'lucide-react';
import { PRIORITY_TEACHING_AREAS, TEACHING_AREAS_UI } from '../data/teachingAreas';
import type { LangCode } from '../data/translations';

interface TeachingAreasDropdownProps {
  lang: LangCode;
}

export const TeachingAreasDropdown: React.FC<TeachingAreasDropdownProps> = ({ lang }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ui = TEACHING_AREAS_UI[lang] ?? TEACHING_AREAS_UI.vi;

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        data-testid="teaching-areas-dropdown-trigger"
        className="kp-pressable inline-flex min-h-[32px] items-center gap-1.5 rounded-xl border border-[#7CA678]/40 bg-white px-2.5 py-1 text-xs font-semibold text-[#3B5136] shadow-2xs hover:border-[#4E7B4C]/60 hover:bg-[#F3F8EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer whitespace-nowrap"
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#4E7B4C]" aria-hidden="true" />
        <span className="truncate max-w-[180px] sm:max-w-none">{ui.dropdownTrigger}</span>
        <ChevronUp
          className={`h-3.5 w-3.5 shrink-0 text-[#5D7557] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={ui.dropdownTitle}
          data-testid="teaching-areas-dropdown-panel"
          className="kp-motion-popover absolute bottom-[calc(100%+10px)] left-0 z-50 w-[min(360px,calc(100vw-24px))] rounded-2xl border border-[#A6C89E]/75 bg-[#FFFDF8] p-3.5 shadow-[0_14px_34px_rgba(47,67,43,0.18)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#E5EADC] pb-2">
            <h3 className="font-display text-sm font-bold text-[#2F432B]">{ui.dropdownTitle}</h3>
            <span className="shrink-0 rounded-full bg-[#EAF3E5] px-2.5 py-0.5 text-[10px] font-bold text-[#3E6439]">
              {ui.radiusBadge}
            </span>
          </div>

          <p className="mt-2 text-[11px] leading-relaxed text-[#52654D]">{ui.corridorNote}</p>

          <ul className="mt-2.5 space-y-1.5">
            {PRIORITY_TEACHING_AREAS.map((area) => (
              <li
                key={area.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#7CA678]/20 bg-white px-2.5 py-1.5 text-xs"
              >
                <span className="flex min-w-0 items-center gap-1.5 font-semibold text-[#334430]">
                  <MapPin className="h-3 w-3 shrink-0 text-[#C66B5B]" aria-hidden="true" />
                  <span className="truncate">{area.name}</span>
                </span>
                <span className="shrink-0 text-[10px] font-bold text-[#5D7B55]">
                  {area.district[lang]}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-[#F4F8F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#3E5C39]">
            <Laptop className="h-3.5 w-3.5 shrink-0 text-[#4E7B4C]" aria-hidden="true" />
            <span>{ui.onlineNote}</span>
          </div>
        </div>
      )}
    </div>
  );
};
