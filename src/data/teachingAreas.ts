import type { LangCode } from './translations.ts';

export interface PriorityTeachingArea {
  id: string;
  name: string;
  district: Record<LangCode, string>;
  note?: Record<LangCode, string>;
}

export const PRIORITY_TEACHING_AREAS: PriorityTeachingArea[] = [
  {
    id: 'vinhomes-grand-park',
    name: 'Vinhomes Grand Park',
    district: {
      vi: 'Quận 9',
      en: 'District 9',
      ko: '9군 (Quận 9)',
      zh: '第9郡',
      ja: '9区',
    },
  },
  {
    id: 'the-vista-an-phu',
    name: 'The Vista An Phú',
    district: {
      vi: 'Quận 2',
      en: 'District 2',
      ko: '2군 (Quận 2)',
      zh: '第2郡',
      ja: '2区',
    },
  },
  {
    id: 'lumiere-riverside',
    name: 'Lumière Riverside',
    district: {
      vi: 'Quận 2',
      en: 'District 2',
      ko: '2군 (Quận 2)',
      zh: '第2郡',
      ja: '2区',
    },
  },
  {
    id: 'masteri-an-phu',
    name: 'Masteri An Phú',
    district: {
      vi: 'Quận 2',
      en: 'District 2',
      ko: '2군 (Quận 2)',
      zh: '第2郡',
      ja: '2区',
    },
  },
  {
    id: 'estella-cantavil',
    name: 'Khu Estella & Cantavil An Phú',
    district: {
      vi: 'Quận 2',
      en: 'District 2',
      ko: '2군 (Quận 2)',
      zh: '第2郡',
      ja: '2区',
    },
  },
  {
    id: 'the-global-city',
    name: 'The Global City',
    district: {
      vi: 'Quận 2',
      en: 'District 2',
      ko: '2군 (Quận 2)',
      zh: '第2郡',
      ja: '2区',
    },
  },
  {
    id: 'q2-residences-thao-dien',
    name: 'Q2 Residences Thảo Điền',
    district: {
      vi: 'Quận 2',
      en: 'District 2',
      ko: '2군 (Quận 2)',
      zh: '第2郡',
      ja: '2区',
    },
  },
];

export const TEACHING_AREAS_UI: Record<
  LangCode,
  {
    headerIntro: string;
    dropdownTrigger: string;
    dropdownTitle: string;
    radiusBadge: string;
    corridorNote: string;
    onlineNote: string;
    shortSummary: string;
  }
> = {
  vi: {
    headerIntro: 'Gia sư Tiếng Anh 1:1 mầm non & tiểu học · Sáng tạo, linh hoạt & bài bản (ENTP)',
    dropdownTrigger: 'Khu vực hoạt động (bán kính 5km)',
    dropdownTitle: 'Địa điểm ưu tiên dạy tại nhà',
    radiusBadge: 'Bán kính 5km',
    corridorNote:
      'Ưu tiên các khu căn hộ cao cấp dọc trục từ Vinhomes Grand Park (Q9) đến The Vista An Phú (Q2) hoặc trong bán kính 5km.',
    onlineNote: 'Có nhận lớp Online 1:1 linh hoạt',
    shortSummary: 'Vinhomes Grand Park (Q9) – The Vista An Phú (Q2) · bán kính 5km · Online',
  },
  en: {
    headerIntro: 'Creative, structured & playful 1:1 English tutoring (ENTP)',
    dropdownTrigger: 'Teaching Areas (5km radius)',
    dropdownTitle: 'Priority Home-Visit Areas',
    radiusBadge: '5km radius',
    corridorNote:
      'Prioritizing residences along the Vinhomes Grand Park (D9) to The Vista An Phú (D2) corridor, or within a 5km radius.',
    onlineNote: 'Flexible 1:1 Online classes available',
    shortSummary: 'Vinhomes Grand Park (D9) – The Vista An Phú (D2) · 5km radius · Online',
  },
  ko: {
    headerIntro: '유아·초등 어린이를 위한 창의적이고 체계적인 1:1 영어 수업 (ENTP)',
    dropdownTrigger: '수업 가능 지역 (반경 5km)',
    dropdownTitle: '방문 수업 우선 지역',
    radiusBadge: '반경 5km',
    corridorNote:
      '빈홈 그랜드 파크(9군) ~ 더 비스타 안푸(2군) 구간 주요 아파트 및 반경 5km 이내 지역 우선 방문.',
    onlineNote: '온라인 1:1 수업도 유연하게 진행합니다',
    shortSummary: '빈홈 그랜드 파크(9군) ~ 더 비스타 안푸(2군) · 반경 5km · 온라인',
  },
  zh: {
    headerIntro: '创意互动与系统思维兼备的幼儿及小学 1对1 英语课（ENTP）',
    dropdownTrigger: '授课区域（5公里半径）',
    dropdownTitle: '优先上门授课区域',
    radiusBadge: '5公里内',
    corridorNote:
      '优先覆盖 Vinhomes Grand Park（第9郡）至 The Vista An Phú（第2郡）沿线小区及周边5公里范围内。',
    onlineNote: '同时提供灵活的 1对1 线上课程',
    shortSummary: 'Vinhomes Grand Park（第9郡）– The Vista An Phú（第2郡）· 5公里 · 线上',
  },
  ja: {
    headerIntro: '幼児・小学生のための創造的で体系的な1対1英語レッスン（ENTP）',
    dropdownTrigger: '指導エリア（半径5km）',
    dropdownTitle: '訪問レッスン優先エリア',
    radiusBadge: '半径5km',
    corridorNote:
      'Vinhomes Grand Park（9区）〜 The Vista An Phú（2区）沿線のレジデンスおよび半径5km圏内を優先。',
    onlineNote: 'オンライン1対1レッスンにも対応しています',
    shortSummary: 'Vinhomes Grand Park（9区）〜 The Vista An Phú（2区）· 半径5km · オンライン',
  },
};
