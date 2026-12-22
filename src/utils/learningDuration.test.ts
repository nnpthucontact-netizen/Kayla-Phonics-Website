import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLearningDuration,
  calculateScheduleEstimate,
  formatMonthsDisplay,
  stepLevelIndex,
} from './learningDuration';
import { OXFORD_PHONICS_CURRICULUM } from '../data/oxfordPhonicsCurriculum';

test('calculateScheduleEstimate computes weeks, months, and hours for 1x and 2x 60-min weekly paces', () => {
  const level1OnePerWeek = calculateScheduleEstimate(16, 1);
  assert.equal(level1OnePerWeek.sessionsPerWeek, 1);
  assert.equal(level1OnePerWeek.minutesPerSession, 60);
  assert.equal(level1OnePerWeek.weeks, 16);
  assert.equal(level1OnePerWeek.totalHours, 16);
  assert.equal(level1OnePerWeek.monthsApprox, 3.7);

  const level1TwoPerWeek = calculateScheduleEstimate(16, 2);
  assert.equal(level1TwoPerWeek.weeks, 8);
  assert.equal(level1TwoPerWeek.totalHours, 16);
  assert.equal(level1TwoPerWeek.monthsApprox, 1.8);

  // Odd session count rounds weeks up accurately at 2 sessions/week
  const oddSummary = calculateLearningDuration(19);
  assert.equal(oddSummary.onePerWeek.weeks, 19);
  assert.equal(oddSummary.twoPerWeek.weeks, 10);
});

test('calculateLearningDuration normalizes edge inputs safely and formats months cleanly', () => {
  const zeroFallback = calculateLearningDuration(0);
  assert.equal(zeroFallback.totalSessions, 1);
  assert.equal(zeroFallback.onePerWeek.weeks, 1);
  assert.equal(zeroFallback.twoPerWeek.weeks, 1);

  assert.equal(formatMonthsDisplay(4.0), '4');
  assert.equal(formatMonthsDisplay(3.74), '3.7');
});

test('stepLevelIndex clamps cleanly within 5-level carousel bounds', () => {
  assert.equal(stepLevelIndex(0, -1), 0);
  assert.equal(stepLevelIndex(0, 1), 1);
  assert.equal(stepLevelIndex(4, 1), 4);
  assert.equal(stepLevelIndex(3, -1), 2);
});

test('OXFORD_PHONICS_CURRICULUM provides all 5 distinct book sets with 8 units across all 5 languages', () => {
  const locales = ['vi', 'en', 'ko', 'zh', 'ja'] as const;

  for (const locale of locales) {
    const bundle = OXFORD_PHONICS_CURRICULUM[locale];
    assert.ok(bundle.ui.galleryHeading.length > 5);
    assert.ok(bundle.ui.gallerySubtitle.length > 5);
    assert.equal(bundle.levels.length, 5, `Expected 5 levels for ${locale}`);

    const seenColors = new Set<string>();
    bundle.levels.forEach((level, idx) => {
      assert.equal(level.levelNumber, idx + 1);
      assert.equal(level.difficulty, idx + 1);
      assert.ok(level.estimatedSessions >= 12);
      assert.equal(level.units.length, 8, `Expected 8 units for ${locale} level ${level.levelNumber}`);
      assert.ok(level.studentBook.title.length > 3);
      assert.ok(level.workbook.title.length > 3);
      assert.notEqual(level.studentBook.title, level.workbook.title);
      assert.ok(level.mainPhonicsTopics.length >= 3);
      assert.ok(level.expectedOutcomes.length >= 3);
      assert.ok(level.activityIllustration.caption.length > 10);

      // Verify low-res collage photo is NEVER mapped onto individual book covers
      assert.notEqual(level.studentCoverAssetUrl, '/assets/aistudio/image_fe013567.png');
      assert.notEqual(level.workbookCoverAssetUrl, '/assets/aistudio/image_fe013567.png');

      seenColors.add(level.colors.primaryHex);
    });
    assert.equal(seenColors.size, 5, `Expected 5 unique level colors for ${locale}`);
  }
});
