import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSelectedSlotCommute,
  estimateTutorTravelMinutes,
  normalizeDistrictZone,
} from './tutorCommute.ts';
import { PublicBusyBlock } from './calendarAvailability.ts';

test('normalizeDistrictZone maps Ward + District & compounds to clean zone codes', () => {
  assert.equal(normalizeDistrictZone('Midtown, Quận 7').zone, 'q7');
  assert.equal(normalizeDistrictZone('Phường An Phú, Quận 2').zone, 'q2');
  assert.equal(normalizeDistrictZone('Grand Park, Quận 9').zone, 'q9');
  assert.equal(normalizeDistrictZone('Biên Hòa').zone, 'bienhoa');
});

test('estimateTutorTravelMinutes estimates 40m between Quận 2 and Quận 7', () => {
  assert.equal(estimateTutorTravelMinutes('Phường An Phú, Quận 2', 'Midtown, Quận 7'), 40);
  assert.equal(estimateTutorTravelMinutes('Quận 7', 'Phường Thảo Điền, Quận 2'), 40);
  assert.equal(estimateTutorTravelMinutes('Quận 9', 'Quận 9'), 15);
  assert.equal(estimateTutorTravelMinutes('Quận 9', 'Quận 2'), 25);
});

test('analyzeSelectedSlotCommute flags 40m conflict & proposes shifted window when adjacent Q2 class precedes Q7 slot', () => {
  const dayBlocks: PublicBusyBlock[] = [
    {
      isoDate: '2026-12-21',
      dayKey: 'mon',
      startHHMM: '08:00',
      endHHMM: '09:00',
      startMinutes: 8 * 60,
      endMinutes: 9 * 60,
      status: 'booked',
      isOnline: false,
      locationLabel: 'Phường An Phú, Quận 2',
    },
    {
      isoDate: '2026-12-21',
      dayKey: 'mon',
      startHHMM: '10:30',
      endHHMM: '11:30',
      startMinutes: 10 * 60 + 30,
      endMinutes: 11 * 60 + 30,
      status: 'booked',
      isOnline: true,
    },
  ];

  // Parent at Midtown, Quận 7 picks 09:00–10:30 right after 08:00–09:00 class in Quận 2 -> 0m gap < 40m commute!
  const conflictRes = analyzeSelectedSlotCommute({
    isoDate: '2026-12-21',
    dayBlocks,
    slotStartMinutes: 9 * 60,
    slotEndMinutes: 10 * 60 + 30,
    parentAreaLabel: 'Midtown, Quận 7',
    isOfflineSession: true,
  });

  assert.ok(conflictRes);
  assert.equal(conflictRes.adjacentDirection, 'before');
  assert.equal(conflictRes.adjacentAreaLabel, 'Phường An Phú, Quận 2');
  assert.equal(conflictRes.travelMinutes, 40);
  assert.equal(conflictRes.gapMinutes, 0);
  assert.equal(conflictRes.hasConflict, true);
  assert.equal(conflictRes.suggestedStartHHMM, '09:40');
  assert.equal(conflictRes.suggestedEndHHMM, '11:10');

  // If parent picks 10:00–11:30 (60m gap after Q2 class), gap >= 40m so no conflict!
  const okRes = analyzeSelectedSlotCommute({
    isoDate: '2026-12-21',
    dayBlocks,
    slotStartMinutes: 10 * 60,
    slotEndMinutes: 11 * 60 + 30,
    parentAreaLabel: 'Midtown, Quận 7',
    isOfflineSession: true,
  });
  assert.ok(okRes);
  assert.equal(okRes.travelMinutes, 40);
  assert.equal(okRes.gapMinutes, 60);
  assert.equal(okRes.hasConflict, false);
});
