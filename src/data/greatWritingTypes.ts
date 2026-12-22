import type { LangCode } from './translations';
import type { GreatWritingLevelId, GreatWritingPace } from '../utils/greatWritingTools';
import type { OfficialNglBookRef } from './greatWritingOfficial';

export interface PathwayCardCopy {
  id: 'phonics' | 'writing';
  badge: string;
  title: string;
  subtitle: string;
  ageRule: string;
  description: string;
  targetLearnersLabel: string;
  targetLearners: string;
  focusLabel: string;
  focusPoints: string[];
  outcomesLabel: string;
  outcomes: string[];
  exploreCta: string;
  consultCta: string;
  footnote: string;
}

export interface DualPathwayHubCopy {
  backToTown: string;
  heading: string;
  subheading: string;
  ageNote: string;
  phonics: PathwayCardCopy;
  writing: PathwayCardCopy;
}

export interface GreatWritingUnitKaylaContent {
  unitNumber: number;
  keyFocus: string;
  skillsDeveloped: string[];
  kaylaActivity: string;
  exampleAssignment: string;
}

export interface GreatWritingLevelKaylaConfig {
  levelId: GreatWritingLevelId;
  shortFocus: string;
  writingLevelBadge: string;
  suitableFor: string;
  readinessRequirements: string;
  mainSkills: string[];
  expectedOutcomes: string[];
  exampleProjects: string[];
  onlinePracticeInfo: string;
  estimatedMinSessions: number;
  estimatedMaxSessions: number;
  sessionMinutes: number;
  units: GreatWritingUnitKaylaContent[];
}

export interface MergedGreatWritingLevel {
  official: OfficialNglBookRef;
  kayla: GreatWritingLevelKaylaConfig;
}

export interface DigitalCompanionCardCopy {
  id: 'ebook' | 'online-practice' | 'guided-tasks' | 'progress';
  title: string;
  summary: string;
  detailNote: string;
}

export interface DigitalCompanionCopy {
  heading: string;
  subtitle: string;
  sparkBadge: string;
  sparkDescription: string;
  officialSparkLinkLabel: string;
  officialSeriesLinkLabel: string;
  officialTocLinkLabel: string;
  eligibilityDisclaimer: string;
  cards: DigitalCompanionCardCopy[];
}

export interface HomePracticeStepCopy {
  stepNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  description: string;
}

export interface HomePracticeExampleCopy {
  title: string;
  levelHint: string;
  promptNote: string;
}

export interface HomePracticeJourneyCopy {
  heading: string;
  subtitle: string;
  supplementaryBadge: string;
  steps: HomePracticeStepCopy[];
  examplesHeading: string;
  examples: HomePracticeExampleCopy[];
}

export interface WritingSkillCardCopy {
  id: 'grammar' | 'ideas' | 'organization' | 'critical-thinking' | 'research';
  title: string;
  parentExplanation: string;
  progressionFto5: string;
  sampleLabel: string;
  sampleText: string;
}

export interface WritingSkillsSectionCopy {
  heading: string;
  subtitle: string;
  nonGuaranteeNote: string;
  progressionLabel: string;
  skills: WritingSkillCardCopy[];
}

export interface PlacementQuestionCopy {
  id:
    | 'readingComprehension'
    | 'sentenceWriting'
    | 'basicGrammar'
    | 'paragraphWriting'
    | 'opinionExplanation'
    | 'priorExperience';
  question: string;
  options: [string, string, string, string];
}

export interface PlacementToolCopy {
  heading: string;
  subtitle: string;
  ageGuidance: string;
  questions: PlacementQuestionCopy[];
  resultHeading: string;
  preliminaryLabel: string;
  scoreLabel: string;
  disclaimerNote: string;
  viewBookCta: string;
  bookAssessmentCta: string;
  resetCta: string;
}

export interface DurationCalculatorCopy {
  heading: string;
  subtitle: string;
  levelLabel: string;
  frequencyLabel: string;
  freq1Label: string;
  freq2Label: string;
  durationBadge: string;
  paceLabel: string;
  paces: Record<GreatWritingPace, string>;
  outputs: {
    sessionsLabel: string;
    hoursLabel: string;
    weeksLabel: string;
    monthsLabel: string;
    monthsFormulaNote: string;
    hoursInvariantNote: string;
    routineLabel: string;
  };
  routinesByPace: Record<GreatWritingPace, string>;
  nonGuaranteeNote: string;
  sessionsUnit: string;
  hoursUnit: string;
  weeksUnit: string;
  monthsUnit: string;
}

export interface GreatWritingAcademyUiCopy {
  backToHub: string;
  backToTown: string;
  switchToPhonics: string;
  academyTitle: string;
  academySubtitle: string;
  ageBadge: string;
  tabs: {
    library: string;
    skillsJourney: string;
    placementCalc: string;
    digitalCompanion: string;
  };
  skipRevealBtn: string;
  view2dBtn: string;
  view3dBtn: string;
  webglFallbackNotice: string;
  prevBookAria: string;
  nextBookAria: string;
  exploreLevelCta: string;
  keyboardHint: string;
  levelPrefix: string;
  sessionsRangeUnit: string;
  minutesEach: string;
  proposalBadge: string;
  officialPublisherBadge: string;
  detailLabels: {
    difficultyLabel: string;
    isbnLabel: string;
    suitableForTitle: string;
    readinessTitle: string;
    unitRoadmapTitle: string;
    officialPartBadge: string;
    kaylaPartBadge: string;
    unitFocusLabel: string;
    unitSkillsLabel: string;
    unitKaylaActivityLabel: string;
    unitSampleProjectLabel: string;
    grammarSkillsTitle: string;
    outcomesTitle: string;
    exampleProjectsTitle: string;
    durationSectionTitle: string;
    digitalSectionTitle: string;
    bookAssessmentCta: string;
    closeDetailAria: string;
    expandUnitAria: string;
    collapseUnitAria: string;
  };
  adminSeparationNote: string;
}

export interface GreatWritingLocaleBundle {
  lang: LangCode;
  pathwayHub: DualPathwayHubCopy;
  ui: GreatWritingAcademyUiCopy;
  levels: Record<GreatWritingLevelId, GreatWritingLevelKaylaConfig>;
  digitalCompanion: DigitalCompanionCopy;
  homePractice: HomePracticeJourneyCopy;
  writingSkills: WritingSkillsSectionCopy;
  placement: PlacementToolCopy;
  calculator: DurationCalculatorCopy;
}
