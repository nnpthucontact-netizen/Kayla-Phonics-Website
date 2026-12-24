export type LangCode = 'vi' | 'en' | 'ko' | 'zh' | 'ja';

export type LandmarkId =
  | 'house-of-coffee'
  | 'school-of-joy'
  | 'post-office'
  | 'garden-of-feedback'
  | 'receptionist'
  | 'playground'
  | 'shop-house';

export type PlanId =
  | 'phonics-cvc'
  | 'great-writing-assessment'
  | 'bilingual-montessori'
  | 'read-and-play'
  | 'arts-and-craft'
  | 'one-on-one';

export type CropType =
  | 'carrot'
  | 'hydrangea'
  | 'tomato'
  | 'rose'
  | 'lettuce'
  | 'tulip';

export type GardenFilter = 'all' | 'flowers' | 'vegetables';

export interface GardenCropItem {
  id: string;
  cropType: CropType;
  cropLabel: string;
  quote: string;
  parent: string;
  childContext: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface CredentialItem {
  title: string;
  period: string;
  description: string;
  orgIntro?: string;
  orgPrestige?: string;
  roleDetail?: string;
  proofImage?: string;
  proofCaption?: string;
}

export interface JourneyItem {
  id: string;
  period: string;
  role: string;
  place: string;
  summary: string;
  orgIntro?: string;
  orgPrestige?: string;
  roleDetail?: string;
  proofImage?: string;
  proofCaption?: string;
}

export interface PlanItem {
  id: PlanId;
  code: string;
  age: string;
  title: string;
  description: string;
  highlights: string[];
}

export interface PartnerFishProfile {
  id: string;
  speciesName: string;
  fishColor: string;
  tutorName: string;
  specialty: string;
  area: string;
  bio: string;
  linkUrl: string;
  isHost?: boolean;
  isCustom?: boolean;
}

export interface CoffeeOverviewCards {
  whatIsTitle: string;
  whatIsDesc: string;
  audienceTitle: string;
  audienceDesc: string;
  phonicsMontessoriTitle: string;
  phonicsMontessoriDesc: string;
  oneOnOneTitle: string;
  oneOnOneDesc: string;
}

export interface JourneyNavStep {
  id: 'house-of-coffee' | 'school-of-joy' | 'lagoon' | 'post-office' | 'garden-of-feedback' | 'inspiration' | 'receptionist';
  label: string;
}

export interface TownTranslation {
  header: {
    brand: string;
    tagline: string;
    regionBadge: string;
    inspiration: string;
    bookTrialCta: string;
    landmarks: Record<LandmarkId, string>;
  };
  map: {
    welcomeBanner: string;
    tapHint: string;
    alpacaGreeting: string;
    bunnyGreetings: string[];
    landmarkSubtitles: Record<LandmarkId, string>;
    lagoonSign: {
      title: string;
      subtitle: string;
    };
    openLabel: string;
    presets: {
      overview: string;
      plaza: string;
      garden: string;
      lagoon: string;
    };
    dockNav: {
      overview: string;
      'house-of-coffee': string;
      'school-of-joy': string;
      'post-office': string;
      'garden-of-feedback': string;
      receptionist: string;
      playground: string;
      'shop-house': string;
      lagoon: string;
      inspiration: string;
    };
    controls: {
      pauseAnimals: string;
      playAnimals: string;
      resetView: string;
      hideControls: string;
      showControls: string;
      toggleLabels: string;
      dragHint: string;
      soundLabel: string;
      soundEnableAria: string;
      soundDisableAria: string;
      reducedMotionLabel: string;
      reducedMotionEnableAria: string;
      reducedMotionDisableAria: string;
      view2dLabel: string;
      view3dLabel: string;
    };
    viewMode: {
      webglFallbackBanner: string;
      map2dTitle: string;
      map2dSubtitle: string;
    };
    journey: {
      heading: string;
      steps: JourneyNavStep[];
    };
    animalQuotes: Record<string, { name: string; line: string }>;
  };
  coffee: {
    title: string;
    subtitle: string;
    tabs: {
      about: string;
      credentials: string;
      journey: string;
    };
    fullName: string;
    nickname: string;
    bio: string;
    metaLine: string;
    overviewCards: CoffeeOverviewCards;
    stats: { value: string; label: string }[];
    credentials: CredentialItem[];
    journey: JourneyItem[];
    ctaExploreCurriculum: string;
    ctaBookTrial: string;
  };
  school: {
    title: string;
    subtitle: string;
    enrollThisPlan: string;
    plans: PlanItem[];
  };
  postOffice: {
    title: string;
    subtitle: string;
    formatOnline: string;
    formatOffline: string;
    onlinePrice: string;
    offlinePrice: string;
    onlineNote: string;
    offlineNote: string;
    includedTitle: string;
    includedItems: string[];
    goToReceptionBtn: string;
  };
  garden: {
    title: string;
    subtitle: string;
    pickPlantHint: string;
    uploadBtn: string;
    uploadTitle: string;
    cropSelectLabel: string;
    cropLabels: Record<CropType, string>;
    filters: Record<GardenFilter, string>;
    parentLabel: string;
    parentPlaceholder: string;
    contextLabel: string;
    contextPlaceholder: string;
    quoteLabel: string;
    quotePlaceholder: string;
    saveCropBtn: string;
    savingCropBtn: string;
    cancelBtn: string;
    emptySlotTitle: string;
    emptySlotDesc: string;
    emptyFilteredDesc: string;
    verifiedNotice: string;
    loadingText: string;
    errorText: string;
    submitErrorText: string;
    crops: GardenCropItem[];
  };
  receptionist: {
    title: string;
    subtitle: string;
    formTitle: string;
    planLabel: string;
    sectionATitle: string;
    sectionBTitle: string;
    sectionCTitle: string;
    sectionDTitle: string;
    sectionDHint: string;
    parentNameLabel: string;
    parentNamePlaceholder: string;
    childLabel: string;
    childPlaceholder: string;
    childNameOnlyLabel: string;
    childNameOnlyPlaceholder: string;
    childGenderLabel: string;
    genderBoy: string;
    genderGirl: string;
    birthYearLabel: string;
    birthYearPlaceholder: string;
    nationalityLabel: string;
    nationalityPlaceholder: string;
    parentEmailLabel: string;
    parentEmailPlaceholder: string;
    childSchoolLabel: string;
    childSchoolPlaceholder: string;
    livingAreaLabel: string;
    livingAreaPlaceholder: string;
    englishLevelLabel: string;
    englishLevels: string[];
    contactLabel: string;
    contactPlaceholder: string;
    areaLabel: string;
    areas: string[];
    areaOptions: string[];
    scheduleLabel: string;
    schedules: string[];
    goalLabel: string;
    goalPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    errors: {
      parentNameRequired: string;
      parentEmailRequired: string;
      parentEmailInvalid: string;
      childRequired: string;
      contactRequired: string;
      contactInvalid: string;
      scheduleRequired: string;
      serverFailed: string;
    };
    successTitle: string;
    successDesc: string;
    emailSavedNote: string;
    receiptCodeLabel: string;
    summaryChildLabel: string;
    summaryLivingAreaLabel: string;
    summaryAreasLabel: string;
    summaryPathwaysLabel: string;
    summarySlotsLabel: string;
    savedHeading: string;
    clearBtn: string;
    directConnectTitle: string;
    directConnectSub: string;
    zaloLabel: string;
    zaloTitle: string;
    gmailLabel: string;
    gmailTitle: string;
    kakaoLabel: string;
    kakaoTitle: string;
    copyIdLabel: string;
    copiedIdLabel: string;
    areaBadgeLabel: string;
    areaBadgeValue: string;
  };
  gmailPopup: {
    title: string;
    subtitle: string;
    toLabel: string;
    copyBtn: string;
    copiedLabel: string;
    subjectLabel: string;
    subjectDefault: string;
    messageLabel: string;
    messagePlaceholder: string;
    openMailAppBtn: string;
    closeBtn: string;
  };
  partnerPond: {
    title: string;
    subtitle: string;
    introNote: string;
    visitProfileBtn: string;
    bookConsultBtn: string;
    teachingStyleLabel: string;
    teachingStyleText: string;
    highlightsTitle: string;
    highlights: string[];
    addTutorBtn: string;
    addTutorTitle: string;
    tutorNameLabel: string;
    tutorNamePlaceholder: string;
    specialtyLabel: string;
    specialtyPlaceholder: string;
    areaLabel: string;
    areaPlaceholder: string;
    bioLabel: string;
    bioPlaceholder: string;
    linkLabel: string;
    linkPlaceholder: string;
    saveTutorBtn: string;
    savingTutorBtn: string;
    cancelBtn: string;
    emptyNetworkTitle: string;
    emptyNetworkDesc: string;
    submitErrorText: string;
    tutors: PartnerFishProfile[];
  };
  common: {
    close: string;
    backToOverview: string;
    retry: string;
    contactChannelsHeading: string;
    zaloShort: string;
    gmailShort: string;
    kakaoShort: string;
    copyIdBtn: string;
    copiedIdBtn: string;
    footerNote: string;
  };
}

export const TOWN_TRANSLATIONS: Record<LangCode, TownTranslation> = {
  vi: {
    header: {
      brand: 'Kayla Phonics',
      tagline: 'Thị trấn Tiếng Anh 1:1 · Phonics & Montessori cho Bé',
      regionBadge: 'Vinhomes Grand Park · The Vista An Phú',
      inspiration: 'Cảm hứng',
      bookTrialCta: 'Đăng ký học thử',
      landmarks: {
        'house-of-coffee': 'Nhà Cà Phê',
        'school-of-joy': 'Trường Học Vui',
        'post-office': 'Bưu Điện',
        'garden-of-feedback': 'Vườn Feedback',
        receptionist: 'Quầy Lễ Tân',
        playground: 'Khu vui chơi',
        'shop-house': 'Tiệm học liệu',
      },
    },
    map: {
      welcomeBanner: 'Thị trấn Học Tiếng Anh Kayla Phonics',
      tapHint: 'Nhấp vào từng ngôi nhà hoặc luống cây trong thị trấn để khám phá',
      alpacaGreeting:
        'Chào ba mẹ và bé! Mình là Lạc đà Kayla. Ghé Nhà Cà Phê để làm quen, hoặc thăm Vườn Feedback nhé!',
      bunnyGreetings: [
        'Tụi mình đang chăm sóc khu Vườn Feedback chờ phụ huynh gửi gắm lời nhắn!',
        'Ở Trường Học Vui có 20+ bộ giáo cụ Montessori song ngữ siêu xinh!',
        'Bưu Điện đang giữ lá thư học phí 200k–300k/giờ nè!',
      ],
      landmarkSubtitles: {
        'house-of-coffee': 'Tôi là ai · Hồ sơ Kayla',
        'school-of-joy': 'Thư viện · Lộ trình',
        'post-office': 'Thư tín học phí',
        'garden-of-feedback': 'Nông trại Feedback',
        receptionist: 'Đăng ký & Liên hệ',
        playground: 'Góc dạo chơi thư giãn',
        'shop-house': 'Shopee học cụ & sách',
      },
      lagoonSign: {
        title: 'Tiệm Cafe Gia Sư',
        subtitle: 'Hồ sơ giáo viên & kết nối',
      },
      openLabel: 'Mở',
      presets: {
        overview: 'Toàn cảnh',
        plaza: 'Quảng trường',
        garden: 'Vườn Feedback',
        lagoon: 'Hồ cá voi',
      },
      dockNav: {
        overview: 'Toàn cảnh',
        'house-of-coffee': 'Giới thiệu',
        'school-of-joy': 'Thư viện',
        'post-office': 'Học phí',
        'garden-of-feedback': 'Feedback',
        receptionist: 'Đăng ký',
        playground: 'Khu vui chơi',
        'shop-house': 'Tiệm học liệu',
        lagoon: 'Tiệm Cafe',
        inspiration: 'Cảm hứng',
      },
      controls: {
        pauseAnimals: 'Tạm dừng thú',
        playAnimals: 'Tiếp tục dạo',
        resetView: 'Toàn cảnh',
        hideControls: 'Ẩn thanh',
        showControls: 'Hỗ trợ bản đồ',
        toggleLabels: 'Tên bảng',
        dragHint: 'Kéo để xoay 3D · Cuộn để thu phóng',
        soundLabel: 'Nhạc đảo',
        soundEnableAria: 'Bật âm thanh nền Đảo Học Tiếng Anh',
        soundDisableAria: 'Tắt âm thanh nền Đảo Học Tiếng Anh',
        reducedMotionLabel: 'Giảm chuyển động',
        reducedMotionEnableAria: 'Bật chế độ giảm chuyển động nhẹ nhàng',
        reducedMotionDisableAria: 'Tắt chế độ giảm chuyển động',
        view2dLabel: 'Bản đồ 2D',
        view3dLabel: 'Bản đồ 3D',
      },
      viewMode: {
        webglFallbackBanner:
          'Trình duyệt đang hiển thị Bản đồ Thị trấn 2D nhẹ nhàng (không cần WebGL) — mọi tính năng đều hoạt động đầy đủ.',
        map2dTitle: 'Bản đồ Thị trấn Kayla Phonics (Chế độ 2D)',
        map2dSubtitle: 'Chọn từng ngôi nhà hoặc góc vườn để khám phá đầy đủ thông tin',
      },
      journey: {
        heading: 'Hành trình khám phá',
        steps: [
          { id: 'house-of-coffee', label: 'Khám phá' },
          { id: 'school-of-joy', label: 'Thư viện' },
          { id: 'lagoon', label: 'Tiệm Cafe Gia Sư' },
          { id: 'post-office', label: 'Học phí' },
          { id: 'garden-of-feedback', label: 'Feedback' },
          { id: 'inspiration', label: 'Cảm hứng' },
          { id: 'receptionist', label: 'Học thử' },
        ],
      },
      animalQuotes: {
        'kayla-chibi': {
          name: 'Cô Kayla (Chibi)',
          line: 'Chào ba mẹ và bé! Cô là Kayla — nhấp vào Nhà Cà Phê hoặc Quầy Lễ Tân để cùng bé trải nghiệm lớp 1:1 nhé!',
        },
        'kayla-alpaca': {
          name: 'Lạc đà Kayla',
          line: 'Chào ba mẹ và bé! Mình đang đi dạo quanh quảng trường — ghé Nhà Cà Phê để làm quen nhé!',
        },
        'bunny-sage': {
          name: 'Thỏ Tạp Dề Xanh',
          line: 'Mình đang mang giỏ hoa sang Vườn Feedback nơi phụ huynh chia sẻ cảm nhận thực tế!',
        },
        'bunny-blue': {
          name: 'Thỏ Tạp Dề Xanh Dương',
          line: 'Ở Trường Học Vui có lộ trình Phonics CVC 5 giai đoạn cùng 20+ bộ giáo cụ Montessori song ngữ!',
        },
        'chick-yellow': {
          name: 'Gà Con Vàng',
          line: 'Chíp chíp! Dọc bờ suối vào Vườn Feedback hôm nay có cà rốt và hoa tulip đang chờ hạt giống mới!',
        },
        'puppy-cream': {
          name: 'Cún Mũ Nồi',
          line: 'Gâu! Mình đang dạo bờ cát trắng bên hồ cá dẫn lối về Quầy Lễ Tân đây!',
        },
        'whale-lagoon': {
          name: 'Cá Voi Kayla',
          line: 'Phù! Mình đang bơi tung tăng giữa hồ nước xanh mát của thị trấn — ghé Tiệm Cafe nhé!',
        },
        'fish-slot-1': {
          name: 'Cá Hề Cam',
          line: 'Mình dạo quanh Tiệm Cafe Gia Sư — nhấp để chọn bàn trò chuyện cùng cô Kayla và gia sư liên kết!',
        },
        'fish-slot-2': {
          name: 'Cá Vàng Ánh Dương',
          line: 'Mỗi chú cá trong hồ đại diện cho một thầy cô được giới thiệu thực tế — không hiển thị hồ sơ ảo!',
        },
        'fish-slot-3': {
          name: 'Cá Koi Ngọc Bích',
          line: 'Phụ huynh có thể xem hồ sơ cô Thư (Kayla) hoặc kết nối trực tiếp để đặt lịch tư vấn!',
        },
      },
    },
    coffee: {
      title: 'Nhà Cà Phê · Giới thiệu',
      subtitle: 'Hiểu rõ Kayla Phonics là gì, phong cách ENTP sáng tạo & tư duy hệ thống trong lớp 1:1',
      tabs: {
        about: 'Tổng quan & Tôi là ai',
        credentials: 'Bằng cấp & Chứng chỉ',
        journey: 'Hành trình giảng dạy',
      },
      fullName: 'Kayla Phonics',
      nickname: 'Gia sư Tiếng Anh Mầm non & Tiểu học · ENTP',
      bio: 'Mình là Kayla (MBTI: ENTP) — chuyên sâu về Phonics CVC và Writing cho trẻ mầm non – tiểu học, kết hợp dạy 1:1 cùng hơn 20 bộ học liệu Montessori song ngữ tự phát triển. Với nền tảng tư duy hệ thống từ bằng Cử nhân Tài chính – Ngân hàng, trình độ tiếng Anh EF SET 4 kỹ năng C1 và sự nhanh nhạy sáng tạo của một ENTP, mỗi buổi học đều sinh động, logic, nhiều câu hỏi gợi mở và linh hoạt theo nhịp của từng bé.',
      metaLine: 'Vinhomes Grand Park (Q9) – The Vista An Phú (Q2) · 5km · Online',
      overviewCards: {
        whatIsTitle: 'Kayla Phonics là gì?',
        whatIsDesc:
          'Không gian học tiếng Anh 1:1 đầy hứng khởi dành cho trẻ nhỏ, kết hợp đánh vần Phonics có hệ thống, giáo cụ Montessori chạm-chơi và tài liệu minh họa thiết kế riêng theo sở thích bé.',
        audienceTitle: 'Dành cho bé nào?',
        audienceDesc:
          'Trẻ mầm non & tiểu học (9 tháng – 14 tuổi), phù hợp với bé thích tương tác, bé mới bắt đầu cần lộ trình rõ ràng, hoặc cần phát triển tự đọc Phonics và viết học thuật.',
        phonicsMontessoriTitle: 'Giá trị Phonics + Montessori',
        phonicsMontessoriDesc:
          'Thay vì học vẹt từ vựng, đôi tay bé chạm chữ nhám, phân loại đồ vật thật để tai nghe rõ âm vị rồi tự ghép vần CVC và đọc sách tranh tự tin.',
        oneOnOneTitle: 'Lợi ích lớp học 1:1',
        oneOnOneDesc:
          'Tốc độ 100% theo nhịp tâm lý của bé; phát âm chuẩn xác, giao tiếp song ngữ tự nhiên ngay từ những âm đầu tiên; ba mẹ nhận nhận xét chi tiết và phiếu ôn tập sau mỗi buổi.',
      },
      stats: [
        { value: '50+', label: 'Học sinh đã dạy' },
        { value: '15+', label: 'Bé học trên 1 năm' },
        { value: '20+', label: 'Bộ Montessori' },
        { value: '1,300+', label: 'Giờ giảng dạy' },
      ],
      credentials: [
        {
          title: 'EF SET English Certificate (4 kỹ năng · C1)',
          period: 'Tiếng Anh',
          orgIntro: 'EF Standard English Test (EF SET) — bài đánh giá năng lực tiếng Anh trực tuyến chuẩn hóa quốc tế do EF Education First phát triển.',
          orgPrestige: 'Được thiết kế theo đúng thang tham chiếu khung năng lực ngôn ngữ châu Âu (CEFR) và được hàng nghìn trường học, doanh nghiệp toàn cầu tin dùng.',
          roleDetail: 'Đạt cấp độ C1 (Advanced) đồng đều cả 4 kỹ năng: Nghe – Nói – Đọc – Viết.',
          description: 'EF SET 4 kỹ năng (Nghe – Nói – Đọc – Viết) đạt cấp độ C1.',
        },
        {
          title: 'Cử nhân Tài chính – Ngân hàng · UEL (ĐHQG TP.HCM)',
          period: '2019 – 2024',
          orgIntro: 'Trường Đại học Kinh tế – Luật (UEL) trực thuộc Đại học Quốc gia TP. Hồ Chí Minh.',
          orgPrestige: 'Một trong những trường đại học công lập hàng đầu phía Nam về đào tạo Kinh tế, Tài chính và Luật.',
          roleDetail: 'Tốt nghiệp Cử nhân Tài chính – Ngân hàng, rèn luyện tư duy hệ thống, phân tích và lập kế hoạch bài bản khi thiết kế lộ trình học.',
          description: 'Trường Đại học Kinh tế – Luật, ĐHQG TP.HCM.',
        },
        {
          title: 'SuperTeachers with AI (U.S. Embassy HCMC × STEAM for Vietnam)',
          period: '05 – 10/2026',
          orgIntro: 'Chương trình đào tạo giáo viên ứng dụng AI do Đại sứ quán Hoa Kỳ tại TP. Hồ Chí Minh phối hợp cùng tổ chức giáo dục phi lợi nhuận STEAM for Vietnam triển khai.',
          orgPrestige: 'Sáng kiến giáo dục quy mô quốc gia, trang bị tư duy & công cụ AI hiện đại cho hàng nghìn nhà giáo Việt Nam.',
          roleDetail: 'Nhận Chứng nhận hoàn thành chuỗi workshop SuperTeachers with AI — ứng dụng AI để cá nhân hóa flashcard, truyện kể và phiếu bài tập đúng sở thích từng bé.',
          description: 'Chứng nhận hoàn thành chương trình của Đại sứ quán Hoa Kỳ tại TP. HCM & STEAM for Vietnam.',
        },
        {
          title: 'SDIP · Start Do It Project',
          period: '2025 – 2026',
          orgIntro: 'Dự án cộng đồng & giáo dục thanh niên Start Do It Project (SDIP), nơi tổ chức các workshop phát triển kỹ năng và kết nối học tập.',
          orgPrestige: 'Chuỗi 5–6 sự kiện cộng đồng thành công với trung bình ~30 người tham dự mỗi buổi.',
          roleDetail: 'Chứng nhận hoàn thành & điều phối 5–6 sự kiện SDIP, trực tiếp xây dựng kế hoạch nội dung và kết nối diễn giả/người tham gia.',
          description: 'Chứng nhận & kinh nghiệm điều phối chuỗi 5–6 sự kiện SDIP (~30 người/sự kiện).',
        },
        {
          title: 'EFFI · English For Fun and Innovation (UEL)',
          period: 'Hoạt động sinh viên',
          orgIntro: 'Câu lạc bộ học thuật tiếng Anh sáng tạo EFFI (English For Fun and Innovation) trực thuộc Trường ĐH Kinh tế – Luật (UEL).',
          orgPrestige: 'Không gian thực hành tiếng Anh năng động dành cho sinh viên, nơi kết nối ngôn ngữ với các hoạt động trải nghiệm và đổi mới sáng tạo.',
          roleDetail: 'Thành viên Ban Marketing — trực tiếp tham gia lên ý tưởng truyền thông, viết nội dung và quảng bá sự kiện của câu lạc bộ.',
          description: 'Thành viên Ban Marketing · CLB tiếng Anh EFFI.',
        },
        {
          title: 'YCU · CLB Sáng Tạo Trẻ UEL',
          period: 'Hoạt động sinh viên',
          orgIntro: 'CLB Sáng Tạo Trẻ (YCU) của Trường Đại học Kinh tế – Luật (ĐHQG TP.HCM), nuôi dưỡng tư duy sáng tạo, khởi nghiệp và truyền thông sinh viên.',
          orgPrestige: 'Cầu nối tổ chức nhiều cuộc thi ý tưởng, workshop kỹ năng và dự án truyền thông năng động trong cộng đồng sinh viên UEL.',
          roleDetail: 'Trưởng ban Truyền thông — chịu trách nhiệm định hướng chiến lược nội dung, điều phối đội ngũ truyền thông và phủ sóng các chiến dịch sự kiện của CLB.',
          description: 'Trưởng ban Truyền thông · CLB Sáng Tạo Trẻ UEL (YCU).',
        },
        {
          title: 'Trường THPT Chuyên Lê Quý Đôn · Chuyên Văn',
          period: 'THPT',
          orgIntro: 'Trường THPT Chuyên Lê Quý Đôn — môi trường học thuật chuyên sâu giàu truyền thống hiếu học và sáng tạo.',
          orgPrestige: 'Trường chuyên trọng điểm nổi tiếng với chất lượng giảng dạy học sinh giỏi và tư duy ngôn ngữ sắc bén.',
          roleDetail: 'Học sinh lớp Chuyên Văn — nuôi dưỡng nền tảng cảm thụ ngôn ngữ, viết mạch lạc và khả năng kể chuyện giàu cảm xúc.',
          description: 'Học sinh lớp Chuyên Văn · Trường THPT Chuyên Lê Quý Đôn.',
        },
      ],
      journey: [
        {
          id: 'twinkl-ambassador',
          period: '23/12/2026 – Hiện tại',
          role: 'Đại sứ Twinkl Vietnam · Chuyên mảng Twinkl Phonics',
          place: 'Twinkl Educational Publishing (UK)',
          orgIntro: 'Twinkl là nhà xuất bản học liệu giáo dục trực tuyến hàng đầu từ Anh Quốc, cung cấp hơn 1 triệu tài nguyên giảng dạy chuẩn quốc tế.',
          orgPrestige: 'Chương trình Twinkl Phonics được Bộ Giáo dục Vương quốc Anh (UK Department for Education) phê duyệt chính thức, được giáo viên tại hơn 200 quốc gia tin dùng.',
          roleDetail: 'Đại sứ Twinkl Vietnam — đại diện lan tỏa phương pháp giảng dạy tiếng Anh chuẩn Anh Quốc, chuyên sâu mảng Twinkl Phonics và chia sẻ học liệu thực tiễn đến cộng đồng phụ huynh, giáo viên Việt Nam.',
          summary: 'Đại sứ Twinkl Vietnam chuyên mảng Twinkl Phonics (chuẩn UK DfE).',
        },
        {
          id: 'coremath-writing',
          period: '10/12/2026 – Hiện tại',
          role: 'Giáo viên dạy Writing Online',
          place: 'Coremath Academy',
          orgIntro: 'Học viện giáo dục trực tuyến chuyên đào tạo tư duy Toán & Kỹ năng học thuật tiếng Anh cho học sinh.',
          orgPrestige: 'Mô hình lớp học trực tuyến bài bản, chú trọng theo sát lộ trình cá nhân và phản hồi chi tiết từng bài làm.',
          roleDetail: 'Giáo viên dạy Writing Online — hướng dẫn học viên tư duy cấu trúc câu, tổ chức đoạn văn mạch lạc và phát triển kỹ năng viết học thuật tiếng Anh.',
          summary: 'Giảng dạy các lớp Writing trực tuyến tại Coremath Academy.',
        },
        {
          id: 'annateca',
          period: '12/2024 – Hiện tại',
          role: 'Giáo viên Tiếng Anh & Phát triển Học liệu',
          place: 'Annateca',
          orgIntro: 'Trung tâm & môi trường chăm sóc – giáo dục sớm ứng dụng phương pháp Montessori dành cho trẻ mầm non (9 tháng – 6 tuổi).',
          orgPrestige: 'Định hướng chuẩn mực với hệ thống giáo cụ đa lĩnh vực Ngôn ngữ, Văn hóa, Giác quan và Thực hành cuộc sống.',
          roleDetail: '500+ giờ giảng dạy tiếng Anh trực tiếp & thiết kế hơn 20 bộ giáo cụ Montessori song ngữ phù hợp từng giai đoạn phát triển của bé.',
          summary: '500+ giờ giảng dạy & thiết kế 20+ bộ giáo cụ Montessori song ngữ.',
        },
        {
          id: 'private-1on1',
          period: '08/2023 – Hiện tại',
          role: 'Giáo viên Tiếng Anh 1:1 Cá nhân hóa',
          place: 'Kayla Phonics · Thủ Đức · Biên Hòa · Online',
          orgIntro: 'Lớp học tiếng Anh 1:1 do cô Kayla trực tiếp sáng lập và giảng dạy chuyên sâu Phonics, Oxford Reading Tree & Montessori.',
          orgPrestige: 'Đồng hành cùng 50+ học sinh mầm non – tiểu học, hơn 15 bé gắn bó trung bình trên 1 năm.',
          roleDetail: 'Cá nhân hóa 100% tốc độ, chủ đề và giáo cụ theo tính cách riêng từng bé; báo cáo tiến độ chi tiết sau mỗi buổi học.',
          summary: '50+ học sinh mầm non – tiểu học, 15+ bé gắn bó trên 1 năm.',
        },
        {
          id: 'yaho',
          period: '2021',
          role: 'Play Tutor · Danh hiệu “The Best Tutor of June 2021”',
          place: 'YAHO!',
          orgIntro: 'Nền tảng kết nối gia sư tương tác & Play Tutor dành cho trẻ em tại Việt Nam.',
          orgPrestige: 'Hệ thống đánh giá định kỳ khắt khe dựa trên mức độ hài lòng của phụ huynh, tỷ lệ duy trì lớp và sự tiến bộ thực tế của bé.',
          roleDetail: 'Đạt danh hiệu xuất sắc “THE BEST TUTOR OF JUNE (06.2021)” toàn hệ thống YAHO! và tham gia xây dựng học liệu tương tác (4 tháng).',
          proofImage: '/assets/aistudio/468737437_901283982144056_391979848933425274_n_658fe3ba.jpg',
          proofCaption: 'Thành tích: The Best Tutor of June (06.2021) · YAHO!',
          summary: 'Đạt danh hiệu The Best Tutor of June (06.2021) tại YAHO!.',
        },
        {
          id: 'kyna',
          period: '2021 – 2024',
          role: 'Giáo viên Tiếng Anh Trực tuyến',
          place: 'Kyna English',
          orgIntro: 'Nền tảng học tiếng Anh trực tuyến 1:1 cho trẻ em hàng đầu Việt Nam (thuộc Kyna Group).',
          orgPrestige: 'Phục vụ hàng trăm nghìn học viên nhỏ tuổi với giáo trình tương tác chuẩn quốc tế.',
          roleDetail: 'Trực tiếp giảng dạy tiếng Anh giao tiếp & nền tảng Phonics online cho trẻ em (tổng cùng SpeakWell đạt ~420 giờ dạy).',
          summary: 'Giảng dạy tiếng Anh online 1:1 cho trẻ em tại Kyna English.',
        },
        {
          id: 'speakwell',
          period: '2021 – 2024',
          role: 'Giáo viên Tiếng Anh Trực tuyến',
          place: 'SpeakWell',
          orgIntro: 'Hệ thống đào tạo tiếng Anh giao tiếp & phản xạ trực tuyến dành cho học sinh tiểu học.',
          orgPrestige: 'Định hướng rèn phát âm chuẩn, sự tự tin giao tiếp và thói quen nói tiếng Anh tự nhiên.',
          roleDetail: 'Phụ trách các lớp phản xạ nói & Phonics online (~420 giờ giảng dạy kết hợp cùng Kyna English).',
          summary: 'Giảng dạy tiếng Anh phản xạ & Phonics trực tuyến tại SpeakWell.',
        },
        {
          id: 'funix',
          period: '2021 – 2024',
          role: 'Mentor Hỗ trợ Học tập',
          place: 'FUNiX (A member of FPT Education)',
          orgIntro: 'Trường đại học trực tuyến đầu tiên tại Việt Nam, thành viên của Tổ chức Giáo dục FPT (FPT Education).',
          orgPrestige: 'Áp dụng mô hình đào tạo “Learn with Mentors” uy tín với mạng lưới chuyên gia & học viên toàn quốc.',
          roleDetail: 'Mentor đồng hành, giải đáp thắc mắc và theo sát tiến độ học viên (~70 giờ mentoring).',
          summary: 'Mentor hỗ trợ học viên tại FUNiX · FPT Education (~70 giờ).',
        },
        {
          id: 'agena',
          period: '2021 – 2022',
          role: 'Thực tập sinh Phát triển Học liệu',
          place: 'AGENA English Center',
          orgIntro: 'Trung tâm Anh ngữ tập trung phát triển chương trình tiếng Anh nền tảng và giao tiếp.',
          orgPrestige: 'Chú trọng hệ thống học liệu trực quan, sát năng lực thực tế của học viên.',
          roleDetail: 'Hỗ trợ biên soạn, rà soát và thiết kế giáo cụ học tập cho các lớp tiếng Anh thiếu nhi.',
          summary: 'Tham gia phát triển học liệu giảng dạy tại AGENA English Center.',
        },
        {
          id: 'lets-do-it',
          period: '2025',
          role: 'Điều phối viên · Tìm kiếm Nhà tài trợ & Thiết kế',
          place: "Let's Do It! Ho Chi Minh City",
          orgIntro: 'Nhánh tại TP.HCM của phong trào môi trường toàn cầu Let’s Do It! World — đơn vị khởi xướng ngày hội World Cleanup Day.',
          orgPrestige: 'Quy tụ hàng triệu tình nguyện viên tại hơn 190 quốc gia; chiến dịch World Cleanup Day 21/09/2025 tại TP.HCM kết nối thành công hàng loạt thương hiệu lớn như The Body Shop, DOL Đình Lực, Laiday Refill Station, Fuwa3e, MK Plus, Tech Beat, Turn Green, FGL, NET English...',
          roleDetail: 'Đảm nhiệm 3 vai trò nòng cốt: Điều phối viên sự kiện (Local Coordinator), trực tiếp Tìm kiếm & kết nối Nhà tài trợ (Sponsorship) và Thiết kế ấn phẩm truyền thông (Design).',
          proofImage: '/assets/aistudio/image_fa350786.png',
          proofCaption: 'Thư cảm ơn Nhà tài trợ · World Cleanup Day 21.09.2025',
          summary: 'Điều phối viên, Tìm Sponsors & Thiết kế cho World Cleanup Day 2025.',
        },
        {
          id: 'capstone',
          period: '2022',
          role: 'Tình nguyện viên & Phiên dịch sự kiện',
          place: 'Capstone Education Vietnam',
          orgIntro: 'Tổ chức tư vấn giáo dục & du học quốc tế uy tín hàng đầu tại Việt Nam (thành lập bởi TS. Mark Ashwill).',
          orgPrestige: 'Tổ chức các triển lãm du học quốc tế lớn quy tụ đại diện nhiều trường đại học danh tiếng từ Mỹ, Canada, châu Âu...',
          roleDetail: 'Hỗ trợ đón tiếp, điều phối tại bàn trường và phiên dịch tiếng Anh trực tiếp giữa đại diện quốc tế với phụ huynh, học sinh.',
          summary: 'Phiên dịch & tình nguyện viên triển lãm giáo dục Capstone 2022.',
        },
      ],
      ctaExploreCurriculum: 'Xem lộ trình nội dung học',
      ctaBookTrial: 'Đăng ký học thử cho bé',
    },
    school: {
      title: 'Trường Học Vui · Nội dung học',
      subtitle: 'Khám phá lộ trình Phonics, Montessori độc lập, Great Writing và các chương trình trọng tâm',
      enrollThisPlan: 'Đăng ký chương trình này tại Quầy Lễ Tân',
      plans: [
        {
          id: 'phonics-cvc',
          code: '01',
          age: '4 – 10 tuổi',
          title: 'Phonics by Oxford Phonics World (Level 1 – 5)',
          description:
            'Làm quen âm chữ cái, quy trình ghép vần CVC, giải mã âm ghép và đọc trôi chảy theo chuẩn quốc tế.',
          highlights: [
            'Nhận diện 26 âm chữ cái & ghép vần CVC',
            'Giải mã nguyên âm dài, âm ghép Level 1–5',
            'Tập đọc sách tranh tự tin không áp lực',
          ],
        },
        {
          id: 'great-writing-assessment',
          code: '02',
          age: '7 – 14 tuổi',
          title: 'Great Writing by National Geographic',
          description:
            'Phát triển kỹ năng viết học thuật, cấu trúc câu, tổ chức đoạn văn, bài luận và tư duy phản biện.',
          highlights: [
            'Viết câu chuẩn ngữ pháp & vốn từ học thuật',
            'Xây dựng đoạn văn logic và bài luận mạch lạc',
            'Rèn tư duy phản biện qua các chủ đề thực tế',
          ],
        },
        {
          id: 'bilingual-montessori',
          code: '03',
          age: '9 tháng – 4 tuổi',
          title: 'Montessori Song ngữ',
          description:
            'Khám phá Ngôn ngữ, Giác quan, Văn hóa qua 20+ bộ giáo cụ thực hành trực quan tự phát triển.',
          highlights: [
            'Giáo cụ song ngữ an toàn, thẩm mỹ',
            'Học qua chạm – nghe – vận động dịu dàng',
            'Đa dạng hoạt động đúng nhịp phát triển đầu đời',
          ],
        },
        {
          id: 'read-and-play',
          code: '04',
          age: '3 – 8 tuổi',
          title: 'Read and Play',
          description:
            'Đọc truyện tranh tiếng Anh tương tác kết hợp trò chơi đóng vai và phản xạ giao tiếp tự nhiên.',
          highlights: [
            'Đọc truyện tranh theo chủ đề gần gũi',
            'Kể chuyện, đóng vai & mở rộng từ vựng',
            'Nuôi dưỡng niềm yêu thích đọc sách tiếng Anh',
          ],
        },
        {
          id: 'arts-and-craft',
          code: '05',
          age: '3 – 10 tuổi',
          title: 'Arts & Craft (Tiếng Anh qua Thủ công sáng tạo)',
          description:
            'Học từ vựng, mẫu câu chỉ dẫn và giao tiếp tự nhiên trong quá trình cắt dán, vẽ và làm đồ thủ công.',
          highlights: [
            'Học tiếng Anh qua thực hành thủ công sáng tạo',
            'Phát triển vận động tinh và tư duy thẩm mỹ',
            'Mang về sản phẩm tự tay làm sau mỗi buổi học',
          ],
        },
      ],
    },
    postOffice: {
      title: 'Bưu Điện · Học phí',
      subtitle: 'Bưu điện thư tín học phí — so sánh minh bạch thời lượng, tần suất và quyền lợi',
      formatOnline: 'Trực tuyến 1:1',
      formatOffline: 'Tại nhà (Q9 – Q2 · bán kính 5km)',
      onlinePrice: '120.000đ – 200.000đ / buổi',
      offlinePrice: '200.000đ – 300.000đ / giờ',
      onlineNote:
        'Học 1:1 tương tác qua Zoom/Meet cùng bài giảng Phonics, trò chơi ghép âm và thẻ từ thiết kế riêng.',
      offlineNote:
        'Ưu tiên trục Vinhomes Grand Park (Q9) đến The Vista An Phú (Q2) & bán kính 5km — Kayla mang bộ học liệu Montessori song ngữ đến lớp.',
      includedTitle: 'Mỗi lá thư buổi học bao gồm',
      includedItems: [
        'Đánh giá nhẹ nhàng và xây lộ trình riêng theo độ tuổi của bé.',
        'Sử dụng trọn bộ học liệu Montessori song ngữ tự phát triển.',
        'Thẻ từ vựng, phiếu bài tập và học liệu thủ công / Read & Play thiết kế riêng.',
        'Nhắn gửi nhận xét tiến bộ chi tiết cho ba mẹ sau mỗi buổi.',
      ],
      goToReceptionBtn: 'Đến Quầy Lễ Tân để đăng ký',
    },
    garden: {
      title: 'Vườn Feedback',
      subtitle:
        'Nông trại rau củ & hoa — hiển thị đánh giá thực tế do phụ huynh và Kayla trực tiếp cập nhật',
      pickPlantHint: 'Lọc theo loại cây trồng hoặc nhấp từng luống để xem chi tiết:',
      uploadBtn: 'Gửi Feedback mới',
      uploadTitle: 'Gieo hạt Feedback thực tế vào nông trại',
      cropSelectLabel: 'Chọn loại cây / hoa',
      cropLabels: {
        carrot: 'Cà rốt',
        hydrangea: 'Cẩm tú cầu',
        tomato: 'Cà chua bi',
        rose: 'Hoa hồng đào',
        lettuce: 'Xà lách xanh',
        tulip: 'Hoa tulip',
      },
      filters: {
        all: 'Tất cả',
        flowers: 'Vườn Hoa',
        vegetables: 'Vườn Rau củ',
      },
      parentLabel: 'Tên phụ huynh',
      parentPlaceholder: 'VD: Mẹ bé Minh Anh',
      contextLabel: 'Độ tuổi bé & khu vực',
      contextPlaceholder: 'VD: 5 tuổi · Masteri An Phú',
      quoteLabel: 'Nội dung Feedback',
      quotePlaceholder: 'Chia sẻ trải nghiệm học của bé (tối thiểu 8 ký tự)...',
      saveCropBtn: 'Lưu Feedback vào Vườn',
      savingCropBtn: 'Đang lưu...',
      cancelBtn: 'Huỷ',
      emptySlotTitle: 'Chưa có Feedback được đăng trong mục này',
      emptySlotDesc:
        'Để giữ sự trung thực tuyệt đối, Kayla không hiển thị lời chứng thực giả định. Phụ huynh đã học cùng cô có thể bấm "Gửi Feedback mới" để trồng luống hoa/rau đầu tiên.',
      emptyFilteredDesc: 'Không có Feedback nào thuộc nhóm cây đang lọc.',
      verifiedNotice: 'Chỉ hiển thị đánh giá thực tế được gửi và lưu trên hệ thống.',
      loadingText: 'Đang tải khu vườn Feedback...',
      errorText: 'Không thể kết nối máy chủ để tải Feedback.',
      submitErrorText: 'Vui lòng nhập tên phụ huynh và nội dung tối thiểu 8 ký tự.',
      crops: [],
    },
    receptionist: {
      title: 'Quầy Lễ Tân · Đăng ký Tư vấn & Học thử',
      subtitle: 'Điền thông tin gia đình và chọn khung giờ học thử trống trên lịch thực tế của cô Kayla',
      formTitle: 'Phiếu đăng ký Tư vấn & Học thử',
      planLabel: 'Lộ trình chính',
      sectionATitle: 'A. Thông tin Phụ huynh & Học viên',
      sectionBTitle: 'B. Hình thức & Khu vực học (có thể chọn nhiều)',
      sectionCTitle: 'C. Chương trình học mong muốn (có thể chọn nhiều)',
      sectionDTitle: 'D. Lịch học mong muốn chung',
      sectionDHint: 'Lịch tuần từ Chủ Nhật – Thứ 6 · Thứ 3 chỉ mở Chiều (15:00 – 17:45) · Thứ 7 nghỉ nên ẩn khỏi lịch.',
      parentNameLabel: 'Họ và tên Phụ huynh',
      parentNamePlaceholder: 'VD: Chị Lan / Anh Minh',
      childLabel: 'Tên & Độ tuổi của bé',
      childPlaceholder: 'VD: Bé Bông (5 tuổi)',
      childNameOnlyLabel: 'Tên bé',
      childNameOnlyPlaceholder: 'VD: Bé Bông / Minh Anh',
      childGenderLabel: 'Giới tính của bé',
      genderBoy: 'Bé trai',
      genderGirl: 'Bé gái',
      birthYearLabel: 'Năm sinh',
      birthYearPlaceholder: 'VD: 2020',
      nationalityLabel: 'Quốc tịch của bé',
      nationalityPlaceholder: 'VD: Việt Nam / Hàn Quốc / Song tịch',
      parentEmailLabel: 'Email Phụ huynh',
      parentEmailPlaceholder: 'VD: parent@gmail.com',
      childSchoolLabel: 'Trường bé đang theo học',
      childSchoolPlaceholder: 'VD: MN Hoa Mai / TH Lê Quý Đôn',
      livingAreaLabel: 'Địa chỉ / Khu vực hiện tại bé đang sinh sống & muốn học',
      livingAreaPlaceholder: 'VD: Vinhomes Grand Park (Q9), The Vista An Phú (Q2), Lumiere Riverside...',
      englishLevelLabel: 'Trình độ tiếng Anh hiện tại của bé',
      englishLevels: [
        'Chưa từng tiếp xúc tiếng Anh (Beginner)',
        'Nhận biết chữ cái & từ vựng cơ bản (Pre-A1)',
        'Đã học qua Phonics / Bắt đầu ghép vần',
        'Đọc hiểu truyện ngắn & giao tiếp câu đơn (A1)',
        'Khá · Viết đoạn văn & giao tiếp tự tin (A2)',
        'Giỏi · Đọc viết học thuật tốt (B1)',
        'Xuất sắc · Giao tiếp & viết luận nâng cao (B2+)',
        'Song ngữ / Tương đương bản ngữ (Bilingual)',
      ],
      contactLabel: 'SĐT / Zalo / KakaoTalk liên lạc của Phụ huynh',
      contactPlaceholder: 'VD: 0901234567 hoặc KakaoTalk ID',
      areaLabel: 'Hình thức & Khu vực học',
      areas: ['Vinhomes Grand Park (Q9)', 'The Vista An Phú (Q2)', 'Lumière Riverside (Q2)', 'Masteri An Phú (Q2)', 'Estella & Cantavil (Q2)', 'The Global City (Q2)', 'Q2 Residences Thảo Điền', 'Học Online'],
      areaOptions: ['Vinhomes Grand Park (Q9)', 'The Vista An Phú (Q2)', 'Lumière Riverside (Q2)', 'Masteri An Phú (Q2)', 'Estella & Cantavil (Q2)', 'The Global City (Q2)', 'Q2 Residences Thảo Điền', 'Học Online'],
      scheduleLabel: 'Khung lịch ưu tiên',
      schedules: [
        'Tối trong tuần (18:00 – 20:30)',
        'Chiều trong tuần (15:00 – 17:45)',
        'Chủ Nhật',
        'Linh hoạt · Trao đổi thêm',
      ],
      goalLabel: 'Ghi chú / Mục tiêu của bé (tuỳ chọn)',
      goalPlaceholder: 'VD: Bé mới làm quen Phonics, hơi nhút nhát...',
      submitBtn: 'Gửi Đăng Ký',
      submittingBtn: 'Đang gửi đăng ký...',
      errors: {
        parentNameRequired: 'Vui lòng nhập họ và tên phụ huynh.',
        parentEmailRequired: 'Vui lòng nhập email phụ huynh để nhận xác nhận lịch học thử.',
        parentEmailInvalid: 'Địa chỉ email phụ huynh chưa hợp lệ.',
        childRequired: 'Vui lòng nhập tên và độ tuổi của bé.',
        contactRequired: 'Vui lòng nhập SĐT / Zalo hoặc KakaoTalk để Kayla liên hệ.',
        contactInvalid: 'Vui lòng nhập SĐT (từ 8 chữ số) hoặc KakaoTalk ID hợp lệ.',
        scheduleRequired: 'Vui lòng chọn khung lịch ưu tiên.',
        serverFailed: 'Không thể lưu đăng ký lên máy chủ. Vui lòng thử lại hoặc nhắn qua Zalo/Gmail/KakaoTalk.',
      },
      successTitle: 'Đã gửi & ghi nhận đăng ký học thử thành công!',
      successDesc: 'Toàn bộ phiếu đăng ký đã được tự động gửi về email của cô Kayla (nnpthu.contact@gmail.com) và cô sẽ chủ động liên hệ lại với ba mẹ.',
      emailSavedNote: 'Để trao đổi nhanh hơn và chốt lịch sớm hơn, ba mẹ hãy nhắn cô qua KakaoTalk (ID: kaylakayla) nhé!',
      receiptCodeLabel: 'Mã phiếu',
      summaryChildLabel: 'Học viên',
      summaryLivingAreaLabel: 'Khu vực sinh sống & học',
      summaryAreasLabel: 'Khu vực / Hình thức',
      summaryPathwaysLabel: 'Chương trình chọn',
      summarySlotsLabel: 'Giờ học thử đã chọn',
      savedHeading: 'Phiếu bạn đã gửi trong phiên này',
      clearBtn: 'Ẩn lịch sử phiên',
      directConnectTitle: 'Liên hệ trực tiếp với Kayla',
      directConnectSub: 'Khuyến khích nhắn qua KakaoTalk (kaylakayla) để trao đổi nhanh hơn và chốt lịch học thử sớm hơn!',
      zaloLabel: 'Nhắn Zalo',
      zaloTitle: 'Mở Zalo Kayla',
      gmailLabel: 'Gửi Gmail',
      gmailTitle: 'Soạn email đến nnpthu.contact@gmail.com',
      kakaoLabel: 'KakaoTalk',
      kakaoTitle: 'Xem KakaoTalk ID: kaylakayla',
      copyIdLabel: 'Copy ID',
      copiedIdLabel: 'Đã sao chép!',
      areaBadgeLabel: 'Khu vực hỗ trợ',
      areaBadgeValue: 'Vinhomes Grand Park (Q9) – The Vista An Phú (Q2) · 5km · Online',
    },
    gmailPopup: {
      title: 'Gửi thư đến Kayla Phonics',
      subtitle: 'Hộp thư tư vấn lịch học & học phí',
      toLabel: 'Người nhận',
      copyBtn: 'Sao chép',
      copiedLabel: 'Đã chép!',
      subjectLabel: 'Tiêu đề thư',
      subjectDefault: 'Kayla Phonics - Tư vấn lộ trình & học phí cho bé',
      messageLabel: 'Lời nhắn của ba mẹ',
      messagePlaceholder: 'VD: Mình muốn hỏi lịch học Phonics cho bé 5 tuổi tại The Vista An Phú...',
      openMailAppBtn: 'Mở ứng dụng Gmail / Mail',
      closeBtn: 'Đóng',
    },
    partnerPond: {
      title: 'Hồ Gia Sư · Hồ sơ Giáo viên',
      subtitle: 'Hồ sơ xác thực của cô Kayla Phonics và mạng lưới gia sư được giới thiệu',
      introNote: 'Hồ sơ giáo viên chính thức & các liên kết đồng nghiệp đã thêm:',
      visitProfileBtn: 'Mở liên kết hồ sơ',
      bookConsultBtn: 'Đặt lịch tư vấn 1:1 với Kayla',
      teachingStyleLabel: 'Phong cách giảng dạy',
      teachingStyleText:
        'Chậm rãi, tôn trọng nhịp cảm xúc của trẻ, kết hợp 20+ bộ giáo cụ Montessori song ngữ tự thiết kế và truyện tranh minh họa sinh động.',
      highlightsTitle: 'Chuyên môn & Kinh nghiệm đã xác minh',
      highlights: [
        '1,300+ giờ giảng dạy & mentor; 500+ giờ dạy & thiết kế học liệu Montessori tại Annateca.',
        'Chứng nhận SuperTeachers with AI (Đại sứ quán Hoa Kỳ tại TP. Hồ Chí Minh & STEAM for Vietnam).',
        'Giáo viên Writing Online tại Coremath Academy (từ 10/12/2026) · EF SET 4 kỹ năng C1 · Cử nhân Tài chính – Ngân hàng (ĐH Kinh tế - Luật, ĐHQG TP.HCM).',
      ],
      addTutorBtn: 'Thêm liên kết gia sư đối tác',
      addTutorTitle: 'Thêm hồ sơ gia sư đối tác thực tế vào hồ',
      tutorNameLabel: 'Tên thầy / cô giáo',
      tutorNamePlaceholder: 'VD: Cô / Thầy ...',
      specialtyLabel: 'Môn học & Độ tuổi',
      specialtyPlaceholder: 'VD: Âm nhạc / Toán tư duy · 4–8 tuổi',
      areaLabel: 'Khu vực',
      areaPlaceholder: 'VD: Masteri An Phú · Online',
      bioLabel: 'Giới thiệu ngắn',
      bioPlaceholder: 'Mô tả kinh nghiệm và phong cách dạy...',
      linkLabel: 'Đường dẫn liên kết hồ sơ (URL)',
      linkPlaceholder: 'https://...',
      saveTutorBtn: 'Lưu vào Hồ Gia Sư',
      savingTutorBtn: 'Đang lưu...',
      cancelBtn: 'Huỷ',
      emptyNetworkTitle: 'Chưa có hồ sơ gia sư đối tác nào được thêm',
      emptyNetworkDesc:
        'Mục này chỉ hiển thị thông tin thật của các thầy cô đối tác do Kayla trực tiếp xác minh và thêm vào.',
      submitErrorText: 'Vui lòng nhập đầy đủ tên gia sư và chuyên môn.',
      tutors: [
        {
          id: 'whale-lagoon',
          speciesName: 'Cá Voi Xanh · Giáo viên chính',
          fishColor: '#2884D4',
          tutorName: 'Kayla Phonics',
          specialty: 'Phonics CVC · Great Writing · Montessori Song ngữ 1:1',
          area: 'Vinhomes Grand Park (Q9) – The Vista An Phú (Q2) · 5km · Online',
          bio: 'Giáo viên tiếng Anh mầm non & tiểu học với 1,300+ giờ giảng dạy, 50+ học sinh đã đồng hành và 20+ bộ học liệu Montessori song ngữ tự phát triển.',
          linkUrl: 'https://zalo.me/84777219727',
          isHost: true,
        },
      ],
    },
    common: {
      close: 'Đóng',
      backToOverview: 'Quay về toàn cảnh',
      retry: 'Thử lại',
      contactChannelsHeading: 'Kết nối Kayla Phonics',
      zaloShort: 'Zalo',
      gmailShort: 'Gmail',
      kakaoShort: 'KakaoTalk',
      copyIdBtn: 'Copy ID',
      copiedIdBtn: 'Đã sao chép',
      footerNote: 'Vinhomes Grand Park (Q9) – The Vista An Phú (Q2) · bán kính 5km · Online',
    },
  },
  en: {
    header: {
      brand: 'Kayla Phonics',
      tagline: '1:1 Kids English · Phonics & Montessori Town',
      regionBadge: 'Vinhomes Grand Park · The Vista An Phú',
      inspiration: 'Inspiration',
      bookTrialCta: 'Book Trial',
      landmarks: {
        'house-of-coffee': 'House of Coffee',
        'school-of-joy': 'School of Joy',
        'post-office': 'Post Office',
        'garden-of-feedback': 'Garden of Feedback',
        receptionist: 'Receptionist',
        playground: 'Playground',
        'shop-house': 'Shop House',
      },
    },
    map: {
      welcomeBanner: 'Kayla Phonics English Learning Town',
      tapHint: 'Click any building or garden bed in town to explore details',
      alpacaGreeting:
        'Hello parents and kids! I am Kayla Alpaca. Visit House of Coffee to meet me, or explore the Garden of Feedback!',
      bunnyGreetings: [
        'We tend the Garden of Feedback beds waiting for real parent notes!',
        'School of Joy holds 20+ handmade bilingual Montessori kits and a 5-stage roadmap!',
        'The Post Office keeps our tuition letters (200k–300k VND / hour)!',
      ],
      landmarkSubtitles: {
        'house-of-coffee': 'About Kayla & Overview',
        'school-of-joy': 'Book Library · Curriculum',
        'post-office': 'Tuition comparison',
        'garden-of-feedback': 'Verified Parent Feedback',
        receptionist: 'Book Trial & Contact',
        playground: 'Peaceful Town Park',
        'shop-house': 'Shopee Books & Toys',
      },
      lagoonSign: {
        title: 'Tutor Profiles',
        subtitle: 'Kayla & Verified Network',
      },
      openLabel: 'Open',
      presets: {
        overview: 'Overview',
        plaza: 'Town Plaza',
        garden: 'Feedback Garden',
        lagoon: 'Lagoon',
      },
      dockNav: {
        overview: 'Overview',
        'house-of-coffee': 'About',
        'school-of-joy': 'Book Library',
        'post-office': 'Pricing',
        'garden-of-feedback': 'Feedback',
        receptionist: 'Register',
        playground: 'Playground',
        'shop-house': 'Shop House',
        lagoon: 'Tutors',
        inspiration: 'Inspiration',
      },
      controls: {
        pauseAnimals: 'Pause Animals',
        playAnimals: 'Play Animals',
        resetView: 'Overview',
        hideControls: 'Hide',
        showControls: 'Map Tools',
        toggleLabels: 'Labels',
        dragHint: 'Drag to orbit 3D · Scroll to zoom',
        soundLabel: 'Sound',
        soundEnableAria: 'Turn on English Learning Island ambient sound',
        soundDisableAria: 'Turn off English Learning Island ambient sound',
        reducedMotionLabel: 'Reduced motion',
        reducedMotionEnableAria: 'Enable reduced-motion calm mode',
        reducedMotionDisableAria: 'Disable reduced-motion mode',
        view2dLabel: '2D Map',
        view3dLabel: '3D Town',
      },
      viewMode: {
        webglFallbackBanner:
          'Showing our calm 2D Town Map (WebGL not active) — every learning section and booking tool works smoothly.',
        map2dTitle: 'Kayla Phonics Town Map (2D Mode)',
        map2dSubtitle: 'Select any cottage or pond spot to explore full details',
      },
      journey: {
        heading: 'Guided Journey',
        steps: [
          { id: 'house-of-coffee', label: 'Discover' },
          { id: 'school-of-joy', label: 'Book Library' },
          { id: 'lagoon', label: 'Tutors' },
          { id: 'post-office', label: 'Pricing' },
          { id: 'garden-of-feedback', label: 'Feedback' },
          { id: 'inspiration', label: 'Inspiration' },
          { id: 'receptionist', label: 'Book Trial' },
        ],
      },
      animalQuotes: {
        'kayla-chibi': {
          name: 'Teacher Kayla',
          line: 'Hello! I am Kayla — visit House of Coffee to meet me or stop by Receptionist to book a 1:1 trial!',
        },
        'kayla-alpaca': {
          name: 'Kayla Alpaca',
          line: 'Hello! I stroll around the central plaza — tap House of Coffee to meet Kayla!',
        },
        'bunny-sage': {
          name: 'Sage Apron Bunny',
          line: 'Tending the Garden of Feedback beds where real parent stories take root!',
        },
        'bunny-blue': {
          name: 'Blue Apron Bunny',
          line: 'School of Joy showcases our 5-stage Phonics + Montessori roadmap and 20+ custom kits!',
        },
        'chick-yellow': {
          name: 'Sunny Chick',
          line: 'Peep! Fresh beds in the Garden of Feedback are ready for real parent notes!',
        },
        'puppy-cream': {
          name: 'Beret Puppy',
          line: 'Woof! Walk up from the sandy lagoon path right to the Receptionist desk!',
        },
        'whale-lagoon': {
          name: 'Kayla Whale',
          line: 'Splash! Tap the lagoon to view Kayla’s verified tutor profile and book a consultation!',
        },
        'fish-slot-1': {
          name: 'Coral Clownfish',
          line: 'Swimming in the Tutor Lagoon — tap to inspect verified teacher credentials!',
        },
        'fish-slot-2': {
          name: 'Sunny Goldfish',
          line: 'Every fish slot only shows real, verified tutor profiles added directly by Kayla.',
        },
        'fish-slot-3': {
          name: 'Jade Koi Fish',
          line: 'Curious about 1:1 Phonics & Montessori? Open the lagoon card to book a friendly chat!',
        },
      },
    },
    coffee: {
      title: 'House of Coffee · About',
      subtitle: 'What Kayla Phonics is, our ENTP creative-structured style, and 1:1 learning value',
      tabs: {
        about: 'Overview & Bio',
        credentials: 'Degrees & Certificates',
        journey: 'Teaching Journey',
      },
      fullName: 'Kayla Phonics',
      nickname: 'Preschool & Primary English Tutor · ENTP',
      bio: 'I’m Kayla (MBTI: ENTP) — specializing in CVC Phonics, Writing, and 1:1 English tutoring for preschool and primary learners, enriched by 20+ bilingual Montessori sets developed in-house. Combining structured systems-thinking from my Finance & Banking degree, EF SET 4-skill C1 English proficiency, and ENTP curiosity & agility, my lessons are lively, engaging, logical, and creatively adapted to each child.',
      metaLine: 'Vinhomes Grand Park (D9) – The Vista An Phú (D2) · 5km · Online',
      overviewCards: {
        whatIsTitle: 'What is Kayla Phonics?',
        whatIsDesc:
          'An energizing 1:1 English learning space pairing structured Phonics decoding with tactile Montessori kits and illustrated story materials tailored to your child’s curiosity.',
        audienceTitle: 'Who is it for?',
        audienceDesc:
          'Preschool & primary children (9 months – 14 years), great for curious beginners, energetic learners, early readers, and young academic writers.',
        phonicsMontessoriTitle: 'Phonics + Montessori Value',
        phonicsMontessoriDesc:
          'Instead of rote memorization, children touch sandpaper letters and miniature objects to connect sounds naturally into fluent reading.',
        oneOnOneTitle: '1:1 Lesson Benefits',
        oneOnOneDesc:
          '100% paced around your child’s attention and temperament, clear bilingual pronunciation modeling, and post-lesson parent updates.',
      },
      stats: [
        { value: '50+', label: 'Learners taught' },
        { value: '15+', label: '1+ year learners' },
        { value: '20+', label: 'Montessori sets' },
        { value: '1,300+', label: 'Teaching hours' },
      ],
      credentials: [
        {
          title: 'EF SET English Certificate (4 Skills · C1)',
          period: 'English Proficiency',
          orgIntro: 'EF Standard English Test (EF SET) — an internationally standardized English proficiency test created by EF Education First.',
          orgPrestige: 'Aligned strictly with CEFR global standards and trusted by schools and employers worldwide.',
          roleDetail: 'Achieved C1 (Advanced) across all 4 skills: Listening, Speaking, Reading & Writing.',
          description: 'EF SET 4-skills assessment (Listening, Speaking, Reading & Writing) at C1 level.',
        },
        {
          title: 'B.Bus. Finance & Banking · UEL (VNU-HCM)',
          period: '2019 – 2024',
          orgIntro: 'University of Economics and Law (UEL), a member university of Vietnam National University – Ho Chi Minh City.',
          orgPrestige: 'One of Southern Vietnam’s leading public universities in Economics, Finance, and Law.',
          roleDetail: 'Graduated in Finance & Banking — bringing structured analytical planning to every child’s curriculum.',
          description: 'University of Economics and Law, VNU-HCM.',
        },
        {
          title: 'SuperTeachers with AI (U.S. Embassy HCMC × STEAM for Vietnam)',
          period: '05 – 10/2026',
          orgIntro: 'An AI-in-education teacher program jointly hosted by the U.S. Embassy in Ho Chi Minh City and non-profit STEAM for Vietnam.',
          orgPrestige: 'National-scale initiative equipping Vietnamese educators with modern AI teaching tools.',
          roleDetail: 'Completed the full workshop series — applying AI thoughtfully to tailor flashcards, stories, and worksheets for each learner.',
          description: 'Certificate of Completion by the U.S. Embassy in Ho Chi Minh City & STEAM for Vietnam.',
        },
        {
          title: 'SDIP · Start Do It Project',
          period: '2025 – 2026',
          orgIntro: 'A youth-led community and educational workshop project (Start Do It Project).',
          orgPrestige: 'Delivered 5–6 community learning events averaging ~30 attendees each.',
          roleDetail: 'Certificate & coordination role managing 5–6 SDIP events from content planning to facilitation.',
          description: 'Certificate & coordination of 5–6 SDIP events (~30 attendees/event).',
        },
        {
          title: 'EFFI · English For Fun and Innovation (UEL)',
          period: 'University Club',
          orgIntro: 'EFFI (English For Fun and Innovation) is a student-run English club at the University of Economics and Law (UEL).',
          orgPrestige: 'A lively campus community uniting English fluency with creative workshops and interactive events.',
          roleDetail: 'Marketing Team Member — contributed campaign ideas, copywriting, and promotional outreach for club events.',
          description: 'Marketing Team Member · EFFI English Club.',
        },
        {
          title: 'YCU · Young Creativity Club UEL',
          period: 'University Club',
          orgIntro: 'Young Creativity Club (YCU) at UEL fosters creative thinking, youth projects, and campus communications.',
          orgPrestige: 'Hosts dynamic idea competitions, skill workshops, and student media campaigns across UEL.',
          roleDetail: 'Head of Media & Communications — directed content strategy, led the communications team, and grew event visibility.',
          description: 'Head of Media & Communications · YCU (UEL).',
        },
        {
          title: 'Le Quy Don High School for the Gifted · Literature Major',
          period: 'High School',
          orgIntro: 'Le Quy Don High School for the Gifted — a renowned selective academic school known for scholarly excellence.',
          orgPrestige: 'Celebrated for cultivating strong analytical thinking, expressive writing, and gifted-student achievement.',
          roleDetail: 'Literature Major — built the foundation for expressive storytelling, clear structure, and deep love of language.',
          description: 'Literature Major · Le Quy Don High School for the Gifted.',
        },
      ],
      journey: [
        {
          id: 'twinkl-ambassador',
          period: '23/12/2026 – Present',
          role: 'Twinkl Vietnam Ambassador · Twinkl Phonics Specialist',
          place: 'Twinkl Educational Publishing (UK)',
          orgIntro: 'Twinkl is a globally renowned UK educational publisher offering over 1 million classroom-ready teaching resources.',
          orgPrestige: 'Twinkl Phonics is officially approved by the UK Department for Education (DfE) and trusted by educators in 200+ countries.',
          roleDetail: 'Twinkl Vietnam Ambassador — championing Twinkl Phonics methodology and sharing practical UK-standard early reading resources with Vietnamese families and teachers.',
          summary: 'Twinkl Vietnam Ambassador specializing in Twinkl Phonics (UK DfE approved).',
        },
        {
          id: 'coremath-writing',
          period: '10/12/2026 – Present',
          role: 'Online Writing Teacher',
          place: 'Coremath Academy',
          orgIntro: 'An online academic academy specializing in analytical Math and English academic skills.',
          orgPrestige: 'Structured online cohorts with individualized essay feedback and milestone tracking.',
          roleDetail: 'Teaching online Writing classes — guiding learners through sentence craft, paragraph logic, and clear academic expression.',
          summary: 'Online Writing Teacher at Coremath Academy.',
        },
        {
          id: 'annateca',
          period: '12/2024 – Present',
          role: 'English Teacher & Material Developer',
          place: 'Annateca',
          orgIntro: 'An early childhood Montessori environment serving learners aged 9 months to 6 years.',
          orgPrestige: 'Holistic bilingual kits spanning Language, Culture, Sensorial, and Practical Life.',
          roleDetail: '500+ teaching hours and designed 20+ bilingual Montessori learning sets.',
          summary: '500+ teaching hours & 20+ bilingual Montessori sets.',
        },
        {
          id: 'private-1on1',
          period: '08/2023 – Present',
          role: 'Private 1:1 English Teacher',
          place: 'Kayla Phonics · Thu Duc · Bien Hoa · Online',
          orgIntro: 'Founder-led 1:1 English program specializing in Phonics, Oxford Reading Tree & Montessori.',
          orgPrestige: 'Taught 50+ preschool and primary learners with 15+ staying over a year on average.',
          roleDetail: 'Tailors every lesson pace, story, and hands-on activity to each child with detailed post-class updates.',
          summary: '50+ learners taught, 15+ retained over 1 year.',
        },
        {
          id: 'yaho',
          period: '2021',
          role: 'Play Tutor · “The Best Tutor of June 2021”',
          place: 'YAHO!',
          orgIntro: 'An interactive tutoring and Play Tutor platform for children in Vietnam.',
          orgPrestige: 'Monthly top-tutor awards judged strictly on parent satisfaction, retention, and learner outcomes.',
          roleDetail: 'Honored as “THE BEST TUTOR OF JUNE (06.2021)” system-wide, plus 4 months building playful learning materials.',
          proofImage: '/assets/aistudio/468737437_901283982144056_391979848933425274_n_658fe3ba.jpg',
          proofCaption: 'Award: The Best Tutor of June (06.2021) · YAHO!',
          summary: 'Awarded The Best Tutor of June (06.2021) at YAHO!.',
        },
        {
          id: 'kyna',
          period: '2021 – 2024',
          role: 'Online English Teacher',
          place: 'Kyna English',
          orgIntro: 'One of Vietnam’s largest 1:1 online English platforms for children (Kyna Group).',
          orgPrestige: 'Serves hundreds of thousands of young learners with interactive international curricula.',
          roleDetail: 'Delivered live 1:1 online English & Phonics lessons (~420 combined hours with SpeakWell).',
          summary: 'Live 1:1 online English lessons at Kyna English.',
        },
        {
          id: 'speakwell',
          period: '2021 – 2024',
          role: 'Online English Teacher',
          place: 'SpeakWell',
          orgIntro: 'An online communicative English and speaking-confidence program for primary learners.',
          orgPrestige: 'Focused on clear pronunciation, active listening, and natural everyday speaking.',
          roleDetail: 'Taught speaking & Phonics sessions online (~420 combined hours with Kyna English).',
          summary: 'Online communicative & Phonics instruction at SpeakWell.',
        },
        {
          id: 'funix',
          period: '2021 – 2024',
          role: 'Learning Mentor',
          place: 'FUNiX (A member of FPT Education)',
          orgIntro: 'Vietnam’s first online university, a proud member of FPT Education.',
          orgPrestige: 'Pioneered the “Learn with Mentors” model across Vietnam.',
          roleDetail: 'Mentored learners with personalized guidance and Q&A support (~70 hours).',
          summary: 'Mentor at FUNiX · FPT Education (~70 hours).',
        },
        {
          id: 'agena',
          period: '2021 – 2022',
          role: 'Curriculum Intern',
          place: 'AGENA English Center',
          orgIntro: 'An English center dedicated to strong foundational and communicative English.',
          orgPrestige: 'Emphasizes clear, visual, level-appropriate learning materials.',
          roleDetail: 'Assisted in drafting, reviewing, and designing lesson materials for kids classes.',
          summary: 'Curriculum & material development intern at AGENA.',
        },
        {
          id: 'lets-do-it',
          period: '2025',
          role: 'Coordinator · Sponsorship & Design',
          place: "Let's Do It! Ho Chi Minh City",
          orgIntro: 'The HCMC chapter of global environmental movement Let’s Do It! World — organizer of World Cleanup Day.',
          orgPrestige: 'Mobilizes millions of volunteers in 190+ countries; HCMC World Cleanup Day (21/09/2025) partnered with The Body Shop, DOL, Laiday Refill Station, Fuwa3e, MK Plus, Tech Beat, Turn Green, FGL, NET English & more.',
          roleDetail: 'Served as Coordinator, Sponsorship Lead (finding & securing sponsors), and Graphic Designer for campaign materials.',
          proofImage: '/assets/aistudio/image_fa350786.png',
          proofCaption: 'Sponsor Thank-You Banner · World Cleanup Day 21.09.2025',
          summary: 'Coordinator, Sponsorship & Design for World Cleanup Day 2025.',
        },
        {
          id: 'capstone',
          period: '2022',
          role: 'Volunteer & Event Interpreter',
          place: 'Capstone Education Vietnam',
          orgIntro: 'A premier international education & study-abroad consultancy in Vietnam.',
          orgPrestige: 'Hosts major fairs linking Vietnamese families with global universities in the US, Canada, and Europe.',
          roleDetail: 'Provided real-time English interpretation and event coordination between university reps and families.',
          summary: 'Interpreter & volunteer at Capstone Vietnam 2022.',
        },
      ],
      ctaExploreCurriculum: 'Explore Curriculum Roadmap',
      ctaBookTrial: 'Book a Trial Lesson',
    },
    school: {
      title: 'School of Joy · Curriculum',
      subtitle: 'Explore Phonics, standalone Montessori, Great Writing, and our core learning pathways',
      enrollThisPlan: 'Register this pathway at Receptionist',
      plans: [
        {
          id: 'phonics-cvc',
          code: '01',
          age: 'Ages 4 – 10',
          title: 'Phonics by Oxford Phonics World (Level 1 – 5)',
          description:
            'Letter sounds, CVC blending, vowel teams, and confident storybook reading across Levels 1–5.',
          highlights: [
            '26 letter sounds & CVC blending',
            'Long vowels, digraphs & combinations (Levels 1–5)',
            'Stress-free early storybooks',
          ],
        },
        {
          id: 'great-writing-assessment',
          code: '02',
          age: 'Ages 7 – 14',
          title: 'Great Writing by National Geographic',
          description:
            'Sentence construction, grammar accuracy, academic vocabulary, paragraph organization, and essay writing.',
          highlights: [
            'Accurate sentences & rich vocabulary',
            'Structured paragraphs & essays',
            'Critical thinking & real-world prompts',
          ],
        },
        {
          id: 'bilingual-montessori',
          code: '03',
          age: '9m – 4 yrs',
          title: 'Bilingual Montessori',
          description:
            'Hands-on Language, Sensorial, and Cultural discovery with 20+ custom bilingual kits.',
          highlights: [
            'Safe, tactile bilingual sets',
            'Sensory & gentle movement learning',
            'Matched to early developmental pace',
          ],
        },
        {
          id: 'read-and-play',
          code: '04',
          age: 'Ages 3 – 8',
          title: 'Read and Play',
          description:
            'Interactive picture-book reading paired with playful storytelling, role-play, and natural speaking.',
          highlights: [
            'Illustrated storybooks by interest',
            'Role-play & natural spoken phrasing',
            'Nurtures a lifelong joy of reading',
          ],
        },
        {
          id: 'arts-and-craft',
          code: '05',
          age: 'Ages 3 – 10',
          title: 'Arts & Craft (Creative English Crafts)',
          description:
            'Learn English vocabulary, step-by-step instructions, and conversational expressions through hands-on crafting.',
          highlights: [
            'Hands-on creative projects in English',
            'Builds fine motor skills & creativity',
            'Take-home handmade keepsake each class',
          ],
        },
      ],
    },
    postOffice: {
      title: 'Post Office · Tuition',
      subtitle: 'Compare duration, frequency, format, and included Montessori benefits clearly',
      formatOnline: 'Online 1:1',
      formatOffline: 'In-person (D9 – D2 · 5km radius)',
      onlinePrice: '120,000 – 200,000 VND / session',
      offlinePrice: '225,000 – 285,000 VND / hour',
      onlineNote:
        'Live 1:1 via Zoom/Meet with interactive Phonics slides, blending games, and custom flashcards.',
      offlineNote:
        'Prioritizing Vinhomes Grand Park (D9) to The Vista An Phú (D2) & 5km radius — Kayla brings bilingual Montessori kits to every lesson.',
      includedTitle: 'Included in every lesson letter',
      includedItems: [
        'Gentle assessment and tailored path for your child’s age.',
        'Hands-on use of Kayla’s in-house bilingual Montessori sets.',
        'Custom flashcards, craft guides, and Read & Play story worksheets.',
        'Detailed parent progress note after every session.',
      ],
      goToReceptionBtn: 'Go to Receptionist to Enroll',
    },
    garden: {
      title: 'Garden of Feedback',
      subtitle:
        'Real parent feedback farm — filter by plant type, read verified notes, or share your family’s experience',
      pickPlantHint: 'Filter crops or click any planted bed to read full feedback:',
      uploadBtn: 'Share Feedback',
      uploadTitle: 'Plant a Real Parent Feedback Note',
      cropSelectLabel: 'Choose vegetable or flower',
      cropLabels: {
        carrot: 'Carrot',
        hydrangea: 'Hydrangea',
        tomato: 'Cherry Tomato',
        rose: 'Peach Rose',
        lettuce: 'Fresh Lettuce',
        tulip: 'Pastel Tulip',
      },
      filters: {
        all: 'All',
        flowers: 'Flowers',
        vegetables: 'Vegetables',
      },
      parentLabel: 'Parent Name',
      parentPlaceholder: "e.g. Minh Anh's Mom",
      contextLabel: 'Child Age & Area',
      contextPlaceholder: 'e.g. Age 5 · Masteri An Phú',
      quoteLabel: 'Feedback Message',
      quotePlaceholder: 'Share real experience from class (at least 8 characters)...',
      saveCropBtn: 'Save to Garden',
      savingCropBtn: 'Saving...',
      cancelBtn: 'Cancel',
      emptySlotTitle: 'No published feedback here yet',
      emptySlotDesc:
        'To stay 100% honest, Kayla never invents sample testimonials. Parents who have learned with Kayla can plant the first real note above.',
      emptyFilteredDesc: 'No parent feedback matches the selected garden filter yet.',
      verifiedNotice: 'Only authentic parent-submitted feedback saved on the server appears here.',
      loadingText: 'Loading Garden of Feedback...',
      errorText: 'Could not reach the server to load feedback.',
      submitErrorText: 'Please enter parent name and a feedback message (8+ characters).',
      crops: [],
    },
    receptionist: {
      title: 'Receptionist · Book Trial & Consultation',
      subtitle: 'Complete family details and pick your preferred open trial slots from Kayla’s schedule',
      formTitle: 'Trial & Consultation Registration Form',
      planLabel: 'Primary Learning Path',
      sectionATitle: 'A. Parent & Student Information',
      sectionBTitle: 'B. Learning Format & Area (Multi-select)',
      sectionCTitle: 'C. Desired Learning Pathways (Multi-select)',
      sectionDTitle: 'D. General Preferred Schedule',
      sectionDHint: 'Week starts Sunday – Friday · Tuesday opens Afternoon (15:00 – 17:45) only · Saturday off (hidden).',
      parentNameLabel: 'Parent Full Name',
      parentNamePlaceholder: 'e.g. Ms. Lan / Mr. Minh',
      childLabel: "Child's Name & Age",
      childPlaceholder: 'e.g. Bong (5 years old)',
      childNameOnlyLabel: "Child's Name",
      childNameOnlyPlaceholder: 'e.g. Bong / Minh Anh',
      childGenderLabel: "Child's Gender",
      genderBoy: 'Boy',
      genderGirl: 'Girl',
      birthYearLabel: 'Birth Year',
      birthYearPlaceholder: 'e.g. 2020',
      nationalityLabel: "Child's Nationality",
      nationalityPlaceholder: 'e.g. Vietnamese / Korean / Dual',
      parentEmailLabel: 'Parent Email',
      parentEmailPlaceholder: 'e.g. parent@gmail.com',
      childSchoolLabel: 'Current School',
      childSchoolPlaceholder: 'e.g. Hoa Mai Kindergarten',
      livingAreaLabel: 'Current Living Address / Study Area',
      livingAreaPlaceholder: 'e.g. Vinhomes Grand Park (D9), The Vista An Phu (D2), Lumiere Riverside...',
      englishLevelLabel: 'Current English Level',
      englishLevels: [
        'Complete Beginner (No prior exposure)',
        'Pre-A1 · Recognizes letters & basic vocabulary',
        'Early Phonics · Has started Phonics & blending',
        'A1 · Reads short stories & speaks simple sentences',
        'A2 · Confident speaking & paragraph writing',
        'B1 · Strong academic reading & structured writing',
        'B2+ · Advanced fluency & critical essay writing',
        'Bilingual / Near-Native fluency',
      ],
      contactLabel: 'Parent Phone / Zalo / KakaoTalk',
      contactPlaceholder: 'e.g. 0901234567 or KakaoTalk ID',
      areaLabel: 'Preferred Format & Area',
      areas: ['Vinhomes Grand Park (D9)', 'The Vista An Phú (D2)', 'Lumière Riverside (D2)', 'Masteri An Phú (D2)', 'Estella & Cantavil (D2)', 'The Global City (D2)', 'Q2 Residences Thảo Điền', 'Online'],
      areaOptions: ['Vinhomes Grand Park (D9)', 'The Vista An Phú (D2)', 'Lumière Riverside (D2)', 'Masteri An Phú (D2)', 'Estella & Cantavil (D2)', 'The Global City (D2)', 'Q2 Residences Thảo Điền', 'Online'],
      scheduleLabel: 'Preferred Schedule',
      schedules: [
        'Weekday Evenings (18:00 – 20:30)',
        'Weekday Afternoons (15:00 – 17:45)',
        'Sunday',
        'Flexible · Discuss further',
      ],
      goalLabel: 'Child’s Goal / Notes (optional)',
      goalPlaceholder: 'e.g. Phonics starter, gentle speaking confidence...',
      submitBtn: 'Submit Registration',
      submittingBtn: 'Submitting...',
      errors: {
        parentNameRequired: 'Please enter the parent’s full name.',
        parentEmailRequired: 'Please enter the parent email to receive confirmation.',
        parentEmailInvalid: 'Please enter a valid parent email address.',
        childRequired: "Please enter your child's name and age.",
        contactRequired: 'Please enter a phone/Zalo number or KakaoTalk ID.',
        contactInvalid: 'Please enter a valid phone number (8+ digits) or KakaoTalk ID.',
        scheduleRequired: 'Please choose a preferred schedule.',
        serverFailed: 'Unable to save registration to the server. Please try again or contact via Zalo/Gmail/KakaoTalk.',
      },
      successTitle: 'Registration submitted & slot held as Pending!',
      successDesc: 'Your full registration has been automatically sent to Kayla’s email (nnpthu.contact@gmail.com) and Kayla will reach out to you soon.',
      emailSavedNote: 'For faster replies and earlier schedule confirmation, please message Kayla on KakaoTalk (ID: kaylakayla)!',
      receiptCodeLabel: 'Receipt ID',
      summaryChildLabel: 'Student',
      summaryLivingAreaLabel: 'Living / Study Area',
      summaryAreasLabel: 'Format & Areas',
      summaryPathwaysLabel: 'Pathways',
      summarySlotsLabel: 'Selected Trial Slots',
      savedHeading: 'Submitted in this session',
      clearBtn: 'Clear list',
      directConnectTitle: 'Direct Contact',
      directConnectSub: 'Message KakaoTalk (kaylakayla) first for the fastest reply and earlier trial scheduling!',
      zaloLabel: 'Zalo',
      zaloTitle: 'Open Kayla Zalo',
      gmailLabel: 'Gmail',
      gmailTitle: 'Compose email to nnpthu.contact@gmail.com',
      kakaoLabel: 'KakaoTalk',
      kakaoTitle: 'View KakaoTalk ID: kaylakayla',
      copyIdLabel: 'Copy ID',
      copiedIdLabel: 'Copied!',
      areaBadgeLabel: 'Areas',
      areaBadgeValue: 'Vinhomes Grand Park (D9) – The Vista An Phú (D2) · 5km · Online',
    },
    gmailPopup: {
      title: 'Send Email to Kayla Phonics',
      subtitle: 'Tuition & schedule inquiry',
      toLabel: 'To',
      copyBtn: 'Copy',
      copiedLabel: 'Copied!',
      subjectLabel: 'Subject',
      subjectDefault: 'Kayla Phonics - Schedule & Tuition Inquiry',
      messageLabel: 'Message',
      messagePlaceholder: 'e.g. Looking for 1:1 Phonics classes near The Vista An Phú for a 5-year-old...',
      openMailAppBtn: 'Open Gmail / Mail App',
      closeBtn: 'Close',
    },
    partnerPond: {
      title: 'Tutor Profiles · Pond',
      subtitle: 'Verified profile for Kayla Phonics & real referred partner educators',
      introNote: 'Verified host profile & real partner referrals:',
      visitProfileBtn: 'Open Profile Link',
      bookConsultBtn: 'Book Consultation with Kayla',
      teachingStyleLabel: 'Teaching Style',
      teachingStyleText:
        'Unrushed, emotionally safe 1:1 pacing using 20+ handmade bilingual Montessori kits and illustrated story materials.',
      highlightsTitle: 'Verified Qualifications & Experience',
      highlights: [
        '1,300+ teaching & mentoring hours; 500+ hours teaching & designing Montessori materials at Annateca.',
        'SuperTeachers with AI Certificate (U.S. Embassy Ho Chi Minh City & STEAM for Vietnam).',
        'Online Writing Teacher at Coremath Academy (since 10/12/2026) · EF SET 4-Skills C1 · B.Bus. Finance & Banking (UEL VNU-HCM).',
      ],
      addTutorBtn: 'Add Partner Tutor Link',
      addTutorTitle: 'Add a Verified Partner Educator',
      tutorNameLabel: 'Tutor Name',
      tutorNamePlaceholder: 'Tutor full name',
      specialtyLabel: 'Subject & Age Group',
      specialtyPlaceholder: 'e.g. Music / Visual Math · Ages 4–8',
      areaLabel: 'Areas',
      areaPlaceholder: 'e.g. Masteri An Phú · Online',
      bioLabel: 'Short Bio',
      bioPlaceholder: 'Describe verified experience and style...',
      linkLabel: 'Referral Profile URL',
      linkPlaceholder: 'https://...',
      saveTutorBtn: 'Save to Pond',
      savingTutorBtn: 'Saving...',
      cancelBtn: 'Cancel',
      emptyNetworkTitle: 'No external partner profiles added yet',
      emptyNetworkDesc:
        'Only genuine educators personally verified and added by Kayla appear here.',
      submitErrorText: 'Please provide both tutor name and specialty.',
      tutors: [
        {
          id: 'whale-lagoon',
          speciesName: 'Blue Whale · Lead Tutor',
          fishColor: '#2884D4',
          tutorName: 'Kayla Phonics',
          specialty: 'Phonics CVC · Great Writing · Bilingual Montessori 1:1',
          area: 'Vinhomes Grand Park (D9) – The Vista An Phú (D2) · 5km · Online',
          bio: 'Founder of Kayla Phonics — 1,300+ teaching hours, 50+ learners taught, and 20+ handmade bilingual Montessori sets.',
          linkUrl: 'https://zalo.me/84777219727',
          isHost: true,
        },
      ],
    },
    common: {
      close: 'Close',
      backToOverview: 'Back to Overview',
      retry: 'Retry',
      contactChannelsHeading: 'Connect with Kayla',
      zaloShort: 'Zalo',
      gmailShort: 'Gmail',
      kakaoShort: 'KakaoTalk',
      copyIdBtn: 'Copy ID',
      copiedIdBtn: 'Copied!',
      footerNote: 'Vinhomes Grand Park (D9) – The Vista An Phú (D2) · 5km · Online',
    },
  },
  ko: {
    header: {
      brand: 'Kayla Phonics',
      tagline: '어린이 1:1 영어 파닉스 · 몬테소리 마을',
      regionBadge: '빈홈 그랜드 파크 · 더 비스타 안푸',
      inspiration: '영감 노트',
      bookTrialCta: '체험 신청',
      landmarks: {
        'house-of-coffee': '커피 하우스',
        'school-of-joy': '기쁨 학교',
        'post-office': '우체국',
        'garden-of-feedback': '후기 농장',
        receptionist: '안내 데스크',
        playground: '놀이터',
        'shop-house': '교재 상점',
      },
    },
    map: {
      welcomeBanner: '케일라 파닉스 영어 마을',
      tapHint: '마을의 각 건물이나 텃밭을 클릭해 자세히 둘러보세요',
      alpacaGreeting:
        '안녕하세요! 알파카 케일라입니다. 커피 하우스에서 저를 만나고, 후기 농장도 둘러보세요!',
      bunnyGreetings: [
        '후기 농장에서 학부모님들의 소중한 실제 후기를 기다리고 있어요!',
        '기쁨 학교에는 5단계 파닉스·몬테소리 로드맵과 20여 종 교구가 있어요!',
        '우체국에 수강료 비교표(200k–300k)가 준비되어 있어요!',
      ],
      landmarkSubtitles: {
        'house-of-coffee': '소개 · 경력',
        'school-of-joy': '커리큘럼 · 로드맵',
        'post-office': '수강료 비교',
        'garden-of-feedback': '실제 학부모 후기',
        receptionist: '체험 신청 & 연락',
        playground: '마을 쉼터 공원',
        'shop-house': 'Shopee 교구 · 도서',
      },
      lagoonSign: {
        title: '튜터 프로필',
        subtitle: '선생님 소개 · 상담',
      },
      openLabel: '열기',
      presets: {
        overview: '전체 보기',
        plaza: '중앙 광장',
        garden: '후기 농장',
        lagoon: '고래 호수',
      },
      dockNav: {
        overview: '전체 보기',
        'house-of-coffee': '소개',
        'school-of-joy': '수업 내용',
        'post-office': '수강료',
        'garden-of-feedback': '후기',
        receptionist: '신청하기',
        playground: '놀이터',
        'shop-house': '교재 상점',
        lagoon: '선생님',
        inspiration: '영감 노트',
      },
      controls: {
        pauseAnimals: '동물 멈춤',
        playAnimals: '동물 산책',
        resetView: '전체 보기',
        hideControls: '숨기기',
        showControls: '지도 도구',
        toggleLabels: '표지판명',
        dragHint: '드래그로 3D 회전 · 스크롤로 확대/축소',
        soundLabel: '배경음',
        soundEnableAria: '영어 학습 섬 배경음 켜기',
        soundDisableAria: '영어 학습 섬 배경음 끄기',
        reducedMotionLabel: '모션 줄이기',
        reducedMotionEnableAria: '모션 줄이기 모드 켜기',
        reducedMotionDisableAria: '모션 줄이기 모드 끄기',
        view2dLabel: '2D 지도',
        view3dLabel: '3D 마을',
      },
      viewMode: {
        webglFallbackBanner:
          'WebGL 대신 편안한 2D 마을 지도를 표시 중입니다 — 모든 교육 정보와 신청 기능을 정상 이용할 수 있습니다.',
        map2dTitle: '케일라 파닉스 마을 지도 (2D 모드)',
        map2dSubtitle: '각 건물이나 연못을 클릭해 상세 내용을 확인하세요',
      },
      journey: {
        heading: '탐험 여정',
        steps: [
          { id: 'house-of-coffee', label: '소개' },
          { id: 'school-of-joy', label: '커리큘럼' },
          { id: 'lagoon', label: '선생님' },
          { id: 'post-office', label: '수강료' },
          { id: 'garden-of-feedback', label: '후기' },
          { id: 'inspiration', label: '영감 노트' },
          { id: 'receptionist', label: '체험 신청' },
        ],
      },
      animalQuotes: {
        'kayla-chibi': {
          name: '케일라 선생님',
          line: '안녕하세요, 케일라 선생님이에요! 커피 하우스에서 소개를 보고 안내소에서 체험 수업을 신청해 보세요.',
        },
        'kayla-alpaca': {
          name: '케일라 알파카',
          line: '안녕하세요! 중앙 광장을 산책 중이에요. 커피 하우스에 놀러 오세요!',
        },
        'bunny-sage': {
          name: '초록 앞치마 토끼',
          line: '학부모님들의 실제 후기가 심어질 후기 농장을 정성껏 가꾸고 있어요!',
        },
        'bunny-blue': {
          name: '파랑 앞치마 토끼',
          line: '기쁨 학교에서 5단계 파닉스·몬테소리 커리큘럼과 샘플 수업을 확인해 보세요!',
        },
        'chick-yellow': {
          name: '노랑 병아리',
          line: '삐약! 후기 농장에서 실제 후기 필터와 상세 내용을 확인할 수 있어요!',
        },
        'puppy-cream': {
          name: '베레모 강아지',
          line: '멍! 고래 호수 모래사장에서 안내 데스크로 안내해 드릴게요!',
        },
        'whale-lagoon': {
          name: '케일라 고래',
          line: '푸우! 연못을 클릭해 케일라 선생님의 검증된 경력과 상담 신청을 확인해 보세요!',
        },
        'fish-slot-1': {
          name: '주황 흰동가리',
          line: '연못을 클릭하면 검증된 선생님 프로필을 자세히 볼 수 있어요!',
        },
        'fish-slot-2': {
          name: '황금 금붕어',
          line: '모든 튜터 프로필은 케일라 선생님이 직접 검증해 추가한 실제 정보만 표시됩니다.',
        },
        'fish-slot-3': {
          name: '비취 비단잉어',
          line: '1:1 파닉스 상담이 궁금하다면 지금 바로 연못 카드를 열어보세요!',
        },
      },
    },
    coffee: {
      title: '커피 하우스 · 소개',
      subtitle: '케일라 파닉스의 교육 철학, 대상 연령 및 검증된 경력을 만나보세요',
      tabs: {
        about: '소개 & 가치',
        credentials: '학력 & 자격증',
        journey: '교육 여정',
      },
      fullName: 'Kayla Phonics',
      nickname: '유아·초등 영어 튜터 · ENTP',
      bio: 'ENTP 성향의 Kayla Phonics는 유아 및 초등학생을 대상으로 CVC 파닉스, 라이팅, 자체 개발한 20여 종의 이중언어 몬테소리 교구 1:1 수업을 진행합니다. 금융·은행학 학사의 체계적인 사고, EF SET 4대 영역 C1 영어 실력, 호기심 넘치는 창의적 에너지를 결합해 흥미롭고 탄탄한 수업을 만듭니다.',
      metaLine: '빈홈 그랜드 파크(9군) – 더 비스타 안푸(2군) · 반경 5km · 온라인',
      overviewCards: {
        whatIsTitle: 'Kayla Phonics란?',
        whatIsDesc:
          '체계적인 파닉스 음가 교육과 오감 몬테소리 교구, AI 맞춤 동화를 결합한 유아·초등 1:1 영어 학습 공간입니다.',
        audienceTitle: '추천 대상',
        audienceDesc:
          '만 9개월~10세 영유아 및 초등학생. 특히 영어를 처음 접하거나, 수줍음이 많고 편안한 1:1 속도가 필요한 아이에게 적합합니다.',
        phonicsMontessoriTitle: '파닉스 + 몬테소리 시너지',
        phonicsMontessoriDesc:
          '단순 암기 대신 사포 글자와 실물 소품을 만지며 소리를 익혀 스스로 단어를 해독하는 힘을 길러줍니다.',
        oneOnOneTitle: '1:1 맞춤 수업의 장점',
        oneOnOneDesc:
          '아이 성향에 100% 맞춘 진도, 정확한 이중언어 발음 모델링, 매 수업 후 학부모 피드백을 제공합니다.',
      },
      stats: [
        { value: '50+', label: '지도 학생 수' },
        { value: '15+', label: '1년 이상 수강' },
        { value: '20+', label: '몬테소리 교구' },
        { value: '1,300+', label: '강의 시간' },
      ],
      credentials: [
        {
          title: 'EF SET 영어 인증 (4대 영역 · C1)',
          period: '영어 능력',
          orgIntro: 'EF Education First가 개발한 국제 표준 온라인 영어 평가 시험입니다.',
          orgPrestige: '유럽언어공통기준(CEFR)에 부합하며 전 세계 교육기관과 기업에서 인정받습니다.',
          roleDetail: '듣기·말하기·읽기·쓰기 4개 영역 모두 C1 달성.',
          description: 'EF SET 듣기·말하기·읽기·쓰기 4대 영역 C1 등급.',
        },
        {
          title: '베트남국립대 경제법학대(UEL) 금융·은행학 학사',
          period: '2019 – 2024',
          orgIntro: '호치민 베트남국립대(VNU-HCM) 소속 명문 국립대학입니다.',
          orgPrestige: '베트남 남부 경제·금융·법학 분야 최상위권 대학.',
          roleDetail: '체계적 분석과 기획력을 바탕으로 학습 로드맵을 설계합니다.',
          description: '베트남국립대 경제법학대(UEL) 졸업.',
        },
        {
          title: 'SuperTeachers with AI (호치민 미국대사관 × STEAM for Vietnam)',
          period: '05 – 10/2026',
          orgIntro: '호치민 미국대사관과 STEAM for Vietnam이 공동 진행한 AI 교육 워크숍입니다.',
          orgPrestige: '전국 교사들에게 현대적 AI 교육 도구를 보급하는 대표 프로그램.',
          roleDetail: '수료증 취득 — 아이별 맞춤형 워크시트와 동화를 제작합니다.',
          description: '호치민 미국대사관 & STEAM for Vietnam AI 교사 워크숍 수료증.',
        },
        {
          title: 'SDIP · Start Do It Project',
          period: '2025 – 2026',
          orgIntro: '청년 주도 교육·역량 워크숍 커뮤니티 프로젝트입니다.',
          orgPrestige: '회당 약 30명이 참여하는 5~6회 행사 성공 개최.',
          roleDetail: '기획 및 운영 코디네이터로서 5~6개 행사 총괄.',
          description: 'SDIP 행사 기획 및 운영 수료.',
        },
        {
          title: 'EFFI · English For Fun and Innovation (UEL)',
          period: '대학 동아리',
          orgIntro: '베트남국립대 경제법학대(UEL)의 창의 영어 동아리 EFFI입니다.',
          orgPrestige: '영어 실력과 창의적 워크숍을 결합한 활기찬 교내 커뮤니티.',
          roleDetail: '마케팅팀 멤버 — 행사 홍보 아이디어 기획 및 콘텐츠 제작 담당.',
          description: '마케팅팀 멤버 · EFFI 영어 동아리.',
        },
        {
          title: 'YCU · UEL 청년 창의 동아리 (CLB Sáng Tạo Trẻ)',
          period: '대학 동아리',
          orgIntro: 'UEL 학생들의 창의적 프로젝트와 미디어 역량을 키우는 공식 동아리입니다.',
          orgPrestige: '다양한 아이디어 경진대회 및 역량 워크숍을 주관.',
          roleDetail: '홍보부장(Head of Communications) — 콘텐츠 전략 수립 및 홍보팀 총괄.',
          description: '홍보부장 · YCU (UEL).',
        },
        {
          title: '레꾸이돈 영재고등학교 (Le Quy Don) · 문학 전공',
          period: '고등학교',
          orgIntro: '깊은 학업 전통을 지닌 명문 영재고등학교입니다.',
          orgPrestige: '뛰어난 인재 양성과 언어·사고력 교육으로 잘 알려진 학교.',
          roleDetail: '문학 전공 — 풍부한 스토리텔링과 정확한 문장 표현의 기반을 다졌습니다.',
          description: '문학 전공 · 레꾸이돈 영재고등학교.',
        },
      ],
      journey: [
        {
          id: 'twinkl-ambassador',
          period: '2026.12.23 – 현재',
          role: 'Twinkl Vietnam 앰배서더 · Twinkl Phonics 전문',
          place: 'Twinkl Educational Publishing (UK)',
          orgIntro: '영국 대표 글로벌 에듀테크 출판사로 100만 개 이상의 수업 자료를 제공합니다.',
          orgPrestige: 'Twinkl Phonics는 영국 교육부(DfE) 공식 승인을 받았으며 200여 개국 교사가 활용합니다.',
          roleDetail: 'Twinkl Vietnam 공식 앰배서더로 영국식 파닉스 교육 자료와 교수법을 전합니다.',
          summary: 'Twinkl Vietnam 앰배서더 (Twinkl Phonics 전문).',
        },
        {
          id: 'coremath-writing',
          period: '2026.12.10 – 현재',
          role: '온라인 라이팅 교사',
          place: 'Coremath Academy',
          orgIntro: '수학·영어 아카데믹 사고력을 키우는 온라인 학원입니다.',
          orgPrestige: '체계적 개별 피드백 중심의 온라인 수업 운영.',
          roleDetail: '문장 구성, 문단 전개 및 논리적인 영어 글쓰기 지도.',
          summary: 'Coremath Academy 온라인 라이팅 지도.',
        },
        {
          id: 'annateca',
          period: '12/2024 – 현재',
          role: '영어 교사 & 교구 개발자',
          place: 'Annateca',
          orgIntro: '9개월~6세 아동을 위한 몬테소리 조기교육 기관입니다.',
          orgPrestige: '언어·문화·감각·일상생활 전반의 이중언어 교구 구축.',
          roleDetail: '500+시간 강의 및 20+ 이중언어 몬테소리 교구 개발.',
          summary: '500+시간 강의 및 20+ 몬테소리 교구 개발.',
        },
        {
          id: 'private-1on1',
          period: '08/2023 – 현재',
          role: '1:1 프라이빗 영어 교사',
          place: 'Kayla Phonics · 투득 · 비엔호아 · 온라인',
          orgIntro: 'Phonics·Oxford Reading Tree·몬테소리 맞춤 1:1 클래스입니다.',
          orgPrestige: '50명+ 지도, 15명+ 1년 이상 장기 수강.',
          roleDetail: '아이 성향과 속도에 맞춘 100% 맞춤형 1:1 수업 진행.',
          summary: '50+ 유아·초등학생 지도.',
        },
        {
          id: 'yaho',
          period: '2021',
          role: 'Play Tutor · “The Best Tutor of June 2021”',
          place: 'YAHO!',
          orgIntro: '베트남 어린이 맞춤형 놀이형 튜터 플랫폼입니다.',
          orgPrestige: '학부모 만족도와 수업 성과 기준 월간 최우수 튜터 선정.',
          roleDetail: '2021년 6월 최우수 튜터 선정 및 교구 개발 참여.',
          proofImage: '/assets/aistudio/468737437_901283982144056_391979848933425274_n_658fe3ba.jpg',
          proofCaption: 'The Best Tutor of June (06.2021) · YAHO!',
          summary: 'YAHO! 2021년 6월 최우수 튜터 수상.',
        },
        { id: 'kyna', period: '2021 – 2024', role: '온라인 영어 교사', place: 'Kyna English', summary: '베트남 대표 어린이 1:1 화상 영어 Kyna English 강의.' },
        { id: 'speakwell', period: '2021 – 2024', role: '온라인 영어 교사', place: 'SpeakWell', summary: '초등 회화·파닉스 온라인 수업 진행 (Kyna 합산 ~420시간).' },
        { id: 'funix', period: '2021 – 2024', role: '학습 멘토', place: 'FUNiX (FPT Education)', summary: 'FPT 교육그룹 산하 온라인 대학 멘토 (~70시간).' },
        { id: 'agena', period: '2021 – 2022', role: '교구 개발 인턴', place: 'AGENA English Center', summary: '어린이 영어 교재·교구 개발 보조.' },
        {
          id: 'lets-do-it',
          period: '2025',
          role: '코디네이터 · 스폰서십 유치 & 디자인',
          place: "Let's Do It! Ho Chi Minh City",
          orgIntro: '전 세계 190여 개국 World Cleanup Day를 이끄는 글로벌 환경 운동 지부입니다.',
          orgPrestige: '2025.09.21 호치민 행사에 The Body Shop, DOL, Fuwa3e, Tech Beat 등 다수 후원사 유치.',
          roleDetail: '행사 총괄 코디네이터, 스폰서 발굴 및 홍보물 디자인 담당.',
          proofImage: '/assets/aistudio/image_fa350786.png',
          proofCaption: 'World Cleanup Day 21.09.2025 후원사 감사 배너',
          summary: '코디네이터·스폰서 유치·디자인 담당.',
        },
        { id: 'capstone', period: '2022', role: '자원봉사 & 영어 통역', place: 'Capstone Education Vietnam', summary: '국제 유학 박람회 통역 및 행사 지원.' },
      ],
      ctaExploreCurriculum: '커리큘럼 로드맵 보기',
      ctaBookTrial: '체험 수업 신청하기',
    },
    school: {
      title: '기쁨 학교 · 수업 내용',
      subtitle: '파닉스·몬테소리, Great Writing 및 5가지 핵심 학습 과정을 살펴보세요',
      enrollThisPlan: '안내 데스크에서 이 과정 신청하기',
      plans: [
        {
          id: 'phonics-cvc',
          code: '01',
          age: '4 – 10세',
          title: 'Phonics by Oxford Phonics World (Level 1 – 5)',
          description: '알파벳 음가, CVC 조합, 이중음자 해독부터 영어 그림책 읽기까지 1–5단계 완성.',
          highlights: ['놀이 기반 26개 음가 & CVC', '장모음·이중음자 1–5단계 마스터', '부담 없는 영어 동화 읽기'],
        },
        {
          id: 'great-writing-assessment',
          code: '02',
          age: '7 – 14세',
          title: 'Great Writing by National Geographic',
          description: '문장 구조, 정확한 문법, 아카데믹 어휘, 문단 구성, 에세이 및 비판적 사고력 훈련.',
          highlights: ['정확한 문장 구성 & 문법', '논리적인 문단·에세이 작성', '주제 탐구 및 비판적 사고력'],
        },
        {
          id: 'bilingual-montessori',
          code: '03',
          age: '9개월 – 4세',
          title: '이중언어 몬테소리 (Montessori Song ngữ)',
          description: '20여 종의 자체 제작 이중언어 교구로 언어·감각·문화를 오감으로 체험.',
          highlights: ['안전한 수제 이중언어 교구', '오감 및 신체 놀이', '영유아 발달 단계 맞춤 활동'],
        },
        {
          id: 'read-and-play',
          code: '04',
          age: '3 – 8세',
          title: 'Read and Play',
          description: '그림책 함께 읽기와 역할극 놀이를 결합해 자연스러운 영어 표현력을 기릅니다.',
          highlights: ['흥미 맞춤 그림책 읽기', '스토리텔링 & 역할극 대화', '즐거운 영어 독서 습관 형성'],
        },
        {
          id: 'arts-and-craft',
          code: '05',
          age: '3 – 10세',
          title: 'Arts & Craft (창의 미술·만들기 영어)',
          description: '그리기·오리기·만들기 활동을 하며 영어 어휘와 자연스러운 회화를 익힙니다.',
          highlights: ['창의 공예로 배우는 생활 영어', '소근육 발달 및 예술 감각', '매 수업 완성 작품 소장'],
        },
      ],
    },
    postOffice: {
      title: '우체국 · 수강료',
      subtitle: '수업 형태별 시간, 횟수, 수강료 및 포함 혜택을 투명하게 비교하세요',
      formatOnline: '온라인 1:1',
      formatOffline: '방문 수업 (9군 – 2군 · 반경 5km)',
      onlinePrice: '회당 120,000đ – 200,000đ',
      offlinePrice: '시간당 225,000đ – 285,000đ',
      onlineNote: 'Zoom/Meet 실시간 1:1 수업, 파닉스 게임 슬라이드 및 맞춤 단어 카드 포함.',
      offlineNote: '빈홈 그랜드 파크(9군) ~ 더 비스타 안푸(2군) 및 반경 5km 우선 방문 — 실물 몬테소리 교구 지참.',
      includedTitle: '수업당 포함 혜택',
      includedItems: [
        '아이 연령과 성향에 맞춘 1:1 커리큘럼 설계.',
        '자체 개발 이중언어 몬테소리 교구 직접 활용.',
        '맞춤 단어 카드, 공예 활동지 및 Read & Play 도서.',
        '매 수업 후 학부모님께 상세 피드백 전달.',
      ],
      goToReceptionBtn: '안내 데스크로 이동해 신청하기',
    },
    garden: {
      title: '후기 농장 · Feedback',
      subtitle: '실제 학부모님들이 등록한 후기를 종류별로 필터링하고 상세히 읽어보세요',
      pickPlantHint: '식물 종류별로 필터링하거나 텃밭을 클릭해 후기를 확인하세요:',
      uploadBtn: '새 후기 남기기',
      uploadTitle: '실제 학부모 후기 등록하기',
      cropSelectLabel: '식물 선택',
      cropLabels: {
        carrot: '당근',
        hydrangea: '수국',
        tomato: '방울토마토',
        rose: '피치 장미',
        lettuce: '싱싱 상추',
        tulip: '파스텔 튤립',
      },
      filters: {
        all: '전체',
        flowers: '꽃 정원',
        vegetables: '채소 밭',
      },
      parentLabel: '학부모 성함',
      parentPlaceholder: '예: 민안 어머니',
      contextLabel: '아이 연령 & 지역',
      contextPlaceholder: '예: 5세 · 마스테리 안푸',
      quoteLabel: '후기 내용',
      quotePlaceholder: '수업 경험을 남겨주세요 (8자 이상)...',
      saveCropBtn: '농장에 저장하기',
      savingCropBtn: '저장 중...',
      cancelBtn: '취소',
      emptySlotTitle: '아직 등록된 실제 후기가 없습니다',
      emptySlotDesc:
        '정직한 정보 제공을 위해 임의로 만든 후기를 표시하지 않습니다. 수업을 경험한 학부모님은 위 버튼으로 첫 후기를 남겨주세요.',
      emptyFilteredDesc: '선택한 필터에 해당하는 후기가 아직 없습니다.',
      verifiedNotice: '서버에 저장된 실제 작성 후기만 표시됩니다.',
      loadingText: '후기를 불러오는 중...',
      errorText: '서버에서 후기를 불러오지 못했습니다.',
      submitErrorText: '학부모 성함과 8자 이상의 후기 내용을 입력해 주세요.',
      crops: [],
    },
    receptionist: {
      title: '안내 데스크 · 상담 및 체험 신청',
      subtitle: '가족 정보를 입력하고 케일라 선생님의 가능한 체험 수업 시간을 선택하세요',
      formTitle: '1:1 체험 및 상담 신청서',
      planLabel: '희망 학습 과정',
      sectionATitle: 'A. 학부모 및 학생 정보',
      sectionBTitle: 'B. 수업 형태 및 지역 (복수 선택 가능)',
      sectionCTitle: 'C. 희망 학습 프로그램 (복수 선택 가능)',
      sectionDTitle: 'D. 희망 전체 일정',
      sectionDHint: '일요일~금요일 운영 · 화요일은 오후(15:00 – 17:45)만 가능 · 토요일 휴무(일정표 제외).',
      parentNameLabel: '학부모 성함',
      parentNamePlaceholder: '예: 김지영',
      childLabel: '아이 이름 & 나이',
      childPlaceholder: '예: 민서 (5세)',
      childNameOnlyLabel: '아이 이름',
      childNameOnlyPlaceholder: '예: 민서',
      childGenderLabel: '아이 성별',
      genderBoy: '남아',
      genderGirl: '여아',
      birthYearLabel: '출생 연도',
      birthYearPlaceholder: '예: 2020',
      nationalityLabel: '아이 국적',
      nationalityPlaceholder: '예: 대한민국 / 베트남',
      parentEmailLabel: '학부모 이메일',
      parentEmailPlaceholder: '예: parent@gmail.com',
      childSchoolLabel: '재원 중인 유치원/학교',
      childSchoolPlaceholder: '예: ○○유치원 / 초등학교',
      livingAreaLabel: '현재 거주 지역 및 희망 수업 장소',
      livingAreaPlaceholder: '예: 빈홈 그랜드 파크(9군), 더 비스타 안푸(2군), 루미에르 리버사이드...',
      englishLevelLabel: '현재 영어 수준',
      englishLevels: [
        '영어를 접해본 적 없음 (Beginner)',
        '알파벳 및 기초 단어 인지 (Pre-A1)',
        '파닉스 학습 경험 및 읽기 시작 (Phonics)',
        '짧은 영어 동화 읽기 및 단문 회화 (A1)',
        '중급 · 문단 쓰기 및 자신 있는 회화 (A2)',
        '우수 · 아카데믹 리딩 및 라이팅 탄탄 (B1)',
        '최상 · 유창한 토론 및 에세이 작문 (B2+)',
        '이중언어 / 원어민 수준 (Bilingual)',
      ],
      contactLabel: '연락처 (전화번호 / Zalo / KakaoTalk)',
      contactPlaceholder: '예: 0901234567 또는 KakaoTalk ID',
      areaLabel: '수업 형태 & 지역',
      areas: ['Vinhomes Grand Park (9군)', 'The Vista An Phú (2군)', 'Lumière Riverside (2군)', 'Masteri An Phú (2군)', 'Estella & Cantavil (2군)', 'The Global City (2군)', 'Q2 Residences Thảo Điền (2군)', '온라인 (Online)'],
      areaOptions: ['Vinhomes Grand Park (9군)', 'The Vista An Phú (2군)', 'Lumière Riverside (2군)', 'Masteri An Phú (2군)', 'Estella & Cantavil (2군)', 'The Global City (2군)', 'Q2 Residences Thảo Điền (2군)', '온라인 (Online)'],
      scheduleLabel: '선호 일정',
      schedules: [
        '평일 저녁 (18:00 – 20:30)',
        '평일 오후 (15:00 – 17:45)',
        '일요일 (Chủ Nhật)',
        '유연함 · 상담 후 결정',
      ],
      goalLabel: '학습 목표 및 메모 (선택)',
      goalPlaceholder: '예: 파닉스 입문, 수줍은 성향 배려...',
      submitBtn: '신청서 제출하기',
      submittingBtn: '전송 중...',
      errors: {
        parentNameRequired: '학부모 성함을 입력해 주세요.',
        parentEmailRequired: '확인 메일을 받을 학부모 이메일을 입력해 주세요.',
        parentEmailInvalid: '올바른 이메일 주소를 입력해 주세요.',
        childRequired: '아이의 이름과 나이를 입력해 주세요.',
        contactRequired: '전화번호, Zalo 또는 KakaoTalk ID를 입력해 주세요.',
        contactInvalid: '올바른 전화번호(8자리 이상) 또는 KakaoTalk ID를 입력해 주세요.',
        scheduleRequired: '선호 일정을 선택해 주세요.',
        serverFailed: '서버에 신청을 저장하지 못했습니다. 다시 시도하거나 Zalo/Gmail/KakaoTalk으로 문의해 주세요.',
      },
      successTitle: '신청이 접수되었으며 Pending 상태로 잠금되었습니다!',
      successDesc: '신청서 전체 내용이 선생님 이메일(nnpthu.contact@gmail.com)로 자동 전송되었으며, 확인 후 직접 연락드리겠습니다.',
      emailSavedNote: '더 빠른 답변과 이른 일정 확정을 위해 KakaoTalk (ID: kaylakayla)으로 편하게 메시지 남겨 주세요!',
      receiptCodeLabel: '접수 번호',
      summaryChildLabel: '학생',
      summaryLivingAreaLabel: '거주 및 수업 지역',
      summaryAreasLabel: '희망 지역/형태',
      summaryPathwaysLabel: '희망 프로그램',
      summarySlotsLabel: '선택한 체험 시간',
      savedHeading: '이번 세션에 보낸 신청서',
      clearBtn: '목록 지우기',
      directConnectTitle: '케일라와 직접 연결',
      directConnectSub: '가장 빠른 일정 조율과 확정을 위해 KakaoTalk (kaylakayla) 연락을 권장드립니다!',
      zaloLabel: 'Zalo 문의',
      zaloTitle: '케일라 Zalo 열기',
      gmailLabel: 'Gmail 보내기',
      gmailTitle: 'nnpthu.contact@gmail.com 메일 작성 열기',
      kakaoLabel: 'KakaoTalk',
      kakaoTitle: 'KakaoTalk ID 보기: kaylakayla',
      copyIdLabel: 'Copy ID',
      copiedIdLabel: '복사됨!',
      areaBadgeLabel: '수업 지역',
      areaBadgeValue: '빈홈 그랜드 파크(9군) – 더 비스타 안푸(2군) · 반경 5km · 온라인',
    },
    gmailPopup: {
      title: 'Kayla Phonics로 이메일 보내기',
      subtitle: '수강료 및 수업 일정 문의',
      toLabel: '받는 사람',
      copyBtn: '복사',
      copiedLabel: '복사됨!',
      subjectLabel: '제목',
      subjectDefault: 'Kayla Phonics - 수업 일정 및 수강료 문의',
      messageLabel: '메시지',
      messagePlaceholder: '예: 더 비스타 안푸 인근 5세 아이 파닉스 수업 문의드립니다...',
      openMailAppBtn: '메일 앱 열기',
      closeBtn: '닫기',
    },
    partnerPond: {
      title: '튜터 프로필 · 연못',
      subtitle: '검증된 Kayla Phonics 선생님 프로필 및 실제 파트너 네트워크',
      introNote: '공식 교사 프로필 & 검증된 파트너 링크:',
      visitProfileBtn: '프로필 링크 열기',
      bookConsultBtn: '케일라 선생님 상담 예약',
      teachingStyleLabel: '지도 스타일',
      teachingStyleText:
        '아이의 정서와 속도를 존중하며 20여 종의 수제 이중언어 몬테소리 교구와 그림 스토리 자료를 활용합니다.',
      highlightsTitle: '검증된 자격 및 경력',
      highlights: [
        '누적 1,300+시간 강의·멘토링; Annateca에서 500+시간 강의 및 몬테소리 교구 개발.',
        'SuperTeachers with AI 수료증 (호치민 미국대사관 & STEAM for Vietnam).',
        'Coremath Academy 온라인 라이팅 교사 (2026.12.10~) · EF SET 4대 영역 C1 · 베트남국립대 UEL 금융·은행학 학사.',
      ],
      addTutorBtn: '실제 파트너 튜터 추가',
      addTutorTitle: '검증된 파트너 교사 추가하기',
      tutorNameLabel: '선생님 성함',
      tutorNamePlaceholder: '선생님 성함 입력',
      specialtyLabel: '과목 및 대상 연령',
      specialtyPlaceholder: '예: 음악 / 사고력 수학 · 4~8세',
      areaLabel: '지역',
      areaPlaceholder: '예: 마스테리 안푸 · 온라인',
      bioLabel: '간단한 소개',
      bioPlaceholder: '검증된 경력과 수업 스타일을 입력하세요...',
      linkLabel: '프로필 링크 (URL)',
      linkPlaceholder: 'https://...',
      saveTutorBtn: '연못에 저장하기',
      savingTutorBtn: '저장 중...',
      cancelBtn: '취소',
      emptyNetworkTitle: '아직 추가된 외부 파트너 프로필이 없습니다',
      emptyNetworkDesc: '케일라가 직접 확인해 등록한 실제 선생님 프로필만 이 공간에 표시됩니다.',
      submitErrorText: '선생님 성함과 전문 분야를 입력해 주세요.',
      tutors: [
        {
          id: 'whale-lagoon',
          speciesName: '파랑 고래 · 대표 튜터',
          fishColor: '#2884D4',
          tutorName: 'Kayla Phonics',
          specialty: 'Phonics CVC · Great Writing · 이중언어 몬테소리 1:1',
          area: '빈홈 그랜드 파크(9군) – 더 비스타 안푸(2군) · 반경 5km · 온라인',
          bio: '케일라 파닉스 대표 — 1,300+시간 강의 경력, 50+명 지도 및 20여 종 수제 몬테소리 교구 개발.',
          linkUrl: 'https://zalo.me/84777219727',
          isHost: true,
        },
      ],
    },
    common: {
      close: '닫기',
      backToOverview: '전체 보기로 돌아가기',
      retry: '다시 시도',
      contactChannelsHeading: '케일라 문의',
      zaloShort: 'Zalo',
      gmailShort: 'Gmail',
      kakaoShort: 'KakaoTalk',
      copyIdBtn: 'Copy ID',
      copiedIdBtn: '복사됨!',
      footerNote: '빈홈 그랜드 파크(9군) – 더 비스타 안푸(2군) · 반경 5km · 온라인',
    },
  },
  zh: {
    header: {
      brand: 'Kayla Phonics',
      tagline: '少儿 1对1 自然拼读 · 蒙氏英语小镇',
      regionBadge: 'Vinhomes Grand Park · The Vista An Phú',
      inspiration: '灵感专栏',
      bookTrialCta: '预约试听',
      landmarks: {
        'house-of-coffee': '咖啡小屋',
        'school-of-joy': '欢乐学堂',
        'post-office': '小镇邮局',
        'garden-of-feedback': '反馈菜园',
        receptionist: '接待前台',
        playground: '游乐场',
        'shop-house': '教具小铺',
      },
    },
    map: {
      welcomeBanner: 'Kayla Phonics 英语学习小镇',
      tapHint: '点击小镇中的任意小屋或菜园花圃，即可查看详细内容',
      alpacaGreeting:
        '爸爸妈妈和小朋友们好！我是 Kayla 羊驼。欢迎走进咖啡小屋认识我，或参观反馈菜园！',
      bunnyGreetings: [
        '我们正在反馈菜园里等待家长们种下真实的课堂反馈！',
        '欢乐学堂有 5 阶段自然拼读与蒙氏课程路线图，还有 20+ 套双语教具！',
        '小镇邮局里有清晰透明的学费对比表（200k–300k/小时）！',
      ],
      landmarkSubtitles: {
        'house-of-coffee': '品牌简介 · 导师档案',
        'school-of-joy': '课程内容 · 进阶路线',
        'post-office': '学费明细对比',
        'garden-of-feedback': '真实家长 Feedback',
        receptionist: '试听预约与联系',
        playground: '小镇休闲公园',
        'shop-house': 'Shopee 绘本与教具',
      },
      lagoonSign: {
        title: '导师档案',
        subtitle: '老师资质与预约咨询',
      },
      openLabel: '打开',
      presets: {
        overview: '小镇全景',
        plaza: '中央广场',
        garden: '反馈菜园',
        lagoon: '鲸鱼海湾',
      },
      dockNav: {
        overview: '全景',
        'house-of-coffee': '简介',
        'school-of-joy': '课程内容',
        'post-office': '学费',
        'garden-of-feedback': 'Feedback',
        receptionist: '立即预约',
        playground: '游乐场',
        'shop-house': '教具小铺',
        lagoon: '导师档案',
        inspiration: '灵感专栏',
      },
      controls: {
        pauseAnimals: '暂停小动物',
        playAnimals: '继续散步',
        resetView: '小镇全景',
        hideControls: '隐藏',
        showControls: '地图工具',
        toggleLabels: '路牌名',
        dragHint: '拖拽旋转 3D 地图 · 滚轮缩放',
        soundLabel: '环境音',
        soundEnableAria: '开启英语学习岛环境音效',
        soundDisableAria: '关闭英语学习岛环境音效',
        reducedMotionLabel: '减弱动效',
        reducedMotionEnableAria: '开启柔和减弱动效模式',
        reducedMotionDisableAria: '关闭减弱动效模式',
        view2dLabel: '2D 地图',
        view3dLabel: '3D 小镇',
      },
      viewMode: {
        webglFallbackBanner:
          '当前显示简洁稳定的 2D 小镇地图（无需 WebGL），所有课程展示与试听预约功能均可正常使用。',
        map2dTitle: 'Kayla Phonics 小镇平面地图（2D 模式）',
        map2dSubtitle: '点击任意小屋或水域卡片查看详情',
      },
      journey: {
        heading: '探索旅程',
        steps: [
          { id: 'house-of-coffee', label: '认识我们' },
          { id: 'school-of-joy', label: '课程路线' },
          { id: 'lagoon', label: '导师档案' },
          { id: 'post-office', label: '学费明细' },
          { id: 'garden-of-feedback', label: 'Feedback' },
          { id: 'inspiration', label: '灵感专栏' },
          { id: 'receptionist', label: '预约试听' },
        ],
      },
      animalQuotes: {
        'kayla-chibi': {
          name: 'Kayla 老师',
          line: '你好！我是 Kayla 老师——欢迎点开咖啡小屋认识我，或前往接待台预约 1 对 1 试听课！',
        },
        'kayla-alpaca': {
          name: 'Kayla 羊驼',
          line: '你好呀！我正在广场散步，欢迎走进咖啡小屋了解 Kayla Phonics！',
        },
        'bunny-sage': {
          name: '绿围裙小兔',
          line: '我们正在照料反馈菜园，等待家长们分享真实的上课心得！',
        },
        'bunny-blue': {
          name: '蓝围裙小兔',
          line: '欢乐学堂展示了完整的 5 阶段拼读路线图与示例教案哦！',
        },
        'chick-yellow': {
          name: '小黄鸡',
          line: '叽叽！反馈菜园里可以按鲜花和蔬菜分类浏览真实家长评价！',
        },
        'puppy-cream': {
          name: '贝雷帽小狗',
          line: '汪！沿着鲸鱼沙滩小路就能直达接待前台预约试听！',
        },
        'whale-lagoon': {
          name: 'Kayla 蓝鲸',
          line: '呼！点击鱼塘可以查看 Thư（Kayla）老师的资质履历并预约咨询！',
        },
        'fish-slot-1': {
          name: '珊瑚小丑鱼',
          line: '点击鱼塘查看真实的导师档案与教育资质！',
        },
        'fish-slot-2': {
          name: '阳光金鱼',
          line: '鱼塘仅展示经过核实的真实老师资料，绝不虚构导师卡片！',
        },
        'fish-slot-3': {
          name: '翡翠锦鲤',
          line: '想了解更多 1对1 自然拼读体验？打开鱼塘即可直接预约咨询！',
        },
      },
    },
    coffee: {
      title: '咖啡小屋 · 品牌与导师简介',
      subtitle: '了解 Kayla Phonics 是什么、适合年龄段及 1对1 自然拼读与蒙氏结合的价值',
      tabs: {
        about: '教学理念与简介',
        credentials: '学历与证书',
        journey: '教学旅程',
      },
      fullName: 'Kayla Phonics',
      nickname: '学前及小学英语导师 · ENTP',
      bio: '我是 ENTP 性格的 Kayla Phonics，专注于幼儿及小学阶段的 CVC 自然拼读、Writing 写作与 1对1 英语教学，并结合自主研发的 20 多套双语蒙台梭利教具。将金融与银行学的结构化思维、EF SET 四项技能 C1 英语水平与活泼创意融合在一起，让每节课充满好奇心与效率。',
      metaLine: 'Vinhomes Grand Park(9郡) – The Vista An Phú(2郡) · 5公里 · 线上',
      overviewCards: {
        whatIsTitle: 'Kayla Phonics 是什么？',
        whatIsDesc:
          '将系统化 Phonics 自然拼读、双语蒙氏实体操作教具与 AI 定制故事融为一体的温柔 1对1 少儿英语学习空间。',
        audienceTitle: '适合哪些孩子？',
        audienceDesc:
          '学前及小学阶段儿童（9 个月 – 10 岁），尤其适合英语零基础启蒙、偏内向敏感或需要循序建立独立拼读能力的孩子。',
        phonicsMontessoriTitle: 'Phonics + 蒙氏的教育价值',
        phonicsMontessoriDesc:
          '告别死记硬背，让孩子用双手触摸砂纸字母、分类实物模型，将听觉与触觉连接为自主阅读能力。',
        oneOnOneTitle: '1对1 私教的优势',
        oneOnOneDesc:
          '100% 配合孩子性格调整课堂节奏；清晰自然的双语发音示范；每节课后向家长发送详尽成长记录。',
      },
      stats: [
        { value: '50+', label: '已教授学生' },
        { value: '15+', label: '学习超1年学员' },
        { value: '20+', label: '蒙氏教具套组' },
        { value: '1,300+', label: '授课小时' },
      ],
      credentials: [
        {
          title: 'EF SET 英语认证（4项技能 · C1）',
          period: '英语水平',
          orgIntro: '由 EF Education First 开发的国际标准化英语测评。',
          orgPrestige: '严格对标欧洲共同语言参考框架（CEFR）。',
          roleDetail: '听说读写四项技能均达 C1 高级水平。',
          description: 'EF SET 听说读写四项技能达到 C1 级别。',
        },
        {
          title: '越南国家大学经济与法律大学 金融与银行学士',
          period: '2019 – 2024',
          orgIntro: '隶属胡志明市国家大学的重点公立大学（UEL）。',
          orgPrestige: '越南南部经济、金融与法学领域领军高校。',
          roleDetail: '毕业获金融与银行学士学位。',
          description: '越南国家大学经济与法律大学 (UEL) 毕业。',
        },
        {
          title: 'SuperTeachers with AI（美国驻胡志明市大使馆 × STEAM for Vietnam）',
          period: '05 – 10/2026',
          orgIntro: '由美国驻胡志明市大使馆与 STEAM for Vietnam 联合举办的 AI 教育项目。',
          orgPrestige: '国家级教师赋能计划，推动 AI 教学应用。',
          roleDetail: '获得结业证书，将 AI 用于定制专属闪卡、绘本与练习单。',
          description: '美国驻胡志明市大使馆与 STEAM for Vietnam 联合颁发的结业证书。',
        },
        {
          title: 'SDIP · Start Do It Project',
          period: '2025 – 2026',
          orgIntro: '青年主导的社区教育与成长工作坊项目。',
          orgPrestige: '成功举办 5–6 场活动（每场约 30 人）。',
          roleDetail: '负责活动统筹策划与执行。',
          description: 'SDIP 活动策划与结业证明。',
        },
        {
          title: 'EFFI · English For Fun and Innovation (UEL)',
          period: '大学社团',
          orgIntro: '越南国家大学经济与法律大学（UEL）的创意英语社团。',
          orgPrestige: '将英语实践与创意工作坊结合的活跃校园社群。',
          roleDetail: '市场部成员（Marketing Member）— 参与活动策划与宣传推广。',
          description: '市场部成员 · EFFI 英语社团。',
        },
        {
          title: 'YCU · UEL 青年创意社团（CLB Sáng Tạo Trẻ）',
          period: '大学社团',
          orgIntro: 'UEL 培养创意思维、青年项目与校园传播力的学生社团。',
          orgPrestige: '举办多项创意赛事、技能工作坊与校园媒体活动。',
          roleDetail: '传播部部长（Head of Communications）— 统筹内容策略与宣传团队。',
          description: '传播部部长 · YCU（UEL）。',
        },
        {
          title: '黎贵惇重点中学（Le Quy Don）· 文学专班',
          period: '高中',
          orgIntro: '拥有深厚学术传统的重点示范中学。',
          orgPrestige: '以拔尖人才培养和扎实语言功底闻名。',
          roleDetail: '文学专班学生 — 奠定了细腻的故事表达与清晰写作基础。',
          description: '文学专班 · 黎贵惇重点中学。',
        },
      ],
      journey: [
        {
          id: 'twinkl-ambassador',
          period: '2026/12/23 – 至今',
          role: 'Twinkl Vietnam 大使 · Twinkl Phonics 方向',
          place: 'Twinkl Educational Publishing (UK)',
          orgIntro: '来自英国的全球领先教育资源出版社，提供超百万份优质教学资料。',
          orgPrestige: 'Twinkl Phonics 获英国教育部（DfE）官方认可，全球 200+ 国家教师信赖。',
          roleDetail: '担任 Twinkl Vietnam 大使，专注推广英国标准 Twinkl Phonics 自然拼读教学。',
          summary: 'Twinkl Vietnam 大使（专注 Twinkl Phonics）。',
        },
        { id: 'coremath-writing', period: '2026/12/10 – 至今', role: '线上 Writing 写作教师', place: 'Coremath Academy', summary: '负责 Coremath Academy 线上 Writing 课程教学。' },
        { id: 'annateca', period: '12/2024 – 至今', role: '英语教师 & 教具研发', place: 'Annateca', summary: '500+ 授课小时，研发 20+ 套双语蒙氏教具。' },
        { id: 'private-1on1', period: '08/2023 – 至今', role: '私人 1对1 英语导师', place: 'Kayla Phonics · 守德 · 边和 · 线上', summary: '教授 50+ 名幼儿与小学生，15+ 名连续学习超一年。' },
        {
          id: 'yaho',
          period: '2021',
          role: 'Play Tutor · “The Best Tutor of June 2021”',
          place: 'YAHO!',
          proofImage: '/assets/aistudio/468737437_901283982144056_391979848933425274_n_658fe3ba.jpg',
          proofCaption: 'The Best Tutor of June (06.2021) · YAHO!',
          summary: '荣获 YAHO! 2021年6月最佳导师称号。',
        },
        { id: 'kyna', period: '2021 – 2024', role: '线上英语教师', place: 'Kyna English', summary: '越南知名少儿 1对1 英语平台授课。' },
        { id: 'speakwell', period: '2021 – 2024', role: '线上英语教师', place: 'SpeakWell', summary: '少儿口语与自然拼读授课（与 Kyna 合计 ~420 小时）。' },
        { id: 'funix', period: '2021 – 2024', role: '学习导师 (Mentor)', place: 'FUNiX (FPT Education)', summary: 'FPT 教育集团旗下在线大学导师（~70 小时）。' },
        { id: 'agena', period: '2021 – 2022', role: '教研实习生', place: 'AGENA English Center', summary: '少儿英语教具与教学资料设计。' },
        {
          id: 'lets-do-it',
          period: '2025',
          role: '协调员 · 赞助拓展 & 平面设计',
          place: "Let's Do It! Ho Chi Minh City",
          orgIntro: '全球世界清洁日（World Cleanup Day）胡志明市分部。',
          orgPrestige: '2025/09/21 成功联动 The Body Shop、DOL、Fuwa3e、Tech Beat 等众多知名赞助商。',
          roleDetail: '担任活动协调员、赞助对接负责人及宣传设计。',
          proofImage: '/assets/aistudio/image_fa350786.png',
          proofCaption: 'World Cleanup Day 21.09.2025 赞助商鸣谢海报',
          summary: '协调员、赞助拓展与宣传设计。',
        },
        { id: 'capstone', period: '2022', role: '志愿者 & 英语口译', place: 'Capstone Education Vietnam', summary: '2022 国际教育展现场口译与协助。' },
      ],
      ctaExploreCurriculum: '查看分阶段课程路线图',
      ctaBookTrial: '预约 1对1 试听',
    },
    school: {
      title: '欢乐学堂 · 课程内容',
      subtitle: '浏览 Phonics · 蒙氏路线图、Great Writing 及 5 大核心课程',
      enrollThisPlan: '前往前台报名此课程',
      plans: [
        {
          id: 'phonics-cvc',
          code: '01',
          age: '4 – 10 岁',
          title: 'Phonics by Oxford Phonics World (Level 1 – 5)',
          description: '掌握字母发音、CVC 拼读规律与字母组合，自信迈向英文绘本自主阅读。',
          highlights: ['趣味掌握26个字母发音与 CVC', '系统进阶 1–5 级拼读解码', '轻松自信阅读英文绘本'],
        },
        {
          id: 'great-writing-assessment',
          code: '02',
          age: '7 – 14 岁',
          title: 'Great Writing by National Geographic',
          description: '系统训练造句语法、学术词汇、段落组织、短文写作与批判性思维能力。',
          highlights: ['准确造句与学术词汇积累', '逻辑清晰的段落与篇章写作', '贴近现实话题的思辨训练'],
        },
        {
          id: 'bilingual-montessori',
          code: '03',
          age: '9个月 – 4岁',
          title: '双语蒙台梭利 (Montessori Song ngữ)',
          description: '通过 20+ 套自研双语教具，在操作中探索语言、感官与文化。',
          highlights: ['安全美观自研双语教具', '多感官互动体验', '契合早期成长发育节奏'],
        },
        {
          id: 'read-and-play',
          code: '04',
          age: '3 – 8 岁',
          title: 'Read and Play',
          description: '将英文绘本共读与趣味角色扮演游戏结合，自然提升阅读兴趣与口语反应。',
          highlights: ['按兴趣选读英文绘本', '故事演绎与情景对话互动', '培养持久英文阅读兴趣'],
        },
        {
          id: 'arts-and-craft',
          code: '05',
          age: '3 – 10 岁',
          title: 'Arts & Craft（创意手工英文课）',
          description: '在绘画、剪贴与手工制作过程中自然习得英文词汇、指令句型与日常交流。',
          highlights: ['手工创作沉浸式英文输入', '锻炼精细动作与审美创造', '每节课收获专属手工作品'],
        },
      ],
    },
    postOffice: {
      title: '小镇邮局 · 学费对比',
      subtitle: '清晰对比上课时长、每周频率、授课形式与包含教具权益',
      formatOnline: '线上 1对1',
      formatOffline: '线下上门（9郡 – 2郡 · 5公里）',
      onlinePrice: '120,000đ – 200,000đ / 节',
      offlinePrice: '225,000đ – 285,000đ / 小时',
      onlineNote: 'Zoom/Meet 一对一直播互动，含自然拼读游戏课件与专属闪卡。',
      offlineNote: '优先覆盖 Vinhomes Grand Park(9郡) 至 The Vista An Phú(2郡) 及周边5公里 — 携带双语蒙氏实体教具上门。',
      includedTitle: '每封课程信件均包含',
      includedItems: [
        '根据孩子年龄与性格定制个性化学习路径。',
        '课上直接使用 Kayla 自主研发的双语蒙台梭利教具。',
        '定制词汇闪卡、手工材料及 Read & Play 绘本巩固单。',
        '每节课后向家长发送详细的学习进度反馈。',
      ],
      goToReceptionBtn: '前往接待前台报名',
    },
    garden: {
      title: '反馈菜园 · Feedback',
      subtitle: '按作物分类查看真实家长 Feedback — 仅展示经提交保存的真实反馈',
      pickPlantHint: '筛选花圃或点击任意植物查看详细反馈：',
      uploadBtn: '提交真实反馈',
      uploadTitle: '在农场种下新的家长 Feedback',
      cropSelectLabel: '选择蔬菜或花朵',
      cropLabels: {
        carrot: '胡萝卜',
        hydrangea: '绣球花',
        tomato: '圣女果',
        rose: '蜜桃玫瑰',
        lettuce: '嫩生菜',
        tulip: '郁金香',
      },
      filters: {
        all: '全部',
        flowers: '鲜花区',
        vegetables: '蔬菜区',
      },
      parentLabel: '家长称呼',
      parentPlaceholder: '例如：Minh Anh 妈妈',
      contextLabel: '孩子年龄与地区',
      contextPlaceholder: '例如：5岁 · Masteri An Phú',
      quoteLabel: '反馈内容',
      quotePlaceholder: '请输入真实上课体验（至少 8 个字符）...',
      saveCropBtn: '保存至菜园',
      savingCropBtn: '保存中...',
      cancelBtn: '取消',
      emptySlotTitle: '当前暂无已发布的真实反馈',
      emptySlotDesc:
        '为坚持绝对真实透明，Kayla 不虚构任何家长评价。欢迎上课家长点击上方按钮种下第一份真实 Feedback。',
      emptyFilteredDesc: '当前筛选分类下暂无家长反馈。',
      verifiedNotice: '仅展示已提交并保存至服务器的真实家长评价。',
      loadingText: '正在加载反馈菜园...',
      errorText: '暂时无法连接服务器加载反馈。',
      submitErrorText: '请填写家长称呼和至少 8 个字符的反馈内容。',
      crops: [],
    },
    receptionist: {
      title: '接待前台 · 咨询与试听预约',
      subtitle: '填写家庭信息并在 Kayla 的实时周课表上勾选空闲试听时段',
      formTitle: '试听课与课程咨询登记表',
      planLabel: '主要意向课程',
      sectionATitle: 'A. 家长与学员信息',
      sectionBTitle: 'B. 上课形式与区域（可多选）',
      sectionCTitle: 'C. 期望学习课程（可多选）',
      sectionDTitle: 'D. 常规偏好上课时段',
      sectionDHint: '周日至周五开课 · 周二仅开放下午（15:00 – 17:45）· 周六休息不在课表显示。',
      parentNameLabel: '家长姓名',
      parentNamePlaceholder: '例如：陈女士 / 李先生',
      childLabel: '宝贝姓名与年龄',
      childPlaceholder: '例如：Bông（5岁）',
      childNameOnlyLabel: '宝贝姓名',
      childNameOnlyPlaceholder: '例如：Bông / Minh Anh',
      childGenderLabel: '宝贝性别',
      genderBoy: '男孩',
      genderGirl: '女孩',
      birthYearLabel: '出生年份',
      birthYearPlaceholder: '例如：2020',
      nationalityLabel: '宝贝国籍',
      nationalityPlaceholder: '例如：中国 / 越南 / 双重国籍',
      parentEmailLabel: '家长邮箱',
      parentEmailPlaceholder: '例如：parent@gmail.com',
      childSchoolLabel: '目前就读学校',
      childSchoolPlaceholder: '例如：某某幼儿园 / 小学',
      livingAreaLabel: '目前居住地址 / 希望授课区域',
      livingAreaPlaceholder: '例如：Vinhomes Grand Park（9郡）、The Vista An Phú（2郡）...',
      englishLevelLabel: '当前英语基础',
      englishLevels: [
        '零基础 · 从未接触英语 (Beginner)',
        '启蒙 · 认读字母与基础词汇 (Pre-A1)',
        '已学过自然拼读 Phonics / 开始拼读',
        '基础 · 可读短故事与简单句交流 (A1)',
        '中级 · 可写段落并自信交流 (A2)',
        '优秀 · 具备良好学术阅读与写作能力 (B1)',
        '拔尖 · 流利表达与高阶论文写作 (B2+)',
        '双语 / 接近母语流利度 (Bilingual)',
      ],
      contactLabel: '家长电话 / Zalo / KakaoTalk',
      contactPlaceholder: '例如：0901234567 或 KakaoTalk ID',
      areaLabel: '上课形式与地区',
      areas: ['Vinhomes Grand Park (第9郡)', 'The Vista An Phú (第2郡)', 'Lumière Riverside (第2郡)', 'Masteri An Phú (第2郡)', 'Estella & Cantavil (第2郡)', 'The Global City (第2郡)', 'Q2 Residences Thảo Điền (第2郡)', '线上授课 (Online)'],
      areaOptions: ['Vinhomes Grand Park (第9郡)', 'The Vista An Phú (第2郡)', 'Lumière Riverside (第2郡)', 'Masteri An Phú (第2郡)', 'Estella & Cantavil (第2郡)', 'The Global City (第2郡)', 'Q2 Residences Thảo Điền (第2郡)', '线上授课 (Online)'],
      scheduleLabel: '偏好上课时间',
      schedules: [
        '工作日晚上（18:00 – 20:30）',
        '工作日下午（15:00 – 17:45）',
        '周日 (Chủ Nhật)',
        '时间灵活 · 再商议',
      ],
      goalLabel: '学习目标或备注（选填）',
      goalPlaceholder: '例如：自然拼读启蒙、希望增强自信...',
      submitBtn: '提交预约登记',
      submittingBtn: '正在提交...',
      errors: {
        parentNameRequired: '请填写家长姓名。',
        parentEmailRequired: '请填写家长邮箱以接收自动确认通知。',
        parentEmailInvalid: '请输入有效的邮箱地址。',
        childRequired: '请填写孩子的姓名和年龄。',
        contactRequired: '请填写电话、Zalo 或 KakaoTalk ID 以便 Kayla 联系您。',
        contactInvalid: '请输入有效的电话号码（至少8位）或 KakaoTalk ID。',
        scheduleRequired: '请选择偏好时间。',
        serverFailed: '无法保存预约到服务器，请重试或通过 Zalo/Gmail/KakaoTalk 联系。',
      },
      successTitle: '预约已提交并暂锁为 Pending 状态！',
      successDesc: '完整登记表已自动发送至 Kayla 老师邮箱（nnpthu.contact@gmail.com），老师会主动与您联系。',
      emailSavedNote: '建议直接通过 KakaoTalk（ID: kaylakayla）联系老师，沟通更快、更容易提前锁定课表！',
      receiptCodeLabel: '预约编号',
      summaryChildLabel: '学员',
      summaryLivingAreaLabel: '居住与授课区域',
      summaryAreasLabel: '区域 / 形式',
      summaryPathwaysLabel: '所选课程',
      summarySlotsLabel: '所选试听时段',
      savedHeading: '本次会话提交的预约',
      clearBtn: '清空列表',
      directConnectTitle: '直接联系 Kayla',
      directConnectSub: '推荐使用 KakaoTalk（kaylakayla）联系，回复更快、更早确定上课时间！',
      zaloLabel: 'Zalo 联系',
      zaloTitle: '打开 Kayla 的 Zalo',
      gmailLabel: '发送 Gmail',
      gmailTitle: '写邮件至 nnpthu.contact@gmail.com',
      kakaoLabel: 'KakaoTalk',
      kakaoTitle: '查看 KakaoTalk ID: kaylakayla',
      copyIdLabel: 'Copy ID',
      copiedIdLabel: '已复制!',
      areaBadgeLabel: '授课范围',
      areaBadgeValue: 'Vinhomes Grand Park(9郡) – The Vista An Phú(2郡) · 5公里 · 线上',
    },
    gmailPopup: {
      title: '发送邮件给 Kayla Phonics',
      subtitle: '咨询课程安排与学费',
      toLabel: '收件人',
      copyBtn: '复制',
      copiedLabel: '已复制!',
      subjectLabel: '邮件主题',
      subjectDefault: 'Kayla Phonics - 咨询课程与学费',
      messageLabel: '留言内容',
      messagePlaceholder: '例如：想为 The Vista An Phú 附近的 5 岁宝宝咨询自然拼读课程...',
      openMailAppBtn: '打开邮箱应用发送',
      closeBtn: '关闭',
    },
    partnerPond: {
      title: '导师档案 · 鱼塘',
      subtitle: 'Kayla Phonics 真实资质档案与已核实伙伴导师网络',
      introNote: '主理导师真实档案与已添加伙伴导师：',
      visitProfileBtn: '打开主页链接',
      bookConsultBtn: '预约 Kayla 1对1 咨询',
      teachingStyleLabel: '教学风格',
      teachingStyleText:
        '温和不催促，结合 20+ 套自研双语蒙氏教具与生动英文绘本，按每个孩子的性格定制课堂节奏。',
      highlightsTitle: '已核实专业资质与教学经历',
      highlights: [
        '1,300+ 小时教学与辅导经验；在 Annateca 累计 500+ 小时授课并研发蒙氏教具。',
        'SuperTeachers with AI 结业证书（美国驻胡志明市大使馆 & STEAM for Vietnam）。',
        'Coremath Academy 线上 Writing 教师（2026/12/10 起）· EF SET 四技能 C1 · 越南国家大学经济与法律大学金融银行学士。',
      ],
      addTutorBtn: '添加真实伙伴导师',
      addTutorTitle: '添加经核实的伙伴导师链接',
      tutorNameLabel: '导师姓名',
      tutorNamePlaceholder: '导师全名',
      specialtyLabel: '科目与适合年龄',
      specialtyPlaceholder: '例如：少儿音乐 / 思维数学 · 4–8岁',
      areaLabel: '授课地区',
      areaPlaceholder: '例如：Masteri An Phú · 线上',
      bioLabel: '简介',
      bioPlaceholder: '填写导师真实教学经验...',
      linkLabel: '个人主页链接 (URL)',
      linkPlaceholder: 'https://...',
      saveTutorBtn: '保存至鱼塘',
      savingTutorBtn: '保存中...',
      cancelBtn: '取消',
      emptyNetworkTitle: '暂未添加外部伙伴导师',
      emptyNetworkDesc: '此处仅展示 Kayla 本人核实并添加的真实合作老师信息。',
      submitErrorText: '请填写导师姓名和擅长科目。',
      tutors: [
        {
          id: 'whale-lagoon',
          speciesName: '蓝鲸 · 主理导师',
          fishColor: '#2884D4',
          tutorName: 'Kayla Phonics',
          specialty: 'Phonics CVC · Great Writing · 双语蒙氏 1对1',
          area: 'Vinhomes Grand Park(9郡) – The Vista An Phú(2郡) · 5公里 · 线上',
          bio: 'Kayla Phonics 主理人 — 1,300+ 授课小时、50+ 位学员陪伴经验及 20+ 套自研双语蒙氏教具。',
          linkUrl: 'https://zalo.me/84777219727',
          isHost: true,
        },
      ],
    },
    common: {
      close: '关闭',
      backToOverview: '返回小镇全景',
      retry: '重试',
      contactChannelsHeading: '联系 Kayla',
      zaloShort: 'Zalo',
      gmailShort: 'Gmail',
      kakaoShort: 'KakaoTalk',
      copyIdBtn: 'Copy ID',
      copiedIdBtn: '已复制!',
      footerNote: 'Vinhomes Grand Park(9郡) – The Vista An Phú(2郡) · 5公里 · 线上',
    },
  },
  ja: {
    header: {
      brand: 'Kayla Phonics',
      tagline: '幼児・小学生 1対1 フォニックス＆モンテッソーリ英語の町',
      regionBadge: 'Vinhomes Grand Park · The Vista An Phú',
      inspiration: 'インスピレーション',
      bookTrialCta: '体験申込',
      landmarks: {
        'house-of-coffee': 'コーヒーハウス',
        'school-of-joy': 'よろこび学園',
        'post-office': '町の郵便局',
        'garden-of-feedback': '声の菜園',
        receptionist: '受付案内所',
        playground: 'プレイグラウンド',
        'shop-house': '教材ショップ',
      },
    },
    map: {
      welcomeBanner: 'Kayla Phonics 英語の町へようこそ',
      tapHint: '町の建物や菜園をクリックして詳細をご覧ください',
      alpacaGreeting:
        'こんにちは！アルパカのケイラです。コーヒーハウスで先生を紹介し、声の菜園で保護者の感想も読めますよ！',
      bunnyGreetings: [
        '声の菜園で保護者さまからのリアルなご感想をお待ちしています！',
        'よろこび学園には5段階ロードマップと手作りモンテッソーリ教具20種以上があります！',
        '町の郵便局では受講形式ごとの明確な料金表（200k–300k/時間）を見られます！',
      ],
      landmarkSubtitles: {
        'house-of-coffee': '教室紹介 · 講師プロフィール',
        'school-of-joy': '授業内容 · 5段階工程表',
        'post-office': '受講料の比較表',
        'garden-of-feedback': '保護者のFeedback',
        receptionist: '体験申込・お問合せ',
        playground: '憩いの公園',
        'shop-house': 'Shopee 絵本・教材',
      },
      lagoonSign: {
        title: '講師プロフィール',
        subtitle: '実績紹介・個別相談',
      },
      openLabel: '開く',
      presets: {
        overview: '全体マップ',
        plaza: '中央広場',
        garden: '声の菜園',
        lagoon: 'クジラの池',
      },
      dockNav: {
        overview: '全体マップ',
        'house-of-coffee': '紹介',
        'school-of-joy': '授業内容',
        'post-office': '受講料',
        'garden-of-feedback': 'Feedback',
        receptionist: '体験申込',
        playground: 'プレイグラウンド',
        'shop-house': '教材ショップ',
        lagoon: '講師紹介',
        inspiration: 'ヒント',
      },
      controls: {
        pauseAnimals: '動物を一時停止',
        playAnimals: 'お散歩を再開',
        resetView: '全体マップ',
        hideControls: '隠す',
        showControls: 'マップ操作',
        toggleLabels: '看板名',
        dragHint: 'ドラッグで3D回転 · スクロールで拡大縮小',
        soundLabel: '島のBGM',
        soundEnableAria: '英語の島の環境音をオンにする',
        soundDisableAria: '英語の島の環境音をオフにする',
        reducedMotionLabel: '動きを抑える',
        reducedMotionEnableAria: '視覚負荷を抑えるリデュースモーションを有効にする',
        reducedMotionDisableAria: 'リデュースモーションをオフにする',
        view2dLabel: '2Dマップ',
        view3dLabel: '3Dタウン',
      },
      viewMode: {
        webglFallbackBanner:
          'WebGLなしでも見やすい2Dタウンマップを表示中です — すべての案内とお申し込み機能がご利用いただけます。',
        map2dTitle: 'Kayla Phonics タウンマップ（2D表示）',
        map2dSubtitle: '建物や池のカードをクリックして詳細をご覧ください',
      },
      journey: {
        heading: 'ご案内ステップ',
        steps: [
          { id: 'house-of-coffee', label: '紹介' },
          { id: 'school-of-joy', label: '授業内容' },
          { id: 'lagoon', label: '講師紹介' },
          { id: 'post-office', label: '受講料' },
          { id: 'garden-of-feedback', label: 'Feedback' },
          { id: 'inspiration', label: 'ヒント' },
          { id: 'receptionist', label: '体験申込' },
        ],
      },
      animalQuotes: {
        'kayla-chibi': {
          name: 'ケイラ先生',
          line: 'こんにちは、ケイラです！コーヒーハウスで自己紹介をご覧いただくか、受付から1対1体験レッスンをご予約ください。',
        },
        'kayla-alpaca': {
          name: 'ケイラ・アルパカ',
          line: 'こんにちは！中央広場をお散歩中。コーヒーハウスにぜひ寄ってくださいね！',
        },
        'bunny-sage': {
          name: 'みどりエプロンのうさぎ',
          line: '声の菜園で保護者さまからのリアルなご感想をお待ちしています！',
        },
        'bunny-blue': {
          name: 'あおエプロンのうさぎ',
          line: 'よろこび学園で5段階フォニックス工程表とサンプル授業を見られますよ！',
        },
        'chick-yellow': {
          name: 'きいろのひよこ',
          line: 'ピヨピヨ！菜園ではお花と野菜のカテゴリごとに保護者の声を絞り込めます！',
        },
        'puppy-cream': {
          name: 'ベレー帽のこいぬ',
          line: 'ワン！砂浜の道から受付案内所へご案内しますよ！',
        },
        'whale-lagoon': {
          name: 'ケイラ・クジラ',
          line: 'プシュー！池をタップしてトゥー先生の経歴と相談予約を見てみましょう！',
        },
        'fish-slot-1': {
          name: 'カクレクマノミ',
          line: '池をタップすると講師の実績プロフィールをご覧いただけます！',
        },
        'fish-slot-2': {
          name: 'ゴールドフィッシュ',
          line: 'この池には実際に確認済みの講師情報のみを掲載しています！',
        },
        'fish-slot-3': {
          name: '翡翠ニシキゴイ',
          line: '1対1フォニックスの無料相談は、池のカードからすぐにお申し込みいただけます！',
        },
      },
    },
    coffee: {
      title: 'コーヒーハウス · 教室紹介',
      subtitle: 'Kayla Phonicsの特徴、対象年齢、フォニックス×モンテッソーリ1対1指導の価値をご紹介',
      tabs: {
        about: '教室概要・自己紹介',
        credentials: '学歴・資格',
        journey: '指導の歩み',
      },
      fullName: 'Kayla Phonics',
      nickname: '幼児・小学生英語チューター · ENTP',
      bio: 'ENTPタイプの Kayla Phonics です。幼児から小学生を対象に、CVCフォニックス・ライティングと自作の20種以上のバイリンガル・モンテッソーリ教具を用いた1対1レッスンを行っています。体系的な思考力と EF SET 4技能 C1 の英語力、好奇心あふれるアイデアで、楽しくテンポの良いレッスンをお届けします。',
      metaLine: 'Vinhomes Grand Park(9区) – The Vista An Phú(2区) · 半径5km · オンライン',
      overviewCards: {
        whatIsTitle: 'Kayla Phonicsとは？',
        whatIsDesc:
          '体系的なフォニックス指導、手作りのモンテッソーリ教具、AI個別教材を組み合わせた、やさしい1対1子ども英語教室です。',
        audienceTitle: '対象となるお子さま',
        audienceDesc:
          '生後9ヶ月〜10歳の幼児・小学生。英語が初めてのお子さま、恥ずかしがり屋なお子さま、自力読みの土台を築きたいお子さまに最適です。',
        phonicsMontessoriTitle: 'フォニックス×モンテッソーリの価値',
        phonicsMontessoriDesc:
          '丸暗記ではなく、砂文字板やミニチュアに触れながら音と文字をつなぐことで、初めての単語も自信を持って読めるようになります。',
        oneOnOneTitle: '1対1レッスンのメリット',
        oneOnOneDesc:
          'お子さまのペースに100%合わせた進行、クリアなバイリンガル発音モデル、毎回の丁寧なフィードバックをお届けします。',
      },
      stats: [
        { value: '50+', label: '指導した生徒数' },
        { value: '15+', label: '1年以上継続生' },
        { value: '20+', label: 'モンテッソーリ教具' },
        { value: '1,300+', label: '累計指導時間' },
      ],
      credentials: [
        {
          title: 'EF SET 英語認定（4技能 · C1）',
          period: '英語力',
          orgIntro: 'EF Education First による国際標準オンライン英語テストです。',
          orgPrestige: 'CEFR 国際基準に準拠し、世界の教育機関・企業で採用されています。',
          roleDetail: '聴く・話す・読む・書くの4技能すべてで C1 取得。',
          description: 'EF SET 聴く・話す・読む・書くの4技能で C1 レベル取得。',
        },
        {
          title: 'ベトナム国家大学経済法科大学 金融・銀行学学士',
          period: '2019 – 2024',
          orgIntro: 'ホーチミン国家大学傘下の有力国立大学（UEL）です。',
          orgPrestige: 'ベトナム南部の経済・金融・法学分野の代表校。',
          roleDetail: '金融・銀行学学士号取得。',
          description: 'ベトナム国家大学経済法科大学（UEL）卒。',
        },
        {
          title: 'SuperTeachers with AI（ホーチミン米国大使館 × STEAM for Vietnam）',
          period: '05 – 10/2026',
          orgIntro: 'ホーチミン米国大使館と STEAM for Vietnam 共催の AI 教育プログラムです。',
          orgPrestige: '全国の教育者へ最新 AI 指導法を届ける大型プロジェクト。',
          roleDetail: '修了証取得。子どもごとの個別教材制作に活用しています。',
          description: 'ホーチミン米国大使館 & STEAM for Vietnam 修了証。',
        },
        {
          title: 'SDIP · Start Do It Project',
          period: '2025 – 2026',
          orgIntro: '若者主体の教育・スキルアップイベントプロジェクトです。',
          orgPrestige: '各回約30名規模のイベントを5〜6回成功開催。',
          roleDetail: 'イベント運営・進行を担当。',
          description: 'SDIP イベント運営・修了認定。',
        },
        {
          title: 'EFFI · English For Fun and Innovation (UEL)',
          period: '大学サークル',
          orgIntro: 'ベトナム国家大学経済法科大学（UEL）の英語・創造サークルです。',
          orgPrestige: '英語実践と創造的ワークショップを融合した活気ある学内コミュニティ。',
          roleDetail: 'マーケティング部メンバー — イベント企画と広報を担当。',
          description: 'マーケティング部メンバー · EFFI。',
        },
        {
          title: 'YCU · UEL 若者創造クラブ（CLB Sáng Tạo Trẻ）',
          period: '大学サークル',
          orgIntro: 'UEL の創造力・企画力・広報力を育む公式学生団体です。',
          orgPrestige: '各種アイデアコンテストやスキルワークショップを主催。',
          roleDetail: '広報部長 — コンテンツ戦略と広報チームを統括。',
          description: '広報部長 · YCU（UEL）。',
        },
        {
          title: 'レ・クイ・ドン高校（Le Quy Don）· 文学専攻',
          period: '高校',
          orgIntro: '豊かな学問の伝統を持つ進学校・専門高校です。',
          orgPrestige: '高い表現力と論理的思考を育む教育で知られています。',
          roleDetail: '文学専攻 — 豊かな物語表現と分かりやすい文章力の土台を築きました。',
          description: '文学専攻 · レ・クイ・ドン高校。',
        },
      ],
      journey: [
        {
          id: 'twinkl-ambassador',
          period: '2026/12/23 – 現在',
          role: 'Twinkl Vietnam アンバサダー · Twinkl Phonics 担当',
          place: 'Twinkl Educational Publishing (UK)',
          orgIntro: '100万点以上の教材を提供する英国最大級の教育出版社です。',
          orgPrestige: 'Twinkl Phonics は英国教育省（DfE）公認で世界200以上の国・地域で利用されています。',
          roleDetail: 'Twinkl Vietnam 公式アンバサダーとして Twinkl Phonics の普及と活用法を発信。',
          summary: 'Twinkl Vietnam アンバサダー（Twinkl Phonics 専門）。',
        },
        { id: 'coremath-writing', period: '2026/12/10 – 現在', role: 'オンライン・ライティング講師', place: 'Coremath Academy', summary: 'Coremath Academy でライティング指導を担当。' },
        { id: 'annateca', period: '12/2024 – 現在', role: '英語教師・教材開発者', place: 'Annateca', summary: '500時間以上の指導と20種以上のバイリンガル教具開発。' },
        { id: 'private-1on1', period: '08/2023 – 現在', role: 'プライベート1対1英語講師', place: 'Kayla Phonics · トゥドゥック · ビエンホア · オンライン', summary: '50名以上指導・15名以上が1年以上継続。' },
        {
          id: 'yaho',
          period: '2021',
          role: 'Play Tutor · “The Best Tutor of June 2021”',
          place: 'YAHO!',
          proofImage: '/assets/aistudio/468737437_901283982144056_391979848933425274_n_658fe3ba.jpg',
          proofCaption: 'The Best Tutor of June (06.2021) · YAHO!',
          summary: 'YAHO! 2021年6月ベストチューター受賞。',
        },
        { id: 'kyna', period: '2021 – 2024', role: 'オンライン英語講師', place: 'Kyna English', summary: 'ベトナム大手オンライン英語 Kyna English で指導。' },
        { id: 'speakwell', period: '2021 – 2024', role: 'オンライン英語講師', place: 'SpeakWell', summary: '小学生向けスピーキング・フォニックス指導（Kyna合算約420時間）。' },
        { id: 'funix', period: '2021 – 2024', role: 'ラーニングメンター', place: 'FUNiX (FPT Education)', summary: 'FPT教育グループ傘下オンライン大学メンター（約70時間）。' },
        { id: 'agena', period: '2021 – 2022', role: '教材開発インターン', place: 'AGENA English Center', summary: '子ども向け英語教材の制作補助。' },
        {
          id: 'lets-do-it',
          period: '2025',
          role: 'コーディネーター · スポンサー渉外 & デザイン',
          place: "Let's Do It! Ho Chi Minh City",
          orgIntro: '世界190カ国以上で展開する World Cleanup Day のホーチミン支部。',
          orgPrestige: '2025/09/21 開催にて The Body Shop、DOL、Fuwa3e、Tech Beat 等多数の協賛を獲得。',
          roleDetail: 'イベント運営、スポンサー獲得、広報デザインを担当。',
          proofImage: '/assets/aistudio/image_fa350786.png',
          proofCaption: 'World Cleanup Day 21.09.2025 協賛感謝バナー',
          summary: '運営・スポンサー獲得・デザイン担当。',
        },
        { id: 'capstone', period: '2022', role: 'ボランティア & 英語通訳', place: 'Capstone Education Vietnam', summary: '2022年留学フェア通訳・運営補助。' },
      ],
      ctaExploreCurriculum: 'カリキュラム工程表を見る',
      ctaBookTrial: '体験レッスンを申し込む',
    },
    school: {
      title: 'よろこび学園 · レッスン内容',
      subtitle: 'フォニックス・モンテッソーリ、Great Writing、5つの専門コースをご覧ください',
      enrollThisPlan: '受付案内所でこのコースを申し込む',
      plans: [
        {
          id: 'phonics-cvc',
          code: '01',
          age: '4 – 10歳',
          title: 'Phonics by Oxford Phonics World (Level 1 – 5)',
          description: '文字の音、CVCの音の組み立て、二重音字から英語絵本の自立読みまで5段階で習得。',
          highlights: ['遊びながら26音＆CVC習得', '1–5レベルの長母音・複合つづり', '無理なく楽しむ英語絵本'],
        },
        {
          id: 'great-writing-assessment',
          code: '02',
          age: '7 – 14歳',
          title: 'Great Writing by National Geographic',
          description: '正確な文構造と文法、語彙力、パラグラフ構成、エッセイ執筆と批判的思考力を養成。',
          highlights: ['正確な英作文と語彙力強化', '論理的な段落・エッセイ構成', '思考力を深める実践テーマ'],
        },
        {
          id: 'bilingual-montessori',
          code: '03',
          age: '9ヶ月 – 4歳',
          title: 'バイリンガル・モンテッソーリ',
          description: '自作の20種以上のバイリンガル教具で、言語・感覚・文化を五感で学びます。',
          highlights: ['安全で温かな手作り教具', '触れて動く体験型レッスン', '乳幼児期の発達段階に合わせたペース'],
        },
        {
          id: 'read-and-play',
          code: '04',
          age: '3 – 8歳',
          title: 'Read and Play',
          description: '英語絵本の読み聞かせとロールプレイ遊びを組み合わせ、自然な会話力を育みます。',
          highlights: ['興味に合わせた英語絵本', 'ごっこ遊び＆自然な発話練習', '読書が大好きになる楽しい時間'],
        },
        {
          id: 'arts-and-craft',
          code: '05',
          age: '3 – 10歳',
          title: 'Arts & Craft（クラフト体験英語）',
          description: '工作やお絵描きを楽しみながら、英語の指示表現や語彙・会話を自然に身につけます。',
          highlights: ['創作活動を通した実践英語', '指先の発達と創造性を育成', '毎回完成作品をお持ち帰り'],
        },
      ],
    },
    postOffice: {
      title: '町の郵便局 · 受講料',
      subtitle: '受講形式ごとの時間・回数・料金・含まれる教具特典を一覧で比較できます',
      formatOnline: 'オンライン 1対1',
      formatOffline: 'ご自宅訪問（9区 – 2区 · 半径5km）',
      onlinePrice: '120,000đ – 200,000đ / 回',
      offlinePrice: '225,000đ – 285,000đ / 時間',
      onlineNote: 'Zoom/Meetでの双方向1対1授業。フォニックスゲームとカスタム単語カード付き。',
      offlineNote: 'Vinhomes Grand Park(9区)〜The Vista An Phú(2区)沿線・半径5km優先 — バイリンガル・モンテッソーリ教具を持参します。',
      includedTitle: 'すべてのレッスンに含まれる内容',
      includedItems: [
        'お子さまの年齢・性格に合わせた個別レベルチェックと学習プラン。',
        'Kayla自作バイリンガル・モンテッソーリ教具のレッスン内活用。',
        'オリジナル単語カード、クラフト教材、Read & Play絵本ワークシート。',
        '毎回のレッスン後に保護者さまへ進捗メモをお届け。',
      ],
      goToReceptionBtn: '受付案内所でお申し込みへ',
    },
    garden: {
      title: '声の菜園 · Feedback',
      subtitle: '実際に投稿された保護者のご感想を植物カテゴリ別に閲覧できます',
      pickPlantHint: '種類で絞り込むか、植えられた植物をクリックして詳細を読む：',
      uploadBtn: 'ご感想を投稿する',
      uploadTitle: '菜園に実際のご感想を植える',
      cropSelectLabel: '野菜・お花を選ぶ',
      cropLabels: {
        carrot: 'にんじん',
        hydrangea: 'あじさい',
        tomato: 'ミニトマト',
        rose: 'ピーチローズ',
        lettuce: 'シャキシャキレタス',
        tulip: 'パステルチューリップ',
      },
      filters: {
        all: 'すべて',
        flowers: 'お花',
        vegetables: 'お野菜',
      },
      parentLabel: '保護者のお名前',
      parentPlaceholder: '例：ミンアンちゃんのママ',
      contextLabel: 'お子さまの年齢・地域',
      contextPlaceholder: '例：5歳 · Masteri An Phú',
      quoteLabel: 'ご感想内容',
      quotePlaceholder: '実際のご感想をご記入ください（8文字以上）...',
      saveCropBtn: '菜園に保存する',
      savingCropBtn: '保存中...',
      cancelBtn: 'キャンセル',
      emptySlotTitle: 'まだ投稿されたご感想がありません',
      emptySlotDesc:
        '誠実な情報提供のため、架空の体験談は掲載していません。ご受講いただいた保護者さまは上のボタンから最初のご感想をお寄せください。',
      emptyFilteredDesc: '選択中のカテゴリにはまだご感想がありません。',
      verifiedNotice: 'サーバーに保存された実際のご投稿のみが表示されます。',
      loadingText: '声の菜園を読み込み中...',
      errorText: 'サーバーからご感想を読み込めませんでした。',
      submitErrorText: '保護者のお名前と8文字以上のご感想をご入力ください。',
      crops: [],
    },
    receptionist: {
      title: '受付案内所 · 体験レッスン＆相談申込',
      subtitle: 'ご家族の情報をご入力のうえ、週間スケジュールからご希望の体験枠をお選びください',
      formTitle: '体験レッスン・個別相談フォーム',
      planLabel: 'ご希望のメインコース',
      sectionATitle: 'A. 保護者・お子さま情報',
      sectionBTitle: 'B. 受講形式・エリア（複数選択可）',
      sectionCTitle: 'C. ご希望のプログラム（複数選択可）',
      sectionDTitle: 'D. ご希望の通常スケジュール',
      sectionDHint: '日曜日〜金曜日の週間スケジュール · 火曜日は午後（15:00 – 17:45）のみ開講 · 土曜日は休講のため非表示。',
      parentNameLabel: '保護者さまのお名前',
      parentNamePlaceholder: '例：佐藤 / 田中',
      childLabel: 'お子さまのお名前・年齢',
      childPlaceholder: '例：ボンちゃん（5歳）',
      childNameOnlyLabel: 'お子さまのお名前',
      childNameOnlyPlaceholder: '例：ボンちゃん',
      childGenderLabel: 'お子さまの性別',
      genderBoy: '男の子',
      genderGirl: '女の子',
      birthYearLabel: '生まれ年',
      birthYearPlaceholder: '例：2020',
      nationalityLabel: 'お子さまの国籍',
      nationalityPlaceholder: '例：日本 / ベトナム / 二重国籍',
      parentEmailLabel: '保護者メールアドレス',
      parentEmailPlaceholder: '例：parent@gmail.com',
      childSchoolLabel: '通園・通学先',
      childSchoolPlaceholder: '例：〇〇幼稚園・小学校',
      livingAreaLabel: '現在のお住まい・ご希望の受講エリア',
      livingAreaPlaceholder: '例：Vinhomes Grand Park（9区）、The Vista An Phú（2区）...',
      englishLevelLabel: '現在の英語レベル',
      englishLevels: [
        '英語に触れたことがない (Beginner)',
        'アルファベットと基本単語を知っている (Pre-A1)',
        'フォニックス学習中・読み始め (Phonics)',
        '短い絵本や簡単な文での会話ができる (A1)',
        '中級・パラグラフ作成と会話に自信がある (A2)',
        '上級・アカデミックな読解とライティングが得意 (B1)',
        '最上級・流暢な会話とエッセイ執筆が可能 (B2+)',
        'バイリンガル・ネイティブ同等レベル (Bilingual)',
      ],
      contactLabel: 'ご連絡先（電話 / Zalo / KakaoTalk）',
      contactPlaceholder: '例：0901234567 または KakaoTalk ID',
      areaLabel: '受講形式・エリア',
      areas: ['Vinhomes Grand Park (9区)', 'The Vista An Phú (2区)', 'Lumière Riverside (2区)', 'Masteri An Phú (2区)', 'Estella & Cantavil (2区)', 'The Global City (2区)', 'Q2 Residences Thảo Điền (2区)', 'オンライン (Online)'],
      areaOptions: ['Vinhomes Grand Park (9区)', 'The Vista An Phú (2区)', 'Lumière Riverside (2区)', 'Masteri An Phú (2区)', 'Estella & Cantavil (2区)', 'The Global City (2区)', 'Q2 Residences Thảo Điền (2区)', 'オンライン (Online)'],
      scheduleLabel: 'ご希望の時間帯',
      schedules: [
        '平日夕方・夜（18:00 – 20:30）',
        '平日午後（15:00 – 17:45）',
        '日曜日 (Chủ Nhật)',
        '柔軟に相談したい',
      ],
      goalLabel: '学習目標・メモ（任意）',
      goalPlaceholder: '例：フォニックス入門、やさしい会話づくり...',
      submitBtn: 'お申込みを送信',
      submittingBtn: '送信中...',
      errors: {
        parentNameRequired: '保護者さまのお名前をご入力ください。',
        parentEmailRequired: '自動確認メール送信のためメールアドレスをご入力ください。',
        parentEmailInvalid: '正しいメールアドレスをご入力ください。',
        childRequired: 'お子さまのお名前と年齢をご入力ください。',
        contactRequired: 'お電話番号・Zalo・またはKakaoTalk IDをご入力ください。',
        contactInvalid: '8桁以上の電話番号またはKakaoTalk IDをご入力ください。',
        scheduleRequired: 'ご希望の時間帯をご選択ください。',
        serverFailed: 'サーバーへの保存に失敗しました。再試行するかZalo/Gmail/KakaoTalkよりご連絡ください。',
      },
      successTitle: 'お申込みを受け付け、Pending として仮押さえしました！',
      successDesc: 'お申込み内容はすべて Kayla 先生のメール（nnpthu.contact@gmail.com）へ自動送信され、先生から直接ご連絡いたします。',
      emailSavedNote: 'より早くやり取りし日程を確定できるよう、KakaoTalk（ID: kaylakayla）からのご連絡をおすすめします！',
      receiptCodeLabel: '受付番号',
      summaryChildLabel: '生徒さま',
      summaryLivingAreaLabel: 'お住まい・受講エリア',
      summaryAreasLabel: 'エリア・形式',
      summaryPathwaysLabel: '選択コース',
      summarySlotsLabel: 'ご希望の体験日時',
      savedHeading: '今回のセッションで送信済み',
      clearBtn: '履歴を消去',
      directConnectTitle: 'Kayla先生へ直接連絡',
      directConnectSub: 'お急ぎの際は KakaoTalk（kaylakayla）からのご連絡が最もスムーズです！',
      zaloLabel: 'Zaloで相談',
      zaloTitle: 'KaylaのZaloを開く',
      gmailLabel: 'Gmailを送る',
      gmailTitle: 'nnpthu.contact@gmail.com へメールを作成',
      kakaoLabel: 'KakaoTalk',
      kakaoTitle: 'KakaoTalk ID: kaylakayla を表示',
      copyIdLabel: 'Copy ID',
      copiedIdLabel: 'コピー済み！',
      areaBadgeLabel: '対応エリア',
      areaBadgeValue: 'Vinhomes Grand Park(9区) – The Vista An Phú(2区) · 半径5km · オンライン',
    },
    gmailPopup: {
      title: 'Kayla Phonicsへメールを送る',
      subtitle: 'スケジュール・受講料のお問い合わせ',
      toLabel: '宛先',
      copyBtn: 'コピー',
      copiedLabel: 'コピー済み！',
      subjectLabel: '件名',
      subjectDefault: 'Kayla Phonics - コース・受講料のお問い合わせ',
      messageLabel: 'メッセージ',
      messagePlaceholder: '例：The Vista An Phú周辺で5歳児向けの1対1フォニックス体験を希望しています...',
      openMailAppBtn: 'Gmail / メールアプリを開く',
      closeBtn: '閉じる',
    },
    partnerPond: {
      title: '講師プロフィール · 池',
      subtitle: 'Kayla Phonics先生の認証済みプロフィールと実在パートナーネットワーク',
      introNote: '公式講師プロフィール＆登録済みパートナー講師：',
      visitProfileBtn: 'プロフィールを開く',
      bookConsultBtn: 'Kayla先生に1対1相談を予約する',
      teachingStyleLabel: '指導スタイル',
      teachingStyleText:
        'お子さまのペースを大切にし、20種以上の手作りモンテッソーリ教具と英語絵本教材で楽しく導きます。',
      highlightsTitle: '確認済みの資格・指導実績',
      highlights: [
        '累計1,300+時間の指導・メンタリング実績；Annatecaにて500+時間指導＆教材開発。',
        'SuperTeachers with AI 修了証（ホーチミン米国大使館 & STEAM for Vietnam）。',
        'Coremath Academy オンライン・ライティング講師（2026/12/10〜）· EF SET 4技能 C1 · ベトナム国家大学経済法科大学 金融・銀行学学士。',
      ],
      addTutorBtn: 'パートナー講師を追加',
      addTutorTitle: '実在するパートナー講師を登録する',
      tutorNameLabel: '先生のお名前',
      tutorNamePlaceholder: 'お名前をご入力ください',
      specialtyLabel: '担当科目・対象年齢',
      specialtyPlaceholder: '例：キッズ音楽 / 算数 · 4〜8歳',
      areaLabel: 'エリア',
      areaPlaceholder: '例：Masteri An Phú · オンライン',
      bioLabel: 'ひとこと紹介',
      bioPlaceholder: '確認済みの指導経歴をご記入ください...',
      linkLabel: '紹介ページURL',
      linkPlaceholder: 'https://...',
      saveTutorBtn: '池に保存する',
      savingTutorBtn: '保存中...',
      cancelBtn: 'キャンセル',
      emptyNetworkTitle: 'まだ外部パートナー講師は登録されていません',
      emptyNetworkDesc: 'Kayla本人が確認・追加した実在の連携講師のみがここに表示されます。',
      submitErrorText: '先生のお名前と担当科目をご入力ください。',
      tutors: [
        {
          id: 'whale-lagoon',
          speciesName: 'シロナガスクジラ · メイン講師',
          fishColor: '#2884D4',
          tutorName: 'Kayla Phonics',
          specialty: 'Phonics CVC · Great Writing · バイリンガルモンテッソーリ 1対1',
          area: 'Vinhomes Grand Park(9区) – The Vista An Phú(2区) · 半径5km · オンライン',
          bio: 'Kayla Phonics代表 — 累計1,300+指導時間、50+名指導、自作モンテッソーリ教具20種以上を開発。',
          linkUrl: 'https://zalo.me/84777219727',
          isHost: true,
        },
      ],
    },
    common: {
      close: '閉じる',
      backToOverview: '全体マップへ戻る',
      retry: '再試行',
      contactChannelsHeading: 'Kayla先生へのご連絡',
      zaloShort: 'Zalo',
      gmailShort: 'Gmail',
      kakaoShort: 'KakaoTalk',
      copyIdBtn: 'Copy ID',
      copiedIdBtn: 'コピー済み',
      footerNote: 'Vinhomes Grand Park(9区) – The Vista An Phú(2区) · 半径5km · オンライン',
    },
  },
};
