import React from 'react';

interface OrtCoverTheme {
  stage: string;
  bandName: string;
  title: string;
  subtitle: string;
  bgFrom: string;
  bgTo: string;
  bandBg: string;
  bandText: string;
  accent: string;
  treeLeaf: string;
  treeLeafAlt: string;
}

const ORT_COVER_THEMES: Record<string, OrtCoverTheme> = {
  'raz-aa': {
    stage: 'Stage 1+',
    bandName: 'Pink Band',
    title: 'First Words',
    subtitle: 'Biff, Chip, Kipper & Floppy',
    bgFrom: '#FFF5F8',
    bgTo: '#FFE4EE',
    bandBg: '#D85A89',
    bandText: '#FFFFFF',
    accent: '#B63E6B',
    treeLeaf: '#70B282',
    treeLeafAlt: '#94CE9E',
  },
  'raz-a': {
    stage: 'Stage 2',
    bandName: 'Red Band',
    title: 'Patterned Stories',
    subtitle: 'Biff, Chip, Kipper & Floppy',
    bgFrom: '#FFF6F4',
    bgTo: '#FDE3DE',
    bandBg: '#CF5448',
    bandText: '#FFFFFF',
    accent: '#A93C32',
    treeLeaf: '#62A877',
    treeLeafAlt: '#8AC999',
  },
  'raz-b': {
    stage: 'Stage 3',
    bandName: 'Yellow Band',
    title: 'Familiar Settings',
    subtitle: 'Biff, Chip, Kipper & Floppy',
    bgFrom: '#FFFDF2',
    bgTo: '#FBF1CC',
    bandBg: '#C8921F',
    bandText: '#FFFFFF',
    accent: '#9C6D0E',
    treeLeaf: '#5EA66E',
    treeLeafAlt: '#88C894',
  },
  'raz-c': {
    stage: 'Stage 4',
    bandName: 'Blue Band',
    title: 'The Magic Key',
    subtitle: 'Biff, Chip, Kipper & Floppy',
    bgFrom: '#F2F8FD',
    bgTo: '#DCEBF9',
    bandBg: '#3674B2',
    bandText: '#FFFFFF',
    accent: '#23558A',
    treeLeaf: '#579E96',
    treeLeafAlt: '#7EC1B9',
  },
  'raz-d': {
    stage: 'Stage 5',
    bandName: 'Green Band',
    title: 'Magic Adventures',
    subtitle: 'Biff, Chip, Kipper & Floppy',
    bgFrom: '#F2FAF5',
    bgTo: '#DAEFE2',
    bandBg: '#398A5F',
    bandText: '#FFFFFF',
    accent: '#256744',
    treeLeaf: '#4F9E68',
    treeLeafAlt: '#7DC392',
  },
  'raz-eg': {
    stage: 'Stage 6',
    bandName: 'Orange Band',
    title: 'Exciting Quests',
    subtitle: 'Biff, Chip, Kipper & Floppy',
    bgFrom: '#FFF8F1',
    bgTo: '#FBE8D3',
    bandBg: '#D4732A',
    bandText: '#FFFFFF',
    accent: '#A65214',
    treeLeaf: '#5F9E74',
    treeLeafAlt: '#8DC49E',
  },
  'raz-hj': {
    stage: 'Stage 7–9',
    bandName: 'Turquoise – Gold',
    title: 'Fluent Readers',
    subtitle: 'Bridge to Great Writing',
    bgFrom: '#F2F9FA',
    bgTo: '#D9EDF0',
    bandBg: '#277F8C',
    bandText: '#FFFFFF',
    accent: '#185A64',
    treeLeaf: '#4A968D',
    treeLeafAlt: '#7BC0B8',
  },
};

export function isOxfordReadingTreeLevel(levelId: string): boolean {
  return Boolean(ORT_COVER_THEMES[levelId]);
}

interface OxfordReadingTreeCoverProps {
  levelId: string;
  size?: 'card' | 'detail';
  className?: string;
}

export const OxfordReadingTreeCover: React.FC<OxfordReadingTreeCoverProps> = ({
  levelId,
  size = 'card',
  className = '',
}) => {
  const theme = ORT_COVER_THEMES[levelId] ?? ORT_COVER_THEMES['raz-aa'];
  const isDetail = size === 'detail';

  return (
    <div
      data-testid={`ort-cover-${levelId}`}
      className={`relative flex flex-col justify-between overflow-hidden rounded-[8px] border border-white/95 shadow-[0_14px_26px_-8px_rgba(24,56,68,0.28)] select-none ${
        isDetail ? 'h-[310px] w-[224px]' : 'h-[186px] w-[140px]'
      } ${className}`}
      style={{
        background: `linear-gradient(160deg, ${theme.bgFrom} 0%, ${theme.bgTo} 100%)`,
      }}
    >
      {/* Subtle left book-spine binding crease */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 top-0 w-2"
        style={{ backgroundColor: `${theme.bandBg}26`, borderRight: '1px solid rgba(255,255,255,0.65)' }}
      />

      {/* Top UK Book Band Header Strip */}
      <div
        className={`relative z-10 flex items-center justify-between ${
          isDetail ? 'px-3.5 py-2' : 'px-2.5 py-1.5'
        }`}
        style={{ backgroundColor: theme.bandBg, color: theme.bandText }}
      >
        <span className={isDetail ? 'text-[11px] font-extrabold tracking-wide' : 'text-[9px] font-extrabold tracking-wide'}>
          {theme.stage}
        </span>
        <span className={isDetail ? 'text-[9px] font-bold uppercase tracking-wider opacity-95' : 'text-[7px] font-bold uppercase tracking-wider opacity-95'}>
          {theme.bandName}
        </span>
      </div>

      {/* Main Cover Body: Oxford Reading Tree + Minimal Storybook Tree Illustration */}
      <div className={`relative z-10 flex flex-1 flex-col items-center justify-center text-center ${isDetail ? 'px-4 py-2' : 'px-2.5 py-1'}`}>
        <div
          className={isDetail ? 'text-[8.5px] font-extrabold uppercase tracking-[0.14em]' : 'text-[6.5px] font-extrabold uppercase tracking-[0.12em]'}
          style={{ color: theme.accent }}
        >
          Oxford Reading Tree
        </div>

        {/* Playful Storybook Tree & Sparkles */}
        <svg
          viewBox="0 0 88 64"
          className={isDetail ? 'my-2.5 h-24 w-auto' : 'my-1 h-[58px] w-auto'}
          aria-hidden="true"
        >
          {/* Soft ground hill */}
          <ellipse cx="44" cy="57" rx="33" ry="6" fill="#FFFFFF" fillOpacity="0.72" />
          {/* Trunk */}
          <path
            d="M40 57 C41 47, 40 38, 41 31 L47 31 C48 38, 47 47, 48 57 Z"
            fill="#8D6846"
          />
          <path d="M44 43 L34 34" stroke="#8D6846" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M44 40 L54 32" stroke="#8D6846" strokeWidth="2.6" strokeLinecap="round" />
          {/* Canopy puffs */}
          <circle cx="44" cy="20" r="15" fill={theme.treeLeaf} />
          <circle cx="30" cy="28" r="11" fill={theme.treeLeafAlt} />
          <circle cx="58" cy="27" r="11" fill={theme.treeLeafAlt} />
          <circle cx="44" cy="28" r="11" fill={theme.treeLeaf} />
          {/* Tiny story sparkle / magic key star */}
          <circle cx="24" cy="14" r="2.2" fill={theme.bandBg} fillOpacity="0.7" />
          <circle cx="66" cy="15" r="2.6" fill={theme.bandBg} fillOpacity="0.65" />
          {/* Open storybook resting under tree */}
          <g transform="translate(27 45)">
            <path d="M2 8 C6 5, 13 5, 17 8 L17 14 C13 12, 6 12, 2 14 Z" fill="#FFFFFF" stroke={theme.accent} strokeWidth="1.2" />
            <path d="M32 8 C28 5, 21 5, 17 8 L17 14 C21 12, 28 12, 32 14 Z" fill="#FFFFFF" stroke={theme.accent} strokeWidth="1.2" />
          </g>
        </svg>

        <div
          className={isDetail ? 'font-display text-lg font-extrabold leading-tight' : 'font-display text-[12px] font-extrabold leading-tight'}
          style={{ color: '#1B3A42' }}
        >
          {theme.title}
        </div>
        <div
          className={isDetail ? 'mt-1 text-[10px] font-semibold text-[#4E6970]' : 'mt-0.5 text-[7.5px] font-semibold leading-tight text-[#4E6970]'}
        >
          {theme.subtitle}
        </div>
      </div>

      {/* Bottom Q&A Badge */}
      <div className={`relative z-10 flex items-center justify-center ${isDetail ? 'pb-3 px-3' : 'pb-1.5 px-2'}`}>
        <span
          className={`rounded-full bg-white/90 font-bold shadow-2xs ${
            isDetail ? 'px-2.5 py-0.5 text-[9.5px]' : 'px-2 py-0.5 text-[7px]'
          }`}
          style={{ color: theme.accent, border: `1px solid ${theme.bandBg}40` }}
        >
          Read + Q&amp;A
        </span>
      </div>
    </div>
  );
};
