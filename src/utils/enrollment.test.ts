import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  createCustomCropFeedback,
  createCustomPartnerFish,
  createEnrollmentRecord,
  isValidContact,
  sanitizePartnerLink,
  validateEnrollmentForm,
} from './enrollment';
import { TOWN_TRANSLATIONS } from '../data/translations';

test('isValidContact accepts valid emails and phone numbers, rejects invalid strings', () => {
  assert.equal(isValidContact('nnpthu.contact@gmail.com'), true);
  assert.equal(isValidContact('0777 219 711'), true);
  assert.equal(isValidContact('+84 90 123 4567'), true);
  assert.equal(isValidContact('12345'), false);
  assert.equal(isValidContact('not-an-email'), false);
  assert.equal(isValidContact('   '), false);
});

test('validateEnrollmentForm returns localized errors for empty or invalid fields', () => {
  const emptyErrors = validateEnrollmentForm(
    {
      planId: 'phonics-cvc',
      childName: '  ',
      parentContact: '',
      area: 'Thủ Đức (Tại nhà)',
      goal: '',
    },
    'vi'
  );
  assert.ok(emptyErrors.childName);
  assert.ok(emptyErrors.parentContact);

  const invalidContactErrors = validateEnrollmentForm(
    {
      planId: 'phonics-cvc',
      childName: 'Leo (6)',
      parentContact: 'abc',
      area: 'Online 1:1',
      goal: '',
    },
    'en'
  );
  assert.equal(invalidContactErrors.childName, undefined);
  assert.equal(
    invalidContactErrors.parentContact,
    TOWN_TRANSLATIONS.en.receptionist.errors.contactInvalid
  );

  const validErrors = validateEnrollmentForm(
    {
      planId: 'bilingual-montessori',
      childName: 'Bé Bông (5 tuổi)',
      parentContact: '0901234567',
      area: 'Thủ Đức (Tại nhà)',
      goal: 'Phonics',
    },
    'vi'
  );
  assert.deepEqual(validErrors, {});
});

test('createEnrollmentRecord trims input and resolves localized plan title', () => {
  const fixedDate = new Date('2026-11-19T04:30:00.000Z');
  const record = createEnrollmentRecord(
    {
      planId: 'bilingual-montessori',
      childName: '  Minh Anh (5 tuổi)  ',
      parentContact: '  parent@example.com  ',
      area: 'Thủ Đức (Tại nhà)',
      goal: '  Montessori  ',
    },
    'en',
    fixedDate
  );

  assert.equal(record.childName, 'Minh Anh (5 tuổi)');
  assert.equal(record.parentContact, 'parent@example.com');
  assert.equal(record.planTitle, 'Bilingual Montessori');
  assert.equal(record.createdAt, '2026-11-19T04:30:00.000Z');
});

test('createCustomCropFeedback validates required fields and maps localized crop label', () => {
  assert.equal(
    createCustomCropFeedback(
      { cropType: 'tulip', parent: '', childContext: '5 tuổi', quote: 'Great!' },
      'vi'
    ),
    null
  );

  const crop = createCustomCropFeedback(
    {
      cropType: 'tulip',
      parent: '  Mẹ bé Cam  ',
      childContext: ' 4 tuổi · Biên Hòa ',
      quote: ' Bé rất thích học Phonics cùng cô Kayla! ',
    },
    'vi'
  );
  assert.ok(crop);
  assert.equal(crop.cropLabel, 'Hoa tulip');
  assert.equal(crop.parent, 'Mẹ bé Cam');
  assert.equal(crop.isCustom, true);
});

test('createCustomPartnerFish validates required fields and sanitizes referral URL', () => {
  assert.equal(
    createCustomPartnerFish({
      tutorName: '   ',
      specialty: 'Piano',
      area: 'Thủ Đức',
      bio: '',
      linkUrl: '',
    }),
    null
  );

  assert.equal(sanitizePartnerLink('zalo.me/tutor'), 'https://zalo.me/tutor');
  assert.equal(sanitizePartnerLink('javascript:alert(1)'), 'https://zalo.me/');

  const fish = createCustomPartnerFish({
    tutorName: '  Cô Bảo Anh  ',
    specialty: '  Kids Yoga & Movement  ',
    area: '  Thủ Đức · Online ',
    bio: '  Vận động dịu nhẹ cho bé 4-8 tuổi. ',
    linkUrl: 'https://example.com/baoanh',
  });
  assert.ok(fish);
  assert.equal(fish.tutorName, 'Cô Bảo Anh');
  assert.equal(fish.specialty, 'Kids Yoga & Movement');
  assert.equal(fish.linkUrl, 'https://example.com/baoanh');
  assert.equal(fish.isCustom, true);
});

test('buildMailtoHref constructs valid mailto URI for nnpthu.contact@gmail.com', () => {
  const href = buildMailtoHref('Tư vấn học phí', 'Xin chào Kayla');
  assert.ok(href.startsWith('mailto:nnpthu.contact@gmail.com?'));
  assert.ok(href.includes('subject='));
  assert.ok(href.includes('body='));
});

test('all 5 locales including Japanese (ja) provide complete taglines, landmarks, and enrollment support', () => {
  const locales = ['vi', 'en', 'ko', 'zh', 'ja'] as const;
  for (const locale of locales) {
    const tr = TOWN_TRANSLATIONS[locale];
    assert.ok(tr.header.tagline.trim().length > 8, `Missing header tagline for ${locale}`);
    assert.ok(tr.header.landmarks['house-of-coffee']);
    assert.ok(tr.map.controls.soundLabel);
  }
  const jaErr = validateEnrollmentForm(
    {
      planId: 'phonics-cvc',
      childName: '',
      parentContact: '',
      area: 'オンライン 1対1',
      goal: '',
    },
    'ja'
  );
  assert.equal(jaErr.childName, TOWN_TRANSLATIONS.ja.receptionist.errors.childRequired);
});
