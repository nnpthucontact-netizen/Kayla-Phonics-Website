import {
  type AdminCalendarSettings,
  type CalendarBusyInterval,
  type CalendarSyncStatus,
  type GoogleCalendarEventRaw,
  type GoogleCalendarListEntry,
  type LessonDurationMinutes,
  mergeCalendarBusyIntervals,
} from './calendarAvailability.ts';
import { toVnIsoDateTime, VN_TIMEZONE } from './vnTime.ts';

export type FetchLike = typeof fetch;

export interface InMemoryOAuthTokenState {
  accessToken: string;
  expiresAtMs: number;
  email: string;
}

export interface ServerCalendarSyncOutput {
  syncStatus: CalendarSyncStatus;
  lastSyncedAt: string | null;
  errorMessage?: string;
  busyIntervals: CalendarBusyInterval[];
  eventsByCalendar: Record<string, GoogleCalendarEventRaw[]>;
}

const GOOGLE_CALENDAR_BASE = 'https://www.googleapis.com/calendar/v3';

export async function verifyGoogleAccessTokenInfo(
  accessToken: string,
  fetchImpl: FetchLike = fetch
): Promise<{ ok: boolean; email?: string; expiresInSec?: number; scopes?: string[]; error?: string }> {
  try {
    const res = await fetchImpl(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
      { signal: AbortSignal.timeout(7000) }
    );
    if (!res.ok) {
      return { ok: false, error: 'Google access token expired or invalid' };
    }
    const data = (await res.json()) as {
      email?: string;
      email_verified?: string | boolean;
      expires_in?: string | number;
      scope?: string;
    };
    const scopes = (data.scope || '').split(/\s+/).filter(Boolean);
    const expiresInSec = Number(data.expires_in || 3500);
    return {
      ok: true,
      email: data.email || '',
      expiresInSec: Number.isFinite(expiresInSec) ? expiresInSec : 3500,
      scopes,
    };
  } catch {
    return { ok: false, error: 'Unable to verify Google access token' };
  }
}

export async function verifyFirebaseIdTokenWithApiKey(
  idToken: string,
  firebaseWebApiKey: string,
  fetchImpl: FetchLike = fetch
): Promise<{ ok: boolean; uid?: string; email?: string; emailVerified?: boolean; error?: string }> {
  if (!idToken || !firebaseWebApiKey) {
    return { ok: false, error: 'Missing Firebase token or configuration' };
  }
  try {
    const res = await fetchImpl(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(7000),
      }
    );
    if (!res.ok) {
      return { ok: false, error: 'Invalid Firebase session token' };
    }
    const data = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user?.email) {
      return { ok: false, error: 'Unverified Firebase user' };
    }
    return {
      ok: true,
      uid: user.localId,
      email: user.email,
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return { ok: false, error: 'Unable to verify Firebase user' };
  }
}

export async function refreshGoogleTokenFromEnv(
  fetchImpl: FetchLike = fetch
): Promise<InMemoryOAuthTokenState | null> {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN?.trim();
  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  try {
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    });
    const res = await fetchImpl('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!json.access_token) return null;

    const info = await verifyGoogleAccessTokenInfo(json.access_token, fetchImpl);
    return {
      accessToken: json.access_token,
      expiresAtMs: Date.now() + Math.max(60, (json.expires_in ?? 3600) - 60) * 1000,
      email: info.email || process.env.ADMIN_EMAIL?.trim() || 'Connected Account',
    };
  } catch {
    return null;
  }
}

export function isDefaultIncludedCalendar(cal: GoogleCalendarListEntry): boolean {
  const id = (cal.id || '').toLowerCase();
  const summary = (cal.summary || '').toLowerCase();
  if (
    id.includes('#holiday@group.v.calendar.google.com') ||
    id.includes('#contacts@group.v.calendar.google.com') ||
    id.includes('#weeknum@group.v.calendar.google.com') ||
    id.includes('addressbook#contacts') ||
    id.includes('holiday@group.v.calendar.google.com')
  ) {
    return false;
  }
  if (summary === 'birthdays' || summary === 'holidays in vietnam') {
    return false;
  }
  return true;
}

export async function fetchGoogleCalendarList(
  accessToken: string,
  fetchImpl: FetchLike = fetch
): Promise<{
  ok: boolean;
  statusCode?: number;
  calendars: GoogleCalendarListEntry[];
  error?: string;
}> {
  try {
    const calendars: GoogleCalendarListEntry[] = [];
    let pageToken = '';
    for (let page = 0; page < 5; page++) {
      const url = new URL(`${GOOGLE_CALENDAR_BASE}/users/me/calendarList`);
      url.searchParams.set('minAccessRole', 'reader');
      url.searchParams.set('showDeleted', 'false');
      url.searchParams.set('showHidden', 'false');
      url.searchParams.set('maxResults', '250');
      if (pageToken) {
        url.searchParams.set('pageToken', pageToken);
      }

      const res = await fetchImpl(url.toString(), {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(8000),
      });
      if (res.status === 401 || res.status === 403) {
        return { ok: false, statusCode: res.status, calendars: [], error: 'Google Calendar authorization expired' };
      }
      if (!res.ok) {
        return { ok: false, statusCode: res.status, calendars: [], error: `Google CalendarList HTTP ${res.status}` };
      }
      const json = (await res.json()) as {
        items?: GoogleCalendarListEntry[];
        nextPageToken?: string;
      };
      if (Array.isArray(json.items)) {
        for (const c of json.items) {
          calendars.push({
            id: c.id,
            summary: c.summary || c.id,
            primary: Boolean(c.primary),
            accessRole: c.accessRole,
            backgroundColor: c.backgroundColor,
            timeZone: c.timeZone,
          });
        }
      }
      if (!json.nextPageToken) break;
      pageToken = json.nextPageToken;
    }
    return { ok: true, calendars };
  } catch {
    return { ok: false, calendars: [], error: 'Network error loading Google Calendar list' };
  }
}

/**
 * Directly queries Google Calendar `events.list` (`singleEvents=true`, `timeZone=Asia/Ho_Chi_Minh`)
 * for the exact `timeMin`–`timeMax` window of the viewed week across ALL selected calendars.
 * Only queries `/freeBusy` as a fallback if a shared calendar is strictly `freeBusyReader`-only (403/404 on events.list),
 * guaranteeing zero coalesced `freeBusy` + `events.list` duplicate overlaps.
 */
export async function syncSelectedGoogleCalendars(params: {
  accessToken: string;
  selectedCalendarIds: string[];
  timeMinIso: string;
  timeMaxIso: string;
  treatTentativeAsBusy: boolean;
  excludeGoogleEventId?: string;
  fetchImpl?: FetchLike;
}): Promise<ServerCalendarSyncOutput> {
  const fetchImpl = params.fetchImpl ?? fetch;
  const calendarIds =
    params.selectedCalendarIds.length > 0 ? params.selectedCalendarIds : ['primary'];

  try {
    const eventsByCalendar: Record<string, GoogleCalendarEventRaw[]> = {};
    const fallbackFreeBusyIds: string[] = [];

    const eventsResults = await Promise.all(
      calendarIds.map(async (calId) => {
        const collected: GoogleCalendarEventRaw[] = [];
        let pageToken = '';
        for (let page = 0; page < 5; page++) {
          const url = new URL(`${GOOGLE_CALENDAR_BASE}/calendars/${encodeURIComponent(calId)}/events`);
          url.searchParams.set('singleEvents', 'true');
          url.searchParams.set('orderBy', 'startTime');
          url.searchParams.set('timeZone', VN_TIMEZONE);
          url.searchParams.set('timeMin', params.timeMinIso);
          url.searchParams.set('timeMax', params.timeMaxIso);
          url.searchParams.set('maxResults', '500');
          if (pageToken) {
            url.searchParams.set('pageToken', pageToken);
          }

          const evRes = await fetchImpl(url.toString(), {
            headers: {
              Authorization: `Bearer ${params.accessToken}`,
              'Cache-Control': 'no-cache',
            },
            signal: AbortSignal.timeout(9000),
          });
          if (!evRes.ok) {
            return { calId, status: evRes.status, items: collected, ok: false };
          }
          const evJson = (await evRes.json()) as {
            items?: GoogleCalendarEventRaw[];
            nextPageToken?: string;
          };
          if (Array.isArray(evJson.items)) {
            collected.push(...evJson.items);
          }
          if (!evJson.nextPageToken) break;
          pageToken = evJson.nextPageToken;
        }
        return { calId, status: 200, items: collected, ok: true };
      })
    );

    for (const res of eventsResults) {
      if (res.status === 401) {
        return {
          syncStatus: 'expired',
          lastSyncedAt: null,
          errorMessage: 'Google Calendar authorization expired. Please reconnect.',
          busyIntervals: [],
          eventsByCalendar: {},
        };
      }
      if (!res.ok) {
        if (res.status === 403 || res.status === 404) {
          fallbackFreeBusyIds.push(res.calId);
          continue;
        }
        return {
          syncStatus: 'error',
          lastSyncedAt: null,
          errorMessage: `Google Calendar Events API error (${res.status}) on "${res.calId}".`,
          busyIntervals: [],
          eventsByCalendar: {},
        };
      }
      eventsByCalendar[res.calId] = res.items;
    }

    let freeBusyCalendars: Record<
      string,
      { busy?: Array<{ start: string; end: string }>; errors?: Array<{ domain?: string; reason?: string }> }
    > = {};

    if (fallbackFreeBusyIds.length > 0) {
      const freeBusyRes = await fetchImpl(`${GOOGLE_CALENDAR_BASE}/freeBusy`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          timeMin: params.timeMinIso,
          timeMax: params.timeMaxIso,
          timeZone: VN_TIMEZONE,
          items: fallbackFreeBusyIds.map((id) => ({ id })),
        }),
        signal: AbortSignal.timeout(9000),
      });

      if (freeBusyRes.status === 401) {
        return {
          syncStatus: 'expired',
          lastSyncedAt: null,
          errorMessage: 'Google Calendar authorization expired. Please reconnect.',
          busyIntervals: [],
          eventsByCalendar: {},
        };
      }
      if (!freeBusyRes.ok) {
        return {
          syncStatus: 'error',
          lastSyncedAt: null,
          errorMessage: `Google Calendar FreeBusy API error (${freeBusyRes.status}).`,
          busyIntervals: [],
          eventsByCalendar: {},
        };
      }
      const fbJson = (await freeBusyRes.json()) as {
        calendars?: typeof freeBusyCalendars;
      };
      freeBusyCalendars = fbJson.calendars ?? {};
    }

    const busyIntervals = mergeCalendarBusyIntervals({
      freeBusyCalendars,
      eventsByCalendar,
      treatTentativeAsBusy: params.treatTentativeAsBusy,
      excludeGoogleEventId: params.excludeGoogleEventId,
    });

    return {
      syncStatus: 'connected',
      lastSyncedAt: new Date().toISOString(),
      busyIntervals,
      eventsByCalendar,
    };
  } catch (err) {
    return {
      syncStatus: 'error',
      lastSyncedAt: null,
      errorMessage: err instanceof Error ? err.message : 'Google Calendar synchronization failed.',
      busyIntervals: [],
      eventsByCalendar: {},
    };
  }
}

export async function createGoogleCalendarBookingEvent(params: {
  accessToken: string;
  calendarId: string;
  bookingId: string;
  slotId: string;
  isoDate: string;
  startMinutes: number;
  durationMinutes: LessonDurationMinutes;
  childName: string;
  parentName: string;
  parentEmail: string;
  parentContact: string;
  locationLabel: string;
  pathways: string[];
  englishLevel?: string;
  goal?: string;
  fetchImpl?: FetchLike;
}): Promise<{ ok: boolean; eventId?: string; statusCode?: number; error?: string }> {
  const fetchImpl = params.fetchImpl ?? fetch;
  const endMinutes = params.startMinutes + params.durationMinutes;

  const descriptionLines = [
    `Kayla Phonics Booking ID: ${params.bookingId}`,
    `Status: Pending Teacher Confirmation`,
    `Parent: ${params.parentName}`,
    `Parent Email: ${params.parentEmail || 'N/A'}`,
    `Contact: ${params.parentContact}`,
    `Student: ${params.childName}`,
    `Location / Format: ${params.locationLabel}`,
    `Program(s): ${params.pathways.join(', ') || 'Trial Lesson'}`,
    params.englishLevel ? `English Level: ${params.englishLevel}` : '',
    params.goal ? `Notes: ${params.goal}` : '',
  ].filter(Boolean);

  try {
    const res = await fetchImpl(
      `${GOOGLE_CALENDAR_BASE}/calendars/${encodeURIComponent(params.calendarId)}/events`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: `[Pending Trial] ${params.childName} · ${params.locationLabel}`,
          location: params.locationLabel,
          description: descriptionLines.join('\n'),
          status: 'tentative',
          transparency: 'opaque',
          start: {
            dateTime: toVnIsoDateTime(params.isoDate, params.startMinutes),
            timeZone: VN_TIMEZONE,
          },
          end: {
            dateTime: toVnIsoDateTime(params.isoDate, endMinutes),
            timeZone: VN_TIMEZONE,
          },
          extendedProperties: {
            private: {
              kaylaBookingId: params.bookingId,
              kaylaSlotId: params.slotId,
              kaylaStatus: 'pending',
            },
          },
        }),
        signal: AbortSignal.timeout(9000),
      }
    );

    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        error: `Google Calendar event creation failed (${res.status})`,
      };
    }
    const created = (await res.json()) as { id?: string };
    return { ok: true, eventId: created.id };
  } catch {
    return { ok: false, error: 'Network error creating Google Calendar event' };
  }
}

export async function confirmGoogleCalendarBookingEvent(params: {
  accessToken: string;
  calendarId: string;
  eventId: string;
  bookingId: string;
  childName: string;
  locationLabel: string;
  fetchImpl?: FetchLike;
}): Promise<{ ok: boolean; error?: string }> {
  const fetchImpl = params.fetchImpl ?? fetch;
  try {
    const res = await fetchImpl(
      `${GOOGLE_CALENDAR_BASE}/calendars/${encodeURIComponent(params.calendarId)}/events/${encodeURIComponent(params.eventId)}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: `[Confirmed Trial] ${params.childName} · ${params.locationLabel}`,
          status: 'confirmed',
          transparency: 'opaque',
          extendedProperties: {
            private: {
              kaylaBookingId: params.bookingId,
              kaylaStatus: 'trial',
            },
          },
        }),
        signal: AbortSignal.timeout(8000),
      }
    );
    return res.ok ? { ok: true } : { ok: false, error: `Patch HTTP ${res.status}` };
  } catch {
    return { ok: false, error: 'Network error confirming Google Calendar event' };
  }
}

export async function rescheduleGoogleCalendarBookingEvent(params: {
  accessToken: string;
  calendarId: string;
  eventId: string;
  isoDate: string;
  startMinutes: number;
  durationMinutes: LessonDurationMinutes;
  fetchImpl?: FetchLike;
}): Promise<{ ok: boolean; error?: string }> {
  const fetchImpl = params.fetchImpl ?? fetch;
  const endMinutes = params.startMinutes + params.durationMinutes;
  try {
    const res = await fetchImpl(
      `${GOOGLE_CALENDAR_BASE}/calendars/${encodeURIComponent(params.calendarId)}/events/${encodeURIComponent(params.eventId)}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          start: {
            dateTime: toVnIsoDateTime(params.isoDate, params.startMinutes),
            timeZone: VN_TIMEZONE,
          },
          end: {
            dateTime: toVnIsoDateTime(params.isoDate, endMinutes),
            timeZone: VN_TIMEZONE,
          },
        }),
        signal: AbortSignal.timeout(8000),
      }
    );
    return res.ok ? { ok: true } : { ok: false, error: `Reschedule HTTP ${res.status}` };
  } catch {
    return { ok: false, error: 'Network error rescheduling Google Calendar event' };
  }
}

/**
 * Safely cancels ONLY a website-created booking event (`extendedProperties.private.kaylaBookingId` check),
 * guaranteeing unrelated personal/teaching Google Calendar events are never deleted.
 */
export async function cancelGoogleCalendarBookingEvent(params: {
  accessToken: string;
  calendarId: string;
  eventId: string;
  expectedBookingId: string;
  fetchImpl?: FetchLike;
}): Promise<{ ok: boolean; error?: string }> {
  const fetchImpl = params.fetchImpl ?? fetch;
  const eventUrl = `${GOOGLE_CALENDAR_BASE}/calendars/${encodeURIComponent(params.calendarId)}/events/${encodeURIComponent(params.eventId)}`;
  try {
    const getRes = await fetchImpl(eventUrl, {
      headers: { Authorization: `Bearer ${params.accessToken}` },
      signal: AbortSignal.timeout(7000),
    });
    if (getRes.status === 404 || getRes.status === 410) {
      return { ok: true };
    }
    if (!getRes.ok) {
      return { ok: false, error: `Event lookup HTTP ${getRes.status}` };
    }
    const existing = (await getRes.json()) as GoogleCalendarEventRaw;
    const ownerTag = existing.extendedProperties?.private?.kaylaBookingId;
    if (ownerTag !== params.expectedBookingId) {
      return {
        ok: false,
        error: 'Safety guard: Refusing to delete an unrelated Google Calendar event.',
      };
    }

    const delRes = await fetchImpl(eventUrl, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${params.accessToken}` },
      signal: AbortSignal.timeout(7000),
    });
    return delRes.ok || delRes.status === 404 || delRes.status === 410
      ? { ok: true }
      : { ok: false, error: `Delete HTTP ${delRes.status}` };
  } catch {
    return { ok: false, error: 'Network error cancelling Google Calendar event' };
  }
}
