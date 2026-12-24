import { OXFORD_PHONICS_CURRICULUM, OXFORD_PHONICS_ISBNS } from './oxfordPhonicsCurriculum.ts';
import { GREAT_WRITING_VI } from './greatWritingLocaleViEn.ts';
import { NGL_GREAT_WRITING_OFFICIAL_BOOKS } from './greatWritingOfficial.ts';
import {
  GREAT_WRITING_ORDER_URL,
  NGL_SPARK_URL,
  RAZ_KIDS_LEVEL_SPECS,
  RAZ_KIDS_OFFICIAL_URL,
  RAZ_KIDS_ORDER_URL,
} from './razKidsCurriculum.ts';
import type {
  BookLesson,
  BookLevel,
  BookLibraryCatalog,
  BookSeries,
  BookUnit,
} from '../utils/bookLibrary.ts';

function splitFocusTokens(rawFocus: string): string[] {
  return rawFocus
    .split(/[,·;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const OXFORD_PHONICS_SET_ORDER_URL = 'https://s.shopee.vn/5VXoT6VMWk';

export const OXFORD_PRACTICE_WORKBOOK_LINKS: Record<
  1 | 2 | 3 | 4 | 5,
  { title: string; url: string; note?: string }
> = {
  1: {
    title: 'Oxford Phonics World 1',
    url: 'https://s.shopee.vn/7KzSeaw801',
  },
  2: {
    title: 'Oxford Phonics World 2',
    url: 'https://s.shopee.vn/6VQLfAZmq1',
  },
  3: {
    title: 'Oxford Phonics World 3',
    url: 'https://s.shopee.vn/907gdo7OEs',
  },
  4: {
    title: 'Oxford Phonics World 4',
    url: 'https://s.shopee.vn/20xwJ30cSE',
    note: 'Chọn cấp độ 4',
  },
  5: {
    title: 'Oxford Phonics World 5',
    url: 'https://s.shopee.vn/20xwJ30cSE',
    note: 'Chọn cấp độ 5',
  },
};

/**
 * Generates the initial persistent Book Library catalog:
 * 1) Oxford Phonics World — Unified Student Book + Workbook sets (Levels 1-5, 40 units)
 * 2) Great Writing 5th Edition by National Geographic Learning (Levels F-5, 53 units)
 *
 * All entries use real, verified ISBN cover routes (/api/oup-cover/:isbn and /api/ngl-cover/:isbn).
 */
export function buildDefaultBookLibraryCatalog(
  nowIso = new Date().toISOString()
): BookLibraryCatalog {
  const series: BookSeries[] = [
    {
      id: 'series-oxford-phonics',
      title: 'Oxford Phonics World (Student Book + Workbook)',
      subtitle: 'Bộ giáo trình Phonics chuẩn quốc tế 5 cấp độ · Học bài bản theo chu trình 3 bước',
      publisher: 'Oxford University Press',
      description:
        'Mỗi cấp độ bao gồm trọn bộ Student Book + Workbook đồng bộ từ Level 1 đến Level 5, giúp trẻ 3.5–10 tuổi làm chủ hệ thống âm vị, ghép vần CVC, nguyên âm dài, phụ âm ghép và tự tin đọc truyện ngắn. Lớp học vận hành theo chu trình rõ ràng: Student Book trên lớp · Workbook đúc kết cuối buổi · Homework ôn từ vựng & luyện viết (kiểm tra đầu giờ buổi sau).',
      category: 'Phonics & Early Reading',
      subject: 'Phonics',
      age_group_summary: '3.5 – 10 tuổi (ages 3.5–10)',
      cover_image_url: `/api/oup-cover/${OXFORD_PHONICS_ISBNS[1].studentBook}`,
      accent_color_hex: '#4E7B4C',
      sort_order: 1,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: 'series-great-writing',
      title: 'Great Writing (Fifth Edition)',
      subtitle: 'Học viện Viết Học thuật 6 cấp độ · Kèm nền tảng bài tập online Spark',
      publisher: 'National Geographic Learning',
      description:
        'Bộ giáo trình viết học thuật 6 cấp độ từ National Geographic Learning dành cho học sinh từ 8 tuổi trở lên: xây dựng nền tảng câu chuẩn xác, phát triển đoạn văn mạch lạc, bài luận phân tích và tiểu luận nghiên cứu. Đi kèm nền tảng làm bài tập online tương tác Spark.',
      category: 'Academic Writing',
      subject: 'Writing & Grammar',
      age_group_summary: '8+ tuổi (ages 8+)',
      cover_image_url: '/api/ngl-cover/9780357020814',
      accent_color_hex: '#274B6E',
      sort_order: 2,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: 'series-raz-kids',
      title: 'Oxford Reading Tree · Read & Play',
      subtitle: 'Lộ trình đọc kinh điển (Stage 1+ → Stage 9) · Luôn trả lời câu hỏi sau khi đọc',
      publisher: 'Oxford University Press',
      description:
        'Chương trình Read & Play đồng bộ theo bộ truyện Oxford Reading Tree nổi tiếng (Biff, Chip, Kipper & Floppy) từ Stage 1+ đến Stage 9. Kế hoạch đọc 1:1 cùng cô Kayla giúp bé rèn ghép âm trong ngữ cảnh, sight words, ngữ điệu tự nhiên và LUÔN trả lời câu hỏi đọc hiểu sau khi đọc xong mỗi câu chuyện.',
      category: 'Read & Play',
      subject: 'Reading & Speaking',
      age_group_summary: '3.5 – 10+ tuổi (ages 3.5–10+)',
      cover_image_url: '/assets/razkids/level-aa.jpg',
      accent_color_hex: '#3D7A4F',
      sort_order: 3,
      created_at: nowIso,
      updated_at: nowIso,
    },
  ];

  const levels: BookLevel[] = [];
  const units: BookUnit[] = [];
  const lessons: BookLesson[] = [];

  // 1. Migrate Oxford Phonics World as unified Student Book + Workbook sets (Levels 1-5)
  const oxfordVi = OXFORD_PHONICS_CURRICULUM.vi.levels;
  oxfordVi.forEach((oxLvl, idx) => {
    const levelId = oxLvl.id;
    const isbnPair = OXFORD_PHONICS_ISBNS[oxLvl.levelNumber];
    const studentCoverUrl =
      oxLvl.studentCoverAssetUrl || `/api/oup-cover/${isbnPair.studentBook}`;
    const workbookCoverUrl =
      oxLvl.workbookCoverAssetUrl || `/api/oup-cover/${isbnPair.workbook}`;
    const practiceMeta = OXFORD_PRACTICE_WORKBOOK_LINKS[oxLvl.levelNumber];
    const perUnitLessons = Math.max(
      2,
      Math.round(oxLvl.estimatedSessions / Math.max(1, oxLvl.units.length))
    );

    levels.push({
      id: levelId,
      book_series_id: 'series-oxford-phonics',
      level_number: oxLvl.levelNumber,
      level_code: `${oxLvl.levelNumber}`,
      level_name: `${oxLvl.levelName} · Student Book + Workbook`,
      subtitle: oxLvl.themeTitle,
      age_group: oxLvl.ageRange,
      description: `${oxLvl.description} Mỗi bài học sử dụng trọn bộ Student Book trên lớp, Workbook đúc kết ngay sau giờ học và bài tập về nhà luyện viết – ghi nhớ từ vựng (kiểm tra đầu giờ buổi tiếp theo).`,
      prerequisites: oxLvl.prerequisites,
      learning_objectives: [...oxLvl.mainPhonicsTopics],
      expected_outcomes: [...oxLvl.expectedOutcomes],
      cover_image_url: studentCoverUrl,
      companion_cover_url: workbookCoverUrl,
      sample_pages: [workbookCoverUrl],
      isbn: `${isbnPair.studentBook} / ${isbnPair.workbook}`,
      order_set_url: OXFORD_PHONICS_SET_ORDER_URL,
      practice_workbook_url: practiceMeta.url,
      practice_workbook_title: practiceMeta.title,
      practice_workbook_note: practiceMeta.note,
      accent_color_hex: oxLvl.colors.primaryHex,
      soft_tint_hex: oxLvl.colors.softTintHex,
      linked_plan_id: oxLvl.linkedPlanId,
      sort_order: idx + 1,
    });

    oxLvl.units.forEach((u) => {
      const unitId = `${levelId}-unit-${u.unitNumber}`;
      const tokens = splitFocusTokens(u.focus);

      units.push({
        id: unitId,
        book_level_id: levelId,
        unit_number: u.unitNumber,
        unit_title: u.title,
        description: `${oxLvl.studentBook.roleSummary} (${u.focus})`,
        learning_objectives: [
          `Student Book: Học trên lớp — nhận diện và phát âm chuẩn trọng tâm ${u.title}`,
          `Workbook: Đúc kết cuối buổi để cô kiểm tra độ hiểu bài của bé (${oxLvl.workbook.keyFocusPoints[0] || oxLvl.themeTitle})`,
          'Homework: Ôn từ vựng & luyện viết tại nhà, buổi hôm sau cô kiểm tra từ vựng đầu giờ',
        ],
        vocabulary_concepts: tokens,
        skills_focus: [
          ...oxLvl.studentBook.keyFocusPoints.slice(0, 2),
          oxLvl.workbook.keyFocusPoints[0] || 'Workbook consolidation',
        ],
        activities: [
          `Student Book (Trên lớp): ${oxLvl.studentBook.practiceFormat}`,
          `Workbook (Đúc kết sau bài): ${oxLvl.workbook.practiceFormat}`,
          `Homework (Ở nhà): Luyện viết bổ trợ và ghi nhớ từ vựng (${tokens.slice(0, 4).join(', ')}) — kiểm tra đầu giờ buổi sau.`,
        ],
        expected_outcomes: [
          `Bé đọc và nhận biết tự tin các từ mục tiêu: ${u.focus}`,
          oxLvl.expectedOutcomes[(u.unitNumber - 1) % oxLvl.expectedOutcomes.length],
        ],
        recommended_lesson_count: perUnitLessons,
        estimated_duration_minutes: perUnitLessons * 60,
        sample_pages: [],
      });

      lessons.push({
        id: `${unitId}-lesson-1`,
        unit_id: unitId,
        lesson_number: 1,
        lesson_title: `${u.title} · Học trên lớp (Student Book)`,
        learning_content: `Làm quen trực quan với ${u.title}, nghe phát âm chuẩn 1:1 và tương tác cùng thẻ từ: ${u.focus}.`,
        learning_outcomes: [`Bật đúng âm mục tiêu của ${u.title}`],
        lesson_type: 'lesson',
      });
      lessons.push({
        id: `${unitId}-lesson-2`,
        unit_id: unitId,
        lesson_number: 2,
        lesson_title: `${u.title} · Đúc kết kiểm tra hiểu bài (Workbook)`,
        learning_content: `Ngay sau khi học xong trên lớp, cô cùng bé hoàn thiện Workbook để kiểm tra độ chắc bài và sửa lỗi kịp thời. ${oxLvl.workbook.practiceFormat}.`,
        learning_outcomes: [`Hiểu chắc và vận dụng được các từ: ${tokens.slice(0, 4).join(', ')}`],
        lesson_type: 'review',
      });
      lessons.push({
        id: `${unitId}-lesson-3`,
        unit_id: unitId,
        lesson_number: 3,
        lesson_title: `${u.title} · Homework & Kiểm tra từ vựng đầu giờ sau`,
        learning_content: `Bé luyện viết bổ trợ và ghi nhớ từ vựng tại nhà (${u.focus}). Buổi học hôm sau cô đều kiểm tra từ vựng đầu giờ để đảm bảo ghi nhớ lâu dài.`,
        learning_outcomes: [`Ghi nhớ và phản xạ nhanh từ vựng của ${u.title}`],
        lesson_type: 'assessment',
      });
    });
  });

  // 2. Migrate Great Writing 5th Ed. (Foundations + Levels 1-5)
  NGL_GREAT_WRITING_OFFICIAL_BOOKS.forEach((off, idx) => {
    const kayla = GREAT_WRITING_VI.levels[off.id];
    const levelId = off.id;
    const avgSessions = Math.round((kayla.estimatedMinSessions + kayla.estimatedMaxSessions) / 2);
    const perUnitLessons = Math.max(
      2,
      Math.round(avgSessions / Math.max(1, off.officialUnits.length))
    );

    levels.push({
      id: levelId,
      book_series_id: 'series-great-writing',
      level_number: idx,
      level_code: off.levelCode,
      level_name: off.officialBookTitle,
      subtitle: off.officialSubtitle,
      age_group: '8+ tuổi (ages 8+)',
      description: `${kayla.shortFocus} ${kayla.suitableFor}`,
      prerequisites: kayla.readinessRequirements,
      learning_objectives: [...kayla.mainSkills],
      expected_outcomes: [...kayla.expectedOutcomes],
      cover_image_url: off.coverImagePath,
      sample_pages: [],
      isbn: off.isbn13,
      order_set_url: GREAT_WRITING_ORDER_URL,
      order_label: 'Đặt sách Great Writing (Shopee)',
      companion_platform_url: NGL_SPARK_URL,
      companion_platform_label: 'Nền tảng online Spark',
      companion_platform_note:
        'Làm bài tập online tương tác, xem video/audio đi kèm và theo dõi tiến độ từng Unit trên Spark (National Geographic Learning).',
      accent_color_hex: off.primaryColorHex,
      soft_tint_hex: off.softTintHex,
      linked_plan_id: 'great-writing-assessment',
      sort_order: idx + 1,
    });

    off.officialUnits.forEach((offUnit, uIdx) => {
      const kaylaUnit = kayla.units[uIdx];
      const unitId = `${levelId}-unit-${offUnit.unitNumber}`;
      units.push({
        id: unitId,
        book_level_id: levelId,
        unit_number: offUnit.unitNumber,
        unit_title: offUnit.officialTitle,
        description: kaylaUnit?.keyFocus || offUnit.officialTitle,
        learning_objectives: [
          kaylaUnit?.keyFocus || `Master Unit ${offUnit.unitNumber}: ${offUnit.officialTitle}`,
        ],
        vocabulary_concepts: [
          offUnit.officialTitle,
          ...(kaylaUnit?.skillsDeveloped ?? []),
        ],
        skills_focus: kaylaUnit ? [...kaylaUnit.skillsDeveloped] : [...kayla.mainSkills.slice(0, 2)],
        activities: kaylaUnit
          ? [
              kaylaUnit.kaylaActivity,
              `Bài viết gợi ý: ${kaylaUnit.exampleAssignment}`,
            ]
          : [],
        expected_outcomes: [
          kaylaUnit?.exampleAssignment
            ? `Hoàn thành bài viết thực hành: ${kaylaUnit.exampleAssignment}`
            : kayla.expectedOutcomes[0],
        ],
        recommended_lesson_count: perUnitLessons,
        estimated_duration_minutes: perUnitLessons * kayla.sessionMinutes,
        sample_pages: [],
      });

      lessons.push({
        id: `${unitId}-lesson-1`,
        unit_id: unitId,
        lesson_number: 1,
        lesson_title: `${offUnit.officialTitle} · Phân tích mẫu & Ngữ pháp cốt lõi`,
        learning_content: kaylaUnit?.keyFocus || offUnit.officialTitle,
        learning_outcomes: kaylaUnit?.skillsDeveloped.slice(0, 2) ?? [],
        lesson_type: 'lesson',
      });
      lessons.push({
        id: `${unitId}-lesson-2`,
        unit_id: unitId,
        lesson_number: 2,
        lesson_title: `${offUnit.officialTitle} · Thực hành viết & Biên tập 1:1`,
        learning_content: `${kaylaUnit?.kaylaActivity || ''} · Bài tập: ${kaylaUnit?.exampleAssignment || ''}`.trim(),
        learning_outcomes: [
          `Viết hoàn chỉnh bài "${kaylaUnit?.exampleAssignment || offUnit.officialTitle}"`,
        ],
        lesson_type: 'lesson',
      });
    });
  });

  // 3. Standardized Read & Play · Oxford Reading Tree Series (Stage 1+ -> Stage 9)
  RAZ_KIDS_LEVEL_SPECS.forEach((rk, idx) => {
    levels.push({
      id: rk.id,
      book_series_id: 'series-raz-kids',
      level_number: rk.levelNumber,
      level_code: rk.levelCode,
      level_name: rk.levelName,
      subtitle: rk.subtitle,
      age_group: rk.ageRange,
      description: `${rk.description} (${rk.wordsPerBook} · ${rk.lexileRange} · Ghép trình độ: ${rk.pairedPhonics}).`,
      prerequisites: rk.prerequisites,
      learning_objectives: [...rk.learningObjectives],
      expected_outcomes: [...rk.expectedOutcomes],
      cover_image_url: rk.coverImageUrl,
      sample_pages: [],
      isbn: `ORT-${rk.levelCode.replace(/[^A-Z0-9]/gi, '').toUpperCase()}`,
      order_set_url: RAZ_KIDS_ORDER_URL,
      order_label: 'Order Oxford Reading Tree',
      companion_platform_url: RAZ_KIDS_OFFICIAL_URL,
      companion_platform_label: 'Oxford Owl (Official)',
      companion_platform_note:
        'Kết hợp sách giấy Oxford Reading Tree (Biff, Chip, Kipper & Floppy) cùng tài nguyên đọc trên Oxford Owl — luôn trả lời câu hỏi sau khi đọc.',
      accent_color_hex: rk.accentColorHex,
      soft_tint_hex: rk.softTintHex,
      linked_plan_id: 'read-and-play',
      sort_order: idx + 1,
    });

    rk.units.forEach((u) => {
      const unitId = `${rk.id}-unit-${u.unitNumber}`;
      units.push({
        id: unitId,
        book_level_id: rk.id,
        unit_number: u.unitNumber,
        unit_title: u.title,
        description: `${u.readFocus} Sau khi đọc luôn kèm câu hỏi đọc hiểu & hoạt động tương tác: ${u.playFromStory}`,
        learning_objectives: [
          `Read: ${u.readFocus}`,
          'Q&A (Bắt buộc): Luôn trả lời câu hỏi đọc hiểu sau khi đọc (Who / What / Where / Why & suy luận)',
          `Retell & Play: ${u.playFromStory}`,
        ],
        vocabulary_concepts: [...u.vocabTokens],
        skills_focus: ['Ghép âm Phonics trong ngữ cảnh', 'Luôn trả lời câu hỏi sau khi đọc', 'Ngữ điệu & kể lại truyện'],
        activities: [
          `Read (ORT 1:1): ${u.readFocus}`,
          `Q&A & Play sau khi đọc: ${u.playFromStory}`,
        ],
        expected_outcomes: [
          `Hiểu cốt truyện & dùng tự nhiên từ vựng: ${u.vocabTokens.slice(0, 4).join(', ')}`,
        ],
        recommended_lesson_count: u.sessions,
        estimated_duration_minutes: u.sessions * u.minutesPerSession,
        sample_pages: [],
      });

      lessons.push({
        id: `${unitId}-lesson-1`,
        unit_id: unitId,
        lesson_number: 1,
        lesson_title: `${u.title} · Read & Decode (ORT)`,
        learning_content: u.readFocus,
        learning_outcomes: ['Đọc trôi chảy cốt truyện & từ khóa chính'],
        lesson_type: 'lesson',
      });
      lessons.push({
        id: `${unitId}-lesson-2`,
        unit_id: unitId,
        lesson_number: 2,
        lesson_title: `${u.title} · Hỏi – đáp đọc hiểu sau khi đọc (Q&A)`,
        learning_content: u.playFromStory,
        learning_outcomes: ['Hiểu sâu nội dung qua trả lời câu hỏi & kể lại mạch lạc'],
        lesson_type: 'review',
      });
    });
  });

  return {
    version: 2,
    updated_at: nowIso,
    series,
    levels,
    units,
    lessons,
  };
}
