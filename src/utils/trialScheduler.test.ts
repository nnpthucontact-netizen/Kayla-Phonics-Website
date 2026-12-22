import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../server';
import {
  computePublicBusyBlocksForWeek,
  computeWeeklyAvailabilityGrid,
  DEFAULT_ADMIN_CALENDAR_SETTINGS,
  GoogleCalendarEventRaw,
  intervalsOverlap,
  mergeCalendarBusyIntervals,
} from './calendarAvailability';
import { getTodayVnIsoDate, getWeekDaysVn, vnDateTimeToUtcMs, VN_OFFSET } from './vnTime';
import { buildRegistrationEmailParams, buildRegistrationMailtoHref, KAYLA_RECIPIENT_EMAIL } from './emailjsConfig';
import { buildEnglishTeacherRegistrationEmail, buildParentConfirmationEmail } from './emailTranslation';
import { validateExtendedReceptionForm } from './enrollment';

interface MockGoogleCalendarStore {
  failMode: 'none' | '500' | '401' | 'network';
  calendars: Array<{ id: string; summary: string; primary?: boolean; accessRole?: string }>;
  eventsByCalendar: Record<string, GoogleCalendarEventRaw[]>;
  createdRequests: Array<{ calendarId: string; body: Record<string, unknown> }>;
  patchedRequests: Array<{ calendarId: string; eventId: string; body: Record<string, unknown> }>;
  deletedRequests: Array<{ calendarId: string; eventId: string }>;
}

function createMockGoogleFetch(store: MockGoogleCalendarStore): typeof fetch {
  let seq = 100;
  return (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const method = (init?.method || 'GET').toUpperCase();

    if (store.failMode === 'network') {
      throw new Error('Simulated Google Calendar network outage');
    }
    if (urlStr.includes('/oauth2/v3/tokeninfo')) {
      return new Response(
        JSON.stringify({
          email: 'nnpthu.contact@gmail.com',
          email_verified: true,
          expires_in: 3600,
          scope:
            'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy https://www.googleapis.com/auth/calendar.calendarlist.readonly',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (store.failMode === '401') {
      return new Response(JSON.stringify({ error: { code: 401, message: 'Invalid Credentials' } }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (store.failMode === '500') {
      return new Response(JSON.stringify({ error: { code: 500, message: 'Backend Error' } }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (urlStr.includes('/calendar/v3/users/me/calendarList')) {
      return new Response(JSON.stringify({ items: store.calendars }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (urlStr.includes('/calendar/v3/freeBusy') && method === 'POST') {
      const reqBody = JSON.parse(String(init?.body || '{}')) as { items?: Array<{ id: string }> };
      const calendarsResp: Record<string, { busy: Array<{ start: string; end: string }> }> = {};
      for (const item of reqBody.items ?? []) {
        const calEvents = store.eventsByCalendar[item.id] ?? [];
        const busy: Array<{ start: string; end: string }> = [];
        for (const ev of calEvents) {
          if (ev.status === 'cancelled' || ev.transparency === 'transparent') continue;
          if (ev.eventType === 'workingLocation' || ev.eventType === 'birthday') continue;
          if (ev.start?.dateTime && ev.end?.dateTime) {
            busy.push({ start: ev.start.dateTime, end: ev.end.dateTime });
          } else if (
            ev.start?.date &&
            ev.end?.date &&
            (ev.transparency === 'opaque' || ev.eventType === 'outOfOffice')
          ) {
            busy.push({
              start: `${ev.start.date}T00:00:00${VN_OFFSET}`,
              end: `${ev.end.date}T00:00:00${VN_OFFSET}`,
            });
          }
        }
        calendarsResp[item.id] = { busy };
      }
      return new Response(JSON.stringify({ calendars: calendarsResp }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const eventsMatch = /\/calendar\/v3\/calendars\/([^/]+)\/events(?:\/([^/?]+))?/.exec(urlStr);
    if (eventsMatch) {
      const calId = decodeURIComponent(eventsMatch[1]);
      const eventId = eventsMatch[2] ? decodeURIComponent(eventsMatch[2]) : '';
      const list = (store.eventsByCalendar[calId] ??= []);

      if (method === 'GET' && !eventId) {
        const parsedUrl = new URL(urlStr, 'http://localhost');
        const tMin = parsedUrl.searchParams.get('timeMin');
        const tMax = parsedUrl.searchParams.get('timeMax');
        const minMs = tMin ? Date.parse(tMin) : null;
        const maxMs = tMax ? Date.parse(tMax) : null;
        const filtered = list.filter((ev) => {
          if (minMs === null || maxMs === null) return true;
          const evStart = ev.start?.dateTime
            ? Date.parse(ev.start.dateTime)
            : ev.start?.date
              ? Date.parse(`${ev.start.date}T00:00:00${VN_OFFSET}`)
              : 0;
          const evEnd = ev.end?.dateTime
            ? Date.parse(ev.end.dateTime)
            : ev.end?.date
              ? Date.parse(`${ev.end.date}T00:00:00${VN_OFFSET}`)
              : evStart;
          return evStart < maxMs && evEnd > minMs;
        });
        return new Response(JSON.stringify({ items: filtered }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'GET' && eventId) {
        const found = list.find((e) => e.id === eventId);
        if (!found) {
          return new Response(JSON.stringify({ error: { code: 404 } }), { status: 404 });
        }
        return new Response(JSON.stringify(found), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'POST' && !eventId) {
        const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
        seq += 1;
        const newId = `gcal_ev_${seq}`;
        const created: GoogleCalendarEventRaw = {
          id: newId,
          status: (body.status as GoogleCalendarEventRaw['status']) ?? 'tentative',
          transparency: 'opaque',
          summary: String(body.summary || ''),
          location: typeof body.location === 'string' ? body.location : undefined,
          description: typeof body.description === 'string' ? body.description : undefined,
          start: body.start as GoogleCalendarEventRaw['start'],
          end: body.end as GoogleCalendarEventRaw['end'],
          extendedProperties: body.extendedProperties as GoogleCalendarEventRaw['extendedProperties'],
        };
        list.push(created);
        store.createdRequests.push({ calendarId: calId, body });
        return new Response(JSON.stringify(created), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'PATCH' && eventId) {
        const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
        const idx = list.findIndex((e) => e.id === eventId);
        if (idx === -1) return new Response(JSON.stringify({ error: { code: 404 } }), { status: 404 });
        const cur = list[idx];
        list[idx] = {
          ...cur,
          summary: typeof body.summary === 'string' ? body.summary : cur.summary,
          status: (body.status as GoogleCalendarEventRaw['status']) ?? cur.status,
          start: (body.start as GoogleCalendarEventRaw['start']) ?? cur.start,
          end: (body.end as GoogleCalendarEventRaw['end']) ?? cur.end,
          extendedProperties:
            (body.extendedProperties as GoogleCalendarEventRaw['extendedProperties']) ??
            cur.extendedProperties,
        };
        store.patchedRequests.push({ calendarId: calId, eventId, body });
        return new Response(JSON.stringify(list[idx]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'DELETE' && eventId) {
        const idx = list.findIndex((e) => e.id === eventId);
        if (idx === -1) return new Response(null, { status: 404 });
        list.splice(idx, 1);
        store.deletedRequests.push({ calendarId: calId, eventId });
        return new Response(null, { status: 204 });
      }
    }

    return new Response(JSON.stringify({ error: 'Unexpected mock fetch URL: ' + urlStr }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;
}

async function startTestServer(store: MockGoogleCalendarStore, connected = true) {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kayla-gcal-test-'));
  const prevAdminToken = process.env.ADMIN_ACCESS_TOKEN;
  process.env.ADMIN_ACCESS_TOKEN = 'test-admin-secret-token';

  const app = createApp({
    dataDir: tmpDir,
    fetchImpl: createMockGoogleFetch(store),
    initialOAuthToken: connected
      ? {
          accessToken: 'mock-oauth-access-token',
          expiresAtMs: Date.now() + 3600_000,
          email: 'nnpthu.contact@gmail.com',
        }
      : null,
  });

  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    tmpDir,
    cleanup: async () => {
      if (prevAdminToken === undefined) {
        delete process.env.ADMIN_ACCESS_TOKEN;
      } else {
        process.env.ADMIN_ACCESS_TOKEN = prevAdminToken;
      }
      await new Promise<void>((resolve) => server.close(() => resolve()));
      await fs.rm(tmpDir, { recursive: true, force: true });
    },
  };
}

test('Interval overlap math & multi-duration grid enforce 06:00–23:00 Asia/Ho_Chi_Minh rules (TESTS 1, 2, 8, 9)', () => {
  assert.equal(intervalsOverlap(100, 200, 200, 300), false); // adjacent intervals do NOT conflict
  assert.equal(intervalsOverlap(100, 201, 200, 300), true);

  // Pick a fixed future-safe Sunday week in Dec 2099
  const weekDays = getWeekDaysVn(new Date('2099-12-15T05:00:00Z'), 0, ['sat']);
  assert.equal(weekDays.length, 6);
  assert.equal(weekDays[0].dayKey, 'sun');
  assert.equal(weekDays.some((d) => d.dayKey === 'sat'), false);

  const sunIso = weekDays[0].isoDate;
  const monIso = weekDays[1].isoDate;
  const tueIso = weekDays[2].isoDate;

  const busyIntervals = mergeCalendarBusyIntervals({
    treatTentativeAsBusy: true,
    eventsByCalendar: {
      primary: [
        // 15:00-16:30 Private class -> must overlap BOTH 15:00-16:00 and 16:00-17:00
        {
          id: 'ev-sun-1500',
          status: 'confirmed',
          summary: 'Student A - District 9 - Room 1205',
          description: 'Private phone 0901234567 & address details',
          start: { dateTime: `${sunIso}T15:00:00+07:00` },
          end: { dateTime: `${sunIso}T16:30:00+07:00` },
        },
        // 09:30-10:30 Event -> must overlap BOTH 09:00-10:00 and 10:00-11:00
        {
          id: 'ev-mon-0930',
          status: 'confirmed',
          summary: 'Private Dentist Appointment',
          start: { dateTime: `${monIso}T09:30:00+07:00` },
          end: { dateTime: `${monIso}T10:30:00+07:00` },
        },
        // Transparent ("Free") event -> must NOT block
        {
          id: 'ev-free',
          status: 'confirmed',
          transparency: 'transparent',
          summary: 'FYI Reminder',
          start: { dateTime: `${tueIso}T10:00:00+07:00` },
          end: { dateTime: `${tueIso}T11:00:00+07:00` },
        },
        // Cancelled event -> must NOT block
        {
          id: 'ev-cancelled',
          status: 'cancelled',
          summary: 'Old cancelled session',
          start: { dateTime: `${tueIso}T11:00:00+07:00` },
          end: { dateTime: `${tueIso}T12:00:00+07:00` },
        },
      ],
      'annateca@example.com': [
        // Secondary teaching calendar event -> must block Thu 18:00-20:00
        {
          id: 'ev-sec-1800',
          status: 'tentative',
          summary: 'Annateca Secret Student Class',
          start: { dateTime: `${tueIso}T18:00:00+07:00` },
          end: { dateTime: `${tueIso}T19:30:00+07:00` },
        },
      ],
    },
  });

  // 60m duration check
  const grid60 = computeWeeklyAvailabilityGrid({
    weekDays,
    durationMinutes: 60,
    settings: DEFAULT_ADMIN_CALENDAR_SETTINGS,
    busyIntervals,
    persistedLocks: [],
    syncVerified: true,
    nowMs: Date.parse('2099-12-01T00:00:00Z'),
  });

  const cell = (isoDate: string, startHHMM: string, grid = grid60) =>
    grid.find((s) => s.isoDate === isoDate && s.startHHMM === startHHMM)!;

  // Sun 15:00-16:30 blocks 15:00 and 16:00, leaves 14:00 & 17:00 open (TEST 1 & 2)
  assert.equal(cell(sunIso, '14:00').status, 'available');
  assert.equal(cell(sunIso, '15:00').selectable, false);
  assert.equal(cell(sunIso, '16:00').selectable, false);
  assert.equal(cell(sunIso, '17:00').status, 'available');

  // Mon 09:30-10:30 blocks BOTH 09:00 and 10:00 (TEST 1)
  assert.equal(cell(monIso, '09:00').selectable, false);
  assert.equal(cell(monIso, '10:00').selectable, false);
  assert.equal(cell(monIso, '11:00').status, 'available');

  // Transparent & cancelled events remain available
  assert.equal(cell(tueIso, '10:00').status, 'available');
  assert.equal(cell(tueIso, '11:00').status, 'available');

  // Secondary calendar tentative event blocks 18:00 & 19:00
  assert.equal(cell(tueIso, '18:00').selectable, false);
  assert.equal(cell(tueIso, '19:00').selectable, false);

  // Boundaries 06:00-23:00 (TEST 9): 22:00 available for 60m, unavailable for 90m/120m; 14:00 unavailable for 90m because 14:00+90=15:30 overlaps 15:00-16:30!
  assert.equal(cell(sunIso, '06:00').status, 'available');
  assert.equal(cell(sunIso, '22:00').status, 'available');

  const grid90 = computeWeeklyAvailabilityGrid({
    weekDays,
    durationMinutes: 90,
    settings: DEFAULT_ADMIN_CALENDAR_SETTINGS,
    busyIntervals,
    persistedLocks: [],
    syncVerified: true,
    nowMs: Date.parse('2099-12-01T00:00:00Z'),
  });
  assert.equal(cell(sunIso, '14:00', grid90).selectable, false); // 14:00-15:30 overlaps 15:00-16:30!
  assert.equal(cell(sunIso, '13:00', grid90).status, 'available'); // 13:00-14:30 clear
  assert.equal(cell(sunIso, '22:00', grid90).selectable, false); // exceeds 23:00 end hour

  // Strict Parent Privacy check (TEST 8)
  const serialized = JSON.stringify(grid60);
  for (const pii of [
    'Student A',
    'Room 1205',
    '0901234567',
    'Private Dentist',
    'Annateca Secret Student Class',
  ]) {
    assert.equal(serialized.includes(pii), false, `Found leaked PII: ${pii}`);
  }
});

test('End-to-end two-way Google Calendar server sync, double-booking guard, confirm/reschedule/cancel & fail-closed behavior (TESTS 3–10)', async (t) => {
  // Choose weekOffset +2 so all days are cleanly in the future regardless of wall-clock
  const targetWeek = getWeekDaysVn(new Date(), 2, ['sat']);
  const sunIso = targetWeek[0].isoDate;
  const monIso = targetWeek[1].isoDate;
  const tueIso = targetWeek[2].isoDate;

  const store: MockGoogleCalendarStore = {
    failMode: 'none',
    calendars: [
      { id: 'primary', summary: 'Kayla Primary', primary: true, accessRole: 'owner' },
      { id: 'coremath@example.com', summary: 'Coremath Writing', accessRole: 'writer' },
    ],
    eventsByCalendar: {
      primary: [
        {
          id: 'existing_1',
          status: 'confirmed',
          summary: 'Private Student B - Secret Info',
          description: 'Confidential parent notes',
          start: { dateTime: `${sunIso}T15:00:00+07:00` },
          end: { dateTime: `${sunIso}T16:30:00+07:00` },
        },
        {
          id: 'unrelated_personal_event',
          status: 'confirmed',
          summary: 'Personal Family Dinner',
          start: { dateTime: `${tueIso}T20:00:00+07:00` },
          end: { dateTime: `${tueIso}T21:30:00+07:00` },
        },
      ],
      'coremath@example.com': [
        {
          id: 'secondary_1',
          status: 'confirmed',
          summary: 'Coremath Secret Class',
          start: { dateTime: `${monIso}T10:00:00+07:00` },
          end: { dateTime: `${monIso}T11:00:00+07:00` },
        },
      ],
    },
    createdRequests: [],
    patchedRequests: [],
    deletedRequests: [],
  };

  const env = await startTestServer(store, true);
  t.after(env.cleanup);

  // Admin includes BOTH calendars
  const settingsRes = await fetch(`${env.baseUrl}/api/calendar/admin/settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-admin-secret-token',
    },
    body: JSON.stringify({
      selectedCalendarIds: ['primary', 'coremath@example.com'],
      targetBookingCalendarId: 'primary',
    }),
  });
  assert.equal(settingsRes.status, 200);

  // Public availability check (TESTS 1, 2, 8)
  const availRes1 = await fetch(`${env.baseUrl}/api/schedule/availability?weekOffset=2&duration=60`);
  assert.equal(availRes1.status, 200);
  const availBody1 = (await availRes1.json()) as {
    syncStatus: string;
    slots: Array<{ isoDate: string; startHHMM: string; slotId: string; status: string; selectable: boolean }>;
  };
  assert.equal(availBody1.syncStatus, 'connected');
  assert.equal(JSON.stringify(availBody1).includes('Secret Info'), false);
  assert.equal(JSON.stringify(availBody1).includes('Confidential'), false);
  assert.equal(JSON.stringify(availBody1).includes('Coremath Secret Class'), false);

  const sun15 = availBody1.slots.find((s) => s.isoDate === sunIso && s.startHHMM === '15:00')!;
  const mon10 = availBody1.slots.find((s) => s.isoDate === monIso && s.startHHMM === '10:00')!;
  const tue09 = availBody1.slots.find((s) => s.isoDate === tueIso && s.startHHMM === '09:00')!;
  assert.equal(sun15.selectable, false); // blocked by primary
  assert.equal(mon10.selectable, false); // blocked by secondary calendar!
  assert.equal(tue09.status, 'available');
  assert.equal(tue09.selectable, true);

  // TEST 3 & 4: Move secondary event from Mon 10:00 to Mon 13:00 -> Mon 10:00 opens, Mon 13:00 blocks!
  store.eventsByCalendar['coremath@example.com'][0].start = { dateTime: `${monIso}T13:00:00+07:00` };
  store.eventsByCalendar['coremath@example.com'][0].end = { dateTime: `${monIso}T14:00:00+07:00` };

  const availRes2 = await fetch(`${env.baseUrl}/api/schedule/availability?weekOffset=2&duration=60`);
  const availBody2 = (await availRes2.json()) as typeof availBody1;
  assert.equal(availBody2.slots.find((s) => s.isoDate === monIso && s.startHHMM === '10:00')!.status, 'available');
  assert.equal(availBody2.slots.find((s) => s.isoDate === monIso && s.startHHMM === '13:00')!.selectable, false);

  // TEST 5a: Booking an overlapping busy slot MUST fail with 409 Conflict
  const conflictBooking = await fetch(`${env.baseUrl}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      planId: 'great-writing-assessment',
      parentName: 'Chị Hương',
      parentEmail: 'huong@example.com',
      childName: 'Minh Anh',
      parentContact: '0909123456',
      preferredFormat: 'Quận 9 (ưu tiên)',
      preferredSchedule: 'Linh hoạt',
      selectedAreas: ['Quận 9 (ưu tiên)'],
      selectedTrialSlotIds: [`${sunIso}|15:00|60`],
      selectedTrialSlots: [`Sun · 15:00–16:00`],
      goal: 'Writing trial',
      lang: 'vi',
    }),
  });
  assert.equal(conflictBooking.status, 409);

  // TEST 5b & 6: Two CONCURRENT booking requests for the SAME free slot (Tue 09:00 60m)
  // -> 1st succeeds (201) & writes Google Calendar event with +07:00; 2nd fails (409)!
  const payloadFor = (name: string) => ({
    planId: 'great-writing-assessment',
    parentName: name,
    parentEmail: `${name.toLowerCase()}@example.com`,
    childName: `Kid ${name}`,
    parentContact: '0901112233',
    preferredFormat: 'Học Online (Online)',
    preferredSchedule: 'Tue 09:00',
    selectedAreas: ['Học Online (Online)'],
    selectedTrialSlotIds: [`${tueIso}|09:00|60`],
    selectedTrialSlots: [`Tue · 09:00–10:00 (60m)`],
    goal: 'Essay practice',
    lang: 'vi',
  });

  const [raceA, raceB] = await Promise.all([
    fetch(`${env.baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadFor('ParentA')),
    }),
    fetch(`${env.baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadFor('ParentB')),
    }),
  ]);

  const statuses = [raceA.status, raceB.status].sort();
  assert.deepEqual(statuses, [201, 409]);

  const winnerRes = raceA.status === 201 ? raceA : raceB;
  const winnerJson = (await winnerRes.json()) as {
    createdBookings: Array<{ id: string; googleEventId: string; status: string }>;
  };
  assert.equal(winnerJson.createdBookings.length, 1);
  const createdBooking = winnerJson.createdBookings[0];
  assert.ok(createdBooking.googleEventId);
  assert.equal(store.createdRequests.length, 1);

  const gcalBody = store.createdRequests[0].body as {
    start: { dateTime: string; timeZone: string };
    end: { dateTime: string; timeZone: string };
    extendedProperties: { private: { kaylaBookingId: string } };
  };
  assert.equal(gcalBody.start.dateTime, `${tueIso}T09:00:00+07:00`);
  assert.equal(gcalBody.end.dateTime, `${tueIso}T10:00:00+07:00`);
  assert.equal(gcalBody.start.timeZone, 'Asia/Ho_Chi_Minh');
  assert.equal(gcalBody.extendedProperties.private.kaylaBookingId, createdBooking.id);

  // TEST 7a: Confirm booking -> patches Google Calendar to confirmed
  const confirmRes = await fetch(
    `${env.baseUrl}/api/admin/bookings/${encodeURIComponent(createdBooking.id)}/confirm`,
    { method: 'POST', headers: { Authorization: 'Bearer test-admin-secret-token' } }
  );
  assert.equal(confirmRes.status, 200);
  assert.equal(store.patchedRequests.length, 1);

  // TEST 7b: Reschedule booking to another open time (Tue 14:00, 90m) -> patches Google Calendar
  const reschedConflict = await fetch(
    `${env.baseUrl}/api/admin/bookings/${encodeURIComponent(createdBooking.id)}/reschedule`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-admin-secret-token',
      },
      body: JSON.stringify({ isoDate: sunIso, startHHMM: '15:00', durationMinutes: 60 }),
    }
  );
  assert.equal(reschedConflict.status, 409);

  const reschedOk = await fetch(
    `${env.baseUrl}/api/admin/bookings/${encodeURIComponent(createdBooking.id)}/reschedule`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-admin-secret-token',
      },
      body: JSON.stringify({ isoDate: tueIso, startHHMM: '14:00', durationMinutes: 90 }),
    }
  );
  assert.equal(reschedOk.status, 200);
  assert.equal(store.patchedRequests.length, 2);

  // TEST 7c: Cancel booking -> deletes website-owned Google Calendar event and re-opens slot
  const cancelRes = await fetch(
    `${env.baseUrl}/api/admin/bookings/${encodeURIComponent(createdBooking.id)}/cancel`,
    { method: 'POST', headers: { Authorization: 'Bearer test-admin-secret-token' } }
  );
  assert.equal(cancelRes.status, 200);
  assert.deepEqual(store.deletedRequests, [
    { calendarId: 'primary', eventId: createdBooking.googleEventId },
  ]);
  // Unrelated personal event MUST STILL EXIST untouched!
  assert.ok(
    store.eventsByCalendar.primary.some((ev) => ev.id === 'unrelated_personal_event')
  );

  // TEST 10: Fail-closed when Google Calendar returns 500 or 401
  store.failMode = '500';
  const errAvail = await fetch(`${env.baseUrl}/api/schedule/availability?weekOffset=2&duration=60`);
  const errBody = (await errAvail.json()) as typeof availBody1;
  assert.equal(errBody.syncStatus, 'error');
  assert.equal(errBody.slots.filter((s) => s.status === 'available').length, 0);
  assert.equal(errBody.slots.every((s) => !s.selectable), true);

  const errBook = await fetch(`${env.baseUrl}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payloadFor('FailClosedTest')),
  });
  assert.equal(errBook.status, 503);

  store.failMode = '401';
  const expiredAvail = await fetch(`${env.baseUrl}/api/schedule/availability?weekOffset=2&duration=60`);
  const expiredBody = (await expiredAvail.json()) as typeof availBody1;
  assert.equal(expiredBody.syncStatus, 'expired');
  assert.equal(expiredBody.slots.filter((s) => s.selectable).length, 0);
});

test('District 9 + Online translations contain NO Midtown Q7, and email/validation helpers remain intact', () => {
  const { subject, body } = buildEnglishTeacherRegistrationEmail({
    receiptId: 'reg_888',
    lang: 'vi',
    parentName: 'Chị Lan',
    parentEmail: 'chilan@example.com',
    parentContact: '0909123456',
    childName: 'Bé Bắp',
    childGender: 'Bé trai',
    childBirthYear: '2019',
    childNationality: 'Việt Nam',
    childSchool: 'Vinschool Grand Park',
    englishLevel: 'Giỏi · Đọc viết học thuật tốt (B1)',
    selectedAreas: ['Quận 9', 'Học Online'],
    selectedPathways: ['Great Writing by National Geographic (7 – 14 tuổi)'],
    selectedTrialSlots: ['Thứ 3 (15/12) · 15:00–16:00 (60m)'],
    goal: 'Focus on paragraph coherence',
  });

  assert.ok(subject.includes('New Trial Registration'));
  assert.ok(body.includes('Gender: Boy'));
  assert.ok(body.includes('Nationality: Việt Nam'));
  assert.ok(body.includes('Parent Email: chilan@example.com'));
  assert.ok(body.includes('B1 · Strong academic reading & structured writing'));
  assert.ok(body.includes('District 9'));
  assert.ok(body.includes('Online'));
  assert.equal(body.includes('Midtown Q7'), false);

  const params = buildRegistrationEmailParams({
    receiptId: 'reg_888',
    lang: 'ko',
    parentName: '김민수',
    parentEmail: 'minsu@example.com',
    parentContact: '0901234567',
    childName: '서준',
    childGender: '남아',
    childBirthYear: '2018',
    childNationality: 'South Korea',
    childSchool: 'KIS',
    englishLevel: '이중언어 / 원어민 수준 (Bilingual)',
    selectedAreas: ['온라인 (Online)'],
    selectedPathways: ['Great Writing'],
    selectedTrialSlots: ['화 (15/12) · 15:00–16:00 (60m)'],
    goal: 'Essay structure',
  });
  assert.equal(params.to_email, KAYLA_RECIPIENT_EMAIL);
  assert.equal(params.child_gender, 'Boy');
  assert.equal(params.english_level, 'Bilingual / Near-Native fluency');

  const mailtoHref = buildRegistrationMailtoHref({
    receiptId: 'reg_888',
    lang: 'vi',
    parentName: 'Chị Lan',
    parentEmail: 'chilan@example.com',
    parentContact: '0909123456',
    childName: 'Bé Bắp',
    childGender: 'Bé trai',
    childBirthYear: '2019',
    childNationality: 'Việt Nam',
    childSchool: 'Vinschool Grand Park',
    englishLevel: 'B1',
    selectedAreas: ['Quận 9'],
    selectedPathways: [],
    selectedTrialSlots: [],
    goal: '',
  });
  assert.ok(mailtoHref.startsWith(`mailto:${KAYLA_RECIPIENT_EMAIL}?subject=`));
  assert.ok(decodeURIComponent(mailtoHref).includes('Vinschool Grand Park'));

  const missingEmailErr = validateExtendedReceptionForm(
    { parentName: 'Chị Lan', parentEmail: '', parentContact: '0909123456' },
    'vi'
  );
  assert.ok(missingEmailErr.parentEmail);
  assert.deepEqual(
    validateExtendedReceptionForm(
      { parentName: 'Chị Lan', parentEmail: 'lan@example.com', parentContact: '0909123456' },
      'vi'
    ),
    {}
  );

  for (const lang of ['vi', 'en', 'ko', 'zh', 'ja'] as const) {
    const pendingMail = buildParentConfirmationEmail({
      lang,
      parentName: 'Parent',
      childName: 'Kid',
      locationLabel: 'District 9',
      slots: ['Tue 15:00'],
      phase: 'pending',
      receiptId: 'reg_1',
    });
    const confirmedMail = buildParentConfirmationEmail({
      lang,
      parentName: 'Parent',
      childName: 'Kid',
      locationLabel: 'District 9',
      slots: ['Tue 15:00'],
      phase: 'confirmed',
      receiptId: 'reg_1',
    });
    assert.ok(pendingMail.subject.length > 5 && pendingMail.body.includes('District 9'));
    assert.ok(confirmedMail.subject.length > 5 && confirmedMail.body.includes('District 9'));
  }
});

test('Exact Kayla real-day proportional blocks, Online Meet/Zoom/ClassIn vs Offline location, colorId preservation & zero duplicate adjacent blocks', () => {
  const refDate = new Date('2099-12-16T07:00:00Z'); // 14:00 VN on Wednesday 2099-12-16
  const weekDays = getWeekDaysVn(refDate, 0, ['sat']);
  const monIso = weekDays[1].isoDate;
  const tueIso = weekDays[2].isoDate;
  const wedIso = getTodayVnIsoDate(refDate); // 2099-12-16 (Wednesday)
  const thuIso = weekDays[4].isoDate;

  const busyIntervals = mergeCalendarBusyIntervals({
    treatTentativeAsBusy: true,
    // Even if Google FreeBusy coalesced Monday's 3 back-to-back classes into 16:40-20:10,
    // Events API (`eventsByCalendar`) MUST take precedence so ZERO duplicate giant red block appears!
    freeBusyCalendars: {
      primary: {
        busy: [
          { start: `${monIso}T16:40:00+07:00`, end: `${monIso}T20:10:00+07:00` },
        ],
      },
    },
    eventsByCalendar: {
      primary: [
        // Working location / Default all-day reminder MUST NOT block whole day!
        {
          id: 'work-loc',
          eventType: 'workingLocation',
          status: 'confirmed',
          summary: 'Ho Chi Minh City',
          start: { date: wedIso },
          end: { date: '2099-12-17' },
        },
        {
          id: 'allday-default',
          status: 'confirmed',
          summary: 'School Spirit Day (Free all-day)',
          start: { date: wedIso },
          end: { date: '2099-12-17' },
        },
        // Monday adjacent classes: 16:40-17:40, 17:40-19:10, 19:10-20:10 -> MUST emit 3 blocks, NOT 4!
        {
          id: 'mon-1640',
          status: 'confirmed',
          colorId: '5',
          summary: 'Bé Minh Khôi - 0901234567',
          location: 'Vista An Phú, 628C Võ Nguyên Giáp',
          start: { dateTime: `${monIso}T16:40:00+07:00` },
          end: { dateTime: `${monIso}T17:40:00+07:00` },
        },
        {
          id: 'mon-1740',
          status: 'confirmed',
          colorId: '5',
          summary: 'Coremath Writing - Bảo Ngọc',
          location: 'Midtown, Phú Mỹ Hưng',
          start: { dateTime: `${monIso}T17:40:00+07:00` },
          end: { dateTime: `${monIso}T19:10:00+07:00` },
        },
        {
          id: 'mon-1910',
          status: 'confirmed',
          summary: 'Lớp Online Zoom - Gia Hưng',
          description: 'Join link: https://us02web.zoom.us/j/123456789',
          start: { dateTime: `${monIso}T19:10:00+07:00` },
          end: { dateTime: `${monIso}T20:10:00+07:00` },
        },
        // 08:00-08:45 Trial earlier today (before 14:00 VN) -> Purple 'trial'
        {
          id: 'ev-0800-trial',
          status: 'confirmed',
          summary: 'Trial class - Student X',
          location: 'Quận 2',
          start: { dateTime: `${wedIso}T08:00:00+07:00` },
          end: { dateTime: `${wedIso}T08:45:00+07:00` },
        },
        // 15:25-16:25 Offline class with no colorId -> Default Red 'booked' + Offline location
        {
          id: 'ev-1525-offline',
          status: 'confirmed',
          summary: 'Petrol Phonics - Bé Nam - 0908887777',
          location: 'Vista An Phú',
          start: { dateTime: `${wedIso}T15:25:00+07:00` },
          end: { dateTime: `${wedIso}T16:25:00+07:00` },
        },
        // 19:20-20:20 Google colorId='7' (Peacock) -> preserves colorId='7'
        {
          id: 'ev-1920-peacock',
          status: 'tentative',
          colorId: '7',
          summary: 'Teacher Training - Private Note',
          location: 'Quận 2',
          start: { dateTime: `${wedIso}T19:20:00+07:00` },
          end: { dateTime: `${wedIso}T20:20:00+07:00` },
        },
      ],
      'coremath@example.com': [
        // 17:45-18:45 Online Meet -> isOnline: true
        {
          id: 'ev-1745-online',
          status: 'confirmed',
          colorId: '5',
          summary: 'Trung Writing - Coremath',
          hangoutLink: 'https://meet.google.com/abc-defg-hij',
          start: { dateTime: `${wedIso}T17:45:00+07:00` },
          end: { dateTime: `${wedIso}T18:45:00+07:00` },
        },
      ],
    },
  });

  const blocks = computePublicBusyBlocksForWeek({
    weekDays,
    settings: DEFAULT_ADMIN_CALENDAR_SETTINGS,
    busyIntervals,
    persistedLocks: [],
    syncVerified: true,
  });

  // Check Monday: EXACTLY 3 blocks (no coalesced 16:40-20:10 duplicate!)
  const monBlocks = blocks.filter((b) => b.isoDate === monIso);
  assert.equal(monBlocks.length, 3);
  assert.deepEqual(
    monBlocks.map((b) => `${b.startHHMM}-${b.endHHMM}:${b.status}:online=${Boolean(b.isOnline)}:${b.locationLabel || ''}`),
    [
      '16:40-17:40:booked:online=false:Phường An Phú, Quận 2',
      '17:40-19:10:booked:online=false:Phường Tân Phú, Quận 7',
      '19:10-20:10:booked:online=true:',
    ]
  );

  // Strict privacy: student names, phone numbers, and specific condo names NEVER appear in blocks!
  const serializedBlocks = JSON.stringify(blocks);
  for (const pii of [
    'Minh Khôi',
    'Bảo Ngọc',
    'Gia Hưng',
    'Student X',
    'Bé Nam',
    '0901234567',
    '0908887777',
    'Private Note',
    'Vista An Phú',
    'Midtown',
    'Phú Mỹ Hưng',
  ]) {
    assert.equal(serializedBlocks.includes(pii), false, `Leaked student PII or condo name: ${pii}`);
  }

  // Check Wednesday: 4 real timed sessions with exact colors & Online vs Offline
  const wedBlocks = blocks.filter((b) => b.isoDate === wedIso);
  assert.equal(wedBlocks.length, 4);
  assert.deepEqual(
    wedBlocks.map((b) => `${b.startHHMM}-${b.endHHMM}:${b.status}:${b.googleColorId || 'red'}:${Boolean(b.isOnline)}:${b.locationLabel || ''}`),
    [
      '08:00-08:45:trial:red:false:Quận 2',
      '15:25-16:25:booked:red:false:Phường An Phú, Quận 2',
      '17:45-18:45:booked:5:true:',
      '19:20-20:20:booked:7:false:Quận 2',
    ]
  );

  // Check Fixed Weekly Locks: ONLY Tue 18:30-23:00 and Thu 19:00-23:00 (with ZERO reason text)
  const tueFixed = blocks.find((b) => b.isoDate === tueIso && b.isFixedWeeklyLock);
  const thuFixed = blocks.find((b) => b.isoDate === thuIso && b.isFixedWeeklyLock);
  assert.ok(tueFixed);
  assert.equal(`${tueFixed.startHHMM}-${tueFixed.endHHMM}`, '18:30-23:00');
  assert.equal(tueFixed.status, 'booked');
  assert.ok(thuFixed);
  assert.equal(`${thuFixed.startHHMM}-${thuFixed.endHHMM}`, '19:00-23:00');
  assert.equal(thuFixed.status, 'booked');

  const grid60 = computeWeeklyAvailabilityGrid({
    weekDays,
    durationMinutes: 60,
    settings: DEFAULT_ADMIN_CALENDAR_SETTINGS,
    busyIntervals,
    persistedLocks: [],
    syncVerified: true,
    nowMs: refDate.getTime(),
  });

  const cell = (iso: string, hhmm: string) => grid60.find((c) => c.isoDate === iso && c.startHHMM === hhmm)!;
  // Earlier-today Wed 08:00 retains Purple trial color (selectable: false)
  assert.equal(cell(wedIso, '08:00').status, 'trial');
  assert.equal(cell(wedIso, '08:00').selectable, false);
  // True open gaps on Wed remain selectable white "available"
  assert.equal(cell(wedIso, '16:30').status, 'available');
  assert.equal(cell(wedIso, '16:30').selectable, true);
  assert.equal(cell(wedIso, '20:30').status, 'available');
  assert.equal(cell(wedIso, '20:30').selectable, true);
  assert.equal(cell(wedIso, '15:30').status, 'booked');
  assert.equal(cell(wedIso, '18:00').status, 'booked');
  assert.equal(cell(wedIso, '19:30').status, 'booked');

  // Check Tue/Thu fixed lock boundaries using a Monday-morning reference clock (Tue & Thu in the future)
  const gridWeekFuture = computeWeeklyAvailabilityGrid({
    weekDays,
    durationMinutes: 60,
    settings: DEFAULT_ADMIN_CALENDAR_SETTINGS,
    busyIntervals,
    persistedLocks: [],
    syncVerified: true,
    nowMs: vnDateTimeToUtcMs(monIso, 6 * 60),
  });
  const futureCell = (iso: string, hhmm: string) =>
    gridWeekFuture.find((c) => c.isoDate === iso && c.startHHMM === hhmm)!;

  // Tue: 17:30-18:30 open, 18:00-19:00 unavailable (overlaps 18:30), >= 18:30 locked
  assert.equal(futureCell(tueIso, '17:30').status, 'available');
  assert.equal(futureCell(tueIso, '17:30').selectable, true);
  assert.equal(futureCell(tueIso, '18:00').selectable, false);
  assert.equal(futureCell(tueIso, '18:30').status, 'booked');
  assert.equal(futureCell(tueIso, '18:30').selectable, false);

  // Thu: 18:00-19:00 open, 18:30-19:30 unavailable (overlaps 19:00), >= 19:00 locked
  assert.equal(futureCell(thuIso, '18:00').status, 'available');
  assert.equal(futureCell(thuIso, '18:00').selectable, true);
  assert.equal(futureCell(thuIso, '18:30').selectable, false);
  assert.equal(futureCell(thuIso, '19:00').status, 'booked');
  assert.equal(futureCell(thuIso, '19:00').selectable, false);
});

test('Server POST /api/registrations rejects fixed Tue >= 18:30, Thu >= 19:00, and Sat slots with 409 while opening Fri/Sun', async (t) => {
  const targetWeek = getWeekDaysVn(new Date(), 2, []);
  const tueIso = targetWeek.find((d) => d.dayKey === 'tue')!.isoDate;
  const thuIso = targetWeek.find((d) => d.dayKey === 'thu')!.isoDate;
  const friIso = targetWeek.find((d) => d.dayKey === 'fri')!.isoDate;
  const satIso = targetWeek.find((d) => d.dayKey === 'sat')!.isoDate;

  const store: MockGoogleCalendarStore = {
    failMode: 'none',
    calendars: [{ id: 'primary', summary: 'Kayla Primary', primary: true, accessRole: 'owner' }],
    eventsByCalendar: { primary: [] },
    createdRequests: [],
    patchedRequests: [],
    deletedRequests: [],
  };

  const env = await startTestServer(store, true);
  t.after(env.cleanup);

  const postSlot = (slotId: string) =>
    fetch(`${env.baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planId: 'great-writing-assessment',
        parentName: 'Chị Thảo',
        parentEmail: 'thao@example.com',
        childName: 'Bé Ken',
        parentContact: '0909111222',
        preferredFormat: 'Quận 9 (ưu tiên)',
        preferredSchedule: 'Flexible',
        selectedAreas: ['Quận 9 (ưu tiên)'],
        selectedTrialSlotIds: [slotId],
        selectedTrialSlots: [slotId],
        goal: 'Phonics',
        lang: 'vi',
      }),
    });

  // Tue 18:30 (60m), Thu 19:00 (60m), and Sat 10:00 (60m) MUST fail with 409
  assert.equal((await postSlot(`${tueIso}|18:30|60`)).status, 409);
  assert.equal((await postSlot(`${thuIso}|19:00|60`)).status, 409);
  assert.equal((await postSlot(`${satIso}|10:00|60`)).status, 409);

  // Fri 19:00 (60m) has NO fixed lock -> MUST succeed with 201!
  assert.equal((await postSlot(`${friIso}|19:00|60`)).status, 201);
});

test('Initial /connect auto-selects all non-holiday teaching calendars and Google Calendar deletions immediately re-open slots', async (t) => {
  const targetWeek = getWeekDaysVn(new Date(), 3, ['sat']);
  const monIso = targetWeek[1].isoDate;
  const tueIso = targetWeek[2].isoDate;

  const store: MockGoogleCalendarStore = {
    failMode: 'none',
    calendars: [
      { id: 'primary', summary: 'Kayla Personal', primary: true, accessRole: 'owner' },
      { id: 'coremath@example.com', summary: 'Coremath Writing', accessRole: 'writer' },
      { id: 'vi.vietnamese#holiday@group.v.calendar.google.com', summary: 'Holidays in Vietnam', accessRole: 'reader' },
    ],
    eventsByCalendar: {
      primary: [],
      'coremath@example.com': [
        {
          id: 'coremath_writing_1',
          status: 'confirmed',
          summary: 'Coremath Writing Class',
          start: { dateTime: `${monIso}T17:30:00+07:00` },
          end: { dateTime: `${monIso}T18:30:00+07:00` },
        },
      ],
      'vi.vietnamese#holiday@group.v.calendar.google.com': [
        {
          id: 'holiday_all_day',
          status: 'confirmed',
          summary: 'Public Holiday',
          start: { date: tueIso },
          end: { date: targetWeek[3].isoDate },
        },
      ],
    },
    createdRequests: [],
    patchedRequests: [],
    deletedRequests: [],
  };

  const env = await startTestServer(store, false);
  t.after(env.cleanup);

  // Connect via /api/calendar/admin/connect (no explicit firebaseWebApiKey in test server -> verifies tokeninfo)
  const connectRes = await fetch(`${env.baseUrl}/api/calendar/admin/connect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken: 'mock-oauth-access-token' }),
  });
  assert.equal(connectRes.status, 200);
  const connectJson = (await connectRes.json()) as {
    settings: { selectedCalendarIds: string[] };
  };
  assert.deepEqual(connectJson.settings.selectedCalendarIds.sort(), [
    'coremath@example.com',
    'primary',
  ]);

  // Mon 17:30 must immediately show busy from secondary teaching calendar!
  const availBeforeDelete = await fetch(`${env.baseUrl}/api/schedule/availability?weekOffset=3&duration=60`);
  const availJson1 = (await availBeforeDelete.json()) as {
    slots: Array<{ isoDate: string; startHHMM: string; selectable: boolean }>;
  };
  assert.equal(
    availJson1.slots.find((s) => s.isoDate === monIso && s.startHHMM === '17:30')!.selectable,
    false
  );

  // Book Tue 10:00 -> creates Google Calendar event
  const bookRes = await fetch(`${env.baseUrl}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      planId: 'great-writing-assessment',
      parentName: 'Chị Mai',
      parentEmail: 'mai@example.com',
      childName: 'An',
      parentContact: '0901234567',
      preferredFormat: 'Học Online',
      preferredSchedule: 'Tue 10:00',
      selectedAreas: ['Học Online'],
      selectedTrialSlotIds: [`${tueIso}|10:00|60`],
      selectedTrialSlots: ['Tue 10:00'],
      goal: 'Trial',
      lang: 'vi',
    }),
  });
  assert.equal(bookRes.status, 201);
  const bookData = (await bookRes.json()) as {
    createdBookings: Array<{ id: string; googleEventId: string }>;
  };
  const bookedEvId = bookData.createdBookings[0].googleEventId;

  // Simulate teacher deleting BOTH events directly inside Google Calendar app!
  store.eventsByCalendar['coremath@example.com'] = [];
  store.eventsByCalendar.primary = store.eventsByCalendar.primary.filter((e) => e.id !== bookedEvId);

  // Next availability sync MUST immediately reconcile & re-open both slots!
  const availAfterDelete = await fetch(`${env.baseUrl}/api/schedule/availability?weekOffset=3&duration=60`);
  const availJson2 = (await availAfterDelete.json()) as {
    slots: Array<{ isoDate: string; startHHMM: string; status: string; selectable: boolean }>;
  };
  assert.equal(
    availJson2.slots.find((s) => s.isoDate === monIso && s.startHHMM === '17:30')!.status,
    'available'
  );
  assert.equal(
    availJson2.slots.find((s) => s.isoDate === tueIso && s.startHHMM === '10:00')!.status,
    'available'
  );
});

test('Ruby Tower / Saigon Pearl location anonymizes safely to Phường 22, Bình Thạnh', () => {
  const weekDays = getWeekDaysVn(new Date('2099-12-16T07:00:00Z'), 0, ['sat']);
  const monIso = weekDays[1].isoDate;
  const busyIntervals = mergeCalendarBusyIntervals({
    treatTentativeAsBusy: true,
    eventsByCalendar: {
      'teaching@example.com': [
        {
          id: 'ruby-tower-class',
          status: 'confirmed',
          summary: 'Lớp Bé Nam - Ruby Tower - 0909888777',
          location: 'Ruby Tower, Saigon Pearl, 92 Nguyễn Hữu Cảnh',
          start: { dateTime: `${monIso}T10:30:00+07:00` },
          end: { dateTime: `${monIso}T11:30:00+07:00` },
        },
      ],
    },
  });
  const blocks = computePublicBusyBlocksForWeek({
    weekDays,
    settings: DEFAULT_ADMIN_CALENDAR_SETTINGS,
    busyIntervals,
    persistedLocks: [],
    syncVerified: true,
  });
  const rubyBlock = blocks.find((b) => b.isoDate === monIso && b.startHHMM === '10:30');
  assert.ok(rubyBlock);
  assert.equal(rubyBlock.locationLabel, 'Phường 22, Bình Thạnh');
  const serialized = JSON.stringify(blocks);
  assert.equal(serialized.includes('Ruby Tower'), false);
  assert.equal(serialized.includes('Saigon Pearl'), false);
  assert.equal(serialized.includes('Nguyễn Hữu Cảnh'), false);
  assert.equal(serialized.includes('Bé Nam'), false);
});

