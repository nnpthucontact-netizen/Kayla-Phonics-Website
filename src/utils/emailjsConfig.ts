import emailjs from '@emailjs/browser';
import { LangCode } from '../data/translations';
import {
  buildEnglishTeacherRegistrationEmail,
  buildParentConfirmationEmail,
  translateAreasToEnglish,
  translateEnglishLevelToEnglish,
  translateGenderToEnglish,
  translatePathwaysToEnglish,
  translateScheduleLabelToEnglish,
} from './emailTranslation';

export const KAYLA_RECIPIENT_EMAIL = 'nnpthu.contact@gmail.com';

const runtimeEnv =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const EMAILJS_CONFIG = {
  SERVICE_ID: runtimeEnv.VITE_EMAILJS_SERVICE_ID?.trim() || 'YOUR_EMAILJS_SERVICE_ID',
  TEMPLATE_ID: runtimeEnv.VITE_EMAILJS_TEMPLATE_ID?.trim() || 'YOUR_EMAILJS_TEMPLATE_ID',
  PARENT_TEMPLATE_ID:
    runtimeEnv.VITE_EMAILJS_PARENT_TEMPLATE_ID?.trim() || 'YOUR_EMAILJS_PARENT_TEMPLATE_ID',
  PUBLIC_KEY: runtimeEnv.VITE_EMAILJS_PUBLIC_KEY?.trim() || 'YOUR_EMAILJS_PUBLIC_KEY',
  TO_EMAIL: KAYLA_RECIPIENT_EMAIL,
} as const;

export interface RegistrationEmailPayload {
  receiptId?: string;
  lang?: LangCode;
  parentName: string;
  parentEmail?: string;
  parentContact: string;
  childName: string;
  childGender: string;
  childBirthYear: string;
  childNationality?: string;
  childAge?: string;
  childSchool: string;
  livingArea?: string;
  englishLevel: string;
  selectedAreas: string[];
  selectedPathways: string[];
  generalAvailability?: string[];
  selectedTrialSlots: string[];
  goal: string;
  submittedAt?: string;
}

export function isEmailJsConfigured(): boolean {
  const { SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY } = EMAILJS_CONFIG;
  return (
    Boolean(SERVICE_ID) &&
    Boolean(TEMPLATE_ID) &&
    Boolean(PUBLIC_KEY) &&
    !SERVICE_ID.startsWith('YOUR_EMAILJS_') &&
    !TEMPLATE_ID.startsWith('YOUR_EMAILJS_') &&
    !PUBLIC_KEY.startsWith('YOUR_EMAILJS_')
  );
}

/**
 * Builds English-translated parameters for Kayla's inbox (`nnpthu.contact@gmail.com`),
 * automatically translating fields from VI/KO/ZH/JA into English.
 */
export function buildRegistrationEmailParams(
  payload: RegistrationEmailPayload
): Record<string, string> {
  const englishEmail = buildEnglishTeacherRegistrationEmail(payload);
  const areasEn = translateAreasToEnglish(payload.selectedAreas);
  const pathwaysEn = translatePathwaysToEnglish(payload.selectedPathways);
  const scheduleEn = (payload.generalAvailability ?? []).map(translateScheduleLabelToEnglish);
  const trialSlotsEn = payload.selectedTrialSlots.map(translateScheduleLabelToEnglish);
  const submittedAt = payload.submittedAt || new Date().toISOString();

  return {
    to_email: EMAILJS_CONFIG.TO_EMAIL,
    receipt_id: payload.receiptId || '',
    source_language: (payload.lang ?? 'vi').toUpperCase(),
    parent_name: payload.parentName.trim(),
    parent_email: payload.parentEmail?.trim() || 'Not provided',
    parent_contact: payload.parentContact.trim(),
    child_name: payload.childName.trim() || 'Not specified',
    child_gender: translateGenderToEnglish(payload.childGender),
    child_birth_year: payload.childBirthYear.trim() || '—',
    child_nationality: payload.childNationality?.trim() || 'Not specified',
    child_school: payload.childSchool.trim() || 'Not specified',
    living_area: payload.livingArea?.trim() || 'Not specified',
    english_level: translateEnglishLevelToEnglish(payload.englishLevel),
    learning_areas: areasEn.length > 0 ? areasEn.join(', ') : 'Not specified',
    learning_pathways: pathwaysEn.length > 0 ? pathwaysEn.join(' | ') : 'Not specified',
    general_schedule: scheduleEn.length > 0 ? scheduleEn.join(', ') : 'Flexible',
    selected_trial_slots:
      trialSlotsEn.length > 0 ? trialSlotsEn.join(' | ') : 'No specific slot selected',
    goal: payload.goal.trim() || 'None',
    submitted_at: submittedAt,
    subject: englishEmail.subject,
    summary_text: englishEmail.body,
  };
}

export function buildRegistrationMailtoHref(payload: RegistrationEmailPayload): string {
  const params = buildRegistrationEmailParams(payload);
  return `mailto:${KAYLA_RECIPIENT_EMAIL}?subject=${encodeURIComponent(params.subject)}&body=${encodeURIComponent(params.summary_text)}`;
}

export async function sendRegistrationViaEmailJS(
  payload: RegistrationEmailPayload
): Promise<'sent' | 'not-configured' | 'failed'> {
  if (!isEmailJsConfigured()) {
    return 'not-configured';
  }

  try {
    const params = buildRegistrationEmailParams(payload);
    await emailjs.send(
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.TEMPLATE_ID,
      params,
      { publicKey: EMAILJS_CONFIG.PUBLIC_KEY }
    );

    if (
      payload.parentEmail?.trim() &&
      EMAILJS_CONFIG.PARENT_TEMPLATE_ID &&
      !EMAILJS_CONFIG.PARENT_TEMPLATE_ID.startsWith('YOUR_EMAILJS_')
    ) {
      const parentConfirm = buildParentConfirmationEmail({
        lang: payload.lang ?? 'vi',
        parentName: payload.parentName.trim(),
        childName: payload.childName.trim() || 'your child',
        locationLabel: payload.selectedAreas.join(', ') || 'Online',
        slots: payload.selectedTrialSlots,
        phase: 'pending',
        receiptId: payload.receiptId || 'NEW',
      });
      await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.PARENT_TEMPLATE_ID,
        {
          to_email: payload.parentEmail.trim(),
          parent_name: payload.parentName.trim(),
          subject: parentConfirm.subject,
          message: parentConfirm.body,
        },
        { publicKey: EMAILJS_CONFIG.PUBLIC_KEY }
      );
    }

    return 'sent';
  } catch {
    return 'failed';
  }
}
