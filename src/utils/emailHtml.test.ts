import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEnglishTeacherRegistrationEmailHtml,
  buildParentConfirmationEmailHtml,
  escapeHtml,
} from './emailTranslation.ts';

test('escapeHtml escapes &, <, >, quotes, and apostrophes', () => {
  assert.equal(
    escapeHtml(`<script>alert("x' & y")</script>`),
    '&lt;script&gt;alert(&quot;x&#39; &amp; y&quot;)&lt;/script&gt;'
  );
});

test('HTML teacher registration email escapes untrusted user input and omits unsafe URLs', () => {
  const html = buildEnglishTeacherRegistrationEmailHtml(
    {
      receiptId: 'REG-<b>99</b>',
      lang: 'vi',
      parentName: 'Parent <img src=x onerror=alert(1)>',
      parentEmail: 'parent@example.com',
      parentContact: '0909<script>bad()</script>',
      childName: 'Bé <b>Mochi</b>',
      goal: `Want phonics & "reading" <script>xss()</script>`,
      selectedAreas: ['Quận 9', 'Học Online'],
      selectedPathways: ['Oxford Phonics World (5-8)'],
      selectedTrialSlots: ['Thứ 3 · 18:00–19:00'],
    },
    undefined,
    [
      {
        readableSlot: 'Tue 18:00–19:00',
        locationLabel: 'District 9',
        confirmUrl: 'javascript:alert(1)',
        declineUrl: 'https://example.com/decline',
      },
      {
        readableSlot: 'Wed 18:00–19:00',
        locationLabel: 'Online',
        confirmUrl: 'https://example.com/api/bookings/action?action=confirm',
        declineUrl: 'https://example.com/api/bookings/action?action=decline',
      },
    ]
  );

  assert.equal(html.includes('<script>'), false);
  assert.equal(html.includes('<img src=x'), false);
  assert.equal(html.includes('javascript:alert'), false);
  assert.equal(html.includes('&lt;script&gt;xss()&lt;/script&gt;'), true);
  assert.equal(html.includes('https://example.com/api/bookings/action?action=confirm'), true);
  assert.equal(html.includes('kaylakayla'), true);
  assert.equal(html.includes('REG-&lt;b&gt;99&lt;/b&gt;'), true);
});

test('HTML parent confirmation email escapes inputs and includes KakaoTalk ID', () => {
  const html = buildParentConfirmationEmailHtml({
    lang: 'vi',
    parentName: 'Ba <script>Mochi</script>',
    childName: 'Mochi',
    locationLabel: 'Quận 9',
    slots: ['Thứ 3 · 18:00–19:00'],
    phase: 'pending',
    receiptId: 'KP-101',
  });

  assert.equal(html.includes('<script>'), false);
  assert.equal(html.includes('&lt;script&gt;Mochi&lt;/script&gt;'), true);
  assert.equal(html.includes('kaylakayla'), true);
  assert.equal(html.includes('KP-101'), true);
});
