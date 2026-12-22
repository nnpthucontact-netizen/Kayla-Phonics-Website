import type { LangCode } from '../data/translations.ts';
import {
  type DayKey,
  formatMinutesHHMM,
  formatShortDateFromIso,
  getIsoDateDayKey,
  parseAllDayRangeToUtcMs,
  parseGoogleCalendarDateTimeToUtcMs,
  parseHHMMToMinutes,
  vnDateTimeToUtcMs,
  type WeekDayInfo,
} from './vnTime.ts';

export type LessonDurationMinutes = 45 | 60 | 90 | 120;

export const ALL_LESSON_DURATIONS: LessonDurationMinutes[] = [45, 60, 90, 120];
export const GRID_SLOT_STEP_MINUTES = 30;

export type CalendarSyncStatus =
  | 'connected'
  | 'syncing'
  | 'disconnected'
  | 'expired'
  | 'error';

export type PublicSlotStatus =
  | 'available'
  | 'selected'
  | 'trial'
  | 'pending'
  | 'booked'
  | 'unavailable'
  | 'rest_day'
  | 'unverified';

export interface GoogleColorStyle {
  bgHex: string;
  borderHex: string;
  textHex: string;
  name: string;
}

/**
 * Official Google Calendar v3 Event Color Palette (colorId 1..11)
 * with accessible foreground contrast.
 */
export const GOOGLE_EVENT_COLOR_PALETTE: Record<string, GoogleColorStyle> = {
  '1': { bgHex: '#7986CB', borderHex: '#5C6BC0', textHex: '#FFFFFF', name: 'Lavender' },
  '2': { bgHex: '#33B679', borderHex: '#0B8043', textHex: '#FFFFFF', name: 'Sage' },
  '3': { bgHex: '#7C3AED', borderHex: '#5B21B6', textHex: '#FFFFFF', name: 'Grape' },
  '4': { bgHex: '#E67C73', borderHex: '#D85E53', textHex: '#FFFFFF', name: 'Flamingo' },
  '5': { bgHex: '#F6BF26', borderHex: '#CA8A04', textHex: '#422006', name: 'Banana' },
  '6': { bgHex: '#F4511E', borderHex: '#C2410C', textHex: '#FFFFFF', name: 'Tangerine' },
  '7': { bgHex: '#039BE5', borderHex: '#0284C7', textHex: '#FFFFFF', name: 'Peacock' },
  '8': { bgHex: '#616161', borderHex: '#424242', textHex: '#FFFFFF', name: 'Graphite' },
  '9': { bgHex: '#3F51B5', borderHex: '#303F9F', textHex: '#FFFFFF', name: 'Blueberry' },
  '10': { bgHex: '#0B8043', borderHex: '#065F46', textHex: '#FFFFFF', name: 'Basil' },
  '11': { bgHex: '#EF4444', borderHex: '#B91C1C', textHex: '#FFFFFF', name: 'Tomato' },
};

/**
 * Fixed weekly recurring locked periods (ONLY Tue >= 18:30, Thu >= 19:00, and Sat all day).
 * No personal busy reasons are ever exposed.
 */
export const FIXED_WEEKLY_LOCK_START_MINUTES: Partial<Record<DayKey, number>> = {
  tue: 18 * 60 + 30, // Thứ 3: 18:30 trở đi
  thu: 19 * 60, // Thứ 5: 19:00 trở đi
};

export function getFixedWeeklyLockRangeMinutes(
  dayKey: DayKey,
  startHour: number,
  endHour: number,
  unavailableDays: DayKey[] = DEFAULT_ADMIN_CALENDAR_SETTINGS.unavailableDays
): { startMinutes: number; endMinutes: number; isAllDay: boolean } | null {
  const dayStartMin = startHour * 60;
  const dayEndMin = endHour * 60;
  if (dayKey === 'sat' || unavailableDays.includes(dayKey)) {
    return { startMinutes: dayStartMin, endMinutes: dayEndMin, isAllDay: true };
  }
  const lockStartMin = FIXED_WEEKLY_LOCK_START_MINUTES[dayKey];
  if (typeof lockStartMin === 'number' && lockStartMin < dayEndMin) {
    return {
      startMinutes: Math.max(dayStartMin, lockStartMin),
      endMinutes: dayEndMin,
      isAllDay: false,
    };
  }
  return null;
}

export interface CalendarBusyInterval {
  startMs: number;
  endMs: number;
  calendarId?: string;
  kind: 'trial' | 'pending' | 'booked';
  websiteBookingId?: string;
  isAllDay?: boolean;
  isOnline?: boolean;
  locationLabel?: string;
  googleColorId?: string;
}

export interface PublicBusyBlock {
  isoDate: string;
  dayKey: DayKey;
  startHHMM: string;
  endHHMM: string;
  startMinutes: number;
  endMinutes: number;
  isAllDay?: boolean;
  status: 'trial' | 'pending' | 'booked';
  isOnline?: boolean;
  locationLabel?: string;
  googleColorId?: string;
  isFixedWeeklyLock?: boolean;
}

export interface GoogleCalendarListEntry {
  id: string;
  summary: string;
  primary?: boolean;
  accessRole?: string;
  backgroundColor?: string;
  timeZone?: string;
}

export interface GoogleCalendarEventRaw {
  id: string;
  status?: 'confirmed' | 'tentative' | 'cancelled';
  transparency?: 'opaque' | 'transparent';
  eventType?: string;
  colorId?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  summary?: string;
  location?: string;
  description?: string;
  hangoutLink?: string;
  conferenceData?: {
    entryPoints?: Array<{ uri?: string }>;
  };
  extendedProperties?: {
    private?: Record<string, string>;
  };
}

export interface AdminCalendarSettings {
  selectedCalendarIds: string[];
  targetBookingCalendarId: string;
  startHour: number; // default 6 (06:00)
  endHour: number; // default 23 (23:00)
  unavailableDays: DayKey[]; // default ['sat']
  allowedDurations: LessonDurationMinutes[]; // default [45, 60, 90, 120]
  treatTentativeAsBusy: boolean; // default true
  minNoticeHours: number; // default 0
  maxAdvanceDays: number; // default 35
}

export const DEFAULT_ADMIN_CALENDAR_SETTINGS: AdminCalendarSettings = {
  selectedCalendarIds: ['primary'],
  targetBookingCalendarId: 'primary',
  startHour: 6,
  endHour: 23,
  unavailableDays: ['sat'],
  allowedDurations: [45, 60, 90, 120],
  treatTentativeAsBusy: true,
  minNoticeHours: 0,
  maxAdvanceDays: 35,
};

export interface PersistedBookingLock {
  id: string;
  slotId: string;
  isoDate: string;
  startHHMM: string;
  durationMinutes: number;
  startMs: number;
  endMs: number;
  status: 'pending' | 'trial';
  isOnline?: boolean;
  locationLabel?: string;
  googleCalendarId?: string;
  googleEventId?: string;
}

export interface PublicSlotCell {
  slotId: string;
  dayKey: DayKey;
  isoDate: string;
  dateLabel: string;
  startHHMM: string;
  endHHMM: string;
  durationMinutes: number;
  startMinutes: number;
  endMinutes: number;
  status: PublicSlotStatus;
  selectable: boolean;
}

export const DAY_LABELS: Record<LangCode, Record<DayKey, string>> = {
  vi: {
    sun: 'Chủ Nhật',
    mon: 'Thứ 2',
    tue: 'Thứ 3',
    wed: 'Thứ 4',
    thu: 'Thứ 5',
    fri: 'Thứ 6',
    sat: 'Thứ 7',
  },
  en: {
    sun: 'Sun',
    mon: 'Mon',
    tue: 'Tue',
    wed: 'Wed',
    thu: 'Thu',
    fri: 'Fri',
    sat: 'Sat',
  },
  ko: {
    sun: '일',
    mon: '월',
    tue: '화',
    wed: '수',
    thu: '목',
    fri: '금',
    sat: '토',
  },
  zh: {
    sun: '周日',
    mon: '周一',
    tue: '周二',
    wed: '周三',
    thu: '周四',
    fri: '周五',
    sat: '周六',
  },
  ja: {
    sun: '日',
    mon: '月',
    tue: '火',
    wed: '水',
    thu: '木',
    fri: '金',
    sat: '土',
  },
};

export function sanitizeAdminCalendarSettings(
  raw: Partial<AdminCalendarSettings> | null | undefined
): AdminCalendarSettings {
  const startHour =
    typeof raw?.startHour === 'number' && Number.isFinite(raw.startHour)
      ? Math.max(0, Math.min(22, Math.floor(raw.startHour)))
      : DEFAULT_ADMIN_CALENDAR_SETTINGS.startHour;
  const endHourRaw =
    typeof raw?.endHour === 'number' && Number.isFinite(raw.endHour)
      ? Math.max(1, Math.min(24, Math.floor(raw.endHour)))
      : DEFAULT_ADMIN_CALENDAR_SETTINGS.endHour;
  const endHour = endHourRaw > startHour ? endHourRaw : Math.min(24, startHour + 1);

  const selectedCalendarIds = Array.isArray(raw?.selectedCalendarIds)
    ? Array.from(
        new Set(
          raw.selectedCalendarIds
            .map((id) => (typeof id === 'string' ? id.trim() : ''))
            .filter(Boolean)
        )
      ).slice(0, 30)
    : [...DEFAULT_ADMIN_CALENDAR_SETTINGS.selectedCalendarIds];

  if (selectedCalendarIds.length === 0) {
    selectedCalendarIds.push('primary');
  }

  const targetBookingCalendarId =
    typeof raw?.targetBookingCalendarId === 'string' && raw.targetBookingCalendarId.trim()
      ? raw.targetBookingCalendarId.trim()
      : selectedCalendarIds[0];

  const validDays = new Set<DayKey>(['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']);
  const rawUnavailable = Array.isArray(raw?.unavailableDays)
    ? raw.unavailableDays.filter((d): d is DayKey => validDays.has(d))
    : [...DEFAULT_ADMIN_CALENDAR_SETTINGS.unavailableDays];
  // Saturday is always off
  const unavailableDays = Array.from(new Set<DayKey>([...rawUnavailable, 'sat']));

  const validDurations = new Set<LessonDurationMinutes>([45, 60, 90, 120]);
  const allowedDurations = Array.isArray(raw?.allowedDurations)
    ? Array.from(
        new Set(
          raw.allowedDurations.filter((d): d is LessonDurationMinutes =>
            validDurations.has(d as LessonDurationMinutes)
          )
        )
      ).sort((a, b) => a - b)
    : [...DEFAULT_ADMIN_CALENDAR_SETTINGS.allowedDurations];

  if (allowedDurations.length === 0) {
    allowedDurations.push(45, 60, 90, 120);
  }

  return {
    selectedCalendarIds,
    targetBookingCalendarId,
    startHour,
    endHour,
    unavailableDays,
    allowedDurations,
    treatTentativeAsBusy:
      typeof raw?.treatTentativeAsBusy === 'boolean'
        ? raw.treatTentativeAsBusy
        : DEFAULT_ADMIN_CALENDAR_SETTINGS.treatTentativeAsBusy,
    minNoticeHours:
      typeof raw?.minNoticeHours === 'number' && Number.isFinite(raw.minNoticeHours)
        ? Math.max(0, Math.min(168, Math.floor(raw.minNoticeHours)))
        : DEFAULT_ADMIN_CALENDAR_SETTINGS.minNoticeHours,
    maxAdvanceDays:
      typeof raw?.maxAdvanceDays === 'number' && Number.isFinite(raw.maxAdvanceDays)
        ? Math.max(1, Math.min(90, Math.floor(raw.maxAdvanceDays)))
        : DEFAULT_ADMIN_CALENDAR_SETTINGS.maxAdvanceDays,
  };
}

/**
 * Exact half-open interval overlap check:
 * `eventStart < requestedSlotEnd && eventEnd > requestedSlotStart`
 */
export function intervalsOverlap(
  aStartMs: number,
  aEndMs: number,
  bStartMs: number,
  bEndMs: number
): boolean {
  return aStartMs < bEndMs && aEndMs > bStartMs;
}

const NON_BLOCKING_EVENT_TYPES = new Set([
  'workingLocation',
  'birthday',
  'fromGmail',
]);

/**
 * Returns true ONLY if the Google Calendar event genuinely contains a video meeting link
 * (Google Meet, Zoom, or ClassIn). Plain text like "Coremath" without a link does NOT count as Online.
 */
export function isOnlineMeetingEvent(event: GoogleCalendarEventRaw): boolean {
  if (event.hangoutLink && event.hangoutLink.trim().length > 0) {
    return true;
  }
  if (
    Array.isArray(event.conferenceData?.entryPoints) &&
    event.conferenceData.entryPoints.some((ep) => Boolean(ep?.uri && ep.uri.trim().length > 0))
  ) {
    return true;
  }
  const haystack = `${event.location || ''} ${event.description || ''} ${event.summary || ''}`;
  return /meet\.google\.com|zoom\.us|classin/i.test(haystack);
}

const SAFE_KNOWN_AREA_MATCHERS: Array<{ pattern: RegExp; label: string }> = [
  // Quận 2 (TP. Thủ Đức) — normalize specific condos/projects to Ward + District
  {
    pattern:
      /vista\s*an\s*phú|vista\s*an\s*phu|lumière|lumiere|estella|cantavil|masteri\s*an\s*phú|masteri\s*an\s*phu|lexington|628c\s*võ\s*nguyên\s*giáp|phường\s*an\s*phú|phuong\s*an\s*phu|\bp\.?\s*an\s*phú|\bward\s*an\s*phu|\ban\s*phú\b|\ban\s*phu\b/i,
    label: 'Phường An Phú, Quận 2',
  },
  {
    pattern:
      /thảo\s*điền|thao\s*dien|masteri\s*thảo\s*điền|gateway|tropic\s*garden|xi\s*riverview|d'edge|q2\s*thao\s*dien|phường\s*thảo\s*điền/i,
    label: 'Phường Thảo Điền, Quận 2',
  },
  {
    pattern: /thủ\s*thiêm|thu\s*thiem|\bsala\b|empire\s*city|metropole|sarimi|sarica/i,
    label: 'Phường Thủ Thiêm, Quận 2',
  },
  {
    pattern: /bình\s*trưng|binh\s*trung|bình\s*an\b|binh\s*an\b/i,
    label: 'Phường Bình Trưng, Quận 2',
  },
  // Quận 7 — normalize Midtown / Phú Mỹ Hưng compounds to Ward + District
  {
    pattern:
      /\bmidtown\b|the\s*peak|the\s*symphony|the\s*signature|the\s*grande|ascentia|phú\s*mỹ\s*hưng|phu\s*my\s*hung|phường\s*tân\s*phú\s*,?\s*(?:quận|q\.?|district)?\s*7|phường\s*tân\s*phú|phuong\s*tan\s*phu|\bp\.?\s*tân\s*phú/i,
    label: 'Phường Tân Phú, Quận 7',
  },
  {
    pattern:
      /tân\s*phong|tan\s*phong|sky\s*garden|scenic\s*valley|happy\s*valley|green\s*valley|crescent/i,
    label: 'Phường Tân Phong, Quận 7',
  },
  {
    pattern: /tân\s*hưng|tan\s*hung|sunrise\s*city|him\s*lam|florita/i,
    label: 'Phường Tân Hưng, Quận 7',
  },
  // Quận 9 (TP. Thủ Đức)
  {
    pattern:
      /grand\s*park|vinhomes\s*grand\s*park|rainbow|origami|beverly|solari|phường\s*long\s*thạnh\s*mỹ|long\s*thạnh\s*mỹ|long\s*thanh\s*my/i,
    label: 'Phường Long Thạnh Mỹ, Quận 9',
  },
  {
    pattern: /long\s*bình|long\s*binh/i,
    label: 'Phường Long Bình, Quận 9',
  },
  {
    pattern: /phước\s*long|phuoc\s*long/i,
    label: 'Phường Phước Long, Quận 9',
  },
  {
    pattern: /tăng\s*nhơn\s*phú|tang\s*nhon\s*phu/i,
    label: 'Phường Tăng Nhơn Phú, Quận 9',
  },
  {
    pattern: /hiệp\s*phú|hiep\s*phu/i,
    label: 'Phường Hiệp Phú, Quận 9',
  },
  // Thủ Đức / Bình Thạnh / Quận 1 / Biên Hòa
  {
    pattern:
      /ruby\s*tower|saigon\s*pearl|92\s*nguy[eễ]n\s*h[uữ]u\s*c[aả]nh|ph[uư][oờ]ng\s*22\b|p\.?\s*22\b/i,
    label: 'Phường 22, Bình Thạnh',
  },
  {
    pattern: /hiệp\s*bình|hiep\s*binh|linh\s*tây|linh\s*tay|linh\s*chiểu|bình\s*thọ|trường\s*thọ|vạn\s*phúc|van\s*phuc/i,
    label: 'Thủ Đức',
  },
  { pattern: /quận\s*2\b|quan\s*2\b|\bq\.?\s*2\b|\bdistrict\s*2\b/i, label: 'Quận 2' },
  { pattern: /quận\s*9\b|quan\s*9\b|\bq\.?\s*9\b|\bdistrict\s*9\b/i, label: 'Quận 9' },
  { pattern: /quận\s*7\b|quan\s*7\b|\bq\.?\s*7\b|\bdistrict\s*7\b/i, label: 'Quận 7' },
  { pattern: /quận\s*1\b|quan\s*1\b|\bq\.?\s*1\b|\bdistrict\s*1\b/i, label: 'Quận 1' },
  { pattern: /bình\s*thạnh|binh\s*thanh/i, label: 'Bình Thạnh' },
  { pattern: /thủ\s*đức|thu\s*duc/i, label: 'Thủ Đức' },
  { pattern: /biên\s*hòa|bien\s*hoa/i, label: 'Biên Hòa' },
];

/**
 * Extracts a safe, anonymized Ward + District label ONLY for Offline classes,
 * strictly hiding student names, condo/compound names, apartment/room numbers,
 * street addresses, and phone numbers.
 */
export function extractSafeLocationLabel(
  event: GoogleCalendarEventRaw,
  isOnline: boolean
): string | undefined {
  if (isOnline) return undefined;

  const rawLocation = (event.location || '').trim();
  const areaHintSource = `${rawLocation} ${event.summary || ''}`.trim();

  // 1. Always match known buildings/compounds/wards/districts FIRST so condo names never leak
  for (const item of SAFE_KNOWN_AREA_MATCHERS) {
    if (item.pattern.test(areaHintSource)) {
      return item.label;
    }
  }

  // 2. Otherwise extract explicit Ward / District tokens from location if present (no street numbers/condo names)
  if (rawLocation && !/meet\.google\.com|zoom\.us|classin|^https?:\/\//i.test(rawLocation)) {
    const wardMatch = rawLocation.match(/(?:phường|phuong|ward|p\.)\s*([^,|/·\d]+)/i);
    const districtMatch = rawLocation.match(/(?:quận|quan|district|q\.)\s*([a-zA-Z0-9À-ỹ\s]{1,18})/i);
    const wardPart = wardMatch?.[1]?.trim();
    const districtPart = districtMatch?.[1]?.trim();
    if (wardPart && districtPart) {
      const distLabel = /^\d+$/.test(districtPart) ? `Quận ${districtPart}` : districtPart;
      return `Phường ${wardPart}, ${distLabel}`;
    }
    if (wardPart) {
      return `Phường ${wardPart}`;
    }
    if (districtPart) {
      return /^\d+$/.test(districtPart) ? `Quận ${districtPart}` : districtPart;
    }
  }

  return undefined;
}

/**
 * Classifies a Google Calendar event purely on the server into Trial / Pending / Booked.
 * Private student names (`summary`) and notes (`description`) NEVER leave the server.
 */
export function classifyGoogleEventKind(
  event: GoogleCalendarEventRaw
): CalendarBusyInterval['kind'] {
  const priv = event.extendedProperties?.private;
  if (priv?.kaylaBookingId) {
    return priv.kaylaStatus === 'pending' ? 'pending' : 'trial';
  }

  const haystack = `${event.summary || ''} ${event.description || ''}`;
  if (
    /\btrial\b|học\s*thử|hoc\s*thu|demo\s*class|test\s*đầu\s*vào|placement|assessment/i.test(
      haystack
    ) ||
    event.colorId === '3'
  ) {
    return 'trial';
  }

  return 'booked';
}

/**
 * Converts a Google Calendar Events API item into a busy interval or null if cancelled/transparent/non-blocking.
 */
export function googleEventToBusyInterval(
  event: GoogleCalendarEventRaw,
  calendarId: string,
  treatTentativeAsBusy = true,
  freeBusyConfirmedBlocks: Array<{ startMs: number; endMs: number }> = []
): CalendarBusyInterval | null {
  if (event.status === 'cancelled') return null;
  if (event.transparency === 'transparent') return null;
  if (event.eventType && NON_BLOCKING_EVENT_TYPES.has(event.eventType)) return null;
  if (event.status === 'tentative' && !treatTentativeAsBusy) return null;

  let startMs: number | null = null;
  let endMs: number | null = null;
  let isAllDay = false;

  if (event.start?.date && event.end?.date && !event.start?.dateTime) {
    isAllDay = true;
    const allDay = parseAllDayRangeToUtcMs(event.start.date, event.end.date);
    if (!allDay) return null;

    const explicitlyBusyAllDay =
      event.transparency === 'opaque' ||
      event.eventType === 'outOfOffice' ||
      freeBusyConfirmedBlocks.some((fb) =>
        intervalsOverlap(fb.startMs, fb.endMs, allDay.startMs, allDay.endMs)
      );
    if (!explicitlyBusyAllDay) {
      return null;
    }

    startMs = allDay.startMs;
    endMs = allDay.endMs;
  } else {
    startMs = parseGoogleCalendarDateTimeToUtcMs(event.start?.dateTime);
    endMs = parseGoogleCalendarDateTimeToUtcMs(event.end?.dateTime);
  }

  if (startMs === null || endMs === null || endMs <= startMs) return null;

  const priv = event.extendedProperties?.private;
  const websiteBookingId = priv?.kaylaBookingId || undefined;
  const kind = classifyGoogleEventKind(event);
  const isOnline = isOnlineMeetingEvent(event);
  const locationLabel = extractSafeLocationLabel(event, isOnline);
  const googleColorId =
    typeof event.colorId === 'string' && GOOGLE_EVENT_COLOR_PALETTE[event.colorId]
      ? event.colorId
      : undefined;

  return {
    startMs,
    endMs,
    calendarId,
    kind,
    websiteBookingId,
    isAllDay,
    isOnline,
    locationLabel,
    googleColorId,
  };
}

/**
 * Checks if `[rangeStartMs, rangeEndMs]` is completely covered by the union of intervals
 * (handling Google FreeBusy's habit of merging adjacent events like 16:40-17:40 + 17:40-19:10 + 19:10-20:10).
 */
function isCoveredByIntervalUnion(
  rangeStartMs: number,
  rangeEndMs: number,
  intervals: Array<{ startMs: number; endMs: number }>
): boolean {
  const overlapping = intervals
    .filter((iv) => iv.endMs > rangeStartMs && iv.startMs < rangeEndMs)
    .sort((a, b) => a.startMs - b.startMs);
  if (overlapping.length === 0) return false;

  let coveredUntil = rangeStartMs;
  for (const iv of overlapping) {
    if (iv.startMs > coveredUntil) {
      return false;
    }
    if (iv.endMs > coveredUntil) {
      coveredUntil = iv.endMs;
    }
    if (coveredUntil >= rangeEndMs) {
      return true;
    }
  }
  return coveredUntil >= rangeEndMs;
}

/**
 * Builds deduplicated busy intervals primarily from Google Events API (`singleEvents=true`),
 * only consulting FreeBusy for calendars that did NOT return an Events API list (e.g., `freeBusyReader`-only),
 * guaranteeing zero duplicate/overlapping red+yellow blocks.
 */
export function mergeCalendarBusyIntervals(params: {
  freeBusyCalendars?: Record<
    string,
    { busy?: Array<{ start: string; end: string }>; errors?: unknown[] }
  >;
  eventsByCalendar?: Record<string, GoogleCalendarEventRaw[]>;
  treatTentativeAsBusy?: boolean;
  excludeGoogleEventId?: string;
}): CalendarBusyInterval[] {
  const result: CalendarBusyInterval[] = [];
  const treatTentative = params.treatTentativeAsBusy ?? true;
  const eventMapByCalendar = params.eventsByCalendar ?? {};
  const excludedIntervalsByCal = new Map<string, Array<{ startMs: number; endMs: number }>>();

  const parsedFreeBusyByCalendar = new Map<string, Array<{ startMs: number; endMs: number }>>();
  for (const [calId, calData] of Object.entries(params.freeBusyCalendars ?? {})) {
    const list: Array<{ startMs: number; endMs: number }> = [];
    for (const block of calData.busy ?? []) {
      const s = parseGoogleCalendarDateTimeToUtcMs(block.start);
      const e = parseGoogleCalendarDateTimeToUtcMs(block.end);
      if (s !== null && e !== null && e > s) {
        list.push({ startMs: s, endMs: e });
      }
    }
    parsedFreeBusyByCalendar.set(calId, list);
  }

  for (const [calendarId, events] of Object.entries(eventMapByCalendar)) {
    const freeBusyBlocksForCal = parsedFreeBusyByCalendar.get(calendarId) ?? [];
    for (const ev of events) {
      if (params.excludeGoogleEventId && ev.id === params.excludeGoogleEventId) {
        if (ev.start?.dateTime && ev.end?.dateTime) {
          const s = parseGoogleCalendarDateTimeToUtcMs(ev.start.dateTime);
          const e = parseGoogleCalendarDateTimeToUtcMs(ev.end.dateTime);
          if (s !== null && e !== null) {
            const arr = excludedIntervalsByCal.get(calendarId) ?? [];
            arr.push({ startMs: s, endMs: e });
            excludedIntervalsByCal.set(calendarId, arr);
          }
        }
        continue;
      }

      const interval = googleEventToBusyInterval(
        ev,
        calendarId,
        treatTentative,
        freeBusyBlocksForCal
      );
      if (interval) {
        result.push(interval);
      } else if (ev.start?.dateTime && ev.end?.dateTime) {
        const s = parseGoogleCalendarDateTimeToUtcMs(ev.start.dateTime);
        const e = parseGoogleCalendarDateTimeToUtcMs(ev.end.dateTime);
        if (s !== null && e !== null) {
          const arr = excludedIntervalsByCal.get(calendarId) ?? [];
          arr.push({ startMs: s, endMs: e });
          excludedIntervalsByCal.set(calendarId, arr);
        }
      }
    }
  }

  for (const [calendarId, blocks] of parsedFreeBusyByCalendar.entries()) {
    // If Events API (`events.list`) returned authoritative events for this calendar,
    // NEVER re-emit coalesced FreeBusy spans on top of them!
    if (Object.prototype.hasOwnProperty.call(eventMapByCalendar, calendarId)) {
      continue;
    }

    const calExisting = [
      ...result.filter((r) => r.calendarId === calendarId),
      ...(excludedIntervalsByCal.get(calendarId) ?? []),
    ];
    for (const { startMs, endMs } of blocks) {
      if (!isCoveredByIntervalUnion(startMs, endMs, calExisting)) {
        result.push({
          startMs,
          endMs,
          calendarId,
          kind: 'booked',
        });
      }
    }
  }

  return result;
}

export function encodeScheduleSlotId(
  isoDate: string,
  startHHMM: string,
  durationMinutes: LessonDurationMinutes
): string {
  return `${isoDate}|${startHHMM}|${durationMinutes}`;
}

export function decodeScheduleSlotId(rawSlotId: string): {
  isoDate: string;
  startHHMM: string;
  durationMinutes: LessonDurationMinutes;
  startMs: number;
  endMs: number;
} | null {
  const parts = rawSlotId.split('|').map((s) => s.trim());
  const isoDate = parts[0];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate || '')) return null;

  let startHHMM = '';
  let durationMinutes: LessonDurationMinutes = 60;

  if (parts.length >= 3) {
    startHHMM = parts[1];
    const parsedDur = Number(parts[2]);
    if (parsedDur === 45 || parsedDur === 60 || parsedDur === 90 || parsedDur === 120) {
      durationMinutes = parsedDur;
    } else {
      return null;
    }
  } else if (parts.length === 2 && parts[1].includes('-')) {
    const [rawStart] = parts[1].split('-').map((s) => s.trim());
    startHHMM = rawStart;
  } else {
    return null;
  }

  const startMin = parseHHMMToMinutes(startHHMM);
  if (startMin === null) return null;

  const startMs = vnDateTimeToUtcMs(isoDate, startMin);
  const endMs = startMs + durationMinutes * 60_000;
  return { isoDate, startHHMM, durationMinutes, startMs, endMs };
}

export function generateTeachingStartHours(
  startHour: number,
  endHour: number,
  stepMinutes = GRID_SLOT_STEP_MINUTES
): number[] {
  const rows: number[] = [];
  const startMin = startHour * 60;
  const endMin = endHour * 60;
  for (let m = startMin; m < endMin; m += stepMinutes) {
    rows.push(m);
  }
  return rows;
}

export interface SlotConflictResult {
  available: boolean;
  reason?:
    | 'unverified'
    | 'outside_hours'
    | 'rest_day'
    | 'fixed_busy'
    | 'past_or_notice'
    | 'website_booking'
    | 'calendar_busy';
}

export function evaluateSlotAvailability(params: {
  isoDate: string;
  startMinutes: number;
  durationMinutes: LessonDurationMinutes;
  settings: AdminCalendarSettings;
  busyIntervals: CalendarBusyInterval[];
  persistedLocks: PersistedBookingLock[];
  syncVerified: boolean;
  nowMs?: number;
  excludeBookingId?: string;
}): SlotConflictResult {
  if (!params.syncVerified) {
    return { available: false, reason: 'unverified' };
  }

  const dayKey = getIsoDateDayKey(params.isoDate);
  if (dayKey === 'sat' || params.settings.unavailableDays.includes(dayKey)) {
    return { available: false, reason: 'rest_day' };
  }

  const endMinutes = params.startMinutes + params.durationMinutes;
  if (
    params.startMinutes < params.settings.startHour * 60 ||
    endMinutes > params.settings.endHour * 60
  ) {
    return { available: false, reason: 'outside_hours' };
  }

  const fixedLock = getFixedWeeklyLockRangeMinutes(
    dayKey,
    params.settings.startHour,
    params.settings.endHour,
    params.settings.unavailableDays
  );
  if (
    fixedLock &&
    !fixedLock.isAllDay &&
    params.startMinutes < fixedLock.endMinutes &&
    endMinutes > fixedLock.startMinutes
  ) {
    return { available: false, reason: 'fixed_busy' };
  }

  const startMs = vnDateTimeToUtcMs(params.isoDate, params.startMinutes);
  const endMs = startMs + params.durationMinutes * 60_000;

  const nowMs = params.nowMs ?? Date.now();
  const cutoffMs = nowMs + params.settings.minNoticeHours * 3600_000;
  if (startMs < cutoffMs) {
    return { available: false, reason: 'past_or_notice' };
  }

  for (const lock of params.persistedLocks) {
    if (params.excludeBookingId && lock.id === params.excludeBookingId) continue;
    if (intervalsOverlap(lock.startMs, lock.endMs, startMs, endMs)) {
      return { available: false, reason: 'website_booking' };
    }
  }

  for (const interval of params.busyIntervals) {
    if (params.excludeBookingId && interval.websiteBookingId === params.excludeBookingId) {
      continue;
    }
    if (intervalsOverlap(interval.startMs, interval.endMs, startMs, endMs)) {
      return { available: false, reason: 'calendar_busy' };
    }
  }

  return { available: true };
}

function mapIntervalKindToPublicStatus(
  kind: CalendarBusyInterval['kind']
): PublicBusyBlock['status'] {
  if (kind === 'trial') return 'trial';
  if (kind === 'pending') return 'pending';
  return 'booked';
}

/**
 * Produces anonymized per-event blocks (`HH:mm–HH:mm`, `colorId`, Online video flag, Offline place name)
 * plus fixed weekly locks (Tue >= 18:30, Thu >= 19:00) for each day of the week
 * with ZERO student names or personal busy reasons.
 */
export function computePublicBusyBlocksForWeek(params: {
  weekDays: WeekDayInfo[];
  settings: AdminCalendarSettings;
  busyIntervals: CalendarBusyInterval[];
  persistedLocks: PersistedBookingLock[];
  syncVerified: boolean;
}): PublicBusyBlock[] {
  if (!params.syncVerified) return [];

  const blocks: PublicBusyBlock[] = [];
  const seenKeys = new Set<string>();
  const dayStartHourMin = params.settings.startHour * 60;
  const dayEndHourMin = params.settings.endHour * 60;

  for (const day of params.weekDays) {
    const windowStartMs = vnDateTimeToUtcMs(day.isoDate, dayStartHourMin);
    const windowEndMs = vnDateTimeToUtcMs(day.isoDate, dayEndHourMin);
    const fixedLock = getFixedWeeklyLockRangeMinutes(
      day.dayKey,
      params.settings.startHour,
      params.settings.endHour,
      params.settings.unavailableDays
    );

    if (fixedLock && !fixedLock.isAllDay) {
      const startHHMM = formatMinutesHHMM(fixedLock.startMinutes);
      const endHHMM = formatMinutesHHMM(fixedLock.endMinutes);
      const dedupKey = `${day.isoDate}|${fixedLock.startMinutes}|${fixedLock.endMinutes}|fixed`;
      seenKeys.add(dedupKey);
      blocks.push({
        isoDate: day.isoDate,
        dayKey: day.dayKey,
        startHHMM,
        endHHMM,
        startMinutes: fixedLock.startMinutes,
        endMinutes: fixedLock.endMinutes,
        status: 'booked',
        isFixedWeeklyLock: true,
      });
    }

    // 1. Persisted website bookings (Pending Orange / Confirmed Trial Purple)
    for (const lock of params.persistedLocks) {
      if (!intervalsOverlap(lock.startMs, lock.endMs, windowStartMs, windowEndMs)) continue;
      const clampedStart = Math.max(lock.startMs, windowStartMs);
      const clampedEnd = Math.min(lock.endMs, windowEndMs);
      const startMin =
        dayStartHourMin + Math.round((clampedStart - windowStartMs) / 60_000);
      const endMin =
        dayStartHourMin + Math.round((clampedEnd - windowStartMs) / 60_000);
      if (endMin <= startMin) continue;
      const startHHMM = formatMinutesHHMM(startMin);
      const endHHMM = formatMinutesHHMM(endMin);
      const status = lock.status === 'trial' ? 'trial' : 'pending';
      const dedupKey = `${day.isoDate}|${startMin}|${endMin}|${status}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);
      blocks.push({
        isoDate: day.isoDate,
        dayKey: day.dayKey,
        startHHMM,
        endHHMM,
        startMinutes: startMin,
        endMinutes: endMin,
        status,
        isOnline: lock.isOnline,
        locationLabel: lock.isOnline ? undefined : lock.locationLabel,
      });
    }

    // 2. Real Google Calendar intervals (skipping duplicates of website bookings & avoiding overlap inside fixed lock)
    for (const interval of params.busyIntervals) {
      if (!intervalsOverlap(interval.startMs, interval.endMs, windowStartMs, windowEndMs)) {
        continue;
      }
      if (
        interval.websiteBookingId &&
        params.persistedLocks.some((l) => l.id === interval.websiteBookingId)
      ) {
        continue;
      }
      const clampedStart = Math.max(interval.startMs, windowStartMs);
      const clampedEnd = Math.min(interval.endMs, windowEndMs);
      let startMin =
        dayStartHourMin + Math.round((clampedStart - windowStartMs) / 60_000);
      let endMin =
        dayStartHourMin + Math.round((clampedEnd - windowStartMs) / 60_000);

      // If fixed lock (e.g. Tue >= 18:30 or Thu >= 19:00) covers the tail or entire booked event, clip or skip to prevent ugly collisions or exposing details inside locked hours
      if (fixedLock && !fixedLock.isAllDay && interval.kind === 'booked') {
        if (startMin >= fixedLock.startMinutes) {
          continue;
        }
        if (endMin > fixedLock.startMinutes) {
          endMin = fixedLock.startMinutes;
        }
      }

      if (endMin <= startMin) continue;

      const startHHMM = formatMinutesHHMM(startMin);
      const endHHMM = formatMinutesHHMM(endMin);
      const status = mapIntervalKindToPublicStatus(interval.kind);
      const dedupKey = `${day.isoDate}|${startMin}|${endMin}|${status}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);
      blocks.push({
        isoDate: day.isoDate,
        dayKey: day.dayKey,
        startHHMM,
        endHHMM,
        startMinutes: startMin,
        endMinutes: endMin,
        isAllDay: interval.isAllDay,
        status,
        isOnline: interval.isOnline,
        locationLabel: interval.locationLabel,
        googleColorId: interval.googleColorId,
      });
    }
  }

  return blocks.sort((a, b) =>
    a.isoDate === b.isoDate ? a.startMinutes - b.startMinutes : a.isoDate.localeCompare(b.isoDate)
  );
}

/**
 * Computes the privacy-safe PublicSlotCell grid for a week & chosen lesson duration.
 * Strictly NEVER exposes student names, private event summaries, or personal busy reasons.
 * Checks fixed locks & real calendar events BEFORE past-time cutoff so earlier-today classes keep their color.
 */
export function computeWeeklyAvailabilityGrid(params: {
  weekDays: WeekDayInfo[];
  durationMinutes: LessonDurationMinutes;
  settings: AdminCalendarSettings;
  busyIntervals: CalendarBusyInterval[];
  persistedLocks: PersistedBookingLock[];
  selectedSlotIds?: string[];
  syncVerified: boolean;
  nowMs?: number;
}): PublicSlotCell[] {
  const {
    weekDays,
    durationMinutes,
    settings,
    busyIntervals,
    persistedLocks,
    selectedSlotIds = [],
    syncVerified,
    nowMs = Date.now(),
  } = params;

  const selectedSet = new Set(selectedSlotIds);
  const startMinutesList = generateTeachingStartHours(
    settings.startHour,
    settings.endHour,
    GRID_SLOT_STEP_MINUTES
  );
  const cells: PublicSlotCell[] = [];

  for (const day of weekDays) {
    const isRestDay = day.dayKey === 'sat' || settings.unavailableDays.includes(day.dayKey);
    const fixedLock = getFixedWeeklyLockRangeMinutes(
      day.dayKey,
      settings.startHour,
      settings.endHour,
      settings.unavailableDays
    );

    for (const startMin of startMinutesList) {
      const startHHMM = formatMinutesHHMM(startMin);
      const endMin = startMin + durationMinutes;
      const endHHMM = formatMinutesHHMM(endMin);
      const slotId = encodeScheduleSlotId(day.isoDate, startHHMM, durationMinutes);
      const startMs = vnDateTimeToUtcMs(day.isoDate, startMin);
      const endMs = startMs + durationMinutes * 60_000;

      if (isRestDay) {
        cells.push({
          slotId,
          dayKey: day.dayKey,
          isoDate: day.isoDate,
          dateLabel: day.dateLabel,
          startHHMM,
          endHHMM,
          durationMinutes,
          startMinutes: startMin,
          endMinutes: endMin,
          status: 'rest_day',
          selectable: false,
        });
        continue;
      }

      if (!syncVerified) {
        cells.push({
          slotId,
          dayKey: day.dayKey,
          isoDate: day.isoDate,
          dateLabel: day.dateLabel,
          startHHMM,
          endHHMM,
          durationMinutes,
          startMinutes: startMin,
          endMinutes: endMin,
          status: 'unverified',
          selectable: false,
        });
        continue;
      }

      const rowEndMin = startMin + GRID_SLOT_STEP_MINUTES;
      const stepWindowEndMs = startMs + GRID_SLOT_STEP_MINUTES * 60_000;

      // 1. Check website bookings overlapping this slot
      const directRowLock = persistedLocks.find((lock) =>
        intervalsOverlap(lock.startMs, lock.endMs, startMs, stepWindowEndMs)
      );
      if (directRowLock) {
        cells.push({
          slotId,
          dayKey: day.dayKey,
          isoDate: day.isoDate,
          dateLabel: day.dateLabel,
          startHHMM,
          endHHMM,
          durationMinutes,
          startMinutes: startMin,
          endMinutes: endMin,
          status: directRowLock.status === 'trial' ? 'trial' : 'pending',
          selectable: false,
        });
        continue;
      }

      // 2. Check fixed weekly lock directly on row (Tue >= 18:30, Thu >= 19:00)
      if (
        fixedLock &&
        !fixedLock.isAllDay &&
        startMin < fixedLock.endMinutes &&
        rowEndMin > fixedLock.startMinutes
      ) {
        cells.push({
          slotId,
          dayKey: day.dayKey,
          isoDate: day.isoDate,
          dateLabel: day.dateLabel,
          startHHMM,
          endHHMM,
          durationMinutes,
          startMinutes: startMin,
          endMinutes: endMin,
          status: 'booked',
          selectable: false,
        });
        continue;
      }

      // 3. Real Google Calendar events overlapping the 30-min row directly
      const directRowBusy = busyIntervals.filter((interval) =>
        intervalsOverlap(interval.startMs, interval.endMs, startMs, stepWindowEndMs)
      );
      if (directRowBusy.length > 0) {
        const hasTrial = directRowBusy.some((b) => b.kind === 'trial');
        const hasPending = directRowBusy.some((b) => b.kind === 'pending');
        cells.push({
          slotId,
          dayKey: day.dayKey,
          isoDate: day.isoDate,
          dateLabel: day.dateLabel,
          startHHMM,
          endHHMM,
          durationMinutes,
          startMinutes: startMin,
          endMinutes: endMin,
          status: hasTrial ? 'trial' : hasPending ? 'pending' : 'booked',
          selectable: false,
        });
        continue;
      }

      // 4. Duration-level overlap checks (next slot or fixed lock boundary before lesson finishes)
      const durationOverlapLock = persistedLocks.some((lock) =>
        intervalsOverlap(lock.startMs, lock.endMs, startMs, endMs)
      );
      const durationOverlapBusy = busyIntervals.some((interval) =>
        intervalsOverlap(interval.startMs, interval.endMs, startMs, endMs)
      );
      const durationOverlapFixedLock = Boolean(
        fixedLock &&
          !fixedLock.isAllDay &&
          startMin < fixedLock.endMinutes &&
          endMin > fixedLock.startMinutes
      );

      if (
        durationOverlapLock ||
        durationOverlapBusy ||
        durationOverlapFixedLock ||
        endMin > settings.endHour * 60
      ) {
        cells.push({
          slotId,
          dayKey: day.dayKey,
          isoDate: day.isoDate,
          dateLabel: day.dateLabel,
          startHHMM,
          endHHMM,
          durationMinutes,
          startMinutes: startMin,
          endMinutes: endMin,
          status: 'unavailable',
          selectable: false,
        });
        continue;
      }

      const cutoffMs = nowMs + settings.minNoticeHours * 3600_000;
      if (startMs < cutoffMs) {
        cells.push({
          slotId,
          dayKey: day.dayKey,
          isoDate: day.isoDate,
          dateLabel: day.dateLabel,
          startHHMM,
          endHHMM,
          durationMinutes,
          startMinutes: startMin,
          endMinutes: endMin,
          status: 'unavailable',
          selectable: false,
        });
        continue;
      }

      const isSelected = selectedSet.has(slotId);
      cells.push({
        slotId,
        dayKey: day.dayKey,
        isoDate: day.isoDate,
        dateLabel: day.dateLabel,
        startHHMM,
        endHHMM,
        durationMinutes,
        startMinutes: startMin,
        endMinutes: endMin,
        status: isSelected ? 'selected' : 'available',
        selectable: true,
      });
    }
  }

  return cells;
}

export function formatSlotReadable(
  cell: Pick<
    PublicSlotCell,
    'dayKey' | 'dateLabel' | 'startHHMM' | 'endHHMM' | 'durationMinutes' | 'isoDate'
  >,
  lang: LangCode
): string {
  const dayName = DAY_LABELS[lang][cell.dayKey];
  const datePart = cell.dateLabel || formatShortDateFromIso(cell.isoDate);
  return `${dayName} (${datePart}) · ${cell.startHHMM}–${cell.endHHMM} (${cell.durationMinutes}m)`;
}
