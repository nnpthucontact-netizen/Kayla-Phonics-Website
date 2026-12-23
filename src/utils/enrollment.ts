import {
  CropType,
  GardenCropItem,
  LangCode,
  PartnerFishProfile,
  PlanId,
  TOWN_TRANSLATIONS,
} from '../data/translations';
import {
  isValidContact as sharedIsValidContact,
  isValidEmailAddress,
  isValidParentContactInput,
  KAYLA_DIRECT_ZALO_LINK,
  KAYLA_KAKAOTALK_ID,
  sanitizePartnerUrl,
  sanitizePlainText,
} from './registrationValidation';

export interface EnrollmentInput {
  planId: PlanId;
  parentName?: string;
  parentEmail?: string;
  childName: string;
  parentContact: string;
  area: string;
  preferredSchedule?: string;
  goal: string;
  childGender?: string;
  childBirthYear?: string;
  childNationality?: string;
  childAge?: string;
  childSchool?: string;
  livingArea?: string;
  englishLevel?: string;
  selectedAreas?: string[];
  selectedPathways?: string[];
  generalAvailability?: string[];
  selectedTrialSlots?: string[];
  selectedTrialSlotIds?: string[];
}

export interface EnrollmentRecord extends EnrollmentInput {
  id: string;
  planTitle: string;
  createdAt: string;
  status?: 'received';
  emailStatus?: 'sent' | 'not-configured' | 'failed';
  serverEmailStatus?: 'sent' | 'not-configured' | 'failed';
  parentEmailStatus?: 'sent' | 'not-configured' | 'failed';
}

export function computeChildAgeFromBirthYear(
  rawYear: string,
  lang: LangCode,
  currentYear: number = new Date().getFullYear()
): string {
  const cleaned = rawYear.trim();
  if (!/^\d{4}$/.test(cleaned)) return '';
  const birthYear = Number(cleaned);
  if (birthYear < currentYear - 18 || birthYear > currentYear) return '';
  const age = currentYear - birthYear;
  if (age === 0) {
    switch (lang) {
      case 'en':
        return 'Under 1';
      case 'ko':
        return '1세 미만';
      case 'zh':
        return '1岁以下';
      case 'ja':
        return '1歳未満';
      default:
        return 'Dưới 1 tuổi';
    }
  }
  switch (lang) {
    case 'en':
      return `${age} years old`;
    case 'ko':
      return `${age}세`;
    case 'zh':
      return `${age}岁`;
    case 'ja':
      return `${age}歳`;
    default:
      return `${age} tuổi`;
  }
}

export interface ValidationErrors {
  parentName?: string;
  parentEmail?: string;
  childName?: string;
  parentContact?: string;
  preferredSchedule?: string;
}

export interface CustomFeedbackInput {
  cropType: CropType;
  parent: string;
  childContext: string;
  quote: string;
}

export interface PartnerFishInput {
  tutorName: string;
  specialty: string;
  area: string;
  bio: string;
  linkUrl: string;
}

const REG_SESSION_KEY = 'kayla_phonics_session_receipts_v1';

export const KAYLA_EMAIL = 'nnpthu.contact@gmail.com';
export const KAYLA_ZALO_URL = KAYLA_DIRECT_ZALO_LINK;
export { KAYLA_KAKAOTALK_ID };

export function isValidContact(contact: string): boolean {
  return sharedIsValidContact(contact);
}

export function validateEnrollmentForm(
  input: EnrollmentInput,
  lang: LangCode
): ValidationErrors {
  const msgs = TOWN_TRANSLATIONS[lang].receptionist.errors;
  const errors: ValidationErrors = {};

  if ('parentName' in input && !(input.parentName ?? '').trim()) {
    errors.parentName = msgs.parentNameRequired;
  }

  if (!input.childName.trim()) {
    errors.childName = msgs.childRequired;
  }

  const trimmedContact = input.parentContact.trim();
  if (!trimmedContact) {
    errors.parentContact = msgs.contactRequired;
  } else if (!isValidContact(trimmedContact)) {
    errors.parentContact = msgs.contactInvalid;
  }

  if ('preferredSchedule' in input && !(input.preferredSchedule ?? '').trim()) {
    errors.preferredSchedule = msgs.scheduleRequired;
  }

  return errors;
}

export function validateExtendedReceptionForm(
  input: Pick<EnrollmentInput, 'parentName' | 'parentEmail' | 'parentContact'>,
  lang: LangCode
): ValidationErrors {
  const msgs = TOWN_TRANSLATIONS[lang].receptionist.errors;
  const errors: ValidationErrors = {};

  if (!(input.parentName ?? '').trim()) {
    errors.parentName = msgs.parentNameRequired;
  }

  const trimmedEmail = (input.parentEmail ?? '').trim();
  if (!trimmedEmail) {
    errors.parentEmail = msgs.parentEmailRequired;
  } else if (!isValidEmailAddress(trimmedEmail)) {
    errors.parentEmail = msgs.parentEmailInvalid;
  }

  const trimmedContact = (input.parentContact ?? '').trim();
  if (!trimmedContact) {
    errors.parentContact = msgs.contactRequired;
  } else if (!isValidParentContactInput(trimmedContact)) {
    errors.parentContact = msgs.contactInvalid;
  }

  return errors;
}

export const GREAT_WRITING_ASSESSMENT_LABELS: Record<LangCode, string> = {
  vi: 'Great Writing by National Geographic (7 – 14 tuổi)',
  en: 'Great Writing by National Geographic (Ages 7 – 14)',
  ko: 'Great Writing by National Geographic (7 – 14세)',
  zh: 'Great Writing by National Geographic（7 – 14岁）',
  ja: 'Great Writing by National Geographic（7 – 14歳）',
};

export function getLocalizedPlanTitle(planId: PlanId, lang: LangCode): string {
  const plan = TOWN_TRANSLATIONS[lang].school.plans.find((p) => p.id === planId);
  if (plan) return plan.title;
  if (planId === 'great-writing-assessment') {
    return GREAT_WRITING_ASSESSMENT_LABELS[lang];
  }
  return planId;
}

export function createEnrollmentRecord(
  input: EnrollmentInput,
  lang: LangCode,
  now: Date = new Date()
): EnrollmentRecord {
  return {
    ...input,
    parentName: input.parentName?.trim() || undefined,
    childName: input.childName.trim(),
    parentContact: input.parentContact.trim(),
    preferredSchedule: input.preferredSchedule?.trim() || undefined,
    goal: input.goal.trim(),
    id: `reg_${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`,
    planTitle: getLocalizedPlanTitle(input.planId, lang),
    createdAt: now.toISOString(),
  };
}

export function loadSessionReceipts(): EnrollmentRecord[] {
  if (typeof window === 'undefined' || !window.sessionStorage) return [];
  try {
    const raw = window.sessionStorage.getItem(REG_SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessionReceipts(records: EnrollmentRecord[]): void {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(REG_SESSION_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export async function submitRegistrationToServer(
  input: EnrollmentInput & { parentName: string; preferredSchedule: string },
  lang: LangCode
): Promise<EnrollmentRecord> {
  const response = await fetch('/api/registrations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      planId: input.planId,
      parentName: sanitizePlainText(input.parentName, 100),
      parentEmail: sanitizePlainText(input.parentEmail, 140),
      childName: sanitizePlainText(input.childName || 'Not specified', 100),
      parentContact: sanitizePlainText(input.parentContact, 120),
      preferredFormat: sanitizePlainText(input.area || 'Online', 160),
      preferredSchedule: sanitizePlainText(input.preferredSchedule || 'Flexible', 200),
      goal: sanitizePlainText(input.goal, 400),
      lang,
      childGender: sanitizePlainText(input.childGender, 30),
      childBirthYear: sanitizePlainText(input.childBirthYear, 20),
      childNationality: sanitizePlainText(input.childNationality, 60),
      childSchool: sanitizePlainText(input.childSchool, 120),
      livingArea: sanitizePlainText(input.livingArea, 160),
      englishLevel: sanitizePlainText(input.englishLevel, 120),
      selectedAreas: input.selectedAreas,
      selectedPathways: input.selectedPathways,
      generalAvailability: input.generalAvailability,
      selectedTrialSlots: input.selectedTrialSlots,
      selectedTrialSlotIds: input.selectedTrialSlotIds,
    }),
  });

  if (!response.ok) {
    let errCode = '';
    let errMsg = `Registration HTTP ${response.status}`;
    let conflictingSlotId = '';
    try {
      const errBody = (await response.json()) as {
        code?: string;
        error?: string;
        conflictingSlotId?: string;
      };
      if (errBody.code) errCode = errBody.code;
      if (errBody.error) errMsg = errBody.error;
      if (errBody.conflictingSlotId) conflictingSlotId = errBody.conflictingSlotId;
    } catch {
      // Ignore JSON parse fallback
    }
    const err = new Error(errMsg) as Error & { code?: string; conflictingSlotId?: string };
    err.code = errCode;
    err.conflictingSlotId = conflictingSlotId;
    throw err;
  }

  const data = (await response.json()) as {
    ok?: boolean;
    serverEmailStatus?: 'sent' | 'not-configured' | 'failed';
    parentEmailStatus?: 'sent' | 'not-configured' | 'failed';
    receipt?: {
      id: string;
      planId: PlanId;
      parentName: string;
      parentEmail?: string;
      childName: string;
      childNationality?: string;
      preferredFormat: string;
      preferredSchedule: string;
      goal: string;
      status: 'received';
      createdAt: string;
    };
  };

  if (!data.ok || !data.receipt) {
    throw new Error('Invalid registration server response');
  }

  return {
    ...input,
    id: data.receipt.id,
    planId: data.receipt.planId,
    planTitle:
      input.selectedPathways && input.selectedPathways.length > 0
        ? input.selectedPathways.join(', ')
        : getLocalizedPlanTitle(data.receipt.planId, lang),
    parentName: data.receipt.parentName,
    parentEmail: data.receipt.parentEmail ?? input.parentEmail?.trim(),
    childName: data.receipt.childName,
    childNationality: data.receipt.childNationality ?? input.childNationality?.trim(),
    parentContact: input.parentContact.trim(),
    area: data.receipt.preferredFormat,
    preferredSchedule: data.receipt.preferredSchedule,
    goal: data.receipt.goal,
    status: data.receipt.status,
    serverEmailStatus: data.serverEmailStatus ?? 'not-configured',
    parentEmailStatus: data.parentEmailStatus ?? 'not-configured',
    createdAt: data.receipt.createdAt,
  };
}

export function createCustomCropFeedback(
  input: CustomFeedbackInput,
  lang: LangCode,
  now: Date = new Date()
): GardenCropItem | null {
  const parent = input.parent.trim();
  const quote = input.quote.trim();
  if (!parent || !quote) return null;

  return {
    id: `crop_${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`,
    cropType: input.cropType,
    cropLabel: TOWN_TRANSLATIONS[lang].garden.cropLabels[input.cropType],
    parent,
    childContext: input.childContext.trim(),
    quote,
    isCustom: true,
    createdAt: now.toISOString(),
  };
}

export async function fetchGardenFeedbacks(lang: LangCode): Promise<GardenCropItem[]> {
  const response = await fetch('/api/feedback');
  if (!response.ok) {
    throw new Error(`Feedback HTTP ${response.status}`);
  }
  const data = (await response.json()) as {
    ok?: boolean;
    items?: Array<{
      id: string;
      cropType: CropType;
      parent: string;
      childContext: string;
      quote: string;
      createdAt?: string;
    }>;
  };
  if (!data.ok || !Array.isArray(data.items)) {
    throw new Error('Invalid feedback response');
  }
  const labels = TOWN_TRANSLATIONS[lang].garden.cropLabels;
  return data.items.map((item) => ({
    id: item.id,
    cropType: item.cropType,
    cropLabel: labels[item.cropType] ?? item.cropType,
    parent: item.parent,
    childContext: item.childContext,
    quote: item.quote,
    isCustom: true,
    createdAt: item.createdAt,
  }));
}

export async function submitGardenFeedback(
  input: CustomFeedbackInput,
  lang: LangCode
): Promise<GardenCropItem> {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(`Submit feedback HTTP ${response.status}`);
  }
  const data = (await response.json()) as {
    ok?: boolean;
    item?: {
      id: string;
      cropType: CropType;
      parent: string;
      childContext: string;
      quote: string;
      createdAt?: string;
    };
  };
  if (!data.ok || !data.item) {
    throw new Error('Invalid submit feedback response');
  }
  return {
    id: data.item.id,
    cropType: data.item.cropType,
    cropLabel: TOWN_TRANSLATIONS[lang].garden.cropLabels[data.item.cropType],
    parent: data.item.parent,
    childContext: data.item.childContext,
    quote: data.item.quote,
    isCustom: true,
    createdAt: data.item.createdAt,
  };
}

const FISH_SWATCHES = ['#D6698B', '#4D8CE0', '#E2893B', '#58A86C'];

export function sanitizePartnerLink(rawUrl: string): string {
  return sanitizePartnerUrl(rawUrl);
}

export function createCustomPartnerFish(
  input: PartnerFishInput,
  indexHint = 0,
  now: Date = new Date()
): PartnerFishProfile | null {
  const tutorName = input.tutorName.trim();
  const specialty = input.specialty.trim();
  if (!tutorName || !specialty) return null;

  return {
    id: `fish-custom-${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`,
    speciesName: 'Partner Tutor',
    fishColor: FISH_SWATCHES[indexHint % FISH_SWATCHES.length],
    tutorName,
    specialty,
    area: input.area.trim() || 'Thủ Đức · Online',
    bio: input.bio.trim() || specialty,
    linkUrl: sanitizePartnerLink(input.linkUrl),
    isCustom: true,
  };
}

export async function fetchPartnerTutors(): Promise<PartnerFishProfile[]> {
  const response = await fetch('/api/partners');
  if (!response.ok) {
    throw new Error(`Partners HTTP ${response.status}`);
  }
  const data = (await response.json()) as {
    ok?: boolean;
    items?: Array<{
      id: string;
      tutorName: string;
      specialty: string;
      area: string;
      bio: string;
      linkUrl: string;
      fishColor: string;
    }>;
  };
  if (!data.ok || !Array.isArray(data.items)) {
    throw new Error('Invalid partner response');
  }
  return data.items.map((item) => ({
    id: item.id,
    speciesName: 'Partner Tutor',
    fishColor: item.fishColor || '#4D8CE0',
    tutorName: item.tutorName,
    specialty: item.specialty,
    area: item.area,
    bio: item.bio,
    linkUrl: sanitizePartnerLink(item.linkUrl),
    isCustom: true,
  }));
}

export async function submitPartnerTutor(
  input: PartnerFishInput
): Promise<PartnerFishProfile> {
  const response = await fetch('/api/partners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(`Submit partner HTTP ${response.status}`);
  }
  const data = (await response.json()) as {
    ok?: boolean;
    item?: {
      id: string;
      tutorName: string;
      specialty: string;
      area: string;
      bio: string;
      linkUrl: string;
      fishColor: string;
    };
  };
  if (!data.ok || !data.item) {
    throw new Error('Invalid submit partner response');
  }
  return {
    id: data.item.id,
    speciesName: 'Partner Tutor',
    fishColor: data.item.fishColor,
    tutorName: data.item.tutorName,
    specialty: data.item.specialty,
    area: data.item.area,
    bio: data.item.bio,
    linkUrl: sanitizePartnerLink(data.item.linkUrl),
    isCustom: true,
  };
}

export function buildMailtoHref(subject: string, body: string): string {
  const params = new URLSearchParams({
    subject: subject.trim(),
    body: body.trim(),
  });
  return `mailto:${KAYLA_EMAIL}?${params.toString()}`;
}

export interface FeedbackTeacherRatings {
  engagement?: number;
  teachingClarity?: number;
  progress?: number;
  materials?: number;
}

export interface RadishFeedbackRecord {
  id: string;
  cropType: CropType;
  radishType:
    | 'pink_radish'
    | 'white_daikon'
    | 'purple_radish'
    | 'golden_radish'
    | 'orange_radish'
    | 'mint_radish';
  parent: string;
  childName?: string;
  childAge?: string;
  schoolName?: string;
  levels?: string[];
  childContext: string;
  quote: string;
  mediaUrl?: string;
  mediaKind?: 'image' | 'video';
  teacherRatings?: FeedbackTeacherRatings;
  teacherHighlights?: string[];
  linkedStudentId?: string;
  status?: 'pending' | 'approved';
  studyStartDate?: string | null;
  studyEndDate?: string | null;
  isOngoing?: boolean;
  createdAt?: string;
}

export interface CafePartnerRecord {
  id: string;
  tutorName: string;
  specialty: string;
  area: string;
  bio: string;
  linkUrl: string;
  fishColor?: string;
  drinkType?: 'latte' | 'matcha' | 'strawberry' | 'peach_tea' | 'cocoa' | 'yuzu' | 'genmaicha';
  zaloUrl?: string;
  kakaoUrl?: string;
  createdAt?: string;
}

export async function fetchRadishFeedbacks(): Promise<RadishFeedbackRecord[]> {
  const response = await fetch('/api/feedback', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Feedback HTTP ${response.status}`);
  const data = (await response.json()) as { ok?: boolean; items?: RadishFeedbackRecord[] };
  return data.ok && Array.isArray(data.items) ? data.items : [];
}

export async function uploadFeedbackMedia(file: File): Promise<{
  url: string;
  kind: 'image' | 'video';
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Không thể đọc tệp đính kèm'));
    reader.readAsDataURL(file);
  });
  const response = await fetch('/api/feedback/upload-media', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataUrl, fileName: file.name }),
  });
  const data = (await response.json()) as {
    ok?: boolean;
    url?: string;
    kind?: 'image' | 'video';
    error?: string;
  };
  if (!response.ok || !data.ok || !data.url || !data.kind) {
    throw new Error(data.error || 'Tải tệp lên thất bại');
  }
  return { url: data.url, kind: data.kind };
}

export async function submitRadishFeedback(
  payload: Omit<RadishFeedbackRecord, 'id' | 'status' | 'createdAt'>
): Promise<RadishFeedbackRecord> {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as {
    ok?: boolean;
    item?: RadishFeedbackRecord;
    error?: string;
  };
  if (!response.ok || !data.ok || !data.item) {
    throw new Error(data.error || 'Không thể gửi feedback');
  }
  return data.item;
}

export async function fetchAdminFeedbacks(token: string): Promise<RadishFeedbackRecord[]> {
  const response = await fetch('/api/admin/feedback', {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(response.status === 401 ? 'Token không đúng hoặc chưa được cấp quyền' : 'Lỗi tải danh sách duyệt');
  }
  const data = (await response.json()) as { ok?: boolean; items?: RadishFeedbackRecord[] };
  return data.ok && Array.isArray(data.items) ? data.items : [];
}

export async function updateAdminFeedback(
  token: string,
  id: string,
  patch: {
    status?: 'pending' | 'approved';
    studyStartDate?: string | null;
    studyEndDate?: string | null;
    isOngoing?: boolean;
    linkedStudentId?: string | null;
  }
): Promise<RadishFeedbackRecord> {
  const response = await fetch(`/api/admin/feedback/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  const data = (await response.json()) as {
    ok?: boolean;
    item?: RadishFeedbackRecord;
    error?: string;
  };
  if (!response.ok || !data.ok || !data.item) {
    throw new Error(data.error || 'Không thể cập nhật feedback');
  }
  return data.item;
}

export async function deleteAdminFeedback(token: string, id: string): Promise<void> {
  const response = await fetch(`/api/admin/feedback/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('Không thể xóa feedback');
}

export async function fetchCafePartners(): Promise<CafePartnerRecord[]> {
  const response = await fetch('/api/partners', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Partners HTTP ${response.status}`);
  const data = (await response.json()) as { ok?: boolean; items?: CafePartnerRecord[] };
  return data.ok && Array.isArray(data.items) ? data.items : [];
}

export async function submitCafePartner(
  input: Omit<CafePartnerRecord, 'id' | 'createdAt' | 'fishColor'>,
  adminToken?: string
): Promise<CafePartnerRecord> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
  const response = await fetch('/api/partners', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const data = (await response.json()) as {
    ok?: boolean;
    item?: CafePartnerRecord;
    error?: string;
  };
  if (!response.ok || !data.ok || !data.item) {
    throw new Error(data.error || 'Không thể thêm gia sư liên kết');
  }
  return data.item;
}

export async function deleteCafePartner(id: string, adminToken?: string): Promise<void> {
  const headers: Record<string, string> = {};
  if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
  const response = await fetch(`/api/partners/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers,
  });
  if (!response.ok) throw new Error('Không thể gỡ bàn gia sư');
}

export interface StudentFishRecord {
  id: string;
  studentName: string;
  age?: string;
  schoolName?: string;
  program:
    | 'oxford-phonics'
    | 'montessori'
    | 'read-and-play'
    | 'great-writing'
    | 'arts-and-craft'
    | 'other';
  currentLevel?: string;
  stageName?: string;
  stageIndex?: number;
  totalStages?: number;
  targetCompletion?: string;
  studyPeriod?: string;
  fishSpecies:
    | 'clownfish'
    | 'koi'
    | 'betta'
    | 'puffer'
    | 'butterfly'
    | 'guppy'
    | 'angelfish'
    | 'whale_calf';
  experienceHighlight?: string;
  kaylaNote: string;
  linkedFeedbackId?: string;
  createdAt?: string;
}

export async function fetchStudentFishes(): Promise<StudentFishRecord[]> {
  const response = await fetch('/api/students', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Students HTTP ${response.status}`);
  const data = (await response.json()) as { ok?: boolean; items?: StudentFishRecord[] };
  return data.ok && Array.isArray(data.items) ? data.items : [];
}

export async function submitStudentFish(
  input: Omit<StudentFishRecord, 'id' | 'createdAt'>,
  adminToken: string
): Promise<StudentFishRecord> {
  const response = await fetch('/api/students', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify(input),
  });
  const data = (await response.json()) as {
    ok?: boolean;
    item?: StudentFishRecord;
    error?: string;
  };
  if (!response.ok || !data.ok || !data.item) {
    throw new Error(data.error || 'Không thể lưu học viên lên hồ cá');
  }
  return data.item;
}

export async function deleteStudentFish(id: string, adminToken: string): Promise<void> {
  const response = await fetch(`/api/students/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  if (!response.ok) throw new Error('Không thể gỡ học viên khỏi hồ cá');
}
