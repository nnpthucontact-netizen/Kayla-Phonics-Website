export const VN_TIMEZONE = 'Asia/Ho_Chi_Minh';
export const VN_OFFSET = '+07:00';
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export type DayKey = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export const ALL_WEEK_DAYS: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatMinutesHHMM(totalMin: number): string {
  const normalized = ((totalMin % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60);
  const mm = normalized % 60;
  return `${pad2(hh)}:${pad2(mm)}`;
}

export function parseHHMMToMinutes(hhmm: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

/**
 * Returns today's YYYY-MM-DD in Asia/Ho_Chi_Minh regardless of server/browser OS timezone.
 */
export function getTodayVnIsoDate(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + VN_OFFSET_MS);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

/**
 * Adds `days` calendar days to an ISO YYYY-MM-DD date string cleanly without DST or host TZ drift.
 */
export function addDaysIsoDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utc = Date.UTC(y, m - 1, d + days);
  const dt = new Date(utc);
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

/**
 * Returns the day-of-week key in Asia/Ho_Chi_Minh for a YYYY-MM-DD string.
 */
export function getIsoDateDayKey(isoDate: string): DayKey {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dayIndex = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return ALL_WEEK_DAYS[dayIndex] ?? 'sun';
}

export function formatShortDateFromIso(isoDate: string): string {
  const [, m, d] = isoDate.split('-');
  return `${d}/${m}`;
}

/**
 * Converts a local Vietnam date (YYYY-MM-DD) + minutes from midnight into UTC epoch ms.
 * Supports minutes >= 1440 (overflowing cleanly to the next calendar day).
 */
export function vnDateTimeToUtcMs(isoDate: string, totalMinutes: number): number {
  const dayOffset = Math.floor(totalMinutes / 1440);
  const remMin = ((totalMinutes % 1440) + 1440) % 1440;
  const targetDate = dayOffset === 0 ? isoDate : addDaysIsoDate(isoDate, dayOffset);
  const hh = pad2(Math.floor(remMin / 60));
  const mm = pad2(remMin % 60);
  return Date.parse(`${targetDate}T${hh}:${mm}:00${VN_OFFSET}`);
}

/**
 * Builds an RFC3339 timestamp in Asia/Ho_Chi_Minh (`+07:00`) for Google Calendar API calls.
 */
export function toVnIsoDateTime(isoDate: string, totalMinutes: number): string {
  const dayOffset = Math.floor(totalMinutes / 1440);
  const remMin = ((totalMinutes % 1440) + 1440) % 1440;
  const targetDate = dayOffset === 0 ? isoDate : addDaysIsoDate(isoDate, dayOffset);
  return `${targetDate}T${formatMinutesHHMM(remMin)}:00${VN_OFFSET}`;
}

export function utcMsToVnDateAndMinutes(utcMs: number): {
  isoDate: string;
  minutesFromMidnight: number;
  hhmm: string;
} {
  const shifted = new Date(utcMs + VN_OFFSET_MS);
  const isoDate = `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
  const minutesFromMidnight = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  return {
    isoDate,
    minutesFromMidnight,
    hhmm: formatMinutesHHMM(minutesFromMidnight),
  };
}

/**
 * Formats an epoch timestamp or ISO timestamp in Asia/Ho_Chi_Minh human-readable date & time.
 */
export function formatVnTimestamp(isoOrMs?: string | number | null): string {
  if (isoOrMs === null || isoOrMs === undefined || isoOrMs === '') return '';
  const date = typeof isoOrMs === 'number' ? new Date(isoOrMs) : new Date(isoOrMs);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: VN_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    const shifted = new Date(date.getTime() + VN_OFFSET_MS);
    return `${pad2(shifted.getUTCDate())}/${pad2(shifted.getUTCMonth() + 1)}/${shifted.getUTCFullYear()} ${pad2(shifted.getUTCHours())}:${pad2(shifted.getUTCMinutes())}:${pad2(shifted.getUTCSeconds())}`;
  }
}

/**
 * Parses a Google Calendar `dateTime` string into UTC epoch milliseconds.
 * If an explicit offset or `Z` is missing, interprets it in Asia/Ho_Chi_Minh (`+07:00`).
 */
export function parseGoogleCalendarDateTimeToUtcMs(dateTimeStr?: string): number | null {
  if (!dateTimeStr) return null;
  const trimmed = dateTimeStr.trim();
  if (!trimmed) return null;

  const hasExplicitTz = /(Z|[+-]\d{2}:\d{2})$/i.test(trimmed);
  const normalized = hasExplicitTz ? trimmed : `${trimmed}${VN_OFFSET}`;
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Parses a Google Calendar all-day range (`start.date` inclusive .. `end.date` exclusive)
 * into Vietnam midnight-to-midnight UTC epoch milliseconds.
 */
export function parseAllDayRangeToUtcMs(
  startDate?: string,
  endDate?: string
): { startMs: number; endMs: number } | null {
  if (!startDate || !endDate) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
    return null;
  }
  const startMs = Date.parse(`${startDate}T00:00:00${VN_OFFSET}`);
  const endMs = Date.parse(`${endDate}T00:00:00${VN_OFFSET}`);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) return null;
  return { startMs, endMs };
}

export interface WeekDayInfo {
  dayKey: DayKey;
  isoDate: string; // YYYY-MM-DD in Asia/Ho_Chi_Minh
  dateLabel: string; // DD/MM
}

/**
 * Computes the Sunday-first 7-day calendar week in Asia/Ho_Chi_Minh, optionally omitting
 * permanently hidden off-days (e.g., Saturday when configured off).
 */
export function getWeekDaysVn(
  referenceDate: Date = new Date(),
  weekOffset = 0,
  hiddenDays: DayKey[] = ['sat']
): WeekDayInfo[] {
  const todayIso = getTodayVnIsoDate(referenceDate);
  const [y, m, d] = todayIso.split('-').map(Number);
  const todayDayIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sun ... 6 = Sat
  const sundayIso = addDaysIsoDate(todayIso, -todayDayIdx + weekOffset * 7);
  const hiddenSet = new Set(hiddenDays);

  const days: WeekDayInfo[] = [];
  for (let i = 0; i < 7; i++) {
    const dayKey = ALL_WEEK_DAYS[i];
    if (hiddenSet.has(dayKey)) continue;
    const isoDate = addDaysIsoDate(sundayIso, i);
    days.push({
      dayKey,
      isoDate,
      dateLabel: formatShortDateFromIso(isoDate),
    });
  }
  return days;
}
