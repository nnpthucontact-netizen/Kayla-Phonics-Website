import type { LangCode } from './translations';
import type { RoadmapStepLabels } from '../utils/bookLibrary';

export interface BookLibraryUiBundle {
  headerTitle: string;
  headerSubtitle: string;
  introEyebrow: string;
  introHeading: string;
  introBody: string;
  backToTown: string;
  backToLibrary: string;
  tabs: {
    library: string;
    phonicsRoadmap: string;
    writingTools: string;
  };
  filters: {
    searchPlaceholder: string;
    allSeries: string;
    allPublishers: string;
    allSubjects: string;
    allCategories: string;
    allAges: string;
    allLevels: string;
    resetFilters: string;
    showingCountSuffix: string;
  };
  card: {
    missingCoverTitle: string;
    missingCoverHint: string;
    unitsLabel: string;
    lessonsLabel: string;
    viewBookCta: string;
  };
  detail: {
    seriesLevelSwitcher: string;
    publisherLabel: string;
    subjectLabel: string;
    categoryLabel: string;
    ageGroupLabel: string;
    levelLabel: string;
    isbnLabel: string;
    overviewTitle: string;
    prerequisitesLabel: string;
    objectivesTitle: string;
    outcomesTitle: string;
    samplePagesTitle: string;
    unitsSectionTitle: string;
    unitObjectivesLabel: string;
    vocabularyLabel: string;
    skillsLabel: string;
    activitiesLabel: string;
    outcomesUnitLabel: string;
    recommendedLessonsLabel: string;
    estimatedDurationLabel: string;
    minutesUnit: string;
    sessionsUnit: string;
    roadmapTitle: string;
    roadmapSubtitle: string;
    bookTrialCta: string;
    missingCoverBanner: string;
  };
  oxfordRoutine: {
    title: string;
    subtitle: string;
    steps: Array<{ tag: string; title: string; desc: string }>;
  };
  greatWritingSpark: {
    eyebrow: string;
    title: string;
    subtitle: string;
    orderBtn: string;
    sparkBtn: string;
    features: Array<{ title: string; desc: string }>;
  };
  razKidsRoutine: {
    title: string;
    subtitle: string;
    orderBtn: string;
    websiteBtn: string;
    steps: Array<{ tag: string; title: string; desc: string }>;
    levelGuideTitle: string;
  };
  purchase: {
    orderSetShortLabel: string;
    orderSetFullLabel: string;
    orderSetNote: string;
    orderGreatWritingShort: string;
    orderGreatWritingFull: string;
    orderRazKidsShort: string;
    orderRazKidsFull: string;
    sparkShortLabel: string;
    razKidsSiteShortLabel: string;
    practiceShortPrefix: string;
    practiceSectionTitle: string;
    practiceSectionSubtitle: string;
    genericSectionTitle: string;
    genericSectionSubtitle: string;
    studentBookTag: string;
    workbookTag: string;
  };
  roadmapLabels: RoadmapStepLabels;
  admin: {
    openManagerBtn: string;
    panelTitle: string;
    panelSubtitle: string;
    signInPrompt: string;
    googleSignInBtn: string;
    tokenPlaceholder: string;
    tokenConnectBtn: string;
    signOutBtn: string;
    tabSeries: string;
    tabLevels: string;
    tabUnits: string;
    tabLessons: string;
    uploadCoverBtn: string;
    uploadSampleBtn: string;
    uploadingLabel: string;
    saveBtn: string;
    createBtn: string;
    cancelBtn: string;
    deleteBtn: string;
    confirmDeleteTitle: string;
    confirmDeleteBody: string;
  };
}

export const BOOK_LIBRARY_UI: Record<LangCode, BookLibraryUiBundle> = {
  vi: {
    headerTitle: 'Thư viện · Book Library',
    headerSubtitle:
      'Giáo trình chọn lọc, lộ trình từng Unit và gợi ý sách ôn tập tại nhà cùng cô Kayla',
    introEyebrow: 'Giáo trình chọn lọc · Đồng hành 1:1 cùng cô Kayla Phonics',
    introHeading: 'Chọn đúng giáo trình — Đi đúng nhịp phát triển của từng bé',
    introBody:
      'Mỗi bộ sách tại Kayla Phonics đều được tuyển chọn kỹ lưỡng từ các nhà xuất bản uy tín như Oxford University Press và National Geographic Learning. Phụ huynh có thể xem trực tiếp ảnh bìa, hiểu rõ mục tiêu từng Unit, số buổi học dự kiến cùng chu trình phối hợp giữa học trên lớp và ôn luyện tại nhà để tự tin đồng hành cùng con ngay từ những bước đầu.',
    backToTown: 'Quay về thị trấn',
    backToLibrary: 'Quay lại Thư viện',
    tabs: {
      library: 'Thư viện',
      phonicsRoadmap: 'Lộ trình Phonics',
      writingTools: 'Xếp lớp & Tính buổi',
    },
    filters: {
      searchPlaceholder: 'Tìm tên sách, nhà xuất bản, chủ đề Unit...',
      allSeries: 'Tất cả bộ sách',
      allPublishers: 'Tất cả nhà xuất bản',
      allSubjects: 'Tất cả môn học',
      allCategories: 'Tất cả chương trình',
      allAges: 'Mọi độ tuổi',
      allLevels: 'Mọi cấp độ',
      resetFilters: 'Đặt lại bộ lọc',
      showingCountSuffix: 'cuốn sách trong thư viện',
    },
    card: {
      missingCoverTitle: 'Chưa có ảnh bìa',
      missingCoverHint: 'Cần tải ảnh bìa thật trong Quản lý Thư viện',
      unitsLabel: 'Units',
      lessonsLabel: 'buổi gợi ý',
      viewBookCta: 'Xem chi tiết sách',
    },
    detail: {
      seriesLevelSwitcher: 'Các cấp độ trong bộ sách',
      publisherLabel: 'Nhà xuất bản',
      subjectLabel: 'Môn học',
      categoryLabel: 'Chương trình',
      ageGroupLabel: 'Độ tuổi phù hợp',
      levelLabel: 'Cấp độ',
      isbnLabel: 'ISBN-13',
      overviewTitle: 'Giới thiệu sách & Tổng quan cấp độ',
      prerequisitesLabel: 'Điều kiện làm quen',
      objectivesTitle: 'Mục tiêu học tập trọng tâm',
      outcomesTitle: 'Kết quả đầu ra mong đợi',
      samplePagesTitle: 'Trang mẫu / Hình minh họa bên trong',
      unitsSectionTitle: 'Danh sách bài học (Units) & Chi tiết lộ trình',
      unitObjectivesLabel: 'Mục tiêu bài học',
      vocabularyLabel: 'Từ vựng & Khái niệm trọng tâm',
      skillsLabel: 'Kỹ năng phát triển',
      activitiesLabel: 'Hoạt động thực hành & Montessori',
      outcomesUnitLabel: 'Kết quả đạt được sau Unit',
      recommendedLessonsLabel: 'Số buổi học gợi ý',
      estimatedDurationLabel: 'Tổng thời lượng ước tính',
      minutesUnit: 'phút',
      sessionsUnit: 'buổi',
      roadmapTitle: 'Lộ trình học tập tương tác của Unit đang chọn',
      roadmapSubtitle:
        'Nhấp vào từng chặng để xem nội dung bài học, ôn tập và đánh giá cuối Unit.',
      bookTrialCta: 'Đăng ký học thử / Tư vấn giáo trình này',
      missingCoverBanner:
        'Cuốn sách này chưa có ảnh bìa thật. Cô Kayla có thể tải ảnh bìa trực tiếp trong mục Quản lý Thư viện.',
    },
    oxfordRoutine: {
      title: 'Chu trình học 3 bước cùng Oxford Phonics World',
      subtitle:
        'Mỗi cấp độ đi kèm trọn bộ Student Book + Workbook, giúp bé hiểu chắc ngay trên lớp và nhớ lâu từ vựng về nhà.',
      steps: [
        {
          tag: 'Bước 1 · Trên lớp',
          title: 'Student Book',
          desc: 'Học trực tiếp trên lớp cùng cô: nghe – phát âm chuẩn, ghép vần trực quan và đọc câu chuyện ngắn.',
        },
        {
          tag: 'Bước 2 · Cuối buổi',
          title: 'Workbook',
          desc: 'Ngay sau khi học xong trên lớp, cô cùng bé đúc kết để kiểm tra xem bé đã hiểu chắc bài hay chưa.',
        },
        {
          tag: 'Bước 3 · Ở nhà',
          title: 'Homework & Luyện viết',
          desc: 'Ôn luyện viết và ghi nhớ từ vựng tại nhà; buổi học hôm sau cô đều kiểm tra từ vựng đầu giờ.',
        },
      ],
    },
    greatWritingSpark: {
      eyebrow: 'Nền tảng học trực tuyến đi kèm · National Geographic Learning',
      title: 'Great Writing kết hợp hệ sinh thái online Spark',
      subtitle:
        'Ngoài sách giấy 5th Edition, học sinh luyện tập bài bản trên Spark để củng cố ngữ pháp, viết có hướng dẫn và theo dõi tiến độ từng Unit.',
      orderBtn: 'Đặt sách Great Writing (Shopee)',
      sparkBtn: 'Khám phá nền tảng Spark',
      features: [
        {
          title: 'eBook & Bài tập tương tác',
          desc: 'Làm bài tập ngữ pháp – từ vựng trực tuyến ngay sau giờ học trên lớp.',
        },
        {
          title: 'Guided Writing từng bước',
          desc: 'Quy trình lập dàn ý, viết nháp, tự rà soát và nộp bài trực tiếp trên Spark.',
        },
        {
          title: 'Theo dõi tiến độ tự động',
          desc: 'Chấm điểm nhanh các phần thực hành để cô Kayla nắm rõ điểm mạnh – lỗi sai.',
        },
      ],
    },
    razKidsRoutine: {
      title: 'Lộ trình đọc Oxford Reading Tree 1:1 cùng cô Kayla (Luôn trả lời câu hỏi sau khi đọc)',
      subtitle:
        'Đọc các tập truyện Biff, Chip, Kipper & Floppy. Sau mỗi câu chuyện, bé luôn trả lời câu hỏi đọc hiểu để rèn sâu Phonics, từ vựng và tư duy kể lại.',
      orderBtn: 'Order sách Oxford Reading Tree (Shopee)',
      websiteBtn: 'Khám phá Oxford Owl (Official)',
      steps: [
        {
          tag: 'Bước 1 · Read',
          title: 'Ghép âm & Đọc truyện',
          desc: 'Đọc sách giấy Oxford Reading Tree đúng Stage cùng cô Kayla để rèn giải mã âm & ngữ điệu.',
        },
        {
          tag: 'Bước 2 · Q&A (Bắt buộc)',
          title: 'Luôn trả lời câu hỏi sau khi đọc',
          desc: 'Trả lời câu hỏi Who / What / Where / Why và suy luận để chắc chắn bé hiểu cốt truyện thật.',
        },
        {
          tag: 'Bước 3 · Play & Retell',
          title: 'Kể lại & Chơi theo truyện',
          desc: 'Xếp tranh trình tự, đóng vai lời thoại và ứng dụng từ vựng vừa học vào trò chơi sáng tạo.',
        },
      ],
      levelGuideTitle: 'Bảng lộ trình Oxford Reading Tree (Stage 1+ → Stage 9) & Số buổi',
    },
    purchase: {
      orderSetShortLabel: 'Đặt bộ 5 cấp độ (SB + WB)',
      orderSetFullLabel: 'Đặt trọn bộ 5 cấp độ · Student Book + Workbook',
      orderSetNote: 'Link đặt chung cho cả 5 level Oxford Phonics World (gồm Student Book + Workbook).',
      orderGreatWritingShort: 'Đặt sách Great Writing (Shopee)',
      orderGreatWritingFull: 'Đặt mua bộ sách Great Writing 5th Edition (Shopee)',
      orderRazKidsShort: 'Order Oxford Reading Tree',
      orderRazKidsFull: 'Order bộ sách Oxford Reading Tree theo Stage của bé (Shopee)',
      sparkShortLabel: 'Nền tảng online Spark',
      razKidsSiteShortLabel: 'Khám phá Oxford Owl (Official)',
      practiceShortPrefix: 'Luyện viết',
      practiceSectionTitle: 'Đặt mua bộ sách & Bài tập luyện viết bổ trợ tại nhà',
      practiceSectionSubtitle:
        'Ba mẹ có thể đặt bộ sách học chính (Student Book + Workbook) kèm vở luyện viết song song đúng cấp độ để bé ôn từ vựng mỗi ngày.',
      genericSectionTitle: 'Đặt mua sách & Nền tảng luyện tập online chính thức',
      genericSectionSubtitle:
        'Phụ huynh có thể đặt sách giấy đúng cấp độ qua Shopee và khai thác thêm tài nguyên luyện tập trực tuyến.',
      studentBookTag: 'Student Book',
      workbookTag: 'Workbook',
    },
    roadmapLabels: {
      bookLabel: 'Bộ sách',
      levelLabel: 'Cấp độ',
      unitLabel: 'Unit',
      lessonLabel: 'Bài',
      reviewLabel: 'Ôn tập / Thực hành',
      assessmentLabel: 'Đánh giá Unit',
      defaultReviewTitle: 'Ôn tập tổng hợp & Thực hành 1:1',
      defaultReviewContent:
        'Hệ thống hóa từ vựng, cấu trúc câu và thực hành trò chơi tương tác củng cố toàn bộ Unit.',
      defaultAssessmentTitle: 'Kiểm tra nhẹ nhàng & Đánh giá tiến bộ',
      defaultAssessmentContent:
        'Đánh giá khả năng phát âm, đọc hiểu hoặc viết độc lập trước khi bước sang Unit kế tiếp.',
    },
    admin: {
      openManagerBtn: '',
      panelTitle: 'Quản lý thư viện',
      panelSubtitle:
        'Cập nhật ảnh bìa, bộ sách, cấp độ, Unit và bài học.',
      signInPrompt:
        'Đăng nhập tài khoản Google của cô Kayla hoặc nhập mã truy cập.',
      googleSignInBtn: 'Đăng nhập bằng Google',
      tokenPlaceholder: 'Nhập mã truy cập...',
      tokenConnectBtn: 'Xác nhận',
      signOutBtn: 'Đăng xuất',
      tabSeries: '1. Bộ sách (Series)',
      tabLevels: '2. Cấp độ & Ảnh bìa',
      tabUnits: '3. Units & Số buổi',
      tabLessons: '4. Bài học (Lessons)',
      uploadCoverBtn: 'Tải ảnh bìa từ máy',
      uploadSampleBtn: 'Thêm trang mẫu (Sample Pages)',
      uploadingLabel: 'Đang tải ảnh lên...',
      saveBtn: 'Lưu thay đổi',
      createBtn: 'Thêm mới',
      cancelBtn: 'Hủy',
      deleteBtn: 'Xóa',
      confirmDeleteTitle: 'Xác nhận xóa mục học liệu',
      confirmDeleteBody:
        'Thao tác này sẽ xóa vĩnh viễn mục đã chọn cùng các dữ liệu con liên quan. Bạn có chắc muốn tiếp tục?',
    },
  },
  en: {
    headerTitle: 'Book Library',
    headerSubtitle:
      'Curated textbooks, unit-by-unit outcomes, and home practice guidance with Kayla',
    introEyebrow: 'Curated Curriculum · 1:1 Guidance by Kayla Phonics',
    introHeading: 'The Right Books, Taught at Your Child’s Natural Pace',
    introBody:
      'Every series in the Kayla Phonics library is thoughtfully selected from trusted publishers including Oxford University Press and National Geographic Learning. Parents can inspect covers, preview unit-level objectives and session pacing, and see exactly how classroom learning connects to home review.',
    backToTown: 'Back to Town',
    backToLibrary: 'Back to Book Library',
    tabs: {
      library: 'Library',
      phonicsRoadmap: 'Phonics Roadmap',
      writingTools: 'Placement & Pace',
    },
    filters: {
      searchPlaceholder: 'Search books, publishers, or unit topics...',
      allSeries: 'All Series',
      allPublishers: 'All Publishers',
      allSubjects: 'All Subjects',
      allCategories: 'All Categories',
      allAges: 'All Age Groups',
      allLevels: 'All Levels',
      resetFilters: 'Reset Filters',
      showingCountSuffix: 'books in library',
    },
    card: {
      missingCoverTitle: 'Cover Image Needed',
      missingCoverHint: 'Upload authentic cover in Library Admin',
      unitsLabel: 'Units',
      lessonsLabel: 'recommended lessons',
      viewBookCta: 'Explore Book Details',
    },
    detail: {
      seriesLevelSwitcher: 'Levels in this series',
      publisherLabel: 'Publisher',
      subjectLabel: 'Subject',
      categoryLabel: 'Category',
      ageGroupLabel: 'Age Group',
      levelLabel: 'Level',
      isbnLabel: 'ISBN-13',
      overviewTitle: 'Book Introduction & Level Overview',
      prerequisitesLabel: 'Readiness / Prerequisites',
      objectivesTitle: 'Core Learning Objectives',
      outcomesTitle: 'Expected Learning Outcomes',
      samplePagesTitle: 'Sample / Preview Pages',
      unitsSectionTitle: 'Units & Interactive Lesson Breakdown',
      unitObjectivesLabel: 'Unit Learning Objectives',
      vocabularyLabel: 'Vocabulary & Key Concepts',
      skillsLabel: 'Skills Developed',
      activitiesLabel: 'Practice & Montessori Activities',
      outcomesUnitLabel: 'Expected Unit Outcomes',
      recommendedLessonsLabel: 'Recommended Lessons',
      estimatedDurationLabel: 'Estimated Total Duration',
      minutesUnit: 'mins',
      sessionsUnit: 'lessons',
      roadmapTitle: 'Interactive Learning Roadmap for Selected Unit',
      roadmapSubtitle:
        'Click any milestone node to inspect lesson focus, practice review, and assessment goals.',
      bookTrialCta: 'Book Trial / Consult on This Book',
      missingCoverBanner:
        'This book does not have an uploaded cover image yet. Kayla can upload the authentic cover photo in Library Admin.',
    },
    oxfordRoutine: {
      title: '3-Step Oxford Phonics World Learning Cycle',
      subtitle:
        'Each level pairs Student Book + Workbook so children build clarity in class and lasting vocabulary memory at home.',
      steps: [
        {
          tag: 'Step 1 · In Class',
          title: 'Student Book',
          desc: 'Guided classroom learning with Kayla: pure phoneme sounds, blending practice, and visual mini-stories.',
        },
        {
          tag: 'Step 2 · Wrap-Up',
          title: 'Workbook',
          desc: 'Completed right after the lesson to consolidate key points and confirm your child truly understands.',
        },
        {
          tag: 'Step 3 · At Home',
          title: 'Homework & Writing',
          desc: 'Home writing practice and vocabulary review; Kayla checks vocabulary at the start of the next class.',
        },
      ],
    },
    greatWritingSpark: {
      eyebrow: 'Digital Learning Companion · National Geographic Learning',
      title: 'Great Writing Powered by the Spark Platform',
      subtitle:
        'Alongside the 5th Edition print textbook, Spark gives learners interactive online practice, step-by-step guided writing, and progress tracking.',
      orderBtn: 'Order Great Writing (Shopee)',
      sparkBtn: 'Explore Spark Platform',
      features: [
        {
          title: 'eBook & Interactive Practice',
          desc: 'Targeted online grammar and vocabulary exercises reinforce every unit after class.',
        },
        {
          title: 'Step-by-Step Guided Writing',
          desc: 'Structured brainstorming, drafting, and editing directly inside Spark.',
        },
        {
          title: 'Automated Progress Tracking',
          desc: 'Clear unit scores help Kayla pinpoint strengths and tailor 1:1 feedback.',
        },
      ],
    },
    razKidsRoutine: {
      title: 'Kayla’s 1:1 Oxford Reading Tree Plan (Q&A After Every Story)',
      subtitle:
        'Read classic Biff, Chip, Kipper & Floppy stories. After every book, learners always answer comprehension questions to build deep understanding and speaking confidence.',
      orderBtn: 'Order Oxford Reading Tree (Shopee)',
      websiteBtn: 'Explore Oxford Owl (Official)',
      steps: [
        {
          tag: 'Step 1 · Read',
          title: 'Decode & Read Together',
          desc: 'Read stage-matched Oxford Reading Tree books with Kayla for phonics fluency and intonation.',
        },
        {
          tag: 'Step 2 · Q&A (Always)',
          title: 'Answer Questions After Reading',
          desc: 'Always tackle Who/What/Where/Why & inference questions to confirm true comprehension.',
        },
        {
          tag: 'Step 3 · Story Play',
          title: 'Retell & Role-Play',
          desc: 'Sequence events, act out character dialogue, and reuse fresh vocabulary naturally.',
        },
      ],
      levelGuideTitle: 'Oxford Reading Tree Stage Roadmap (Stage 1+ → Stage 9)',
    },
    purchase: {
      orderSetShortLabel: 'Order 5-Level Set (SB + WB)',
      orderSetFullLabel: 'Order Full 5-Level Set · Student Book + Workbook',
      orderSetNote: 'Shared order link for all 5 Oxford Phonics World levels (Student Book + Workbook).',
      orderGreatWritingShort: 'Order Great Writing (Shopee)',
      orderGreatWritingFull: 'Order Great Writing 5th Edition (Shopee)',
      orderRazKidsShort: 'Order Oxford Reading Tree',
      orderRazKidsFull: 'Order Oxford Reading Tree Set by Stage (Shopee)',
      sparkShortLabel: 'Spark Online Platform',
      razKidsSiteShortLabel: 'Explore Oxford Owl (Official)',
      practiceShortPrefix: 'Writing Practice',
      practiceSectionTitle: 'Order Books & Home Writing Practice Companion',
      practiceSectionSubtitle:
        'Parents can order the paired Student Book + Workbook set along with the level-matched home writing practice book.',
      genericSectionTitle: 'Order Print Books & Official Online Platform',
      genericSectionSubtitle:
        'Order the matching print book via Shopee and explore the official digital practice companion.',
      studentBookTag: 'Student Book',
      workbookTag: 'Workbook',
    },
    roadmapLabels: {
      bookLabel: 'Book',
      levelLabel: 'Level',
      unitLabel: 'Unit',
      lessonLabel: 'Lesson',
      reviewLabel: 'Review / Practice',
      assessmentLabel: 'Assessment',
      defaultReviewTitle: 'Guided Review & Consolidation',
      defaultReviewContent:
        'Reinforce target vocabulary, patterns, and hands-on fluency practice before moving forward.',
      defaultAssessmentTitle: 'Gentle Unit Check-In & Assessment',
      defaultAssessmentContent:
        'Check pronunciation, reading comprehension, or independent writing mastery at the end of the unit.',
    },
    admin: {
      openManagerBtn: '',
      panelTitle: 'Library Manager',
      panelSubtitle:
        'Update book covers, series, levels, units, and lessons.',
      signInPrompt:
        'Sign in with Kayla’s Google account or enter an access code.',
      googleSignInBtn: 'Sign in with Google',
      tokenPlaceholder: 'Enter access code...',
      tokenConnectBtn: 'Continue',
      signOutBtn: 'Sign out',
      tabSeries: '1. Series',
      tabLevels: '2. Levels & Covers',
      tabUnits: '3. Units & Lesson Count',
      tabLessons: '4. Lessons',
      uploadCoverBtn: 'Upload Real Cover Image',
      uploadSampleBtn: 'Add Sample / Preview Page',
      uploadingLabel: 'Uploading image...',
      saveBtn: 'Save Changes',
      createBtn: 'Create New',
      cancelBtn: 'Cancel',
      deleteBtn: 'Delete',
      confirmDeleteTitle: 'Confirm Item Deletion',
      confirmDeleteBody:
        'This permanently deletes the selected item and its nested children from the library database. Continue?',
    },
  },
  ko: {
    headerTitle: '도서 라이브러리',
    headerSubtitle:
      '엄선된 교재, 단원별 목표, Kayla 선생님의 1:1 가정 연계 학습 안내',
    introEyebrow: '엄선된 커리큘럼 · Kayla Phonics 1:1 맞춤 지도',
    introHeading: '아이의 속도에 꼭 맞는 교재와 체계적인 학습 여정',
    introBody:
      'Kayla Phonics 라이브러리의 모든 교재는 Oxford University Press, National Geographic Learning 등 신뢰할 수 있는 출판사에서 엄선했습니다. 표지, 단원별 학습 목표, 권장 수업 횟수와 가정 복습 연계 방식을 한눈에 확인하실 수 있습니다.',
    backToTown: '마을로 돌아가기',
    backToLibrary: '도서 라이브러리로 돌아가기',
    tabs: {
      library: '라이브러리',
      phonicsRoadmap: 'Phonics 로드맵',
      writingTools: '추천 & 계산기',
    },
    filters: {
      searchPlaceholder: '책 제목, 출판사, 단원 주제 검색...',
      allSeries: '전체 시리즈',
      allPublishers: '전체 출판사',
      allSubjects: '전체 과목',
      allCategories: '전체 프로그램',
      allAges: '전체 연령',
      allLevels: '전체 레벨',
      resetFilters: '필터 초기화',
      showingCountSuffix: '권의 교재',
    },
    card: {
      missingCoverTitle: '표지 이미지 필요',
      missingCoverHint: '관리자 메뉴에서 실제 표지를 업로드하세요',
      unitsLabel: 'Units',
      lessonsLabel: '권장 수업',
      viewBookCta: '교재 상세 보기',
    },
    detail: {
      seriesLevelSwitcher: '시리즈 내 레벨 선택',
      publisherLabel: '출판사',
      subjectLabel: '과목',
      categoryLabel: '프로그램',
      ageGroupLabel: '권장 연령',
      levelLabel: '레벨',
      isbnLabel: 'ISBN-13',
      overviewTitle: '교재 소개 및 레벨 개요',
      prerequisitesLabel: '선수 학습 권장',
      objectivesTitle: '핵심 학습 목표',
      outcomesTitle: '기대 학습 성과',
      samplePagesTitle: '샘플 페이지 미리보기',
      unitsSectionTitle: '단원(Unit) 목록 및 상세 커리큘럼',
      unitObjectivesLabel: '단원 학습 목표',
      vocabularyLabel: '핵심 어휘 및 개념',
      skillsLabel: '발달 영역',
      activitiesLabel: '실습 및 몬테소리 활동',
      outcomesUnitLabel: '단원 완료 후 성과',
      recommendedLessonsLabel: '권장 수업 횟수',
      estimatedDurationLabel: '예상 총 학습 시간',
      minutesUnit: '분',
      sessionsUnit: '회',
      roadmapTitle: '선택한 단원의 인터랙티브 학습 로드맵',
      roadmapSubtitle: '각 단계를 클릭하여 수업 내용과 복습·평가 목표를 확인하세요.',
      bookTrialCta: '이 교재로 체험 수업 신청하기',
      missingCoverBanner:
        '아직 실제 책 표지가 등록되지 않았습니다. 관리자 페이지에서 표지 사진을 업로드해 주세요.',
    },
    oxfordRoutine: {
      title: 'Oxford Phonics World 3단계 학습 사이클',
      subtitle: '모든 레벨은 Student Book + Workbook 통합 구성으로 수업 이해도와 어휘 기억력을 높입니다.',
      steps: [
        {
          tag: '1단계 · 수업 중',
          title: 'Student Book',
          desc: '선생님과 수업에서 음가, 블렌딩, 그림 스토리를 직접 익힙니다.',
        },
        {
          tag: '2단계 · 수업 마무리',
          title: 'Workbook',
          desc: '수업 직후 핵심 내용을 정리하며 아이의 이해도를 꼼꼼히 확인합니다.',
        },
        {
          tag: '3단계 · 가정 복습',
          title: 'Homework & 쓰기',
          desc: '집에서 어휘와 쓰기를 연습하고, 다음 수업 시작 전 선생님이 어휘를 확인합니다.',
        },
      ],
    },
    greatWritingSpark: {
      eyebrow: '온라인 학습 플랫폼 · National Geographic Learning',
      title: 'Great Writing & Spark 온라인 학습 플랫폼',
      subtitle: '교재와 함께 제공되는 Spark 온라인 플랫폼에서 문법 연습, 단계별 글쓰기, 학습 진도 확인이 가능합니다.',
      orderBtn: 'Great Writing 주문 (Shopee)',
      sparkBtn: 'Spark 플랫폼 보기',
      features: [
        { title: 'eBook & 인터랙티브 연습', desc: '수업 후 단원별 문법과 어휘를 온라인으로 복습합니다.' },
        { title: '단계별 Guided Writing', desc: '개요 잡기부터 초안 작성, 수정까지 단계별로 진행합니다.' },
        { title: '자동 진도 관리', desc: '과제 결과를 통해 1:1 맞춤 피드백을 제공합니다.' },
      ],
    },
    razKidsRoutine: {
      title: 'Oxford Reading Tree 1:1 독해 사이클 (읽기 후 항상 Q&A)',
      subtitle: '모든 이야기 후에 반드시 독해 질문에 답하며 어휘와 표현력을 탄탄히 기릅니다.',
      orderBtn: 'Oxford Reading Tree 주문 (Shopee)',
      websiteBtn: 'Oxford Owl 공식 사이트',
      steps: [
        { tag: '1단계 · Read', title: '원서 읽기', desc: '단계별 ORT 원서로 파닉스, 억양, 어휘를 함께 익힙니다.' },
        { tag: '2단계 · Q&A (필수)', title: '읽기 후 항상 질문 답하기', desc: 'Who/What/Where/Why 질문으로 내용 이해를 꼼꼼히 확인합니다.' },
        { tag: '3단계 · Story Play', title: '다시 말하기 & 놀이', desc: '순서 맞추기와 역할극으로 배운 표현을 활용합니다.' },
      ],
      levelGuideTitle: 'Oxford Reading Tree 단계별 커리큘럼 (Stage 1+ → 9)',
    },
    purchase: {
      orderSetShortLabel: '5레벨 세트 구매 (SB + WB)',
      orderSetFullLabel: '5레벨 전체 세트 주문 · Student Book + Workbook',
      orderSetNote: '5개 레벨 공통 주문 링크입니다 (Student Book + Workbook).',
      orderGreatWritingShort: 'Great Writing 주문',
      orderGreatWritingFull: 'Great Writing 5th Edition 주문 (Shopee)',
      orderRazKidsShort: 'ORT 단계별 주문',
      orderRazKidsFull: 'Oxford Reading Tree 단계별 주문 (Shopee)',
      sparkShortLabel: 'Spark 온라인 플랫폼',
      razKidsSiteShortLabel: 'Oxford Owl 공식 사이트',
      practiceShortPrefix: '쓰기 연습',
      practiceSectionTitle: '교재 구매 및 가정 쓰기 연습책 안내',
      practiceSectionSubtitle: '수업용 본교재 세트와 레벨에 맞는 가정 쓰기 연습책을 함께 준비하실 수 있습니다.',
      genericSectionTitle: '교재 주문 및 공식 온라인 학습 플랫폼',
      genericSectionSubtitle: 'Shopee에서 레벨에 맞는 교재를 주문하고 공식 온라인 학습 리소스를 활용해 보세요.',
      studentBookTag: 'Student Book',
      workbookTag: 'Workbook',
    },
    roadmapLabels: {
      bookLabel: '교재',
      levelLabel: '레벨',
      unitLabel: 'Unit',
      lessonLabel: '수업',
      reviewLabel: '복습 / 연습',
      assessmentLabel: '단원 평가',
      defaultReviewTitle: '핵심 복습 및 1:1 연습',
      defaultReviewContent: '배운 어휘와 문장 패턴을 활동으로 정리하며 유창성을 높입니다.',
      defaultAssessmentTitle: '단원 마무리 확인 및 평가',
      defaultAssessmentContent: '다음 단원으로 넘어가기 전 발음, 읽기 또는 쓰기 성취도를 확인합니다.',
    },
    admin: {
      openManagerBtn: '',
      panelTitle: '라이브러리 관리',
      panelSubtitle: '표지 이미지와 시리즈·레벨·단원·수업 수를 관리합니다.',
      signInPrompt: 'Kayla 전용 Google 계정으로 로그인하거나 접속 코드를 입력하세요.',
      googleSignInBtn: 'Google 로그인',
      tokenPlaceholder: '접속 코드 입력...',
      tokenConnectBtn: '확인',
      signOutBtn: '로그아웃',
      tabSeries: '1. 시리즈',
      tabLevels: '2. 레벨 & 표지',
      tabUnits: '3. 단원 & 수업 수',
      tabLessons: '4. 세부 수업',
      uploadCoverBtn: '표지 이미지 업로드',
      uploadSampleBtn: '샘플 페이지 추가',
      uploadingLabel: '업로드 중...',
      saveBtn: '저장',
      createBtn: '새로 만들기',
      cancelBtn: '취소',
      deleteBtn: '삭제',
      confirmDeleteTitle: '항목 삭제 확인',
      confirmDeleteBody: '선택한 항목과 하위 데이터가 영구 삭제됩니다. 계속할까요?',
    },
  },
  zh: {
    headerTitle: '教材图书馆',
    headerSubtitle: '精选国际教材、分单元目标与 Kayla 1对1 课内外衔接指南',
    introEyebrow: '精选国际课程 · Kayla Phonics 1对1 定制陪伴',
    introHeading: '选对好教材，陪孩子按自己的节奏稳步前行',
    introBody:
      'Kayla Phonics 图书馆的每套教材均精选自牛津大学出版社（Oxford University Press）与国家地理学习（National Geographic Learning）等权威出版机构。家长可直观浏览封面、各单元学习目标、建议课时以及课堂与家庭巩固的完整配合流程。',
    backToTown: '返回小镇',
    backToLibrary: '返回教材图书馆',
    tabs: {
      library: '图书馆',
      phonicsRoadmap: 'Phonics 路线',
      writingTools: '测评与课时',
    },
    filters: {
      searchPlaceholder: '搜索书名、出版社或单元主题...',
      allSeries: '全部系列',
      allPublishers: '全部出版社',
      allSubjects: '全部学科',
      allCategories: '全部课程类别',
      allAges: '全部年龄段',
      allLevels: '全部级别',
      resetFilters: '重置筛选',
      showingCountSuffix: '本教材',
    },
    card: {
      missingCoverTitle: '待上传封面',
      missingCoverHint: '请在管理后台上传真实封面图片',
      unitsLabel: 'Units',
      lessonsLabel: '建议课时',
      viewBookCta: '查看教材详情',
    },
    detail: {
      seriesLevelSwitcher: '同系列级别切换',
      publisherLabel: '出版社',
      subjectLabel: '学科',
      categoryLabel: '课程类别',
      ageGroupLabel: '适合年龄',
      levelLabel: '级别',
      isbnLabel: 'ISBN-13',
      overviewTitle: '教材简介与级别概览',
      prerequisitesLabel: '入学准备',
      objectivesTitle: '核心学习目标',
      outcomesTitle: '预期学习成果',
      samplePagesTitle: '内页预览图',
      unitsSectionTitle: '单元列表与学习路线详情',
      unitObjectivesLabel: '单元目标',
      vocabularyLabel: '核心词汇与概念',
      skillsLabel: '重点技能',
      activitiesLabel: '课堂练习与蒙特梭利活动',
      outcomesUnitLabel: '单元预期成果',
      recommendedLessonsLabel: '建议课时数',
      estimatedDurationLabel: '预计总时长',
      minutesUnit: '分钟',
      sessionsUnit: '课时',
      roadmapTitle: '所选单元互动学习路线图',
      roadmapSubtitle: '点击任意节点查看单节课程内容、复习练习与单元评估要求。',
      bookTrialCta: '预约本教材试听 / 咨询',
      missingCoverBanner: '该教材暂未上传真实封面图片，Kayla 可在图书馆管理中上传。',
    },
    oxfordRoutine: {
      title: 'Oxford Phonics World 三步高效学习闭环',
      subtitle: '每个级别均整合 Student Book + Workbook，兼顾课堂吸收与课后记忆。',
      steps: [
        {
          tag: '步骤 1 · 课堂学习',
          title: 'Student Book',
          desc: '课堂上跟随老师系统学习发音、拼读规律与互动小故事。',
        },
        {
          tag: '步骤 2 · 随堂总结',
          title: 'Workbook',
          desc: '学完后由老师带孩子总结练习，即时检验是否真正掌握。',
        },
        {
          tag: '步骤 3 · 居家巩固',
          title: 'Homework 与书写',
          desc: '在家练写并记忆词汇，下节课开课前老师都会进行词汇抽查。',
        },
      ],
    },
    greatWritingSpark: {
      eyebrow: '配套在线学习平台 · National Geographic Learning',
      title: 'Great Writing 搭配 Spark 在线练习平台',
      subtitle: '结合第五版纸质教材，通过 Spark 完成在线互动练习、分步写作指导与学习进度追踪。',
      orderBtn: '订购 Great Writing (Shopee)',
      sparkBtn: '了解 Spark 在线平台',
      features: [
        { title: '电子书与互动练习', desc: '课后通过在线语法和词汇练习巩固单元核心。' },
        { title: '分步写作引导', desc: '在 Spark 平台上系统完成构思、起草与修改。' },
        { title: '自动进度追踪', desc: '快速记录薄弱点，帮助 Kayla 进行针对性 1对1 批改。' },
      ],
    },
    razKidsRoutine: {
      title: '牛津阅读树 ORT 1对1 共读闭环（读后必答理解问题）',
      subtitle: '每篇故事结束都坚持完成阅读理解问答，确保孩子真正读懂情节并能自信复述。',
      orderBtn: '订购 Oxford Reading Tree (Shopee)',
      websiteBtn: '访问 Oxford Owl 官网',
      steps: [
        { tag: '步骤 1 · Read', title: '原版分级朗读', desc: '按 Stage 读 ORT 故事，巩固自然拼读与语调。' },
        { tag: '步骤 2 · Q&A（必做）', title: '读后始终回答理解问题', desc: '结合 Who/What/Where/Why 提问检验深度理解。' },
        { tag: '步骤 3 · Story Play', title: '复述与故事游戏', desc: '排序卡片与角色扮演加深词汇运用。' },
      ],
      levelGuideTitle: '牛津阅读树 ORT 阶段表（Stage 1+ → 9）',
    },
    purchase: {
      orderSetShortLabel: '订购5册套装 (SB + WB)',
      orderSetFullLabel: '订购完整 5 级别套装 · Student Book + Workbook',
      orderSetNote: '此为全部 5 个级别的统一订购链接（包含 Student Book + Workbook）。',
      orderGreatWritingShort: '订购 Great Writing',
      orderGreatWritingFull: '订购 Great Writing 第五版教材 (Shopee)',
      orderRazKidsShort: '订购牛津阅读树 ORT',
      orderRazKidsFull: '按阶段订购 Oxford Reading Tree 分级书 (Shopee)',
      sparkShortLabel: 'Spark 在线练习平台',
      razKidsSiteShortLabel: 'Oxford Owl 官方网站',
      practiceShortPrefix: '书写练习',
      practiceSectionTitle: '教材订购与配套书写练习册',
      practiceSectionSubtitle: '家长可为孩子订购主教材套装，并搭配同级别居家书写练习册。',
      genericSectionTitle: '教材订购与官方在线平台',
      genericSectionSubtitle: '通过 Shopee 订购对应级别纸质书，并结合官方在线平台开展延伸练习。',
      studentBookTag: 'Student Book',
      workbookTag: 'Workbook',
    },
    roadmapLabels: {
      bookLabel: '教材',
      levelLabel: '级别',
      unitLabel: 'Unit',
      lessonLabel: '课时',
      reviewLabel: '复习 / 练习',
      assessmentLabel: '单元评估',
      defaultReviewTitle: '综合复习与 1:1 巩固练习',
      defaultReviewContent: '系统复习本单元词汇与句型，通过互动练习加深掌握。',
      defaultAssessmentTitle: '单元评估与进度反馈',
      defaultAssessmentContent: '进入下一单元前检验自然拼读、阅读理解或写作掌握情况。',
    },
    admin: {
      openManagerBtn: '',
      panelTitle: '教材库管理',
      panelSubtitle: '更新封面、系列、级别、单元与建议课时。',
      signInPrompt: '请使用 Kayla 专属 Google 账号登录或输入访问口令。',
      googleSignInBtn: '使用 Google 登录',
      tokenPlaceholder: '输入访问口令...',
      tokenConnectBtn: '确认',
      signOutBtn: '退出',
      tabSeries: '1. 系列',
      tabLevels: '2. 级别与封面',
      tabUnits: '3. 单元与课时',
      tabLessons: '4. 课程内容',
      uploadCoverBtn: '上传真实封面',
      uploadSampleBtn: '添加样张预览',
      uploadingLabel: '正在上传...',
      saveBtn: '保存修改',
      createBtn: '新增',
      cancelBtn: '取消',
      deleteBtn: '删除',
      confirmDeleteTitle: '确认删除',
      confirmDeleteBody: '此操作将永久删除所选项及其子级内容，是否继续？',
    },
  },
  ja: {
    headerTitle: '教材ライブラリ',
    headerSubtitle: '厳選された教材、Unit別目標、Kayla先生の1対1家庭学習ガイド',
    introEyebrow: '厳選カリキュラム · Kayla Phonics 1対1指導',
    introHeading: 'お子さまに合った一冊から、確かな英語の土台づくり',
    introBody:
      'Kayla Phonicsの教材ライブラリは、Oxford University PressやNational Geographic Learningなど信頼できる出版社の教材を厳選しています。表紙、各Unitの学習目標、推奨回数、そしてレッスンと家庭復習の連携サイクルを分かりやすくご確認いただけます。',
    backToTown: 'タウンへ戻る',
    backToLibrary: '教材ライブラリに戻る',
    tabs: {
      library: 'ライブラリ',
      phonicsRoadmap: 'Phonics工程',
      writingTools: '診断・回数計算',
    },
    filters: {
      searchPlaceholder: '書籍名・出版社・Unitテーマで検索...',
      allSeries: 'すべてのシリーズ',
      allPublishers: 'すべての出版社',
      allSubjects: 'すべての教科',
      allCategories: 'すべてのプログラム',
      allAges: 'すべての年齢',
      allLevels: 'すべてのレベル',
      resetFilters: '絞り込みを解除',
      showingCountSuffix: '冊の教材',
    },
    card: {
      missingCoverTitle: '表紙画像未登録',
      missingCoverHint: '管理画面から実物の表紙をアップロードしてください',
      unitsLabel: 'Units',
      lessonsLabel: '推奨レッスン',
      viewBookCta: '教材の詳細を見る',
    },
    detail: {
      seriesLevelSwitcher: 'シリーズ内のレベル切替',
      publisherLabel: '出版社',
      subjectLabel: '教科',
      categoryLabel: 'プログラム',
      ageGroupLabel: '対象年齢',
      levelLabel: 'レベル',
      isbnLabel: 'ISBN-13',
      overviewTitle: '教材紹介・レベル概要',
      prerequisitesLabel: '受講の目安',
      objectivesTitle: '主な学習目標',
      outcomesTitle: '期待される成果',
      samplePagesTitle: 'サンプルページ',
      unitsSectionTitle: 'Unit一覧と学習詳細',
      unitObjectivesLabel: 'Unitの学習目標',
      vocabularyLabel: '重要語彙・コンセプト',
      skillsLabel: '伸ばすスキル',
      activitiesLabel: '実践・モンテッソーリ活動',
      outcomesUnitLabel: 'Unit完了時の到達目標',
      recommendedLessonsLabel: '推奨レッスン数',
      estimatedDurationLabel: '合計目安時間',
      minutesUnit: '分',
      sessionsUnit: '回',
      roadmapTitle: '選択したUnitの学習ロードマップ',
      roadmapSubtitle: '各ステップをクリックしてレッスン内容や復習・評価を確認できます。',
      bookTrialCta: 'この教材で体験レッスンを予約する',
      missingCoverBanner:
        'この教材にはまだ実物の表紙画像が登録されていません。管理画面からアップロードできます。',
    },
    oxfordRoutine: {
      title: 'Oxford Phonics World 3ステップ学習サイクル',
      subtitle: '各レベルにStudent Book + Workbookを統合し、理解確認と語彙定着を両立します。',
      steps: [
        {
          tag: 'Step 1 · レッスン',
          title: 'Student Book',
          desc: '授業内で発音・ブレンディング・短いストーリーを楽しく学びます。',
        },
        {
          tag: 'Step 2 · まとめ',
          title: 'Workbook',
          desc: '授業の締めくくりに理解度を確認し、その場でしっかり定着させます。',
        },
        {
          tag: 'Step 3 · 家庭復習',
          title: 'Homework & ライティング',
          desc: 'ご家庭で単語と書く練習を行い、次回レッスン冒頭で単語チェックを実施します。',
        },
      ],
    },
    greatWritingSpark: {
      eyebrow: 'オンライン学習プラットフォーム · National Geographic Learning',
      title: 'Great Writing & Spark オンライン練習',
      subtitle: '第5版テキストに加え、Sparkで文法・ライティング課題や学習進捗管理をオンラインで実践できます。',
      orderBtn: 'Great Writingを注文 (Shopee)',
      sparkBtn: 'Sparkプラットフォームを見る',
      features: [
        { title: 'eBook & オンライン課題', desc: 'レッスン後の語彙・文法定着をインタラクティブに強化。' },
        { title: '段階的 Guided Writing', desc: '構成づくりから下書き・推敲までステップ順に実践。' },
        { title: '学習進捗の自動確認', desc: '正答傾向を把握し、1対1の添削をより的確に行います。' },
      ],
    },
    razKidsRoutine: {
      title: 'Oxford Reading Tree 1対1 読書サイクル（読後に必ずQ&A）',
      subtitle: '毎ストーリーの読後に必ず内容理解の質問へ答え、確かな読解力と発話力を育てます。',
      orderBtn: 'Oxford Reading Tree 注文 (Shopee)',
      websiteBtn: 'Oxford Owl 公式サイト',
      steps: [
        { tag: 'Step 1 · Read', title: 'Stage別ストーリー読解', desc: 'ORT原書で発音・サイトワード・抑揚を定着させます。' },
        { tag: 'Step 2 · Q&A（必須）', title: '読後に必ず質問へ答える', desc: 'Who/What/Where/Why と推論質問で理解を確認します。' },
        { tag: 'Step 3 · Story Play', title: 'リテル＆あそび', desc: '並べ替えやロールプレイで新語を楽しく活用します。' },
      ],
      levelGuideTitle: 'Oxford Reading Tree ステージ表（Stage 1+ → 9）',
    },
    purchase: {
      orderSetShortLabel: '5レベルセット購入 (SB+WB)',
      orderSetFullLabel: '5レベルセット購入 · Student Book + Workbook',
      orderSetNote: '全5レベル共通の注文リンクです（Student Book + Workbook）。',
      orderGreatWritingShort: 'Great Writingを注文',
      orderGreatWritingFull: 'Great Writing 第5版を注文 (Shopee)',
      orderRazKidsShort: 'ORTを段階別に注文',
      orderRazKidsFull: 'Oxford Reading Tree をStage別に注文 (Shopee)',
      sparkShortLabel: 'Sparkオンライン',
      razKidsSiteShortLabel: 'Oxford Owl公式サイト',
      practiceShortPrefix: 'ライティング練習',
      practiceSectionTitle: '教材購入＆ご家庭用ライティング練習帳',
      practiceSectionSubtitle: 'Student Book + Workbookセットと合わせて、同レベルのライティング練習帳もご準備いただけます。',
      genericSectionTitle: '教材注文＆公式オンライン学習サイト',
      genericSectionSubtitle: 'Shopeeでレベルに合った教材を注文し、公式オンライン教材も活用できます。',
      studentBookTag: 'Student Book',
      workbookTag: 'Workbook',
    },
    roadmapLabels: {
      bookLabel: '教材',
      levelLabel: 'レベル',
      unitLabel: 'Unit',
      lessonLabel: 'Lesson',
      reviewLabel: '復習・実践',
      assessmentLabel: '確認テスト',
      defaultReviewTitle: 'まとめ復習＆1:1実践',
      defaultReviewContent: '学んだ語彙やパターンを定着させ、自信を持って使えるようにします。',
      defaultAssessmentTitle: 'Unit確認・到達度チェック',
      defaultAssessmentContent: '次のUnitへ進む前に発音・読解・ライティングの定着度を確認します。',
    },
    admin: {
      openManagerBtn: '',
      panelTitle: 'ライブラリ管理',
      panelSubtitle: '表紙画像・シリーズ・レベル・Unit・推奨回数を管理します。',
      signInPrompt: 'Kayla専用Googleアカウントでログインするか、アクセスコードを入力してください。',
      googleSignInBtn: 'Googleでログイン',
      tokenPlaceholder: 'アクセスコードを入力...',
      tokenConnectBtn: '確認',
      signOutBtn: 'ログアウト',
      tabSeries: '1. シリーズ',
      tabLevels: '2. レベル・表紙',
      tabUnits: '3. Unit・回数',
      tabLessons: '4. レッスン',
      uploadCoverBtn: '実物の表紙をアップロード',
      uploadSampleBtn: 'サンプルページ追加',
      uploadingLabel: 'アップロード中...',
      saveBtn: '保存',
      createBtn: '新規作成',
      cancelBtn: 'キャンセル',
      deleteBtn: '削除',
      confirmDeleteTitle: '削除の確認',
      confirmDeleteBody: '選択した項目と関連データを完全に削除しますか？',
    },
  },
};
