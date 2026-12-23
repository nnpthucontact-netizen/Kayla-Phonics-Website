import React from 'react';
import kaylaCafeIndoorImg from '../assets/images/kayla_cafe_indoor_1797754584696.jpg';
import cafeTablesBannerImg from '../assets/images/cafe_tables_banner_1797754585361.jpg';
import radishGardenBannerImg from '../assets/images/radish_garden_banner_1797754585926.jpg';
import cafeCozyBg2dImg from '../assets/images/cafe_cozy_bg_2d_1797874733451.jpg';
import tutorKayla2dImg from '../assets/images/tutor_kayla_oatmilk_2d_1797954835914.jpg';
import tutorArri2dImg from '../assets/images/tutor_arri_genmaicha_2d_1797954837029.jpg';
import { CafeDrinkType, getCafeDrinkMeta } from '../data/cafeLoungeConfig';
import { getRadishMeta, RadishType } from '../data/radishFeedbackConfig';

export const KaylaCafeIndoorPortrait: React.FC<{ className?: string; alt?: string }> = ({
  className = 'h-24 w-24 rounded-2xl object-cover',
  alt = 'Kayla Phonics',
}) => (
  <img
    src={kaylaCafeIndoorImg}
    alt={alt}
    className={className}
    loading="eager"
    decoding="async"
  />
);

export const CozyCafeBg2D: React.FC<{ className?: string; alt?: string }> = ({
  className = 'h-full w-full object-cover',
  alt = 'Kayla Phonics Cozy 2D Café',
}) => (
  <img
    src={cafeCozyBg2dImg}
    alt={alt}
    className={className}
    loading="eager"
    decoding="async"
    referrerPolicy="no-referrer"
  />
);

export const KaylaCharacter2D: React.FC<{ className?: string; alt?: string }> = ({
  className = 'h-full w-full object-cover',
  alt = 'Kayla Phonics',
}) => (
  <img
    src={tutorKayla2dImg}
    alt={alt}
    className={className}
    loading="eager"
    decoding="async"
    referrerPolicy="no-referrer"
  />
);

export const ArriCharacter2D: React.FC<{ className?: string; alt?: string }> = ({
  className = 'h-full w-full object-cover',
  alt = 'Arri',
}) => (
  <img
    src={tutorArri2dImg}
    alt={alt}
    className={className}
    loading="eager"
    decoding="async"
    referrerPolicy="no-referrer"
  />
);

export const CafeTablesBanner: React.FC<{ className?: string; alt?: string }> = ({
  className = 'h-44 w-full object-cover',
  alt = 'Tiệm Cafe Gia Sư Kayla Phonics',
}) => (
  <img
    src={cafeTablesBannerImg}
    alt={alt}
    className={className}
    loading="eager"
    decoding="async"
  />
);

export const RadishGardenBanner: React.FC<{ className?: string; alt?: string }> = ({
  className = 'h-44 w-full object-cover',
  alt = 'Vườn Củ Cải Feedback',
}) => (
  <img
    src={radishGardenBannerImg}
    alt={alt}
    className={className}
    loading="eager"
    decoding="async"
  />
);

export const CafeDrinkCupSvg: React.FC<{
  drinkType?: CafeDrinkType | string;
  size?: number;
  className?: string;
}> = ({ drinkType = 'latte', size = 44, className = '' }) => {
  const meta = getCafeDrinkMeta(drinkType);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Steam wisps */}
      <path d="M25 14c-2-3 2-5 0-8" stroke={meta.accentHex} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M34 13c-2-3 2-5 0-8" stroke={meta.accentHex} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      {/* Cup saucer */}
      <ellipse cx="32" cy="52" rx="20" ry="5" fill="#E4D7C4" stroke="#B7A186" strokeWidth="1.5" />
      {/* Cup handle */}
      <path
        d="M46 28c6 0 7 9 0 11"
        stroke={meta.accentHex}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Cup body */}
      <path
        d="M16 24h32l-3 22a6 6 0 0 1-6 5H25a6 6 0 0 1-6-5l-3-22Z"
        fill={meta.cupHex}
        stroke={meta.accentHex}
        strokeWidth="2"
      />
      {/* Liquid surface */}
      <ellipse cx="32" cy="24" rx="16" ry="4.5" fill={meta.liquidHex} stroke={meta.accentHex} strokeWidth="1.5" />
      {/* Foam heart / swirl */}
      <path
        d="M27 24c0-2 2.8-2.6 5-0.8 2.2-1.8 5-1.2 5 0.8 0 2.1-5 3.6-5 3.6s-5-1.5-5-3.6Z"
        fill="#FFFFFF"
        opacity="0.72"
      />
    </svg>
  );
};

export const RadishIllustrationSvg: React.FC<{
  radishType: RadishType;
  size?: number;
  className?: string;
}> = ({ radishType, size = 48, className = '' }) => {
  const meta = getRadishMeta(radishType);
  const strokeHex = radishType === 'white_daikon' ? '#A49B86' : '#6A4E44';
  const isLong = radishType === 'white_daikon' || radishType === 'orange_radish';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Leafy felt greens */}
      <path
        d="M32 23c-4-9-11-12-15-9-1 5 4 11 11 12"
        fill={meta.leafHex}
        stroke="#3E5C38"
        strokeWidth="1.4"
      />
      <path
        d="M32 23c4-9 11-12 15-9 1 5-4 11-11 12"
        fill="#6D9B62"
        stroke="#3E5C38"
        strokeWidth="1.4"
      />
      <path
        d="M32 22c-3-10 0-16 0-16s3 6 0 16Z"
        fill="#7EB070"
        stroke="#3E5C38"
        strokeWidth="1.3"
      />
      {/* Radish body */}
      {isLong ? (
        <path
          d="M21 28c0-6 22-6 22 0 0 11-6 21-11 29-5-8-11-18-11-29Z"
          fill={meta.colorHex}
          stroke={strokeHex}
          strokeWidth="1.8"
        />
      ) : (
        <path
          d="M17 34c0-9 7-13 15-13s15 4 15 13c0 9-9 16-15 22-6-6-15-13-15-22Z"
          fill={meta.colorHex}
          stroke={strokeHex}
          strokeWidth="1.8"
        />
      )}
      {/* Bottom white tip for plump radishes */}
      {!isLong && (
        <path
          d="M24 46c3 4 6 7 8 10 2-3 5-6 8-10-4 2-12 2-16 0Z"
          fill="#FAF4E8"
          opacity="0.92"
        />
      )}
      {/* Cute felt cheeks & eyes */}
      <circle cx="27" cy="34" r="1.8" fill="#3D312B" />
      <circle cx="37" cy="34" r="1.8" fill="#3D312B" />
      <circle cx="23.5" cy="37" r="2.2" fill="#F6B2BE" opacity="0.7" />
      <circle cx="40.5" cy="37" r="2.2" fill="#F6B2BE" opacity="0.7" />
      <path d="M29.5 38.2c1.2 1.4 3.8 1.4 5 0" stroke="#3D312B" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

export const WovenRadishBasketSvg: React.FC<{
  radishType: RadishType;
  count: number;
  size?: number;
}> = ({ radishType, count, size = 76 }) => {
  const displayCount = Math.min(3, Math.max(0, count));
  return (
    <div className="relative flex flex-col items-center justify-end" style={{ width: size, height: size }}>
      {/* Peeking radishes inside basket (exact representation when > 0) */}
      <div className="relative z-0 -mb-4 flex items-end justify-center gap-0">
        {displayCount === 0 ? (
          <div className="opacity-35">
            <RadishIllustrationSvg radishType={radishType} size={38} />
          </div>
        ) : (
          Array.from({ length: displayCount }).map((_, idx) => (
            <div
              key={idx}
              style={{
                transform:
                  displayCount === 1
                    ? 'translateY(2px)'
                    : idx === 0
                      ? 'rotate(-14deg) translateX(6px) translateY(4px)'
                      : idx === 1
                        ? 'translateY(0px)'
                        : 'rotate(14deg) translateX(-6px) translateY(4px)',
              }}
            >
              <RadishIllustrationSvg radishType={radishType} size={36} />
            </div>
          ))
        )}
      </div>

      {/* Woven wicker basket front */}
      <svg width={size} height={Math.round(size * 0.56)} viewBox="0 0 84 46" className="relative z-10" aria-hidden="true">
        <path
          d="M8 12h68l-6 26a6 6 0 0 1-6 5H20a6 6 0 0 1-6-5L8 12Z"
          fill="#D4AC77"
          stroke="#8F6738"
          strokeWidth="2"
        />
        <rect x="4" y="6" width="76" height="8" rx="4" fill="#E3C18E" stroke="#8F6738" strokeWidth="2" />
        {/* Weave texture lines */}
        <path d="M12 22h60M14 31h56" stroke="#A67A45" strokeWidth="1.5" strokeDasharray="6 4" />
        <path d="M26 14v29M42 14v29M58 14v29" stroke="#A67A45" strokeWidth="1.4" opacity="0.7" />
      </svg>
    </div>
  );
};
