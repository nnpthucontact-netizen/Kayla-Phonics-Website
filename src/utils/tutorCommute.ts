import { PublicBusyBlock } from './calendarAvailability';
import { formatMinutesHHMM } from './vnTime';

export type DistrictZone =
  | 'q2'
  | 'q7'
  | 'q9'
  | 'thuduc'
  | 'q1'
  | 'binhthanh'
  | 'bienhoa'
  | 'other';

export interface NormalizedDistrictInfo {
  zone: DistrictZone;
  displayLabel: string;
}

const ZONE_PATTERNS: Array<{ pattern: RegExp; zone: DistrictZone; label: string }> = [
  {
    pattern:
      /quận\s*2\b|quan\s*2\b|\bq\.?\s*2\b|district\s*2\b|2군|第2郡|2区|an\s*phú|an\s*phu|thảo\s*điền|thao\s*dien|thủ\s*thiêm|thu\s*thiem|bình\s*trưng|vista|lumière|lumiere|estella|masteri\s*an\s*phú|cantavil|\bsala\b/i,
    zone: 'q2',
    label: 'Quận 2',
  },
  {
    pattern:
      /quận\s*7\b|quan\s*7\b|\bq\.?\s*7\b|district\s*7\b|7군|第7郡|7区|midtown|mít\s*trà|phú\s*mỹ\s*hưng|phu\s*my\s*hung|the\s*peak|symphony|ascentia|tân\s*phú|tan\s*phu|tân\s*phong|tan\s*phong|tân\s*hưng|tan\s*hung|sunrise\s*city|him\s*lam/i,
    zone: 'q7',
    label: 'Quận 7',
  },
  {
    pattern:
      /quận\s*9\b|quan\s*9\b|\bq\.?\s*9\b|district\s*9\b|9군|第9郡|9区|grand\s*park|long\s*thạnh\s*mỹ|long\s*bình|phước\s*long|tăng\s*nhơn\s*phú|hiệp\s*phú/i,
    zone: 'q9',
    label: 'Quận 9',
  },
  {
    pattern:
      /thủ\s*đức|thu\s*duc|투득|守德|トゥドゥック|hiệp\s*bình|linh\s*tây|linh\s*chiểu|bình\s*thọ|vạn\s*phúc/i,
    zone: 'thuduc',
    label: 'Thủ Đức',
  },
  {
    pattern: /bình\s*thạnh|binh\s*thanh|빈탄|平盛|ruby\s*tower|saigon\s*pearl|nguyễn\s*hữu\s*cảnh|nguyen\s*huu\s*canh|\bruby\s*[12]\b/i,
    zone: 'binhthanh',
    label: 'Bình Thạnh',
  },
  {
    pattern: /quận\s*1\b|quan\s*1\b|\bq\.?\s*1\b|district\s*1\b|1군|第1郡|1区/i,
    zone: 'q1',
    label: 'Quận 1',
  },
  {
    pattern: /biên\s*hòa|bien\s*hoa|비엔호아|边和|ビエンホア/i,
    zone: 'bienhoa',
    label: 'Biên Hòa',
  },
];

export function isOnlineOnlyText(raw: string): boolean {
  return /online|trực tuyến|온라인|线上|オンライン/i.test(raw.trim());
}

export function normalizeDistrictZone(raw: string): NormalizedDistrictInfo {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { zone: 'other', displayLabel: '' };
  }
  for (const item of ZONE_PATTERNS) {
    if (item.pattern.test(trimmed)) {
      return { zone: item.zone, displayLabel: item.label };
    }
  }
  return { zone: 'other', displayLabel: trimmed };
}

const TRAVEL_MINUTES_MATRIX: Record<DistrictZone, Partial<Record<DistrictZone, number>>> = {
  q2: { q2: 15, q7: 40, q9: 25, thuduc: 25, binhthanh: 20, q1: 20, bienhoa: 45 },
  q7: { q2: 40, q7: 15, q9: 45, thuduc: 45, binhthanh: 30, q1: 25, bienhoa: 60 },
  q9: { q2: 25, q7: 45, q9: 15, thuduc: 20, binhthanh: 35, q1: 40, bienhoa: 35 },
  thuduc: { q2: 25, q7: 45, q9: 20, thuduc: 15, binhthanh: 25, q1: 30, bienhoa: 35 },
  binhthanh: { q2: 20, q7: 30, q9: 35, thuduc: 25, binhthanh: 15, q1: 15, bienhoa: 45 },
  q1: { q2: 20, q7: 25, q9: 40, thuduc: 30, binhthanh: 15, q1: 15, bienhoa: 50 },
  bienhoa: { q2: 45, q7: 60, q9: 35, thuduc: 35, binhthanh: 45, q1: 50, bienhoa: 15 },
  other: {},
};

export function estimateTutorTravelMinutes(fromArea: string, toArea: string): number {
  const fromZone = normalizeDistrictZone(fromArea).zone;
  const toZone = normalizeDistrictZone(toArea).zone;
  if (fromZone === 'other' || toZone === 'other') {
    return 30;
  }
  return TRAVEL_MINUTES_MATRIX[fromZone]?.[toZone] ?? 30;
}

export interface CommuteProposal {
  isoDate: string;
  slotStartHHMM: string;
  slotEndHHMM: string;
  parentAreaLabel: string;
  adjacentDirection: 'before' | 'after' | 'baseline';
  adjacentAreaLabel?: string;
  adjacentTimeRange?: string;
  travelMinutes: number;
  gapMinutes?: number;
  hasConflict: boolean;
  suggestedStartHHMM?: string;
  suggestedEndHHMM?: string;
}

export function analyzeSelectedSlotCommute(params: {
  isoDate: string;
  dayBlocks: PublicBusyBlock[];
  slotStartMinutes: number;
  slotEndMinutes: number;
  parentAreaLabel: string;
  isOfflineSession: boolean;
  dayEndHour?: number;
}): CommuteProposal | null {
  const cleanParentArea = params.parentAreaLabel.trim();
  if (!params.isOfflineSession || !cleanParentArea || isOnlineOnlyText(cleanParentArea)) {
    return null;
  }

  const slotStartHHMM = formatMinutesHHMM(params.slotStartMinutes);
  const slotEndHHMM = formatMinutesHHMM(params.slotEndMinutes);
  const durationMinutes = Math.max(15, params.slotEndMinutes - params.slotStartMinutes);
  const dayEndMinutes = (params.dayEndHour ?? 23) * 60;

  const offlineTimedBlocks = params.dayBlocks
    .filter((b) => !b.isFixedWeeklyLock && !b.isOnline && !b.isAllDay && Boolean(b.locationLabel))
    .sort((a, b) => a.startMinutes - b.startMinutes);

  const prevBlock = [...offlineTimedBlocks]
    .filter((b) => b.endMinutes <= params.slotStartMinutes)
    .sort((a, b) => b.endMinutes - a.endMinutes)[0];

  const nextBlock = offlineTimedBlocks.find((b) => b.startMinutes >= params.slotEndMinutes);

  const candidates: CommuteProposal[] = [];

  if (prevBlock && prevBlock.locationLabel) {
    const travelMinutes = estimateTutorTravelMinutes(prevBlock.locationLabel, cleanParentArea);
    const gapMinutes = params.slotStartMinutes - prevBlock.endMinutes;
    const hasConflict = gapMinutes < travelMinutes;
    const suggestedStartMin = prevBlock.endMinutes + travelMinutes;
    const suggestedEndMin = suggestedStartMin + durationMinutes;
    const canFitAfter =
      suggestedEndMin <= dayEndMinutes &&
      (!nextBlock || suggestedEndMin <= nextBlock.startMinutes);

    candidates.push({
      isoDate: params.isoDate,
      slotStartHHMM,
      slotEndHHMM,
      parentAreaLabel: cleanParentArea,
      adjacentDirection: 'before',
      adjacentAreaLabel: prevBlock.locationLabel,
      adjacentTimeRange: `${prevBlock.startHHMM}–${prevBlock.endHHMM}`,
      travelMinutes,
      gapMinutes,
      hasConflict,
      suggestedStartHHMM:
        hasConflict && canFitAfter ? formatMinutesHHMM(suggestedStartMin) : undefined,
      suggestedEndHHMM:
        hasConflict && canFitAfter ? formatMinutesHHMM(suggestedEndMin) : undefined,
    });
  }

  if (nextBlock && nextBlock.locationLabel) {
    const travelMinutes = estimateTutorTravelMinutes(cleanParentArea, nextBlock.locationLabel);
    const gapMinutes = nextBlock.startMinutes - params.slotEndMinutes;
    const hasConflict = gapMinutes < travelMinutes;
    const suggestedEndMin = nextBlock.startMinutes - travelMinutes;
    const suggestedStartMin = suggestedEndMin - durationMinutes;
    const canFitBefore =
      suggestedStartMin >= 6 * 60 &&
      (!prevBlock || suggestedStartMin >= prevBlock.endMinutes);

    candidates.push({
      isoDate: params.isoDate,
      slotStartHHMM,
      slotEndHHMM,
      parentAreaLabel: cleanParentArea,
      adjacentDirection: 'after',
      adjacentAreaLabel: nextBlock.locationLabel,
      adjacentTimeRange: `${nextBlock.startHHMM}–${nextBlock.endHHMM}`,
      travelMinutes,
      gapMinutes,
      hasConflict,
      suggestedStartHHMM:
        hasConflict && canFitBefore ? formatMinutesHHMM(suggestedStartMin) : undefined,
      suggestedEndHHMM:
        hasConflict && canFitBefore ? formatMinutesHHMM(suggestedEndMin) : undefined,
    });
  }

  if (candidates.length > 0) {
    // Prioritize conflict candidate first, then tightest gap
    candidates.sort((a, b) => {
      if (a.hasConflict !== b.hasConflict) return a.hasConflict ? -1 : 1;
      return (a.gapMinutes ?? 999) - (b.gapMinutes ?? 999);
    });
    return candidates[0];
  }

  return {
    isoDate: params.isoDate,
    slotStartHHMM,
    slotEndHHMM,
    parentAreaLabel: cleanParentArea,
    adjacentDirection: 'baseline',
    travelMinutes: estimateTutorTravelMinutes('Quận 9', cleanParentArea),
    hasConflict: false,
  };
}
