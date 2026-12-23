import express from 'express';
import fs from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import {
  type FeedbackModerationStatus,
  sanitizePlainText,
  type ValidCafeDrinkType,
  type ValidLangCode,
  type ValidRadishType,
  type ValidStudentFishSpecies,
  type ValidStudentProgram,
  validateFeedbackPayload,
  validatePartnerPayload,
  validateRegistrationPayload,
  validateStudentFishPayload,
} from './src/utils/registrationValidation.ts';
import {
  buildEnglishTeacherRegistrationEmail,
  buildEnglishTeacherRegistrationEmailHtml,
  buildParentConfirmationEmail,
  buildParentConfirmationEmailHtml,
} from './src/utils/emailTranslation.ts';
import {
  type AdminCalendarSettings,
  type CalendarSyncStatus,
  computePublicBusyBlocksForWeek,
  computeWeeklyAvailabilityGrid,
  decodeScheduleSlotId,
  DEFAULT_ADMIN_CALENDAR_SETTINGS,
  evaluateSlotAvailability,
  type GoogleCalendarEventRaw,
  type GoogleCalendarListEntry,
  type LessonDurationMinutes,
  type PersistedBookingLock,
  sanitizeAdminCalendarSettings,
} from './src/utils/calendarAvailability.ts';
import {
  formatMinutesHHMM,
  getWeekDaysVn,
  parseHHMMToMinutes,
  VN_OFFSET,
  VN_TIMEZONE,
  vnDateTimeToUtcMs,
} from './src/utils/vnTime.ts';
import {
  cancelGoogleCalendarBookingEvent,
  confirmGoogleCalendarBookingEvent,
  createGoogleCalendarBookingEvent,
  type FetchLike,
  fetchGoogleCalendarList,
  type InMemoryOAuthTokenState,
  isDefaultIncludedCalendar,
  refreshGoogleTokenFromEnv,
  rescheduleGoogleCalendarBookingEvent,
  syncSelectedGoogleCalendars,
  verifyFirebaseIdTokenWithApiKey,
  verifyGoogleAccessTokenInfo,
} from './src/utils/googleCalendarServer.ts';
import {
  type BookLesson,
  type BookLevel,
  type BookLibraryCatalog,
  type BookSeries,
  type BookUnit,
  cleanHexColor,
  cleanImageUrl,
  cleanImageUrlList,
  cleanLibraryText,
  cleanStringList,
  normalizeCatalog,
  validateCoverImageDataUrl,
} from './src/utils/bookLibrary.ts';
import { buildDefaultBookLibraryCatalog } from './src/data/defaultBookCatalog.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_DATA_DIR = path.resolve(process.cwd(), 'data');

function loadFirebaseWebApiKey(): string {
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (existsSync(cfgPath)) {
      const parsed = JSON.parse(readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
      return typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '';
    }
  } catch {
    // Ignore missing/invalid config in test environments
  }
  return '';
}

interface StoredRegistration {
  id: string;
  planId: string;
  parentName: string;
  parentEmail?: string;
  childName: string;
  parentContact: string;
  preferredFormat: string;
  preferredSchedule: string;
  goal: string;
  lang: ValidLangCode;
  childGender?: string;
  childBirthYear?: string;
  childNationality?: string;
  childSchool?: string;
  livingArea?: string;
  englishLevel?: string;
  selectedAreas?: string[];
  selectedPathways?: string[];
  selectedTrialSlots?: string[];
  selectedTrialSlotIds?: string[];
  status: 'received';
  createdAt: string;
}

export interface StoredSlotBooking {
  id: string;
  slotId: string;
  isoDate: string;
  timeLabel: string;
  startHHMM: string;
  durationMinutes: LessonDurationMinutes;
  startMs: number;
  endMs: number;
  readableSlot: string;
  status: 'pending' | 'trial';
  locationLabel: string;
  isOnline: boolean;
  registrationId: string;
  parentName: string;
  parentEmail: string;
  childName: string;
  lang: ValidLangCode;
  actionToken: string;
  googleCalendarId?: string;
  googleEventId?: string;
  createdAt: string;
  confirmedAt?: string;
}

interface StoredCalendarState {
  settings: AdminCalendarSettings;
  adminOwnerEmail?: string;
  connectedEmail?: string;
  wasConnectedBefore?: boolean;
  hasCustomizedCalendars?: boolean;
  lastSyncedAt?: string | null;
  lastSyncError?: string | null;
}

interface StoredFeedback {
  id: string;
  cropType: 'carrot' | 'hydrangea' | 'tomato' | 'rose' | 'lettuce' | 'tulip';
  radishType?: ValidRadishType;
  parent: string;
  childContext: string;
  quote: string;
  childName?: string;
  childAge?: string;
  schoolName?: string;
  levels?: string[];
  mediaUrl?: string;
  mediaKind?: 'image' | 'video';
  teacherRatings?: {
    engagement?: number;
    teachingClarity?: number;
    progress?: number;
    materials?: number;
  };
  teacherHighlights?: string[];
  linkedStudentId?: string;
  studyStartDate?: string | null;
  studyEndDate?: string | null;
  isOngoing?: boolean;
  status?: FeedbackModerationStatus;
  approvedAt?: string | null;
  verifiedSource: 'parent-submitted';
  createdAt: string;
}

interface StoredPartner {
  id: string;
  tutorName: string;
  specialty: string;
  area: string;
  bio: string;
  linkUrl: string;
  zaloUrl?: string;
  kakaoUrl?: string;
  drinkType?: ValidCafeDrinkType;
  fishColor: string;
  createdAt: string;
}

interface StoredStudentFish {
  id: string;
  studentName: string;
  age?: string;
  schoolName?: string;
  program: ValidStudentProgram;
  currentLevel?: string;
  stageName?: string;
  stageIndex?: number;
  totalStages?: number;
  targetCompletion?: string;
  studyPeriod?: string;
  fishSpecies: ValidStudentFishSpecies;
  experienceHighlight?: string;
  kaylaNote: string;
  linkedFeedbackId?: string;
  createdAt: string;
}

const FISH_SWATCHES = ['#D6698B', '#4D8CE0', '#E2893B', '#58A86C'];

const MAX_FEEDBACK_MEDIA_BYTES = 18 * 1024 * 1024;

function detectFeedbackMediaMagic(buf: Buffer): { ext: string; mime: string; kind: 'image' | 'video' } | null {
  if (buf.length < 12) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: '.png', mime: 'image/png', kind: 'image' };
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg', kind: 'image' };
  }
  // GIF
  if (buf.subarray(0, 6).toString('ascii') === 'GIF87a' || buf.subarray(0, 6).toString('ascii') === 'GIF89a') {
    return { ext: '.gif', mime: 'image/gif', kind: 'image' };
  }
  // WEBP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { ext: '.webp', mime: 'image/webp', kind: 'image' };
  }
  // WEBM (EBML)
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return { ext: '.webm', mime: 'video/webm', kind: 'video' };
  }
  // MP4 / MOV (ISO BMFF ftyp box)
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii').toLowerCase();
    if (brand.startsWith('qt')) {
      return { ext: '.mov', mime: 'video/quicktime', kind: 'video' };
    }
    return { ext: '.mp4', mime: 'video/mp4', kind: 'video' };
  }
  return null;
}

function safeTokenMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function deriveBookingLocation(
  selectedAreas: string[] = [],
  preferredFormat = '',
  livingArea = ''
): { locationLabel: string; isOnline: boolean } {
  const all = selectedAreas.length > 0 ? selectedAreas : [preferredFormat];
  const nonOnline = all.find(
    (item) => item && !/online|trực tuyến|온라인|线上|オンライン/i.test(item)
  );
  if (nonOnline) {
    const clean = sanitizePlainText(nonOnline.replace(/\s*\([^)]*\)/g, ''), 40);
    return { locationLabel: clean || 'In-person', isOnline: false };
  }
  if (livingArea.trim() && !/online|trực tuyến|온라인|线上|オンライン/i.test(livingArea)) {
    const cleanLiving = sanitizePlainText(livingArea.replace(/\s*\([^)]*\)/g, ''), 40);
    return { locationLabel: cleanLiving || 'In-person', isOnline: false };
  }
  return { locationLabel: 'Online', isOnline: true };
}

async function maybeTranslateFreeTextToEnglish(params: {
  lang: ValidLangCode;
  goal?: string;
  school?: string;
  nationality?: string;
}): Promise<{ goal?: string; school?: string; nationality?: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || params.lang === 'en') {
    return {};
  }
  const hasAny =
    Boolean(params.goal?.trim()) ||
    Boolean(params.school?.trim()) ||
    Boolean(params.nationality?.trim());
  if (!hasAny) return {};

  try {
    const prompt = [
      'Translate these short parent-submitted student fields into natural English. Return strict JSON with keys "goal", "school", "nationality". Keep empty strings empty.',
      JSON.stringify({
        sourceLang: params.lang,
        goal: params.goal || '',
        school: params.school || '',
        nationality: params.nationality || '',
      }),
    ].join('\n');

    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return {};
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return {};
    const parsed = JSON.parse(rawText) as {
      goal?: string;
      school?: string;
      nationality?: string;
    };
    return {
      goal: sanitizePlainText(parsed.goal, 400) || undefined,
      school: sanitizePlainText(parsed.school, 120) || undefined,
      nationality: sanitizePlainText(parsed.nationality, 60) || undefined,
    };
  } catch {
    return {};
  }
}

async function sendNotificationEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<'sent' | 'not-configured' | 'failed'> {
  const cleanTo = params.to.replace(/[\r\n]/g, '').trim();
  if (!cleanTo) return 'failed';

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '').trim();
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT?.trim() || '465');
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpFrom = process.env.SMTP_FROM?.trim();

  // 1. Try Gmail App Password or custom SMTP (free, delivers to owner + parents without domain verification)
  if ((gmailUser && gmailPass) || (smtpHost && smtpUser && smtpPass)) {
    try {
      const transporter =
        gmailUser && gmailPass
          ? nodemailer.createTransport({
              service: 'gmail',
              auth: { user: gmailUser, pass: gmailPass },
            })
          : nodemailer.createTransport({
              host: smtpHost,
              port: Number.isFinite(smtpPort) ? smtpPort : 465,
              secure: smtpPort === 465,
              auth: { user: smtpUser, pass: smtpPass },
            });

      const senderAddress = smtpFrom || gmailUser || smtpUser || '';
      await transporter.sendMail({
        from: `Kayla Phonics <${senderAddress}>`,
        to: cleanTo,
        subject: params.subject,
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
      });
      return 'sent';
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SMTP error';
      console.error(`[email] SMTP dispatch failed: ${msg}`);
    }
  }

  // 2. Try Resend API fallback
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return (gmailUser && gmailPass) || (smtpHost && smtpUser && smtpPass) ? 'failed' : 'not-configured';
  }
  const resendFrom =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Kayla Phonics <onboarding@resend.dev>';
  try {
    const payload: {
      from: string;
      to: string[];
      subject: string;
      text: string;
      html?: string;
    } = {
      from: resendFrom,
      to: [cleanTo],
      subject: params.subject,
      text: params.text,
    };
    if (params.html) {
      payload.html = params.html;
    }
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!resendRes.ok) {
      console.error(`[email] Resend returned HTTP ${resendRes.status}`);
      return 'failed';
    }
    return 'sent';
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Resend error';
    console.error(`[email] Resend dispatch failed: ${msg}`);
    return 'failed';
  }
}

const sendResendEmail = sendNotificationEmail;

export interface CreateAppOptions {
  dataDir?: string;
  fetchImpl?: FetchLike;
  firebaseWebApiKey?: string;
  initialOAuthToken?: InMemoryOAuthTokenState | null;
}

export function createApp(options: CreateAppOptions = {}) {
  const app = express();
  app.disable('x-powered-by');

  const DATA_DIR = path.resolve(options.dataDir ?? DEFAULT_DATA_DIR);
  const REGISTRATIONS_FILE = path.join(DATA_DIR, 'registrations.json');
  const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.json');
  const PARTNERS_FILE = path.join(DATA_DIR, 'partners.json');
  const STUDENTS_FILE = path.join(DATA_DIR, 'students.json');
  const SLOT_BOOKINGS_FILE = path.join(DATA_DIR, 'slotBookings.json');
  const CALENDAR_SETTINGS_FILE = path.join(DATA_DIR, 'calendarSettings.json');
  const BOOK_LIBRARY_FILE = path.join(DATA_DIR, 'bookLibrary.json');
  const BOOK_COVERS_DIR = path.join(DATA_DIR, 'book-covers');
  const FEEDBACK_MEDIA_DIR = path.join(DATA_DIR, 'feedback-media');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (
      req.path.startsWith('/api/schedule') ||
      req.path.startsWith('/api/calendar') ||
      req.path.startsWith('/api/admin') ||
      req.path === '/api/library/books' ||
      req.path === '/api/feedback' ||
      req.path === '/api/partners' ||
      req.path === '/api/students'
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    next();
  });

  app.use('/api/admin/library/upload-cover', express.json({ limit: '8mb' }));
  app.use('/api/feedback/upload-media', express.json({ limit: '26mb' }));
  app.use(express.json({ limit: '64kb' }));

  const fetchImpl = options.fetchImpl ?? fetch;
  const firebaseWebApiKey = options.firebaseWebApiKey ?? loadFirebaseWebApiKey();

  // Strictly in-memory OAuth access token (NEVER persisted to disk or client storage)
  let inMemoryOAuthToken: InMemoryOAuthTokenState | null = options.initialOAuthToken ?? null;
  // Short-lived cache for auto-discovered teaching calendars when admin has not customized selection
  let cachedAutoCalendarIds: { ids: string[]; fetchedAtMs: number } | null = null;

  // Serialize booking / reschedule / cancel mutations to guarantee zero double-booking races
  let bookingMutexTail: Promise<void> = Promise.resolve();
  function withBookingMutex<T>(fn: () => Promise<T>): Promise<T> {
    const run = bookingMutexTail.then(fn, fn);
    bookingMutexTail = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  async function ensureDataDir(): Promise<void> {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }

  function assertConfinedPath(targetPath: string): string {
    const resolved = path.resolve(targetPath);
    if (!resolved.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Refusing filesystem access outside confined data directory');
    }
    return resolved;
  }

  async function readJsonArray<T>(filePath: string): Promise<T[]> {
    try {
      const raw = await fs.readFile(assertConfinedPath(filePath), 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch (err) {
      const nodeErr = err as NodeJS.ErrnoException;
      if (nodeErr.code === 'ENOENT') return [];
      throw err;
    }
  }

  async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    await ensureDataDir();
    const resolved = assertConfinedPath(filePath);
    const tempPath = `${resolved}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tempPath, resolved);
  }

  let calendarStateMutexTail: Promise<void> = Promise.resolve();
  function withCalendarStateMutex<T>(fn: () => Promise<T>): Promise<T> {
    const run = calendarStateMutexTail.then(fn, fn);
    calendarStateMutexTail = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  async function readCalendarState(): Promise<StoredCalendarState> {
    try {
      const raw = await fs.readFile(assertConfinedPath(CALENDAR_SETTINGS_FILE), 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoredCalendarState>;
      return {
        settings: sanitizeAdminCalendarSettings(parsed.settings),
        adminOwnerEmail: typeof parsed.adminOwnerEmail === 'string' ? parsed.adminOwnerEmail : undefined,
        connectedEmail: typeof parsed.connectedEmail === 'string' ? parsed.connectedEmail : undefined,
        wasConnectedBefore: Boolean(parsed.wasConnectedBefore),
        hasCustomizedCalendars: Boolean(parsed.hasCustomizedCalendars),
        lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
        lastSyncError: typeof parsed.lastSyncError === 'string' ? parsed.lastSyncError : null,
      };
    } catch (err) {
      const nodeErr = err as NodeJS.ErrnoException;
      if (nodeErr.code === 'ENOENT') {
        return {
          settings: { ...DEFAULT_ADMIN_CALENDAR_SETTINGS },
          lastSyncedAt: null,
          lastSyncError: null,
        };
      }
      throw err;
    }
  }

  async function writeCalendarState(nextState: StoredCalendarState): Promise<void> {
    await writeJsonAtomic(CALENDAR_SETTINGS_FILE, nextState);
  }

  async function updateCalendarState(
    updater: (latest: StoredCalendarState) => StoredCalendarState
  ): Promise<StoredCalendarState> {
    return withCalendarStateMutex(async () => {
      const latest = await readCalendarState();
      const next = updater(latest);
      await writeCalendarState(next);
      return next;
    });
  }

  async function reconcileDeletedGoogleEvents(
    eventsByCalendar: Record<string, GoogleCalendarEventRaw[]>,
    firstDate: string,
    lastDate: string
  ): Promise<StoredSlotBooking[]> {
    return withBookingMutex(async () => {
      const bookings = await readJsonArray<StoredSlotBooking>(SLOT_BOOKINGS_FILE);
      if (bookings.length === 0) return bookings;

      let changed = false;
      const kept = bookings.filter((b) => {
        if (!b.googleCalendarId || !b.googleEventId) return true;
        if (b.isoDate < firstDate || b.isoDate > lastDate) return true;
        const calEvents = eventsByCalendar[b.googleCalendarId];
        if (!calEvents) return true;
        const match = calEvents.find((ev) => ev.id === b.googleEventId);
        if (!match || match.status === 'cancelled') {
          changed = true;
          return false;
        }
        return true;
      });

      if (changed) {
        await writeJsonAtomic(SLOT_BOOKINGS_FILE, kept);
      }
      return kept;
    });
  }

  async function resolveLiveOAuthToken(
    calState: StoredCalendarState
  ): Promise<{ ok: true; accessToken: string; email: string } | { ok: false; syncStatus: CalendarSyncStatus }> {
    if (inMemoryOAuthToken && Date.now() < inMemoryOAuthToken.expiresAtMs - 15_000) {
      return {
        ok: true,
        accessToken: inMemoryOAuthToken.accessToken,
        email: inMemoryOAuthToken.email,
      };
    }

    // Attempt unattended refresh if env refresh token credentials are configured
    const refreshed = await refreshGoogleTokenFromEnv(fetchImpl);
    if (refreshed) {
      inMemoryOAuthToken = refreshed;
      return { ok: true, accessToken: refreshed.accessToken, email: refreshed.email };
    }

    inMemoryOAuthToken = null;
    cachedAutoCalendarIds = null;
    return {
      ok: false,
      syncStatus: calState.wasConnectedBefore ? 'expired' : 'disconnected',
    };
  }

  async function resolveEffectiveSelectedCalendarIds(
    calState: StoredCalendarState,
    accessToken: string
  ): Promise<string[]> {
    if (calState.hasCustomizedCalendars && calState.settings.selectedCalendarIds.length > 0) {
      return calState.settings.selectedCalendarIds;
    }
    if (cachedAutoCalendarIds && Date.now() - cachedAutoCalendarIds.fetchedAtMs < 5 * 60_000) {
      return cachedAutoCalendarIds.ids;
    }
    try {
      const calListRes = await fetchGoogleCalendarList(accessToken, fetchImpl);
      if (calListRes.ok && calListRes.calendars.length > 0) {
        const autoIds = calListRes.calendars
          .filter((c) => isDefaultIncludedCalendar(c))
          .map((c) => c.id);
        const primaryId =
          calListRes.calendars.find((c) => c.primary)?.id || calListRes.calendars[0].id;
        const resolved = autoIds.length > 0 ? autoIds : [primaryId];
        cachedAutoCalendarIds = { ids: resolved, fetchedAtMs: Date.now() };
        return resolved;
      }
    } catch {
      // Fallback below
    }
    return calState.settings.selectedCalendarIds.length > 0
      ? calState.settings.selectedCalendarIds
      : ['primary'];
  }

  function normalizeStoredLock(b: StoredSlotBooking): PersistedBookingLock {
    const startMs =
      typeof b.startMs === 'number' && Number.isFinite(b.startMs)
        ? b.startMs
        : vnDateTimeToUtcMs(
            b.isoDate,
            parseHHMMToMinutes(b.startHHMM || b.timeLabel?.split('-')[0]?.trim() || '09:00') ?? 540
          );
    const duration =
      b.durationMinutes === 45 || b.durationMinutes === 60 || b.durationMinutes === 90 || b.durationMinutes === 120
        ? b.durationMinutes
        : 60;
    const endMs =
      typeof b.endMs === 'number' && Number.isFinite(b.endMs) ? b.endMs : startMs + duration * 60_000;
    return {
      id: b.id,
      slotId: b.slotId,
      isoDate: b.isoDate,
      startHHMM: b.startHHMM || b.timeLabel?.split('-')[0]?.trim() || '09:00',
      durationMinutes: duration,
      startMs,
      endMs,
      status: b.status,
      isOnline: Boolean(b.isOnline),
      locationLabel: b.isOnline ? undefined : b.locationLabel,
      googleCalendarId: b.googleCalendarId,
      googleEventId: b.googleEventId,
    };
  }

  async function verifyAdminRequest(
    req: express.Request
  ): Promise<{ ok: boolean; status: number; email?: string; error?: string }> {
    const authHeader = String(req.headers.authorization || '');
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const firebaseHeader = String(req.headers['x-firebase-id-token'] || '').trim();

    const adminToken = process.env.ADMIN_ACCESS_TOKEN?.trim();
    if (adminToken && bearer && safeTokenMatch(bearer, adminToken)) {
      return { ok: true, status: 200, email: process.env.ADMIN_EMAIL?.trim() || 'admin-token' };
    }

    const idTokenToVerify =
      firebaseHeader ||
      (bearer && bearer.split('.').length === 3 ? bearer : '');

    if (idTokenToVerify && firebaseWebApiKey) {
      const fbCheck = await verifyFirebaseIdTokenWithApiKey(
        idTokenToVerify,
        firebaseWebApiKey,
        fetchImpl
      );
      if (!fbCheck.ok || !fbCheck.email) {
        return { ok: false, status: 401, error: fbCheck.error || 'Unauthorized Firebase token' };
      }
      if (!fbCheck.emailVerified) {
        return { ok: false, status: 403, error: 'Signed-in Google email is not verified.' };
      }
      const calState = await readCalendarState();
      const configuredAdminEmail = (
        process.env.ADMIN_EMAIL?.trim() || 'nnpthu.contact@gmail.com'
      ).toLowerCase();
      const normalizedUserEmail = fbCheck.email.toLowerCase();

      if (normalizedUserEmail !== configuredAdminEmail) {
        return { ok: false, status: 403, error: 'Signed-in Google account is not authorized for admin.' };
      }
      if (
        calState.adminOwnerEmail &&
        calState.adminOwnerEmail.toLowerCase() !== normalizedUserEmail
      ) {
        return { ok: false, status: 403, error: 'Admin access belongs to the connected calendar owner.' };
      }
      return { ok: true, status: 200, email: fbCheck.email };
    }

    return {
      ok: false,
      status: 401,
      error: 'Admin sign-in required (Sign in with Google or provide ADMIN_ACCESS_TOKEN).',
    };
  }

  let libraryMutexTail: Promise<void> = Promise.resolve();
  function withLibraryMutex<T>(fn: () => Promise<T>): Promise<T> {
    const run = libraryMutexTail.then(fn, fn);
    libraryMutexTail = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  async function readBookLibraryCatalog(): Promise<BookLibraryCatalog> {
    const fallback = buildDefaultBookLibraryCatalog();
    try {
      const raw = await fs.readFile(assertConfinedPath(BOOK_LIBRARY_FILE), 'utf8');
      const parsed = JSON.parse(raw);
      const normalized = normalizeCatalog(parsed, fallback);

      // Migrate & backfill unified Oxford Phonics World (Student Book + Workbook) series, paired covers, and Shopee links
      let changed = false;
      const beforeSeriesLen = normalized.series.length;
      normalized.series = normalized.series.filter((s) => s.id !== 'series-oxford-phonics-workbook');
      if (normalized.series.length !== beforeSeriesLen) changed = true;

      const beforeLevelsLen = normalized.levels.length;
      normalized.levels = normalized.levels.filter(
        (l) => l.book_series_id !== 'series-oxford-phonics-workbook' && !l.id.startsWith('oxford-wb-')
      );
      if (normalized.levels.length !== beforeLevelsLen) changed = true;

      const validLevelIdSet = new Set(normalized.levels.map((l) => l.id));
      const beforeUnitsLen = normalized.units.length;
      normalized.units = normalized.units.filter((u) => validLevelIdSet.has(u.book_level_id));
      if (normalized.units.length !== beforeUnitsLen) changed = true;

      const validUnitIdSet = new Set(normalized.units.map((u) => u.id));
      const beforeLessonsLen = normalized.lessons.length;
      normalized.lessons = normalized.lessons.filter((ls) => validUnitIdSet.has(ls.unit_id));
      if (normalized.lessons.length !== beforeLessonsLen) changed = true;

      const fallbackSeriesMap = new Map(fallback.series.map((s) => [s.id, s]));
      const fallbackLevelMap = new Map(fallback.levels.map((l) => [l.id, l]));
      const existingSeriesIds = new Set(normalized.series.map((s) => s.id));
      const existingLevelIds = new Set(normalized.levels.map((l) => l.id));
      const existingUnitIds = new Set(normalized.units.map((u) => u.id));
      const existingLessonIds = new Set(normalized.lessons.map((ls) => ls.id));

      for (const s of normalized.series) {
        const fbS = fallbackSeriesMap.get(s.id);
        if (fbS && !s.cover_image_url && fbS.cover_image_url) {
          s.cover_image_url = fbS.cover_image_url;
          changed = true;
        }
        if (s.id === 'series-oxford-phonics' && fbS) {
          if (
            s.title !== fbS.title ||
            s.subtitle !== fbS.subtitle ||
            s.description !== fbS.description
          ) {
            s.title = fbS.title;
            s.subtitle = fbS.subtitle;
            s.description = fbS.description;
            changed = true;
          }
        }
        if (s.id === 'series-great-writing' && fbS) {
          if (
            s.sort_order !== fbS.sort_order ||
            s.subtitle !== fbS.subtitle ||
            s.description !== fbS.description
          ) {
            s.sort_order = fbS.sort_order;
            s.subtitle = fbS.subtitle;
            s.description = fbS.description;
            changed = true;
          }
        }
        if (s.id === 'series-raz-kids' && fbS) {
          if (
            s.sort_order !== fbS.sort_order ||
            s.title !== fbS.title ||
            s.subtitle !== fbS.subtitle ||
            s.description !== fbS.description
          ) {
            s.sort_order = fbS.sort_order;
            s.title = fbS.title;
            s.subtitle = fbS.subtitle;
            s.description = fbS.description;
            changed = true;
          }
        }
      }
      for (const fbS of fallback.series) {
        if (!existingSeriesIds.has(fbS.id)) {
          normalized.series.push(fbS);
          changed = true;
        }
      }
      for (const lvl of normalized.levels) {
        const fbL = fallbackLevelMap.get(lvl.id);
        if (fbL) {
          if (!lvl.cover_image_url && fbL.cover_image_url) {
            lvl.cover_image_url = fbL.cover_image_url;
            changed = true;
          }
          if (lvl.book_series_id === 'series-oxford-phonics') {
            if (
              lvl.level_name !== fbL.level_name ||
              lvl.level_code !== fbL.level_code ||
              lvl.description !== fbL.description ||
              lvl.companion_cover_url !== fbL.companion_cover_url ||
              lvl.order_set_url !== fbL.order_set_url ||
              lvl.practice_workbook_url !== fbL.practice_workbook_url ||
              lvl.practice_workbook_title !== fbL.practice_workbook_title ||
              lvl.practice_workbook_note !== fbL.practice_workbook_note
            ) {
              lvl.level_name = fbL.level_name;
              lvl.level_code = fbL.level_code;
              lvl.description = fbL.description;
              lvl.companion_cover_url = fbL.companion_cover_url;
              lvl.order_set_url = fbL.order_set_url;
              lvl.practice_workbook_url = fbL.practice_workbook_url;
              lvl.practice_workbook_title = fbL.practice_workbook_title;
              lvl.practice_workbook_note = fbL.practice_workbook_note;
              lvl.isbn = fbL.isbn;
              changed = true;
            }
          }
          if (
            lvl.book_series_id === 'series-great-writing' ||
            lvl.book_series_id === 'series-raz-kids'
          ) {
            if (
              lvl.order_set_url !== fbL.order_set_url ||
              lvl.order_label !== fbL.order_label ||
              lvl.companion_platform_url !== fbL.companion_platform_url ||
              lvl.companion_platform_label !== fbL.companion_platform_label ||
              lvl.companion_platform_note !== fbL.companion_platform_note
            ) {
              lvl.order_set_url = fbL.order_set_url;
              lvl.order_label = fbL.order_label;
              lvl.companion_platform_url = fbL.companion_platform_url;
              lvl.companion_platform_label = fbL.companion_platform_label;
              lvl.companion_platform_note = fbL.companion_platform_note;
              changed = true;
            }
          }
          if ((!lvl.sample_pages || lvl.sample_pages.length === 0) && fbL.sample_pages.length > 0) {
            lvl.sample_pages = [...fbL.sample_pages];
            changed = true;
          }
          if (!lvl.isbn && fbL.isbn) {
            lvl.isbn = fbL.isbn;
            changed = true;
          }
        }
      }
      for (const fbL of fallback.levels) {
        if (!existingLevelIds.has(fbL.id)) {
          normalized.levels.push(fbL);
          changed = true;
        }
      }
      for (const fbU of fallback.units) {
        if (!existingUnitIds.has(fbU.id)) {
          normalized.units.push(fbU);
          changed = true;
        }
      }
      for (const fbLs of fallback.lessons) {
        if (!existingLessonIds.has(fbLs.id)) {
          normalized.lessons.push(fbLs);
          changed = true;
        }
      }
      if (changed) {
        normalized.series.sort((a, b) => a.sort_order - b.sort_order);
        await writeJsonAtomic(BOOK_LIBRARY_FILE, normalized);
      }

      return normalized;
    } catch (err) {
      const nodeErr = err as NodeJS.ErrnoException;
      if (nodeErr.code === 'ENOENT') {
        await writeJsonAtomic(BOOK_LIBRARY_FILE, fallback);
        return fallback;
      }
      throw err;
    }
  }

  async function updateBookLibraryCatalog<T>(
    updater: (latest: BookLibraryCatalog) => { next: BookLibraryCatalog; result: T } | { errorStatus: number; error: string }
  ): Promise<{ ok: true; catalog: BookLibraryCatalog; result: T } | { ok: false; status: number; error: string }> {
    return withLibraryMutex(async () => {
      const latest = await readBookLibraryCatalog();
      const out = updater(latest);
      if ('errorStatus' in out) {
        return { ok: false as const, status: out.errorStatus, error: out.error };
      }
      const normalized = normalizeCatalog(
        { ...out.next, updated_at: new Date().toISOString() },
        latest
      );
      await writeJsonAtomic(BOOK_LIBRARY_FILE, normalized);
      return { ok: true as const, catalog: normalized, result: out.result };
    });
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, status: 'ready', timezone: VN_TIMEZONE });
  });

  // Allowlisted proxy for official National Geographic Learning Great Writing 5th Ed covers
  const ALLOWED_NGL_COVER_ISBNS = new Set<string>([
    '9780357020814',
    '9780357020821',
    '9780357020838',
    '9780357020845',
    '9780357020852',
    '9780357020869',
  ]);
  const nglCoverCache = new Map<string, { contentType: string; data: Buffer }>();
  const nglCoverInflight = new Map<string, Promise<{ contentType: string; data: Buffer } | null>>();

  async function fetchNglCoverWithRetry(
    isbn: string
  ): Promise<{ contentType: string; data: Buffer } | null> {
    const upstreamUrl = `https://www.cengage.com/covers/imageServlet?catalog=ngl&image_type=WEBCV&productISBN13=${isbn}`;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const upstream = await fetch(upstreamUrl, {
          headers: {
            Accept: 'image/webp,image/jpeg,image/png,image/*;q=0.8',
            'User-Agent': 'Mozilla/5.0 (compatible; KaylaPhonicsLibrary/1.0)',
          },
          signal: AbortSignal.timeout(12000),
        });
        const contentType = upstream.headers.get('content-type') || '';
        if (!upstream.ok || !contentType.startsWith('image/')) {
          if (attempt === 0) await new Promise((r) => setTimeout(r, 300));
          continue;
        }
        const arrayBuf = await upstream.arrayBuffer();
        const data = Buffer.from(arrayBuf);
        if (data.length === 0 || data.length > 2 * 1024 * 1024) {
          continue;
        }
        return { contentType, data };
      } catch {
        if (attempt === 0) await new Promise((r) => setTimeout(r, 300));
      }
    }
    return null;
  }

  app.get('/api/ngl-cover/:isbn', async (req, res) => {
    const isbn = String(req.params.isbn || '').trim();
    if (!ALLOWED_NGL_COVER_ISBNS.has(isbn)) {
      return res.status(404).json({ ok: false, error: 'Unknown ISBN' });
    }

    const cached = nglCoverCache.get(isbn);
    if (cached) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(cached.data);
    }

    // Check persistent disk cache before hitting Cengage
    const diskCachePath = assertConfinedPath(path.join(BOOK_COVERS_DIR, `ngl-${isbn}.jpg`));
    try {
      const diskData = await fs.readFile(diskCachePath);
      if (diskData.length > 0) {
        const entry = { contentType: 'image/jpeg', data: diskData };
        nglCoverCache.set(isbn, entry);
        res.setHeader('Content-Type', entry.contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.send(diskData);
      }
    } catch {
      // Cache miss -> fetch upstream
    }

    let pending = nglCoverInflight.get(isbn);
    if (!pending) {
      pending = (async () => {
        const fetched = await fetchNglCoverWithRetry(isbn);
        if (fetched) {
          nglCoverCache.set(isbn, fetched);
          try {
            await fs.mkdir(BOOK_COVERS_DIR, { recursive: true });
            await fs.writeFile(diskCachePath, fetched.data);
          } catch {
            // Best-effort disk cache
          }
        }
        return fetched;
      })().finally(() => {
        nglCoverInflight.delete(isbn);
      });
      nglCoverInflight.set(isbn, pending);
    }

    const resolved = await pending;
    if (!resolved) {
      return res.status(502).json({ ok: false, error: 'Cover fetch failed' });
    }
    res.setHeader('Content-Type', resolved.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(resolved.data);
  });

  // Allowlisted proxy for official Oxford Phonics World (Levels 1-5 Student Book & Workbook) covers
  const ALLOWED_OUP_COVER_ISBNS = new Set<string>([
    '9780194596176',
    '9780194596183',
    '9780194596190',
    '9780194596206',
    '9780194596213',
    '9780194596220',
    '9780194596237',
    '9780194596244',
    '9780194596268',
    '9780194596275',
  ]);
  const oupCoverCache = new Map<string, { contentType: string; data: Buffer }>();
  const oupCoverInflight = new Map<string, Promise<{ contentType: string; data: Buffer } | null>>();

  async function fetchOupCoverWithRetry(
    isbn: string
  ): Promise<{ contentType: string; data: Buffer } | null> {
    const candidates = [
      `https://pictures.abebooks.com/isbn/${isbn}-us-300.jpg`,
      `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`,
    ];
    for (const upstreamUrl of candidates) {
      try {
        const upstream = await fetch(upstreamUrl, {
          headers: {
            Accept: 'image/webp,image/jpeg,image/png,image/*;q=0.8',
            'User-Agent': 'Mozilla/5.0 (compatible; KaylaPhonicsLibrary/1.0)',
          },
          signal: AbortSignal.timeout(10000),
        });
        const contentType = upstream.headers.get('content-type') || '';
        if (!upstream.ok || !contentType.startsWith('image/')) continue;
        const data = Buffer.from(await upstream.arrayBuffer());
        if (data.length < 1500 || data.length > 2 * 1024 * 1024) continue;
        return { contentType, data };
      } catch {
        // Try next candidate
      }
    }
    return null;
  }

  app.get('/api/oup-cover/:isbn', async (req, res) => {
    const isbn = String(req.params.isbn || '').trim();
    if (!ALLOWED_OUP_COVER_ISBNS.has(isbn)) {
      return res.status(404).json({ ok: false, error: 'Unknown ISBN' });
    }

    const cached = oupCoverCache.get(isbn);
    if (cached) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(cached.data);
    }

    const diskCachePath = assertConfinedPath(path.join(BOOK_COVERS_DIR, `oup-${isbn}.jpg`));
    try {
      const diskData = await fs.readFile(diskCachePath);
      if (diskData.length > 0) {
        const entry = { contentType: 'image/jpeg', data: diskData };
        oupCoverCache.set(isbn, entry);
        res.setHeader('Content-Type', entry.contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.send(diskData);
      }
    } catch {
      // Cache miss -> fetch upstream
    }

    let pending = oupCoverInflight.get(isbn);
    if (!pending) {
      pending = (async () => {
        const fetched = await fetchOupCoverWithRetry(isbn);
        if (fetched) {
          oupCoverCache.set(isbn, fetched);
          try {
            await fs.mkdir(BOOK_COVERS_DIR, { recursive: true });
            await fs.writeFile(diskCachePath, fetched.data);
          } catch {
            // Best-effort disk cache
          }
        }
        return fetched;
      })().finally(() => {
        oupCoverInflight.delete(isbn);
      });
      oupCoverInflight.set(isbn, pending);
    }

    const resolved = await pending;
    if (!resolved) {
      return res.status(502).json({ ok: false, error: 'OUP cover fetch failed' });
    }
    res.setHeader('Content-Type', resolved.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(resolved.data);
  });

  // ---------------------------------------------------------------------------
  // PUBLIC REAL-TIME AVAILABILITY (Strictly ZERO student names or private titles)
  // Fail-closed: if Google Calendar is disconnected, expired, or errors -> no open slots!
  // ---------------------------------------------------------------------------
  app.get('/api/schedule/availability', async (req, res) => {
    try {
      const rawOffset = Number(req.query.weekOffset ?? 0);
      const weekOffset = Number.isFinite(rawOffset)
        ? Math.max(-1, Math.min(6, Math.trunc(rawOffset)))
        : 0;
      const rawDuration = Number(req.query.duration ?? 60);
      const durationMinutes: LessonDurationMinutes =
        rawDuration === 45 || rawDuration === 60 || rawDuration === 90 || rawDuration === 120
          ? rawDuration
          : 60;

      const calState = await readCalendarState();
      const settings = calState.settings;
      const hiddenDays = settings.unavailableDays.includes('sat') ? (['sat'] as const) : [];
      const weekDays = getWeekDaysVn(new Date(), weekOffset, [...hiddenDays]);
      const fullWeekRange = getWeekDaysVn(new Date(), weekOffset, []);

      const bookings = await readJsonArray<StoredSlotBooking>(SLOT_BOOKINGS_FILE);
      const persistedLocks = bookings.map(normalizeStoredLock);

      const tokenResult = await resolveLiveOAuthToken(calState);
      if (!tokenResult.ok) {
        const unverifiedSlots = computeWeeklyAvailabilityGrid({
          weekDays,
          durationMinutes,
          settings,
          busyIntervals: [],
          persistedLocks,
          syncVerified: false,
        });

        return res.json({
          ok: true,
          syncStatus: tokenResult.syncStatus,
          lastSyncedAt: calState.lastSyncedAt ?? null,
          errorMessage:
            tokenResult.syncStatus === 'expired'
              ? 'Google Calendar authorization expired. Availability cannot be verified until Kayla reconnects.'
              : 'Google Calendar is not connected yet. Live slot booking is disabled until connected.',
          timezone: VN_TIMEZONE,
          settings: {
            startHour: settings.startHour,
            endHour: settings.endHour,
            unavailableDays: settings.unavailableDays,
            allowedDurations: settings.allowedDurations,
            minNoticeHours: settings.minNoticeHours,
          },
          weekDays,
          slots: unverifiedSlots,
          busyBlocks: [],
        });
      }

      const firstDate = fullWeekRange[0]?.isoDate ?? weekDays[0]?.isoDate;
      const lastDate = fullWeekRange[fullWeekRange.length - 1]?.isoDate ?? weekDays[weekDays.length - 1]?.isoDate;
      const timeMinIso = `${firstDate}T00:00:00${VN_OFFSET}`;
      const timeMaxIso = `${lastDate}T23:59:59${VN_OFFSET}`;

      const effectiveCalendarIds = await resolveEffectiveSelectedCalendarIds(
        calState,
        tokenResult.accessToken
      );
      const syncOutput = await syncSelectedGoogleCalendars({
        accessToken: tokenResult.accessToken,
        selectedCalendarIds: effectiveCalendarIds,
        timeMinIso,
        timeMaxIso,
        treatTentativeAsBusy: settings.treatTentativeAsBusy,
        fetchImpl,
      });

      if (syncOutput.syncStatus === 'expired') {
        inMemoryOAuthToken = null;
      }

      const nextState = await updateCalendarState((latest) => ({
        ...latest,
        lastSyncedAt:
          syncOutput.syncStatus === 'connected'
            ? syncOutput.lastSyncedAt
            : latest.lastSyncedAt ?? null,
        lastSyncError:
          syncOutput.syncStatus === 'connected' ? null : syncOutput.errorMessage ?? 'Sync error',
      }));

      const syncVerified = syncOutput.syncStatus === 'connected';
      const activeBookings = syncVerified
        ? await reconcileDeletedGoogleEvents(syncOutput.eventsByCalendar, firstDate, lastDate)
        : bookings;
      const activeLocks = activeBookings.map(normalizeStoredLock);
      const activeBusyIntervals = syncVerified ? syncOutput.busyIntervals : [];

      const slots = computeWeeklyAvailabilityGrid({
        weekDays,
        durationMinutes,
        settings,
        busyIntervals: activeBusyIntervals,
        persistedLocks: activeLocks,
        syncVerified,
      });

      const busyBlocks = computePublicBusyBlocksForWeek({
        weekDays,
        settings,
        busyIntervals: activeBusyIntervals,
        persistedLocks: activeLocks,
        syncVerified,
      });

      return res.json({
        ok: true,
        syncStatus: syncOutput.syncStatus,
        lastSyncedAt: nextState.lastSyncedAt,
        errorMessage: syncVerified ? undefined : syncOutput.errorMessage,
        timezone: VN_TIMEZONE,
        settings: {
          startHour: settings.startHour,
          endHour: settings.endHour,
          unavailableDays: settings.unavailableDays,
          allowedDurations: settings.allowedDurations,
          minNoticeHours: settings.minNoticeHours,
        },
        weekDays,
        slots,
        busyBlocks,
      });
    } catch {
      return res.status(500).json({
        ok: false,
        syncStatus: 'error',
        lastSyncedAt: null,
        errorMessage: 'Unable to verify Google Calendar availability.',
        timezone: VN_TIMEZONE,
        slots: [],
        busyBlocks: [],
      });
    }
  });

  // ---------------------------------------------------------------------------
  // ADMIN GOOGLE CALENDAR CONNECTION & SETTINGS
  // ---------------------------------------------------------------------------
  app.post('/api/calendar/admin/connect', async (req, res) => {
    try {
      const idToken = sanitizePlainText(req.body?.idToken, 4000) || String(req.headers['x-firebase-id-token'] || '').trim();
      const accessToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';

      if (!accessToken) {
        return res.status(400).json({ ok: false, error: 'Missing Google Calendar accessToken' });
      }

      // Verify caller's Firebase ID token if provided / configured
      let verifiedEmail = '';
      if (idToken && firebaseWebApiKey) {
        const fbCheck = await verifyFirebaseIdTokenWithApiKey(idToken, firebaseWebApiKey, fetchImpl);
        if (!fbCheck.ok || !fbCheck.email) {
          return res.status(401).json({ ok: false, error: fbCheck.error || 'Invalid Google sign-in session' });
        }
        if (!fbCheck.emailVerified) {
          return res.status(403).json({ ok: false, error: 'Signed-in Google email is not verified.' });
        }
        verifiedEmail = fbCheck.email;
      }

      const tokenInfo = await verifyGoogleAccessTokenInfo(accessToken, fetchImpl);
      if (!tokenInfo.ok) {
        return res.status(401).json({ ok: false, error: tokenInfo.error || 'Invalid Google OAuth token' });
      }

      const effectiveEmail = (verifiedEmail || tokenInfo.email || '').trim();
      if (
        verifiedEmail &&
        tokenInfo.email &&
        verifiedEmail.toLowerCase() !== tokenInfo.email.toLowerCase()
      ) {
        return res.status(403).json({ ok: false, error: 'Token account mismatch' });
      }

      const configuredAdminEmail = (
        process.env.ADMIN_EMAIL?.trim() || 'nnpthu.contact@gmail.com'
      ).toLowerCase();
      if (effectiveEmail.toLowerCase() !== configuredAdminEmail) {
        return res.status(403).json({
          ok: false,
          error: `Only configured admin (${configuredAdminEmail}) can connect this calendar.`,
        });
      }

      const calState = await readCalendarState();
      if (
        calState.adminOwnerEmail &&
        effectiveEmail &&
        calState.adminOwnerEmail.toLowerCase() !== effectiveEmail.toLowerCase()
      ) {
        return res.status(403).json({
          ok: false,
          error: 'Another admin account is currently bound. Disconnect first to switch accounts.',
        });
      }

      const hasCalScope = (tokenInfo.scopes ?? []).some((s) =>
        s.includes('/auth/calendar')
      );
      if ((tokenInfo.scopes ?? []).length > 0 && !hasCalScope) {
        return res.status(403).json({
          ok: false,
          error: 'Google Calendar permissions were not granted. Please grant calendar access.',
        });
      }

      const calListRes = await fetchGoogleCalendarList(accessToken, fetchImpl);
      if (!calListRes.ok) {
        return res.status(calListRes.statusCode || 502).json({
          ok: false,
          error: calListRes.error || 'Could not read Google Calendar list',
        });
      }

      // Include ALL personal & teaching calendars by default unless admin already customized selection
      const availableIds = new Set(calListRes.calendars.map((c) => c.id));
      const primaryCal =
        calListRes.calendars.find((c) => c.primary)?.id ||
        calListRes.calendars[0]?.id ||
        'primary';
      const defaultTeachingIds = calListRes.calendars
        .filter((c) => isDefaultIncludedCalendar(c))
        .map((c) => c.id);

      const existingValidSelected = calState.settings.selectedCalendarIds.filter(
        (id) => id === 'primary' || availableIds.has(id)
      );
      const nextSelected = calState.hasCustomizedCalendars
        ? existingValidSelected.length > 0
          ? existingValidSelected
          : [primaryCal]
        : defaultTeachingIds.length > 0
          ? defaultTeachingIds
          : [primaryCal];

      const nextSettings = sanitizeAdminCalendarSettings({
        ...calState.settings,
        selectedCalendarIds: nextSelected,
        targetBookingCalendarId:
          calState.settings.targetBookingCalendarId === 'primary' ||
          availableIds.has(calState.settings.targetBookingCalendarId)
            ? calState.settings.targetBookingCalendarId
            : primaryCal,
      });

      const weekDays = getWeekDaysVn(new Date(), 0, []);
      const syncCheck = await syncSelectedGoogleCalendars({
        accessToken,
        selectedCalendarIds: nextSettings.selectedCalendarIds,
        timeMinIso: `${weekDays[0].isoDate}T00:00:00${VN_OFFSET}`,
        timeMaxIso: `${weekDays[weekDays.length - 1].isoDate}T23:59:59${VN_OFFSET}`,
        treatTentativeAsBusy: nextSettings.treatTentativeAsBusy,
        fetchImpl,
      });

      const expiresInMs = Math.max(60, (tokenInfo.expiresInSec ?? 3500) - 30) * 1000;
      const updatedState = await updateCalendarState((latest) => ({
        settings: nextSettings,
        adminOwnerEmail: latest.adminOwnerEmail || effectiveEmail || undefined,
        connectedEmail: effectiveEmail || undefined,
        wasConnectedBefore: true,
        hasCustomizedCalendars: Boolean(latest.hasCustomizedCalendars),
        lastSyncedAt: syncCheck.lastSyncedAt ?? new Date().toISOString(),
        lastSyncError: syncCheck.syncStatus === 'connected' ? null : syncCheck.errorMessage ?? null,
      }));

      inMemoryOAuthToken = {
        accessToken,
        expiresAtMs: Date.now() + expiresInMs,
        email: effectiveEmail || 'Connected Google Account',
      };
      cachedAutoCalendarIds = null;

      return res.json({
        ok: true,
        syncStatus: syncCheck.syncStatus,
        connectedEmail: updatedState.connectedEmail,
        lastSyncedAt: updatedState.lastSyncedAt,
        calendars: calListRes.calendars,
        settings: updatedState.settings,
      });
    } catch {
      return res.status(500).json({ ok: false, error: 'Failed to connect Google Calendar' });
    }
  });

  app.post('/api/calendar/admin/disconnect', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

    inMemoryOAuthToken = null;
    cachedAutoCalendarIds = null;
    await updateCalendarState((latest) => ({
      settings: latest.settings,
      adminOwnerEmail: undefined,
      connectedEmail: undefined,
      wasConnectedBefore: false,
      hasCustomizedCalendars: latest.hasCustomizedCalendars,
      lastSyncedAt: null,
      lastSyncError: null,
    }));
    return res.json({ ok: true, syncStatus: 'disconnected' });
  });

  app.get('/api/calendar/admin/status', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

    const rawOffset = Number(req.query.weekOffset ?? 0);
    const weekOffset = Number.isFinite(rawOffset)
      ? Math.max(-1, Math.min(6, Math.trunc(rawOffset)))
      : 0;

    const calState = await readCalendarState();
    const tokenResult = await resolveLiveOAuthToken(calState);

    if (!tokenResult.ok) {
      return res.json({
        ok: true,
        syncStatus: tokenResult.syncStatus,
        connectedEmail: calState.connectedEmail ?? null,
        lastSyncedAt: calState.lastSyncedAt ?? null,
        lastSyncError: calState.lastSyncError ?? null,
        settings: calState.settings,
        calendars: [] as GoogleCalendarListEntry[],
        eventsByCalendar: {},
      });
    }

    const calListRes = await fetchGoogleCalendarList(tokenResult.accessToken, fetchImpl);
    const weekDays = getWeekDaysVn(new Date(), weekOffset, []);
    const firstDate = weekDays[0]?.isoDate;
    const lastDate = weekDays[weekDays.length - 1]?.isoDate;
    const effectiveCalendarIds = await resolveEffectiveSelectedCalendarIds(
      calState,
      tokenResult.accessToken
    );
    const syncOutput = await syncSelectedGoogleCalendars({
      accessToken: tokenResult.accessToken,
      selectedCalendarIds: effectiveCalendarIds,
      timeMinIso: `${firstDate}T00:00:00${VN_OFFSET}`,
      timeMaxIso: `${lastDate}T23:59:59${VN_OFFSET}`,
      treatTentativeAsBusy: calState.settings.treatTentativeAsBusy,
      fetchImpl,
    });

    if (syncOutput.syncStatus === 'expired') {
      inMemoryOAuthToken = null;
    } else if (syncOutput.syncStatus === 'connected') {
      await reconcileDeletedGoogleEvents(syncOutput.eventsByCalendar, firstDate, lastDate);
    }

    const nextState = await updateCalendarState((latest) => ({
      ...latest,
      lastSyncedAt:
        syncOutput.syncStatus === 'connected'
          ? syncOutput.lastSyncedAt
          : latest.lastSyncedAt ?? null,
      lastSyncError:
        syncOutput.syncStatus === 'connected'
          ? null
          : syncOutput.errorMessage ?? calListRes.error ?? 'Calendar sync error',
    }));

    return res.json({
      ok: true,
      syncStatus: syncOutput.syncStatus,
      connectedEmail: calState.connectedEmail ?? tokenResult.email,
      lastSyncedAt: nextState.lastSyncedAt,
      lastSyncError: nextState.lastSyncError,
      settings: nextState.settings,
      calendars: calListRes.ok ? calListRes.calendars : [],
      eventsByCalendar: syncOutput.eventsByCalendar,
    });
  });

  app.put('/api/calendar/admin/settings', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

    const nextState = await updateCalendarState((latest) => {
      const nextSettings = sanitizeAdminCalendarSettings({
        ...latest.settings,
        ...(req.body ?? {}),
      });
      return {
        ...latest,
        settings: nextSettings,
        hasCustomizedCalendars: true,
      };
    });
    cachedAutoCalendarIds = null;
    return res.json({ ok: true, settings: nextState.settings });
  });

  app.post('/api/calendar/admin/refresh', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

    const calState = await readCalendarState();
    const tokenResult = await resolveLiveOAuthToken(calState);
    if (!tokenResult.ok) {
      return res.json({
        ok: false,
        syncStatus: tokenResult.syncStatus,
        lastSyncedAt: calState.lastSyncedAt ?? null,
        error: 'Google Calendar authorization missing or expired.',
      });
    }

    const weekDays = getWeekDaysVn(new Date(), 0, []);
    const effectiveCalendarIds = await resolveEffectiveSelectedCalendarIds(
      calState,
      tokenResult.accessToken
    );
    const syncOutput = await syncSelectedGoogleCalendars({
      accessToken: tokenResult.accessToken,
      selectedCalendarIds: effectiveCalendarIds,
      timeMinIso: `${weekDays[0].isoDate}T00:00:00${VN_OFFSET}`,
      timeMaxIso: `${weekDays[weekDays.length - 1].isoDate}T23:59:59${VN_OFFSET}`,
      treatTentativeAsBusy: calState.settings.treatTentativeAsBusy,
      fetchImpl,
    });

    if (syncOutput.syncStatus === 'expired') {
      inMemoryOAuthToken = null;
    }

    const nextState: StoredCalendarState = {
      ...calState,
      lastSyncedAt:
        syncOutput.syncStatus === 'connected'
          ? syncOutput.lastSyncedAt
          : calState.lastSyncedAt ?? null,
      lastSyncError: syncOutput.syncStatus === 'connected' ? null : syncOutput.errorMessage ?? null,
    };
    await writeCalendarState(nextState);

    return res.json({
      ok: syncOutput.syncStatus === 'connected',
      syncStatus: syncOutput.syncStatus,
      lastSyncedAt: nextState.lastSyncedAt,
      errorMessage: syncOutput.errorMessage,
    });
  });

  // Protected admin listing — never exposes parent PII to anonymous visitors
  app.get('/api/registrations', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    const list = await readJsonArray<StoredRegistration>(REGISTRATIONS_FILE);
    return res.json({ ok: true, items: list });
  });

  app.get('/api/admin/bookings', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    const list = await readJsonArray<StoredSlotBooking>(SLOT_BOOKINGS_FILE);
    const sanitizedList = list.map(({ actionToken: _omit, ...rest }) => rest);
    return res.json({ ok: true, items: sanitizedList });
  });

  async function applyBookingDecision(
    bookingId: string,
    decision: 'confirm' | 'decline'
  ): Promise<{
    found: boolean;
    booking?: StoredSlotBooking;
    parentEmailStatus?: 'sent' | 'not-configured' | 'failed';
    calendarSyncError?: string;
  }> {
    return withBookingMutex(async () => {
      const bookings = await readJsonArray<StoredSlotBooking>(SLOT_BOOKINGS_FILE);
      const idx = bookings.findIndex((b) => b.id === bookingId);
      if (idx === -1) return { found: false };
      const target = bookings[idx];
      const calState = await readCalendarState();
      const tokenRes = await resolveLiveOAuthToken(calState);

      if (decision === 'confirm') {
        if (target.googleEventId && target.googleCalendarId && tokenRes.ok) {
          const patchRes = await confirmGoogleCalendarBookingEvent({
            accessToken: tokenRes.accessToken,
            calendarId: target.googleCalendarId,
            eventId: target.googleEventId,
            bookingId: target.id,
            childName: target.childName,
            locationLabel: target.locationLabel,
            fetchImpl,
          });
          if (!patchRes.ok) {
            return { found: true, booking: target, calendarSyncError: patchRes.error };
          }
        }

        const updatedBooking: StoredSlotBooking = {
          ...target,
          status: 'trial',
          confirmedAt: new Date().toISOString(),
        };
        const next = [...bookings];
        next[idx] = updatedBooking;
        await writeJsonAtomic(SLOT_BOOKINGS_FILE, next);

        let parentEmailStatus: 'sent' | 'not-configured' | 'failed' = 'not-configured';
        if (updatedBooking.parentEmail) {
          const msg = buildParentConfirmationEmail({
            lang: updatedBooking.lang,
            parentName: updatedBooking.parentName,
            childName: updatedBooking.childName,
            locationLabel: updatedBooking.locationLabel,
            slots: [updatedBooking.readableSlot || `${updatedBooking.isoDate} · ${updatedBooking.timeLabel}`],
            phase: 'confirmed',
            receiptId: updatedBooking.registrationId,
          });
          parentEmailStatus = await sendResendEmail({
            to: updatedBooking.parentEmail,
            subject: msg.subject,
            text: msg.body,
          });
        }
        return { found: true, booking: updatedBooking, parentEmailStatus };
      }

      // Cancel / Decline booking -> only cancel THIS website-owned Google Calendar event
      if (target.googleEventId && target.googleCalendarId) {
        if (!tokenRes.ok) {
          return {
            found: true,
            booking: target,
            calendarSyncError: 'Cannot cancel Google Calendar event while Calendar authorization is disconnected/expired.',
          };
        }
        const cancelRes = await cancelGoogleCalendarBookingEvent({
          accessToken: tokenRes.accessToken,
          calendarId: target.googleCalendarId,
          eventId: target.googleEventId,
          expectedBookingId: target.id,
          fetchImpl,
        });
        if (!cancelRes.ok) {
          return { found: true, booking: target, calendarSyncError: cancelRes.error };
        }
      }

      const next = bookings.filter((b) => b.id !== bookingId);
      await writeJsonAtomic(SLOT_BOOKINGS_FILE, next);

      let parentEmailStatus: 'sent' | 'not-configured' | 'failed' = 'not-configured';
      if (target.parentEmail) {
        const msg = buildParentConfirmationEmail({
          lang: target.lang,
          parentName: target.parentName,
          childName: target.childName,
          locationLabel: target.locationLabel,
          slots: [target.readableSlot || `${target.isoDate} · ${target.timeLabel}`],
          phase: 'declined',
          receiptId: target.registrationId,
        });
        parentEmailStatus = await sendResendEmail({
          to: target.parentEmail,
          subject: msg.subject,
          text: msg.body,
        });
      }
      return { found: true, booking: target, parentEmailStatus };
    });
  }

  app.post('/api/admin/bookings/:id/confirm', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    const bookingId = sanitizePlainText(req.params.id, 80);
    const result = await applyBookingDecision(bookingId, 'confirm');
    if (!result.found || !result.booking) {
      return res.status(404).json({ ok: false, error: 'Booking not found' });
    }
    if (result.calendarSyncError) {
      return res.status(502).json({ ok: false, error: result.calendarSyncError });
    }
    const { actionToken: _omit, ...safeBooking } = result.booking;
    return res.json({
      ok: true,
      booking: safeBooking,
      parentEmailStatus: result.parentEmailStatus,
    });
  });

  app.post('/api/admin/bookings/:id/cancel', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    const bookingId = sanitizePlainText(req.params.id, 80);
    const result = await applyBookingDecision(bookingId, 'decline');
    if (!result.found) {
      return res.status(404).json({ ok: false, error: 'Booking not found' });
    }
    if (result.calendarSyncError) {
      return res.status(502).json({ ok: false, error: result.calendarSyncError });
    }
    return res.json({ ok: true, parentEmailStatus: result.parentEmailStatus });
  });

  app.post('/api/admin/bookings/:id/decline', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    const bookingId = sanitizePlainText(req.params.id, 80);
    const result = await applyBookingDecision(bookingId, 'decline');
    if (!result.found) {
      return res.status(404).json({ ok: false, error: 'Booking not found' });
    }
    if (result.calendarSyncError) {
      return res.status(502).json({ ok: false, error: result.calendarSyncError });
    }
    return res.json({ ok: true, parentEmailStatus: result.parentEmailStatus });
  });

  app.post('/api/admin/bookings/:id/reschedule', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

    const bookingId = sanitizePlainText(req.params.id, 80);
    const isoDate = sanitizePlainText(req.body?.isoDate, 20);
    const startHHMM = sanitizePlainText(req.body?.startHHMM, 10);
    const rawDuration = Number(req.body?.durationMinutes ?? 60);
    const durationMinutes: LessonDurationMinutes =
      rawDuration === 45 || rawDuration === 60 || rawDuration === 90 || rawDuration === 120
        ? rawDuration
        : 60;

    const startMinutes = parseHHMMToMinutes(startHHMM);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate) || startMinutes === null) {
      return res.status(400).json({ ok: false, error: 'Invalid isoDate or startHHMM' });
    }

    return withBookingMutex(async () => {
      const bookings = await readJsonArray<StoredSlotBooking>(SLOT_BOOKINGS_FILE);
      const idx = bookings.findIndex((b) => b.id === bookingId);
      if (idx === -1) {
        return res.status(404).json({ ok: false, error: 'Booking not found' });
      }
      const target = bookings[idx];
      const calState = await readCalendarState();
      const tokenRes = await resolveLiveOAuthToken(calState);
      if (!tokenRes.ok) {
        return res.status(503).json({
          ok: false,
          error: 'Google Calendar authorization required to reschedule and verify conflicts.',
        });
      }

      const effectiveCalendarIds = await resolveEffectiveSelectedCalendarIds(
        calState,
        tokenRes.accessToken
      );
      const syncOut = await syncSelectedGoogleCalendars({
        accessToken: tokenRes.accessToken,
        selectedCalendarIds: effectiveCalendarIds,
        timeMinIso: `${isoDate}T00:00:00${VN_OFFSET}`,
        timeMaxIso: `${isoDate}T23:59:59${VN_OFFSET}`,
        treatTentativeAsBusy: calState.settings.treatTentativeAsBusy,
        excludeGoogleEventId: target.googleEventId,
        fetchImpl,
      });

      if (syncOut.syncStatus !== 'connected') {
        return res.status(503).json({
          ok: false,
          error: syncOut.errorMessage || 'Unable to verify Google Calendar availability for new slot.',
        });
      }

      const conflict = evaluateSlotAvailability({
        isoDate,
        startMinutes,
        durationMinutes,
        settings: calState.settings,
        busyIntervals: syncOut.busyIntervals,
        persistedLocks: bookings.map(normalizeStoredLock),
        syncVerified: true,
        excludeBookingId: target.id,
      });

      if (!conflict.available) {
        return res.status(409).json({
          ok: false,
          code: 'SLOT_CONFLICT',
          reason: conflict.reason,
          error: 'Requested reschedule time overlaps an existing calendar event or restriction.',
        });
      }

      if (target.googleEventId && target.googleCalendarId) {
        const patchRes = await rescheduleGoogleCalendarBookingEvent({
          accessToken: tokenRes.accessToken,
          calendarId: target.googleCalendarId,
          eventId: target.googleEventId,
          isoDate,
          startMinutes,
          durationMinutes,
          fetchImpl,
        });
        if (!patchRes.ok) {
          return res.status(502).json({ ok: false, error: patchRes.error });
        }
      }

      const endHHMM = formatMinutesHHMM(startMinutes + durationMinutes);
      const startMs = vnDateTimeToUtcMs(isoDate, startMinutes);
      const endMs = startMs + durationMinutes * 60_000;
      const newSlotId = `${isoDate}|${startHHMM}|${durationMinutes}`;
      const newTimeLabel = `${startHHMM} - ${endHHMM}`;

      const updated: StoredSlotBooking = {
        ...target,
        slotId: newSlotId,
        isoDate,
        startHHMM,
        durationMinutes,
        startMs,
        endMs,
        timeLabel: newTimeLabel,
        readableSlot: `${isoDate} · ${startHHMM}–${endHHMM} (${durationMinutes}m)`,
      };
      const next = [...bookings];
      next[idx] = updated;
      await writeJsonAtomic(SLOT_BOOKINGS_FILE, next);

      const { actionToken: _omit, ...safeBooking } = updated;
      return res.json({ ok: true, booking: safeBooking });
    });
  });

  // 1-click email link confirmation / cancel verified via per-booking cryptographic token
  app.get('/api/bookings/action', async (req, res) => {
    const bookingId = sanitizePlainText(req.query.id, 80);
    const token = sanitizePlainText(req.query.token, 120);
    const action = req.query.action === 'confirm' ? 'confirm' : req.query.action === 'decline' ? 'decline' : null;
    if (!bookingId || !token || !action) {
      return res.status(400).send('Invalid booking confirmation link.');
    }

    const bookings = await readJsonArray<StoredSlotBooking>(SLOT_BOOKINGS_FILE);
    const found = bookings.find((b) => b.id === bookingId);
    if (!found || !safeTokenMatch(token, found.actionToken)) {
      return res.status(403).send('Invalid or expired booking token.');
    }

    const result = await applyBookingDecision(bookingId, action);
    if (!result.found) {
      return res.status(404).send('Booking not found.');
    }
    if (result.calendarSyncError) {
      return res.status(502).send(escapeHtml(result.calendarSyncError));
    }

    const statusText =
      action === 'confirm'
        ? `Confirmed Trial (${escapeHtml(found.locationLabel)}) — ${escapeHtml(found.isoDate)} ${escapeHtml(found.timeLabel)}`
        : `Cancelled booking & updated Google Calendar — ${escapeHtml(found.isoDate)} ${escapeHtml(found.timeLabel)}`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(
      `<!doctype html><html><body style="font-family:sans-serif;padding:32px;background:#fafdf8;color:#2f462c;"><h2>Kayla Phonics Schedule Updated</h2><p>${statusText}</p></body></html>`
    );
  });

  // ---------------------------------------------------------------------------
  // REGISTRATION & ATOMIC DOUBLE-BOOKING-SAFE GOOGLE CALENDAR BOOKING CREATION
  // ---------------------------------------------------------------------------
  app.post('/api/registrations', async (req, res) => {
    try {
      const check = validateRegistrationPayload(req.body ?? {});
      if (!check.valid) {
        return res.status(400).json({
          ok: false,
          error: 'Validation failed',
          fields: check.errors,
        });
      }

      const slotIds = check.sanitized.selectedTrialSlotIds ?? [];
      const { locationLabel, isOnline } = deriveBookingLocation(
        check.sanitized.selectedAreas,
        check.sanitized.preferredFormat,
        check.sanitized.livingArea
      );

      const bookingResult = await withBookingMutex(async () => {
        const now = new Date();
        const record: StoredRegistration = {
          id: `reg_${now.getTime()}_${crypto.randomBytes(3).toString('hex')}`,
          ...check.sanitized,
          lang: check.sanitized.lang ?? 'vi',
          status: 'received',
          createdAt: now.toISOString(),
        };

        const createdBookings: StoredSlotBooking[] = [];

        if (slotIds.length > 0) {
          const parsedSlots = slotIds
            .map((rawId, i) => ({
              rawId,
              readable: check.sanitized.selectedTrialSlots?.[i] || '',
              decoded: decodeScheduleSlotId(rawId),
            }))
            .filter(
              (item): item is {
                rawId: string;
                readable: string;
                decoded: NonNullable<ReturnType<typeof decodeScheduleSlotId>>;
              } => item.decoded !== null
            );

          if (parsedSlots.length === 0) {
            return {
              errorStatus: 400 as const,
              errorBody: { ok: false, error: 'Invalid selected trial slot format.' },
            };
          }

          const calState = await readCalendarState();
          const tokenRes = await resolveLiveOAuthToken(calState);
          if (!tokenRes.ok) {
            return {
              errorStatus: 503 as const,
              errorBody: {
                ok: false,
                code: 'CALENDAR_SYNC_UNAVAILABLE',
                error:
                  'Cannot verify live Google Calendar availability right now. Please reconnect Google Calendar or clear specific slot selections to send a general inquiry.',
              },
            };
          }

          const sortedDates = parsedSlots.map((p) => p.decoded.isoDate).sort();
          const timeMinIso = `${sortedDates[0]}T00:00:00${VN_OFFSET}`;
          const timeMaxIso = `${sortedDates[sortedDates.length - 1]}T23:59:59${VN_OFFSET}`;

          // 1. Live Google Calendar FreeBusy + Events conflict verification across all selected/auto calendars
          const effectiveCalendarIds = await resolveEffectiveSelectedCalendarIds(
            calState,
            tokenRes.accessToken
          );
          const syncOut = await syncSelectedGoogleCalendars({
            accessToken: tokenRes.accessToken,
            selectedCalendarIds: effectiveCalendarIds,
            timeMinIso,
            timeMaxIso,
            treatTentativeAsBusy: calState.settings.treatTentativeAsBusy,
            fetchImpl,
          });

          if (syncOut.syncStatus !== 'connected') {
            if (syncOut.syncStatus === 'expired') inMemoryOAuthToken = null;
            return {
              errorStatus: 503 as const,
              errorBody: {
                ok: false,
                code: 'CALENDAR_SYNC_UNAVAILABLE',
                error:
                  syncOut.errorMessage ||
                  'Google Calendar synchronization failed. Booking temporarily blocked to avoid conflicts.',
              },
            };
          }

          const existingBookings = await readJsonArray<StoredSlotBooking>(SLOT_BOOKINGS_FILE);
          const allLocks: PersistedBookingLock[] = existingBookings.map(normalizeStoredLock);

          // 2. Validate every requested slot (checking entire duration overlap + preventing intra-batch overlap)
          for (const item of parsedSlots) {
            const startMin = parseHHMMToMinutes(item.decoded.startHHMM)!;
            const evalRes = evaluateSlotAvailability({
              isoDate: item.decoded.isoDate,
              startMinutes: startMin,
              durationMinutes: item.decoded.durationMinutes,
              settings: calState.settings,
              busyIntervals: syncOut.busyIntervals,
              persistedLocks: allLocks,
              syncVerified: true,
              nowMs: now.getTime(),
            });

            if (!evalRes.available) {
              return {
                errorStatus: 409 as const,
                errorBody: {
                  ok: false,
                  code: 'SLOT_CONFLICT',
                  conflictingSlotId: item.rawId,
                  reason: evalRes.reason,
                  error:
                    'This time slot is no longer available (it overlaps an existing calendar event or another parent booking). Please pick an open green-selectable slot.',
                },
              };
            }

            // Reserve against intra-request duplicates
            allLocks.push({
              id: 'pending-check',
              slotId: item.rawId,
              isoDate: item.decoded.isoDate,
              startHHMM: item.decoded.startHHMM,
              durationMinutes: item.decoded.durationMinutes,
              startMs: item.decoded.startMs,
              endMs: item.decoded.endMs,
              status: 'pending',
            });
          }

          // 3. Create real Google Calendar event(s) for each validated slot
          const targetCalendarId = calState.settings.targetBookingCalendarId || 'primary';
          for (const item of parsedSlots) {
            const startMin = parseHHMMToMinutes(item.decoded.startHHMM)!;
            const endHHMM = formatMinutesHHMM(startMin + item.decoded.durationMinutes);
            const bookingId = `bk_${now.getTime()}_${crypto.randomBytes(4).toString('hex')}`;

            const evRes = await createGoogleCalendarBookingEvent({
              accessToken: tokenRes.accessToken,
              calendarId: targetCalendarId,
              bookingId,
              slotId: item.rawId,
              isoDate: item.decoded.isoDate,
              startMinutes: startMin,
              durationMinutes: item.decoded.durationMinutes,
              childName: record.childName,
              parentName: record.parentName,
              parentEmail: record.parentEmail || '',
              parentContact: record.parentContact,
              locationLabel,
              pathways: record.selectedPathways ?? [],
              englishLevel: record.englishLevel,
              goal: record.goal,
              fetchImpl,
            });

            if (!evRes.ok || !evRes.eventId) {
              // Roll back any Google Calendar events already created in this multi-slot batch
              for (const created of createdBookings) {
                if (created.googleEventId && created.googleCalendarId) {
                  await cancelGoogleCalendarBookingEvent({
                    accessToken: tokenRes.accessToken,
                    calendarId: created.googleCalendarId,
                    eventId: created.googleEventId,
                    expectedBookingId: created.id,
                    fetchImpl,
                  });
                }
              }
              return {
                errorStatus: 502 as const,
                errorBody: {
                  ok: false,
                  code: 'CALENDAR_WRITE_FAILED',
                  error:
                    evRes.error ||
                    'Could not create the booking event on Google Calendar. Please reconnect Calendar and try again.',
                },
              };
            }

            createdBookings.push({
              id: bookingId,
              slotId: item.rawId,
              isoDate: item.decoded.isoDate,
              timeLabel: `${item.decoded.startHHMM} - ${endHHMM}`,
              startHHMM: item.decoded.startHHMM,
              durationMinutes: item.decoded.durationMinutes,
              startMs: item.decoded.startMs,
              endMs: item.decoded.endMs,
              readableSlot:
                item.readable ||
                `${item.decoded.isoDate} · ${item.decoded.startHHMM}–${endHHMM} (${item.decoded.durationMinutes}m)`,
              status: 'pending',
              locationLabel,
              isOnline,
              registrationId: record.id,
              parentName: record.parentName,
              parentEmail: record.parentEmail || '',
              childName: record.childName,
              lang: record.lang,
              actionToken: crypto.randomBytes(24).toString('hex'),
              googleCalendarId: targetCalendarId,
              googleEventId: evRes.eventId,
              createdAt: now.toISOString(),
            });
          }

          await writeJsonAtomic(
            SLOT_BOOKINGS_FILE,
            [...createdBookings, ...existingBookings].slice(0, 500)
          );
        }

        const existing = await readJsonArray<StoredRegistration>(REGISTRATIONS_FILE);
        await writeJsonAtomic(REGISTRATIONS_FILE, [record, ...existing].slice(0, 500));

        return { record, createdBookings };
      });

      if ('errorStatus' in bookingResult && typeof bookingResult.errorStatus === 'number') {
        return res.status(bookingResult.errorStatus).json(bookingResult.errorBody);
      }

      const { record, createdBookings } = bookingResult;

      // Translate registration to English for nnpthu.contact@gmail.com
      const translatedFreeText = await maybeTranslateFreeTextToEnglish({
        lang: record.lang,
        goal: record.goal,
        school: record.childSchool,
        nationality: record.childNationality,
      });

      const englishEmail = buildEnglishTeacherRegistrationEmail(
        {
          receiptId: record.id,
          lang: record.lang,
          parentName: record.parentName,
          parentEmail: record.parentEmail,
          parentContact: record.parentContact,
          childName: record.childName,
          childGender: record.childGender,
          childBirthYear: record.childBirthYear,
          childNationality: record.childNationality,
          childSchool: record.childSchool,
          livingArea: record.livingArea,
          englishLevel: record.englishLevel,
          selectedAreas: record.selectedAreas,
          selectedPathways: record.selectedPathways,
          selectedTrialSlots: record.selectedTrialSlots,
          goal: record.goal,
          submittedAt: record.createdAt,
        },
        translatedFreeText
      );

      const appBaseUrl = process.env.APP_URL?.trim().replace(/\/+$/, '');
      const emailConfirmLinks =
        appBaseUrl && createdBookings.length > 0
          ? createdBookings.map((b) => ({
              readableSlot: b.readableSlot,
              locationLabel: b.locationLabel,
              confirmUrl: `${appBaseUrl}/api/bookings/action?id=${encodeURIComponent(b.id)}&token=${encodeURIComponent(b.actionToken)}&action=confirm`,
              declineUrl: `${appBaseUrl}/api/bookings/action?id=${encodeURIComponent(b.id)}&token=${encodeURIComponent(b.actionToken)}&action=decline`,
            }))
          : [];

      const confirmLinksBlock =
        emailConfirmLinks.length > 0
          ? [
              '',
              '--- Quick Confirm Links (switches Pending -> Confirmed Trial on Google Calendar) ---',
              ...emailConfirmLinks.map(
                (b) =>
                  `${b.readableSlot} (${b.locationLabel}):\n  Confirm Trial: ${b.confirmUrl}\n  Cancel Booking: ${b.declineUrl}`
              ),
            ].join('\n')
          : '';

      const englishEmailHtml = buildEnglishTeacherRegistrationEmailHtml(
        {
          receiptId: record.id,
          lang: record.lang,
          parentName: record.parentName,
          parentEmail: record.parentEmail,
          parentContact: record.parentContact,
          childName: record.childName,
          childGender: record.childGender,
          childBirthYear: record.childBirthYear,
          childNationality: record.childNationality,
          childSchool: record.childSchool,
          livingArea: record.livingArea,
          englishLevel: record.englishLevel,
          selectedAreas: record.selectedAreas,
          selectedPathways: record.selectedPathways,
          selectedTrialSlots: record.selectedTrialSlots,
          goal: record.goal,
          submittedAt: record.createdAt,
        },
        translatedFreeText,
        emailConfirmLinks
      );

      const serverEmailStatus = await sendResendEmail({
        to: 'nnpthu.contact@gmail.com',
        subject: englishEmail.subject,
        text: `${englishEmail.body}${confirmLinksBlock}`,
        html: englishEmailHtml,
      });

      let parentEmailStatus: 'sent' | 'not-configured' | 'failed' = 'not-configured';
      if (record.parentEmail) {
        const parentEmailParams = {
          lang: record.lang,
          parentName: record.parentName,
          childName: record.childName,
          locationLabel: record.selectedAreas?.join(', ') || locationLabel,
          slots: record.selectedTrialSlots ?? [],
          phase: 'pending' as const,
          receiptId: record.id,
        };
        const parentMsg = buildParentConfirmationEmail(parentEmailParams);
        parentEmailStatus = await sendResendEmail({
          to: record.parentEmail,
          subject: parentMsg.subject,
          text: parentMsg.body,
          html: buildParentConfirmationEmailHtml(parentEmailParams),
        });
      }

      return res.status(201).json({
        ok: true,
        serverEmailStatus,
        parentEmailStatus,
        englishSummaryText: englishEmail.body,
        createdBookings: createdBookings.map((b) => ({
          id: b.id,
          slotId: b.slotId,
          googleEventId: b.googleEventId,
          status: b.status,
        })),
        receipt: {
          id: record.id,
          planId: record.planId,
          parentName: record.parentName,
          parentEmail: record.parentEmail,
          childName: record.childName,
          preferredFormat: record.preferredFormat,
          preferredSchedule: record.preferredSchedule,
          goal: record.goal,
          childGender: record.childGender,
          childBirthYear: record.childBirthYear,
          childNationality: record.childNationality,
          childSchool: record.childSchool,
          livingArea: record.livingArea,
          englishLevel: record.englishLevel,
          selectedAreas: record.selectedAreas,
          selectedPathways: record.selectedPathways,
          selectedTrialSlots: record.selectedTrialSlots,
          selectedTrialSlotIds: record.selectedTrialSlotIds,
          status: record.status,
          createdAt: record.createdAt,
        },
      });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to save registration' });
    }
  });

  // ---------------------------------------------------------------------------
  // RADISH FEEDBACK GARDEN (Parent Submissions -> Admin Moderation + Media)
  // ---------------------------------------------------------------------------
  app.post('/api/feedback/upload-media', async (req, res) => {
    try {
      const rawDataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
      let base64Body = '';
      if (rawDataUrl.startsWith('data:')) {
        const commaIdx = rawDataUrl.indexOf(',');
        if (commaIdx === -1) {
          return res.status(400).json({ ok: false, error: 'Invalid data URL' });
        }
        base64Body = rawDataUrl.slice(commaIdx + 1);
      } else if (typeof req.body?.base64 === 'string') {
        base64Body = req.body.base64.trim();
      } else {
        return res.status(400).json({ ok: false, error: 'Missing media payload' });
      }

      const estimatedBytes = Math.floor((base64Body.length * 3) / 4);
      if (estimatedBytes === 0 || estimatedBytes > MAX_FEEDBACK_MEDIA_BYTES) {
        return res.status(413).json({
          ok: false,
          error: 'Media file exceeds 18MB limit or is empty.',
        });
      }

      const buf = Buffer.from(base64Body, 'base64');
      if (buf.length === 0 || buf.length > MAX_FEEDBACK_MEDIA_BYTES) {
        return res.status(413).json({
          ok: false,
          error: 'Media file exceeds 18MB limit or is empty.',
        });
      }

      const detected = detectFeedbackMediaMagic(buf);
      if (!detected) {
        return res.status(415).json({
          ok: false,
          error: 'Unsupported media format. Please upload PNG, JPG, GIF, WEBP, MP4, MOV, or WEBM.',
        });
      }

      await fs.mkdir(FEEDBACK_MEDIA_DIR, { recursive: true });
      const fileName = `fb_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${detected.ext}`;
      const targetPath = assertConfinedPath(path.join(FEEDBACK_MEDIA_DIR, fileName));
      await fs.writeFile(targetPath, buf);

      return res.status(201).json({
        ok: true,
        url: `/api/feedback/media/${fileName}`,
        kind: detected.kind,
      });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to upload media file' });
    }
  });

  app.get('/api/feedback/media/:filename', async (req, res) => {
    try {
      const rawName = String(req.params.filename || '').trim();
      if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
        return res.status(400).json({ ok: false, error: 'Invalid filename' });
      }
      const safeName = path.basename(rawName);
      const targetPath = path.resolve(FEEDBACK_MEDIA_DIR, safeName);
      if (!targetPath.startsWith(FEEDBACK_MEDIA_DIR + path.sep)) {
        return res.status(403).json({ ok: false, error: 'Forbidden path' });
      }
      const ext = path.extname(safeName).toLowerCase();
      const mimeMap: Record<string, string> = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.mp4': 'video/mp4',
        '.mov': 'video/quicktime',
        '.webm': 'video/webm',
      };
      const mime = mimeMap[ext];
      if (!mime) {
        return res.status(404).json({ ok: false, error: 'Not found' });
      }
      const bytes = await fs.readFile(targetPath);
      res.setHeader('Content-Type', mime);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(bytes);
    } catch (err) {
      const nodeErr = err as NodeJS.ErrnoException;
      if (nodeErr.code === 'ENOENT') {
        return res.status(404).json({ ok: false, error: 'Media not found' });
      }
      return res.status(500).json({ ok: false, error: 'Unable to read media file' });
    }
  });

  app.get('/api/feedback', async (_req, res) => {
    try {
      const all = await readJsonArray<StoredFeedback>(FEEDBACK_FILE);
      // Only expose approved feedback publicly (or legacy records without a status field)
      const items = all.filter((item) => !item.status || item.status === 'approved');
      return res.json({ ok: true, items });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to load feedback' });
    }
  });

  app.post('/api/feedback', async (req, res) => {
    try {
      const check = validateFeedbackPayload(req.body ?? {});
      if (!check.valid) {
        return res.status(400).json({ ok: false, error: 'Invalid feedback payload' });
      }
      const now = new Date();
      const item: StoredFeedback = {
        id: `fb_${now.getTime()}_${crypto.randomBytes(3).toString('hex')}`,
        ...check.sanitized,
        status: 'pending',
        approvedAt: null,
        verifiedSource: 'parent-submitted',
        createdAt: now.toISOString(),
      };
      const existing = await readJsonArray<StoredFeedback>(FEEDBACK_FILE);
      await writeJsonAtomic(FEEDBACK_FILE, [item, ...existing].slice(0, 300));
      return res.status(201).json({ ok: true, item });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to save feedback' });
    }
  });

  app.get('/api/admin/feedback', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    try {
      const items = await readJsonArray<StoredFeedback>(FEEDBACK_FILE);
      return res.json({ ok: true, items });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to load admin feedback queue' });
    }
  });

  app.patch('/api/admin/feedback/:id', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    try {
      const targetId = sanitizePlainText(req.params.id, 80);
      const existing = await readJsonArray<StoredFeedback>(FEEDBACK_FILE);
      const idx = existing.findIndex((item) => item.id === targetId);
      if (idx === -1) {
        return res.status(404).json({ ok: false, error: 'Feedback not found' });
      }
      const body = req.body ?? {};
      const current = existing[idx];
      const nextStatus: FeedbackModerationStatus =
        body.status === 'approved' || body.status === 'pending'
          ? body.status
          : current.status ?? 'pending';

      const dateRe = /^\d{4}-\d{2}-\d{2}$/;
      const studyStartDate =
        body.studyStartDate === '' || body.studyStartDate === null
          ? ''
          : typeof body.studyStartDate === 'string' && dateRe.test(body.studyStartDate.trim())
            ? body.studyStartDate.trim()
            : current.studyStartDate ?? '';
      const studyEndDate =
        body.studyEndDate === '' || body.studyEndDate === null
          ? ''
          : typeof body.studyEndDate === 'string' && dateRe.test(body.studyEndDate.trim())
            ? body.studyEndDate.trim()
            : current.studyEndDate ?? '';
      const isOngoing =
        typeof body.isOngoing === 'boolean'
          ? body.isOngoing
          : Boolean(current.isOngoing);

      const allowedRadishTypes = new Set<ValidRadishType>([
        'pink_radish',
        'white_daikon',
        'purple_radish',
        'golden_radish',
        'orange_radish',
        'mint_radish',
      ]);
      const radishType =
        typeof body.radishType === 'string' && allowedRadishTypes.has(body.radishType as ValidRadishType)
          ? (body.radishType as ValidRadishType)
          : current.radishType;

      const linkedStudentId =
        body.linkedStudentId === '' || body.linkedStudentId === null
          ? undefined
          : typeof body.linkedStudentId === 'string'
            ? sanitizePlainText(body.linkedStudentId, 80) || undefined
            : current.linkedStudentId;

      const updated: StoredFeedback = {
        ...current,
        radishType,
        status: nextStatus,
        linkedStudentId,
        studyStartDate: studyStartDate || null,
        studyEndDate: isOngoing ? null : studyEndDate || null,
        isOngoing,
        approvedAt:
          nextStatus === 'approved'
            ? current.approvedAt || new Date().toISOString()
            : null,
      };
      const next = [...existing];
      next[idx] = updated;
      await writeJsonAtomic(FEEDBACK_FILE, next);
      return res.json({ ok: true, item: updated });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to update feedback' });
    }
  });

  app.delete('/api/admin/feedback/:id', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    try {
      const targetId = sanitizePlainText(req.params.id, 80);
      const existing = await readJsonArray<StoredFeedback>(FEEDBACK_FILE);
      const found = existing.find((item) => item.id === targetId);
      if (!found) {
        return res.status(404).json({ ok: false, error: 'Feedback not found' });
      }
      if (found.mediaUrl && found.mediaUrl.startsWith('/api/feedback/media/')) {
        const safeName = path.basename(found.mediaUrl.replace('/api/feedback/media/', ''));
        if (/^[a-zA-Z0-9._-]+$/.test(safeName)) {
          const mediaPath = path.resolve(FEEDBACK_MEDIA_DIR, safeName);
          if (mediaPath.startsWith(FEEDBACK_MEDIA_DIR + path.sep)) {
            await fs.unlink(mediaPath).catch(() => undefined);
          }
        }
      }
      await writeJsonAtomic(
        FEEDBACK_FILE,
        existing.filter((item) => item.id !== targetId)
      );
      return res.json({ ok: true });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to delete feedback' });
    }
  });

  // ---------------------------------------------------------------------------
  // CAFE PARTNER TUTORS DIRECTORY (Zalo / KakaoTalk / Signature Drink Cup)
  // ---------------------------------------------------------------------------
  app.get('/api/partners', async (_req, res) => {
    try {
      const items = await readJsonArray<StoredPartner>(PARTNERS_FILE);
      return res.json({ ok: true, items });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to load partners' });
    }
  });

  app.post('/api/partners', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    try {
      const check = validatePartnerPayload(req.body ?? {});
      if (!check.valid) {
        return res.status(400).json({ ok: false, error: 'Invalid partner tutor payload' });
      }
      const now = new Date();
      const existing = await readJsonArray<StoredPartner>(PARTNERS_FILE);
      const item: StoredPartner = {
        id: `cafe-partner-${now.getTime()}_${crypto.randomBytes(3).toString('hex')}`,
        ...check.sanitized,
        fishColor: FISH_SWATCHES[existing.length % FISH_SWATCHES.length],
        createdAt: now.toISOString(),
      };
      await writeJsonAtomic(PARTNERS_FILE, [...existing, item].slice(0, 100));
      return res.status(201).json({ ok: true, item });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to save partner tutor' });
    }
  });

  app.delete('/api/partners/:id', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    try {
      const targetId = sanitizePlainText(req.params.id, 80);
      const existing = await readJsonArray<StoredPartner>(PARTNERS_FILE);
      const next = existing.filter((item) => item.id !== targetId);
      if (next.length === existing.length) {
        return res.status(404).json({ ok: false, error: 'Partner tutor not found' });
      }
      await writeJsonAtomic(PARTNERS_FILE, next);
      return res.json({ ok: true });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to delete partner tutor' });
    }
  });

  // ---------------------------------------------------------------------------
  // STUDENT FISH POND (OWNER-ONLY UPLOAD, PUBLIC VIEW)
  // ---------------------------------------------------------------------------
  app.get('/api/students', async (_req, res) => {
    try {
      const items = await readJsonArray<StoredStudentFish>(STUDENTS_FILE);
      return res.json({ ok: true, items });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to load students' });
    }
  });

  app.post('/api/students', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    try {
      const check = validateStudentFishPayload(req.body ?? {});
      if (!check.valid) {
        return res.status(400).json({ ok: false, error: 'Invalid student fish payload' });
      }
      const now = new Date();
      const existing = await readJsonArray<StoredStudentFish>(STUDENTS_FILE);
      const item: StoredStudentFish = {
        id: `student-fish-${now.getTime()}_${crypto.randomBytes(3).toString('hex')}`,
        ...check.sanitized,
        createdAt: now.toISOString(),
      };
      await writeJsonAtomic(STUDENTS_FILE, [item, ...existing].slice(0, 200));
      return res.status(201).json({ ok: true, item });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to save student fish' });
    }
  });

  app.delete('/api/students/:id', async (req, res) => {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    try {
      const targetId = sanitizePlainText(req.params.id, 80);
      const existing = await readJsonArray<StoredStudentFish>(STUDENTS_FILE);
      const next = existing.filter((item) => item.id !== targetId);
      if (next.length === existing.length) {
        return res.status(404).json({ ok: false, error: 'Student not found' });
      }
      await writeJsonAtomic(STUDENTS_FILE, next);
      return res.json({ ok: true });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to delete student fish' });
    }
  });

  // ---------------------------------------------------------------------------
  // BOOK LIBRARY CATALOG & PERSISTENT COVER STORAGE APIS
  // ---------------------------------------------------------------------------
  app.get('/api/library/books', async (_req, res) => {
    try {
      const catalog = await readBookLibraryCatalog();
      return res.json({ ok: true, catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to load book library catalog' });
    }
  });

  app.get('/api/library/covers/:filename', async (req, res) => {
    try {
      const rawName = String(req.params.filename || '').trim();
      if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
        return res.status(400).json({ ok: false, error: 'Invalid filename' });
      }
      const safeName = path.basename(rawName);
      const targetPath = path.resolve(BOOK_COVERS_DIR, safeName);
      if (!targetPath.startsWith(BOOK_COVERS_DIR + path.sep)) {
        return res.status(403).json({ ok: false, error: 'Forbidden path' });
      }
      const ext = path.extname(safeName).toLowerCase();
      const contentType =
        ext === '.png'
          ? 'image/png'
          : ext === '.jpg' || ext === '.jpeg'
          ? 'image/jpeg'
          : ext === '.webp'
          ? 'image/webp'
          : ext === '.gif'
          ? 'image/gif'
          : null;
      if (!contentType) {
        return res.status(404).json({ ok: false, error: 'Unsupported cover format' });
      }
      const data = await fs.readFile(targetPath);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.send(data);
    } catch (err) {
      const nodeErr = err as NodeJS.ErrnoException;
      if (nodeErr.code === 'ENOENT') {
        return res.status(404).json({ ok: false, error: 'Cover image not found' });
      }
      return res.status(500).json({ ok: false, error: 'Unable to read cover image' });
    }
  });

  app.post('/api/admin/library/upload-cover', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) {
        return res.status(auth.status).json({ ok: false, error: auth.error });
      }
      const check = validateCoverImageDataUrl(req.body?.dataUrl, req.body?.fileName);
      if (!check.ok) {
        return res.status(400).json({ ok: false, error: check.error });
      }
      await fs.mkdir(BOOK_COVERS_DIR, { recursive: true });
      const fileName = `cover_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${check.ext}`;
      const targetPath = assertConfinedPath(path.join(BOOK_COVERS_DIR, fileName));
      await fs.writeFile(targetPath, check.buffer);
      return res.status(201).json({
        ok: true,
        imageUrl: `/api/library/covers/${fileName}`,
      });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to store uploaded cover image' });
    }
  });

  app.post('/api/admin/library/series', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const title = cleanLibraryText(req.body?.title, 140);
      if (!title) return res.status(400).json({ ok: false, error: 'Series title is required.' });

      const nowIso = new Date().toISOString();
      const created: BookSeries = {
        id: `series_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        title,
        subtitle: cleanLibraryText(req.body?.subtitle, 200),
        publisher: cleanLibraryText(req.body?.publisher, 140) || 'Kayla Phonics',
        description: cleanLibraryText(req.body?.description, 1000),
        category: cleanLibraryText(req.body?.category, 80) || 'Phonics & Early Reading',
        subject: cleanLibraryText(req.body?.subject, 80) || 'English',
        age_group_summary: cleanLibraryText(req.body?.age_group_summary, 80) || 'All ages',
        cover_image_url: cleanImageUrl(req.body?.cover_image_url),
        accent_color_hex: cleanHexColor(req.body?.accent_color_hex, '#4E7B4C'),
        sort_order: Number.isFinite(Number(req.body?.sort_order))
          ? Math.trunc(Number(req.body.sort_order))
          : 99,
        created_at: nowIso,
        updated_at: nowIso,
      };

      const outcome = await updateBookLibraryCatalog((latest) => ({
        next: {
          ...latest,
          series: [...latest.series, created],
        },
        result: created,
      }));
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.status(201).json({ ok: true, series: outcome.result, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to create book series' });
    }
  });

  app.put('/api/admin/library/series/:id', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const id = cleanLibraryText(req.params.id, 80);
      const outcome = await updateBookLibraryCatalog((latest) => {
        const idx = latest.series.findIndex((s) => s.id === id);
        if (idx < 0) return { errorStatus: 404, error: 'Series not found.' };
        const prev = latest.series[idx];
        const title = cleanLibraryText(req.body?.title, 140) || prev.title;
        const updated: BookSeries = {
          ...prev,
          title,
          subtitle:
            req.body?.subtitle !== undefined ? cleanLibraryText(req.body.subtitle, 200) : prev.subtitle,
          publisher:
            req.body?.publisher !== undefined
              ? cleanLibraryText(req.body.publisher, 140) || prev.publisher
              : prev.publisher,
          description:
            req.body?.description !== undefined
              ? cleanLibraryText(req.body.description, 1000)
              : prev.description,
          category:
            req.body?.category !== undefined
              ? cleanLibraryText(req.body.category, 80) || prev.category
              : prev.category,
          subject:
            req.body?.subject !== undefined
              ? cleanLibraryText(req.body.subject, 80) || prev.subject
              : prev.subject,
          age_group_summary:
            req.body?.age_group_summary !== undefined
              ? cleanLibraryText(req.body.age_group_summary, 80)
              : prev.age_group_summary,
          cover_image_url:
            req.body?.cover_image_url !== undefined
              ? cleanImageUrl(req.body.cover_image_url)
              : prev.cover_image_url,
          accent_color_hex:
            req.body?.accent_color_hex !== undefined
              ? cleanHexColor(req.body.accent_color_hex, prev.accent_color_hex)
              : prev.accent_color_hex,
          sort_order:
            req.body?.sort_order !== undefined && Number.isFinite(Number(req.body.sort_order))
              ? Math.trunc(Number(req.body.sort_order))
              : prev.sort_order,
          updated_at: new Date().toISOString(),
        };
        const nextSeries = [...latest.series];
        nextSeries[idx] = updated;
        return { next: { ...latest, series: nextSeries }, result: updated };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.json({ ok: true, series: outcome.result, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to update book series' });
    }
  });

  app.delete('/api/admin/library/series/:id', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const id = cleanLibraryText(req.params.id, 80);
      const outcome = await updateBookLibraryCatalog((latest) => {
        if (!latest.series.some((s) => s.id === id)) {
          return { errorStatus: 404, error: 'Series not found.' };
        }
        const removedLevelIds = new Set(
          latest.levels.filter((l) => l.book_series_id === id).map((l) => l.id)
        );
        const removedUnitIds = new Set(
          latest.units.filter((u) => removedLevelIds.has(u.book_level_id)).map((u) => u.id)
        );
        return {
          next: {
            ...latest,
            series: latest.series.filter((s) => s.id !== id),
            levels: latest.levels.filter((l) => l.book_series_id !== id),
            units: latest.units.filter((u) => !removedLevelIds.has(u.book_level_id)),
            lessons: latest.lessons.filter((ls) => !removedUnitIds.has(ls.unit_id)),
          },
          result: { id },
        };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.json({ ok: true, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to delete book series' });
    }
  });

  app.post('/api/admin/library/levels', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const book_series_id = cleanLibraryText(req.body?.book_series_id, 80);
      const level_name = cleanLibraryText(req.body?.level_name, 140);
      if (!book_series_id || !level_name) {
        return res.status(400).json({ ok: false, error: 'Series ID and level name are required.' });
      }

      const outcome = await updateBookLibraryCatalog((latest) => {
        if (!latest.series.some((s) => s.id === book_series_id)) {
          return { errorStatus: 404, error: 'Parent series not found.' };
        }
        const existingCount = latest.levels.filter((l) => l.book_series_id === book_series_id).length;
        const levelNum = Number.isFinite(Number(req.body?.level_number))
          ? Math.trunc(Number(req.body.level_number))
          : existingCount + 1;
        const created: BookLevel = {
          id: `level_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          book_series_id,
          level_number: levelNum,
          level_code: cleanLibraryText(req.body?.level_code, 16) || String(levelNum),
          level_name,
          subtitle: cleanLibraryText(req.body?.subtitle, 200),
          age_group: cleanLibraryText(req.body?.age_group, 80) || '4 – 8 tuổi',
          description: cleanLibraryText(req.body?.description, 1000),
          prerequisites: cleanLibraryText(req.body?.prerequisites, 400),
          learning_objectives: cleanStringList(req.body?.learning_objectives, 20, 240),
          expected_outcomes: cleanStringList(req.body?.expected_outcomes, 20, 240),
          cover_image_url: cleanImageUrl(req.body?.cover_image_url),
          sample_pages: cleanImageUrlList(req.body?.sample_pages, 12),
          isbn: cleanLibraryText(req.body?.isbn, 32),
          accent_color_hex: cleanHexColor(req.body?.accent_color_hex, '#4E7B4C'),
          soft_tint_hex: cleanHexColor(req.body?.soft_tint_hex, '#F4F8F2'),
          linked_plan_id: 'phonics-cvc',
          sort_order: existingCount + 1,
        };
        return {
          next: { ...latest, levels: [...latest.levels, created] },
          result: created,
        };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.status(201).json({ ok: true, level: outcome.result, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to create book level' });
    }
  });

  app.put('/api/admin/library/levels/:id', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const id = cleanLibraryText(req.params.id, 80);
      const outcome = await updateBookLibraryCatalog((latest) => {
        const idx = latest.levels.findIndex((l) => l.id === id);
        if (idx < 0) return { errorStatus: 404, error: 'Level not found.' };
        const prev = latest.levels[idx];
        const updated: BookLevel = {
          ...prev,
          level_number:
            req.body?.level_number !== undefined && Number.isFinite(Number(req.body.level_number))
              ? Math.trunc(Number(req.body.level_number))
              : prev.level_number,
          level_code:
            req.body?.level_code !== undefined
              ? cleanLibraryText(req.body.level_code, 16) || prev.level_code
              : prev.level_code,
          level_name:
            req.body?.level_name !== undefined
              ? cleanLibraryText(req.body.level_name, 140) || prev.level_name
              : prev.level_name,
          subtitle:
            req.body?.subtitle !== undefined ? cleanLibraryText(req.body.subtitle, 200) : prev.subtitle,
          age_group:
            req.body?.age_group !== undefined ? cleanLibraryText(req.body.age_group, 80) : prev.age_group,
          description:
            req.body?.description !== undefined
              ? cleanLibraryText(req.body.description, 1000)
              : prev.description,
          prerequisites:
            req.body?.prerequisites !== undefined
              ? cleanLibraryText(req.body.prerequisites, 400)
              : prev.prerequisites,
          learning_objectives:
            req.body?.learning_objectives !== undefined
              ? cleanStringList(req.body.learning_objectives, 20, 240)
              : prev.learning_objectives,
          expected_outcomes:
            req.body?.expected_outcomes !== undefined
              ? cleanStringList(req.body.expected_outcomes, 20, 240)
              : prev.expected_outcomes,
          cover_image_url:
            req.body?.cover_image_url !== undefined
              ? cleanImageUrl(req.body.cover_image_url)
              : prev.cover_image_url,
          sample_pages:
            req.body?.sample_pages !== undefined
              ? cleanImageUrlList(req.body.sample_pages, 12)
              : prev.sample_pages,
          isbn: req.body?.isbn !== undefined ? cleanLibraryText(req.body.isbn, 32) : prev.isbn,
          accent_color_hex:
            req.body?.accent_color_hex !== undefined
              ? cleanHexColor(req.body.accent_color_hex, prev.accent_color_hex)
              : prev.accent_color_hex,
        };
        const nextLevels = [...latest.levels];
        nextLevels[idx] = updated;
        return { next: { ...latest, levels: nextLevels }, result: updated };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.json({ ok: true, level: outcome.result, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to update book level' });
    }
  });

  app.delete('/api/admin/library/levels/:id', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const id = cleanLibraryText(req.params.id, 80);
      const outcome = await updateBookLibraryCatalog((latest) => {
        if (!latest.levels.some((l) => l.id === id)) {
          return { errorStatus: 404, error: 'Level not found.' };
        }
        const removedUnitIds = new Set(
          latest.units.filter((u) => u.book_level_id === id).map((u) => u.id)
        );
        return {
          next: {
            ...latest,
            levels: latest.levels.filter((l) => l.id !== id),
            units: latest.units.filter((u) => u.book_level_id !== id),
            lessons: latest.lessons.filter((ls) => !removedUnitIds.has(ls.unit_id)),
          },
          result: { id },
        };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.json({ ok: true, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to delete book level' });
    }
  });

  app.post('/api/admin/library/units', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const book_level_id = cleanLibraryText(req.body?.book_level_id, 80);
      const unit_title = cleanLibraryText(req.body?.unit_title, 180);
      if (!book_level_id || !unit_title) {
        return res.status(400).json({ ok: false, error: 'Level ID and unit title are required.' });
      }

      const outcome = await updateBookLibraryCatalog((latest) => {
        if (!latest.levels.some((l) => l.id === book_level_id)) {
          return { errorStatus: 404, error: 'Parent book level not found.' };
        }
        const siblings = latest.units.filter((u) => u.book_level_id === book_level_id);
        const unitNumber = Number.isFinite(Number(req.body?.unit_number))
          ? Math.max(1, Math.trunc(Number(req.body.unit_number)))
          : siblings.length + 1;
        const lessonCount = Number.isFinite(Number(req.body?.recommended_lesson_count))
          ? Math.max(1, Math.min(24, Math.trunc(Number(req.body.recommended_lesson_count))))
          : 2;
        const durationMinutes = Number.isFinite(Number(req.body?.estimated_duration_minutes))
          ? Math.max(15, Math.min(2400, Math.trunc(Number(req.body.estimated_duration_minutes))))
          : lessonCount * 60;

        const created: BookUnit = {
          id: `unit_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          book_level_id,
          unit_number: unitNumber,
          unit_title,
          description: cleanLibraryText(req.body?.description, 1000),
          learning_objectives: cleanStringList(req.body?.learning_objectives, 20, 240),
          vocabulary_concepts: cleanStringList(req.body?.vocabulary_concepts, 40, 120),
          skills_focus: cleanStringList(req.body?.skills_focus, 20, 160),
          activities: cleanStringList(req.body?.activities, 20, 320),
          expected_outcomes: cleanStringList(req.body?.expected_outcomes, 20, 240),
          recommended_lesson_count: lessonCount,
          estimated_duration_minutes: durationMinutes,
          sample_pages: cleanImageUrlList(req.body?.sample_pages, 12),
        };
        return { next: { ...latest, units: [...latest.units, created] }, result: created };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.status(201).json({ ok: true, unit: outcome.result, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to create unit' });
    }
  });

  app.put('/api/admin/library/units/:id', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const id = cleanLibraryText(req.params.id, 80);
      const outcome = await updateBookLibraryCatalog((latest) => {
        const idx = latest.units.findIndex((u) => u.id === id);
        if (idx < 0) return { errorStatus: 404, error: 'Unit not found.' };
        const prev = latest.units[idx];
        const nextLessonCount =
          req.body?.recommended_lesson_count !== undefined &&
          Number.isFinite(Number(req.body.recommended_lesson_count))
            ? Math.max(1, Math.min(24, Math.trunc(Number(req.body.recommended_lesson_count))))
            : prev.recommended_lesson_count;
        const updated: BookUnit = {
          ...prev,
          unit_number:
            req.body?.unit_number !== undefined && Number.isFinite(Number(req.body.unit_number))
              ? Math.max(1, Math.trunc(Number(req.body.unit_number)))
              : prev.unit_number,
          unit_title:
            req.body?.unit_title !== undefined
              ? cleanLibraryText(req.body.unit_title, 180) || prev.unit_title
              : prev.unit_title,
          description:
            req.body?.description !== undefined
              ? cleanLibraryText(req.body.description, 1000)
              : prev.description,
          learning_objectives:
            req.body?.learning_objectives !== undefined
              ? cleanStringList(req.body.learning_objectives, 20, 240)
              : prev.learning_objectives,
          vocabulary_concepts:
            req.body?.vocabulary_concepts !== undefined
              ? cleanStringList(req.body.vocabulary_concepts, 40, 120)
              : prev.vocabulary_concepts,
          skills_focus:
            req.body?.skills_focus !== undefined
              ? cleanStringList(req.body.skills_focus, 20, 160)
              : prev.skills_focus,
          activities:
            req.body?.activities !== undefined
              ? cleanStringList(req.body.activities, 20, 320)
              : prev.activities,
          expected_outcomes:
            req.body?.expected_outcomes !== undefined
              ? cleanStringList(req.body.expected_outcomes, 20, 240)
              : prev.expected_outcomes,
          recommended_lesson_count: nextLessonCount,
          estimated_duration_minutes:
            req.body?.estimated_duration_minutes !== undefined &&
            Number.isFinite(Number(req.body.estimated_duration_minutes))
              ? Math.max(15, Math.min(2400, Math.trunc(Number(req.body.estimated_duration_minutes))))
              : prev.estimated_duration_minutes,
          sample_pages:
            req.body?.sample_pages !== undefined
              ? cleanImageUrlList(req.body.sample_pages, 12)
              : prev.sample_pages,
        };
        const nextUnits = [...latest.units];
        nextUnits[idx] = updated;
        return { next: { ...latest, units: nextUnits }, result: updated };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.json({ ok: true, unit: outcome.result, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to update unit' });
    }
  });

  app.delete('/api/admin/library/units/:id', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const id = cleanLibraryText(req.params.id, 80);
      const outcome = await updateBookLibraryCatalog((latest) => {
        if (!latest.units.some((u) => u.id === id)) {
          return { errorStatus: 404, error: 'Unit not found.' };
        }
        return {
          next: {
            ...latest,
            units: latest.units.filter((u) => u.id !== id),
            lessons: latest.lessons.filter((ls) => ls.unit_id !== id),
          },
          result: { id },
        };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.json({ ok: true, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to delete unit' });
    }
  });

  app.post('/api/admin/library/lessons', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const unit_id = cleanLibraryText(req.body?.unit_id, 80);
      const lesson_title = cleanLibraryText(req.body?.lesson_title, 180);
      if (!unit_id || !lesson_title) {
        return res.status(400).json({ ok: false, error: 'Unit ID and lesson title are required.' });
      }

      const outcome = await updateBookLibraryCatalog((latest) => {
        if (!latest.units.some((u) => u.id === unit_id)) {
          return { errorStatus: 404, error: 'Parent unit not found.' };
        }
        const siblings = latest.lessons.filter((ls) => ls.unit_id === unit_id);
        const lessonNum = Number.isFinite(Number(req.body?.lesson_number))
          ? Math.max(1, Math.trunc(Number(req.body.lesson_number)))
          : siblings.length + 1;
        const lessonType =
          req.body?.lesson_type === 'review' || req.body?.lesson_type === 'assessment'
            ? req.body.lesson_type
            : 'lesson';

        const created: BookLesson = {
          id: `lesson_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          unit_id,
          lesson_number: lessonNum,
          lesson_title,
          learning_content: cleanLibraryText(req.body?.learning_content, 1000),
          learning_outcomes: cleanStringList(req.body?.learning_outcomes, 12, 220),
          lesson_type: lessonType,
        };
        return { next: { ...latest, lessons: [...latest.lessons, created] }, result: created };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.status(201).json({ ok: true, lesson: outcome.result, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to create lesson' });
    }
  });

  app.put('/api/admin/library/lessons/:id', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const id = cleanLibraryText(req.params.id, 80);
      const outcome = await updateBookLibraryCatalog((latest) => {
        const idx = latest.lessons.findIndex((ls) => ls.id === id);
        if (idx < 0) return { errorStatus: 404, error: 'Lesson not found.' };
        const prev = latest.lessons[idx];
        const updated: BookLesson = {
          ...prev,
          lesson_number:
            req.body?.lesson_number !== undefined && Number.isFinite(Number(req.body.lesson_number))
              ? Math.max(1, Math.trunc(Number(req.body.lesson_number)))
              : prev.lesson_number,
          lesson_title:
            req.body?.lesson_title !== undefined
              ? cleanLibraryText(req.body.lesson_title, 180) || prev.lesson_title
              : prev.lesson_title,
          learning_content:
            req.body?.learning_content !== undefined
              ? cleanLibraryText(req.body.learning_content, 1000)
              : prev.learning_content,
          learning_outcomes:
            req.body?.learning_outcomes !== undefined
              ? cleanStringList(req.body.learning_outcomes, 12, 220)
              : prev.learning_outcomes,
          lesson_type:
            req.body?.lesson_type === 'lesson' ||
            req.body?.lesson_type === 'review' ||
            req.body?.lesson_type === 'assessment'
              ? req.body.lesson_type
              : prev.lesson_type,
        };
        const nextLessons = [...latest.lessons];
        nextLessons[idx] = updated;
        return { next: { ...latest, lessons: nextLessons }, result: updated };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.json({ ok: true, lesson: outcome.result, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to update lesson' });
    }
  });

  app.delete('/api/admin/library/lessons/:id', async (req, res) => {
    try {
      const auth = await verifyAdminRequest(req);
      if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

      const id = cleanLibraryText(req.params.id, 80);
      const outcome = await updateBookLibraryCatalog((latest) => {
        if (!latest.lessons.some((ls) => ls.id === id)) {
          return { errorStatus: 404, error: 'Lesson not found.' };
        }
        return {
          next: {
            ...latest,
            lessons: latest.lessons.filter((ls) => ls.id !== id),
          },
          result: { id },
        };
      });
      if (!outcome.ok) return res.status(outcome.status).json({ ok: false, error: outcome.error });
      return res.json({ ok: true, catalog: outcome.catalog });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to delete lesson' });
    }
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kayla Phonics server running at http://localhost:${PORT}`);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  void startServer();
}
