import React from 'react';
import { CropType } from '../data/translations';
import feltKaylaTeacherImg from '../assets/images/felt_kayla_teacher_1797517278514.jpg';
import feltGardenMascotImg from '../assets/images/felt_garden_mascot_1797517278062.jpg';
import feltCampsitePanoramaImg from '../assets/images/felt_campsite_panorama_1797517279581.jpg';
import feltStudyCornerImg from '../assets/images/felt_study_corner_1797517279501.jpg';

export const KaylaChibiAvatar: React.FC<{
  className?: string;
  alt?: string;
}> = ({ className = 'h-16 w-16', alt = 'Kayla Phonics Chibi Avatar' }) => (
  <img
    src={feltKaylaTeacherImg}
    alt={alt}
    referrerPolicy="no-referrer"
    className={`block object-cover object-center select-none ${className}`}
  />
);

export const FeltMascotAvatar: React.FC<{
  className?: string;
  alt?: string;
}> = ({ className = 'h-10 w-10', alt = 'Kayla Garden Felt Mascot' }) => (
  <img
    src={feltGardenMascotImg}
    alt={alt}
    referrerPolicy="no-referrer"
    className={`block object-cover object-center select-none ${className}`}
  />
);

export const FeltCampsiteBanner: React.FC<{
  className?: string;
  alt?: string;
}> = ({ className = 'h-40 w-full', alt = 'Kayla Phonics Felt Storybook Campsite' }) => (
  <img
    src={feltCampsitePanoramaImg}
    alt={alt}
    referrerPolicy="no-referrer"
    className={`block object-cover object-center select-none ${className}`}
  />
);

export const FeltStudyCornerBanner: React.FC<{
  className?: string;
  alt?: string;
}> = ({ className = 'h-32 w-44', alt = 'Kayla Phonics Felt Study Corner' }) => (
  <img
    src={feltStudyCornerImg}
    alt={alt}
    referrerPolicy="no-referrer"
    className={`block object-cover object-center select-none ${className}`}
  />
);

export const TopDownCoffeeHouse: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 140" className={className} aria-hidden="true">
    {/* Soft garden shadow */}
    <ellipse cx="90" cy="82" rx="76" ry="48" fill="#DCEBD4" />
    {/* Stone patio & outdoor coffee tables */}
    <rect x="26" y="76" width="128" height="44" rx="14" fill="#F8F3E6" stroke="#85967B" strokeWidth="2" />
    {/* Table 1 */}
    <circle cx="52" cy="98" r="11" fill="#FFFDF8" stroke="#85967B" strokeWidth="1.8" />
    <circle cx="52" cy="98" r="4" fill="#A47451" />
    {/* Table 2 */}
    <circle cx="128" cy="98" r="11" fill="#FFFDF8" stroke="#85967B" strokeWidth="1.8" />
    <circle cx="128" cy="98" r="4" fill="#A47451" />
    {/* Potted hydrangeas beside cafe */}
    <circle cx="24" cy="70" r="10" fill="#8FB8E8" stroke="#576953" strokeWidth="1.6" />
    <circle cx="156" cy="70" r="10" fill="#F3B8AE" stroke="#576953" strokeWidth="1.6" />
    {/* Top-down sage roof with warm awning */}
    <rect x="34" y="20" width="112" height="62" rx="14" fill="#B5D8AC" stroke="#4F604A" strokeWidth="2.4" />
    <rect x="42" y="28" width="96" height="46" rx="8" fill="#CBE6C3" stroke="#75916D" strokeWidth="1.5" />
    {/* Striped cafe awning edge */}
    <path d="M36 74 L144 74 L148 86 L32 86 Z" fill="#F7EFE0" stroke="#4F604A" strokeWidth="2" />
    <path d="M54 74 L52 86 M74 74 L73 86 M94 74 L94 86 M114 74 L115 86 M132 74 L134 86" stroke="#99C292" strokeWidth="3" />
    {/* Coffee cup roof sign */}
    <circle cx="90" cy="50" r="15" fill="#FFFDF8" stroke="#4F604A" strokeWidth="2" />
    <path d="M83 49 H95 V54 C95 57 92 59 89 59 C86 59 83 57 83 54 Z" fill="#A47451" />
    <path d="M95 50 C98 50 98 55 95 55" fill="none" stroke="#A47451" strokeWidth="1.8" />
    {/* Gentle coffee steam */}
    <path d="M86 43 Q84 39 87 36" fill="none" stroke="#85967B" strokeWidth="1.6" strokeLinecap="round" className="animate-steam" />
    <path d="M92 43 Q94 39 91 36" fill="none" stroke="#85967B" strokeWidth="1.6" strokeLinecap="round" className="animate-steam" />
  </svg>
);

export const TopDownSchoolOfJoy: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 140" className={className} aria-hidden="true">
    <ellipse cx="90" cy="82" rx="76" ry="48" fill="#DCEBD4" />
    {/* School courtyard */}
    <rect x="24" y="72" width="132" height="48" rx="14" fill="#FBF6EA" stroke="#85967B" strokeWidth="2" />
    {/* Mini Montessori wooden blocks in yard */}
    <rect x="44" y="92" width="12" height="12" rx="3" fill="#F2B94B" stroke="#4F604A" strokeWidth="1.5" />
    <rect x="60" y="94" width="12" height="10" rx="3" fill="#9BC3EC" stroke="#4F604A" strokeWidth="1.5" />
    <circle cx="128" cy="98" r="8" fill="#EE9B8E" stroke="#4F604A" strokeWidth="1.5" />
    {/* Top-down gabled pastel cream & peach schoolhouse roof */}
    <rect x="30" y="18" width="120" height="62" rx="12" fill="#F4C7BA" stroke="#4F604A" strokeWidth="2.4" />
    <line x1="30" y1="49" x2="150" y2="49" stroke="#C57B6E" strokeWidth="2.5" />
    {/* Skylight / Clock gable */}
    <circle cx="90" cy="49" r="17" fill="#FFFDF8" stroke="#4F604A" strokeWidth="2.2" />
    <text x="90" y="54" textAnchor="middle" fontFamily="Outfit, sans-serif" fontSize="13" fontWeight="700" fill="#4F604A">
      ABC
    </text>
    {/* Blooming bushes */}
    <circle cx="26" cy="54" r="9" fill="#9CC994" stroke="#4F604A" strokeWidth="1.6" />
    <circle cx="154" cy="54" r="9" fill="#9CC994" stroke="#4F604A" strokeWidth="1.6" />
  </svg>
);

export const TopDownPostOffice: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 140" className={className} aria-hidden="true">
    <ellipse cx="90" cy="82" rx="74" ry="46" fill="#DCEBD4" />
    {/* Paved mail porch */}
    <rect x="34" y="76" width="112" height="40" rx="12" fill="#F8F3E6" stroke="#85967B" strokeWidth="2" />
    {/* Cute red-coral postbox top-down */}
    <rect x="122" y="88" width="16" height="16" rx="5" fill="#DF786B" stroke="#4F604A" strokeWidth="1.8" />
    <line x1="126" y1="94" x2="134" y2="94" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
    {/* Top-down periwinkle blue tiled roof */}
    <rect x="38" y="20" width="104" height="62" rx="14" fill="#A9C9EC" stroke="#4F604A" strokeWidth="2.4" />
    <rect x="46" y="28" width="88" height="46" rx="8" fill="#C4DCF6" stroke="#6E92BB" strokeWidth="1.5" />
    {/* Envelope emblem on roof */}
    <rect x="70" y="37" width="40" height="28" rx="5" fill="#FFFDF8" stroke="#4F604A" strokeWidth="2" />
    <path d="M71 39 L90 53 L109 39" fill="none" stroke="#DF786B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Flower pots */}
    <circle cx="48" cy="96" r="8" fill="#F5D793" stroke="#4F604A" strokeWidth="1.5" />
  </svg>
);

export const TopDownGardenFarm: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 210 145" className={className} aria-hidden="true">
    <ellipse cx="105" cy="78" rx="92" ry="56" fill="#D5E9CB" />
    {/* Wooden fence border top-down */}
    <rect x="18" y="16" width="174" height="114" rx="20" fill="#EEF6E7" stroke="#A78563" strokeWidth="3" strokeDasharray="10 5" />
    {/* Soil Bed 1: Carrots */}
    <rect x="32" y="30" width="66" height="36" rx="8" fill="#C9A27E" stroke="#7A5B40" strokeWidth="1.8" />
    <g className="animate-gentle-sway">
      <circle cx="48" cy="48" r="7" fill="#E8874D" />
      <path d="M48 42 L44 35 M48 42 L52 35" stroke="#588A4F" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="66" cy="48" r="7" fill="#E8874D" />
      <path d="M66 42 L62 35 M66 42 L70 35" stroke="#588A4F" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="84" cy="48" r="7" fill="#E8874D" />
      <path d="M84 42 L80 35 M84 42 L88 35" stroke="#588A4F" strokeWidth="2.2" strokeLinecap="round" />
    </g>
    {/* Soil Bed 2: Hydrangeas & Roses */}
    <rect x="112" y="30" width="66" height="36" rx="8" fill="#C9A27E" stroke="#7A5B40" strokeWidth="1.8" />
    <circle cx="130" cy="48" r="10" fill="#8FB8E8" stroke="#4F604A" strokeWidth="1.5" />
    <circle cx="145" cy="46" r="9" fill="#B5D1F2" />
    <circle cx="162" cy="49" r="9" fill="#EE9B8E" stroke="#4F604A" strokeWidth="1.5" />
    {/* Soil Bed 3: Tomatoes & Lettuce */}
    <rect x="32" y="80" width="66" height="36" rx="8" fill="#C9A27E" stroke="#7A5B40" strokeWidth="1.8" />
    <circle cx="48" cy="98" r="8" fill="#7FB875" stroke="#4F604A" strokeWidth="1.4" />
    <circle cx="67" cy="98" r="7" fill="#E06D5E" stroke="#4F604A" strokeWidth="1.4" />
    <circle cx="84" cy="98" r="8" fill="#7FB875" stroke="#4F604A" strokeWidth="1.4" />
    {/* Soil Bed 4: Tulips & Sprouts */}
    <rect x="112" y="80" width="66" height="36" rx="8" fill="#C9A27E" stroke="#7A5B40" strokeWidth="1.8" />
    <circle cx="130" cy="98" r="7" fill="#F29E95" stroke="#4F604A" strokeWidth="1.4" />
    <circle cx="147" cy="98" r="7" fill="#F6D585" stroke="#4F604A" strokeWidth="1.4" />
    <path d="M164 102 V92 M164 96 Q159 91 157 94 M164 96 Q169 91 171 94" fill="none" stroke="#78B46D" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const TopDownReceptionist: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 140" className={className} aria-hidden="true">
    <ellipse cx="90" cy="82" rx="74" ry="46" fill="#DCEBD4" />
    {/* Welcome rug */}
    <rect x="44" y="80" width="92" height="38" rx="12" fill="#FFFDF8" stroke="#85967B" strokeWidth="2" />
    <rect x="64" y="92" width="52" height="16" rx="6" fill="#F5DFAB" stroke="#A78563" strokeWidth="1.5" />
    {/* Top-down warm butter-cream reception pavilion roof */}
    <rect x="34" y="20" width="112" height="62" rx="14" fill="#F6DDA2" stroke="#4F604A" strokeWidth="2.4" />
    <rect x="42" y="28" width="96" height="46" rx="8" fill="#FCEAC1" stroke="#B6944D" strokeWidth="1.5" />
    {/* Bell / Welcome heart emblem */}
    <circle cx="90" cy="51" r="14" fill="#FFFDF8" stroke="#4F604A" strokeWidth="2" />
    <path
      d="M90 58 C90 58 81 52 81 47 C81 44 83.5 42 86 42 C88 42 89.3 43.2 90 44.5 C90.7 43.2 92 42 94 42 C96.5 42 99 44 99 47 C99 52 90 58 90 58 Z"
      fill="#E26D5C"
    />
    {/* Potted roses */}
    <circle cx="30" cy="88" r="8" fill="#EE9B8E" stroke="#4F604A" strokeWidth="1.5" />
    <circle cx="150" cy="88" r="8" fill="#8FB8E8" stroke="#4F604A" strokeWidth="1.5" />
  </svg>
);

export const PastelAlpacaGuide: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 120 120" className={`animate-gentle-bob ${className}`} aria-hidden="true">
    <ellipse cx="60" cy="108" rx="34" ry="8" fill="#CFE4C7" />
    {/* Legs */}
    <rect x="44" y="84" width="8" height="20" rx="4" fill="#F8EFE0" stroke="#4F604A" strokeWidth="2.2" />
    <rect x="68" y="84" width="8" height="20" rx="4" fill="#F8EFE0" stroke="#4F604A" strokeWidth="2.2" />
    {/* Body */}
    <ellipse cx="60" cy="74" rx="26" ry="18" fill="#FFFDF9" stroke="#4F604A" strokeWidth="2.4" />
    {/* Neck & Head */}
    <rect x="48" y="34" width="24" height="36" rx="12" fill="#FFFDF9" stroke="#4F604A" strokeWidth="2.4" />
    {/* Sage apron scarf */}
    <path d="M48 62 Q60 70 72 62 L70 72 Q60 78 50 72 Z" fill="#9CC994" stroke="#4F604A" strokeWidth="1.8" />
    {/* Ears */}
    <ellipse cx="48" cy="24" rx="5" ry="11" transform="rotate(-14 48 24)" fill="#FFFDF9" stroke="#4F604A" strokeWidth="2.2" />
    <ellipse cx="72" cy="24" rx="5" ry="11" transform="rotate(14 72 24)" fill="#FFFDF9" stroke="#4F604A" strokeWidth="2.2" />
    <ellipse cx="60" cy="38" rx="19" ry="16" fill="#FFFDF9" stroke="#4F604A" strokeWidth="2.4" />
    {/* Straw sun hat */}
    <ellipse cx="60" cy="25" rx="18" ry="5" fill="#F3D692" stroke="#4F604A" strokeWidth="1.8" />
    <path d="M51 25 C51 17 69 17 69 25 Z" fill="#F3D692" stroke="#4F604A" strokeWidth="1.8" />
    {/* Face */}
    <circle cx="53" cy="38" r="2.2" fill="#4F604A" />
    <circle cx="67" cy="38" r="2.2" fill="#4F604A" />
    <ellipse cx="48" cy="43" rx="3.5" ry="2" fill="#F4A89F" opacity="0.75" />
    <ellipse cx="72" cy="43" rx="3.5" ry="2" fill="#F4A89F" opacity="0.75" />
    <path d="M57 44 Q60 47 63 44" fill="none" stroke="#4F604A" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const PastelBunnyHelper: React.FC<{
  apronColor?: string;
  className?: string;
}> = ({ apronColor = '#8CC287', className = '' }) => (
  <svg viewBox="0 0 90 100" className={`animate-gentle-bob ${className}`} aria-hidden="true">
    <ellipse cx="45" cy="91" rx="22" ry="6" fill="#CFE4C7" />
    {/* Ears */}
    <ellipse cx="35" cy="22" rx="6" ry="15" transform="rotate(-8 35 22)" fill="#FFFDF8" stroke="#4F604A" strokeWidth="2.2" />
    <ellipse cx="35" cy="23" rx="3" ry="9" transform="rotate(-8 35 23)" fill="#F9CCC4" />
    <ellipse cx="55" cy="22" rx="6" ry="15" transform="rotate(8 55 22)" fill="#FFFDF8" stroke="#4F604A" strokeWidth="2.2" />
    <ellipse cx="55" cy="23" rx="3" ry="9" transform="rotate(8 55 23)" fill="#F9CCC4" />
    {/* Body & Apron */}
    <ellipse cx="45" cy="71" rx="18" ry="16" fill="#FFFDF8" stroke="#4F604A" strokeWidth="2.2" />
    <path d="M33 65 Q45 70 57 65 L59 83 Q45 87 31 83 Z" fill={apronColor} stroke="#4F604A" strokeWidth="1.8" />
    {/* Head */}
    <ellipse cx="45" cy="45" rx="20" ry="16" fill="#FFFDF8" stroke="#4F604A" strokeWidth="2.2" />
    <circle cx="38" cy="45" r="2.2" fill="#4F604A" />
    <circle cx="52" cy="45" r="2.2" fill="#4F604A" />
    <ellipse cx="33" cy="49" rx="3.5" ry="2" fill="#F4A89F" opacity="0.75" />
    <ellipse cx="57" cy="49" rx="3.5" ry="2" fill="#F4A89F" opacity="0.75" />
    <path d="M43 49 Q45 52 47 49" fill="none" stroke="#4F604A" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const CropIllustration: React.FC<{
  type: CropType;
  className?: string;
}> = ({ type, className = 'w-14 h-14' }) => {
  switch (type) {
    case 'carrot':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 18 C27 10 21 12 24 19 M32 18 C32 8 36 8 36 18 M32 18 C39 11 43 15 37 20" fill="none" stroke="#5E9454" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 22 C22 18 42 18 42 22 L34 52 C33 55 31 55 30 52 Z" fill="#ED8B52" stroke="#4F604A" strokeWidth="2.2" />
          <line x1="27" y1="29" x2="34" y2="29" stroke="#C56633" strokeWidth="2" strokeLinecap="round" />
          <line x1="29" y1="38" x2="35" y2="38" stroke="#C56633" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'hydrangea':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 54 V34" stroke="#5E9454" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="22" cy="44" rx="8" ry="4" transform="rotate(-25 22 44)" fill="#89B97E" stroke="#4F604A" strokeWidth="1.6" />
          <ellipse cx="42" cy="44" rx="8" ry="4" transform="rotate(25 42 44)" fill="#89B97E" stroke="#4F604A" strokeWidth="1.6" />
          <circle cx="32" cy="24" r="14" fill="#9BC3EC" stroke="#4F604A" strokeWidth="2" />
          <circle cx="24" cy="24" r="6" fill="#BBD8F7" />
          <circle cx="38" cy="20" r="6" fill="#CBE2FA" />
          <circle cx="34" cy="30" r="6" fill="#86B2E3" />
          <circle cx="29" cy="18" r="2" fill="#FFFDF8" />
          <circle cx="39" cy="28" r="2" fill="#FFFDF8" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 16 V24 M26 20 L32 24 L38 20" fill="none" stroke="#5E9454" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="37" r="15" fill="#E67163" stroke="#4F604A" strokeWidth="2.2" />
          <circle cx="26" cy="32" r="3" fill="#FAD0C9" opacity="0.8" />
        </svg>
      );
    case 'rose':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 54 V34" stroke="#5E9454" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="41" cy="45" rx="7" ry="3.5" transform="rotate(20 41 45)" fill="#89B97E" stroke="#4F604A" strokeWidth="1.6" />
          <circle cx="32" cy="25" r="13" fill="#F29E95" stroke="#4F604A" strokeWidth="2" />
          <path d="M26 25 C26 20 38 20 38 25 C38 30 28 31 28 26 C28 23 34 23 34 26" fill="none" stroke="#B85B52" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'lettuce':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="24" cy="35" r="11" fill="#8AC27E" stroke="#4F604A" strokeWidth="2" />
          <circle cx="40" cy="35" r="11" fill="#9FD193" stroke="#4F604A" strokeWidth="2" />
          <circle cx="32" cy="29" r="12" fill="#B6E0AA" stroke="#4F604A" strokeWidth="2" />
        </svg>
      );
    case 'tulip':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 54 V33" stroke="#5E9454" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 50 Q21 42 22 33 Q28 40 32 48" fill="#89B97E" stroke="#4F604A" strokeWidth="1.6" />
          <path d="M21 20 C21 33 43 33 43 20 L38 14 L32 20 L26 14 Z" fill="#F4A89F" stroke="#4F604A" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
  }
};
