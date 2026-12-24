import React from 'react';

export const YAHO_ACHIEVEMENT_IMG =
  '/assets/aistudio/468737437_901283982144056_391979848933425274_n_658fe3ba.jpg';
export const LETS_DO_IT_SPONSORS_IMG = '/assets/aistudio/image_fa350786.png';

export type OrgEmblemId =
  | 'twinkl'
  | 'coremath'
  | 'annateca'
  | 'kayla-1on1'
  | 'yaho'
  | 'kyna'
  | 'speakwell'
  | 'funix'
  | 'agena'
  | 'lets-do-it'
  | 'capstone'
  | 'uel'
  | 'efset'
  | 'superteachers'
  | 'sdip'
  | 'iu'
  | 'youth-union'
  | 'aiesec'
  | 'ztudy'
  | 'ats'
  | 'coursera'
  | 'mos'
  | 'weco'
  | 'english-kids'
  | 'effi'
  | 'ycu'
  | 'le-quy-don';

interface EmblemMeta {
  label: string;
  imageSrc?: string;
  fit?: 'contain' | 'cover';
  bgHex: string;
  borderHex: string;
  fgHex: string;
  glyph: string;
}

const EMBLEM_MAP: Record<OrgEmblemId, EmblemMeta> = {
  twinkl: {
    label: 'Twinkl Phonics (UK Department for Education Approved)',
    imageSrc: '/assets/aistudio/image_2b5fbc82.png',
    fit: 'cover',
    bgHex: '#E8F6FE',
    borderHex: '#9FD4F2',
    fgHex: '#0F62A4',
    glyph: 'TW',
  },
  coremath: {
    label: 'Coremath Academy',
    imageSrc: '/assets/aistudio/image_d6d5b1f8.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#C5D8F5',
    fgHex: '#1E3A8A',
    glyph: 'CM',
  },
  annateca: {
    label: 'Annateca',
    imageSrc: '/assets/aistudio/image_cca1b87f.png',
    fit: 'contain',
    bgHex: '#FAF5FF',
    borderHex: '#D8B4FE',
    fgHex: '#6B21A8',
    glyph: 'AT',
  },
  'kayla-1on1': {
    label: 'Kayla Phonics 1:1',
    bgHex: '#EDF8F4',
    borderHex: '#8ACBB3',
    fgHex: '#1E5E48',
    glyph: 'KP',
  },
  yaho: {
    label: 'YAHO!',
    imageSrc: '/assets/aistudio/image_3262de6c.png',
    fit: 'cover',
    bgHex: '#FFF7ED',
    borderHex: '#FDBA74',
    fgHex: '#C2410C',
    glyph: 'YH',
  },
  kyna: {
    label: 'Kyna English',
    imageSrc: '/assets/aistudio/image_fcd0dd6c.png',
    fit: 'cover',
    bgHex: '#ECFDF5',
    borderHex: '#99E6CC',
    fgHex: '#0F766E',
    glyph: 'KE',
  },
  speakwell: {
    label: 'SpeakWell',
    imageSrc: '/assets/aistudio/image_b439333c.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#BFDBFE',
    fgHex: '#1D4ED8',
    glyph: 'SW',
  },
  funix: {
    label: 'FUNiX · FPT Education',
    imageSrc: '/assets/aistudio/image_71656e14.png',
    fit: 'cover',
    bgHex: '#EFF6FF',
    borderHex: '#93C5FD',
    fgHex: '#1E40AF',
    glyph: 'FX',
  },
  agena: {
    label: 'AGENA English Center',
    imageSrc: '/assets/aistudio/image_0bcf43f5.png',
    fit: 'cover',
    bgHex: '#FEF2F2',
    borderHex: '#FCA5A5',
    fgHex: '#991B1B',
    glyph: 'AG',
  },
  'lets-do-it': {
    label: "Let's Do It! Ho Chi Minh City",
    imageSrc: '/assets/aistudio/image_445ec116.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#BBF7D0',
    fgHex: '#166534',
    glyph: 'LD',
  },
  capstone: {
    label: 'Capstone Education',
    imageSrc: '/assets/aistudio/image_1cbc4e93.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#CBD5E1',
    fgHex: '#1E3A8A',
    glyph: 'CP',
  },
  uel: {
    label: 'University of Economics and Law (UEL · VNU-HCM)',
    imageSrc: '/assets/aistudio/image_f0933655.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#BFDBFE',
    fgHex: '#1E40AF',
    glyph: 'UEL',
  },
  efset: {
    label: 'EF Standard English Test (EF SET C1)',
    imageSrc: '/assets/aistudio/image_5cdcc563.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#CBD5E1',
    fgHex: '#0F172A',
    glyph: 'EF',
  },
  superteachers: {
    label: 'STEAM for Vietnam · SuperTeachers with AI',
    imageSrc: '/assets/aistudio/image_296480b5.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#BFDBFE',
    fgHex: '#1E3A8A',
    glyph: 'AI',
  },
  sdip: {
    label: 'SDIP · Start Do It Project',
    imageSrc: '/assets/aistudio/image_39a7dc65.png',
    fit: 'cover',
    bgHex: '#F0F9FF',
    borderHex: '#BAE6FD',
    fgHex: '#1E3A8A',
    glyph: 'SD',
  },
  effi: {
    label: 'EFFI · English For Fun and Innovation',
    bgHex: '#FFFFFF',
    borderHex: '#F3C7DE',
    fgHex: '#1F2937',
    glyph: 'EFFI',
  },
  ycu: {
    label: 'YCU · CLB Sáng Tạo Trẻ UEL',
    bgHex: '#FFF6F8',
    borderHex: '#F5C496',
    fgHex: '#9A3412',
    glyph: 'YCU',
  },
  'le-quy-don': {
    label: 'Trường THPT Chuyên Lê Quý Đôn',
    bgHex: '#EFF6FF',
    borderHex: '#93C5FD',
    fgHex: '#1E3A8A',
    glyph: 'LQĐ',
  },
  iu: {
    label: 'International University (HCM-IU · VNU-HCM)',
    imageSrc: '/assets/aistudio/image_627e5cdd.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#BFDBFE',
    fgHex: '#1E3A8A',
    glyph: 'IU',
  },
  'youth-union': {
    label: 'Đoàn – Hội Khoa Quản trị Kinh doanh · IU',
    imageSrc: '/assets/aistudio/image_299b5023.png',
    fit: 'cover',
    bgHex: '#18181B',
    borderHex: '#D4AF37',
    fgHex: '#F59E0B',
    glyph: 'BA',
  },
  aiesec: {
    label: 'AIESEC',
    imageSrc: '/assets/aistudio/image_dca9fd3f.png',
    fit: 'cover',
    bgHex: '#037EF3',
    borderHex: '#93C5FD',
    fgHex: '#FFFFFF',
    glyph: 'AI',
  },
  ztudy: {
    label: 'Ztudy With U2',
    imageSrc: '/assets/aistudio/image_c01cf81a.png',
    fit: 'cover',
    bgHex: '#F4F8EC',
    borderHex: '#C5D8A9',
    fgHex: '#3F6212',
    glyph: 'Z2',
  },
  ats: {
    label: 'ATS · Avenue to Success',
    imageSrc: '/assets/aistudio/image_f6b300eb.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#BAE6FD',
    fgHex: '#0369A1',
    glyph: 'ATS',
  },
  coursera: {
    label: 'Coursera · Google AI Professional Program',
    imageSrc: '/assets/aistudio/image_1d080afc.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#BFDBFE',
    fgHex: '#0056D2',
    glyph: 'C',
  },
  mos: {
    label: 'Microsoft Office Specialist (MOS 2023)',
    imageSrc: '/assets/aistudio/image_5e1fc0a1.png',
    fit: 'contain',
    bgHex: '#FFFFFF',
    borderHex: '#FCD34D',
    fgHex: '#B45309',
    glyph: 'MOS',
  },
  weco: {
    label: 'WECO Environmental Club',
    imageSrc: '/assets/aistudio/image_d5eb5acf.png',
    fit: 'cover',
    bgHex: '#ECFDF5',
    borderHex: '#A7F3D0',
    fgHex: '#047857',
    glyph: 'WC',
  },
  'english-kids': {
    label: 'English Kids Tutor · 1:1',
    bgHex: '#EDF8F4',
    borderHex: '#A7D8C6',
    fgHex: '#236B50',
    glyph: '4S',
  },
};

export function resolveKaylaJourneyEmblem(id: string): OrgEmblemId {
  if (id === 'twinkl-ambassador') return 'twinkl';
  if (id === 'coremath-writing') return 'coremath';
  if (id === 'annateca') return 'annateca';
  if (id === 'private-1on1') return 'kayla-1on1';
  if (id === 'yaho') return 'yaho';
  if (id === 'kyna') return 'kyna';
  if (id === 'speakwell') return 'speakwell';
  if (id === 'funix') return 'funix';
  if (id === 'agena') return 'agena';
  if (id === 'lets-do-it') return 'lets-do-it';
  if (id === 'capstone') return 'capstone';
  if (id === 'online-phonics') return 'speakwell';
  if (id === 'ai-sdip') return 'sdip';
  return 'lets-do-it';
}

export function resolveKaylaCredentialEmblem(title: string): OrgEmblemId {
  const lower = title.toLowerCase();
  if (lower.includes('effi')) return 'effi';
  if (lower.includes('ycu') || lower.includes('sáng tạo trẻ')) return 'ycu';
  if (lower.includes('lê quý đôn') || lower.includes('le quy don') || lower.includes('레꾸이돈') || lower.includes('黎贵惇') || lower.includes('レ・クイ・ドン')) {
    return 'le-quy-don';
  }
  if (lower.includes('twinkl')) return 'twinkl';
  if (lower.includes('ef set')) return 'efset';
  if (lower.includes('sdip') || lower.includes('start do it')) return 'sdip';
  if (lower.includes('superteacher') || lower.includes('super teacher') || lower.includes('steam') || lower.includes(' ai')) {
    return 'superteachers';
  }
  if (
    lower.includes('tài chính') ||
    lower.includes('finance') ||
    lower.includes('uel') ||
    lower.includes('kinh tế') ||
    lower.includes('경제') ||
    lower.includes('经济')
  ) {
    return 'uel';
  }
  return 'capstone';
}

export function resolveArriJourneyEmblem(id: string): OrgEmblemId {
  if (id === 'arri-aiesec') return 'aiesec';
  if (id === 'arri-ztudy') return 'ztudy';
  if (id === 'arri-ats') return 'ats';
  if (id === 'arri-youth-union') return 'youth-union';
  return 'english-kids';
}

export function resolveArriCredentialEmblem(title: string, description = ''): OrgEmblemId {
  const txt = `${title} ${description}`.toLowerCase();
  if (txt.includes('aiesec')) return 'aiesec';
  if (txt.includes('coursera') || txt.includes('google ai')) return 'coursera';
  if (txt.includes('mos') || txt.includes('microsoft')) return 'mos';
  if (txt.includes('weco')) return 'weco';
  if (txt.includes('đoàn') || txt.includes('youth union') || txt.includes('학생회') || txt.includes('青年团') || txt.includes('学生会')) {
    return 'youth-union';
  }
  return 'iu';
}

function CustomEmblemVector({ emblem }: { emblem: OrgEmblemId }) {
  if (emblem === 'effi') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full p-1" aria-hidden="true">
        <path d="M18 46C9 39 8 24 14 14c3 8 6 12 11 16-3 7-3 12-7 16Z" fill="#B5176E" />
        <path d="M21 47C15 39 16 26 26 21c9-4 17 2 18 11-9-1-17 4-23 15Z" fill="#F97316" />
        <path d="M22 47C21 38 26 30 35 28c-3 8-7 14-13 19Z" fill="#84CC16" />
        <path d="M24 46C34 40 40 27 42 13c7 11 8 26-2 35-6 4-12 3-16-2Z" fill="#FACC15" />
        <rect x="6" y="45" width="52" height="15" rx="4" fill="#FFFFFF" fillOpacity="0.92" />
        <text
          x="32"
          y="56"
          textAnchor="middle"
          fontSize="12"
          fontWeight="900"
          fill="#111827"
          fontFamily="sans-serif"
        >
          EFFI
        </text>
      </svg>
    );
  }
  if (emblem === 'ycu') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="ycuBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE8EC" />
            <stop offset="100%" stopColor="#E6F7F2" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill="url(#ycuBg)" />
        <path
          d="M17 47A21 21 0 1 1 47 47"
          fill="none"
          stroke="#E67A1E"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M24 31v11a8 8 0 0 0 16 0V31"
          fill="none"
          stroke="#E67A1E"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <circle cx="32" cy="18" r="3.8" fill="#A01696" />
        <path
          d="M22 22l10 10 10-10M32 32v10"
          fill="none"
          stroke="#A01696"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (emblem === 'le-quy-don') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#1D4E9E" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="32" cy="32" r="24.5" fill="#FBF5C8" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M32 10A22 22 0 0 1 53.5 34H34Z" fill="#6EC1E4" />
        {/* Swallow silhouette */}
        <path d="M38 24c3-2 6-1 8 0-3 1-4 3-5 5-1-2-2-3-5-4 1-1 2-1 2-1Z" fill="#3B2E7E" />
        {/* Torch flame */}
        <path d="M24 27c-3-3-2-7 1-9-1 2 1 3 2 2 1-2 1-4 0-6 4 3 5 9 1 13Z" fill="#EA580C" />
        <path d="M24 27c-1-2-1-4 1-5 1 2 1 4 0 5Z" fill="#FACC15" />
        <rect x="20" y="27" width="8" height="3.5" rx="1" fill="#1E293B" />
        {/* Open book */}
        <path d="M16 32h16v15l-12-3Z" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="2" />
        <path d="M48 32H32v15l12-3Z" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="2" />
        <text x="24.5" y="40.5" textAnchor="middle" fontSize="5.2" fontWeight="800" fill="#1E3A8A">
          1985
        </text>
        <circle cx="40" cy="38.5" r="2.2" fill="#EF4444" />
        <ellipse cx="40" cy="38.5" rx="5.5" ry="2" fill="none" stroke="#1E40AF" strokeWidth="0.9" />
        <ellipse cx="40" cy="38.5" rx="5.5" ry="2" transform="rotate(60 40 38.5)" fill="none" stroke="#1E40AF" strokeWidth="0.9" />
        <ellipse cx="40" cy="38.5" rx="5.5" ry="2" transform="rotate(-60 40 38.5)" fill="none" stroke="#1E40AF" strokeWidth="0.9" />
        {/* Subtle laurel curves */}
        <path d="M15 48c3 4 7 6 12 6M49 48c-3 4-7 6-12 6" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return null;
}

export const OrgEmblemBadge: React.FC<{
  emblem: OrgEmblemId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ emblem, size = 'md', className = '' }) => {
  const meta = EMBLEM_MAP[emblem];
  const dims =
    size === 'sm'
      ? 'h-9 w-9 rounded-lg'
      : size === 'lg'
        ? 'h-14 w-14 rounded-2xl'
        : 'h-12 w-12 rounded-xl';
  const isCustomVector = emblem === 'effi' || emblem === 'ycu' || emblem === 'le-quy-don';

  return (
    <span
      title={meta.label}
      aria-label={meta.label}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border shadow-xs select-none ${dims} ${className}`}
      style={{
        backgroundColor: meta.bgHex,
        borderColor: meta.borderHex,
        color: meta.fgHex,
      }}
    >
      {isCustomVector ? (
        <CustomEmblemVector emblem={emblem} />
      ) : meta.imageSrc ? (
        <img
          src={meta.imageSrc}
          alt={meta.label}
          loading="lazy"
          className={`h-full w-full ${meta.fit === 'cover' ? 'object-cover' : 'object-contain p-1'}`}
        />
      ) : (
        <span className="font-display text-xs font-extrabold tracking-tight">{meta.glyph}</span>
      )}
    </span>
  );
};
