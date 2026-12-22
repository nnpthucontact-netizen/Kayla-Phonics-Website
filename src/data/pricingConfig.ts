import type { ValidLangCode } from '../utils/registrationValidation.ts';

export interface OnlineTuitionOption {
  id: 'online-1on1' | 'online-group3';
  rate45Vnd: number;
  rate60Vnd: number;
  priorityMinutes: 45 | 60;
  maxStudents: number;
  iconName: 'laptop' | 'users';
  title: Record<ValidLangCode, string>;
  subtitle: Record<ValidLangCode, string>;
  badge: Record<ValidLangCode, string>;
  perks: Record<ValidLangCode, string[]>;
}

export interface OfflineProgramRate {
  id:
    | 'montessori-1plus'
    | 'montessori-under1'
    | 'oxford-phonics'
    | 'great-writing'
    | 'read-and-play'
    | 'arts-and-craft';
  hourlyRateVnd: number;
  offlineOnly?: boolean;
  allowTwoHourMix: boolean;
  iconName: 'puzzle' | 'baby' | 'book-open' | 'pen-tool' | 'sparkles' | 'palette';
  accentHex: string;
  softBgHex: string;
  title: Record<ValidLangCode, string>;
  note: Record<ValidLangCode, string>;
}

export interface TuitionOfferRule {
  id: 'pack-5-sessions' | 'two-hour-session';
  discountRate: number;
  iconName: 'gift' | 'clock';
  title: Record<ValidLangCode, string>;
  description: Record<ValidLangCode, string>;
  exampleNote: Record<ValidLangCode, string>;
}

/** Proportional 45m -> 60m calculation rounded to nearest 1,000 VND */
export function computeProportional60MinVnd(rate45Vnd: number): number {
  return Math.round(((rate45Vnd * 60) / 45) / 1000) * 1000;
}

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

export const FIVE_SESSION_DISCOUNT_RATE = 0.1; // 10% off when paying 5 sessions
export const TWO_HOUR_MIX_DISCOUNT_RATE = 0.05; // 5% off total tuition for a 2-hour session

export const ONLINE_TUITION_OPTIONS: OnlineTuitionOption[] = [
  {
    id: 'online-1on1',
    rate45Vnd: 185000,
    rate60Vnd: 200000,
    priorityMinutes: 45,
    maxStudents: 1,
    iconName: 'laptop',
    title: {
      vi: 'Online 1:1 Cá nhân hóa',
      en: 'Online 1:1 Personalized',
      ko: '온라인 1:1 맞춤 수업',
      zh: '线上 1对1 定制课',
      ja: 'オンライン 1対1 個別レッスン',
    },
    subtitle: {
      vi: '1 giáo viên · 1 học sinh (ưu tiên gói 45 phút giữ sự tập trung cho bé)',
      en: '1 teacher · 1 learner (45-min priority duration for optimal focus)',
      ko: '1:1 맞춤 속도 · 집중력이 가장 좋은 45분 수업 권장',
      zh: '1 位老师对 1 位孩子 · 优先推荐 45 分钟高效专注课时',
      ja: '講師1名・生徒1名（集中力が続く45分コースを優先推奨）',
    },
    badge: {
      vi: 'Phổ biến · 1 học sinh',
      en: 'Popular · 1 learner',
      ko: '인기 · 1명',
      zh: '热门 · 1人班',
      ja: '人気 · 1名',
    },
    perks: {
      vi: [
        '45 phút (Ưu tiên): 185.000đ / học sinh · 60 phút: 200.000đ / học sinh',
        'Slide Phonics tương tác + thẻ từ & nhận xét sau buổi',
      ],
      en: [
        '45 mins (Priority): 185,000 VND · 60 mins: 200,000 VND per learner',
        'Interactive Phonics slides + custom flashcards & parent feedback',
      ],
      ko: [
        '45분(우선 권장): 185,000đ · 60분: 200,000đ (학생 1명)',
        '인터랙티브 파닉스 슬라이드 + 수업 후 피드백',
      ],
      zh: [
        '45分钟（优先推荐）: 185,000đ · 60分钟: 200,000đ / 位',
        '互动自然拼读课件 + 定制闪卡与课后反馈',
      ],
      ja: [
        '45分（優先推奨）: 185,000đ · 60分: 200,000đ / 1名',
        'インタラクティブ教材 + カスタム単語カード＆保護者メモ',
      ],
    },
  },
  {
    id: 'online-group3',
    rate45Vnd: 120000,
    rate60Vnd: 150000,
    priorityMinutes: 45,
    maxStudents: 3,
    iconName: 'users',
    title: {
      vi: 'Online Nhóm nhỏ (Tối đa 3 học sinh)',
      en: 'Online Small Group (Max 3 learners)',
      ko: '온라인 소그룹 (최대 3명)',
      zh: '线上精品小班（最多 3 人）',
      ja: 'オンライン少人数グループ（最大3名）',
    },
    subtitle: {
      vi: 'Tương tác vui vẻ cùng bạn đồng hành · Tối đa 3 học sinh / lớp',
      en: 'Cheerful peer interaction · Strictly capped at 3 learners',
      ko: '친구와 함께하는 즐거운 소그룹 · 최대 3명 정원',
      zh: '同伴趣味互动 · 严格限额最多 3 名孩子',
      ja: 'お友達と楽しく発話 · 1クラス最大3名まで',
    },
    badge: {
      vi: 'Nhóm ≤ 3 học sinh',
      en: 'Group ≤ 3',
      ko: '소그룹 ≤ 3명',
      zh: '小班 ≤ 3人',
      ja: '少人数 ≤ 3名',
    },
    perks: {
      vi: [
        '45 phút (Ưu tiên): 120.000đ / học sinh · 60 phút: 150.000đ / học sinh',
        'Khích lệ phản xạ nói, đọc đồng thanh & trò chơi Phonics nhóm nhỏ',
      ],
      en: [
        '45 mins (Priority): 120,000 VND · 60 mins: 150,000 VND per learner',
        'Interactive group phonics games, turn-taking & guided reading',
      ],
      ko: [
        '45분(우선 권장): 120,000đ · 60분: 150,000đ (학생 1명당)',
        '소그룹 파닉스 게임 및 교대 말하기 활동',
      ],
      zh: [
        '45分钟（优先推荐）: 120,000đ · 60分钟: 150,000đ / 位',
        '小班拼读趣味游戏、轮流发言与互动跟读',
      ],
      ja: [
        '45分（優先推奨）: 120,000đ · 60分: 150,000đ / 1名',
        '少人数フォニックスゲーム・順番の発話練習',
      ],
    },
  },
];

export const OFFLINE_PROGRAM_RATES: OfflineProgramRate[] = [
  {
    id: 'montessori-1plus',
    hourlyRateVnd: 280000,
    offlineOnly: true,
    allowTwoHourMix: true,
    iconName: 'puzzle',
    accentHex: '#4E7B4C',
    softBgHex: '#EFF7EC',
    title: {
      vi: 'Montessori Song ngữ (Bé 1 tuổi trở lên)',
      en: 'Bilingual Montessori (Ages 1+)',
      ko: '이중언어 몬테소리 (만 1세 이상)',
      zh: '双语蒙特梭利（1 岁及以上）',
      ja: 'バイリンガル・モンテッソーリ（1歳以上）',
    },
    note: {
      vi: 'Chỉ dạy Offline · Mang theo 20+ giáo cụ gỗ & cảm quan tới nhà học sinh.',
      en: 'Offline only · Includes physical tactile Montessori kits brought to your home.',
      ko: '오프라인 전용 · 몬테소리 실물 교구 방문 지참.',
      zh: '仅限线下上门授课 · 携带全套蒙氏实体教具。',
      ja: '対面専用 · モンテッソーリ実物教具をご自宅へ持参。',
    },
  },
  {
    id: 'montessori-under1',
    hourlyRateVnd: 300000,
    offlineOnly: true,
    allowTwoHourMix: true,
    iconName: 'baby',
    accentHex: '#C86D88',
    softBgHex: '#FDF1F5',
    title: {
      vi: 'Montessori Chuyên biệt (Bé dưới 1 tuổi)',
      en: 'Infant Bilingual Montessori (Under 1 year)',
      ko: '영아 전담 몬테소리 (만 1세 미만)',
      zh: '婴幼儿蒙特梭利（1 岁以下）',
      ja: '乳幼児モンテッソーリ（1歳未満）',
    },
    note: {
      vi: 'Chỉ dạy Offline · Thiết kế vận động tinh, giác quan & tắm âm song ngữ dịu nhẹ cho bé dưới 12 tháng.',
      en: 'Offline only · Tailored sensory stimulation, fine-motor & gentle bilingual immersion.',
      ko: '오프라인 전용 · 12개월 미만 영아 감각 발달 및 이중언어 노출.',
      zh: '仅限线下上门授课 · 专为 12 个月以下宝宝设计的感官与双语启蒙。',
      ja: '対面専用 · 1歳未満向けの感覚遊びとやさしいバイリンガル体験。',
    },
  },
  {
    id: 'oxford-phonics',
    hourlyRateVnd: 225000,
    allowTwoHourMix: true,
    iconName: 'book-open',
    accentHex: '#2F7D96',
    softBgHex: '#EDF8FB',
    title: {
      vi: 'Oxford Phonics World (Levels 1–5)',
      en: 'Oxford Phonics World (Levels 1–5)',
      ko: '옥스포드 파닉스 월드 (Levels 1–5)',
      zh: '牛津自然拼读 Oxford Phonics World',
      ja: 'オックスフォード・フォニックス (Levels 1–5)',
    },
    note: {
      vi: 'Ghép vần CVC, âm dài, âm ghép & luyện đọc sách tranh cùng bộ thẻ chữ nhám.',
      en: 'Alphabet sounds, CVC blending & storybook reading with tactile cards.',
      ko: '알파벳 음가, CVC 조합 및 그림책 읽기 집중.',
      zh: '涵盖字母音、CVC 拼读与绘本自主阅读。',
      ja: 'フォニックス基礎からCVC・長母音・絵本読みまで。',
    },
  },
  {
    id: 'great-writing',
    hourlyRateVnd: 240000,
    allowTwoHourMix: true,
    iconName: 'pen-tool',
    accentHex: '#355E8C',
    softBgHex: '#EFF4FA',
    title: {
      vi: 'Great Writing (National Geographic)',
      en: 'Great Writing (National Geographic)',
      ko: 'Great Writing 아카데믹 라이팅',
      zh: '国家地理 Great Writing 学术写作',
      ja: 'Great Writing アカデミック・ライティング',
    },
    note: {
      vi: 'Cấu trúc câu, đoạn văn, bài luận & tư duy phản biện cho học sinh 7–14 tuổi.',
      en: 'Sentence structure, paragraph craft, essays & critical thinking (ages 7–14).',
      ko: '문장 구조, 단락 구성 및 에세이 집중 지도.',
      zh: '句型精准度、段落逻辑与议论文实战训练。',
      ja: '文法・パラグラフ構成・エッセイ指導（7〜14歳）。',
    },
  },
  {
    id: 'read-and-play',
    hourlyRateVnd: 225000,
    allowTwoHourMix: true,
    iconName: 'sparkles',
    accentHex: '#C66B5B',
    softBgHex: '#FDF2EF',
    title: {
      vi: 'Reading and Play (Đọc truyện & Tương tác)',
      en: 'Reading and Play (Storytelling & Games)',
      ko: '리딩 앤 플레이 (영어 동화·놀이)',
      zh: 'Reading and Play 趣味阅读互动',
      ja: 'リーディング＆プレイ（絵本と英語遊び）',
    },
    note: {
      vi: 'Đọc truyện tranh song hành trò chơi đóng vai, phản xạ giao tiếp tự nhiên.',
      en: 'Interactive picture books, dramatic role-play & joyful spoken fluency.',
      ko: '그림책 스토리텔링 및 역할극을 통한 자연스러운 발화.',
      zh: '绘本精读搭配角色扮演与情景口语交互。',
      ja: '絵本読み聞かせとロールプレイで自然な会話力を育成。',
    },
  },
  {
    id: 'arts-and-craft',
    hourlyRateVnd: 200000,
    allowTwoHourMix: true,
    iconName: 'palette',
    accentHex: '#D4912A',
    softBgHex: '#FCF6E6',
    title: {
      vi: 'Arts and Craft (Thủ công sáng tạo tiếng Anh)',
      en: 'Arts and Craft (Creative English Projects)',
      ko: '아트 앤 크래프트 (창작 미술 영어)',
      zh: 'Arts and Craft 创意英语手工',
      ja: 'アート＆クラフト（工作英語レッスン）',
    },
    note: {
      vi: 'Học tiếng Anh tự nhiên qua cắt dán, nặn đất sét, vẽ tranh & sản phẩm mang về.',
      en: 'Learn English naturally through guided hands-on crafting & take-home keepsakes.',
      ko: '만들기·그리기 활동으로 배우는 실생활 영어 표현.',
      zh: '在剪纸、泥塑与绘画中习得地道实用英语指令。',
      ja: '工作やアートを通じて英語表現を楽しく習得。',
    },
  },
];

export const TUITION_OFFER_RULES: TuitionOfferRule[] = [
  {
    id: 'pack-5-sessions',
    discountRate: FIVE_SESSION_DISCOUNT_RATE,
    iconName: 'gift',
    title: {
      vi: 'Ưu đãi Gói 5 buổi · Giảm 10% học phí',
      en: '5-Session Bundle Offer · Save 10%',
      ko: '5회 패키지 등록 · 수강료 10% 할인',
      zh: '5 节课时包优惠 · 立减 10%',
      ja: '5回パックお申し込み · 受講料10%オフ',
    },
    description: {
      vi: 'Khi phụ huynh đóng trọn gói 5 buổi (áp dụng cho cả Online và Offline), tổng học phí được ưu đãi giảm ngay 10%.',
      en: 'Pay upfront for any 5-session bundle (Online or Offline) and receive an instant 10% tuition discount.',
      ko: '5회 수업을 일괄 등록하시면 온라인/오프라인 모두 전체 수강료의 10%가 할인됩니다.',
      zh: '一次性报名 5 节课程（线上/线下通用），总学费立享 10% 折扣优惠。',
      ja: '5回分をまとめてお申し込みいただくと、オンライン・対面ともに10%割引になります。',
    },
    exampleNote: {
      vi: 'Ví dụ: 5 buổi Online 1:1 (45p) từ 925.000đ chỉ còn 832.500đ',
      en: 'Example: 5 Online 1:1 (45m) sessions drop from 925,000đ to 832,500đ',
      ko: '예: 온라인 1:1 (45분) 5회 925,000đ → 832,500đ',
      zh: '示例：5节线上1对1（45分钟）925,000đ → 832,500đ',
      ja: '例：オンライン1対1（45分）5回 925,000đ → 832,500đ',
    },
  },
  {
    id: 'two-hour-session',
    discountRate: TWO_HOUR_MIX_DISCOUNT_RATE,
    iconName: 'clock',
    title: {
      vi: 'Ưu đãi Buổi học 2 tiếng (Có thể Mix môn) · Giảm 5%',
      en: '2-Hour Double Session (Mix & Match) · Save 5%',
      ko: '2시간 연속 수업 (과목 믹스 가능) · 5% 할인',
      zh: '单次 2 小时连堂（支持自由搭配）· 立减 5%',
      ja: '1回2時間レッスン（科目ミックス可）· 5%オフ',
    },
    description: {
      vi: 'Nếu bé học 2 tiếng trong 1 buổi, tổng học phí cho 2 tiếng đó được giảm 5%. Ba mẹ có thể mix linh hoạt 1 tiếng Oxford Phonics + 1 tiếng Arts & Craft!',
      en: 'Book a 2-hour session to enjoy 5% off the combined rate — parents can freely mix two 1-hour modules (e.g., 1h Oxford Phonics + 1h Arts & Craft).',
      ko: '1회 2시간 수업 시 총 수강료의 5%를 할인해 드립니다. (예: 옥스포드 파닉스 1시간 + 아트 앤 크래프트 1시간 조합 가능)',
      zh: '每次连上 2 小时可享该次总学费 5% 减免，支持自由搭配两门 1 小时课程（如牛津拼读 + 创意手工）。',
      ja: '1回2時間の連続受講で合計金額が5%オフ。1時間目オックスフォード＋2時間目アート＆クラフトの組み合わせも自由です。',
    },
    exampleNote: {
      vi: 'Ví dụ: Oxford Phonics (225k) + Arts & Craft (200k) = 425k → giảm 5% còn 403.750đ / buổi 2 tiếng',
      en: 'Example: Oxford Phonics (225k) + Arts & Craft (200k) = 425k → 5% off = 403,750đ / 2h',
      ko: '예: 옥스포드 파닉스(225k) + 아트 앤 크래프트(200k) = 425k → 5% 할인 403,750đ',
      zh: '示例：牛津拼读(225k) + 创意手工(200k) = 425k → 95折 403,750đ',
      ja: '例：フォニックス(225k) + クラフト(200k) = 425k → 5%オフ 403,750đ',
    },
  },
];

export interface TuitionCalculationInput {
  mode: 'online' | 'offline';
  onlineOptionId?: 'online-1on1' | 'online-group3';
  onlineMinutes?: 45 | 60;
  offlineHour1Id?: OfflineProgramRate['id'];
  offlineHour2Id?: OfflineProgramRate['id'] | null; // non-null => 2-hour session (-5%)
  isFiveSessionPack: boolean;
}

export interface TuitionCalculationResult {
  basePerSessionVnd: number;
  twoHourDiscountVnd: number;
  afterTwoHourPerSessionVnd: number;
  sessionCount: 1 | 5;
  subtotalVnd: number;
  packDiscountVnd: number;
  finalTotalVnd: number;
  appliedTwoHourMixDiscount: boolean;
  appliedFiveSessionDiscount: boolean;
}

export function calculateTuitionEstimate(
  input: TuitionCalculationInput
): TuitionCalculationResult {
  let basePerSessionVnd = 0;
  let appliedTwoHourMixDiscount = false;

  if (input.mode === 'online') {
    const opt =
      ONLINE_TUITION_OPTIONS.find((o) => o.id === input.onlineOptionId) ??
      ONLINE_TUITION_OPTIONS[0];
    basePerSessionVnd = input.onlineMinutes === 60 ? opt.rate60Vnd : opt.rate45Vnd;
  } else {
    const h1 =
      OFFLINE_PROGRAM_RATES.find((p) => p.id === input.offlineHour1Id) ??
      OFFLINE_PROGRAM_RATES[2]; // default Oxford Phonics
    const h2 = input.offlineHour2Id
      ? OFFLINE_PROGRAM_RATES.find((p) => p.id === input.offlineHour2Id) ?? null
      : null;

    if (h2) {
      basePerSessionVnd = h1.hourlyRateVnd + h2.hourlyRateVnd;
      appliedTwoHourMixDiscount = true;
    } else {
      basePerSessionVnd = h1.hourlyRateVnd;
    }
  }

  const twoHourDiscountVnd = appliedTwoHourMixDiscount
    ? Math.round(basePerSessionVnd * TWO_HOUR_MIX_DISCOUNT_RATE)
    : 0;
  const afterTwoHourPerSessionVnd = basePerSessionVnd - twoHourDiscountVnd;

  const sessionCount: 1 | 5 = input.isFiveSessionPack ? 5 : 1;
  const subtotalVnd = afterTwoHourPerSessionVnd * sessionCount;
  const packDiscountVnd = input.isFiveSessionPack
    ? Math.round(subtotalVnd * FIVE_SESSION_DISCOUNT_RATE)
    : 0;
  const finalTotalVnd = subtotalVnd - packDiscountVnd;

  return {
    basePerSessionVnd,
    twoHourDiscountVnd,
    afterTwoHourPerSessionVnd,
    sessionCount,
    subtotalVnd,
    packDiscountVnd,
    finalTotalVnd,
    appliedTwoHourMixDiscount,
    appliedFiveSessionDiscount: input.isFiveSessionPack,
  };
}

// Keep legacy exported interface/labels for backwards compatibility with any other imports
export interface EditableTuitionTier {
  id: 'online-1on1' | 'inperson-1on1';
  tuitionPerSession: string;
  durationMinutes: number;
  recommendedFrequency: Record<ValidLangCode, string>;
  formatTitle: Record<ValidLangCode, string>;
  locationScope: Record<ValidLangCode, string>;
  materialsBenefit: Record<ValidLangCode, string>;
  highlightNote: Record<ValidLangCode, string>;
}

export const PRICING_CONFIG: EditableTuitionTier[] = [
  {
    id: 'online-1on1',
    tuitionPerSession: '120.000đ – 200.000đ',
    durationMinutes: 45,
    recommendedFrequency: {
      vi: '2 – 3 buổi / tuần',
      en: '2 – 3 sessions / week',
      ko: '주 2 – 3회',
      zh: '每周 2 – 3 节',
      ja: '週 2 – 3 回',
    },
    formatTitle: {
      vi: 'Online (1:1 & Nhóm ≤ 3 học sinh)',
      en: 'Online (1:1 & Group ≤ 3)',
      ko: '온라인 (1:1 · 소그룹 ≤ 3명)',
      zh: '线上 (1对1 & 小班 ≤ 3人)',
      ja: 'オンライン (1対1・少人数 ≤ 3名)',
    },
    locationScope: {
      vi: 'Zoom / Google Meet · Mọi khu vực',
      en: 'Zoom / Google Meet · Any location',
      ko: 'Zoom / Google Meet · 지역 무관',
      zh: 'Zoom / Google Meet · 不限地区',
      ja: 'Zoom / Google Meet · 地域不問',
    },
    materialsBenefit: {
      vi: '45p (Ưu tiên): 185k (1:1) · 120k (nhóm ≤3) | 60p: 200k (1:1) · 150k (nhóm ≤3)',
      en: '45m (Priority): 185k (1:1) · 120k (group ≤3) | 60m: 200k (1:1) · 150k (group ≤3)',
      ko: '45분 (우선): 185k (1:1) · 120k (그룹) | 60분: 200k (1:1) · 150k (그룹)',
      zh: '45分 (优先): 185k (1对1) · 120k (小班) | 60分: 200k (1对1) · 150k (小班)',
      ja: '45分 (優先): 185k (1対1) · 120k (少人数) | 60分: 200k (1対1) · 150k (少人数)',
    },
    highlightNote: {
      vi: 'Giảm 10% khi đóng gói 5 buổi.',
      en: '10% off when bundling 5 sessions.',
      ko: '5회 등록 시 10% 할인.',
      zh: '报名 5 节课程包享 10% 折扣。',
      ja: '5回パックで10%割引。',
    },
  },
  {
    id: 'inperson-1on1',
    tuitionPerSession: '200.000đ – 300.000đ',
    durationMinutes: 60,
    recommendedFrequency: {
      vi: '2 – 3 buổi / tuần',
      en: '2 – 3 sessions / week',
      ko: '주 2 – 3회',
      zh: '每周 2 – 3 节',
      ja: '週 2 – 3 回',
    },
    formatTitle: {
      vi: 'Offline Tại nhà (Vinhomes Grand Park – The Vista An Phú, 5km)',
      en: 'Offline In-Person (Vinhomes Grand Park – The Vista An Phú, 5km)',
      ko: '오프라인 방문 (빈홈 그랜드 파크 – 더 비스타 안푸, 반경 5km)',
      zh: '线下上门 (Vinhomes Grand Park – The Vista An Phú，5公里内)',
      ja: '対面ご自宅訪問 (Vinhomes Grand Park – The Vista An Phú・半径5km)',
    },
    locationScope: {
      vi: 'Vinhomes Grand Park (Q9) – The Vista An Phú (Q2) · bán kính 5km',
      en: 'Vinhomes Grand Park (D9) – The Vista An Phú (D2) · 5km radius',
      ko: '빈홈 그랜드 파크(9군) – 더 비스타 안푸(2군) · 반경 5km',
      zh: 'Vinhomes Grand Park（9郡）– The Vista An Phú（2郡）· 5公里',
      ja: 'Vinhomes Grand Park（9区）– The Vista An Phú（2区）・半径5km',
    },
    materialsBenefit: {
      vi: 'Montessori 1+ 280k / <1 300k · Great Writing 240k · Oxford Phonics & Reading 225k · Arts & Craft 200k / giờ',
      en: 'Montessori 1+ 280k / <1 300k · Great Writing 240k · Oxford Phonics & Reading 225k · Arts & Craft 200k / hr',
      ko: '몬테소리 1세+ 280k / <1세 300k · Great Writing 240k · 파닉스/리딩 225k · 아트 앤 크래프트 200k / 시간',
      zh: '蒙氏 1岁+ 280k / <1岁 300k · Great Writing 240k · 拼读/阅读 225k · 手工 200k / 小时',
      ja: 'モンテッソーリ 1歳+ 280k / 1歳未満 300k · Great Writing 240k · フォニックス/読書 225k · 工作 200k / 時間',
    },
    highlightNote: {
      vi: 'Giảm 5% cho buổi 2 tiếng (có thể mix môn) · Giảm 10% gói 5 buổi.',
      en: '5% off 2-hour mixable sessions · 10% off 5-session bundles.',
      ko: '2시간 믹스 수업 5% 할인 · 5회 패키지 10% 할인.',
      zh: '2 小时自由拼课减 5% · 5 节课程包减 10%。',
      ja: '2時間ミックス受講5%オフ · 5回パック10%オフ。',
    },
  },
];

export const PRICING_TABLE_LABELS: Record<
  ValidLangCode,
  { comparisonHeading: string }
> = {
  vi: { comparisonHeading: 'Biểu giá Học phí Online & Offline' },
  en: { comparisonHeading: 'Online & Offline Tuition Schedule' },
  ko: { comparisonHeading: '온라인 · 오프라인 수강료 안내' },
  zh: { comparisonHeading: '线上与线下课程学费表' },
  ja: { comparisonHeading: 'オンライン・対面レッスン料金表' },
};

