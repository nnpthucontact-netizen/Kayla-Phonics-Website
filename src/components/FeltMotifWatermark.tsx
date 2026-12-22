import React from 'react';

export type WatermarkVariant = 'garden' | 'tuition' | 'study' | 'schedule' | 'inspiration';

interface FeltMotifWatermarkProps {
  variant?: WatermarkVariant;
  className?: string;
}

/**
 * Pure-graphic needle-felted storybook motif background watermark ("hình chìm họa tiết dễ thương").
 * Strictly graphic motifs only (daisies, wool bear, bunny, pastel tent, open book, stitching lines) — ZERO text words.
 */
export const FeltMotifWatermark: React.FC<FeltMotifWatermarkProps> = ({
  variant = 'garden',
  className = '',
}) => {
  const palette =
    variant === 'tuition'
      ? { primary: '#5D8EC4', secondary: '#E891A5', accent: '#76A669', stitch: '#9ABBE0' }
      : variant === 'schedule'
      ? { primary: '#D4912A', secondary: '#E891A5', accent: '#5B8759', stitch: '#DFBF7E' }
      : variant === 'study'
      ? { primary: '#7D4C8C', secondary: '#E891A5', accent: '#5B8759', stitch: '#C7A683' }
      : variant === 'inspiration'
      ? { primary: '#C66B5B', secondary: '#5D8EC4', accent: '#76A669', stitch: '#D9AE6B' }
      : { primary: '#5B8759', secondary: '#E891A5', accent: '#6CA2D6', stitch: '#99BE8C' };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.18]"
      >
        {/* Quilted dashed wool stitch arc top */}
        <path
          d="M -20 90 Q 220 30 430 95 T 830 75"
          fill="none"
          stroke={palette.stitch}
          strokeWidth="2.4"
          strokeDasharray="7 8"
          strokeLinecap="round"
        />
        {/* Quilted dashed wool stitch arc bottom */}
        <path
          d="M -30 470 Q 190 520 420 460 T 830 485"
          fill="none"
          stroke={palette.stitch}
          strokeWidth="2.4"
          strokeDasharray="7 8"
          strokeLinecap="round"
        />

        {/* Top-left cute 5-petal white & cream daisy */}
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

        {/* Top-right fluffy wool cloud + little star */}
        <g transform="translate(690 66)">
          <circle cx="-18" cy="10" r="16" fill={palette.primary} />
          <circle cx="2" cy="4" r="20" fill={palette.primary} />
          <circle cx="24" cy="11" r="15" fill={palette.primary} />
          <rect x="-24" y="10" width="56" height="16" rx="8" fill={palette.primary} />
          <circle cx="66" cy="-8" r="4" fill="#F2C85B" />
          <circle cx="-46" cy="-10" r="3" fill={palette.secondary} />
        </g>

        {/* Center-left cute felt Bunny silhouette */}
        <g transform="translate(96 310) rotate(-6)">
          <ellipse cx="-9" cy="-28" rx="6" ry="17" transform="rotate(-10 -9 -28)" fill={palette.secondary} />
          <ellipse cx="9" cy="-28" rx="6" ry="17" transform="rotate(10 9 -28)" fill={palette.secondary} />
          <circle cx="0" cy="0" r="20" fill={palette.secondary} />
          <ellipse cx="0" cy="27" rx="17" ry="15" fill={palette.primary} />
        </g>

        {/* Top-center / Right cozy A-frame Tent motif or Open Book */}
        {variant === 'study' || variant === 'tuition' ? (
          <g transform="translate(695 255) rotate(8)">
            <path
              d="M -34 14 Q -17 4 0 12 Q 17 4 34 14 L 30 -16 Q 15 -22 0 -14 Q -15 -22 -30 -16 Z"
              fill={palette.primary}
            />
            <line x1="0" y1="-14" x2="0" y2="12" stroke="#FFFDF8" strokeWidth="2.5" />
            <circle cx="0" cy="-28" r="5" fill={palette.secondary} />
          </g>
        ) : (
          <g transform="translate(695 260) rotate(5)">
            <polygon points="0,-28 -32,20 32,20" fill={palette.primary} />
            <polygon points="0,-8 -11,20 11,20" fill="#FFFDF8" />
            <circle cx="0" cy="-32" r="4" fill="#F2C85B" />
          </g>
        )}

        {/* Bottom-left tiny sprout + blossom */}
        <g transform="translate(135 480) rotate(-8)">
          <path d="M 0 22 V -2" stroke={palette.accent} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="-10" cy="6" rx="9" ry="5" transform="rotate(-25 -10 6)" fill={palette.accent} />
          <ellipse cx="10" cy="4" rx="9" ry="5" transform="rotate(25 10 4)" fill={palette.accent} />
          <circle cx="0" cy="-8" r="7" fill={palette.secondary} />
        </g>

        {/* Bottom-right cute wool Bear peeking */}
        <g transform="translate(695 456) rotate(-8)">
          <circle cx="-17" cy="-16" r="9" fill={palette.primary} />
          <circle cx="17" cy="-16" r="9" fill={palette.primary} />
          <circle cx="0" cy="0" r="24" fill={palette.primary} />
          <ellipse cx="0" cy="6" rx="9" ry="7" fill="#FFFDF8" />
          <circle cx="0" cy="3" r="3" fill={palette.secondary} />
        </g>

        {/* Center subtle daisy scatter */}
        <g transform="translate(405 190) scale(0.75)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-14"
              rx="6.5"
              ry="11"
              fill={palette.accent}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="6.5" fill="#F2C85B" />
        </g>

        <g transform="translate(360 405) scale(0.7) rotate(16)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-14"
              rx="6.5"
              ry="11"
              fill={palette.secondary}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="6.5" fill="#F2C85B" />
        </g>
      </svg>
    </div>
  );
};
