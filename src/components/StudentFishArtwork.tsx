import React from 'react';
import { getStudentFishMeta, StudentFishSpeciesId } from '../data/studentFishConfig';

interface StudentFishSvgProps {
  species: StudentFishSpeciesId | string;
  size?: number;
  className?: string;
  flipX?: boolean;
}

export const StudentFishSvg: React.FC<StudentFishSvgProps> = ({
  species,
  size = 56,
  className = '',
  flipX = false,
}) => {
  const meta = getStudentFishMeta(species);
  const transform = flipX ? 'scale(-1 1) translate(-80 0)' : undefined;

  return (
    <svg
      width={size}
      height={Math.round(size * 0.78)}
      viewBox="0 0 80 62"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <g transform={transform}>
        {meta.id === 'whale_calf' ? (
          <>
            {/* Water spout */}
            <path
              d="M41 12 C39 5, 32 4, 30 9 M43 12 C45 5, 52 4, 54 9"
              stroke="#BFE4FC"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Tail fluke */}
            <path
              d="M16 34 C9 25, 4 21, 5 29 C6 33, 10 35, 14 36 C10 37, 6 41, 7 45 C9 49, 14 43, 18 39 Z"
              fill={meta.finHex}
            />
            {/* Round body */}
            <ellipse cx="43" cy="34" rx="25" ry="17" fill={meta.bodyHex} />
            {/* Belly */}
            <path
              d="M25 40 C34 48, 55 48, 66 38 C60 41, 36 42, 25 40 Z"
              fill={meta.stripeHex}
            />
            {/* Flipper */}
            <ellipse cx="38" cy="41" rx="7" ry="4" transform="rotate(-18 38 41)" fill={meta.finHex} />
            {/* Smile & eye */}
            <circle cx="56" cy="31" r="2.7" fill="#1F2E3D" />
            <circle cx="57" cy="30" r="0.9" fill="#FFFFFF" />
            <path d="M58 37 Q63 39 66 36" stroke="#2F4A62" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="52" cy="36" rx="3.2" ry="1.8" fill="#F6B0BE" opacity="0.7" />
          </>
        ) : meta.id === 'puffer' ? (
          <>
            {/* Little tail */}
            <polygon points="15,31 5,23 7,39" fill={meta.finHex} />
            {/* Cute spines */}
            <circle cx="42" cy="14" r="2.5" fill={meta.finHex} />
            <circle cx="52" cy="17" r="2.2" fill={meta.finHex} />
            <circle cx="32" cy="17" r="2.2" fill={meta.finHex} />
            <circle cx="42" cy="48" r="2.5" fill={meta.finHex} />
            {/* Plump round body */}
            <circle cx="43" cy="31" r="19" fill={meta.bodyHex} />
            {/* Pale belly */}
            <ellipse cx="44" cy="38" rx="14" ry="10" fill={meta.stripeHex} />
            {/* Tiny side fin */}
            <ellipse cx="33" cy="31" rx="6" ry="3.8" transform="rotate(-14 33 31)" fill={meta.finHex} />
            {/* Rosy eye & pout */}
            <circle cx="53" cy="27" r="2.9" fill="#212F26" />
            <circle cx="54" cy="26" r="1" fill="#FFFFFF" />
            <ellipse cx="62" cy="32" rx="2.6" ry="2.2" fill="#E89A9C" />
            <ellipse cx="48" cy="33" rx="3.2" ry="1.9" fill="#F5A7B3" opacity="0.65" />
          </>
        ) : meta.id === 'angelfish' ? (
          <>
            {/* Tall dorsal & ventral fins */}
            <path d="M24 22 L40 4 L52 22 Z" fill={meta.finHex} />
            <path d="M24 40 L40 58 L52 40 Z" fill={meta.finHex} />
            {/* Flowing tail */}
            <path d="M20 31 L5 20 L10 31 L5 42 Z" fill={meta.finHex} />
            {/* Diamond body */}
            <path d="M18 31 C28 14, 54 14, 65 31 C54 48, 28 48, 18 31 Z" fill={meta.bodyHex} />
            {/* Stripes */}
            <path d="M31 19 Q34 31 31 43" stroke={meta.stripeHex} strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
            <path d="M44 16 Q47 31 44 46" stroke={meta.stripeHex} strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
            {/* Eye & smile */}
            <circle cx="55" cy="28" r="2.7" fill="#251C33" />
            <circle cx="56" cy="27" r="0.9" fill="#FFFFFF" />
            <ellipse cx="52" cy="34" rx="3" ry="1.7" fill="#F4A8BD" opacity="0.65" />
          </>
        ) : meta.id === 'betta' ? (
          <>
            {/* Fanning betta tail */}
            <path
              d="M27 31 C16 14, 4 12, 6 24 C4 28, 3 34, 6 38 C4 50, 16 48, 27 31 Z"
              fill={meta.finHex}
            />
            <path d="M29 22 C33 10, 46 8, 52 20 Z" fill={meta.finHex} />
            <path d="M30 40 C34 52, 46 53, 50 42 Z" fill={meta.finHex} />
            {/* Sleek body */}
            <ellipse cx="46" cy="31" rx="20" ry="11.5" fill={meta.bodyHex} />
            {/* Shimmer lines */}
            <path d="M12 22 L24 29 M10 31 L24 31 M12 40 L24 33" stroke={meta.stripeHex} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
            <circle cx="57" cy="28" r="2.6" fill="#162238" />
            <circle cx="58" cy="27" r="0.9" fill="#FFFFFF" />
            <ellipse cx="54" cy="33" rx="2.8" ry="1.6" fill="#F5A8BA" opacity="0.65" />
          </>
        ) : meta.id === 'guppy' ? (
          <>
            {/* Colorful fan tail */}
            <path d="M28 31 L7 15 C4 25, 4 37, 7 47 Z" fill={meta.finHex} />
            <circle cx="14" cy="26" r="2.2" fill={meta.stripeHex} />
            <circle cx="12" cy="35" r="2" fill={meta.bodyHex} />
            {/* Body */}
            <ellipse cx="45" cy="31" rx="19" ry="11" fill={meta.bodyHex} />
            <path d="M33 21 Q40 13 48 21 Z" fill={meta.stripeHex} opacity="0.9" />
            <ellipse cx="42" cy="34" rx="6" ry="3.4" transform="rotate(-12 42 34)" fill={meta.finHex} />
            <circle cx="56" cy="28" r="2.6" fill="#18302C" />
            <circle cx="57" cy="27" r="0.9" fill="#FFFFFF" />
            <ellipse cx="52" cy="33" rx="2.6" ry="1.6" fill="#F5A3B7" opacity="0.7" />
          </>
        ) : meta.id === 'butterfly' ? (
          <>
            <path d="M22 31 L6 20 L10 31 L6 42 Z" fill={meta.finHex} />
            <path d="M34 15 C44 9, 54 14, 58 24" fill={meta.finHex} />
            <path d="M34 47 C44 53, 54 48, 58 38" fill={meta.finHex} />
            <ellipse cx="43" cy="31" rx="21" ry="16" fill={meta.bodyHex} />
            <path d="M34 18 Q38 31 34 44" stroke={meta.stripeHex} strokeWidth="3.2" strokeLinecap="round" opacity="0.82" />
            <path d="M51 20 Q53 31 51 42" stroke={meta.stripeHex} strokeWidth="2.8" strokeLinecap="round" opacity="0.72" />
            <circle cx="55" cy="28" r="2.7" fill="#351C24" />
            <circle cx="56" cy="27" r="0.9" fill="#FFFFFF" />
            <path d="M63 31 Q66 32 63 33" stroke="#8E344D" strokeWidth="1.6" strokeLinecap="round" />
          </>
        ) : meta.id === 'koi' ? (
          <>
            <path d="M21 31 C11 19, 4 21, 7 31 C4 41, 11 43, 21 31 Z" fill={meta.finHex} />
            <path d="M36 18 C42 11, 50 12, 54 20" fill={meta.finHex} />
            <ellipse cx="44" cy="31" rx="22" ry="13.5" fill={meta.bodyHex} />
            {/* Koi spots */}
            <circle cx="36" cy="26" r="5" fill={meta.stripeHex} opacity="0.85" />
            <circle cx="48" cy="23" r="3.6" fill="#FFF9EC" opacity="0.85" />
            <ellipse cx="42" cy="36" rx="7" ry="3.8" transform="rotate(-15 42 36)" fill={meta.finHex} />
            <circle cx="57" cy="28" r="2.7" fill="#2A2016" />
            <circle cx="58" cy="27" r="0.9" fill="#FFFFFF" />
            {/* Cute whiskers */}
            <path d="M65 32 Q70 35 67 38" stroke="#D95D39" strokeWidth="1.4" strokeLinecap="round" />
          </>
        ) : (
          /* Default: Clownfish */
          <>
            <path d="M21 31 C11 19, 5 21, 8 31 C5 41, 11 43, 21 31 Z" fill={meta.finHex} />
            <path d="M30 20 C36 10, 48 10, 52 20 Z" fill={meta.finHex} />
            <ellipse cx="43" cy="31" rx="22" ry="14" fill={meta.bodyHex} />
            {/* Classic white clownfish stripes */}
            <path d="M31 19 Q34 31 31 43" stroke={meta.stripeHex} strokeWidth="4.6" strokeLinecap="round" />
            <path d="M47 17 Q50 31 47 45" stroke={meta.stripeHex} strokeWidth="4.6" strokeLinecap="round" />
            <ellipse cx="41" cy="36" rx="6.5" ry="3.6" transform="rotate(-15 41 36)" fill={meta.finHex} />
            <circle cx="57" cy="28" r="2.7" fill="#261B15" />
            <circle cx="58" cy="27" r="0.9" fill="#FFFFFF" />
            <ellipse cx="54" cy="34" rx="2.8" ry="1.6" fill="#FFB8BA" opacity="0.7" />
          </>
        )}
      </g>
    </svg>
  );
};
