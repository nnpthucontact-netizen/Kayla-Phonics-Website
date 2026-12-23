import React from 'react';

export type OrgEmblemId =
  | 'coremath'
  | 'annateca'
  | 'uel'
  | 'efset'
  | 'superteachers'
  | 'community'
  | 'playtutor'
  | 'sdip'
  | 'iu'
  | 'ztudy'
  | 'ats'
  | 'youth-union'
  | 'mos-coursera'
  | 'kayla-1on1';

interface EmblemMeta {
  label: string;
  bgHex: string;
  borderHex: string;
  fgHex: string;
  accentHex: string;
  glyph: string;
  sub?: string;
}

const EMBLEM_MAP: Record<OrgEmblemId, EmblemMeta> = {
  coremath: {
    label: 'Coremath Academy',
    bgHex: '#EEF3FF',
    borderHex: '#B9CCF5',
    fgHex: '#1E3A8A',
    accentHex: '#F59E0B',
    glyph: 'CM',
    sub: 'ACADEMY',
  },
  annateca: {
    label: 'Annateca',
    bgHex: '#EEF7EC',
    borderHex: '#B7D8AE',
    fgHex: '#2F6636',
    accentHex: '#E07A5F',
    glyph: 'AT',
    sub: 'MONT.',
  },
  uel: {
    label: 'UEL · VNU-HCM',
    bgHex: '#EBF2FA',
    borderHex: '#A9C4E4',
    fgHex: '#1B4B82',
    accentHex: '#D49A2A',
    glyph: 'UEL',
    sub: 'VNU-HCM',
  },
  efset: {
    label: 'EF SET C1',
    bgHex: '#EBF7F4',
    borderHex: '#9FD3C7',
    fgHex: '#0F6B5B',
    accentHex: '#14B8A6',
    glyph: 'EF',
    sub: 'SET C1',
  },
  superteachers: {
    label: 'SuperTeachers with AI',
    bgHex: '#FFF6E8',
    borderHex: '#E8CC92',
    fgHex: '#915C10',
    accentHex: '#3B6CB7',
    glyph: 'AI',
    sub: 'STEAM',
  },
  community: {
    label: 'Community & Events',
    bgHex: '#F0F6EC',
    borderHex: '#BFD6B5',
    fgHex: '#3F6A3B',
    accentHex: '#67A35B',
    glyph: 'WC',
    sub: 'EVENTS',
  },
  playtutor: {
    label: 'Playtutor · SpeakWell · Kyna · FUNIX',
    bgHex: '#FDF1EE',
    borderHex: '#E9BEB3',
    fgHex: '#9F4737',
    accentHex: '#E07A5F',
    glyph: 'EP',
    sub: 'ONLINE',
  },
  sdip: {
    label: 'SDIP',
    bgHex: '#F5F1FA',
    borderHex: '#CDBCE3',
    fgHex: '#5B3F82',
    accentHex: '#8E69BA',
    glyph: 'SDIP',
  },
  iu: {
    label: 'International University · VNU-HCM',
    bgHex: '#EDF4FA',
    borderHex: '#AEC7E2',
    fgHex: '#1D4D82',
    accentHex: '#C9444B',
    glyph: 'IU',
    sub: 'VNU-HCM',
  },
  ztudy: {
    label: 'Ztudy With U2',
    bgHex: '#F4F7EC',
    borderHex: '#C3D3A6',
    fgHex: '#4E6B2D',
    accentHex: '#D67A45',
    glyph: 'Z2',
    sub: 'STUDY',
  },
  ats: {
    label: 'ATS Study Abroad',
    bgHex: '#EFF6FB',
    borderHex: '#AED0E8',
    fgHex: '#1E5E8A',
    accentHex: '#E07A5F',
    glyph: 'ATS',
  },
  'youth-union': {
    label: 'School of Business Youth Union',
    bgHex: '#FDF2F2',
    borderHex: '#E9BBBB',
    fgHex: '#9B2C2C',
    accentHex: '#3E7A50',
    glyph: 'SB',
    sub: 'UNION',
  },
  'mos-coursera': {
    label: 'MOS 2023 & Google AI',
    bgHex: '#F1F5F9',
    borderHex: '#C0CDDC',
    fgHex: '#254C78',
    accentHex: '#34A853',
    glyph: 'MOS',
    sub: 'COURSERA',
  },
  'kayla-1on1': {
    label: 'Kayla Phonics 1:1',
    bgHex: '#FBF3E8',
    borderHex: '#E0C7A5',
    fgHex: '#6F4A24',
    accentHex: '#C66B5B',
    glyph: 'KP',
    sub: '1:1',
  },
};

export function resolveKaylaJourneyEmblem(id: string): OrgEmblemId {
  if (id === 'coremath-writing') return 'coremath';
  if (id === 'annateca') return 'annateca';
  if (id === 'private-1on1') return 'kayla-1on1';
  if (id === 'online-phonics') return 'playtutor';
  if (id === 'ai-sdip') return 'sdip';
  return 'community';
}

export function resolveKaylaCredentialEmblem(title: string): OrgEmblemId {
  const lower = title.toLowerCase();
  if (lower.includes('ef set')) return 'efset';
  if (lower.includes('superteachers') || lower.includes('ai')) return 'superteachers';
  if (
    lower.includes('tài chính') ||
    lower.includes('finance') ||
    lower.includes('uel') ||
    lower.includes('금융') ||
    lower.includes('金融')
  ) {
    return 'uel';
  }
  return 'community';
}

export function resolveArriJourneyEmblem(id: string): OrgEmblemId {
  if (id === 'arri-ztudy') return 'ztudy';
  if (id === 'arri-ats') return 'ats';
  return 'playtutor';
}

export function resolveArriCredentialEmblem(title: string, description = ''): OrgEmblemId {
  const txt = `${title} ${description}`.toLowerCase();
  if (txt.includes('đoàn') || txt.includes('youth union') || txt.includes('학생회') || txt.includes('青年团') || txt.includes('学生会')) {
    return 'youth-union';
  }
  if (txt.includes('mos') || txt.includes('coursera') || txt.includes('google ai')) {
    return 'mos-coursera';
  }
  return 'iu';
}

export const OrgEmblemBadge: React.FC<{
  emblem: OrgEmblemId;
  size?: 'sm' | 'md';
  className?: string;
}> = ({ emblem, size = 'md', className = '' }) => {
  const meta = EMBLEM_MAP[emblem];
  const dims = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';

  return (
    <span
      title={meta.label}
      aria-label={meta.label}
      className={`relative inline-flex shrink-0 flex-col items-center justify-center overflow-hidden border shadow-[0_1px_0_rgba(0,0,0,0.04)] select-none ${dims} ${className}`}
      style={{
        backgroundColor: meta.bgHex,
        borderColor: meta.borderHex,
        color: meta.fgHex,
      }}
    >
      {/* Subtle geometric accent corner arc */}
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <circle cx="38" cy="2" r="10" fill={meta.accentHex} fillOpacity="0.18" />
        <rect x="0" y="36" width="40" height="4" fill={meta.accentHex} fillOpacity="0.35" />
      </svg>
      <span
        className={`relative z-10 font-display font-extrabold leading-none tracking-tight ${
          meta.glyph.length >= 4
            ? size === 'sm'
              ? 'text-[8.5px]'
              : 'text-[9.5px]'
            : meta.glyph.length === 3
              ? size === 'sm'
                ? 'text-[9.5px]'
                : 'text-[11px]'
              : size === 'sm'
                ? 'text-[11px]'
                : 'text-[13px]'
        }`}
      >
        {meta.glyph}
      </span>
      {meta.sub && size === 'md' && (
        <span className="relative z-10 mt-0.5 text-[6.5px] font-bold leading-none tracking-[0.06em] opacity-80">
          {meta.sub}
        </span>
      )}
    </span>
  );
};
