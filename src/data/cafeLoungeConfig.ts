import type { LangCode } from './translations';

export type CafeDrinkType =
  | 'latte'
  | 'genmaicha'
  | 'matcha'
  | 'strawberry'
  | 'peach_tea'
  | 'cocoa'
  | 'yuzu';

export interface CafeDrinkOption {
  id: CafeDrinkType;
  labelVi: string;
  labelEn: string;
  cupHex: string;
  liquidHex: string;
  accentHex: string;
}

export const CAFE_DRINK_OPTIONS: CafeDrinkOption[] = [
  { id: 'latte', labelVi: 'Cà phê sữa tươi Oatmilk', labelEn: 'Oatmilk Iced Coffee', cupHex: '#F3E9D8', liquidHex: '#A67247', accentHex: '#7A5030' },
  { id: 'genmaicha', labelVi: 'Trà Genmaicha ấm', labelEn: 'Warm Genmaicha Tea', cupHex: '#F2F0DF', liquidHex: '#9EB064', accentHex: '#637A38' },
  { id: 'matcha', labelVi: 'Matcha Kem Mây', labelEn: 'Cloud Matcha', cupHex: '#EEF5EB', liquidHex: '#6F9F5E', accentHex: '#466E38' },
  { id: 'strawberry', labelVi: 'Sữa Dâu Hồng', labelEn: 'Strawberry Milk', cupHex: '#FCEEEF', liquidHex: '#E38BA0', accentHex: '#BA5B73' },
  { id: 'peach_tea', labelVi: 'Trà Đào Cam Sả', labelEn: 'Peach Citrus Tea', cupHex: '#FDF2E6', liquidHex: '#E09250', accentHex: '#B66A29' },
  { id: 'cocoa', labelVi: 'Cacao Mật Ong', labelEn: 'Honey Cocoa', cupHex: '#F4EBE3', liquidHex: '#6E4736', accentHex: '#4B2E22' },
  { id: 'yuzu', labelVi: 'Trà Yuzu Mát', labelEn: 'Yuzu Iced Tea', cupHex: '#FCF7DF', liquidHex: '#DFBE4F', accentHex: '#A98B20' },
];

export const CAFE_DRINK_LABELS: Record<CafeDrinkType, Record<LangCode, string>> = {
  latte: { vi: 'Cà phê sữa tươi Oatmilk', en: 'Oatmilk Iced Coffee', ko: '오트밀크 라떼 커피', zh: '燕麦鲜奶咖啡', ja: 'オーツミルクコーヒー' },
  genmaicha: { vi: 'Trà Genmaicha ấm', en: 'Warm Genmaicha Tea', ko: '따뜻한 현미녹차 (겐마이차)', zh: '热玄米茶 (Genmaicha)', ja: '温かい玄米茶' },
  matcha: { vi: 'Matcha Kem Mây', en: 'Cloud Matcha', ko: '클라우드 말차', zh: '云朵抹茶', ja: 'クラウド抹茶' },
  strawberry: { vi: 'Sữa Dâu Hồng', en: 'Strawberry Milk', ko: '딸기 우유', zh: '草莓牛奶', ja: 'いちごミルク' },
  peach_tea: { vi: 'Trà Đào Cam Sả', en: 'Peach Citrus Tea', ko: '피치 시트러스 티', zh: '蜜桃柑橘茶', ja: 'ピーチシトラスティー' },
  cocoa: { vi: 'Cacao Mật Ong', en: 'Honey Cocoa', ko: '허니 코코아', zh: '蜂蜜可可', ja: 'ハニーココア' },
  yuzu: { vi: 'Trà Yuzu Mát', en: 'Yuzu Iced Tea', ko: '유자 아이스티', zh: '柚子冰茶', ja: '柚子アイスティー' },
};

export function getCafeDrinkMeta(id?: string): CafeDrinkOption {
  return CAFE_DRINK_OPTIONS.find((d) => d.id === id) ?? CAFE_DRINK_OPTIONS[0];
}

export function getCafeDrinkLabel(id: string | undefined, lang: LangCode): string {
  const drink = getCafeDrinkMeta(id);
  return CAFE_DRINK_LABELS[drink.id][lang] ?? drink.labelEn;
}

export const CAFE_LOUNGE_UI: Record<
  LangCode,
  {
    modalTitle: string;
    modalSubtitle: string;
    purposeHeading: string;
    purposeBody: string;
    pickHint: string;
    tablePrefix: string;
    hostBadge: string;
    addTutorBtn: string;
    hideFormBtn: string;
    formTitle: string;
    drinkPickerLabel: string;
    nameLabel: string;
    specialtyLabel: string;
    areaLabel: string;
    zaloLabel: string;
    kakaoLabel: string;
    linkLabel: string;
    bioLabel: string;
    submitTutorBtn: string;
    directoryTitle: string;
    directorySubtitle: string;
    emptyPartnersTitle: string;
    emptyPartnersBody: string;
    contactZalo: string;
    contactKakao: string;
    contactWebsite: string;
    removeTutor: string;
  }
> = {
  vi: {
    modalTitle: 'Tiệm Cafe Gia Sư · Kết nối bàn trò chuyện',
    modalSubtitle: 'Chọn một bàn cafe và trò chuyện cùng gia sư phù hợp nhất cho hành trình của bé.',
    purposeHeading: 'Chọn bàn cafe bạn muốn ngồi trò chuyện',
    purposeBody: 'Tiệm Cafe được mở ra để giúp phụ huynh kết nối tiện lợi, ấm áp và trực tiếp hơn với Kayla cũng như các gia sư liên kết đáng tin cậy.',
    pickHint: 'Mỗi gia sư cầm một ly nước tượng trưng cho phong cách của mình — nhấp vào bàn để xem hồ sơ & liên hệ.',
    tablePrefix: 'Bàn',
    hostBadge: 'Chủ quán · About Me',
    addTutorBtn: 'Thêm gia sư liên kết',
    hideFormBtn: 'Đóng biểu mẫu',
    formTitle: 'Mở bàn mới cho gia sư liên kết',
    drinkPickerLabel: 'Chọn ly nước đại diện cho gia sư',
    nameLabel: 'Tên gia sư *',
    specialtyLabel: 'Chuyên môn *',
    areaLabel: 'Khu vực dạy',
    zaloLabel: 'Link Zalo (ẩn số điện thoại công khai)',
    kakaoLabel: 'Link hoặc ID KakaoTalk',
    linkLabel: 'Link hồ sơ / Facebook / Website (tùy chọn)',
    bioLabel: 'Giới thiệu ngắn về gia sư',
    submitTutorBtn: 'Thêm gia sư liên kết',
    directoryTitle: 'Danh sách gia sư liên kết',
    directorySubtitle: 'Lướt xuống để xem thông tin chi tiết và bấm thẳng Zalo / KakaoTalk từng gia sư.',
    emptyPartnersTitle: 'Hiện chưa có gia sư liên kết nào',
    emptyPartnersBody: 'Các thầy cô đồng hành đáng tin cậy sẽ sớm được cô Kayla giới thiệu tại tiệm cafe này.',
    contactZalo: 'Nhắn Zalo',
    contactKakao: 'KakaoTalk',
    contactWebsite: 'Xem hồ sơ',
    removeTutor: 'Gỡ bàn',
  },
  en: {
    modalTitle: 'Tutor Café · Pick a Table to Chat',
    modalSubtitle: 'Choose a cozy café table and connect directly with Kayla or a linked partner tutor.',
    purposeHeading: 'Pick a café table to sit & chat',
    purposeBody: 'This Café helps parents connect more warmly, conveniently, and directly with Kayla and trusted partner tutors.',
    pickHint: 'Each tutor holds a signature drink representing their style — click a table to view their profile and contact links.',
    tablePrefix: 'Table',
    hostBadge: 'Host · About Me',
    addTutorBtn: 'Add Linked Tutor',
    hideFormBtn: 'Close Form',
    formTitle: 'Open a new table for a linked tutor',
    drinkPickerLabel: 'Choose a signature drink cup',
    nameLabel: 'Tutor name *',
    specialtyLabel: 'Specialty *',
    areaLabel: 'Teaching area',
    zaloLabel: 'Zalo link (phone hidden publicly)',
    kakaoLabel: 'KakaoTalk link or ID',
    linkLabel: 'Profile / Website URL (optional)',
    bioLabel: 'Short tutor introduction',
    submitTutorBtn: 'Add Linked Tutor',
    directoryTitle: 'Linked Tutor Directory',
    directorySubtitle: 'Scroll down to explore each tutor and tap straight into Zalo or KakaoTalk.',
    emptyPartnersTitle: 'No linked tutors yet',
    emptyPartnersBody: 'Trusted partner tutors will be introduced here by Kayla soon.',
    contactZalo: 'Zalo',
    contactKakao: 'KakaoTalk',
    contactWebsite: 'Profile',
    removeTutor: 'Remove',
  },
  ko: {
    modalTitle: '튜터 카페 · 대화할 테이블 선택',
    modalSubtitle: '아늑한 카페 테이블을 골라 Kayla 또는 연계 튜터와 편하게 연결하세요.',
    purposeHeading: '함께 대화할 카페 테이블을 골라보세요',
    purposeBody: '학부모님이 Kayla와 신뢰할 수 있는 연계 튜터에게 더 쉽고 따뜻하게 연락할 수 있도록 만든 공간입니다.',
    pickHint: '각 튜터는 자신의 스타일을 담은 음료를 들고 있어요 — 클릭해서 프로필과 연락처를 확인하세요.',
    tablePrefix: '테이블',
    hostBadge: '호스트 · About Me',
    addTutorBtn: '연계 튜터 추가',
    hideFormBtn: '양식 닫기',
    formTitle: '새 연계 튜터 테이블 열기',
    drinkPickerLabel: '대표 음료 컵 선택',
    nameLabel: '튜터 이름 *',
    specialtyLabel: '전문 분야 *',
    areaLabel: '수업 지역',
    zaloLabel: 'Zalo 링크 (전화번호 비공개)',
    kakaoLabel: 'KakaoTalk 링크 또는 ID',
    linkLabel: '프로필 / 웹사이트 (선택)',
    bioLabel: '간단한 소개',
    submitTutorBtn: '연계 튜터 추가',
    directoryTitle: '연계 튜터 목록',
    directorySubtitle: '아래로 스크롤하여 각 튜터의 Zalo / KakaoTalk으로 바로 연락하세요.',
    emptyPartnersTitle: '아직 추가된 연계 튜터가 없습니다',
    emptyPartnersBody: '추후 Kayla가 직접 연계 튜터를 추가합니다.',
    contactZalo: 'Zalo',
    contactKakao: 'KakaoTalk',
    contactWebsite: '프로필',
    removeTutor: '삭제',
  },
  zh: {
    modalTitle: '导师咖啡馆 · 选择对话餐桌',
    modalSubtitle: '选一张喜欢的咖啡桌，与 Kayla 或合作导师轻松交流。',
    purposeHeading: '选择你想坐下来聊天的咖啡桌',
    purposeBody: '咖啡馆旨在帮助家长更便捷、温暖、直接地联系 Kayla 及值得信赖的合作导师。',
    pickHint: '每位导师手持代表自己风格的饮品 — 点击餐桌即可查看资料与联系方式。',
    tablePrefix: '桌位',
    hostBadge: '店长 · About Me',
    addTutorBtn: '添加合作导师',
    hideFormBtn: '收起表单',
    formTitle: '为合作导师开启新咖啡桌',
    drinkPickerLabel: '选择代表饮品杯',
    nameLabel: '导师姓名 *',
    specialtyLabel: '擅长领域 *',
    areaLabel: '授课区域',
    zaloLabel: 'Zalo 链接（公开页面隐藏电话）',
    kakaoLabel: 'KakaoTalk 链接或 ID',
    linkLabel: '个人主页链接（选填）',
    bioLabel: '简短介绍',
    submitTutorBtn: '添加合作导师',
    directoryTitle: '合作导师目录',
    directorySubtitle: '向下滚动浏览详情并直接点击联系 Zalo / KakaoTalk。',
    emptyPartnersTitle: '暂未添加合作导师',
    emptyPartnersBody: 'Kayla 后续会在这里陆续介绍值得信赖的合作老师。',
    contactZalo: 'Zalo',
    contactKakao: 'KakaoTalk',
    contactWebsite: '主页',
    removeTutor: '移除',
  },
  ja: {
    modalTitle: 'チューターカフェ · おしゃべりテーブル',
    modalSubtitle: 'お好きなテーブルを選んで、Kaylaや連携チューターと気軽につながれます。',
    purposeHeading: 'お話ししたいカフェテーブルを選んでください',
    purposeBody: '保護者の方がKaylaや信頼できる連携チューターとより便利に、温かく連絡できるように用意したカフェです。',
    pickHint: '各チューターが個性豊かなドリンクを持っています — テーブルをクリックして詳細・連絡先を確認できます。',
    tablePrefix: 'テーブル',
    hostBadge: 'オーナー · About Me',
    addTutorBtn: '連携チューターを追加',
    hideFormBtn: 'フォームを閉じる',
    formTitle: '新しい連携チューターを追加',
    drinkPickerLabel: '象徴するドリンクを選択',
    nameLabel: 'お名前 *',
    specialtyLabel: '専門分野 *',
    areaLabel: '対応エリア',
    zaloLabel: 'Zaloリンク（電話番号は非公開）',
    kakaoLabel: 'KakaoTalkリンクまたはID',
    linkLabel: 'プロフィールURL（任意）',
    bioLabel: '簡単な自己紹介',
    submitTutorBtn: '連携チューターを追加',
    directoryTitle: '連携チューター一覧',
    directorySubtitle: '下へスクロールして詳細やZalo / KakaoTalkの連絡先をご覧いただけます。',
    emptyPartnersTitle: '連携チューターはまだ追加されていません',
    emptyPartnersBody: '今後Kaylaが適宜追加します。',
    contactZalo: 'Zalo',
    contactKakao: 'KakaoTalk',
    contactWebsite: '詳細',
    removeTutor: '削除',
  },
};
