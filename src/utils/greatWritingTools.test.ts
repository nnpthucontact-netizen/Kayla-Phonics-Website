import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GREAT_WRITING_LEVEL_RANGES,
  calculateGreatWritingDuration,
  recommendGreatWritingLevel,
  type GreatWritingLevelId,
  type GreatWritingPace,
} from './greatWritingTools';
import {
  GREAT_WRITING_KAYLA_CONFIG,
  NGL_GREAT_WRITING_OFFICIAL_BOOKS,
  getMergedGreatWritingLevels,
} from '../data/greatWritingCurriculum';
import { validateRegistrationPayload } from './registrationValidation';
import { getLocalizedPlanTitle } from './enrollment';
import type { LangCode } from '../data/translations';

const ALL_LANGS: LangCode[] = ['vi', 'en', 'ko', 'zh', 'ja'];
const ALL_LEVEL_IDS: GreatWritingLevelId[] = ['gw-f', 'gw-1', 'gw-2', 'gw-3', 'gw-4', 'gw-5'];
const ALL_PACES: GreatWritingPace[] = ['fast', 'standard', 'needs-reinforcement'];

describe('greatWritingTools duration calculator', () => {
  it('computes 4.33 weeks/month range math and keeps instructional hours invariant across 1x vs 2x weekly frequency', () => {
    const expectedRanges: Record<GreatWritingLevelId, [number, number]> = {
      'gw-f': [36, 50],
      'gw-1': [24, 32],
      'gw-2': [30, 40],
      'gw-3': [24, 34],
      'gw-4': [22, 30],
      'gw-5': [28, 40],
    };

    for (const levelId of ALL_LEVEL_IDS) {
      assert.equal(GREAT_WRITING_LEVEL_RANGES[levelId].minSessions, expectedRanges[levelId][0]);
      assert.equal(GREAT_WRITING_LEVEL_RANGES[levelId].maxSessions, expectedRanges[levelId][1]);

      for (const pace of ALL_PACES) {
        const once = calculateGreatWritingDuration({
          levelId,
          sessionsPerWeek: 1,
          sessionMinutes: 60,
          pace,
        });
        const twice = calculateGreatWritingDuration({
          levelId,
          sessionsPerWeek: 2,
          sessionMinutes: 60,
          pace,
        });

        assert.ok(once.estimatedMinSessions >= expectedRanges[levelId][0]);
        assert.ok(once.estimatedMaxSessions <= expectedRanges[levelId][1]);
        assert.ok(once.estimatedMinSessions <= once.estimatedMaxSessions);

        // Total instructional hours must stay strictly identical between 1x/wk and 2x/wk
        assert.equal(once.minHours, twice.minHours);
        assert.equal(once.maxHours, twice.maxHours);

        // 2x/wk must take strictly fewer weeks and months than 1x/wk
        assert.ok(twice.maxWeeks < once.maxWeeks);
        assert.ok(twice.maxMonths < once.maxMonths);
      }
    }
  });
});

describe('recommendGreatWritingLevel deterministic scorer', () => {
  it('maps representative learner profiles accurately across Foundations through Level 5', () => {
    const foundations = recommendGreatWritingLevel({
      readingComprehension: 0,
      sentenceWriting: 0,
      basicGrammar: 0,
      paragraphWriting: 0,
      opinionExplanation: 0,
      priorExperience: 0,
    });
    assert.equal(foundations.recommendedLevelId, 'gw-f');
    assert.equal(foundations.totalScore, 0);

    const level1 = recommendGreatWritingLevel({
      readingComprehension: 1,
      sentenceWriting: 1,
      basicGrammar: 1,
      paragraphWriting: 0,
      opinionExplanation: 1,
      priorExperience: 1,
    });
    assert.equal(level1.recommendedLevelId, 'gw-1');

    const level2 = recommendGreatWritingLevel({
      readingComprehension: 2,
      sentenceWriting: 2,
      basicGrammar: 1,
      paragraphWriting: 1,
      opinionExplanation: 1,
      priorExperience: 1,
    });
    assert.equal(level2.recommendedLevelId, 'gw-2');

    const level3 = recommendGreatWritingLevel({
      readingComprehension: 2,
      sentenceWriting: 2,
      basicGrammar: 2,
      paragraphWriting: 2,
      opinionExplanation: 2,
      priorExperience: 2,
    });
    assert.equal(level3.recommendedLevelId, 'gw-3');

    const level4 = recommendGreatWritingLevel({
      readingComprehension: 3,
      sentenceWriting: 2,
      basicGrammar: 3,
      paragraphWriting: 2,
      opinionExplanation: 2,
      priorExperience: 2,
    });
    assert.equal(level4.recommendedLevelId, 'gw-4');

    const level5 = recommendGreatWritingLevel({
      readingComprehension: 3,
      sentenceWriting: 3,
      basicGrammar: 3,
      paragraphWriting: 3,
      opinionExplanation: 3,
      priorExperience: 3,
    });
    assert.equal(level5.recommendedLevelId, 'gw-5');
    assert.equal(level5.totalScore, 18);
  });
});

describe('Official NGL Great Writing catalog & 5-language curriculum integrity', () => {
  it('preserves exact official NGL Fifth Edition unit counts (14, 8, 10, 7, 6, 8) and cover endpoints', () => {
    const counts = NGL_GREAT_WRITING_OFFICIAL_BOOKS.map((b) => b.officialUnits.length);
    assert.deepEqual(counts, [14, 8, 10, 7, 6, 8]);
    assert.equal(
      counts.reduce((sum, c) => sum + c, 0),
      53
    );

    for (const book of NGL_GREAT_WRITING_OFFICIAL_BOOKS) {
      assert.match(book.isbn13, /^97803570208\d{2}$/);
      assert.equal(book.coverImagePath, `/api/ngl-cover/${book.isbn13}`);
    }
  });

  it('maintains full localization parity with non-empty units across vi, en, ko, zh, ja', () => {
    for (const lang of ALL_LANGS) {
      const bundle = GREAT_WRITING_KAYLA_CONFIG[lang];
      assert.equal(bundle.lang, lang);
      assert.ok(bundle.pathwayHub.heading.trim().length > 0);
      assert.ok(bundle.digitalCompanion.cards.length === 4);
      assert.ok(bundle.homePractice.steps.length === 5);
      assert.ok(bundle.homePractice.examples.length === 5);
      assert.ok(bundle.writingSkills.skills.length === 5);
      assert.ok(bundle.placement.questions.length === 6);

      const merged = getMergedGreatWritingLevels(lang);
      assert.equal(merged.length, 6);

      for (const { official, kayla } of merged) {
        assert.equal(kayla.levelId, official.id);
        assert.equal(kayla.units.length, official.officialUnits.length);
        assert.ok(kayla.shortFocus.trim().length > 0);
        assert.ok(kayla.suitableFor.trim().length > 0);

        official.officialUnits.forEach((offUnit, idx) => {
          const kaylaUnit = kayla.units[idx];
          assert.equal(kaylaUnit.unitNumber, offUnit.unitNumber);
          assert.ok(kaylaUnit.keyFocus.trim().length > 0);
          assert.ok(kaylaUnit.kaylaActivity.trim().length > 0);
          assert.ok(kaylaUnit.exampleAssignment.trim().length > 0);
          assert.ok(kaylaUnit.skillsDeveloped.length >= 2);
        });
      }
    }
  });
});

describe('Great Writing enrollment plan validation', () => {
  it('accepts great-writing-assessment across validation and localized plan titles', () => {
    const result = validateRegistrationPayload({
      parentName: 'Nguyen Van An',
      childName: 'Bao (10yo)',
      parentContact: '0901234567',
      preferredFormat: 'online-1on1',
      preferredSchedule: 'weekend-morning',
      planId: 'great-writing-assessment',
      goal: 'Great Writing 2 — Paragraph organization',
      lang: 'vi',
    });

    assert.equal(result.valid, true);
    assert.equal(result.sanitized.planId, 'great-writing-assessment');

    for (const lang of ALL_LANGS) {
      assert.ok(getLocalizedPlanTitle('great-writing-assessment', lang).trim().length > 0);
    }
  });
});
