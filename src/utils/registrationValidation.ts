export type ValidLangCode = 'vi' | 'en' | 'ko' | 'zh' | 'ja';
export type ValidPlanId =
  | 'phonics-cvc'
  | 'great-writing-assessment'
  | 'bilingual-montessori'
  | 'read-and-play'
  | 'arts-and-craft'
  | 'one-on-one';
export type ValidCropType = 'carrot' | 'hydrangea' | 'tomato' | 'rose' | 'lettuce' | 'tulip';
export type ValidRadishType =
  | 'pink_radish'
  | 'white_daikon'
  | 'purple_radish'
  | 'golden_radish'
  | 'orange_radish'
  | 'mint_radish';
export type ValidCafeDrinkType =
  | 'latte'
  | 'matcha'
  | 'strawberry'
  | 'peach_tea'
  | 'cocoa'
  | 'yuzu'
  | 'genmaicha';
export type FeedbackModerationStatus = 'pending' | 'approved';
export type PreferredFormatId = 'online-1on1' | 'thuduc-home' | 'bienhoa-home';
export type PreferredScheduleId =
  | 'weekday-morning'
  | 'weekday-afternoon'
  | 'weekday-evening'
  | 'weekend-morning'
  | 'weekend-afternoon'
  | 'flexible';

export interface RegistrationPayload {
  planId: ValidPlanId;
  parentName: string;
  parentEmail?: string;
  childName: string;
  parentContact: string;
  preferredFormat: string;
  preferredSchedule: string;
  goal: string;
  lang?: ValidLangCode;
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

export interface RegistrationFieldErrors {
  parentName?: boolean;
  parentEmailRequired?: boolean;
  parentEmailInvalid?: boolean;
  childName?: boolean;
  parentContactRequired?: boolean;
  parentContactInvalid?: boolean;
  preferredFormat?: boolean;
  preferredSchedule?: boolean;
}

export interface FeedbackTeacherRatings {
  engagement?: number;
  teachingClarity?: number;
  progress?: number;
  materials?: number;
}

export interface FeedbackSubmissionPayload {
  cropType: ValidCropType;
  radishType: ValidRadishType;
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
}

export interface PartnerTutorSubmissionPayload {
  tutorName: string;
  specialty: string;
  area: string;
  bio: string;
  linkUrl: string;
  drinkType?: ValidCafeDrinkType;
  zaloUrl?: string;
  kakaoUrl?: string;
}

const VALID_PLAN_IDS = new Set<string>([
  'phonics-cvc',
  'great-writing-assessment',
  'bilingual-montessori',
  'read-and-play',
  'arts-and-craft',
  'one-on-one',
]);

const VALID_CROP_TYPES = new Set<string>([
  'carrot',
  'hydrangea',
  'tomato',
  'rose',
  'lettuce',
  'tulip',
]);

const VALID_RADISH_TYPES = new Set<string>([
  'pink_radish',
  'white_daikon',
  'purple_radish',
  'golden_radish',
  'orange_radish',
  'mint_radish',
]);

const VALID_DRINK_TYPES = new Set<string>([
  'latte',
  'matcha',
  'strawberry',
  'peach_tea',
  'cocoa',
  'yuzu',
  'genmaicha',
]);

export const DEFAULT_ZALO_LINK = 'https://zalo.me/';
export const KAYLA_DIRECT_ZALO_LINK = 'https://zalo.me/84777219727';
export const KAYLA_KAKAOTALK_ID = 'kaylakayla';

export function sanitizePlainText(value: unknown, maxLength = 240): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function sanitizeStringList(value: unknown, maxItems = 25, maxLen = 80): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => sanitizePlainText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 140) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidContact(contact: string): boolean {
  const trimmed = contact.trim();
  if (!trimmed || trimmed.length > 140) return false;
  if (isValidEmailAddress(trimmed)) return true;

  const digitsOnly = trimmed.replace(/\D/g, '');
  return digitsOnly.length >= 8 && digitsOnly.length <= 15;
}

export function isValidParentContactInput(contact: string): boolean {
  const trimmed = contact.trim();
  if (isValidContact(trimmed)) return true;
  // Also allow KakaoTalk ID handles (4-40 chars: starts with letter, letters/digits/dot/underscore)
  return /^[a-zA-Z][a-zA-Z0-9._]{3,39}$/.test(trimmed);
}

export function isValidPlanId(planId: unknown): planId is ValidPlanId {
  return typeof planId === 'string' && VALID_PLAN_IDS.has(planId);
}

export function isValidCropType(cropType: unknown): cropType is ValidCropType {
  return typeof cropType === 'string' && VALID_CROP_TYPES.has(cropType);
}

export function isValidRadishType(radishType: unknown): radishType is ValidRadishType {
  return typeof radishType === 'string' && VALID_RADISH_TYPES.has(radishType);
}

export function isValidCafeDrinkType(drink: unknown): drink is ValidCafeDrinkType {
  return typeof drink === 'string' && VALID_DRINK_TYPES.has(drink);
}

export function sanitizeFeedbackMediaUrl(rawUrl: unknown): string | undefined {
  if (typeof rawUrl !== 'string') return undefined;
  const trimmed = rawUrl.trim().slice(0, 300);
  if (!trimmed) return undefined;
  if (/^\/api\/feedback\/media\/[A-Za-z0-9._-]+$/.test(trimmed)) return trimmed;
  return undefined;
}

export function sanitizeZaloOrKakaoInput(raw: unknown, kind: 'zalo' | 'kakao'): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, 260);
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    } catch {
      return undefined;
    }
  }
  if (kind === 'zalo') {
    const digits = trimmed.replace(/\D/g, '');
    if (digits.length >= 8 && digits.length <= 15) {
      const normalized = digits.startsWith('0') ? `84${digits.slice(1)}` : digits;
      return `https://zalo.me/${normalized}`;
    }
    return undefined;
  }
  // KakaoTalk ID or open link handle
  return sanitizePlainText(trimmed, 80) || undefined;
}

export function sanitizePartnerUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return DEFAULT_ZALO_LINK;
  const trimmed = rawUrl.trim();
  if (!trimmed) return DEFAULT_ZALO_LINK;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : /^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)
        ? `https://${trimmed}`
        : '';
    if (!withProtocol) return DEFAULT_ZALO_LINK;
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return DEFAULT_ZALO_LINK;
    }
    return parsed.toString().slice(0, 300);
  } catch {
    return DEFAULT_ZALO_LINK;
  }
}

export function validateRegistrationPayload(input: Partial<RegistrationPayload>): {
  valid: boolean;
  errors: RegistrationFieldErrors;
  sanitized: RegistrationPayload;
} {
  const planId: ValidPlanId = isValidPlanId(input.planId) ? input.planId : 'phonics-cvc';
  const parentName = sanitizePlainText(input.parentName, 100);
  const parentEmail = sanitizePlainText(input.parentEmail, 140);
  const childName = sanitizePlainText(input.childName, 100);
  const parentContact = sanitizePlainText(input.parentContact, 120);
  const preferredFormat = sanitizePlainText(input.preferredFormat, 160);
  const preferredSchedule = sanitizePlainText(input.preferredSchedule, 200);
  const goal = sanitizePlainText(input.goal, 400);
  const lang: ValidLangCode =
    input.lang === 'en' ||
    input.lang === 'ko' ||
    input.lang === 'zh' ||
    input.lang === 'ja' ||
    input.lang === 'vi'
      ? input.lang
      : 'vi';

  const errors: RegistrationFieldErrors = {};
  if (!parentName) errors.parentName = true;
  if (parentEmail && !isValidEmailAddress(parentEmail)) {
    errors.parentEmailInvalid = true;
  }
  if (!childName) errors.childName = true;
  if (!parentContact) {
    errors.parentContactRequired = true;
  } else if (!isValidParentContactInput(parentContact)) {
    errors.parentContactInvalid = true;
  }
  if (!preferredFormat) errors.preferredFormat = true;
  if (!preferredSchedule) errors.preferredSchedule = true;

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      planId,
      parentName,
      parentEmail,
      childName,
      parentContact,
      preferredFormat,
      preferredSchedule,
      goal,
      lang,
      childGender: sanitizePlainText(input.childGender, 30),
      childBirthYear: sanitizePlainText(input.childBirthYear, 20),
      childNationality: sanitizePlainText(input.childNationality, 60),
      childAge: sanitizePlainText(input.childAge, 30),
      childSchool: sanitizePlainText(input.childSchool, 120),
      livingArea: sanitizePlainText(input.livingArea, 160),
      englishLevel: sanitizePlainText(input.englishLevel, 120),
      selectedAreas: sanitizeStringList(input.selectedAreas, 10, 60),
      selectedPathways: sanitizeStringList(input.selectedPathways, 10, 120),
      generalAvailability: sanitizeStringList(input.generalAvailability, 25, 80),
      selectedTrialSlots: sanitizeStringList(input.selectedTrialSlots, 30, 100),
      selectedTrialSlotIds: sanitizeStringList(input.selectedTrialSlotIds, 30, 60),
    },
  };
}

function clampRating(value: unknown): number | undefined {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 1 || num > 5) return undefined;
  return Math.round(num);
}

function sanitizeTeacherRatings(raw: unknown): FeedbackTeacherRatings | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const cleaned: FeedbackTeacherRatings = {
    engagement: clampRating(obj.engagement),
    teachingClarity: clampRating(obj.teachingClarity),
    progress: clampRating(obj.progress),
    materials: clampRating(obj.materials),
  };
  const hasAny = Object.values(cleaned).some((v) => typeof v === 'number');
  return hasAny ? cleaned : undefined;
}

export function validateFeedbackPayload(input: Partial<FeedbackSubmissionPayload>): {
  valid: boolean;
  sanitized: FeedbackSubmissionPayload;
} {
  const cropType: ValidCropType = isValidCropType(input.cropType) ? input.cropType : 'tulip';
  const radishType: ValidRadishType = isValidRadishType(input.radishType)
    ? input.radishType
    : 'mint_radish';
  const childName = sanitizePlainText(input.childName, 80);
  const childAge = sanitizePlainText(input.childAge, 40);
  const schoolName = sanitizePlainText(input.schoolName, 140);
  const levels = sanitizeStringList(input.levels, 20, 80);
  const rawParent = sanitizePlainText(input.parent, 80);
  const cleanedChildForParent = childName.replace(/^bé\s+/i, '').trim() || childName;
  const parent = rawParent || (cleanedChildForParent ? `Phụ huynh bé ${cleanedChildForParent}` : '');
  const autoContextParts = [childAge, schoolName].filter(Boolean);
  const childContext =
    sanitizePlainText(input.childContext, 160) || autoContextParts.join(' · ');
  const quote = sanitizePlainText(input.quote, 900);
  const mediaUrl = sanitizeFeedbackMediaUrl(input.mediaUrl);
  const mediaKind: 'image' | 'video' | undefined =
    mediaUrl && (input.mediaKind === 'image' || input.mediaKind === 'video')
      ? input.mediaKind
      : undefined;

  const teacherRatings = sanitizeTeacherRatings(input.teacherRatings);
  const teacherHighlights = sanitizeStringList(input.teacherHighlights, 8, 80);
  const linkedStudentId = sanitizePlainText(input.linkedStudentId, 80);

  return {
    valid: (parent.length >= 2 || childName.length >= 1) && quote.length >= 8,
    sanitized: {
      cropType,
      radishType,
      parent,
      childName: childName || undefined,
      childAge: childAge || undefined,
      schoolName: schoolName || undefined,
      levels: levels.length > 0 ? levels : undefined,
      childContext,
      quote,
      mediaUrl,
      mediaKind,
      teacherRatings,
      teacherHighlights: teacherHighlights.length > 0 ? teacherHighlights : undefined,
      linkedStudentId: linkedStudentId || undefined,
    },
  };
}

export function validatePartnerPayload(input: Partial<PartnerTutorSubmissionPayload>): {
  valid: boolean;
  sanitized: PartnerTutorSubmissionPayload;
} {
  const tutorName = sanitizePlainText(input.tutorName, 90);
  const specialty = sanitizePlainText(input.specialty, 120);
  const area = sanitizePlainText(input.area, 90) || 'Thủ Đức · Online';
  const bio = sanitizePlainText(input.bio, 420) || specialty;
  const linkUrl = sanitizePartnerUrl(input.linkUrl);
  const drinkType: ValidCafeDrinkType = isValidCafeDrinkType(input.drinkType)
    ? input.drinkType
    : 'matcha';
  const zaloUrl = sanitizeZaloOrKakaoInput(input.zaloUrl, 'zalo');
  const kakaoUrl = sanitizeZaloOrKakaoInput(input.kakaoUrl, 'kakao');

  return {
    valid: tutorName.length >= 2 && specialty.length >= 2,
    sanitized: {
      tutorName,
      specialty,
      area,
      bio,
      linkUrl,
      drinkType,
      zaloUrl,
      kakaoUrl,
    },
  };
}

export type ValidStudentFishSpecies =
  | 'clownfish'
  | 'koi'
  | 'betta'
  | 'puffer'
  | 'butterfly'
  | 'guppy'
  | 'angelfish'
  | 'whale_calf';

export type ValidStudentProgram =
  | 'oxford-phonics'
  | 'montessori'
  | 'read-and-play'
  | 'great-writing'
  | 'arts-and-craft'
  | 'other';

const VALID_FISH_SPECIES = new Set<string>([
  'clownfish',
  'koi',
  'betta',
  'puffer',
  'butterfly',
  'guppy',
  'angelfish',
  'whale_calf',
]);

const VALID_STUDENT_PROGRAMS = new Set<string>([
  'oxford-phonics',
  'montessori',
  'read-and-play',
  'great-writing',
  'arts-and-craft',
  'other',
]);

export interface StudentFishSubmissionPayload {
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
}

function clampStageInt(value: unknown, min: number, max: number): number | undefined {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return undefined;
  const rounded = Math.round(num);
  if (rounded < min || rounded > max) return undefined;
  return rounded;
}

export function validateStudentFishPayload(input: Partial<StudentFishSubmissionPayload>): {
  valid: boolean;
  sanitized: StudentFishSubmissionPayload;
} {
  const studentName = sanitizePlainText(input.studentName, 80);
  const age = sanitizePlainText(input.age, 30);
  const schoolName = sanitizePlainText(input.schoolName, 120);
  const currentLevel = sanitizePlainText(input.currentLevel, 100);
  const stageName = sanitizePlainText(input.stageName, 140);
  const totalStages = clampStageInt(input.totalStages, 1, 8);
  const rawStageIndex = clampStageInt(input.stageIndex, 1, 8);
  const stageIndex =
    rawStageIndex !== undefined && totalStages !== undefined
      ? Math.min(rawStageIndex, totalStages)
      : rawStageIndex;
  const targetCompletion = sanitizePlainText(input.targetCompletion, 140);
  const studyPeriod = sanitizePlainText(input.studyPeriod, 80);
  const experienceHighlight = sanitizePlainText(input.experienceHighlight, 360);
  const kaylaNote = sanitizePlainText(input.kaylaNote, 800);
  const linkedFeedbackId = sanitizePlainText(input.linkedFeedbackId, 80);
  const program: ValidStudentProgram =
    typeof input.program === 'string' && VALID_STUDENT_PROGRAMS.has(input.program)
      ? (input.program as ValidStudentProgram)
      : 'oxford-phonics';
  const fishSpecies: ValidStudentFishSpecies =
    typeof input.fishSpecies === 'string' && VALID_FISH_SPECIES.has(input.fishSpecies)
      ? (input.fishSpecies as ValidStudentFishSpecies)
      : 'clownfish';

  return {
    valid: studentName.length >= 1 && kaylaNote.length >= 4,
    sanitized: {
      studentName,
      age: age || undefined,
      schoolName: schoolName || undefined,
      program,
      currentLevel: currentLevel || undefined,
      stageName: stageName || undefined,
      stageIndex,
      totalStages,
      targetCompletion: targetCompletion || undefined,
      studyPeriod: studyPeriod || undefined,
      fishSpecies,
      experienceHighlight: experienceHighlight || undefined,
      kaylaNote,
      linkedFeedbackId: linkedFeedbackId || undefined,
    },
  };
}
