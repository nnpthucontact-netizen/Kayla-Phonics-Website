import type { PlanId } from '../data/translations';

export interface BookSeries {
  id: string;
  title: string;
  subtitle: string;
  publisher: string;
  description: string;
  category: string;
  subject: string;
  age_group_summary: string;
  cover_image_url: string | null;
  accent_color_hex: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface BookLevel {
  id: string;
  book_series_id: string;
  level_number: number;
  level_code: string;
  level_name: string;
  subtitle: string;
  age_group: string;
  description: string;
  prerequisites: string;
  learning_objectives: string[];
  expected_outcomes: string[];
  cover_image_url: string | null;
  companion_cover_url?: string | null;
  sample_pages: string[];
  isbn: string;
  order_set_url?: string;
  order_label?: string;
  practice_workbook_url?: string;
  practice_workbook_title?: string;
  practice_workbook_note?: string;
  companion_platform_url?: string;
  companion_platform_label?: string;
  companion_platform_note?: string;
  accent_color_hex: string;
  soft_tint_hex: string;
  linked_plan_id: PlanId;
  sort_order: number;
}

export interface BookUnit {
  id: string;
  book_level_id: string;
  unit_number: number;
  unit_title: string;
  description: string;
  learning_objectives: string[];
  vocabulary_concepts: string[];
  skills_focus: string[];
  activities: string[];
  expected_outcomes: string[];
  recommended_lesson_count: number;
  estimated_duration_minutes: number;
  sample_pages: string[];
}

export type BookLessonType = 'lesson' | 'review' | 'assessment';

export interface BookLesson {
  id: string;
  unit_id: string;
  lesson_number: number;
  lesson_title: string;
  learning_content: string;
  learning_outcomes: string[];
  lesson_type: BookLessonType;
}

export interface BookLibraryCatalog {
  version: number;
  updated_at: string;
  series: BookSeries[];
  levels: BookLevel[];
  units: BookUnit[];
  lessons: BookLesson[];
}

export interface BookLibraryFilters {
  search: string;
  seriesId: string;
  publisher: string;
  subject: string;
  category: string;
  ageGroup: string;
  levelQuery: string;
}

export const DEFAULT_BOOK_LIBRARY_FILTERS: BookLibraryFilters = {
  search: '',
  seriesId: 'all',
  publisher: 'all',
  subject: 'all',
  category: 'all',
  ageGroup: 'all',
  levelQuery: 'all',
};

export interface BookLevelDisplayEntry {
  series: BookSeries;
  level: BookLevel;
  resolvedCoverUrl: string | null;
  unitCount: number;
  totalLessons: number;
  totalMinutes: number;
}

export interface RoadmapStepNode {
  id: string;
  kind: 'book' | 'level' | 'unit' | 'lesson' | 'review' | 'assessment';
  label: string;
  title: string;
  content: string;
  outcomes: string[];
  lessonNumber?: number;
}

export interface RoadmapStepLabels {
  bookLabel: string;
  levelLabel: string;
  unitLabel: string;
  lessonLabel: string;
  reviewLabel: string;
  assessmentLabel: string;
  defaultReviewTitle: string;
  defaultReviewContent: string;
  defaultAssessmentTitle: string;
  defaultAssessmentContent: string;
}

const VALID_PLAN_IDS = new Set<PlanId>([
  'phonics-cvc',
  'great-writing-assessment',
  'bilingual-montessori',
  'read-and-play',
  'arts-and-craft',
  'one-on-one',
]);

export function cleanLibraryText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, maxLen);
}

export function cleanStringList(value: unknown, maxItems = 30, maxItemLen = 220): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => cleanLibraryText(item, maxItemLen))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  if (typeof value === 'string') {
    return value
      .split(/\n|;/)
      .map((item) => cleanLibraryText(item, maxItemLen))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

export function cleanImageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().slice(0, 500);
  if (!trimmed) return null;
  if (trimmed.startsWith('/api/library/covers/')) return trimmed;
  if (trimmed.startsWith('/api/ngl-cover/')) return trimmed;
  if (trimmed.startsWith('/api/oup-cover/')) return trimmed;
  if (trimmed.startsWith('/assets/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

export function cleanExternalUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, 500);
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function cleanImageUrlList(value: unknown, maxItems = 12): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of value) {
    const cleaned = cleanImageUrl(raw);
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(cleaned);
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

export function cleanHexColor(value: unknown, fallback = '#4E7B4C'): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return /^#[0-9A-Fa-f]{6}$/.test(trimmed) ? trimmed : fallback;
}

export function resolveBookCoverUrl(
  level: Pick<BookLevel, 'cover_image_url'>,
  series?: Pick<BookSeries, 'cover_image_url'> | null
): string | null {
  return cleanImageUrl(level.cover_image_url) || cleanImageUrl(series?.cover_image_url) || null;
}

export function getLevelsForSeries(catalog: BookLibraryCatalog, seriesId: string): BookLevel[] {
  return catalog.levels
    .filter((lvl) => lvl.book_series_id === seriesId)
    .sort((a, b) => a.sort_order - b.sort_order || a.level_number - b.level_number);
}

export function getUnitsForLevel(catalog: BookLibraryCatalog, levelId: string): BookUnit[] {
  return catalog.units
    .filter((u) => u.book_level_id === levelId)
    .sort((a, b) => a.unit_number - b.unit_number);
}

export function getLessonsForUnit(catalog: BookLibraryCatalog, unitId: string): BookLesson[] {
  return catalog.lessons
    .filter((l) => l.unit_id === unitId)
    .sort((a, b) => a.lesson_number - b.lesson_number);
}

export function computeLevelStats(units: BookUnit[]): {
  unitCount: number;
  totalLessons: number;
  totalMinutes: number;
} {
  const unitCount = units.length;
  let totalLessons = 0;
  let totalMinutes = 0;
  for (const unit of units) {
    const count = Math.max(1, Math.trunc(unit.recommended_lesson_count || 1));
    totalLessons += count;
    totalMinutes += Math.max(15, Math.trunc(unit.estimated_duration_minutes || count * 60));
  }
  return { unitCount, totalLessons, totalMinutes };
}

export function buildUnitLearningRoadmap(
  series: BookSeries,
  level: BookLevel,
  unit: BookUnit,
  explicitLessons: BookLesson[],
  labels: RoadmapStepLabels
): RoadmapStepNode[] {
  const sortedExplicit = [...explicitLessons].sort((a, b) => a.lesson_number - b.lesson_number);
  const coreExplicit = sortedExplicit.filter((l) => l.lesson_type === 'lesson');
  const explicitReview = sortedExplicit.find((l) => l.lesson_type === 'review');
  const explicitAssessment = sortedExplicit.find((l) => l.lesson_type === 'assessment');

  const lessonCount = Math.max(1, Math.min(24, Math.trunc(unit.recommended_lesson_count || 2)));

  const nodes: RoadmapStepNode[] = [
    {
      id: `roadmap-book-${series.id}`,
      kind: 'book',
      label: labels.bookLabel,
      title: series.title,
      content: `${series.publisher} · ${series.subject}`,
      outcomes: [],
    },
    {
      id: `roadmap-level-${level.id}`,
      kind: 'level',
      label: labels.levelLabel,
      title: level.level_name,
      content: level.age_group ? `${level.age_group} · ${level.subtitle || level.description}` : level.description,
      outcomes: level.learning_objectives.slice(0, 3),
    },
    {
      id: `roadmap-unit-${unit.id}`,
      kind: 'unit',
      label: `${labels.unitLabel} ${unit.unit_number}`,
      title: unit.unit_title,
      content: unit.description,
      outcomes: unit.expected_outcomes,
    },
  ];

  for (let i = 1; i <= lessonCount; i++) {
    const custom = coreExplicit.find((l) => l.lesson_number === i) ?? coreExplicit[i - 1];
    const vocabChunk =
      unit.vocabulary_concepts.length > 0
        ? unit.vocabulary_concepts.join(', ')
        : unit.unit_title;
    const focusObj = unit.learning_objectives[(i - 1) % Math.max(1, unit.learning_objectives.length)];
    const fallbackContent = [
      focusObj || unit.description,
      unit.activities[(i - 1) % Math.max(1, unit.activities.length)],
    ]
      .filter(Boolean)
      .join(' · ');

    nodes.push({
      id: custom?.id || `roadmap-lesson-${unit.id}-${i}`,
      kind: 'lesson',
      lessonNumber: i,
      label: `${labels.lessonLabel} ${i}`,
      title: custom?.lesson_title || `${unit.unit_title} — ${labels.lessonLabel} ${i}`,
      content: custom?.learning_content || fallbackContent || vocabChunk,
      outcomes:
        custom && custom.learning_outcomes.length > 0
          ? custom.learning_outcomes
          : focusObj
          ? [focusObj]
          : unit.expected_outcomes.slice(0, 2),
    });
  }

  nodes.push({
    id: explicitReview?.id || `roadmap-review-${unit.id}`,
    kind: 'review',
    label: labels.reviewLabel,
    title: explicitReview?.lesson_title || `${labels.defaultReviewTitle}: ${unit.unit_title}`,
    content:
      explicitReview?.learning_content ||
      `${labels.defaultReviewContent}${
        unit.vocabulary_concepts.length > 0 ? ` (${unit.vocabulary_concepts.slice(0, 5).join(', ')})` : ''
      }`,
    outcomes:
      explicitReview && explicitReview.learning_outcomes.length > 0
        ? explicitReview.learning_outcomes
        : unit.skills_focus.slice(0, 2),
  });

  nodes.push({
    id: explicitAssessment?.id || `roadmap-assessment-${unit.id}`,
    kind: 'assessment',
    label: labels.assessmentLabel,
    title: explicitAssessment?.lesson_title || `${labels.defaultAssessmentTitle}: ${unit.unit_title}`,
    content: explicitAssessment?.learning_content || labels.defaultAssessmentContent,
    outcomes:
      explicitAssessment && explicitAssessment.learning_outcomes.length > 0
        ? explicitAssessment.learning_outcomes
        : unit.expected_outcomes.slice(0, 2),
  });

  return nodes;
}

export function filterBookLibraryCatalog(
  catalog: BookLibraryCatalog,
  filters: BookLibraryFilters
): {
  entries: BookLevelDisplayEntry[];
  facets: {
    series: Array<{ id: string; title: string }>;
    publishers: string[];
    subjects: string[];
    categories: string[];
    ageGroups: string[];
    levelCodes: string[];
  };
} {
  const seriesById = new Map<string, BookSeries>();
  for (const s of catalog.series) {
    seriesById.set(s.id, s);
  }

  const allSortedSeries = [...catalog.series].sort(
    (a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title)
  );
  const allSortedLevels = [...catalog.levels].sort((a, b) => {
    const sa = seriesById.get(a.book_series_id)?.sort_order ?? 999;
    const sb = seriesById.get(b.book_series_id)?.sort_order ?? 999;
    if (sa !== sb) return sa - sb;
    return a.sort_order - b.sort_order || a.level_number - b.level_number;
  });

  const publishers = Array.from(new Set(allSortedSeries.map((s) => s.publisher).filter(Boolean))).sort();
  const subjects = Array.from(new Set(allSortedSeries.map((s) => s.subject).filter(Boolean))).sort();
  const categories = Array.from(new Set(allSortedSeries.map((s) => s.category).filter(Boolean))).sort();
  const ageGroups = Array.from(new Set(allSortedLevels.map((l) => l.age_group).filter(Boolean))).sort();
  const levelCodes = Array.from(
    new Set(allSortedLevels.map((l) => l.level_code || String(l.level_number)).filter(Boolean))
  );

  const q = filters.search.trim().toLowerCase();

  const entries: BookLevelDisplayEntry[] = [];
  for (const level of allSortedLevels) {
    const series = seriesById.get(level.book_series_id);
    if (!series) continue;

    if (filters.seriesId !== 'all' && series.id !== filters.seriesId) continue;
    if (filters.publisher !== 'all' && series.publisher !== filters.publisher) continue;
    if (filters.subject !== 'all' && series.subject !== filters.subject) continue;
    if (filters.category !== 'all' && series.category !== filters.category) continue;
    if (filters.ageGroup !== 'all' && level.age_group !== filters.ageGroup) continue;
    if (
      filters.levelQuery !== 'all' &&
      (level.level_code || String(level.level_number)) !== filters.levelQuery
    ) {
      continue;
    }

    const levelUnits = getUnitsForLevel(catalog, level.id);
    if (q) {
      const hay = [
        series.title,
        series.subtitle,
        series.publisher,
        series.subject,
        series.category,
        level.level_name,
        level.subtitle,
        level.description,
        level.age_group,
        ...levelUnits.map((u) => `${u.unit_title} ${u.description} ${u.vocabulary_concepts.join(' ')}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) continue;
    }

    const stats = computeLevelStats(levelUnits);
    entries.push({
      series,
      level,
      resolvedCoverUrl: resolveBookCoverUrl(level, series),
      ...stats,
    });
  }

  return {
    entries,
    facets: {
      series: allSortedSeries.map((s) => ({ id: s.id, title: s.title })),
      publishers,
      subjects,
      categories,
      ageGroups,
      levelCodes,
    },
  };
}

export function normalizeCatalog(raw: unknown, fallbackCatalog: BookLibraryCatalog): BookLibraryCatalog {
  if (!raw || typeof raw !== 'object') return fallbackCatalog;
  const obj = raw as Partial<BookLibraryCatalog>;
  if (!Array.isArray(obj.series) || !Array.isArray(obj.levels) || !Array.isArray(obj.units)) {
    return fallbackCatalog;
  }

  const series: BookSeries[] = obj.series
    .filter((s): s is BookSeries => Boolean(s && typeof s.id === 'string' && typeof s.title === 'string'))
    .map((s, idx) => ({
      id: cleanLibraryText(s.id, 80),
      title: cleanLibraryText(s.title, 140),
      subtitle: cleanLibraryText(s.subtitle, 200),
      publisher: cleanLibraryText(s.publisher, 140) || 'Kayla Phonics',
      description: cleanLibraryText(s.description, 1000),
      category: cleanLibraryText(s.category, 80) || 'General',
      subject: cleanLibraryText(s.subject, 80) || 'English',
      age_group_summary: cleanLibraryText(s.age_group_summary, 80),
      cover_image_url: cleanImageUrl(s.cover_image_url),
      accent_color_hex: cleanHexColor(s.accent_color_hex, '#4E7B4C'),
      sort_order: typeof s.sort_order === 'number' && Number.isFinite(s.sort_order) ? s.sort_order : idx + 1,
      created_at: typeof s.created_at === 'string' ? s.created_at : new Date().toISOString(),
      updated_at: typeof s.updated_at === 'string' ? s.updated_at : new Date().toISOString(),
    }));

  const validSeriesIds = new Set(series.map((s) => s.id));
  const levels: BookLevel[] = obj.levels
    .filter(
      (l): l is BookLevel =>
        Boolean(l && typeof l.id === 'string' && typeof l.book_series_id === 'string' && validSeriesIds.has(l.book_series_id))
    )
    .map((l, idx) => ({
      id: cleanLibraryText(l.id, 80),
      book_series_id: cleanLibraryText(l.book_series_id, 80),
      level_number: typeof l.level_number === 'number' && Number.isFinite(l.level_number) ? l.level_number : idx + 1,
      level_code: cleanLibraryText(l.level_code, 16) || String(l.level_number ?? idx + 1),
      level_name: cleanLibraryText(l.level_name, 140) || `Level ${idx + 1}`,
      subtitle: cleanLibraryText(l.subtitle, 200),
      age_group: cleanLibraryText(l.age_group, 80),
      description: cleanLibraryText(l.description, 1000),
      prerequisites: cleanLibraryText(l.prerequisites, 400),
      learning_objectives: cleanStringList(l.learning_objectives, 20, 240),
      expected_outcomes: cleanStringList(l.expected_outcomes, 20, 240),
      cover_image_url: cleanImageUrl(l.cover_image_url),
      companion_cover_url: cleanImageUrl(l.companion_cover_url),
      sample_pages: cleanImageUrlList(l.sample_pages, 12),
      isbn: cleanLibraryText(l.isbn, 32),
      order_set_url: cleanExternalUrl(l.order_set_url),
      order_label: cleanLibraryText(l.order_label, 120) || undefined,
      practice_workbook_url: cleanExternalUrl(l.practice_workbook_url),
      practice_workbook_title: cleanLibraryText(l.practice_workbook_title, 140) || undefined,
      practice_workbook_note: cleanLibraryText(l.practice_workbook_note, 140) || undefined,
      companion_platform_url: cleanExternalUrl(l.companion_platform_url),
      companion_platform_label: cleanLibraryText(l.companion_platform_label, 120) || undefined,
      companion_platform_note: cleanLibraryText(l.companion_platform_note, 220) || undefined,
      accent_color_hex: cleanHexColor(l.accent_color_hex, '#4E7B4C'),
      soft_tint_hex: cleanHexColor(l.soft_tint_hex, '#F4F8F2'),
      linked_plan_id: VALID_PLAN_IDS.has(l.linked_plan_id) ? l.linked_plan_id : 'phonics-cvc',
      sort_order: typeof l.sort_order === 'number' && Number.isFinite(l.sort_order) ? l.sort_order : idx + 1,
    }));

  const validLevelIds = new Set(levels.map((l) => l.id));
  const units: BookUnit[] = obj.units
    .filter(
      (u): u is BookUnit =>
        Boolean(u && typeof u.id === 'string' && typeof u.book_level_id === 'string' && validLevelIds.has(u.book_level_id))
    )
    .map((u, idx) => {
      const lessonCount = Math.max(
        1,
        Math.min(24, Math.trunc(Number(u.recommended_lesson_count) || 2))
      );
      const durationMin = Math.max(
        15,
        Math.min(2400, Math.trunc(Number(u.estimated_duration_minutes) || lessonCount * 60))
      );
      return {
        id: cleanLibraryText(u.id, 80),
        book_level_id: cleanLibraryText(u.book_level_id, 80),
        unit_number: Math.max(1, Math.trunc(Number(u.unit_number) || idx + 1)),
        unit_title: cleanLibraryText(u.unit_title, 180) || `Unit ${idx + 1}`,
        description: cleanLibraryText(u.description, 1000),
        learning_objectives: cleanStringList(u.learning_objectives, 20, 240),
        vocabulary_concepts: cleanStringList(u.vocabulary_concepts, 40, 120),
        skills_focus: cleanStringList(u.skills_focus, 20, 160),
        activities: cleanStringList(u.activities, 20, 320),
        expected_outcomes: cleanStringList(u.expected_outcomes, 20, 240),
        recommended_lesson_count: lessonCount,
        estimated_duration_minutes: durationMin,
        sample_pages: cleanImageUrlList(u.sample_pages, 12),
      };
    });

  const validUnitIds = new Set(units.map((u) => u.id));
  const lessons: BookLesson[] = Array.isArray(obj.lessons)
    ? obj.lessons
        .filter(
          (ls): ls is BookLesson =>
            Boolean(ls && typeof ls.id === 'string' && typeof ls.unit_id === 'string' && validUnitIds.has(ls.unit_id))
        )
        .map((ls, idx) => ({
          id: cleanLibraryText(ls.id, 80),
          unit_id: cleanLibraryText(ls.unit_id, 80),
          lesson_number: Math.max(1, Math.trunc(Number(ls.lesson_number) || idx + 1)),
          lesson_title: cleanLibraryText(ls.lesson_title, 180) || `Lesson ${idx + 1}`,
          learning_content: cleanLibraryText(ls.learning_content, 1000),
          learning_outcomes: cleanStringList(ls.learning_outcomes, 12, 220),
          lesson_type:
            ls.lesson_type === 'review' || ls.lesson_type === 'assessment'
              ? ls.lesson_type
              : 'lesson',
        }))
    : [];

  return {
    version: typeof obj.version === 'number' ? obj.version : 1,
    updated_at: typeof obj.updated_at === 'string' ? obj.updated_at : new Date().toISOString(),
    series,
    levels,
    units,
    lessons,
  };
}

export function validateCoverImageDataUrl(
  dataUrl: unknown,
  fileName: unknown
):
  | { ok: true; ext: 'png' | 'jpg' | 'webp' | 'gif'; contentType: string; buffer: Buffer }
  | { ok: false; error: string } {
  if (typeof dataUrl !== 'string') {
    return { ok: false, error: 'Image payload is required.' };
  }
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    return { ok: false, error: 'Only PNG, JPG, WebP, or GIF image files are supported.' };
  }

  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length < 8) {
    return { ok: false, error: 'Image file appears empty or corrupted.' };
  }
  if (buffer.length > 5 * 1024 * 1024) {
    return { ok: false, error: 'Image exceeds 5 MB maximum upload limit.' };
  }

  // Magic-byte signature check
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isJpeg =
    buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isGif =
    buffer.length >= 6 &&
    (buffer.subarray(0, 6).toString('ascii') === 'GIF87a' ||
      buffer.subarray(0, 6).toString('ascii') === 'GIF89a');
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (isPng) return { ok: true, ext: 'png', contentType: 'image/png', buffer };
  if (isJpeg) return { ok: true, ext: 'jpg', contentType: 'image/jpeg', buffer };
  if (isWebp) return { ok: true, ext: 'webp', contentType: 'image/webp', buffer };
  if (isGif) return { ok: true, ext: 'gif', contentType: 'image/gif', buffer };

  const safeName = typeof fileName === 'string' ? fileName.slice(0, 60) : 'image';
  return { ok: false, error: `Uploaded file "${safeName}" failed image signature verification.` };
}
