import {
  AdminCalendarSettings,
  CalendarSyncStatus,
  DAY_LABELS,
  DEFAULT_ADMIN_CALENDAR_SETTINGS,
  formatSlotReadable,
  GOOGLE_EVENT_COLOR_PALETTE,
  GoogleColorStyle,
  LessonDurationMinutes,
  PublicBusyBlock,
  PublicSlotCell,
} from './calendarAvailability';
import { DayKey, WeekDayInfo } from './vnTime';

export type {
  DayKey,
  WeekDayInfo,
  LessonDurationMinutes,
  CalendarSyncStatus,
  PublicSlotCell,
  PublicBusyBlock,
  AdminCalendarSettings,
  GoogleColorStyle,
};
export { DAY_LABELS, formatSlotReadable, DEFAULT_ADMIN_CALENDAR_SETTINGS, GOOGLE_EVENT_COLOR_PALETTE };

export interface AvailabilityResponsePayload {
  ok: boolean;
  syncStatus: CalendarSyncStatus;
  lastSyncedAt: string | null;
  errorMessage?: string;
  timezone: string;
  settings: Pick<
    AdminCalendarSettings,
    'startHour' | 'endHour' | 'unavailableDays' | 'allowedDurations' | 'minNoticeHours'
  >;
  weekDays: WeekDayInfo[];
  slots: PublicSlotCell[];
  busyBlocks?: PublicBusyBlock[];
}

export async function fetchScheduleAvailability(params: {
  weekOffset: number;
  durationMinutes: LessonDurationMinutes;
}): Promise<AvailabilityResponsePayload> {
  try {
    const res = await fetch(
      `/api/schedule/availability?weekOffset=${encodeURIComponent(String(params.weekOffset))}&duration=${encodeURIComponent(String(params.durationMinutes))}&_t=${Date.now()}`,
      { cache: 'no-store' }
    );
    if (!res.ok) {
      return {
        ok: false,
        syncStatus: 'error',
        lastSyncedAt: null,
        errorMessage: `Unable to verify Google Calendar availability (HTTP ${res.status}).`,
        timezone: 'Asia/Ho_Chi_Minh',
        settings: {
          startHour: DEFAULT_ADMIN_CALENDAR_SETTINGS.startHour,
          endHour: DEFAULT_ADMIN_CALENDAR_SETTINGS.endHour,
          unavailableDays: DEFAULT_ADMIN_CALENDAR_SETTINGS.unavailableDays,
          allowedDurations: DEFAULT_ADMIN_CALENDAR_SETTINGS.allowedDurations,
          minNoticeHours: DEFAULT_ADMIN_CALENDAR_SETTINGS.minNoticeHours,
        },
        weekDays: [],
        slots: [],
        busyBlocks: [],
      };
    }
    const data = (await res.json()) as AvailabilityResponsePayload;
    return data;
  } catch {
    return {
      ok: false,
      syncStatus: 'error',
      lastSyncedAt: null,
      errorMessage: 'Network error verifying Google Calendar availability.',
      timezone: 'Asia/Ho_Chi_Minh',
      settings: {
        startHour: DEFAULT_ADMIN_CALENDAR_SETTINGS.startHour,
        endHour: DEFAULT_ADMIN_CALENDAR_SETTINGS.endHour,
        unavailableDays: DEFAULT_ADMIN_CALENDAR_SETTINGS.unavailableDays,
        allowedDurations: DEFAULT_ADMIN_CALENDAR_SETTINGS.allowedDurations,
        minNoticeHours: DEFAULT_ADMIN_CALENDAR_SETTINGS.minNoticeHours,
      },
      weekDays: [],
      slots: [],
      busyBlocks: [],
    };
  }
}
