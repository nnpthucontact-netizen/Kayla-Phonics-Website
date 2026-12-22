import { NGL_GREAT_WRITING_OFFICIAL_BOOKS } from './greatWritingOfficial';
import { GREAT_WRITING_EN, GREAT_WRITING_VI } from './greatWritingLocaleViEn';
import {
  GREAT_WRITING_JA,
  GREAT_WRITING_KO,
  GREAT_WRITING_ZH,
} from './greatWritingLocaleKoZhJa';
import type {
  GreatWritingLocaleBundle,
  MergedGreatWritingLevel,
} from './greatWritingTypes';
import type { LangCode } from './translations';
import type { GreatWritingLevelId } from '../utils/greatWritingTools';

export * from './greatWritingOfficial';
export * from './greatWritingTypes';

/**
 * Editable Kayla Phonics instructional overlay separated cleanly from NGL official catalog metadata.
 */
export const GREAT_WRITING_KAYLA_CONFIG: Record<LangCode, GreatWritingLocaleBundle> = {
  vi: GREAT_WRITING_VI,
  en: GREAT_WRITING_EN,
  ko: GREAT_WRITING_KO,
  zh: GREAT_WRITING_ZH,
  ja: GREAT_WRITING_JA,
};

export function getMergedGreatWritingLevels(lang: LangCode): MergedGreatWritingLevel[] {
  const bundle = GREAT_WRITING_KAYLA_CONFIG[lang] ?? GREAT_WRITING_KAYLA_CONFIG.en;
  return NGL_GREAT_WRITING_OFFICIAL_BOOKS.map((official) => ({
    official,
    kayla: bundle.levels[official.id],
  }));
}

export function getMergedGreatWritingLevelById(
  lang: LangCode,
  levelId: GreatWritingLevelId
): MergedGreatWritingLevel {
  const levels = getMergedGreatWritingLevels(lang);
  return levels.find((l) => l.official.id === levelId) ?? levels[0];
}
