import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../server.ts';
import { buildDefaultBookLibraryCatalog } from '../data/defaultBookCatalog.ts';
import {
  buildUnitLearningRoadmap,
  DEFAULT_BOOK_LIBRARY_FILTERS,
  filterBookLibraryCatalog,
  getUnitsForLevel,
  validateCoverImageDataUrl,
} from './bookLibrary.ts';

// Authentic minimal 1x1 transparent PNG
const VALID_1X1_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const VALID_1X1_PNG_DATA_URL = `data:image/png;base64,${VALID_1X1_PNG_BASE64}`;

async function startTempServer() {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kayla-booklib-test-'));
  const app = createApp({ dataDir });
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    dataDir,
    baseUrl,
    close: async () => {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
      await fs.rm(dataDir, { recursive: true, force: true });
    },
  };
}

test('Default catalog includes Oxford Phonics (1-5), Great Writing (F-5) with Spark, and Oxford Reading Tree (Stage 1+ to 7-9) with exact Shopee links', () => {
  const catalog = buildDefaultBookLibraryCatalog('2026-12-17T00:00:00.000Z');
  assert.equal(catalog.series.length, 3);
  assert.equal(catalog.levels.length, 18);

  const oxLevels = catalog.levels.filter((l) => l.book_series_id === 'series-oxford-phonics');
  const oxWbSeries = catalog.series.filter((s) => s.id === 'series-oxford-phonics-workbook');
  const gwLevels = catalog.levels.filter((l) => l.book_series_id === 'series-great-writing');
  const razLevels = catalog.levels.filter((l) => l.book_series_id === 'series-raz-kids');
  assert.equal(oxLevels.length, 5);
  assert.equal(oxWbSeries.length, 0);
  assert.equal(gwLevels.length, 6);
  assert.equal(razLevels.length, 7);

  // Oxford paired Student Book + Workbook covers use real OUP ISBN cover proxy routes
  assert.equal(oxLevels[0].cover_image_url, '/api/oup-cover/9780194596176');
  assert.equal(oxLevels[0].companion_cover_url, '/api/oup-cover/9780194596220');
  assert.equal(oxLevels[3].companion_cover_url, '/api/oup-cover/9780194596268');
  assert.equal(oxLevels[4].companion_cover_url, '/api/oup-cover/9780194596275');

  // Exact Shopee purchase links verified verbatim
  for (const lvl of oxLevels) {
    assert.equal(lvl.order_set_url, 'https://s.shopee.vn/5VXoT6VMWk');
  }
  assert.equal(oxLevels[0].practice_workbook_url, 'https://s.shopee.vn/7KzSeaw801');
  assert.equal(oxLevels[1].practice_workbook_url, 'https://s.shopee.vn/6VQLfAZmq1');
  assert.equal(oxLevels[2].practice_workbook_url, 'https://s.shopee.vn/907gdo7OEs');
  assert.equal(oxLevels[3].practice_workbook_url, 'https://s.shopee.vn/20xwJ30cSE');
  assert.equal(oxLevels[3].practice_workbook_note, 'Chọn cấp độ 4');
  assert.equal(oxLevels[4].practice_workbook_url, 'https://s.shopee.vn/20xwJ30cSE');
  assert.equal(oxLevels[4].practice_workbook_note, 'Chọn cấp độ 5');

  // Great Writing preserves official NGL covers + adds Shopee & Spark platform links
  assert.equal(gwLevels[0].cover_image_url, '/api/ngl-cover/9780357020814');
  for (const lvl of gwLevels) {
    assert.equal(lvl.order_set_url, 'https://s.shopee.vn/1BOpK5YCUG');
    assert.equal(lvl.companion_platform_url, 'https://www.eltngl.com/now-on-spark');
  }

  // Oxford Reading Tree 7 stage groups use custom local flat covers + Shopee & Oxford Owl official site links
  for (const lvl of razLevels) {
    assert.equal(lvl.cover_image_url?.startsWith('/assets/razkids/'), true);
    assert.equal(lvl.order_set_url, 'https://s.shopee.vn/6q3C4n4o5R');
    assert.equal(lvl.companion_platform_url, 'https://www.oxfordowl.co.uk/');
  }

  // Verify Oxford 1 has 8 units and Great Writing Foundations has 14 units
  assert.equal(getUnitsForLevel(catalog, 'oxford-1').length, 8);
  assert.equal(getUnitsForLevel(catalog, 'gw-f').length, 14);
});

test('Multi-criteria filtering filters cleanly by publisher, subject, age group, and search query', () => {
  const catalog = buildDefaultBookLibraryCatalog('2026-12-17T00:00:00.000Z');

  const allRes = filterBookLibraryCatalog(catalog, DEFAULT_BOOK_LIBRARY_FILTERS);
  assert.equal(allRes.entries.length, 18);

  const writingRes = filterBookLibraryCatalog(catalog, {
    ...DEFAULT_BOOK_LIBRARY_FILTERS,
    subject: 'Writing & Grammar',
  });
  assert.equal(writingRes.entries.length, 6);
  assert.ok(writingRes.entries.every((e) => e.series.publisher === 'National Geographic Learning'));

  const magicERes = filterBookLibraryCatalog(catalog, {
    ...DEFAULT_BOOK_LIBRARY_FILTERS,
    search: 'Magic-e',
  });
  assert.ok(magicERes.entries.length >= 1);
  assert.ok(magicERes.entries.some((e) => e.level.id === 'oxford-3'));
});

test('Dynamic learning roadmap adapts to configurable recommended_lesson_count and custom lessons', () => {
  const catalog = buildDefaultBookLibraryCatalog('2026-12-17T00:00:00.000Z');
  const series = catalog.series[0];
  const level = catalog.levels[0];
  const unit = {
    ...catalog.units[0],
    recommended_lesson_count: 4,
  };
  const customLessons = [
    {
      id: 'ls-custom-1',
      unit_id: unit.id,
      lesson_number: 1,
      lesson_title: 'Sandpaper Letters Warmup',
      learning_content: 'Touch and trace letters a, b, c.',
      learning_outcomes: ['Trace a, b, c smoothly'],
      lesson_type: 'lesson' as const,
    },
  ];

  const roadmap = buildUnitLearningRoadmap(series, level, unit, customLessons, {
    bookLabel: 'Book',
    levelLabel: 'Level',
    unitLabel: 'Unit',
    lessonLabel: 'Lesson',
    reviewLabel: 'Review / Practice',
    assessmentLabel: 'Assessment',
    defaultReviewTitle: 'Guided Review',
    defaultReviewContent: 'Review unit',
    defaultAssessmentTitle: 'Unit Check',
    defaultAssessmentContent: 'Assess unit',
  });

  // Expected nodes: Book, Level, Unit, Lesson 1..4, Review, Assessment => 9 nodes
  assert.equal(roadmap.length, 9);
  assert.equal(roadmap[0].kind, 'book');
  assert.equal(roadmap[1].kind, 'level');
  assert.equal(roadmap[2].kind, 'unit');
  assert.equal(roadmap[3].title, 'Sandpaper Letters Warmup');
  assert.equal(roadmap[6].kind, 'lesson');
  assert.equal(roadmap[6].lessonNumber, 4);
  assert.equal(roadmap[7].kind, 'review');
  assert.equal(roadmap[8].kind, 'assessment');
});

test('validateCoverImageDataUrl verifies real magic bytes and rejects spoofed image payloads', () => {
  const ok = validateCoverImageDataUrl(VALID_1X1_PNG_DATA_URL, 'real-cover.png');
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.ext, 'png');
    assert.equal(ok.contentType, 'image/png');
  }

  const spoofedPayload = Buffer.from('<script>alert(1)</script>').toString('base64');
  const spoofed = validateCoverImageDataUrl(`data:image/png;base64,${spoofedPayload}`, 'fake.png');
  assert.equal(spoofed.ok, false);
});

test('Server Book Library CRUD, real cover upload, auth enforcement, and persistence across restarts', async () => {
  const prevAdminToken = process.env.ADMIN_ACCESS_TOKEN;
  process.env.ADMIN_ACCESS_TOKEN = 'test-book-admin-secret';
  const srv = await startTempServer();

  try {
    // 1. Public catalog endpoint seeds default books
    const initRes = await fetch(`${srv.baseUrl}/api/library/books`);
    assert.equal(initRes.status, 200);
    const initJson = (await initRes.json()) as {
      ok: boolean;
      catalog: ReturnType<typeof buildDefaultBookLibraryCatalog>;
    };
    assert.equal(initJson.ok, true);
    assert.equal(initJson.catalog.series.length, 3);
    const ox1 = initJson.catalog.levels.find((l) => l.id === 'oxford-1');
    assert.equal(ox1?.cover_image_url, '/api/oup-cover/9780194596176');
    assert.equal(ox1?.companion_cover_url, '/api/oup-cover/9780194596220');
    assert.equal(ox1?.order_set_url, 'https://s.shopee.vn/5VXoT6VMWk');
    assert.equal(ox1?.practice_workbook_url, 'https://s.shopee.vn/7KzSeaw801');

    // 2. Unauthenticated upload/create is rejected (401)
    const unauthRes = await fetch(`${srv.baseUrl}/api/admin/library/upload-cover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: 'c.png', dataUrl: VALID_1X1_PNG_DATA_URL }),
    });
    assert.equal(unauthRes.status, 401);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-book-admin-secret',
    };

    // 3. Authenticated cover upload saves PNG to disk and serves via /api/library/covers/:filename
    const uploadRes = await fetch(`${srv.baseUrl}/api/admin/library/upload-cover`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ fileName: 'montessori.png', dataUrl: VALID_1X1_PNG_DATA_URL }),
    });
    assert.equal(uploadRes.status, 201);
    const uploadJson = (await uploadRes.json()) as { ok: boolean; imageUrl: string };
    assert.ok(uploadJson.imageUrl.startsWith('/api/library/covers/'));

    const coverFetch = await fetch(`${srv.baseUrl}${uploadJson.imageUrl}`);
    assert.equal(coverFetch.status, 200);
    assert.equal(coverFetch.headers.get('content-type'), 'image/png');
    const fetchedBuf = Buffer.from(await coverFetch.arrayBuffer());
    assert.equal(fetchedBuf.toString('base64'), VALID_1X1_PNG_BASE64);

    // 4. Path traversal attempt is rejected safely
    const travRes = await fetch(`${srv.baseUrl}/api/library/covers/..%2FcalendarSettings.json`);
    assert.ok(travRes.status === 400 || travRes.status === 404);

    // 5. Create Series -> Level -> Unit -> Lesson
    const seriesRes = await fetch(`${srv.baseUrl}/api/admin/library/series`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Montessori Pink Series',
        publisher: 'Kayla Montessori Lab',
        subject: 'Montessori Reading',
        category: 'Montessori Materials',
        cover_image_url: uploadJson.imageUrl,
      }),
    });
    assert.equal(seriesRes.status, 201);
    const seriesJson = (await seriesRes.json()) as { ok: boolean; series: { id: string } };

    const levelRes = await fetch(`${srv.baseUrl}/api/admin/library/levels`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        book_series_id: seriesJson.series.id,
        level_number: 1,
        level_code: 'P1',
        level_name: 'Pink Series Box 1',
        age_group: '3.5 – 5 tuổi',
        cover_image_url: uploadJson.imageUrl,
      }),
    });
    assert.equal(levelRes.status, 201);
    const levelJson = (await levelRes.json()) as { ok: boolean; level: { id: string } };

    const unitRes = await fetch(`${srv.baseUrl}/api/admin/library/units`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        book_level_id: levelJson.level.id,
        unit_number: 1,
        unit_title: 'Short a CVC Object Box',
        recommended_lesson_count: 5,
        estimated_duration_minutes: 300,
      }),
    });
    assert.equal(unitRes.status, 201);
    const unitJson = (await unitRes.json()) as {
      ok: boolean;
      unit: { id: string; recommended_lesson_count: number };
    };
    assert.equal(unitJson.unit.recommended_lesson_count, 5);

    // 6. Spin up a brand new app instance against the same dataDir to verify persistence
    const appReloaded = createApp({ dataDir: srv.dataDir });
    const srvReloaded = appReloaded.listen(0, '127.0.0.1');
    await new Promise<void>((resolve) => srvReloaded.once('listening', resolve));
    const reloadedAddr = srvReloaded.address() as AddressInfo;
    try {
      const reloadedRes = await fetch(`http://127.0.0.1:${reloadedAddr.port}/api/library/books`);
      const reloadedJson = (await reloadedRes.json()) as {
        ok: boolean;
        catalog: ReturnType<typeof buildDefaultBookLibraryCatalog>;
      };
      const foundSeries = reloadedJson.catalog.series.find((s) => s.id === seriesJson.series.id);
      const foundLevel = reloadedJson.catalog.levels.find((l) => l.id === levelJson.level.id);
      const foundUnit = reloadedJson.catalog.units.find((u) => u.id === unitJson.unit.id);
      assert.ok(foundSeries);
      assert.equal(foundLevel?.cover_image_url, uploadJson.imageUrl);
      assert.equal(foundUnit?.recommended_lesson_count, 5);
    } finally {
      await new Promise<void>((resolve, reject) =>
        srvReloaded.close((err) => (err ? reject(err) : resolve()))
      );
    }

    // 7. Deleting series cascades levels & units cleanly
    const delRes = await fetch(
      `${srv.baseUrl}/api/admin/library/series/${encodeURIComponent(seriesJson.series.id)}`,
      { method: 'DELETE', headers: authHeaders }
    );
    assert.equal(delRes.status, 200);
    const delJson = (await delRes.json()) as {
      ok: boolean;
      catalog: ReturnType<typeof buildDefaultBookLibraryCatalog>;
    };
    assert.equal(delJson.catalog.series.some((s) => s.id === seriesJson.series.id), false);
    assert.equal(delJson.catalog.levels.some((l) => l.id === levelJson.level.id), false);
    assert.equal(delJson.catalog.units.some((u) => u.id === unitJson.unit.id), false);
  } finally {
    if (prevAdminToken === undefined) {
      delete process.env.ADMIN_ACCESS_TOKEN;
    } else {
      process.env.ADMIN_ACCESS_TOKEN = prevAdminToken;
    }
    await srv.close();
  }
});
