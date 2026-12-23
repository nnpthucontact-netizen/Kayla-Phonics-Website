import React from 'react';

export type WatermarkVariant =
  | 'garden'
  | 'tuition'
  | 'study'
  | 'schedule'
  | 'inspiration'
  | 'cafe'
  | 'shop'
  | 'playground'
  | 'pond';

interface FeltMotifWatermarkProps {
  variant?: WatermarkVariant;
  className?: string;
}

/**
 * Pure-graphic building-matched background motif watermark.
 * Strictly graphic shapes only (coffee steam, open books, airmail stamps, pressed leaves,
 * bunting flags, awning stripes, coastal shells & ripples) — zero text words.
 */
export const FeltMotifWatermark: React.FC<FeltMotifWatermarkProps> = ({
  variant = 'garden',
  className = '',
}) => {
  const palette =
    variant === 'tuition'
      ? { primary: '#3B73B5', secondary: '#C95A63', accent: '#6B96C7', stitch: '#9ABBE0' }
      : variant === 'schedule'
      ? { primary: '#C88E32', secondary: '#DFB567', accent: '#5B8759', stitch: '#E2C686' }
      : variant === 'study'
      ? { primary: '#8D5F36', secondary: '#B66A5E', accent: '#5B8759', stitch: '#C9A984' }
      : variant === 'cafe'
      ? { primary: '#7A5438', secondary: '#5D7D47', accent: '#C69362', stitch: '#CCB296' }
      : variant === 'shop'
      ? { primary: '#B85C42', secondary: '#4A7344', accent: '#D8A262', stitch: '#DFBF9E' }
      : variant === 'playground'
      ? { primary: '#5E9B7F', secondary: '#E5B84B', accent: '#6BA4D4', stitch: '#A8CCA6' }
      : variant === 'pond'
      ? { primary: '#3C8AA8', secondary: '#77C0D6', accent: '#D8B392', stitch: '#9AD0E2' }
      : variant === 'inspiration'
      ? { primary: '#B86E4A', secondary: '#D9A441', accent: '#6A8E62', stitch: '#DFC28C' }
      : { primary: '#5B8759', secondary: '#E48DA1', accent: '#7CA872', stitch: '#A1C296' };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.13]"
      >
        {variant === 'tuition' ? (
          <>
            {/* Diagonal airmail envelope guide lines + wax seal & postage stamp perforations */}
            <path
              d="M -20 110 Q 220 75 420 115 T 820 95"
              fill="none"
              stroke={palette.stitch}
              strokeWidth="2"
              strokeDasharray="6 8"
            />
            <g transform="translate(690 78) rotate(8)">
              <rect x="-34" y="-22" width="68" height="44" rx="4" fill="none" stroke={palette.primary} strokeWidth="3" strokeDasharray="5 4" />
              <circle cx="0" cy="0" r="10" fill={palette.secondary} />
            </g>
            <g transform="translate(92 460) rotate(-10)">
              <rect x="-42" y="-26" width="84" height="52" rx="4" fill="none" stroke={palette.primary} strokeWidth="2.5" />
              <path d="M -42 -26 L 0 4 L 42 -26" fill="none" stroke={palette.primary} strokeWidth="2.5" />
            </g>
            <g transform="translate(105 90) rotate(-14)">
              <circle cx="0" cy="0" r="24" fill="none" stroke={palette.secondary} strokeWidth="2.2" />
              <circle cx="0" cy="0" r="16" fill="none" stroke={palette.secondary} strokeWidth="1.5" strokeDasharray="4 4" />
              <path d="M 32 -4 H 74 M 34 4 H 78" stroke={palette.primary} strokeWidth="1.8" strokeLinecap="round" />
            </g>
            <g transform="translate(695 452) rotate(12)">
              <polygon points="0,-24 22,0 0,24 -22,0" fill={palette.accent} />
            </g>
          </>
        ) : variant === 'cafe' ? (
          <>
            {/* Coffee cup steam ribbons & roasted coffee beans */}
            <path d="M 90 120 Q 110 85 90 55 Q 72 30 92 10" fill="none" stroke={palette.primary} strokeWidth="3" strokeLinecap="round" />
            <path d="M 118 118 Q 138 85 118 58 Q 100 34 118 14" fill="none" stroke={palette.secondary} strokeWidth="2.5" strokeLinecap="round" />
            <g transform="translate(690 88) rotate(24)">
              <ellipse cx="0" cy="0" rx="22" ry="14" fill={palette.primary} />
              <path d="M -18 0 Q 0 -7 18 0" fill="none" stroke="#FFFDF8" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <g transform="translate(104 445) rotate(-16)">
              <rect x="-26" y="-18" width="52" height="38" rx="10" fill={palette.primary} />
              <path d="M 26 -8 C 38 -8 38 12 26 12" fill="none" stroke={palette.primary} strokeWidth="5" />
              <ellipse cx="0" cy="24" rx="34" ry="6" fill={palette.accent} />
            </g>
            <g transform="translate(695 455) rotate(-18)">
              <ellipse cx="0" cy="0" rx="18" ry="12" fill={palette.secondary} />
              <path d="M -14 0 Q 0 6 14 0" fill="none" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
            </g>
            <circle cx="400" cy="290" r="140" fill="none" stroke={palette.stitch} strokeWidth="2" strokeDasharray="8 10" />
          </>
        ) : variant === 'shop' ? (
          <>
            {/* Boutique hang-tags, twine bows, book stacks & wooden shelf brackets */}
            <path d="M -10 85 Q 200 110 400 80 T 810 95" fill="none" stroke={palette.stitch} strokeWidth="2.2" strokeDasharray="6 7" />
            <g transform="translate(92 98) rotate(-12)">
              <path d="M -18 -24 H 18 L 28 0 L 18 24 H -18 Z" fill="none" stroke={palette.primary} strokeWidth="3" />
              <circle cx="14" cy="0" r="4" fill={palette.accent} />
            </g>
            <g transform="translate(692 92) rotate(10)">
              <rect x="-26" y="-10" width="52" height="14" rx="2" fill={palette.secondary} />
              <rect x="-22" y="-26" width="44" height="14" rx="2" fill={palette.primary} />
              <rect x="-30" y="6" width="60" height="14" rx="2" fill={palette.accent} />
            </g>
            <g transform="translate(105 462) rotate(-8)">
              <rect x="-26" y="-20" width="52" height="40" rx="6" fill="none" stroke={palette.secondary} strokeWidth="3" />
              <path d="M -12 -20 C -12 -36 12 -36 12 -20" fill="none" stroke={palette.secondary} strokeWidth="3" />
            </g>
            <g transform="translate(696 458) rotate(14)">
              <circle cx="0" cy="0" r="24" fill="none" stroke={palette.primary} strokeWidth="2.4" strokeDasharray="5 5" />
              <path d="M -8 0 L 0 -10 L 8 0 L 0 10 Z" fill={palette.accent} />
            </g>
          </>
        ) : variant === 'pond' ? (
          <>
            {/* Sea-glass ripples, gentle wave arcs, bubbles & scallop shells */}
            <path d="M -20 96 Q 90 68 200 96 T 420 96 T 640 96 T 820 96" fill="none" stroke={palette.primary} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M -20 472 Q 110 444 240 472 T 500 472 T 760 472 T 860 472" fill="none" stroke={palette.secondary} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="102" cy="148" r="14" fill="none" stroke={palette.primary} strokeWidth="2.2" />
            <circle cx="132" cy="176" r="8" fill="none" stroke={palette.secondary} strokeWidth="2" />
            <circle cx="695" cy="140" r="18" fill="none" stroke={palette.secondary} strokeWidth="2.2" />
            <circle cx="662" cy="170" r="9" fill="none" stroke={palette.primary} strokeWidth="2" />
            <g transform="translate(106 425) rotate(-14)">
              <path d="M 0 18 L -22 -8 Q 0 -24 22 -8 Z" fill={palette.accent} />
              <path d="M 0 18 L -11 -13 M 0 18 L 0 -16 M 0 18 L 11 -13" stroke="#FFFDF8" strokeWidth="1.8" />
            </g>
            <g transform="translate(690 422) rotate(12)">
              <path d="M 0 16 L -18 -7 Q 0 -20 18 -7 Z" fill={palette.accent} />
            </g>
          </>
        ) : variant === 'playground' ? (
          <>
            {/* Gentle kites, pinwheels & rounded stepping-stone hops */}
            <path d="M -10 72 Q 200 105 400 72 T 810 72" fill="none" stroke={palette.stitch} strokeWidth="2.4" strokeDasharray="8 8" />
            <g transform="translate(104 110) rotate(-18)">
              <polygon points="0,-28 22,0 0,28 -22,0" fill={palette.secondary} />
              <line x1="0" y1="-28" x2="0" y2="28" stroke="#FFFDF8" strokeWidth="2" />
              <line x1="-22" y1="0" x2="22" y2="0" stroke="#FFFDF8" strokeWidth="2" />
              <path d="M 0 28 Q 10 46 -6 62" fill="none" stroke={palette.primary} strokeWidth="2.2" />
            </g>
            <g transform="translate(692 105)">
              <circle cx="0" cy="0" r="24" fill="none" stroke={palette.accent} strokeWidth="3" strokeDasharray="7 5" />
              <circle cx="0" cy="0" r="6" fill={palette.secondary} />
            </g>
            <g transform="translate(110 455)">
              <circle cx="-18" cy="0" r="14" fill={palette.primary} />
              <circle cx="18" cy="-12" r="11" fill={palette.accent} />
              <circle cx="44" cy="14" r="9" fill={palette.secondary} />
            </g>
            <g transform="translate(695 452) rotate(12)">
              <circle cx="-12" cy="10" r="14" fill={palette.primary} />
              <circle cx="12" cy="10" r="14" fill={palette.primary} />
              <circle cx="0" cy="-2" r="16" fill={palette.primary} />
            </g>
          </>
        ) : (
          <>
            {/* Classic storybook notebook / garden / pavilion / study motifs */}
            <path
              d="M -20 90 Q 220 30 430 95 T 830 75"
              fill="none"
              stroke={palette.stitch}
              strokeWidth="2.4"
              strokeDasharray="7 8"
              strokeLinecap="round"
            />
            <path
              d="M -30 470 Q 190 520 420 460 T 830 485"
              fill="none"
              stroke={palette.stitch}
              strokeWidth="2.4"
              strokeDasharray="7 8"
              strokeLinecap="round"
            />
            <g transform="translate(82 78) rotate(-10)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-16"
                  rx="8"
                  ry="13"
                  fill={palette.secondary}
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="8" fill="#F2C85B" />
            </g>
            <g transform="translate(690 66)">
              <circle cx="-18" cy="10" r="16" fill={palette.primary} />
              <circle cx="2" cy="4" r="20" fill={palette.primary} />
              <circle cx="24" cy="11" r="15" fill={palette.primary} />
              <rect x="-24" y="10" width="56" height="16" rx="8" fill={palette.primary} />
            </g>
            {variant === 'study' ? (
              <g transform="translate(695 255) rotate(8)">
                <path
                  d="M -34 14 Q -17 4 0 12 Q 17 4 34 14 L 30 -16 Q 15 -22 0 -14 Q -15 -22 -30 -16 Z"
                  fill={palette.primary}
                />
                <line x1="0" y1="-14" x2="0" y2="12" stroke="#FFFDF8" strokeWidth="2.5" />
              </g>
            ) : (
              <g transform="translate(105 462) rotate(-8)">
                <path d="M 0 22 V -2" stroke={palette.accent} strokeWidth="3.5" strokeLinecap="round" />
                <ellipse cx="-10" cy="6" rx="9" ry="5" transform="rotate(-25 -10 6)" fill={palette.accent} />
                <ellipse cx="10" cy="4" rx="9" ry="5" transform="rotate(25 10 4)" fill={palette.accent} />
                <circle cx="0" cy="-8" r="7" fill={palette.secondary} />
              </g>
            )}
            <g transform="translate(695 456) rotate(-8)">
              <circle cx="-17" cy="-16" r="9" fill={palette.primary} />
              <circle cx="17" cy="-16" r="9" fill={palette.primary} />
              <circle cx="0" cy="0" r="24" fill={palette.primary} />
              <ellipse cx="0" cy="6" rx="9" ry="7" fill="#FFFDF8" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
};
