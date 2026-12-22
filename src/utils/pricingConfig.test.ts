import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTuitionEstimate,
  computeProportional60MinVnd,
  OFFLINE_PROGRAM_RATES,
  ONLINE_TUITION_OPTIONS,
} from '../data/pricingConfig.ts';

test('Online tuition rates match exact 45m priority & 60m rates for 1:1 and group <= 3', () => {
  assert.equal(ONLINE_TUITION_OPTIONS[0].rate45Vnd, 185000);
  assert.equal(ONLINE_TUITION_OPTIONS[0].rate60Vnd, 200000);
  assert.equal(ONLINE_TUITION_OPTIONS[0].priorityMinutes, 45);
  assert.equal(ONLINE_TUITION_OPTIONS[1].rate45Vnd, 120000);
  assert.equal(ONLINE_TUITION_OPTIONS[1].rate60Vnd, 150000);
  assert.equal(ONLINE_TUITION_OPTIONS[1].priorityMinutes, 45);
  assert.equal(ONLINE_TUITION_OPTIONS[1].maxStudents, 3);
  assert.equal(computeProportional60MinVnd(185000), 247000);

  const online1on1Sixty = calculateTuitionEstimate({
    mode: 'online',
    onlineOptionId: 'online-1on1',
    onlineMinutes: 60,
    isFiveSessionPack: false,
  });
  assert.equal(online1on1Sixty.finalTotalVnd, 200000);

  const onlineGroupSixty = calculateTuitionEstimate({
    mode: 'online',
    onlineOptionId: 'online-group3',
    onlineMinutes: 60,
    isFiveSessionPack: false,
  });
  assert.equal(onlineGroupSixty.finalTotalVnd, 150000);
});

test('Offline tuition rates enforce exact program prices and Montessori offline-only policy', () => {
  const byId = Object.fromEntries(OFFLINE_PROGRAM_RATES.map((p) => [p.id, p]));
  assert.equal(byId['montessori-1plus'].hourlyRateVnd, 280000);
  assert.equal(byId['montessori-1plus'].offlineOnly, true);
  assert.equal(byId['montessori-under1'].hourlyRateVnd, 300000);
  assert.equal(byId['montessori-under1'].offlineOnly, true);
  assert.equal(byId['oxford-phonics'].hourlyRateVnd, 225000);
  assert.equal(byId['great-writing'].hourlyRateVnd, 240000);
  assert.equal(byId['read-and-play'].hourlyRateVnd, 225000);
  assert.equal(byId['arts-and-craft'].hourlyRateVnd, 200000);
});

test('5-session package (-10%) and 2-hour mixed session (-5%) compute exact rounded totals', () => {
  // Online 1:1 45m x 5 sessions -> 925,000 * 0.9 = 832,500
  const onlinePack = calculateTuitionEstimate({
    mode: 'online',
    onlineOptionId: 'online-1on1',
    onlineMinutes: 45,
    isFiveSessionPack: true,
  });
  assert.equal(onlinePack.subtotalVnd, 925000);
  assert.equal(onlinePack.packDiscountVnd, 92500);
  assert.equal(onlinePack.finalTotalVnd, 832500);

  // Offline 2-hour mix: Oxford Phonics (225k) + Arts & Craft (200k) = 425k -> -5% (21,250) = 403,750
  const mixed2h = calculateTuitionEstimate({
    mode: 'offline',
    offlineHour1Id: 'oxford-phonics',
    offlineHour2Id: 'arts-and-craft',
    isFiveSessionPack: false,
  });
  assert.equal(mixed2h.appliedTwoHourMixDiscount, true);
  assert.equal(mixed2h.basePerSessionVnd, 425000);
  assert.equal(mixed2h.twoHourDiscountVnd, 21250);
  assert.equal(mixed2h.finalTotalVnd, 403750);

  // Offline 2-hour mix + 5 sessions: 403,750 * 5 = 2,018,750 -> -10% (201,875) = 1,816,875
  const mixedPack5 = calculateTuitionEstimate({
    mode: 'offline',
    offlineHour1Id: 'oxford-phonics',
    offlineHour2Id: 'arts-and-craft',
    isFiveSessionPack: true,
  });
  assert.equal(mixedPack5.subtotalVnd, 2018750);
  assert.equal(mixedPack5.packDiscountVnd, 201875);
  assert.equal(mixedPack5.finalTotalVnd, 1816875);
});
