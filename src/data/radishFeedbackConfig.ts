import type { LangCode } from './translations';

export type RadishType =
  | 'pink_radish'
  | 'white_daikon'
  | 'purple_radish'
  | 'golden_radish'
  | 'orange_radish'
  | 'mint_radish';

export interface RadishCategoryMeta {
  id: RadishType;
  labelVi: string;
  programVi: string;
  colorHex: string;
  leafHex: string;
  softBgHex: string;
  borderHex: string;
  stampLabel: string;
  matchPrefix: string[];
}

export const RADISH_CATEGORIES: RadishCategoryMeta[] = [
  {
    id: 'pink_radish',
    labelVi: 'Củ Cải Hồng',
    programVi: 'Oxford Phonics World',
    colorHex: '#E07089',
    leafHex: '#5D8A55',
    softBgHex: '#FDF2F4',
    borderHex: '#EBB6C2',
    stampLabel: 'PHONICS',
    matchPrefix: ['opw-'],
  },
  {
    id: 'white_daikon',
    labelVi: 'Củ Cải Trắng',
    programVi: 'Montessori Song ngữ',
    colorHex: '#EFECE3',
    leafHex: '#5B8F56',
    softBgHex: '#F9F8F4',
    borderHex: '#D8D1C2',
    stampLabel: 'MONTESSORI',
    matchPrefix: ['montessori-'],
  },
  {
    id: 'purple_radish',
    labelVi: 'Củ Cải Tím',
    programVi: 'Read & Play · Oxford Reading Tree',
    colorHex: '#8E67A8',
    leafHex: '#5A8454',
    softBgHex: '#F6F1FA',
    borderHex: '#D1BDE0',
    stampLabel: 'ORT',
    matchPrefix: ['raz-'],
  },
  {
    id: 'golden_radish',
    labelVi: 'Củ Cải Vàng',
    programVi: 'Great Writing & Spark',
    colorHex: '#DBA43B',
    leafHex: '#5A8550',
    softBgHex: '#FDF8EC',
    borderHex: '#E9CFA0',
    stampLabel: 'WRITING',
    matchPrefix: ['gw-'],
  },
  {
    id: 'orange_radish',
    labelVi: 'Củ Cải Cam',
    programVi: 'Arts & Craft · Baby <1t',
    colorHex: '#E07F45',
    leafHex: '#5C8A52',
    softBgHex: '#FDF3EC',
    borderHex: '#EBC2A8',
    stampLabel: 'CRAFT',
    matchPrefix: ['arts-', 'reading-play'],
  },
  {
    id: 'mint_radish',
    labelVi: 'Củ Cải Xanh',
    programVi: 'Gói Kết Hợp & Khác',
    colorHex: '#6EA88A',
    leafHex: '#487659',
    softBgHex: '#F1F8F4',
    borderHex: '#BDD8C9',
    stampLabel: 'MIX',
    matchPrefix: ['mix-'],
  },
];

export interface FeedbackLevelOption {
  id: string;
  label: string;
  group: 'Oxford Phonics' | 'Read & Play · Oxford Reading Tree' | 'Great Writing' | 'Montessori' | 'Khác';
  radishType: RadishType;
}

export const FEEDBACK_LEVEL_OPTIONS: FeedbackLevelOption[] = [
  { id: 'opw-1', label: 'OPW 1', group: 'Oxford Phonics', radishType: 'pink_radish' },
  { id: 'opw-2', label: 'OPW 2', group: 'Oxford Phonics', radishType: 'pink_radish' },
  { id: 'opw-3', label: 'OPW 3', group: 'Oxford Phonics', radishType: 'pink_radish' },
  { id: 'opw-4', label: 'OPW 4', group: 'Oxford Phonics', radishType: 'pink_radish' },
  { id: 'opw-5', label: 'OPW 5', group: 'Oxford Phonics', radishType: 'pink_radish' },

  { id: 'raz-aa', label: 'Oxford Reading Tree · Stage 1+', group: 'Read & Play · Oxford Reading Tree', radishType: 'purple_radish' },
  { id: 'raz-a', label: 'Oxford Reading Tree · Stage 2', group: 'Read & Play · Oxford Reading Tree', radishType: 'purple_radish' },
  { id: 'raz-b', label: 'Oxford Reading Tree · Stage 3', group: 'Read & Play · Oxford Reading Tree', radishType: 'purple_radish' },
  { id: 'raz-c', label: 'Oxford Reading Tree · Stage 4', group: 'Read & Play · Oxford Reading Tree', radishType: 'purple_radish' },
  { id: 'raz-d', label: 'Oxford Reading Tree · Stage 5', group: 'Read & Play · Oxford Reading Tree', radishType: 'purple_radish' },
  { id: 'raz-eg', label: 'Oxford Reading Tree · Stage 6', group: 'Read & Play · Oxford Reading Tree', radishType: 'purple_radish' },
  { id: 'raz-hj', label: 'Oxford Reading Tree · Stage 7–9', group: 'Read & Play · Oxford Reading Tree', radishType: 'purple_radish' },

  { id: 'gw-f', label: 'Great Writing Foundations', group: 'Great Writing', radishType: 'golden_radish' },
  { id: 'gw-1', label: 'Great Writing 1', group: 'Great Writing', radishType: 'golden_radish' },
  { id: 'gw-2', label: 'Great Writing 2', group: 'Great Writing', radishType: 'golden_radish' },
  { id: 'gw-3', label: 'Great Writing 3', group: 'Great Writing', radishType: 'golden_radish' },
  { id: 'gw-45', label: 'Great Writing 4–5', group: 'Great Writing', radishType: 'golden_radish' },

  { id: 'montessori-u1', label: 'Montessori · Dưới 1 tuổi', group: 'Montessori', radishType: 'white_daikon' },
  { id: 'montessori-13', label: 'Montessori · 1 – 3 tuổi', group: 'Montessori', radishType: 'white_daikon' },
  { id: 'montessori-36', label: 'Montessori · 3 – 6 tuổi', group: 'Montessori', radishType: 'white_daikon' },

  { id: 'arts-craft', label: 'Arts & Craft', group: 'Khác', radishType: 'orange_radish' },
  { id: 'reading-play', label: 'Reading & Play', group: 'Khác', radishType: 'orange_radish' },
  { id: 'mix-custom', label: 'Gói kết hợp (Mix 2 tiếng)', group: 'Khác', radishType: 'mint_radish' },
];

export function getRadishMeta(id: RadishType): RadishCategoryMeta {
  return RADISH_CATEGORIES.find((c) => c.id === id) ?? RADISH_CATEGORIES[0];
}

export function classifyRadishByLevels(levelIds: string[]): RadishType {
  if (!Array.isArray(levelIds) || levelIds.length === 0) return 'mint_radish';
  if (levelIds.includes('mix-custom')) return 'mint_radish';

  const counts = new Map<RadishType, number>();
  for (const rawId of levelIds) {
    const match = FEEDBACK_LEVEL_OPTIONS.find((opt) => opt.id === rawId || opt.label === rawId);
    if (!match) continue;
    counts.set(match.radishType, (counts.get(match.radishType) ?? 0) + 1);
  }
  if (counts.size === 0) return 'mint_radish';
  if (counts.size >= 3) return 'mint_radish';

  let best: RadishType = 'pink_radish';
  let bestCount = -1;
  for (const [k, v] of counts.entries()) {
    if (v > bestCount) {
      best = k;
      bestCount = v;
    }
  }
  return best;
}

export function formatStudyPeriod(
  startDate?: string | null,
  endDate?: string | null,
  isOngoing?: boolean
): string {
  const fmt = (iso?: string | null): string => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };
  const s = fmt(startDate);
  const e = fmt(endDate);
  if (!s && !e) return '';
  if (s && isOngoing) return `${s} – Đang học đến nay`;
  if (s && e) return `${s} – ${e}`;
  if (s) return `Từ ${s}`;
  return `Đến ${e}`;
}

export type TeacherRatingKey = 'engagement' | 'teachingClarity' | 'progress' | 'materials';

export const TEACHER_RATING_CRITERIA: Array<{
  key: TeacherRatingKey;
  label: Record<LangCode, string>;
}> = [
  {
    key: 'engagement',
    label: {
      vi: 'Sự hào hứng & yêu thích giờ học của bé',
      en: 'Child’s joy & engagement in class',
      ko: '아이의 수업 흥미도 및 즐거움',
      zh: '孩子对课堂的喜爱与投入度',
      ja: 'お子さまのレッスンへの楽しさ・意欲',
    },
  },
  {
    key: 'teachingClarity',
    label: {
      vi: 'Sự kiên nhẫn & cách truyền đạt của cô Kayla',
      en: 'Kayla’s patience & clear explanation',
      ko: 'Kayla 선생님의 인내심 및 설명력',
      zh: 'Kayla 老师的耐心与讲解清晰度',
      ja: 'Kayla先生の丁寧さ・分かりやすさ',
    },
  },
  {
    key: 'progress',
    label: {
      vi: 'Sự tiến bộ & tự tin của bé',
      en: 'Visible progress & growing confidence',
      ko: '아이의 성장 및 자신감 변화',
      zh: '孩子的进步与自信提升',
      ja: 'お子さまの上達と自信の育ち',
    },
  },
  {
    key: 'materials',
    label: {
      vi: 'Giáo cụ trực quan & báo cáo sau buổi học',
      en: 'Learning materials & post-class notes',
      ko: '교구 완성도 및 수업 후 피드백',
      zh: '教具质量与课后反馈报告',
      ja: '教材の質・レッスン後のご報告',
    },
  },
];

export const TEACHER_HIGHLIGHT_OPTIONS: Record<LangCode, string[]> = {
  vi: [
    'Dịu dàng, không áp lực',
    'Phát âm chuẩn xác',
    'Giáo cụ trực quan dễ hiểu',
    'Báo cáo sau buổi kỹ càng',
    'Bé chủ động chờ giờ học',
    'Linh hoạt theo nhịp của bé',
  ],
  en: [
    'Gentle & pressure-free',
    'Clear pronunciation',
    'Visual hands-on materials',
    'Thoughtful post-class notes',
    'Child looks forward to class',
    'Adapts to my child’s pace',
  ],
  ko: [
    '따뜻하고 부담 없는 분위기',
    '정확한 발음 지도',
    '이해하기 쉬운 시각 교구',
    '꼼꼼한 수업 후 리포트',
    '아이가 수업을 기다려요',
    '아이 속도에 맞춘 유연한 진행',
  ],
  zh: [
    '温柔无压力',
    '发音标准清晰',
    '直观易懂的教具',
    '课后反馈细致',
    '孩子主动期待上课',
    '灵活配合孩子节奏',
  ],
  ja: [
    '優しくプレッシャーがない',
    'きれいな発音指導',
    '分かりやすい視覚教材',
    '丁寧なレッスン後レポート',
    '子どもがレッスンを楽しみにしている',
    'お子さまのペースに合わせた進行',
  ],
};

export function computeAverageTeacherRating(ratings?: {
  engagement?: number;
  teachingClarity?: number;
  progress?: number;
  materials?: number;
}): number | null {
  if (!ratings) return null;
  const vals = [
    ratings.engagement,
    ratings.teachingClarity,
    ratings.progress,
    ratings.materials,
  ].filter((v): v is number => typeof v === 'number' && v >= 1 && v <= 5);
  if (vals.length === 0) return null;
  const sum = vals.reduce((acc, n) => acc + n, 0);
  return Math.round((sum / vals.length) * 10) / 10;
}

export const RADISH_GARDEN_UI: Record<
  LangCode,
  {
    title: string;
    subtitle: string;
    intro: string;
    basketTab: string;
    plantTab: string;
    adminTab: string;
    countUnit: string;
    emptyBasketTitle: string;
    emptyBasketBody: string;
    plantCta: string;
    postcardHint: string;
    childNameLabel: string;
    childNamePlaceholder: string;
    childAgeLabel: string;
    childAgePlaceholder: string;
    parentLabel: string;
    parentPlaceholder: string;
    schoolLabel: string;
    schoolPlaceholder: string;
    schoolCustomHint: string;
    levelsLabel: string;
    levelsHint: string;
    autoRadishLabel: string;
    quoteLabel: string;
    quotePlaceholder: string;
    mediaLabel: string;
    mediaPrivacyNote: string;
    mediaUploadBtn: string;
    submitBtn: string;
    submittingBtn: string;
    submittedOk: string;
    adminTitle: string;
    adminTokenPlaceholder: string;
    adminUnlockBtn: string;
    adminLockBtn: string;
    pendingTitle: string;
    approvedTitle: string;
    startDateLabel: string;
    endDateLabel: string;
    ongoingLabel: string;
    approveBtn: string;
    saveDateBtn: string;
    deleteBtn: string;
  }
> = {
  vi: {
    title: 'Vườn Củ Cải Feedback',
    subtitle: 'Mỗi bộ sách là một loại củ cải riêng — nhấp vào từng củ để mở lá thư postcard từ phụ huynh.',
    intro: 'Chọn một rổ củ cải để xem các cảm nhận đã được cô Kayla duyệt theo đúng chương trình bé học.',
    basketTab: 'Rổ Củ Cải',
    plantTab: 'Trồng củ cải mới',
    adminTab: 'Duyệt (Cô Kayla)',
    countUnit: 'củ',
    emptyBasketTitle: 'Rổ này đang chờ những củ cải đầu tiên',
    emptyBasketBody: 'Phụ huynh có thể gieo một củ cải chia sẻ niềm vui và cảm xúc học tập của bé — bài gửi sẽ được cô Kayla duyệt trước khi hiển thị.',
    plantCta: 'Trồng củ cải mới',
    postcardHint: 'Nhấp vào củ cải bất kỳ để đọc lá thư postcard',
    childNameLabel: 'Tên / Biệt danh của bé *',
    childNamePlaceholder: 'Ví dụ: Bé Bắp, Minh Anh, Ken...',
    childAgeLabel: 'Số tuổi của bé *',
    childAgePlaceholder: 'Ví dụ: 5 tuổi',
    parentLabel: 'Tên hiển thị của phụ huynh (tùy chọn)',
    parentPlaceholder: 'Để trống sẽ tự ghi: Phụ huynh bé ...',
    schoolLabel: 'Bé đang học trường nào?',
    schoolPlaceholder: 'Tìm trường quốc tế Q2, Q7, Nhà Bè, Thủ Đức (hoặc tự gõ)...',
    schoolCustomHint: 'Không thấy tên trường? Cứ giữ nguyên tên bạn gõ để thêm vào.',
    levelsLabel: 'Level / Chương trình bé đang học (chọn để phân loại củ cải)',
    levelsHint: 'Hệ thống tự xếp củ cải đúng loại dựa theo sách bé học.',
    autoRadishLabel: 'Loại củ cải sẽ được trồng',
    quoteLabel: 'Cảm nhận của phụ huynh về cảm xúc & hành trình của bé *',
    quotePlaceholder:
      'Hôm nay bé có vui khi nhắc tới giờ học không? Bé thích trò chơi hay cuốn sách nào nhất? Ở nhà bé có tự tin bật âm, đọc lại từ mới hay hào hứng khoe bài với ba mẹ không?',
    mediaLabel: 'Hình ảnh / Video đính kèm (tùy chọn)',
    mediaPrivacyNote:
      'Lưu ý nhỏ: Khuyến khích phụ huynh che mặt bé hoặc chụp góc tay/vở bài tập để bảo vệ quyền riêng tư của con nhé!',
    mediaUploadBtn: 'Chọn ảnh hoặc video',
    submitBtn: 'Gửi củ cải chờ duyệt',
    submittingBtn: 'Đang gửi...',
    submittedOk: 'Cảm ơn ba mẹ! Củ cải đã vào khu vực chờ duyệt — cô Kayla sẽ bổ sung thời gian học và đưa lên rổ ngay nhé.',
    adminTitle: 'Khu vực duyệt Feedback & Chỉnh thời gian học (Cô Kayla)',
    adminTokenPlaceholder: 'Nhập mã truy cập...',
    adminUnlockBtn: 'Mở khóa',
    adminLockBtn: 'Khóa lại',
    pendingTitle: 'Chờ duyệt',
    approvedTitle: 'Đã hiển thị trong vườn',
    startDateLabel: 'Từ ngày',
    endDateLabel: 'Đến ngày',
    ongoingLabel: 'Đang học đến nay',
    approveBtn: 'Duyệt & Lên rổ',
    saveDateBtn: 'Lưu ngày học',
    deleteBtn: 'Xóa',
  },
  en: {
    title: 'Radish Feedback Garden',
    subtitle: 'Each curriculum grows its own radish variety — click any radish to open its postcard letter.',
    intro: 'Pick a woven basket to read approved reflections grouped by the books children study.',
    basketTab: 'Radish Baskets',
    plantTab: 'Plant a Radish',
    adminTab: 'Review (Kayla)',
    countUnit: 'pcs',
    emptyBasketTitle: 'This basket is waiting for its first radish',
    emptyBasketBody: 'Parents can share how their child feels about learning — entries appear after Kayla reviews them.',
    plantCta: 'Plant a Radish',
    postcardHint: 'Click any radish to read its postcard',
    childNameLabel: 'Child name / nickname *',
    childNamePlaceholder: 'e.g., Bap, Minh Anh, Ken...',
    childAgeLabel: 'Child age *',
    childAgePlaceholder: 'e.g., 5 years old',
    parentLabel: 'Parent display name (optional)',
    parentPlaceholder: 'Blank becomes: Parent of ...',
    schoolLabel: 'Which school does your child attend?',
    schoolPlaceholder: 'Search international schools in D2, D7, Nha Be, Thu Duc (or type)...',
    schoolCustomHint: 'Not listed? Just keep your typed school name.',
    levelsLabel: 'Levels / Programs (select to sort radish basket)',
    levelsHint: 'Your radish type updates automatically from the ticked levels.',
    autoRadishLabel: 'Radish variety to plant',
    quoteLabel: 'Share your child’s joy, confidence & learning feelings *',
    quotePlaceholder:
      'Does your child light up before class? Which game or storybook do they love most? Do they proudly read new words aloud at home?',
    mediaLabel: 'Attach photo or video (optional)',
    mediaPrivacyNote: 'Privacy note: Please cover your child’s face or share hands/notebook shots to protect your child’s privacy.',
    mediaUploadBtn: 'Choose photo or video',
    submitBtn: 'Submit for Review',
    submittingBtn: 'Submitting...',
    submittedOk: 'Thank you! Your radish is now in the review queue so Kayla can add study dates and publish it.',
    adminTitle: 'Admin Moderation & Study Period Calendar',
    adminTokenPlaceholder: 'Enter access code...',
    adminUnlockBtn: 'Unlock',
    adminLockBtn: 'Lock',
    pendingTitle: 'Pending Review',
    approvedTitle: 'Published in Garden',
    startDateLabel: 'From date',
    endDateLabel: 'To date',
    ongoingLabel: 'Currently studying',
    approveBtn: 'Approve & Publish',
    saveDateBtn: 'Save Dates',
    deleteBtn: 'Delete',
  },
  ko: {
    title: '무 피드백 정원',
    subtitle: '교재마다 다른 색의 무가 자랍니다 — 무를 눌러 학부모 엽서를 열어보세요.',
    intro: '바구니를 선택하면 Kayla 선생님이 승인한 수업별 후기를 볼 수 있습니다.',
    basketTab: '무 바구니',
    plantTab: '새 무 심기',
    adminTab: '승인 (Kayla)',
    countUnit: '개',
    emptyBasketTitle: '첫 번째 무를 기다리고 있어요',
    emptyBasketBody: '아이의 즐거운 학습 감정을 남겨주시면 선생님 확인 후 바구니에 올라갑니다.',
    plantCta: '새 무 심기',
    postcardHint: '무를 클릭하여 엽서를 읽어보세요',
    childNameLabel: '아이 이름 / 애칭 *',
    childNamePlaceholder: '예: 민아, 켄...',
    childAgeLabel: '나이 *',
    childAgePlaceholder: '예: 5세',
    parentLabel: '학부모 표시 이름 (선택)',
    parentPlaceholder: '비워두면 자동 표시',
    schoolLabel: '다니는 학교',
    schoolPlaceholder: '2군, 7군, 냐베, 투득 국제학교 검색...',
    schoolCustomHint: '목록에 없으면 직접 입력한 이름이 저장됩니다.',
    levelsLabel: '수강 레벨 (자동 분류)',
    levelsHint: '선택한 교재에 따라 무 종류가 자동 지정됩니다.',
    autoRadishLabel: '심어질 무 종류',
    quoteLabel: '아이의 감정과 즐거웠던 학습 변화 *',
    quotePlaceholder:
      '수업 전에 아이가 신나하나요? 가장 좋아한 책이나 놀이는 무엇인가요? 집에서도 단어를 자신 있게 말하거나 자랑하나요?',
    mediaLabel: '사진 / 영상 첨부 (선택)',
    mediaPrivacyNote: '아이 보호를 위해 얼굴을 가리거나 손·노트 사진을 권장합니다.',
    mediaUploadBtn: '사진/영상 선택',
    submitBtn: '승인 대기 보내기',
    submittingBtn: '전송 중...',
    submittedOk: '감사합니다! 선생님 확인 후 수업 기간을 추가해 정원에 게시합니다.',
    adminTitle: '피드백 승인 및 학습 기간 관리',
    adminTokenPlaceholder: '접속 코드 입력...',
    adminUnlockBtn: '잠금 해제',
    adminLockBtn: '잠그기',
    pendingTitle: '승인 대기',
    approvedTitle: '정원에 표시 중',
    startDateLabel: '시작일',
    endDateLabel: '종료일',
    ongoingLabel: '현재 수강 중',
    approveBtn: '승인 및 게시',
    saveDateBtn: '날짜 저장',
    deleteBtn: '삭제',
  },
  zh: {
    title: '萝卜反馈花园',
    subtitle: '每套教材对应不同品种的萝卜 — 点击任意萝卜即可打开家长明信片。',
    intro: '选择竹篮查看经 Kayla 老师审核并按课程分类的真实感受。',
    basketTab: '萝卜竹篮',
    plantTab: '种下新萝卜',
    adminTab: '审核 (Kayla)',
    countUnit: '根',
    emptyBasketTitle: '这个竹篮正等待第一根萝卜',
    emptyBasketBody: '家长可分享孩子的学习情绪与喜悦，老师审核后会展示在对应竹篮中。',
    plantCta: '种下新萝卜',
    postcardHint: '点击任意萝卜阅读明信片',
    childNameLabel: '孩子昵称 / 姓名 *',
    childNamePlaceholder: '例如：小玉米、Ken...',
    childAgeLabel: '孩子年龄 *',
    childAgePlaceholder: '例如：5岁',
    parentLabel: '家长显示称呼（选填）',
    parentPlaceholder: '留空将自动填写',
    schoolLabel: '就读学校',
    schoolPlaceholder: '搜索2郡、7郡、家贝、守德国际学校...',
    schoolCustomHint: '未找到学校？直接保留您输入的名称即可。',
    levelsLabel: '在学级别 / 课程（自动分类）',
    levelsHint: '系统会根据勾选项自动归入对应萝卜篮。',
    autoRadishLabel: '将种下的萝卜品种',
    quoteLabel: '分享孩子的情绪变化与学习乐趣 *',
    quotePlaceholder:
      '孩子期待上课吗？最喜欢哪本书或游戏？在家是否自信读出新词并开心展示？',
    mediaLabel: '附带照片 / 视频（选填）',
    mediaPrivacyNote: '温馨提示：建议遮挡孩子面部或拍摄手部/作业本，保护孩子隐私。',
    mediaUploadBtn: '选择照片或视频',
    submitBtn: '提交等待审核',
    submittingBtn: '提交中...',
    submittedOk: '感谢家长！萝卜已进入待审核区，老师补充学习时间后会展示在花园中。',
    adminTitle: '反馈审核与学习周期管理',
    adminTokenPlaceholder: '输入访问口令...',
    adminUnlockBtn: '解锁',
    adminLockBtn: '锁定',
    pendingTitle: '待审核',
    approvedTitle: '已展示',
    startDateLabel: '开始日期',
    endDateLabel: '结束日期',
    ongoingLabel: '目前仍在学习',
    approveBtn: '通过并展示',
    saveDateBtn: '保存日期',
    deleteBtn: '删除',
  },
  ja: {
    title: 'ラディッシュ感想ガーデン',
    subtitle: '教材ごとに違うラディッシュが育ちます — クリックして保護者のポストカードを開けます。',
    intro: 'バスケットを選ぶと、Kayla先生が承認した教材別の感想をご覧いただけます。',
    basketTab: 'ラディッシュ籠',
    plantTab: '新しく植える',
    adminTab: '承認 (Kayla)',
    countUnit: '本',
    emptyBasketTitle: '最初のラディッシュを待っています',
    emptyBasketBody: 'お子さまの学習の楽しさや変化をぜひお寄せください。確認後に公開されます。',
    plantCta: '新しく植える',
    postcardHint: 'ラディッシュをクリックしてポストカードを読む',
    childNameLabel: 'お子さまのお名前 / ニックネーム *',
    childNamePlaceholder: '例：ケン、ミナ...',
    childAgeLabel: '年齢 *',
    childAgePlaceholder: '例：5歳',
    parentLabel: '保護者表示名（任意）',
    parentPlaceholder: '空欄の場合は自動表示',
    schoolLabel: '通っている園・学校',
    schoolPlaceholder: '2区・7区・ニャーベー・トゥードゥックのインター校を検索...',
    schoolCustomHint: '一覧にない場合は入力したまま追加できます。',
    levelsLabel: '受講レベル（自動分類）',
    levelsHint: '選んだ教材に応じてラディッシュの種類が決まります。',
    autoRadishLabel: '植えられるラディッシュ',
    quoteLabel: 'お子さまの気持ちや学びの楽しさ *',
    quotePlaceholder:
      'レッスン前にお子さまはワクワクしていますか？好きだった絵本や遊びは何ですか？お家でも自信を持って単語を話しますか？',
    mediaLabel: '写真 / 動画の添付（任意）',
    mediaPrivacyNote: 'お子さまのプライバシー保護のため、お顔を隠すか手元・ノートの写真を推奨します。',
    mediaUploadBtn: '写真・動画を選択',
    submitBtn: '承認待ちとして送信',
    submittingBtn: '送信中...',
    submittedOk: 'ありがとうございます！先生が受講期間を入力・確認してから公開します。',
    adminTitle: '感想承認＆受講期間カレンダー',
    adminTokenPlaceholder: 'アクセスコードを入力...',
    adminUnlockBtn: 'ロック解除',
    adminLockBtn: 'ロック',
    pendingTitle: '承認待ち',
    approvedTitle: '公開中',
    startDateLabel: '開始日',
    endDateLabel: '終了日',
    ongoingLabel: '現在受講中',
    approveBtn: '承認して公開',
    saveDateBtn: '期間を保存',
    deleteBtn: '削除',
  },
};
