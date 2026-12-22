import type { GreatWritingLevelId } from '../utils/greatWritingTools';

export interface OfficialNglUnitRef {
  readonly unitNumber: number;
  readonly officialTitle: string;
}

export interface OfficialNglBookRef {
  readonly id: GreatWritingLevelId;
  readonly levelCode: 'F' | '1' | '2' | '3' | '4' | '5';
  readonly officialBookTitle: string;
  readonly officialSubtitle: string;
  readonly isbn13: string;
  readonly coverImagePath: string;
  readonly primaryColorHex: string;
  readonly spineColorHex: string;
  readonly accentColorHex: string;
  readonly softTintHex: string;
  readonly difficultyScore: 1 | 2 | 3 | 4 | 5 | 6;
  readonly officialUnits: readonly OfficialNglUnitRef[];
}

export const NGL_OFFICIAL_SERIES_URL = 'https://www.eltngl.com/series/PRO0000009081';
export const NGL_OFFICIAL_TOC_PDF_URL =
  'https://www.eltngl.com/assets/downloads/gw_pro0000009081/greatwriting_toc.pdf';
export const NGL_SPARK_PLATFORM_URL = 'https://www.eltngl.com/now-on-spark';

/**
 * Immutable National Geographic Learning Great Writing (Fifth Edition) reference data.
 * Kept strictly separated from Kayla Phonics editable teaching proposals & custom durations.
 */
export const NGL_GREAT_WRITING_OFFICIAL_BOOKS: readonly OfficialNglBookRef[] = [
  {
    id: 'gw-f',
    levelCode: 'F',
    officialBookTitle: 'Great Writing Foundations',
    officialSubtitle: 'Building Strong Sentences',
    isbn13: '9780357020814',
    coverImagePath: '/api/ngl-cover/9780357020814',
    primaryColorHex: '#3B7EA8',
    spineColorHex: '#24587A',
    accentColorHex: '#C8A252',
    softTintHex: '#EDF5FA',
    difficultyScore: 1,
    officialUnits: [
      { unitNumber: 1, officialTitle: 'Sentences' },
      { unitNumber: 2, officialTitle: 'The Simple Present of Be' },
      { unitNumber: 3, officialTitle: 'The Simple Present' },
      { unitNumber: 4, officialTitle: 'Nouns' },
      { unitNumber: 5, officialTitle: 'Pronouns' },
      { unitNumber: 6, officialTitle: 'Adjectives' },
      { unitNumber: 7, officialTitle: 'The Conjunction And' },
      { unitNumber: 8, officialTitle: 'Articles' },
      { unitNumber: 9, officialTitle: 'Prepositions' },
      { unitNumber: 10, officialTitle: 'Simple and Compound Sentences' },
      { unitNumber: 11, officialTitle: 'The Simple Past' },
      { unitNumber: 12, officialTitle: 'Complex Sentences' },
      { unitNumber: 13, officialTitle: 'Adverbs' },
      { unitNumber: 14, officialTitle: 'The Present Progressive' },
    ],
  },
  {
    id: 'gw-1',
    levelCode: '1',
    officialBookTitle: 'Great Writing 1',
    officialSubtitle: 'Great Sentences for Great Paragraphs',
    isbn13: '9780357020821',
    coverImagePath: '/api/ngl-cover/9780357020821',
    primaryColorHex: '#4E825E',
    spineColorHex: '#315C3F',
    accentColorHex: '#C8A252',
    softTintHex: '#EFF6F0',
    difficultyScore: 2,
    officialUnits: [
      { unitNumber: 1, officialTitle: 'Sentence Basics' },
      { unitNumber: 2, officialTitle: 'Paragraph Basics' },
      { unitNumber: 3, officialTitle: 'Writing about the Present' },
      { unitNumber: 4, officialTitle: 'Writing about the Past' },
      { unitNumber: 5, officialTitle: 'Writing about the Future' },
      { unitNumber: 6, officialTitle: 'Sentence Variety' },
      { unitNumber: 7, officialTitle: 'Reader Response' },
      { unitNumber: 8, officialTitle: 'Putting It Together' },
    ],
  },
  {
    id: 'gw-2',
    levelCode: '2',
    officialBookTitle: 'Great Writing 2',
    officialSubtitle: 'Great Paragraphs',
    isbn13: '9780357020838',
    coverImagePath: '/api/ngl-cover/9780357020838',
    primaryColorHex: '#C97B36',
    spineColorHex: '#8E5019',
    accentColorHex: '#C8A252',
    softTintHex: '#FDF4EC',
    difficultyScore: 3,
    officialUnits: [
      { unitNumber: 1, officialTitle: 'Paragraphs' },
      { unitNumber: 2, officialTitle: 'Developing Ideas for Writing' },
      { unitNumber: 3, officialTitle: 'Topic Sentences' },
      { unitNumber: 4, officialTitle: 'Supporting and Concluding Sentences' },
      { unitNumber: 5, officialTitle: 'Paragraph Review' },
      { unitNumber: 6, officialTitle: 'Definition Paragraphs' },
      { unitNumber: 7, officialTitle: 'Process Paragraphs' },
      { unitNumber: 8, officialTitle: 'Opinion Paragraphs' },
      { unitNumber: 9, officialTitle: 'Narrative Paragraphs' },
      { unitNumber: 10, officialTitle: 'From Paragraphs to Essays' },
    ],
  },
  {
    id: 'gw-3',
    levelCode: '3',
    officialBookTitle: 'Great Writing 3',
    officialSubtitle: 'From Great Paragraphs to Great Essays',
    isbn13: '9780357020845',
    coverImagePath: '/api/ngl-cover/9780357020845',
    primaryColorHex: '#8B5E9C',
    spineColorHex: '#5B3769',
    accentColorHex: '#C8A252',
    softTintHex: '#F7EFFA',
    difficultyScore: 4,
    officialUnits: [
      { unitNumber: 1, officialTitle: 'Paragraphs' },
      { unitNumber: 2, officialTitle: 'Features of Good Writing' },
      { unitNumber: 3, officialTitle: 'Types of Paragraphs' },
      { unitNumber: 4, officialTitle: 'Classification Essays: Moving from Paragraph to Essay' },
      { unitNumber: 5, officialTitle: 'Cause-Effect Essays' },
      { unitNumber: 6, officialTitle: 'Comparison Essays' },
      { unitNumber: 7, officialTitle: 'Problem-Solution Essays' },
    ],
  },
  {
    id: 'gw-4',
    levelCode: '4',
    officialBookTitle: 'Great Writing 4',
    officialSubtitle: 'Great Essays',
    isbn13: '9780357020852',
    coverImagePath: '/api/ngl-cover/9780357020852',
    primaryColorHex: '#B64F5E',
    spineColorHex: '#7D2C38',
    accentColorHex: '#C8A252',
    softTintHex: '#FDF0F2',
    difficultyScore: 5,
    officialUnits: [
      { unitNumber: 1, officialTitle: 'Exploring the Essay' },
      { unitNumber: 2, officialTitle: 'Cause-Effect Essays' },
      { unitNumber: 3, officialTitle: 'Comparison Essays' },
      { unitNumber: 4, officialTitle: 'Argument Essays' },
      { unitNumber: 5, officialTitle: 'Problem-Solution Essays' },
      { unitNumber: 6, officialTitle: 'Reaction Essays and Exam Questions' },
    ],
  },
  {
    id: 'gw-5',
    levelCode: '5',
    officialBookTitle: 'Great Writing 5',
    officialSubtitle: 'From Great Essays to Research',
    isbn13: '9780357020869',
    coverImagePath: '/api/ngl-cover/9780357020869',
    primaryColorHex: '#43588A',
    spineColorHex: '#27385E',
    accentColorHex: '#C8A252',
    softTintHex: '#EEF1FA',
    difficultyScore: 6,
    officialUnits: [
      { unitNumber: 1, officialTitle: 'Reviewing the Essay' },
      { unitNumber: 2, officialTitle: 'The Writing Process' },
      { unitNumber: 3, officialTitle: 'Using Original Sources' },
      { unitNumber: 4, officialTitle: 'Cause-Effect Essays' },
      { unitNumber: 5, officialTitle: 'Comparison Essays' },
      { unitNumber: 6, officialTitle: 'Reaction Essays' },
      { unitNumber: 7, officialTitle: 'Argument Essays' },
      { unitNumber: 8, officialTitle: 'The Research Paper' },
    ],
  },
] as const;
