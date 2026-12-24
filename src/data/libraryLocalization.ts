import type { LangCode } from './translations';
import type { BookSeries } from '../utils/bookLibrary';

interface LocalizedSeriesText {
  subtitle: string;
  description: string;
  ageGroupSummary: string;
  categoryLabel: string;
  subjectLabel: string;
}

const SERIES_TEXT_BY_LANG: Record<string, Record<LangCode, LocalizedSeriesText>> = {
  'series-oxford-phonics': {
    vi: {
      subtitle: 'Bộ giáo trình Phonics 5 cấp độ · Học bài bản theo chu trình 3 bước',
      description:
        'Mỗi cấp độ gồm trọn bộ Student Book + Workbook đồng bộ từ Level 1 đến Level 5, giúp trẻ 3.5–10 tuổi làm chủ hệ thống âm vị, ghép vần CVC, nguyên âm dài, phụ âm ghép và tự tin đọc truyện ngắn. Student Book trên lớp · Workbook đúc kết cuối buổi · Homework ôn từ vựng & luyện viết.',
      ageGroupSummary: '3.5 – 10 tuổi',
      categoryLabel: 'Phonics & Đọc sớm',
      subjectLabel: 'Phonics',
    },
    en: {
      subtitle: '5-level structured Phonics series · Clear 3-step learning cycle',
      description:
        'Each level pairs Student Book + Workbook from Level 1 to Level 5, guiding children ages 3.5–10 through letter sounds, CVC blending, long vowels, consonant blends, and early stories. Student Book in class · Workbook recap · Homework vocabulary & writing practice.',
      ageGroupSummary: 'Ages 3.5–10',
      categoryLabel: 'Phonics & Early Reading',
      subjectLabel: 'Phonics',
    },
    ko: {
      subtitle: '체계적인 5단계 파닉스 과정 · 명확한 3단계 학습 사이클',
      description:
        'Level 1부터 Level 5까지 Student Book과 Workbook이 통합 구성되어 3.5~10세 아이들이 음가, CVC 블렌딩, 장모음, 이중자음, 짧은 스토리 읽기를 단계적으로 익힙니다. 수업 중 Student Book · 마무리 Workbook · 가정 복습 Homework로 운영됩니다.',
      ageGroupSummary: '3.5~10세',
      categoryLabel: '파닉스 & 초기 읽기',
      subjectLabel: 'Phonics',
    },
    zh: {
      subtitle: '5个级别系统自然拼读教材 · 清晰的三步学习闭环',
      description:
        '每级均整合 Student Book + Workbook（Level 1 至 Level 5），帮助 3.5–10 岁孩子掌握字母发音、CVC 拼读、长元音、辅音组合并自信朗读短篇故事。课堂学习 Student Book · 课尾总结 Workbook · 居家巩固 Homework。',
      ageGroupSummary: '3.5–10岁',
      categoryLabel: '自然拼读与早期阅读',
      subjectLabel: 'Phonics',
    },
    ja: {
      subtitle: '5段階の体系的フォニックス教材 · わかりやすい3ステップ学習',
      description:
        'Level 1〜5すべてにStudent BookとWorkbookを統合。3.5〜10歳のお子さまが文字の音、CVCブレンディング、長母音、子音ブレンド、短いストーリー読解を段階的に習得します。授業：Student Book・まとめ：Workbook・復習：Homework。',
      ageGroupSummary: '3.5〜10歳',
      categoryLabel: 'フォニックス・初期リーディング',
      subjectLabel: 'Phonics',
    },
  },
  'series-great-writing': {
    vi: {
      subtitle: 'Chương trình Viết Học thuật 6 cấp độ · Kèm nền tảng bài tập online Spark',
      description:
        'Bộ giáo trình viết học thuật 6 cấp độ từ National Geographic Learning dành cho học sinh từ 8 tuổi trở lên: xây dựng câu chuẩn xác, phát triển đoạn văn mạch lạc, bài luận phân tích và tiểu luận nghiên cứu. Đi kèm nền tảng làm bài tập online tương tác Spark.',
      ageGroupSummary: '8+ tuổi',
      categoryLabel: 'Viết học thuật',
      subjectLabel: 'Writing & Ngữ pháp',
    },
    en: {
      subtitle: '6-level academic writing series · Paired with Spark online practice',
      description:
        'A 6-level writing curriculum from National Geographic Learning for learners ages 8+: moving from clear sentences and well-structured paragraphs to analytical and research essays, supported by interactive Spark online practice.',
      ageGroupSummary: 'Ages 8+',
      categoryLabel: 'Academic Writing',
      subjectLabel: 'Writing & Grammar',
    },
    ko: {
      subtitle: '6단계 아카데믹 라이팅 과정 · Spark 온라인 연습 플랫폼 연계',
      description:
        '8세 이상 학생을 위한 National Geographic Learning의 6단계 쓰기 교재입니다. 정확한 문장 구성부터 단락, 분석 에세이까지 체계적으로 발전시키며 Spark 온라인 연습 플랫폼과 함께 학습합니다.',
      ageGroupSummary: '8세 이상',
      categoryLabel: '아카데믹 라이팅',
      subjectLabel: 'Writing & 문법',
    },
    zh: {
      subtitle: '6个级别学术写作课程 · 配套 Spark 在线互动练习平台',
      description:
        '面向 8 岁及以上学习者的 National Geographic Learning 六级写作教材：从准确造句与连贯段落逐步进阶到分析型议论文，并配合 Spark 在线互动练习巩固提升。',
      ageGroupSummary: '8岁以上',
      categoryLabel: '学术写作',
      subjectLabel: 'Writing & 语法',
    },
    ja: {
      subtitle: '6段階アカデミック・ライティング · Sparkオンライン練習連携',
      description:
        '8歳以上向けのNational Geographic Learningによる6段階ライティング教材です。正確な文作りから段落構成、エッセイ執筆まで段階的に伸ばし、Sparkのオンライン課題と組み合わせて学びます。',
      ageGroupSummary: '8歳以上',
      categoryLabel: 'アカデミック・ライティング',
      subjectLabel: 'Writing・文法',
    },
  },
  'series-raz-kids': {
    vi: {
      subtitle: 'Lộ trình đọc Oxford Reading Tree (Stage 1+ → Stage 9) · Luôn trả lời câu hỏi sau khi đọc',
      description:
        'Chương trình Read & Play đồng hành cùng bộ sách kinh điển Oxford Reading Tree (Biff, Chip, Kipper & Floppy) từ Stage 1+ đến Stage 9. Kế hoạch 1:1 cùng cô Kayla giúp bé rèn ghép âm trong ngữ cảnh, từ vựng, ngữ điệu và LUÔN trả lời câu hỏi đọc hiểu sau khi đọc xong mỗi truyện.',
      ageGroupSummary: '3.5 – 10+ tuổi',
      categoryLabel: 'Đọc & Chơi',
      subjectLabel: 'Đọc & Nói',
    },
    en: {
      subtitle: 'Oxford Reading Tree pathway (Stage 1+ → Stage 9) · Comprehension Q&A after every story',
      description:
        'Read & Play follows the iconic Oxford Reading Tree series (Biff, Chip, Kipper & Floppy) from Stage 1+ to Stage 9. Kayla’s 1:1 reading plan builds phonics decoding, vocabulary, and intonation — and ALWAYS finishes every story with comprehension questions.',
      ageGroupSummary: 'Ages 3.5–10+',
      categoryLabel: 'Read & Play',
      subjectLabel: 'Reading & Speaking',
    },
    ko: {
      subtitle: 'Oxford Reading Tree 로드맵 (Stage 1+ → Stage 9) · 읽기 후 항상 질의응답',
      description:
        'Biff, Chip, Kipper & Floppy의 대표 원서 Oxford Reading Tree Stage 1+~9와 함께하는 과정입니다. 파닉스, 어휘, 억양을 기르며 모든 책의 끝에는 반드시 독해 질문에 답하는 연습을 진행합니다.',
      ageGroupSummary: '3.5~10세+',
      categoryLabel: 'Read & Play',
      subjectLabel: '읽기 & 말하기',
    },
    zh: {
      subtitle: '牛津阅读树 ORT 路线（Stage 1+ → Stage 9）· 读后必答理解问题',
      description:
        '同步经典牛津阅读树（Biff、Chip、Kipper 与 Floppy）Stage 1+ 至 Stage 9。Kayla 的 1对1 阅读计划在自然拼读、词汇与语调之外，始终坚持每篇故事读后完成阅读理解问答。',
      ageGroupSummary: '3.5–10岁+',
      categoryLabel: '阅读与游戏',
      subjectLabel: '阅读与口语',
    },
    ja: {
      subtitle: 'Oxford Reading Tree 工程（Stage 1+ → Stage 9）· 読後に必ずQ&A',
      description:
        '定番の Oxford Reading Tree（Biff・Chip・Kipper・Floppy）Stage 1+〜9に沿ったプログラムです。フォニックス・語彙・抑揚に加え、毎回の読後に必ず内容理解の質問へ答える練習を行います。',
      ageGroupSummary: '3.5〜10歳+',
      categoryLabel: 'Read & Play',
      subjectLabel: 'リーディング・スピーキング',
    },
  },
};

export function localizeBookSeries(series: BookSeries, lang: LangCode): BookSeries {
  const entry = SERIES_TEXT_BY_LANG[series.id]?.[lang];
  if (!entry) return series;
  return {
    ...series,
    subtitle: entry.subtitle,
    description: entry.description,
    age_group_summary: entry.ageGroupSummary,
    category: entry.categoryLabel,
    subject: entry.subjectLabel,
  };
}

export const MONTESSORI_STANDALONE_UI: Record<
  LangCode,
  {
    tabLabel: string;
    eyebrow: string;
    title: string;
    intro: string;
    noteBanner: string;
    areas: Array<{ age: string; title: string; focus: string; activities: string }>;
    ctaLabel: string;
  }
> = {
  vi: {
    tabLabel: 'Montessori',
    eyebrow: 'Giáo dục sớm độc lập · Chỉ dạy Offline',
    title: 'Chương trình Montessori Song ngữ (Tách biệt hoàn toàn với Phonics)',
    intro:
      'Montessori là phương pháp giáo dục sớm lấy trẻ làm trung tâm qua giáo cụ trực quan, giác quan và kỹ năng sống tự lập — không phải chương trình dạy đánh vần Phonics. Các buổi học Montessori được tổ chức trực tiếp tại nhà cùng cô Kayla.',
    noteBanner:
      'Lưu ý: Montessori chỉ áp dụng hình thức Offline. Bé dưới 1 tuổi có lộ trình cảm quan riêng biệt; ba mẹ có thể kết hợp Montessori với Reading & Play hoặc Arts & Craft.',
    areas: [
      {
        age: 'Dưới 1 tuổi',
        title: 'Khám phá giác quan & Gắn kết đầu đời',
        focus: 'Kích thích thị giác, thính giác, xúc giác nhẹ nhàng và phản hồi âm thanh tiếng Anh tự nhiên.',
        activities: 'Hộp vật thể tự nhiên, âm nhạc êm dịu, trò chơi ú òa song ngữ, tương tác mắt cùng ba mẹ.',
      },
      {
        age: '1 – 3 tuổi',
        title: 'Thực hành cuộc sống & Ngôn ngữ đời sống',
        focus: 'Xây dựng sự tự tin vận động tinh, khả năng tập trung và vốn từ vựng gắn với đồ vật thật.',
        activities: 'Rót nước, chuyển hạt, phân loại màu/kích thước, gọi tên đồ vật thật bằng tiếng Anh.',
      },
      {
        age: '3 – 6 tuổi',
        title: 'Tư duy độc lập, Cảm quan & Giao tiếp tự nhiên',
        focus: 'Rèn kỹ năng tự lập, quan sát, logic phân loại và diễn đạt nhu cầu hàng ngày bằng câu ngắn.',
        activities: 'Hoạt động cảm quan mở rộng, ghép cặp hình ảnh – vật thật, kể chuyện trải nghiệm thực tế.',
      },
    ],
    ctaLabel: 'Đăng ký buổi Montessori thử (Offline)',
  },
  en: {
    tabLabel: 'Montessori',
    eyebrow: 'Standalone Early Childhood Track · Offline Only',
    title: 'Bilingual Montessori Program (Separate from Phonics)',
    intro:
      'Montessori is a child-led early education method built around sensory exploration, hands-on materials, and practical life independence — completely distinct from Phonics decoding instruction. All Montessori sessions are held in-person.',
    noteBanner:
      'Note: Montessori is offered offline only. Babies under 1 year old follow a gentle sensory program. Families may pair Montessori with Reading & Play or Arts & Craft.',
    areas: [
      {
        age: 'Under 1 year',
        title: 'Gentle Sensory Discovery & Bonding',
        focus: 'Soft visual, auditory, and tactile stimulation alongside natural spoken English.',
        activities: 'Natural texture baskets, calm songs, bilingual peek-a-boo, and eye-contact play.',
      },
      {
        age: 'Ages 1–3',
        title: 'Practical Life & Everyday Vocabulary',
        focus: 'Fine-motor independence, sustained attention, and real-object English naming.',
        activities: 'Pouring, transferring, sorting by color/size, and naming everyday real objects.',
      },
      {
        age: 'Ages 3–6',
        title: 'Independent Thinking & Natural Communication',
        focus: 'Self-reliance, observation, classification logic, and expressing daily needs clearly.',
        activities: 'Sensory extensions, object-to-picture matching, and real-life storytelling.',
      },
    ],
    ctaLabel: 'Book an Offline Montessori Trial',
  },
  ko: {
    tabLabel: '몬테소리',
    eyebrow: '독립 유아 교육 과정 · 오프라인 전용',
    title: '이중언어 몬테소리 프로그램 (Phonics와 별도 운영)',
    intro:
      '몬테소리는 감각 교구와 일상 생활 자립 활동을 통해 아이의 자기주도성을 키우는 교육법으로, 알파벳 음가를 배우는 Phonics 과정과는 별도로 운영됩니다. 모든 몬테소리 수업은 방문(오프라인) 전용입니다.',
    noteBanner:
      '안내: 몬테소리는 오프라인 수업만 진행합니다. 만 1세 미만 영아는 전용 감각 프로그램으로 운영됩니다.',
    areas: [
      {
        age: '만 1세 미만',
        title: '감각 탐색 및 초기 애착 형성',
        focus: '부드러운 시각·청각·촉각 자극과 자연스러운 영어 음성 노출.',
        activities: '자연 소재 바구니, 잔잔한 동요, 이중언어 까꿍 놀이, 눈맞춤 상호작용.',
      },
      {
        age: '1~3세',
        title: '일상 생활 및 생활 어휘 확장',
        focus: '소근육 자립심, 집중력, 실물 중심 영어 단어 익히기.',
        activities: '물 따르기, 옮기기, 색/크기 분류, 실제 사물 영어 이름 말하기.',
      },
      {
        age: '3~6세',
        title: '자기주도 사고 및 자연스러운 의사소통',
        focus: '자립심, 관찰력, 분류 논리와 짧은 문장으로 의사 표현하기.',
        activities: '심화 감각 활동, 실물-카드 매칭, 일상 경험 이야기 나누기.',
      },
    ],
    ctaLabel: '몬테소리 체험 수업 신청 (오프라인)',
  },
  zh: {
    tabLabel: '蒙特梭利',
    eyebrow: '独立早期教育路线 · 仅限线下授课',
    title: '双语蒙特梭利课程（与 Phonics 完全分开）',
    intro:
      '蒙特梭利是以儿童为中心的早期教育方法，重点通过感官教具、生活自理与观察培养独立性，并非 Phonics 自然拼读课程。所有蒙特梭利课程均采用线下 1对1 方式进行。',
    noteBanner:
      '提示：蒙特梭利仅提供线下课程。1 岁以下宝宝拥有专属感官启蒙安排，也可与 Reading & Play 或 Arts & Craft 搭配。',
    areas: [
      {
        age: '1岁以下',
        title: '温和感官探索与早期陪伴',
        focus: '轻柔刺激视觉、听觉与触觉，并融入自然的英语语音互动。',
        activities: '自然材质探索篮、舒缓童谣、双语躲猫猫与眼神交流游戏。',
      },
      {
        age: '1–3岁',
        title: '日常生活实践与生活词汇',
        focus: '锻炼精细动作、专注力以及与真实物品对应的英语词汇。',
        activities: '倒水、舀物、颜色与大小分类、用英语认识真实生活用品。',
      },
      {
        age: '3–6岁',
        title: '独立思考与自然沟通表达',
        focus: '提升自理能力、观察分类逻辑，并尝试用简短句子表达需求。',
        activities: '进阶感官教具、实物与图卡配对、生活经历分享表达。',
      },
    ],
    ctaLabel: '预约线下蒙特梭利试听课',
  },
  ja: {
    tabLabel: 'モンテッソーリ',
    eyebrow: '独立した幼児教育コース · 対面（オフライン）限定',
    title: 'バイリンガル・モンテッソーリ（Phonicsとは別プログラム）',
    intro:
      'モンテッソーリは感覚教具と日常生活の自立活動を通じて主体性を育む幼児教育法であり、フォニックスの読み指導とは完全に分けて運営しています。すべて対面（オフライン）でのみ実施します。',
    noteBanner:
      'ご案内：モンテッソーリはオフライン限定です。1歳未満のお子さまには専用の感覚プログラムをご用意しています。',
    areas: [
      {
        age: '1歳未満',
        title: 'やさしい感覚探索とふれあい',
        focus: '視覚・聴覚・触覚を穏やかに刺激しながら自然な英語の音に触れます。',
        activities: '自然素材のバスケット、穏やかな歌、バイリンガルのいないいないばあ遊び。',
      },
      {
        age: '1〜3歳',
        title: '日常生活の活動と生活語彙',
        focus: '手先の自立、集中力、実物と結びついた英語表現を育みます。',
        activities: '注ぐ・移す活動、色・大きさの分類、身近な実物の名前を英語で表現。',
      },
      {
        age: '3〜6歳',
        title: '自律的な思考と自然なコミュニケーション',
        focus: '自立心・観察力・分類の論理と、日常の気持ちを短い文で伝える力。',
        activities: '発展的な感覚教具、実物とカードのマッチング、日常の出来事を話す活動。',
      },
    ],
    ctaLabel: 'モンテッソーリ対面体験を予約する',
  },
};

export const RAZ_KIDS_SESSION_UNIT_BY_LANG: Record<LangCode, { sessions: string; perClass: string }> = {
  vi: { sessions: 'buổi', perClass: 'buổi' },
  en: { sessions: 'sessions', perClass: 'session' },
  ko: { sessions: '회', perClass: '회' },
  zh: { sessions: '课时', perClass: '课时' },
  ja: { sessions: '回', perClass: '回' },
};

export const LIBRARY_DISCREET_ACCESS_UI: Record<
  LangCode,
  {
    gateTitle: string;
    signInBtn: string;
    codePlaceholder: string;
    unlockBtn: string;
    authFailed: string;
    accessLabel: string;
  }
> = {
  vi: {
    gateTitle: 'Đăng nhập dành riêng cho Kayla',
    signInBtn: 'Đăng nhập bằng Google',
    codePlaceholder: 'Nhập mã truy cập...',
    unlockBtn: 'Xác nhận',
    authFailed: 'Xác thực không thành công. Vui lòng thử lại.',
    accessLabel: 'Truy cập riêng tư',
  },
  en: {
    gateTitle: 'Kayla Private Sign-In',
    signInBtn: 'Sign in with Google',
    codePlaceholder: 'Enter access code...',
    unlockBtn: 'Continue',
    authFailed: 'Authentication failed. Please try again.',
    accessLabel: 'Private access',
  },
  ko: {
    gateTitle: 'Kayla 전용 로그인',
    signInBtn: 'Google 로그인',
    codePlaceholder: '접속 코드 입력...',
    unlockBtn: '확인',
    authFailed: '인증에 실패했습니다. 다시 시도해 주세요.',
    accessLabel: '비공개 접속',
  },
  zh: {
    gateTitle: 'Kayla 专属登录',
    signInBtn: '使用 Google 登录',
    codePlaceholder: '输入访问口令...',
    unlockBtn: '确认',
    authFailed: '验证未通过，请重试。',
    accessLabel: '私密入口',
  },
  ja: {
    gateTitle: 'Kayla 専用ログイン',
    signInBtn: 'Google でログイン',
    codePlaceholder: 'アクセスコードを入力...',
    unlockBtn: '確認',
    authFailed: '認証に失敗しました。もう一度お試しください。',
    accessLabel: '専用アクセス',
  },
};
