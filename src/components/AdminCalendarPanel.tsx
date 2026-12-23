import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  CalendarCog,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  RefreshCw,
  Save,
  Video,
  XCircle,
} from 'lucide-react';
import { LangCode } from '../data/translations';
import {
  ALL_LESSON_DURATIONS,
  AdminCalendarSettings,
  CalendarSyncStatus,
  DEFAULT_ADMIN_CALENDAR_SETTINGS,
  GOOGLE_EVENT_COLOR_PALETTE,
  GoogleCalendarEventRaw,
  GoogleCalendarListEntry,
  isOnlineMeetingEvent,
  LessonDurationMinutes,
} from '../utils/calendarAvailability';
import { buildParentConfirmationEmail } from '../utils/emailTranslation';
import {
  getCachedCalendarTokens,
  initGoogleCalendarAuth,
  sendGmailMessageWithToken,
  signInWithGoogleCalendar,
  signOutGoogleCalendar,
} from '../utils/googleCalendarAuth';
import {
  ALL_WEEK_DAYS,
  DayKey,
  formatShortDateFromIso,
  formatVnTimestamp,
  parseGoogleCalendarDateTimeToUtcMs,
  utcMsToVnDateAndMinutes,
} from '../utils/vnTime';
import { AdminCommunityPanel } from './AdminCommunityPanel';

interface AdminBookingItem {
  id: string;
  slotId: string;
  isoDate: string;
  startHHMM?: string;
  durationMinutes?: LessonDurationMinutes;
  readableSlot: string;
  status: 'pending' | 'trial';
  locationLabel: string;
  parentName: string;
  parentEmail: string;
  childName: string;
  lang?: LangCode;
  registrationId?: string;
  googleEventId?: string;
}

interface AdminCalendarPanelProps {
  onScheduleMutated: () => void;
  publicSyncStatus?: CalendarSyncStatus;
}

function formatAdminEventTimeVn(event: GoogleCalendarEventRaw): { sortMs: number; label: string } {
  if (event.start?.date && !event.start?.dateTime) {
    const startMs = parseGoogleCalendarDateTimeToUtcMs(`${event.start.date}T00:00:00+07:00`) ?? 0;
    return {
      sortMs: startMs,
      label: `${formatShortDateFromIso(event.start.date)} · All day`,
    };
  }
  const sMs = parseGoogleCalendarDateTimeToUtcMs(event.start?.dateTime);
  const eMs = parseGoogleCalendarDateTimeToUtcMs(event.end?.dateTime);
  if (sMs === null) {
    return { sortMs: 0, label: event.start?.dateTime || '' };
  }
  const sVn = utcMsToVnDateAndMinutes(sMs);
  const eVn = eMs !== null ? utcMsToVnDateAndMinutes(eMs) : null;
  return {
    sortMs: sMs,
    label: eVn
      ? `${formatShortDateFromIso(sVn.isoDate)} · ${sVn.hhmm}–${eVn.hhmm}`
      : `${formatShortDateFromIso(sVn.isoDate)} · ${sVn.hhmm}`,
  };
}

export const AdminCalendarPanel: React.FC<AdminCalendarPanelProps> = ({
  onScheduleMutated,
  publicSyncStatus,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [authIdToken, setAuthIdToken] = useState<string | null>(null);
  const [hasLiveGmailToken, setHasLiveGmailToken] = useState(false);
  const [adminAccessTokenInput, setAdminAccessTokenInput] = useState('');
  const [syncStatus, setSyncStatus] = useState<CalendarSyncStatus>('disconnected');
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [calendars, setCalendars] = useState<GoogleCalendarListEntry[]>([]);
  const [settings, setSettings] = useState<AdminCalendarSettings>(
    DEFAULT_ADMIN_CALENDAR_SETTINGS
  );
  const [adminEvents, setAdminEvents] = useState<
    Array<{ calendarSummary: string; event: GoogleCalendarEventRaw; sortMs: number; timeLabel: string }>
  >([]);
  const [bookings, setBookings] = useState<AdminBookingItem[]>([]);
  const [adminWeekOffset, setAdminWeekOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Custom React confirmation dialog state (never window.confirm)
  const [pendingCancelTarget, setPendingCancelTarget] = useState<AdminBookingItem | null>(null);
  const [pendingGmailTarget, setPendingGmailTarget] = useState<{
    booking: AdminBookingItem;
    subject: string;
    body: string;
  } | null>(null);

  // Reschedule inline target
  const [rescheduleTarget, setRescheduleTarget] = useState<AdminBookingItem | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('09:00');
  const [rescheduleDuration, setRescheduleDuration] = useState<LessonDurationMinutes>(60);

  const buildAuthHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = {};
    const cached = getCachedCalendarTokens();
    const idTok = authIdToken || cached.idToken;
    if (idTok) {
      headers['X-Firebase-Id-Token'] = idTok;
      headers['Authorization'] = `Bearer ${idTok}`;
    } else if (adminAccessTokenInput.trim()) {
      headers['Authorization'] = `Bearer ${adminAccessTokenInput.trim()}`;
    }
    return headers;
  }, [adminAccessTokenInput, authIdToken]);

  const loadAdminStatusAndBookings = useCallback(
    async (explicitHeaders?: Record<string, string>, silent = false) => {
      const headers = explicitHeaders ?? buildAuthHeaders();
      if (!headers['X-Firebase-Id-Token'] && !headers['Authorization']) {
        return;
      }

      if (!silent) {
        setBusy(true);
      }
      try {
        const [statusRes, bookingsRes] = await Promise.all([
          fetch(`/api/calendar/admin/status?weekOffset=${encodeURIComponent(String(adminWeekOffset))}`, {
            headers,
            cache: 'no-store',
          }),
          fetch('/api/admin/bookings', { headers, cache: 'no-store' }),
        ]);

        if (statusRes.ok) {
          const statusData = (await statusRes.json()) as {
            ok?: boolean;
            syncStatus: CalendarSyncStatus;
            connectedEmail?: string | null;
            lastSyncedAt?: string | null;
            lastSyncError?: string | null;
            settings?: AdminCalendarSettings;
            calendars?: GoogleCalendarListEntry[];
            eventsByCalendar?: Record<string, GoogleCalendarEventRaw[]>;
          };
          setSyncStatus(statusData.syncStatus);
          setConnectedEmail(statusData.connectedEmail ?? null);
          setLastSyncedAt(statusData.lastSyncedAt ?? null);
          setLastSyncError(statusData.lastSyncError ?? null);
          if (statusData.settings) setSettings(statusData.settings);
          if (Array.isArray(statusData.calendars)) setCalendars(statusData.calendars);

          const calNameMap = new Map(
            (statusData.calendars ?? []).map((c) => [c.id, c.summary])
          );
          const flattened: Array<{
            calendarSummary: string;
            event: GoogleCalendarEventRaw;
            sortMs: number;
            timeLabel: string;
          }> = [];
          for (const [calId, list] of Object.entries(statusData.eventsByCalendar ?? {})) {
            for (const ev of list) {
              const formatted = formatAdminEventTimeVn(ev);
              flattened.push({
                calendarSummary: calNameMap.get(calId) || calId,
                event: ev,
                sortMs: formatted.sortMs,
                timeLabel: formatted.label,
              });
            }
          }
          flattened.sort((a, b) => a.sortMs - b.sortMs);
          setAdminEvents(flattened);
        } else if (!silent) {
          const errJson = (await statusRes.json().catch(() => ({}))) as { error?: string };
          setFeedbackMsg(errJson.error || 'Admin authentication failed.');
        }

        if (bookingsRes.ok) {
          const bkData = (await bookingsRes.json()) as { items?: AdminBookingItem[] };
          if (Array.isArray(bkData.items)) {
            setBookings(bkData.items);
          }
        }
      } finally {
        if (!silent) {
          setBusy(false);
        }
      }
    },
    [adminWeekOffset, buildAuthHeaders]
  );

  useEffect(() => {
    const unsubscribe = initGoogleCalendarAuth(
      (_user, idToken, accessToken) => {
        setAuthIdToken(idToken);
        setHasLiveGmailToken(Boolean(accessToken));
      },
      () => {
        setAuthIdToken(null);
        setHasLiveGmailToken(false);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!drawerOpen || (!authIdToken && !adminAccessTokenInput.trim())) return;
    void loadAdminStatusAndBookings();
    const intervalId = window.setInterval(() => {
      void loadAdminStatusAndBookings(undefined, true);
    }, 8_000);
    return () => window.clearInterval(intervalId);
  }, [drawerOpen, authIdToken, adminAccessTokenInput, loadAdminStatusAndBookings]);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setFeedbackMsg('');
    try {
      setSyncStatus('syncing');
      const result = await signInWithGoogleCalendar();
      setAuthIdToken(result.idToken);
      setHasLiveGmailToken(true);

      const connectRes = await fetch('/api/calendar/admin/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Firebase-Id-Token': result.idToken,
        },
        body: JSON.stringify({
          idToken: result.idToken,
          accessToken: result.accessToken,
        }),
      });
      const connectData = (await connectRes.json()) as {
        ok?: boolean;
        error?: string;
        syncStatus?: CalendarSyncStatus;
        connectedEmail?: string;
        lastSyncedAt?: string;
        calendars?: GoogleCalendarListEntry[];
        settings?: AdminCalendarSettings;
      };

      if (!connectRes.ok || !connectData.ok) {
        setSyncStatus('error');
        setFeedbackMsg(connectData.error || 'Could not connect Google Calendar.');
        return;
      }

      setSyncStatus(connectData.syncStatus ?? 'connected');
      setConnectedEmail(connectData.connectedEmail ?? result.user.email ?? null);
      setLastSyncedAt(connectData.lastSyncedAt ?? new Date().toISOString());
      setLastSyncError(null);
      if (connectData.calendars) setCalendars(connectData.calendars);
      if (connectData.settings) setSettings(connectData.settings);

      setFeedbackMsg('Connected to Google Calendar successfully.');
      onScheduleMutated();
      await loadAdminStatusAndBookings({
        'X-Firebase-Id-Token': result.idToken,
        Authorization: `Bearer ${result.idToken}`,
      });
    } catch (err) {
      setSyncStatus('error');
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code ?? '')
          : '';
      const rawMsg = err instanceof Error ? err.message : '';
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      if (code === 'auth/unauthorized-domain' || rawMsg.includes('unauthorized-domain')) {
        setFeedbackMsg(
          `Domain "${host}" is not authorized in Firebase Authentication yet. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains, then try again.`
        );
      } else if (code === 'auth/popup-blocked' || rawMsg.includes('popup-blocked')) {
        setFeedbackMsg('Pop-up was blocked by your browser. Allow pop-ups for this site and try again.');
      } else if (code === 'auth/popup-closed-by-user') {
        setFeedbackMsg('Google sign-in window was closed before completing authorization.');
      } else {
        setFeedbackMsg(
          rawMsg ||
            'Google sign-in was cancelled or blocked. Please allow pop-ups and grant Calendar permission.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    setFeedbackMsg('');
    try {
      const headers = buildAuthHeaders();
      await fetch('/api/calendar/admin/disconnect', { method: 'POST', headers });
      await signOutGoogleCalendar();
      setAuthIdToken(null);
      setHasLiveGmailToken(false);
      setSyncStatus('disconnected');
      setConnectedEmail(null);
      setLastSyncedAt(null);
      setCalendars([]);
      setAdminEvents([]);
      setFeedbackMsg('Disconnected Google Calendar.');
      onScheduleMutated();
    } finally {
      setBusy(false);
    }
  };

  const handleManualRefresh = async () => {
    const headers = buildAuthHeaders();
    setBusy(true);
    setSyncStatus('syncing');
    setFeedbackMsg('');
    try {
      const res = await fetch('/api/calendar/admin/refresh', { method: 'POST', headers });
      const data = (await res.json()) as {
        ok?: boolean;
        syncStatus?: CalendarSyncStatus;
        lastSyncedAt?: string | null;
        errorMessage?: string;
      };
      setSyncStatus(data.syncStatus ?? (data.ok ? 'connected' : 'error'));
      if (data.lastSyncedAt) setLastSyncedAt(data.lastSyncedAt);
      if (data.errorMessage) setLastSyncError(data.errorMessage);
      await loadAdminStatusAndBookings(headers);
      onScheduleMutated();
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async () => {
    const headers = buildAuthHeaders();
    setBusy(true);
    setFeedbackMsg('');
    try {
      const res = await fetch('/api/calendar/admin/settings', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; settings?: AdminCalendarSettings };
      if (!res.ok || !data.ok) {
        setFeedbackMsg(data.error || 'Could not save Calendar settings.');
        return;
      }
      if (data.settings) setSettings(data.settings);
      setFeedbackMsg('Calendar settings saved and availability refreshed.');
      onScheduleMutated();
    } finally {
      setBusy(false);
    }
  };

  const toggleCalendarSelection = (calId: string) => {
    setSettings((prev) => {
      const exists = prev.selectedCalendarIds.includes(calId);
      const next = exists
        ? prev.selectedCalendarIds.filter((id) => id !== calId)
        : [...prev.selectedCalendarIds, calId];
      if (next.length === 0) return prev;
      return {
        ...prev,
        selectedCalendarIds: next,
        targetBookingCalendarId: next.includes(prev.targetBookingCalendarId)
          ? prev.targetBookingCalendarId
          : next[0],
      };
    });
  };

  const toggleUnavailableDay = (day: DayKey) => {
    setSettings((prev) => {
      const exists = prev.unavailableDays.includes(day);
      return {
        ...prev,
        unavailableDays: exists
          ? prev.unavailableDays.filter((d) => d !== day)
          : [...prev.unavailableDays, day],
      };
    });
  };

  const toggleDurationSetting = (dur: LessonDurationMinutes) => {
    setSettings((prev) => {
      const exists = prev.allowedDurations.includes(dur);
      const next = exists
        ? prev.allowedDurations.filter((d) => d !== dur)
        : [...prev.allowedDurations, dur];
      return next.length > 0 ? { ...prev, allowedDurations: next } : prev;
    });
  };

  const handleConfirmBooking = async (bookingId: string) => {
    const headers = buildAuthHeaders();
    setBusy(true);
    setFeedbackMsg('');
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(bookingId)}/confirm`, {
        method: 'POST',
        headers,
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedbackMsg(data.error || 'Failed to confirm booking.');
        return;
      }
      setFeedbackMsg('Confirmed Trial and updated Google Calendar event.');
      await loadAdminStatusAndBookings(headers);
      onScheduleMutated();
    } finally {
      setBusy(false);
    }
  };

  const executeCancelBooking = async () => {
    if (!pendingCancelTarget) return;
    const target = pendingCancelTarget;
    const headers = buildAuthHeaders();
    setBusy(true);
    setFeedbackMsg('');
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(target.id)}/cancel`, {
        method: 'POST',
        headers,
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedbackMsg(data.error || 'Could not cancel booking.');
        return;
      }
      setPendingCancelTarget(null);
      setFeedbackMsg('Cancelled booking and released verified Google Calendar slot.');
      await loadAdminStatusAndBookings(headers);
      onScheduleMutated();
    } finally {
      setBusy(false);
    }
  };

  const openGmailConfirmDialog = (bk: AdminBookingItem) => {
    const emailContent = buildParentConfirmationEmail({
      lang: bk.lang ?? 'vi',
      parentName: bk.parentName,
      childName: bk.childName,
      locationLabel: bk.locationLabel,
      slots: [bk.readableSlot],
      phase: bk.status === 'trial' ? 'confirmed' : 'pending',
      receiptId: bk.registrationId || bk.id,
    });
    setPendingGmailTarget({
      booking: bk,
      subject: emailContent.subject,
      body: emailContent.body,
    });
  };

  const executeSendGmail = async () => {
    if (!pendingGmailTarget) return;
    const accessToken = getCachedCalendarTokens().accessToken;
    if (!accessToken) {
      setFeedbackMsg('Please sign in with Google first to send email via Gmail.');
      setPendingGmailTarget(null);
      return;
    }
    setBusy(true);
    setFeedbackMsg('');
    try {
      const res = await sendGmailMessageWithToken({
        accessToken,
        to: pendingGmailTarget.booking.parentEmail,
        subject: pendingGmailTarget.subject,
        body: pendingGmailTarget.body,
      });
      if (!res.ok) {
        setFeedbackMsg(res.error || 'Could not send Gmail message.');
        return;
      }
      setFeedbackMsg(`Sent email via Gmail to ${pendingGmailTarget.booking.parentEmail}.`);
      setPendingGmailTarget(null);
    } finally {
      setBusy(false);
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    const headers = buildAuthHeaders();
    setBusy(true);
    setFeedbackMsg('');
    try {
      const res = await fetch(
        `/api/admin/bookings/${encodeURIComponent(rescheduleTarget.id)}/reschedule`,
        {
          method: 'POST',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            isoDate: rescheduleDate,
            startHHMM: rescheduleTime,
            durationMinutes: rescheduleDuration,
          }),
        }
      );
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedbackMsg(data.error || 'Could not reschedule booking.');
        return;
      }
      setRescheduleTarget(null);
      setFeedbackMsg('Rescheduled booking and updated Google Calendar event.');
      await loadAdminStatusAndBookings(headers);
      onScheduleMutated();
    } finally {
      setBusy(false);
    }
  };

  const effectiveStatus: CalendarSyncStatus =
    authIdToken || adminAccessTokenInput.trim()
      ? syncStatus
      : publicSyncStatus && publicSyncStatus !== 'syncing'
        ? publicSyncStatus
        : syncStatus;

  const syncStatusLabel =
    effectiveStatus === 'connected'
      ? authIdToken || adminAccessTokenInput.trim()
        ? 'Connected'
        : 'Server Synced (Sign in to manage)'
      : effectiveStatus === 'syncing'
        ? 'Synchronizing'
        : effectiveStatus === 'expired'
          ? 'Connection expired'
          : effectiveStatus === 'error'
            ? 'Synchronization error'
            : 'Disconnected';

  return (
    <div className="mt-5 border-t border-[#7CA678]/20 pt-3">
      <button
        type="button"
        onClick={() => setDrawerOpen((v) => !v)}
        data-testid="teacher-confirm-toggle"
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5E7059] hover:text-[#3E4C3B] cursor-pointer"
      >
        <CalendarCog className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Kayla Admin · Google Calendar & Bookings</span>
      </button>

      {drawerOpen && (
        <div
          data-testid="admin-calendar-panel"
          className="mt-3 space-y-3 rounded-2xl border border-[#7CA678]/35 bg-[#FAFDF8] p-3 text-xs"
        >
          {/* Sync Status Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold text-[#2F462C]">Google Calendar Sync</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                <span
                  data-testid="admin-sync-status"
                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold ${
                    effectiveStatus === 'connected'
                      ? 'bg-[#ECFDF5] text-[#065F46]'
                      : effectiveStatus === 'syncing'
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : effectiveStatus === 'expired'
                          ? 'bg-[#FFF7ED] text-[#9A3412]'
                          : 'bg-[#FEF2F2] text-[#991B1B]'
                  }`}
                >
                  {syncStatusLabel}
                </span>
                {connectedEmail && <span className="text-[#4F614B]">{connectedEmail}</span>}
              </div>
              {lastSyncedAt && (
                <div className="mt-0.5 text-[10px] text-[#5B6F56] tabular-nums">
                  Last synchronized at {formatVnTimestamp(lastSyncedAt)} (Asia/Ho_Chi_Minh)
                </div>
              )}
              {lastSyncError && (
                <div className="mt-0.5 text-[10px] font-semibold text-[#B91C1C]">
                  {lastSyncError}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(authIdToken || adminAccessTokenInput.trim()) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleManualRefresh}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#7CA678]/40 bg-white px-2 py-1 text-[10.5px] font-bold text-[#2F462C] hover:bg-[#EAF3E5] cursor-pointer"
                >
                  <RefreshCw className={`h-3 w-3 ${busy ? 'animate-spin' : ''}`} />
                  <span>Sync Now</span>
                </button>
              )}
              {syncStatus === 'connected' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDisconnect}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2 py-1 text-[10.5px] font-bold text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Disconnect</span>
                </button>
              )}
            </div>
          </div>

          {/* Official-style Sign in with Google Button (when disconnected or expired) */}
          {(syncStatus !== 'connected' || !authIdToken) && (
            <div className="rounded-xl border border-[#7CA678]/25 bg-white p-2.5">
              <p className="mb-2 text-[11px] leading-snug text-[#4E5F4A]">
                Sign in with your Google teaching account to read real Free/Busy calendars and sync
                trial bookings two-way.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                data-testid="google-signin-calendar-btn"
                className="gsi-material-button inline-flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#747775]/45 bg-white px-3 py-2 text-xs font-semibold text-[#1F1F1F] shadow-xs transition-colors hover:bg-[#F7F8FA] disabled:opacity-60 cursor-pointer"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 48 48"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>
                  {syncStatus === 'expired' ? 'Reconnect Google Calendar' : 'Sign in with Google'}
                </span>
              </button>
            </div>
          )}

          {/* Optional ADMIN_ACCESS_TOKEN fallback */}
          {!authIdToken && (
            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <KeyRound
                  className="pointer-events-none absolute left-2 top-2.5 h-3 w-3 text-[#6B7E67]"
                  aria-hidden="true"
                />
                <input
                  type="password"
                  value={adminAccessTokenInput}
                  onChange={(e) => setAdminAccessTokenInput(e.target.value)}
                  placeholder="Access code"
                  className="min-h-[32px] w-full rounded-lg border border-[#7CA678]/35 bg-white pl-7 pr-2 text-[11px] text-[#3E4C3B]"
                />
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => void loadAdminStatusAndBookings()}
                className="rounded-lg bg-[#5B8759] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#497248] cursor-pointer"
              >
                Load
              </button>
            </div>
          )}

          {feedbackMsg && (
            <p className="rounded-lg border border-[#7CA678]/30 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#2F462C]">
              {feedbackMsg}
            </p>
          )}

          {/* Multi-Calendar Selection & Teaching Settings */}
          {(authIdToken || adminAccessTokenInput.trim()) && (
            <div className="space-y-2.5 rounded-xl border border-[#7CA678]/25 bg-white p-2.5">
              {calendars.length > 0 && (
                <div>
                  <div className="font-bold text-[#2F462C]">
                    Calendars Checked for Availability
                  </div>
                  <div className="mt-1.5 max-h-32 space-y-1 overflow-y-auto">
                    {calendars.map((cal) => {
                      const checked = settings.selectedCalendarIds.includes(cal.id);
                      return (
                        <label
                          key={cal.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#7CA678]/20 px-2 py-1 text-[11px] cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCalendarSelection(cal.id)}
                              className="h-3.5 w-3.5 accent-[#4E7B4C]"
                            />
                            <span className="truncate font-semibold text-[#3E4C3B]">
                              {cal.summary} {cal.primary ? '(Primary)' : ''}
                            </span>
                          </span>
                          <input
                            type="radio"
                            name="targetBookingCalendar"
                            title="Create new trial bookings on this calendar"
                            checked={settings.targetBookingCalendarId === cal.id}
                            disabled={!checked}
                            onChange={() =>
                              setSettings((prev) => ({
                                ...prev,
                                targetBookingCalendarId: cal.id,
                              }))
                            }
                            className="h-3 w-3 accent-[#7C3AED]"
                          />
                        </label>
                      );
                    })}
                  </div>
                  <div className="mt-1 text-[10px] text-[#5B6F56]">
                    Checkbox = include in busy checks · Radio dot = target calendar for new bookings.
                  </div>
                </div>
              )}

              {/* Hours, Rest Days, Durations, Restrictions */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="block text-[10.5px] font-bold text-[#3E4C3B]">
                    Start Hour (VN)
                  </label>
                  <select
                    value={settings.startHour}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, startHour: Number(e.target.value) }))
                    }
                    className="mt-0.5 w-full rounded-lg border border-[#7CA678]/35 bg-[#FAFDF8] px-2 py-1 text-[11px]"
                  >
                    {Array.from({ length: 22 }, (_, i) => i).map((h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-[#3E4C3B]">
                    End Hour (VN)
                  </label>
                  <select
                    value={settings.endHour}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, endHour: Number(e.target.value) }))
                    }
                    className="mt-0.5 w-full rounded-lg border border-[#7CA678]/35 bg-[#FAFDF8] px-2 py-1 text-[11px]"
                  >
                    {Array.from({ length: 23 }, (_, i) => i + 1)
                      .filter((h) => h > settings.startHour)
                      .map((h) => (
                        <option key={h} value={h}>
                          {String(h).padStart(2, '0')}:00
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="text-[10.5px] font-bold text-[#3E4C3B]">Unavailable / Rest Days</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {ALL_WEEK_DAYS.map((day) => {
                    const isOff = settings.unavailableDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleUnavailableDay(day)}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase cursor-pointer ${
                          isOff
                            ? 'bg-[#FEE2E2] text-[#991B1B]'
                            : 'border border-[#7CA678]/30 bg-[#FAFDF8] text-[#3E4C3B]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[10.5px] font-bold text-[#3E4C3B]">Lesson Durations</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {ALL_LESSON_DURATIONS.map((dur) => {
                    const on = settings.allowedDurations.includes(dur);
                    return (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => toggleDurationSetting(dur)}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                          on
                            ? 'bg-[#4E7B4C] text-white'
                            : 'border border-[#7CA678]/30 bg-[#FAFDF8] text-[#5B6F56]'
                        }`}
                      >
                        {dur}m
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#3E4C3B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.treatTentativeAsBusy}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        treatTentativeAsBusy: e.target.checked,
                      }))
                    }
                    className="h-3.5 w-3.5 accent-[#4E7B4C]"
                  />
                  <span>Tentative = Busy</span>
                </label>
                <label className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#3E4C3B]">
                  <Clock className="h-3 w-3" />
                  <span>Min notice (h):</span>
                  <input
                    type="number"
                    min={0}
                    max={168}
                    value={settings.minNoticeHours}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        minNoticeHours: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-12 rounded border border-[#7CA678]/35 px-1 py-0.5 text-center text-[11px]"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleSaveSettings}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4E7B4C] py-1.5 text-[11px] font-bold text-white hover:bg-[#3F663D] cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Calendar Settings</span>
              </button>
            </div>
          )}

          {/* Private Admin View: Website Bookings (Confirm / Reschedule / Cancel) */}
          {bookings.length > 0 && (
            <div className="space-y-2 rounded-xl border border-[#7CA678]/25 bg-white p-2.5">
              <div className="flex items-center gap-1.5 font-bold text-[#2F462C]">
                <CalendarCheck2 className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>Website Trial Bookings ({bookings.length})</span>
              </div>
              <ul className="max-h-56 space-y-1.5 overflow-y-auto">
                {bookings.map((bk) => (
                  <li
                    key={bk.id}
                    className="rounded-lg border border-[#7CA678]/25 bg-[#FAFDF8] p-2 text-[11px]"
                  >
                    <div className="font-bold text-[#3E4C3B]">{bk.readableSlot}</div>
                    <div className="text-[#54664F]">
                      {bk.status === 'trial' ? 'Confirmed Trial' : 'Pending'} · {bk.locationLabel} ·{' '}
                      {bk.parentName} ({bk.childName})
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {bk.status === 'pending' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleConfirmBooking(bk.id)}
                          className="inline-flex items-center gap-1 rounded bg-[#7C3AED] px-2 py-0.5 text-[10px] font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Confirm Trial</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setRescheduleTarget(bk);
                          setRescheduleDate(bk.isoDate);
                          setRescheduleTime(bk.startHHMM || '09:00');
                          setRescheduleDuration(bk.durationMinutes || 60);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-[#7CA678]/40 bg-white px-2 py-0.5 text-[10px] font-bold text-[#2F462C] hover:bg-[#EAF3E5] cursor-pointer"
                      >
                        <CalendarRange className="h-3 w-3" />
                        <span>Reschedule</span>
                      </button>
                      {hasLiveGmailToken && bk.parentEmail && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => openGmailConfirmDialog(bk)}
                          className="inline-flex items-center gap-1 rounded border border-[#93C5FD] bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                        >
                          <Mail className="h-3 w-3" />
                          <span>Send Gmail</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setPendingCancelTarget(bk)}
                        className="inline-flex items-center gap-1 rounded border border-[#FCA5A5] bg-white px-2 py-0.5 text-[10px] font-bold text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <XCircle className="h-3 w-3" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Reschedule Modal/Form */}
          {rescheduleTarget && (
            <form
              onSubmit={handleRescheduleSubmit}
              className="space-y-2 rounded-xl border border-[#3B82F6]/45 bg-[#EFF6FF] p-2.5 text-[11px]"
            >
              <div className="font-bold text-[#1E3A8A]">
                Reschedule: {rescheduleTarget.childName}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="rounded border border-[#93C5FD] bg-white px-1.5 py-1 text-[10.5px]"
                  required
                />
                <input
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="rounded border border-[#93C5FD] bg-white px-1.5 py-1 text-[10.5px]"
                  required
                />
                <select
                  value={rescheduleDuration}
                  onChange={(e) =>
                    setRescheduleDuration(Number(e.target.value) as LessonDurationMinutes)
                  }
                  className="rounded border border-[#93C5FD] bg-white px-1.5 py-1 text-[10.5px]"
                >
                  {ALL_LESSON_DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}m
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded bg-[#2563EB] px-2.5 py-1 font-bold text-white hover:bg-[#1D4ED8] cursor-pointer"
                >
                  Confirm Reschedule
                </button>
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="rounded border border-[#93C5FD] bg-white px-2 py-1 font-semibold text-[#1E3A8A] cursor-pointer"
                >
                  Abort
                </button>
              </div>
            </form>
          )}

          {/* Explicit Confirmation Dialog before Cancelling/Deleting Google Calendar Event */}
          {pendingCancelTarget && (
            <div
              role="dialog"
              aria-modal="true"
              className="space-y-2 rounded-xl border border-[#EF4444]/60 bg-[#FEF2F2] p-3 text-[11px] text-[#7F1D1D]"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <div>
                  <div className="font-bold">Cancel Booking & Delete Calendar Event?</div>
                  <p className="mt-0.5 leading-snug">
                    This will cancel <strong>{pendingCancelTarget.readableSlot}</strong> for{' '}
                    <strong>{pendingCancelTarget.childName}</strong> and delete only its linked
                    website booking event from Google Calendar (unrelated events stay untouched).
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void executeCancelBooking()}
                  className="rounded bg-[#DC2626] px-2.5 py-1 font-bold text-white hover:bg-[#B91C1C] cursor-pointer"
                >
                  Confirm Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setPendingCancelTarget(null)}
                  className="rounded border border-[#FCA5A5] bg-white px-2.5 py-1 font-semibold text-[#7F1D1D] cursor-pointer"
                >
                  Keep Booking
                </button>
              </div>
            </div>
          )}

          {/* Explicit Confirmation Dialog before Sending Parent Email via Gmail */}
          {pendingGmailTarget && (
            <div
              role="dialog"
              aria-modal="true"
              className="space-y-2 rounded-xl border border-[#3B82F6]/50 bg-[#EFF6FF] p-3 text-[11px] text-[#1E3A8A]"
            >
              <div className="font-bold">
                Send Email via Gmail to {pendingGmailTarget.booking.parentEmail}?
              </div>
              <div className="text-[10.5px] font-semibold">
                Subject: {pendingGmailTarget.subject}
              </div>
              <pre className="max-h-28 overflow-y-auto whitespace-pre-wrap rounded border border-[#BFDBFE] bg-white p-2 text-[10px] text-[#334155]">
                {pendingGmailTarget.body}
              </pre>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void executeSendGmail()}
                  className="rounded bg-[#2563EB] px-2.5 py-1 font-bold text-white hover:bg-[#1D4ED8] cursor-pointer"
                >
                  Confirm & Send Gmail
                </button>
                <button
                  type="button"
                  onClick={() => setPendingGmailTarget(null)}
                  className="rounded border border-[#93C5FD] bg-white px-2.5 py-1 font-semibold text-[#1E3A8A] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Fixed Weekly Recurring Locks Info */}
          <div className="rounded-xl border border-[#FCA5A5]/60 bg-[#FEF2F2] px-2.5 py-2 text-[10.5px] text-[#991B1B]">
            <span className="font-bold">Fixed Weekly Busy Windows:</span> Tue from 18:30 · Thu from 19:00 · Sat all day (automatically locked without exposing personal details).
          </div>

          {/* Private Admin Calendar Event Feed (strictly invisible to parents) */}
          {(authIdToken || adminAccessTokenInput.trim()) && (
            <div className="space-y-1.5 rounded-xl border border-[#7CA678]/25 bg-white p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="font-bold text-[#2F462C]">
                  Private Admin Calendar Feed ({adminEvents.length} events · VN Time)
                </div>
                <div className="inline-flex items-center gap-1 rounded-lg border border-[#7CA678]/30 bg-[#FAFDF8] px-1 py-0.5 text-[10px]">
                  <button
                    type="button"
                    aria-label="Admin previous week"
                    onClick={() => setAdminWeekOffset((w) => Math.max(-1, w - 1))}
                    disabled={adminWeekOffset <= -1}
                    className="rounded p-0.5 text-[#3E4C3B] hover:bg-[#EAF3E5] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminWeekOffset(0)}
                    className="px-1 font-bold text-[#2F462C] cursor-pointer"
                  >
                    {adminWeekOffset === 0 ? 'This week' : `Week ${adminWeekOffset > 0 ? `+${adminWeekOffset}` : adminWeekOffset}`}
                  </button>
                  <button
                    type="button"
                    aria-label="Admin next week"
                    onClick={() => setAdminWeekOffset((w) => Math.min(5, w + 1))}
                    disabled={adminWeekOffset >= 5}
                    className="rounded p-0.5 text-[#3E4C3B] hover:bg-[#EAF3E5] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
              {adminEvents.length === 0 ? (
                <div className="text-[10.5px] text-[#5B6F56]">No Google Calendar events synced for this week.</div>
              ) : (
                <ul className="max-h-44 space-y-1 overflow-y-auto text-[10.5px]">
                  {adminEvents.map((item, idx) => {
                    const isOnline = isOnlineMeetingEvent(item.event);
                    const colorHex =
                      (item.event.colorId && GOOGLE_EVENT_COLOR_PALETTE[item.event.colorId]?.bgHex) ||
                      '#EF4444';
                    return (
                      <li
                        key={`${item.event.id}-${idx}`}
                        className="flex items-start gap-2 rounded border border-[#7CA678]/20 bg-[#FAFDF8] px-2 py-1"
                      >
                        <span
                          className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: colorHex }}
                          title={item.event.colorId ? `Google colorId ${item.event.colorId}` : 'Default Red'}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-[#3E4C3B] truncate">
                            {item.event.summary || '(No title)'}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[#5B6F56] tabular-nums">
                            <span className="truncate">{item.calendarSummary} · {item.timeLabel}</span>
                            {isOnline ? (
                              <span className="inline-flex items-center gap-0.5 rounded bg-[#E0F2FE] px-1 py-0.2 text-[9.5px] font-bold text-[#0369A1]">
                                <Video className="h-2.5 w-2.5" /> Online
                              </span>
                            ) : item.event.location ? (
                              <span className="inline-flex items-center gap-0.5 rounded bg-[#FEE2E2] px-1 py-0.2 text-[9.5px] font-bold text-[#991B1B]">
                                <MapPin className="h-2.5 w-2.5" /> {item.event.location}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* Private Owner-Only Linked Tutors & Feedback Garden Moderation */}
          {(authIdToken || adminAccessTokenInput.trim()) && (
            <AdminCommunityPanel
              authToken={authIdToken || getCachedCalendarTokens().idToken || adminAccessTokenInput.trim()}
            />
          )}
        </div>
      )}
    </div>
  );
};
