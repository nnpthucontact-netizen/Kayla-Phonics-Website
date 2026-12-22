import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizePartnerUrl,
  sanitizePlainText,
  validateFeedbackPayload,
  validatePartnerPayload,
  validateRegistrationPayload,
} from './registrationValidation.ts';
import { TOWN_TRANSLATIONS } from '../data/translations.ts';
import { CURRICULUM_ROADMAP } from '../data/curriculumRoadmap.ts';
import { PRICING_CONFIG, PRICING_TABLE_LABELS } from '../data/pricingConfig.ts';
import { INSPIRATION_CONTENT } from '../data/inspirationContent.ts';

test('validateRegistrationPayload enforces required fields and strips unsafe characters', () => {
  const invalid = validateRegistrationPayload({
    planId: 'phonics-cvc',
    parentName: '   ',
    childName: '',
    parentContact: 'bad',
    preferredFormat: '',
    preferredSchedule: '',
  });

  assert.equal(invalid.valid, false);
  assert.equal(invalid.errors.parentName, true);
  assert.equal(invalid.errors.childName, true);
  assert.equal(invalid.errors.parentContactInvalid, true);
  assert.equal(invalid.errors.preferredFormat, true);
  assert.equal(invalid.errors.preferredSchedule, true);

  const valid = validateRegistrationPayload({
    planId: 'bilingual-montessori',
    parentName: '  Chị Lan <script>  ',
    childName: 'Bé Bông (5 tuổi)',
    parentContact: '0901234567',
    preferredFormat: 'Trực tuyến 1:1',
    preferredSchedule: 'Tối trong tuần',
    goal: 'Phonics CVC',
    lang: 'vi',
  });

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
  assert.equal(valid.sanitized.parentName, 'Chị Lan script');
  assert.equal(valid.sanitized.planId, 'bilingual-montessori');
});

test('validateFeedbackPayload and validatePartnerPayload enforce validation and safe URLs', () => {
  assert.equal(
    validateFeedbackPayload({
      cropType: 'hydrangea',
      parent: 'A',
      childContext: '5y',
      quote: 'short',
    }).valid,
    false
  );

  const validFb = validateFeedbackPayload({
    cropType: 'tulip',
    parent: 'Mẹ bé Min',
    childContext: '5 tuổi · Thủ Đức',
    quote: 'Cô giáo hướng dẫn rất dịu dàng và bài bản.',
  });
  assert.equal(validFb.valid, true);
  assert.equal(validFb.sanitized.cropType, 'tulip');

  assert.equal(sanitizePartnerUrl('javascript:alert(1)'), 'https://zalo.me/');
  assert.equal(sanitizePartnerUrl('example.com/tutor'), 'https://example.com/tutor');
  assert.equal(sanitizePlainText('  hello\n<b>world</b>  '), 'hello b world /b');

  const partner = validatePartnerPayload({
    tutorName: 'Cô Lan',
    specialty: 'Âm nhạc cho bé',
    area: 'Thủ Đức',
    bio: 'Dạy nhẹ nhàng',
    linkUrl: 'https://example.com/lan',
  });
  assert.equal(partner.valid, true);
  assert.equal(partner.sanitized.linkUrl, 'https://example.com/lan');
});

test('Vietnamese Feedback label rename and zero fabricated testimonials or partner tutors', () => {
  assert.equal(TOWN_TRANSLATIONS.vi.header.landmarks['garden-of-feedback'], 'Vườn Feedback');
  assert.equal(TOWN_TRANSLATIONS.vi.map.dockNav['garden-of-feedback'], 'Feedback');
  assert.equal(TOWN_TRANSLATIONS.vi.garden.title, 'Vườn Feedback');

  const locales = ['vi', 'en', 'ko', 'zh', 'ja'] as const;
  for (const locale of locales) {
    assert.equal(
      TOWN_TRANSLATIONS[locale].garden.crops.length,
      0,
      `Static crops must stay empty (no fake reviews) for ${locale}`
    );
    assert.equal(
      TOWN_TRANSLATIONS[locale].partnerPond.tutors.length,
      1,
      `Partner pond defaults only to verified host Kayla for ${locale}`
    );
    assert.equal(TOWN_TRANSLATIONS[locale].partnerPond.tutors[0].id, 'whale-lagoon');
  }
});

test('All 5 locales have complete Curriculum Roadmap, Pricing Config, Inspiration Hub, and Journey copy', () => {
  const locales = ['vi', 'en', 'ko', 'zh', 'ja'] as const;
  assert.equal(PRICING_CONFIG.length, 2);

  for (const locale of locales) {
    assert.equal(CURRICULUM_ROADMAP[locale].stages.length, 5, `Missing stages for ${locale}`);
    assert.equal(INSPIRATION_CONTENT[locale].articles.length, 4, `Missing articles for ${locale}`);
    assert.ok(PRICING_TABLE_LABELS[locale].comparisonHeading);
    assert.equal(TOWN_TRANSLATIONS[locale].map.journey.steps.length, 7);
    assert.ok(TOWN_TRANSLATIONS[locale].header.bookTrialCta);
    assert.ok(TOWN_TRANSLATIONS[locale].common.backToOverview);
    assert.ok(TOWN_TRANSLATIONS[locale].receptionist.errors.parentNameRequired);
    assert.ok(TOWN_TRANSLATIONS[locale].receptionist.successTitle);
  }
});
