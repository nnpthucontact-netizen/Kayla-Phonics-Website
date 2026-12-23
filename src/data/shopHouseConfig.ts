import type { LangCode } from './translations';

export type ShopShelfIcon =
  | 'layers'
  | 'shapes'
  | 'book-open'
  | 'pen-tool'
  | 'sparkles'
  | 'home';

export interface ShopShelfItem {
  id: string;
  icon: ShopShelfIcon;
  accentHex: string;
  softBgHex: string;
  shelfNo: string;
  ageHint: string;
  title: string;
  description: string;
  shopeeUrl: string | null;
}

export interface ShopHouseCopy {
  navLabel: string;
  modalTitle: string;
  modalSubtitle: string;
  awningKicker: string;
  heroTitle: string;
  heroBody: string;
  shelfSectionTitle: string;
  shelfSectionSub: string;
  statusReady: string;
  statusUpcoming: string;
  buttonOpenShopee: string;
  buttonUpcoming: string;
  filterAll: string;
  noteTitle: string;
  noteBody: string;
  ctaLabel: string;
  items: ShopShelfItem[];
}

export const SHOP_HOUSE_COPY: Record<LangCode, ShopHouseCopy> = {
  vi: {
    navLabel: 'Tiệm học liệu',
    modalTitle: 'Tiệm Học Liệu · Shop House',
    modalSubtitle: 'Sách tranh, thẻ học Phonics và học cụ Montessori cô Kayla gợi ý cho ba mẹ',
    awningKicker: 'Tiệm nhỏ đầu ngõ · Chọn lọc theo độ tuổi',
    heroTitle: 'Góc học cụ & sách hay ba mẹ có thể mua cho bé tại nhà',
    heroBody:
      'Mỗi kệ hàng ở Tiệm học liệu sẽ gắn liên kết Shopee trực tiếp tới những món đồ chơi gỗ, bộ thẻ vần, sách tranh song ngữ và dụng cụ viết an toàn mà cô Kayla tin dùng trong lớp 1:1.',
    shelfSectionTitle: 'Kệ trưng bày trong tiệm',
    shelfSectionSub: 'Liên kết Shopee chính thức đang được cô Kayla kiểm duyệt và cập nhật dần.',
    statusReady: 'Mở mua trên Shopee',
    statusUpcoming: 'Đang cập nhật link',
    buttonOpenShopee: 'Xem trên Shopee',
    buttonUpcoming: 'Chờ gắn link Shopee',
    filterAll: 'Tất cả kệ hàng',
    noteTitle: 'Chưa biết chọn món nào hợp tuổi bé?',
    noteBody: 'Ba mẹ cứ ghé Quầy Lễ Tân hoặc nhắn cô Kayla để được gợi ý đúng bộ sách và học cụ bé đang cần.',
    ctaLabel: 'Hỏi cô Kayla',
    items: [
      {
        id: 'phonics-cards',
        icon: 'layers',
        accentHex: '#B8543F',
        softBgHex: '#FAF0EC',
        shelfNo: 'Kệ 01',
        ageHint: '3–7 tuổi',
        title: 'Thẻ học Phonics & Flashcards CVC',
        description: 'Bộ thẻ chữ cái, nguyên âm ngắn và ghép vần CVC in rõ nét giúp bé vừa chơi vừa đọc trôi chảy.',
        shopeeUrl: null,
      },
      {
        id: 'montessori-kits',
        icon: 'shapes',
        accentHex: '#4A7344',
        softBgHex: '#EFF4EB',
        shelfNo: 'Kệ 02',
        ageHint: '2–6 tuổi',
        title: 'Đồ chơi gỗ & Học cụ Montessori',
        description: 'Chữ nhám, bảng ghép hình và khay phân loại màu sắc – kích thước rèn vận động tinh và tập trung.',
        shopeeUrl: null,
      },
      {
        id: 'picture-books',
        icon: 'book-open',
        accentHex: '#335B85',
        softBgHex: '#ECF1F6',
        shelfNo: 'Kệ 03',
        ageHint: '2–10 tuổi',
        title: 'Sách tranh tiếng Anh & Truyện ngắn',
        description: 'Những đầu sách đầu đời minh họa ấm áp giúp bé hình thành thói quen đọc hiểu tự nhiên mỗi tối.',
        shopeeUrl: null,
      },
      {
        id: 'writing-tools',
        icon: 'pen-tool',
        accentHex: '#9C6B20',
        softBgHex: '#F9F2E2',
        shelfNo: 'Kệ 04',
        ageHint: '4–10 tuổi',
        title: 'Bút tập cầm, Sổ viết & Bảng mini',
        description: 'Bút chì tam giác dễ cầm, vở kẻ dòng thoáng mắt và bảng xóa nước tiện luyện viết mỗi ngày.',
        shopeeUrl: null,
      },
      {
        id: 'crafts-games',
        icon: 'sparkles',
        accentHex: '#8E4E6E',
        softBgHex: '#F6EEF2',
        shelfNo: 'Kệ 05',
        ageHint: '3–9 tuổi',
        title: 'Arts & Craft & Board game gia đình',
        description: 'Đất nặn an toàn, giấy màu, sticker thưởng và trò chơi tương tác luyện nói cuối tuần.',
        shopeeUrl: null,
      },
      {
        id: 'study-corner',
        icon: 'home',
        accentHex: '#3F6F6B',
        softBgHex: '#EBF3F2',
        shelfNo: 'Kệ 06',
        ageHint: 'Mọi lứa tuổi',
        title: 'Phụ kiện góc học tập nhỏ xinh',
        description: 'Kệ sách thấp, khay gỗ đựng thẻ và đồng hồ cát bấm giờ giúp bé tự giác vào bàn học.',
        shopeeUrl: null,
      },
    ],
  },
  en: {
    navLabel: 'Shop House',
    modalTitle: 'Shop House · Learning Materials',
    modalSubtitle: 'Curated picture books, phonics cards, and Montessori tools for home practice',
    awningKicker: 'Village corner shop · Picked by age',
    heroTitle: 'Thoughtful books & learning tools parents can shop for home',
    heroBody:
      'Each wooden shelf in our Shop House will link directly on Shopee to safe wooden toys, CVC flashcards, bilingual picture books, and writing essentials Kayla uses in 1:1 sessions.',
    shelfSectionTitle: 'Inside the shop shelves',
    shelfSectionSub: 'Direct Shopee links are being carefully checked and added shelf by shelf.',
    statusReady: 'Available on Shopee',
    statusUpcoming: 'Link updating soon',
    buttonOpenShopee: 'View on Shopee',
    buttonUpcoming: 'Shopee link pending',
    filterAll: 'All shelves',
    noteTitle: 'Not sure which kit fits your child best?',
    noteBody: 'Drop by the Receptionist desk or message Kayla directly for tailored book and toy picks.',
    ctaLabel: 'Ask Kayla',
    items: [
      { id: 'phonics-cards', icon: 'layers', accentHex: '#B8543F', softBgHex: '#FAF0EC', shelfNo: 'Shelf 01', ageHint: 'Ages 3–7', title: 'Phonics & CVC Flashcards', description: 'Crisp letter-sound and CVC blending cards for playful hands-on reading practice.', shopeeUrl: null },
      { id: 'montessori-kits', icon: 'shapes', accentHex: '#4A7344', softBgHex: '#EFF4EB', shelfNo: 'Shelf 02', ageHint: 'Ages 2–6', title: 'Wooden Toys & Montessori Kits', description: 'Sandpaper letters, wooden puzzles, and sorting trays built for fine-motor focus.', shopeeUrl: null },
      { id: 'picture-books', icon: 'book-open', accentHex: '#335B85', softBgHex: '#ECF1F6', shelfNo: 'Shelf 03', ageHint: 'Ages 2–10', title: 'English Picture Books', description: 'Warm early-reader storybooks that turn bedtime reading into an effortless habit.', shopeeUrl: null },
      { id: 'writing-tools', icon: 'pen-tool', accentHex: '#9C6B20', softBgHex: '#F9F2E2', shelfNo: 'Shelf 04', ageHint: 'Ages 4–10', title: 'Writing Tools & Mini Boards', description: 'Triangular grip pencils, wide-lined notebooks, and wipe-clean boards for daily tracing.', shopeeUrl: null },
      { id: 'crafts-games', icon: 'sparkles', accentHex: '#8E4E6E', softBgHex: '#F6EEF2', shelfNo: 'Shelf 05', ageHint: 'Ages 3–9', title: 'Arts, Crafts & Board Games', description: 'Kid-safe clay, stickers, craft sets, and family table games for natural speaking.', shopeeUrl: null },
      { id: 'study-corner', icon: 'home', accentHex: '#3F6F6B', softBgHex: '#EBF3F2', shelfNo: 'Shelf 06', ageHint: 'All ages', title: 'Home Study Corner Essentials', description: 'Low book racks, wooden trays, and sand timers that encourage independent routines.', shopeeUrl: null },
    ],
  },
  ko: {
    navLabel: '교재 상점',
    modalTitle: '교재 상점 · Shop House',
    modalSubtitle: '집에서도 함께할 수 있는 그림책·파닉스 카드·몬테소리 교구',
    awningKicker: '마을 골목 작은 서점 · 연령별 큐레이션',
    heroTitle: '집에서 아이와 즐기는 엄선 영어 교구 & 그림책',
    heroBody:
      '케일라 선생님이 1:1 수업에서 직접 활용하는 안전한 원목 교구, CVC 파닉스 카드, 영어 그림책의 Shopee 링크를 이곳에 순차적으로 정리합니다.',
    shelfSectionTitle: '상점 진열 선반',
    shelfSectionSub: '각 선반의 Shopee 공식 링크가 곧 업데이트됩니다.',
    statusReady: 'Shopee 구매 가능',
    statusUpcoming: '링크 준비 중',
    buttonOpenShopee: 'Shopee에서 보기',
    buttonUpcoming: '링크 업데이트 예정',
    filterAll: '전체 선반',
    noteTitle: '우리 아이 연령에 맞는 교구가 궁금하신가요?',
    noteBody: '안내 데스크 또는 케일라 선생님께 편하게 문의하시면 꼭 맞는 책과 교구를 추천해 드립니다.',
    ctaLabel: '선생님께 문의',
    items: [
      { id: 'phonics-cards', icon: 'layers', accentHex: '#B8543F', softBgHex: '#FAF0EC', shelfNo: '선반 01', ageHint: '3–7세', title: '파닉스 & CVC 플래시카드', description: '소리 조합을 놀이처럼 익히는 선명한 파닉스 카드 세트.', shopeeUrl: null },
      { id: 'montessori-kits', icon: 'shapes', accentHex: '#4A7344', softBgHex: '#EFF4EB', shelfNo: '선반 02', ageHint: '2–6세', title: '원목 교구 & 몬테소리 세트', description: '사포 글자와 분류 트레이로 소근육과 집중력을 키워줍니다.', shopeeUrl: null },
      { id: 'picture-books', icon: 'book-open', accentHex: '#335B85', softBgHex: '#ECF1F6', shelfNo: '선반 03', ageHint: '2–10세', title: '영어 그림책 & 스토리북', description: '매일 밤 즐겁게 읽기 습관을 만드는 따뜻한 영어 그림책.', shopeeUrl: null },
      { id: 'writing-tools', icon: 'pen-tool', accentHex: '#9C6B20', softBgHex: '#F9F2E2', shelfNo: '선반 04', ageHint: '4–10세', title: '쓰기 도구 & 미니 보드', description: '바른 잡기를 돕는 삼각 연필, 넓은 줄 노트, 반복용 보드.', shopeeUrl: null },
      { id: 'crafts-games', icon: 'sparkles', accentHex: '#8E4E6E', softBgHex: '#F6EEF2', shelfNo: '선반 05', ageHint: '3–9세', title: '미술 만들기 & 보드게임', description: '온 가족이 함께 영어로 대화할 수 있는 공예·보드게임 키트.', shopeeUrl: null },
      { id: 'study-corner', icon: 'home', accentHex: '#3F6F6B', softBgHex: '#EBF3F2', shelfNo: '선반 06', ageHint: '전 연령', title: '집안 학습 코너 소품', description: '낮은 책꽂이, 원목 트레이, 모래시계로 자기주도 습관 형성.', shopeeUrl: null },
    ],
  },
  zh: {
    navLabel: '教具小铺',
    modalTitle: '教具小铺 · Shop House',
    modalSubtitle: 'Kayla 老师精选的英文绘本、自然拼读卡与蒙氏教具',
    awningKicker: '小镇街角小铺 · 按年龄挑选',
    heroTitle: '方便家长在家为孩子选购的绘本与学习教具',
    heroBody:
      '小铺里的每一个木质货架都会陆续附上 Shopee 直达链接，汇总 Kayla 老师在 1 对 1 课堂上常用的安全木质教具、CVC 闪卡与英文绘本。',
    shelfSectionTitle: '小铺陈列货架',
    shelfSectionSub: '所有 Shopee 商品链接正在逐一核对并陆续上线。',
    statusReady: '可在 Shopee 选购',
    statusUpcoming: '链接更新中',
    buttonOpenShopee: '前往 Shopee 查看',
    buttonUpcoming: '等待上架链接',
    filterAll: '全部货架',
    noteTitle: '不确定哪一套更适合孩子？',
    noteBody: '欢迎在接待前台留言或联系 Kayla 老师，我们会根据年龄与基础给您推荐。',
    ctaLabel: '咨询老师',
    items: [
      { id: 'phonics-cards', icon: 'layers', accentHex: '#B8543F', softBgHex: '#FAF0EC', shelfNo: '货架 01', ageHint: '3–7岁', title: 'Phonics & CVC 拼读闪卡', description: '字母发音与 CVC 拼读卡片，边玩游戏边学会自主阅读。', shopeeUrl: null },
      { id: 'montessori-kits', icon: 'shapes', accentHex: '#4A7344', softBgHex: '#EFF4EB', shelfNo: '货架 02', ageHint: '2–6岁', title: '木质玩具与蒙氏教具', description: '砂纸字母板、拼图与分类托盘，锻炼精细动作与专注力。', shopeeUrl: null },
      { id: 'picture-books', icon: 'book-open', accentHex: '#335B85', softBgHex: '#ECF1F6', shelfNo: '货架 03', ageHint: '2–10岁', title: '英文绘本与桥梁故事书', description: '画风温暖、适合每天睡前共读的英文分级绘本。', shopeeUrl: null },
      { id: 'writing-tools', icon: 'pen-tool', accentHex: '#9C6B20', softBgHex: '#F9F2E2', shelfNo: '货架 04', ageHint: '4–10岁', title: '书写文具与迷你白板', description: '三角握姿铅笔、宽行练习本与可反复擦写的练习板。', shopeeUrl: null },
      { id: 'crafts-games', icon: 'sparkles', accentHex: '#8E4E6E', softBgHex: '#F6EEF2', shelfNo: '货架 05', ageHint: '3–9岁', title: '手工材料包与亲子桌游', description: '安全黏土、奖励贴纸与适合周末口语互动的英文桌游。', shopeeUrl: null },
      { id: 'study-corner', icon: 'home', accentHex: '#3F6F6B', softBgHex: '#EBF3F2', shelfNo: '货架 06', ageHint: '全年龄', title: '居家学习角收纳好物', description: '儿童低矮书架、教具收纳盘与沙漏计时器，培养自主学习习惯。', shopeeUrl: null },
    ],
  },
  ja: {
    navLabel: '教材ショップ',
    modalTitle: '教材ショップ · Shop House',
    modalSubtitle: 'おうち学習にぴったりな絵本・フォニックスカード・モンテッソーリ教具',
    awningKicker: '町の小さな本屋さん · 年齢別セレクト',
    heroTitle: '保護者さまがおうち用に選べる絵本・知育教具コーナー',
    heroBody:
      'Kayla先生の1対1レッスンでも使っている安全な木製玩具、CVCカード、英語絵本のShopeeリンクを棚ごとに少しずつ追加していきます。',
    shelfSectionTitle: 'ショップの陳列棚',
    shelfSectionSub: 'Shopee公式リンクは確認ができ次第、順次公開いたします。',
    statusReady: 'Shopeeで購入可能',
    statusUpcoming: 'リンク準備中',
    buttonOpenShopee: 'Shopeeで見る',
    buttonUpcoming: 'リンク準備中',
    filterAll: 'すべての棚',
    noteTitle: 'お子さまに合う教材に迷ったら？',
    noteBody: '受付案内所またはKayla先生までお気軽にご連絡ください。年齢に合う一冊をご提案します。',
    ctaLabel: '先生に相談',
    items: [
      { id: 'phonics-cards', icon: 'layers', accentHex: '#B8543F', softBgHex: '#FAF0EC', shelfNo: '棚 01', ageHint: '3–7歳', title: 'フォニックス & CVCカード', description: '音と文字を遊びながらつなげる見やすいフラッシュカード。', shopeeUrl: null },
      { id: 'montessori-kits', icon: 'shapes', accentHex: '#4A7344', softBgHex: '#EFF4EB', shelfNo: '棚 02', ageHint: '2–6歳', title: '木製玩具・モンテッソーリ教具', description: '砂文字板や分類トレイで手先の発達と集中力を育てます。', shopeeUrl: null },
      { id: 'picture-books', icon: 'book-open', accentHex: '#335B85', softBgHex: '#ECF1F6', shelfNo: '棚 03', ageHint: '2–10歳', title: '英語絵本・ストーリーブック', description: '毎日の読み聞かせが楽しみになるやさしい英語絵本。', shopeeUrl: null },
      { id: 'writing-tools', icon: 'pen-tool', accentHex: '#9C6B20', softBgHex: '#F9F2E2', shelfNo: '棚 04', ageHint: '4–10歳', title: '筆記用具・ミニボード', description: '持ちやすい三角鉛筆、太罫ノート、繰り返し使えるボード。', shopeeUrl: null },
      { id: 'crafts-games', icon: 'sparkles', accentHex: '#8E4E6E', softBgHex: '#F6EEF2', shelfNo: '棚 05', ageHint: '3–9歳', title: 'クラフト & ボードゲーム', description: 'ご家庭で楽しく英語に触れられる工作セットとカードゲーム。', shopeeUrl: null },
      { id: 'study-corner', icon: 'home', accentHex: '#3F6F6B', softBgHex: '#EBF3F2', shelfNo: '棚 06', ageHint: '全年齢', title: 'おうち学習コーナー用品', description: '低い本棚やトレイ、砂時計で自立した学習習慣づくり。', shopeeUrl: null },
    ],
  },
};
