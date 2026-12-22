import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.freebusy',
  'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
  'https://mail.google.com/',
  'https://www.googleapis.com/auth/gmail.addons.current.action.compose',
  'https://www.googleapis.com/auth/gmail.addons.current.message.action',
  'https://www.googleapis.com/auth/gmail.addons.current.message.metadata',
  'https://www.googleapis.com/auth/gmail.addons.current.message.readonly',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.insert',
  'https://www.googleapis.com/auth/gmail.labels',
  'https://www.googleapis.com/auth/gmail.metadata',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.settings.basic',
  'https://www.googleapis.com/auth/gmail.settings.sharing',
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.body.readonly',
  'https://www.googleapis.com/auth/forms.responses.readonly',
  'https://www.googleapis.com/auth/drive.activity',
  'https://www.googleapis.com/auth/drive.activity.readonly',
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.apps.readonly',
  'https://www.googleapis.com/auth/drive.install',
  'https://www.googleapis.com/auth/drive.meet.readonly',
  'https://www.googleapis.com/auth/drive.metadata',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
  'https://www.googleapis.com/auth/drive.photos.readonly',
  'https://www.googleapis.com/auth/drive.scripts',
  'https://www.googleapis.com/auth/tasks',
  'https://www.googleapis.com/auth/tasks.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
  'https://www.googleapis.com/auth/documents',
  'https://www.googleapis.com/auth/documents.readonly',
] as const;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

function createCalendarProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  for (const scope of SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({
    prompt: 'consent select_account',
  });
  return provider;
}

// Strictly in-memory token cache (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedGoogleAccessToken: string | null = null;
let cachedFirebaseIdToken: string | null = null;
let cachedTokenExpiresAtMs = 0;

export function getCachedCalendarTokens(): {
  accessToken: string | null;
  idToken: string | null;
  expiresAtMs: number;
} {
  if (cachedGoogleAccessToken && cachedTokenExpiresAtMs > 0 && Date.now() >= cachedTokenExpiresAtMs) {
    cachedGoogleAccessToken = null;
  }
  return {
    accessToken: cachedGoogleAccessToken,
    idToken: cachedFirebaseIdToken,
    expiresAtMs: cachedTokenExpiresAtMs,
  };
}

export function initGoogleCalendarAuth(
  onAuthSuccess?: (user: User, idToken: string | null, accessToken: string | null) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      try {
        cachedFirebaseIdToken = await user.getIdToken();
      } catch {
        cachedFirebaseIdToken = null;
      }
      if (!isSigningIn) {
        onAuthSuccess?.(user, cachedFirebaseIdToken, cachedGoogleAccessToken);
      }
    } else {
      cachedGoogleAccessToken = null;
      cachedFirebaseIdToken = null;
      cachedTokenExpiresAtMs = 0;
      onAuthFailure?.();
    }
  });
}

export async function signInWithGoogleCalendar(): Promise<{
  user: User;
  accessToken: string;
  idToken: string;
  expiresAtMs: number;
}> {
  isSigningIn = true;
  try {
    const provider = createCalendarProvider();
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google Workspace permission was not granted. Please allow access.');
    }

    const idToken = await result.user.getIdToken();
    const expiresAtMs = Date.now() + 55 * 60 * 1000;

    cachedGoogleAccessToken = credential.accessToken;
    cachedFirebaseIdToken = idToken;
    cachedTokenExpiresAtMs = expiresAtMs;

    return {
      user: result.user,
      accessToken: credential.accessToken,
      idToken,
      expiresAtMs,
    };
  } finally {
    isSigningIn = false;
  }
}

export async function signOutGoogleCalendar(): Promise<void> {
  cachedGoogleAccessToken = null;
  cachedFirebaseIdToken = null;
  cachedTokenExpiresAtMs = 0;
  await signOut(auth);
}

function encodeBase64UrlUtf8(raw: string): string {
  const bytes = new TextEncoder().encode(raw);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function sendGmailMessageWithToken(params: {
  accessToken: string;
  to: string;
  subject: string;
  body: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const cleanTo = params.to.replace(/[\r\n]/g, '').trim();
  const cleanSubject = params.subject.replace(/[\r\n]/g, ' ').trim();
  if (!cleanTo) {
    return { ok: false, error: 'Missing recipient email address.' };
  }

  const encodedSubject = `=?UTF-8?B?${encodeBase64UrlUtf8(cleanSubject).replace(/-/g, '+').replace(/_/g, '/')}?=`;
  const mime = [
    `To: ${cleanTo}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    params.body,
  ].join('\r\n');

  try {
    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw: encodeBase64UrlUtf8(mime) }),
    });
    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      return {
        ok: false,
        error: errData.error?.message || `Gmail send failed (HTTP ${res.status}).`,
      };
    }
    const json = (await res.json()) as { id?: string };
    return { ok: true, id: json.id };
  } catch {
    return { ok: false, error: 'Network error sending email via Gmail.' };
  }
}
