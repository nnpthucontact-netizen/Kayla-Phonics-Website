import type { LangCode } from './translations.ts';

export type StudentFishSpeciesId =
  | 'clownfish'
  | 'koi'
  | 'betta'
  | 'puffer'
  | 'butterfly'
  | 'guppy'
  | 'angelfish'
  | 'whale_calf';

export type StudentProgramKey =
  | 'oxford-phonics'
  | 'montessori'
  | 'read-and-play'
  | 'great-writing'
  | 'arts-and-craft'
  | 'other';

export interface StudentFishSpeciesMeta {
  id: StudentFishSpeciesId;
  bodyHex: string;
  finHex: string;
  stripeHex: string;
  accentHex: string;
  softBgHex: string;
  label: Record<LangCode, string>;
}

export const STUDENT_FISH_SPECIES: StudentFishSpeciesMeta[] = [
  {
    id: 'clownfish',
    bodyHex: '#F0753A',
    finHex: '#D85A26',
    stripeHex: '#FFF8EE',
    accentHex: '#C44D1E',
    softBgHex: '#FFF3EC',
    label: {
      vi: 'Cá Hề Cam',
      en: 'Clownfish',
      ko: '흰동가리',
      zh: '橙色小丑鱼',
      ja: 'カクレクマノミ',
    },
  },
  {
    id: 'koi',
    bodyHex: '#F4B83F',
    finHex: '#FFE4A0',
    stripeHex: '#D95D39',
    accentHex: '#B6771B',
    softBgHex: '#FFF9E8',
    label: {
      vi: 'Cá Koi Vàng',
      en: 'Golden Koi',
      ko: '황금 비단잉어',
      zh: '黄金锦鲤',
      ja: '黄金コイ',
    },
  },
  {
    id: 'betta',
    bodyHex: '#4E8CD8',
    finHex: '#84C1F5',
    stripeHex: '#2F5FA3',
    accentHex: '#2B5B9E',
    softBgHex: '#EEF5FD',
    label: {
      vi: 'Cá Betta Xanh',
      en: 'Blue Betta',
      ko: '블루 베타',
      zh: '蓝色斗鱼',
      ja: 'ブルーベタ',
    },
  },
  {
    id: 'puffer',
    bodyHex: '#88C49E',
    finHex: '#BEE0C8',
    stripeHex: '#FFF7DF',
    accentHex: '#467F5C',
    softBgHex: '#EFF8F2',
    label: {
      vi: 'Cá Nóc Tròn',
      en: 'Pufferfish',
      ko: '귀여운 복어',
      zh: '圆滚小河豚',
      ja: 'まるまるフグ',
    },
  },
  {
    id: 'butterfly',
    bodyHex: '#E57A96',
    finHex: '#F9C3D1',
    stripeHex: '#FFF6F8',
    accentHex: '#B54B6A',
    softBgHex: '#FEF1F5',
    label: {
      vi: 'Cá Bướm Hồng',
      en: 'Pink Butterflyfish',
      ko: '핑크 나비고기',
      zh: '粉色蝴蝶鱼',
      ja: 'ピンク蝶々魚',
    },
  },
  {
    id: 'guppy',
    bodyHex: '#52B4A6',
    finHex: '#F2A3B7',
    stripeHex: '#F9E076',
    accentHex: '#2D7D72',
    softBgHex: '#ECF8F6',
    label: {
      vi: 'Cá Bảy Màu',
      en: 'Rainbow Guppy',
      ko: '무지개 구피',
      zh: '彩虹孔雀鱼',
      ja: 'レインボーグッピー',
    },
  },
  {
    id: 'angelfish',
    bodyHex: '#9C7AC4',
    finHex: '#D5C2ED',
    stripeHex: '#FFF7E8',
    accentHex: '#674691',
    softBgHex: '#F5F0FC',
    label: {
      vi: 'Cá Thần Tiên',
      en: 'Angelfish',
      ko: '엔젤피쉬',
      zh: '紫纹神仙鱼',
      ja: 'エンゼルフィッシュ',
    },
  },
  {
    id: 'whale_calf',
    bodyHex: '#5E9ED6',
    finHex: '#A7D3F5',
    stripeHex: '#F3FAFF',
    accentHex: '#2F6DA6',
    softBgHex: '#EDF6FC',
    label: {
      vi: 'Cá Voi Con',
      en: 'Baby Whale',
      ko: '아기 고래',
      zh: '蓝海小鲸鱼',
      ja: '赤ちゃんクジラ',
    },
  },
];

export const STUDENT_FISH_SPECIES_IDS = STUDENT_FISH_SPECIES.map((s) => s.id);

export function getStudentFishMeta(id?: string): StudentFishSpeciesMeta {
  return STUDENT_FISH_SPECIES.find((s) => s.id === id) ?? STUDENT_FISH_SPECIES[0];
}

export const STUDENT_PROGRAM_LABELS: Record<StudentProgramKey, Record<LangCode, string>> = {
  'oxford-phonics': {
    vi: 'Oxford Phonics World',
    en: 'Oxford Phonics World',
    ko: 'Oxford Phonics World',
    zh: 'Oxford Phonics World',
    ja: 'Oxford Phonics World',
  },
  montessori: {
    vi: 'Montessori',
    en: 'Montessori',
    ko: '몬테소리',
    zh: '蒙特梭利',
    ja: 'モンテッソーリ',
  },
  'read-and-play': {
    vi: 'Read & Play',
    en: 'Read & Play',
    ko: 'Read & Play',
    zh: 'Read & Play',
    ja: 'Read & Play',
  },
  'great-writing': {
    vi: 'Great Writing',
    en: 'Great Writing',
    ko: 'Great Writing',
    zh: 'Great Writing',
    ja: 'Great Writing',
  },
  'arts-and-craft': {
    vi: 'Arts & Craft',
    en: 'Arts & Craft',
    ko: 'Arts & Craft',
    zh: 'Arts & Craft',
    ja: 'Arts & Craft',
  },
  other: {
    vi: 'Tổng hợp & Khác',
    en: 'Mixed & Other',
    ko: '통합 · 기타',
    zh: '综合与其他',
    ja: '総合・その他',
  },
};

export const STUDENT_POND_UI: Record<
  LangCode,
  {
    signLabel: string;
    cardSubtitle: string;
    modalTitle: string;
    modalSubtitle: string;
    allFilter: string;
    countUnit: string;
    poolHint: string;
    teacherNoteHeading: string;
    experienceHeading: string;
    emptyTitle: string;
    emptyBody: string;
    ageSuffix: string;
    closeCard: string;
  }
> = {
  vi: {
    signLabel: 'Hồ Cá Học Viên',
    cardSubtitle: 'Danh sách học viên & nhận xét của cô Kayla',
    modalTitle: 'Hồ Cá Học Viên · Nhật ký cùng cô Kayla',
    modalSubtitle:
      'Mỗi chú cá là một học viên đã đăng ký học — nhấp vào từng bé cá để đọc trải nghiệm và nhận xét trực tiếp từ cô Kayla.',
    allFilter: 'Tất cả học viên',
    countUnit: 'bạn cá',
    poolHint: 'Nhấp vào chú cá đang bơi trong hồ để mở ghi chú hành trình học của bé',
    teacherNoteHeading: 'Nhận xét của cô Kayla',
    experienceHeading: 'Trải nghiệm & điểm nổi bật của bé',
    emptyTitle: 'Hồ cá đang chờ những bạn học viên đầu tiên',
    emptyBody: 'Sau mỗi khóa học, cô Kayla sẽ thả thêm một chú cá mới kèm ghi chú trải nghiệm của bé tại đây.',
    ageSuffix: 'tuổi',
    closeCard: 'Thu gọn',
  },
  en: {
    signLabel: 'Student Pond',
    cardSubtitle: 'Enrolled learners & Kayla’s personal notes',
    modalTitle: 'Student Fish Pond · Kayla’s Learning Log',
    modalSubtitle:
      'Every swimming fish represents a student taught by Kayla — click any fish to read their experience and teacher reflections.',
    allFilter: 'All Students',
    countUnit: 'students',
    poolHint: 'Click a swimming fish in the pond to open their learning note',
    teacherNoteHeading: 'Teacher Kayla’s Reflection',
    experienceHeading: 'Student Experience & Highlights',
    emptyTitle: 'The pond is waiting for its first little swimmers',
    emptyBody: 'As each learner completes lessons, Kayla adds their fish and personal journey note here.',
    ageSuffix: 'yrs',
    closeCard: 'Collapse',
  },
  ko: {
    signLabel: '학생 연못',
    cardSubtitle: '수강 학생 목록 · 케일라 선생님 기록',
    modalTitle: '학생 물고기 연못 · 케일라 선생님의 성장 일지',
    modalSubtitle:
      '연못 속 물고기 한 마리는 함께 공부한 학생입니다 — 물고기를 클릭해 수업 경험과 선생님 코멘트를 확인하세요.',
    allFilter: '전체 학생',
    countUnit: '명',
    poolHint: '헤엄치는 물고기를 클릭해 학습 기록을 열어보세요',
    teacherNoteHeading: '케일라 선생님의 한마디',
    experienceHeading: '아이의 수업 경험 및 성장 포인트',
    emptyTitle: '첫 번째 학생 물고기를 기다리고 있어요',
    emptyBody: '수업을 마친 학생들의 물고기와 성장 기록을 케일라 선생님이 직접 업데이트합니다.',
    ageSuffix: '세',
    closeCard: '닫기',
  },
  zh: {
    signLabel: '学员鱼池',
    cardSubtitle: '已报读学员名录与 Kayla 老师评语',
    modalTitle: '学员鱼池 · Kayla 老师的学习日志',
    modalSubtitle:
      '每一条小鱼都代表一位与 Kayla 一起学习的孩子 — 点击小鱼即可查看学习体验与老师点评。',
    allFilter: '全部学员',
    countUnit: '位学员',
    poolHint: '点击池塘里的小鱼，查看孩子的课堂故事与成长记录',
    teacherNoteHeading: 'Kayla 老师评语',
    experienceHeading: '孩子学习体验与亮点',
    emptyTitle: '鱼池正期待第一位小鱼学员游进来',
    emptyBody: '每完成一段课程，Kayla 老师会亲自在这里记录孩子的小鱼档案与学习心得。',
    ageSuffix: '岁',
    closeCard: '收起',
  },
  ja: {
    signLabel: '生徒の池',
    cardSubtitle: '受講生リスト・Kayla先生の記録',
    modalTitle: '生徒の魚池 · Kayla先生の学習ログ',
    modalSubtitle:
      '泳いでいるお魚一匹ずつが、これまで一緒に学んだ生徒です。クリックして先生のコメントと体験記をご覧ください。',
    allFilter: 'すべての生徒',
    countUnit: '名',
    poolHint: '池を泳ぐお魚をクリックして、学習記録を開いてみましょう',
    teacherNoteHeading: 'Kayla先生のコメント',
    experienceHeading: 'お子さまの学習体験・成長ポイント',
    emptyTitle: '最初の生徒のお魚が泳ぎ出すのを待っています',
    emptyBody: 'レッスンを終えるたびに、Kayla先生が新しいお魚と成長メモをここに追加します。',
    ageSuffix: '歳',
    closeCard: '閉じる',
  },
};
