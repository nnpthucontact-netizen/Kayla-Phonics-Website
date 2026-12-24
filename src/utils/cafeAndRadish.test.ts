import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../server.ts';
import { searchInternationalSchools } from '../data/internationalSchools.ts';
import {
  classifyRadishByLevels,
  formatStudyPeriod,
} from '../data/radishFeedbackConfig.ts';
import {
  sanitizeZaloOrKakaoInput,
  validateFeedbackPayload,
  validateStudentFishPayload,
} from './registrationValidation.ts';

async function startTempServer() {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kayla-cafe-radish-test-'));
  const app = createApp({ dataDir });
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const addr = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: async () => {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
      await fs.rm(dataDir, { recursive: true, force: true });
    },
  };
}

test('searchInternationalSchools searches Q2, Q7, Nha Be, and Thu Duc diacritic-insensitively', () => {
  const bisQ2 = searchInternationalSchools('BIS', 'q2');
  assert.ok(bisQ2.length >= 1);
  assert.ok(bisQ2.every((s) => s.district === 'q2'));

  const q7Schools = searchInternationalSchools('', 'q7');
  assert.ok(q7Schools.length >= 3);

  const nhaBeSchools = searchInternationalSchools('nha be', 'all');
  assert.ok(nhaBeSchools.length >= 1);

  const thuDucSchools = searchInternationalSchools('', 'thuduc');
  assert.ok(thuDucSchools.length >= 2);
});

test('classifyRadishByLevels and formatStudyPeriod map curriculum programs cleanly', () => {
  assert.equal(classifyRadishByLevels(['opw-1', 'opw-2']), 'pink_radish');
  assert.equal(classifyRadishByLevels(['montessori-13']), 'white_daikon');
  assert.equal(classifyRadishByLevels(['raz-a']), 'purple_radish');
  assert.equal(classifyRadishByLevels(['gw-1']), 'golden_radish');
  assert.equal(classifyRadishByLevels(['arts-craft']), 'orange_radish');
  assert.equal(classifyRadishByLevels(['mix-custom']), 'mint_radish');
  assert.equal(classifyRadishByLevels(['opw-1', 'raz-a', 'gw-1']), 'mint_radish');

  assert.equal(formatStudyPeriod('2026-09-01', null, true), '01/09/2026 – Đang học đến nay');
  assert.equal(formatStudyPeriod('2026-01-10', '2026-06-30', false), '10/01/2026 – 30/06/2026');
  assert.equal(formatStudyPeriod('', '', false), '');
});

test('validateFeedbackPayload avoids duplicate "bé" prefix and sanitizes Zalo/KakaoTalk links', () => {
  const fb = validateFeedbackPayload({
    cropType: 'tulip',
    radishType: 'pink_radish',
    childName: 'Bé Bắp',
    childAge: '5 tuổi',
    schoolName: 'BIS',
    levels: ['OPW 1'],
    quote: 'Bé rất hào hứng mỗi khi đến giờ học và tự tin đọc từ mới!',
  });
  assert.equal(fb.valid, true);
  assert.equal(fb.sanitized.parent, 'Phụ huynh bé Bắp');

  assert.equal(sanitizeZaloOrKakaoInput('0901234567', 'zalo'), 'https://zalo.me/84901234567');
  assert.equal(
    sanitizeZaloOrKakaoInput('https://open.kakao.com/o/example', 'kakao'),
    'https://open.kakao.com/o/example'
  );
  assert.equal(sanitizeZaloOrKakaoInput('javascript:alert(1)', 'zalo'), undefined);
});

test('Server radish moderation queue, media upload, study-date edits, and cafe partner CRUD', async () => {
  const prevToken = process.env.ADMIN_ACCESS_TOKEN;
  process.env.ADMIN_ACCESS_TOKEN = 'test-radish-admin';
  const srv = await startTempServer();

  try {
    // 1. Public list starts completely empty (zero fake data)
    const emptyFb = (await (await fetch(`${srv.baseUrl}/api/feedback`)).json()) as { items: unknown[] };
    assert.equal(emptyFb.items.length, 0);

    // 2. Upload real 1x1 PNG media
    const pngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    const uploadRes = await fetch(`${srv.baseUrl}/api/feedback/upload-media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: `data:image/png;base64,${pngBase64}` }),
    });
    assert.equal(uploadRes.status, 201);
    const uploadJson = (await uploadRes.json()) as { ok: boolean; url: string; kind: string };
    assert.equal(uploadJson.kind, 'image');
    assert.ok(uploadJson.url.startsWith('/api/feedback/media/'));

    // 3. Submit parent feedback -> enters PENDING queue, NOT public yet!
    const submitRes = await fetch(`${srv.baseUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cropType: 'tulip',
        radishType: 'purple_radish',
        childName: 'Bé Ken',
        childAge: '6 tuổi',
        schoolName: 'BIS (Quận 2)',
        levels: ['Oxford Reading Tree · Stage 2'],
        quote: 'Con rất thích chơi đóng vai theo truyện sau mỗi buổi học Read and Play!',
        mediaUrl: uploadJson.url,
        mediaKind: uploadJson.kind,
      }),
    });
    assert.equal(submitRes.status, 201);
    const submitted = (await submitRes.json()) as { item: { id: string; status: string } };
    assert.equal(submitted.item.status, 'pending');

    const stillHidden = (await (await fetch(`${srv.baseUrl}/api/feedback`)).json()) as {
      items: unknown[];
    };
    assert.equal(stillHidden.items.length, 0);

    // 4. Unauthenticated admin read fails (401)
    assert.equal((await fetch(`${srv.baseUrl}/api/admin/feedback`)).status, 401);

    // 5. Admin approves and attaches study dates
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-radish-admin',
    };
    const patchRes = await fetch(`${srv.baseUrl}/api/admin/feedback/${submitted.item.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        status: 'approved',
        studyStartDate: '2026-09-01',
        isOngoing: true,
      }),
    });
    assert.equal(patchRes.status, 200);

    const publicAfter = (await (await fetch(`${srv.baseUrl}/api/feedback`)).json()) as {
      items: Array<{ id: string; studyStartDate: string; isOngoing: boolean; mediaUrl: string }>;
    };
    assert.equal(publicAfter.items.length, 1);
    assert.equal(publicAfter.items[0].studyStartDate, '2026-09-01');
    assert.equal(publicAfter.items[0].isOngoing, true);
    assert.equal(publicAfter.items[0].mediaUrl, uploadJson.url);

    // 6. Admin deletes feedback -> disappears publicly
    const delRes = await fetch(`${srv.baseUrl}/api/admin/feedback/${submitted.item.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(delRes.status, 200);
    const publicFinal = (await (await fetch(`${srv.baseUrl}/api/feedback`)).json()) as {
      items: unknown[];
    };
    assert.equal(publicFinal.items.length, 0);

    // 7. Partner Café tutor CRUD requires admin auth on POST & DELETE
    const unauthPartnerRes = await fetch(`${srv.baseUrl}/api/partners`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tutorName: 'Unauthorized Tutor',
        specialty: 'Test',
        area: 'Q2',
        bio: 'Should fail.',
      }),
    });
    assert.equal(unauthPartnerRes.status, 401);

    const addPartnerRes = await fetch(`${srv.baseUrl}/api/partners`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        tutorName: 'Cô Minh Anh',
        specialty: 'Toán tư duy',
        area: 'Quận 2',
        bio: 'Nhẹ nhàng, kiên nhẫn.',
        drinkType: 'peach_tea',
        zaloUrl: '0908887766',
        kakaoUrl: 'minhanh_tutor',
      }),
    });
    assert.equal(addPartnerRes.status, 201);
    const partnerJson = (await addPartnerRes.json()) as {
      item: { id: string; drinkType: string; zaloUrl: string; kakaoUrl: string };
    };
    assert.equal(partnerJson.item.drinkType, 'peach_tea');
    assert.equal(partnerJson.item.zaloUrl, 'https://zalo.me/84908887766');
    assert.equal(partnerJson.item.kakaoUrl, 'minhanh_tutor');

    const delPartnerRes = await fetch(`${srv.baseUrl}/api/partners/${partnerJson.item.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(delPartnerRes.status, 200);

    // 8. Student Fish Pond validation & owner-only CRUD
    const invalidFish = validateStudentFishPayload({
      studentName: '',
      fishSpecies: 'koi',
      program: 'oxford-phonics',
      kaylaNote: 'Hi',
    });
    assert.equal(invalidFish.valid, false);

    const validFish = validateStudentFishPayload({
      studentName: 'Bé Mochi',
      age: '5 tuổi',
      fishSpecies: 'clownfish',
      program: 'oxford-phonics',
      studyPeriod: '09/2025 – 06/2026',
      schoolName: 'BIS',
      experienceHighlight: 'Con rất thích học qua thẻ tranh và trò chơi ghép vần.',
      kaylaNote: 'Mochi tiến bộ nhanh, phát âm âm cuối rất rõ!',
    });
    assert.equal(validFish.valid, true);

    const emptyStudents = (await (await fetch(`${srv.baseUrl}/api/students`)).json()) as {
      items: unknown[];
    };
    assert.equal(emptyStudents.items.length, 0);

    const unauthStudentPost = await fetch(`${srv.baseUrl}/api/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Bé Unauthorized',
        fishSpecies: 'koi',
        program: 'oxford-phonics',
        kaylaNote: 'Should not succeed without owner auth.',
      }),
    });
    assert.equal(unauthStudentPost.status, 401);

    const addStudentRes = await fetch(`${srv.baseUrl}/api/students`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentName: 'Bé Mochi',
        age: '5 tuổi',
        fishSpecies: 'clownfish',
        program: 'oxford-phonics',
        studyPeriod: '09/2025 – 06/2026',
        schoolName: 'BIS',
        experienceHighlight: 'Con rất thích học qua thẻ tranh và trò chơi ghép vần.',
        kaylaNote: 'Mochi tiến bộ nhanh, phát âm âm cuối rất rõ!',
      }),
    });
    assert.equal(addStudentRes.status, 201);
    const addedStudent = (await addStudentRes.json()) as {
      item: { id: string; fishSpecies: string; studentName: string };
    };
    assert.equal(addedStudent.item.fishSpecies, 'clownfish');
    assert.equal(addedStudent.item.studentName, 'Bé Mochi');

    const listedStudents = (await (await fetch(`${srv.baseUrl}/api/students`)).json()) as {
      items: Array<{ id: string }>;
    };
    assert.equal(listedStudents.items.length, 1);

    const unauthStudentDel = await fetch(`${srv.baseUrl}/api/students/${addedStudent.item.id}`, {
      method: 'DELETE',
    });
    assert.equal(unauthStudentDel.status, 401);

    const delStudentRes = await fetch(`${srv.baseUrl}/api/students/${addedStudent.item.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(delStudentRes.status, 200);
  } finally {
    if (prevToken === undefined) {
      delete process.env.ADMIN_ACCESS_TOKEN;
    } else {
      process.env.ADMIN_ACCESS_TOKEN = prevToken;
    }
    await srv.close();
  }
});
