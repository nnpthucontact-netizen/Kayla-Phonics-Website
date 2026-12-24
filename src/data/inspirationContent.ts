import type { ValidLangCode } from '../utils/registrationValidation.ts';

export type InspirationCategory = 'all' | 'phonics' | 'montessori' | 'parenting' | 'home-activity';

export interface InspirationArticle {
  id: string;
  category: Exclude<InspirationCategory, 'all'>;
  readTime: string;
  ageTag: string;
  title: string;
  summary: string;
  keyTakeaways: string[];
  homeAction: string;
}

export interface InspirationLocaleData {
  title: string;
  subtitle: string;
  categories: Record<InspirationCategory, string>;
  takeawaysHeading: string;
  homeActionHeading: string;
  ctaToCurriculum: string;
  ctaToTrial: string;
  tiktokEyebrow: string;
  tiktokTitle: string;
  tiktokDesc: string;
  tiktokCta: string;
  articles: InspirationArticle[];
}

export const KAYLA_TIKTOK_URL = 'https://www.tiktok.com/@kaylaphonics?_r=1&_t=ZS-9CU6EUzJ9Oc';

export const INSPIRATION_CONTENT: Record<ValidLangCode, InspirationLocaleData> = {
  vi: {
    title: 'Góc Cảm Hứng · Phonics & Montessori',
    subtitle: 'Kiến thức nhẹ nhàng giúp ba mẹ hiểu đúng phương pháp và đồng hành cùng con mỗi ngày tại nhà',
    categories: {
      all: 'Tất cả',
      phonics: 'Phonics',
      montessori: 'Montessori',
      parenting: 'Đồng hành cùng con',
      'home-activity': 'Thực hành tại nhà',
    },
    takeawaysHeading: 'Điểm cốt lõi dành cho ba mẹ',
    homeActionHeading: 'Thử ngay tại nhà (5 phút)',
    ctaToCurriculum: 'Xem lộ trình học chi tiết',
    ctaToTrial: 'Đặt lịch tư vấn / học thử 1:1',
    tiktokEyebrow: 'Video ngắn hàng ngày · TikTok',
    tiktokTitle: 'Theo dõi cô Kayla trên TikTok @kaylaphonics',
    tiktokDesc: 'Xem nhanh mẹo phát âm Phonics, cách ghép vần, hoạt động Montessori tại nhà và khoảnh khắc học vui cùng bé.',
    tiktokCta: 'Mở TikTok @kaylaphonics',
    articles: [
      {
        id: 'phonics-vs-memorizing',
        category: 'phonics',
        readTime: '3 phút đọc',
        ageTag: '4 – 7 tuổi',
        title: 'Vì sao bé học Phonics theo âm lại đọc tự nhiên hơn học thuộc mặt chữ?',
        summary:
          'Thay vì nhớ hàng trăm từ rời rạc như tranh ảnh, Phonics giúp trẻ hiểu quy luật ghép âm — gặp từ mới bé vẫn tự tách và đọc được mà không sợ sai.',
        keyTakeaways: [
          'Ưu tiên âm thanh (/æ/, /s/, /t/) trước tên chữ cái (A, B, C) trong giai đoạn đầu.',
          'Bắt đầu từ nhóm âm dễ ghép ngay như s – a – t – p – i – n để bé sớm cảm thấy "con tự đọc được!".',
          'Không ép đọc nhanh; sự trôi chảy đến tự nhiên khi bé được trượt âm nhẹ nhàng mỗi ngày.',
        ],
        homeAction:
          'Viết 3 chữ c – a – t lên 3 mảnh giấy nhỏ, đặt cách nhau 5cm rồi đẩy sát lại từng bước để bé vừa đẩy vừa kéo dài âm.',
      },
      {
        id: 'montessori-prepared-hands',
        category: 'montessori',
        readTime: '3 phút đọc',
        ageTag: '9 tháng – 6 tuổi',
        title: 'Bàn tay chạm – Trí óc nhớ: Vai trò của học liệu Montessori song ngữ',
        summary:
          'Trẻ nhỏ tiếp thu ngôn ngữ bền vững nhất khi đôi tay được chạm, phân loại và di chuyển giáo cụ thật thay vì chỉ nhìn màn hình thụ động.',
        keyTakeaways: [
          'Mỗi khay hoạt động chỉ tập trung vào 1 mục tiêu rõ ràng để trẻ không bị quá tải.',
          'Chữ nhám (Sandpaper Letters) và đồ vật mini giúp nối liền thị giác, thính giác và xúc giác.',
          'Giáo cụ song ngữ tại Kayla Phonics được thiết kế an toàn, màu sắc dịu mắt, đúng nhịp phát triển của từng độ tuổi.',
        ],
        homeAction:
          'Chuẩn bị một khay nhỏ với 4 đồ vật trong nhà (thìa, tất, cốc, bút) và mời bé phân loại theo 2 âm đầu khác nhau.',
      },
      {
        id: 'gentle-1on1-shy-kids',
        category: 'parenting',
        readTime: '2 phút đọc',
        ageTag: '3 – 9 tuổi',
        title: 'Đồng hành cùng bé nhút nhát: Lắng nghe nhịp riêng thay vì so sánh',
        summary:
          'Nhiều bé hiểu rất nhanh nhưng cần thời gian quan sát trước khi cất tiếng. Lớp học 1:1 tạo vùng an toàn để bé được chờ đợi và khích lệ đúng lúc.',
        keyTakeaways: [
          'Giai đoạn "im lặng lắng nghe" (silent period) là bước phát triển ngôn ngữ hoàn toàn bình thường.',
          'Khen ngợi sự tập trung và cố gắng thay vì chỉ chấm đúng/sai.',
          'Sử dụng câu chuyện và nhân vật bé yêu thích giúp trẻ mở lòng giao tiếp tự nhiên hơn.',
        ],
        homeAction:
          'Thay vì hỏi "Từ này đọc thế nào?", hãy nói "Mẹ thích cách con lắng nghe âm /s/ rất kỹ hôm nay!".',
      },
      {
        id: 'five-minute-sound-hunt',
        category: 'home-activity',
        readTime: 'Thực hành',
        ageTag: '3 – 6 tuổi',
        title: 'Trò chơi 5 phút mỗi tối: Truy tìm kho báu âm thanh (Sound Hunt)',
        summary:
          'Một hoạt động không cần chuẩn bị cầu kỳ giúp bé ôn lại âm tiếng Anh ngay trong phòng khách trước giờ đi ngủ.',
        keyTakeaways: [
          'Chọn duy nhất 1 âm mục tiêu mỗi tối (VD: /b/ hoặc /p/).',
          'Bé tìm 3 đồ vật thật bắt đầu bằng âm đó và đặt vào một chiếc giỏ nhỏ.',
          'Cùng bé nói một câu ngắn dịu dàng: "I found a ball / book / bear!"',
        ],
        homeAction:
          'Đặt một chiếc giỏ vải nhỏ ở góc phòng và chơi "Sound Hunt" 3 lần/tuần trước giờ kể chuyện.',
      },
    ],
  },
  en: {
    title: 'Inspiration Hub · Phonics & Montessori',
    subtitle: 'Practical insights on Phonics, Montessori learning, and gentle ways to support your child at home',
    categories: {
      all: 'All',
      phonics: 'Phonics',
      montessori: 'Montessori',
      parenting: 'Parent Support',
      'home-activity': 'Home Activities',
    },
    takeawaysHeading: 'Key Insights for Parents',
    homeActionHeading: '5-Minute Try at Home',
    ctaToCurriculum: 'Explore Curriculum Roadmap',
    ctaToTrial: 'Book a 1:1 Trial / Consultation',
    tiktokEyebrow: 'Daily Short Videos · TikTok',
    tiktokTitle: 'Follow Kayla on TikTok @kaylaphonics',
    tiktokDesc: 'Bite-sized Phonics tips, sound blending demos, at-home Montessori play ideas, and joyful 1:1 classroom snippets.',
    tiktokCta: 'Visit TikTok @kaylaphonics',
    articles: [
      {
        id: 'phonics-vs-memorizing',
        category: 'phonics',
        readTime: '3 min read',
        ageTag: 'Ages 4 – 7',
        title: 'Why Sound-First Phonics Builds Independent Readers Faster Than Memorization',
        summary:
          'Instead of memorizing whole words by sight, Phonics gives children reliable decoding tools so unfamiliar words feel approachable rather than intimidating.',
        keyTakeaways: [
          'Introduce pure letter sounds (/æ/, /s/, /t/) before singing letter names.',
          'Start with high-utility sound sets (s–a–t–p–i–n) so children read real CVC words within weeks.',
          'Keep pace gentle—fluency grows from relaxed repetition, never rushing.',
        ],
        homeAction:
          'Write c, a, t on 3 sticky notes spaced apart, then slide them closer as your child stretches and blends the sounds.',
      },
      {
        id: 'montessori-prepared-hands',
        category: 'montessori',
        readTime: '3 min read',
        ageTag: '9m – 6 yrs',
        title: 'What the Hands Touch, the Mind Remembers: Tactile Montessori Language',
        summary:
          'Young children absorb vocabulary and letter forms deeply when engaging touch, movement, and real objects alongside calm spoken English.',
        keyTakeaways: [
          'One clear learning focus per tray keeps attention calm and uncluttered.',
          'Sandpaper letters and sound baskets connect visual, auditory, and tactile pathways.',
          'Kayla’s 20+ bilingual kits use gentle colors and age-fitted materials.',
        ],
        homeAction:
          'Gather 4 small household items on one tray and invite your child to group them into two starting sounds.',
      },
      {
        id: 'gentle-1on1-shy-kids',
        category: 'parenting',
        readTime: '2 min read',
        ageTag: 'Ages 3 – 9',
        title: 'Supporting Shy Learners: Honoring Personal Pace in 1:1 Lessons',
        summary:
          'Many thoughtful children absorb everything silently before speaking aloud. A calm 1:1 setting protects confidence without classroom pressure.',
        keyTakeaways: [
          'The natural "silent period" is active listening, not falling behind.',
          'Praise effort and curiosity rather than correcting every syllable immediately.',
          'Personalized stories built around favorite characters help children speak spontaneously.',
        ],
        homeAction:
          'Swap quiz questions for warm observation: "I loved how carefully you listened for /s/ today!"',
      },
      {
        id: 'five-minute-sound-hunt',
        category: 'home-activity',
        readTime: 'Activity',
        ageTag: 'Ages 3 – 6',
        title: '5-Minute Evening Activity: Living Room Sound Hunt',
        summary:
          'Zero-prep evening play that turns everyday toys into joyful Phonics practice before bedtime.',
        keyTakeaways: [
          'Pick just one focus sound per evening (for example /b/ or /m/).',
          'Ask your child to collect 3 safe objects matching that sound in a small basket.',
          'Celebrate together with a short phrase: "I found a bear, a book, and a ball!"',
        ],
        homeAction:
          'Keep a small cloth basket ready for 3 quick sound-hunt rounds per week before storytime.',
      },
    ],
  },
  ko: {
    title: '영감 노트 · 파닉스 & 몬테소리',
    subtitle: '파닉스 원리와 몬테소리 철학, 집에서 5분 만에 실천하는 따뜻한 영어 동행 가이드',
    categories: {
      all: '전체',
      phonics: '파닉스',
      montessori: '몬테소리',
      parenting: '양육·동행',
      'home-activity': '가정 활동',
    },
    takeawaysHeading: '부모님을 위한 핵심 포인트',
    homeActionHeading: '집에서 바로 해보기 (5분)',
    ctaToCurriculum: '커리큘럼 로드맵 보기',
    ctaToTrial: '1:1 체험·상담 신청하기',
    tiktokEyebrow: '매일 짧은 영상 · TikTok',
    tiktokTitle: 'TikTok @kaylaphonics 팔로우하기',
    tiktokDesc: '파닉스 발음 팁, 블렌딩 연습법, 집에서 하는 몬테소리 놀이 영상을 간편하게 만나보세요.',
    tiktokCta: 'TikTok @kaylaphonics 열기',
    articles: [
      {
        id: 'phonics-vs-memorizing',
        category: 'phonics',
        readTime: '3분 읽기',
        ageTag: '4 – 7세',
        title: '왜 통암기보다 소리 중심 파닉스가 아이의 읽기 자신감을 키워줄까요?',
        summary:
          '파닉스는 단어를 그림처럼 외우는 대신 소리의 조합 규칙을 알려주어 처음 보는 단어도 스스로 읽어낼 수 있게 돕습니다.',
        keyTakeaways: [
          '알파벳 이름(A, B, C)보다 순수 음가(/æ/, /s/, /t/)를 먼저 들려주세요.',
          's-a-t-p-i-n처럼 바로 조합 가능한 음소부터 시작하면 성취감이 빠릅니다.',
          '속도보다 편안한 반복이 자연스러운 유창성을 만듭니다.',
        ],
        homeAction: '메모지 3장에 c, a, t를 적어 조금 띄워둔 뒤 천천히 붙여가며 소리를 이어 보세요.',
      },
      {
        id: 'montessori-prepared-hands',
        category: 'montessori',
        readTime: '3분 읽기',
        ageTag: '9개월 – 6세',
        title: '손으로 만지며 기억하는 언어: 바이링구얼 몬테소리 교구의 힘',
        summary:
          '어린 학습자는 화면만 볼 때보다 직접 손으로 만지고 분류할 때 언어를 훨씬 깊이 흡수합니다.',
        keyTakeaways: [
          '트레이 하나에 한 가지 목표만 담아 과도한 자극을 줄입니다.',
          '사포 글자와 소리 바구니는 시각·청각·촉각을 동시에 깨웁니다.',
          'Kayla의 20여 종 교구는 아이의 발달 단계와 편안한 색감을 고려해 제작됩니다.',
        ],
        homeAction: '집 안 소품 4가지를 작은 쟁반에 모아 첫소리 두 그룹으로 나누어 보세요.',
      },
      {
        id: 'gentle-1on1-shy-kids',
        category: 'parenting',
        readTime: '2분 읽기',
        ageTag: '3 – 9세',
        title: '수줍음이 많은 아이와 함께하기: 비교 대신 아이만의 속도를 존중하는 법',
        summary:
          '말하기 전 충분히 듣는 시간을 필요로 하는 아이에게는 기다려 주는 1:1 환경이 가장 효과적입니다.',
        keyTakeaways: [
          '초기 "침묵기(silent period)"는 언어를 내부에서 정리하는 건강한 과정입니다.',
          '정답 여부보다 집중과 시도를 따뜻하게 칭찬해 주세요.',
          '아이가 좋아하는 캐릭터가 담긴 맞춤 이야기로 자연스럽게 말문을 엽니다.',
        ],
        homeAction: '"이거 영어로 뭐야?" 대신 "오늘 /s/ 소리를 정말 집중해서 잘 들었네!"라고 말해 주세요.',
      },
      {
        id: 'five-minute-sound-hunt',
        category: 'home-activity',
        readTime: '실천 활동',
        ageTag: '3 – 6세',
        title: '잠들기 전 5분: 거실 속 영어 소리 보물찾기 (Sound Hunt)',
        summary: '별다른 준비 없이 잠옷 차림으로 즐길 수 있는 가벼운 저녁 파닉스 놀이입니다.',
        keyTakeaways: [
          '하루에 딱 하나의 목표 소리(예: /b/ 또는 /m/)만 정합니다.',
          '아이가 그 소리로 시작하는 안전한 물건 3개를 바구니에 담아옵니다.',
          '짧은 문장으로 함께 기뻐해 주세요: "I found a bear, a book, and a ball!"',
        ],
        homeAction: '책 읽기 전 주 3회 작은 천 바구니를 들고 5분 보물찾기를 해보세요.',
      },
    ],
  },
  zh: {
    title: '灵感专栏 · 自然拼读与蒙台梭利',
    subtitle: '科学温和的英语启蒙理念与每天 5 分钟亲子家庭实践指南',
    categories: {
      all: '全部',
      phonics: '自然拼读',
      montessori: '蒙氏理念',
      parenting: '亲子陪伴',
      'home-activity': '居家小游戏',
    },
    takeawaysHeading: '家长核心要点',
    homeActionHeading: '在家 5 分钟试试看',
    ctaToCurriculum: '查看分阶段课程路线',
    ctaToTrial: '预约 1对1 试听咨询',
    tiktokEyebrow: '每日短视频 · TikTok',
    tiktokTitle: '关注 TikTok @kaylaphonics',
    tiktokDesc: '轻松观看自然拼读发音技巧、拼读示范、居家蒙氏小游戏与欢乐课堂片段。',
    tiktokCta: '打开 TikTok @kaylaphonics',
    articles: [
      {
        id: 'phonics-vs-memorizing',
        category: 'phonics',
        readTime: '3 分钟阅读',
        ageTag: '4 – 7 岁',
        title: '为什么先学自然拼读发音，比死记硬背单词更容易建立阅读自信？',
        summary:
          'Phonics 教会孩子声音拼合规律，而不是孤立背诵整词形状，让孩子遇到新单词也敢尝试自己拼读。',
        keyTakeaways: [
          '启蒙阶段先熟悉字母音素（/æ/, /s/, /t/），再过渡到字母名字。',
          '从高组合率音素 s-a-t-p-i-n 起步，孩子几周内就能读出真实 CVC 词。',
          '保持轻松节奏，流利度来自温和重复而非催促。',
        ],
        homeAction: '在三张便签纸上写 c、a、t，拉开距离后慢慢往中间合并，边推边拉长发音。',
      },
      {
        id: 'montessori-prepared-hands',
        category: 'montessori',
        readTime: '3 分钟阅读',
        ageTag: '9 个月 – 6 岁',
        title: '手脑相连：双语蒙台梭利实体教具如何让记忆更深刻？',
        summary:
          '幼儿通过双手指尖触摸、抓握与分类实物，比单纯观看屏幕更能形成稳固的语言记忆。',
        keyTakeaways: [
          '每个托盘聚焦单一清晰目标，避免视觉与信息过载。',
          '砂纸字母板和声音篮同时激活听觉、视觉和触觉通路。',
          'Kayla 自主研发的 20+ 套双语教具色调柔和，贴合不同月龄发育节奏。',
        ],
        homeAction: '准备一个小托盘放 4 件家中物品，和孩子按两个首音分类摆放。',
      },
      {
        id: 'gentle-1on1-shy-kids',
        category: 'parenting',
        readTime: '2 分钟阅读',
        ageTag: '3 – 9 岁',
        title: '陪伴内向敏感的孩子：用 1对1 的耐心等待取代横向比较',
        summary:
          '许多孩子观察力很强，在开口前需要一段安全蓄力期。温柔的 1对1 环境能保护表达欲。',
        keyTakeaways: [
          '语言学习的“沉默期（silent period）”是孩子大脑消化输入的重要阶段。',
          '多肯定孩子的专注与尝试，不必每句话立刻打断纠错。',
          '围绕孩子喜欢的角色编写故事，能自然激发开口意愿。',
        ],
        homeAction: '少问“这个怎么读？”，多说“妈妈很喜欢你刚才认真听 /s/ 发音的样子！”。',
      },
      {
        id: 'five-minute-sound-hunt',
        category: 'home-activity',
        readTime: '居家活动',
        ageTag: '3 – 6 岁',
        title: '睡前 5 分钟亲子小游戏：客厅声音寻宝（Sound Hunt）',
        summary: '无需复杂教具，在客厅就能轻松复习当周学到的英语发音。',
        keyTakeaways: [
          '每晚只选 1 个目标音（例如 /b/ 或 /m/）。',
          '请孩子找出 3 件以此音开头的安全物品放进小篮子。',
          '用温暖短句一起庆祝：“I found a bear, a book, and a ball!”',
        ],
        homeAction: '在客厅角落准备一只小布篮，每周睡前玩 3 次声音寻宝。',
      },
    ],
  },
  ja: {
    title: 'インスピレーション · フォニックス＆モンテッソーリ',
    subtitle: 'ご家庭で毎日5分から実践できる英語学習のヒントとやさしい伴走ガイド',
    categories: {
      all: 'すべて',
      phonics: 'フォニックス',
      montessori: 'モンテッソーリ',
      parenting: '親子の関わり',
      'home-activity': 'お家あそび',
    },
    takeawaysHeading: '保護者さまへのポイント',
    homeActionHeading: 'お家で5分チャレンジ',
    ctaToCurriculum: 'カリキュラム工程表を見る',
    ctaToTrial: '1対1 体験・相談を申し込む',
    tiktokEyebrow: '毎日のショート動画 · TikTok',
    tiktokTitle: 'TikTok @kaylaphonics をフォロー',
    tiktokDesc: 'フォニックスの発音コツやブレンディング実践、お家モンテッソーリ遊びを短い動画でご紹介しています。',
    tiktokCta: 'TikTok @kaylaphonics を見る',
    articles: [
      {
        id: 'phonics-vs-memorizing',
        category: 'phonics',
        readTime: '約3分',
        ageTag: '4 – 7歳',
        title: '丸暗記より「音」から始めるフォニックスが自力読みを育てる理由',
        summary:
          '単語を絵のように丸暗記するのではなく音のルールを身につけることで、初めての単語も自信を持って読めるようになります。',
        keyTakeaways: [
          'アルファベットの名前（A, B, C）より先に純粋な「音（/æ/, /s/, /t/）」に親しみます。',
          '組み合わせやすい音（s–a–t–p–i–n）から始めるため、早い段階で「読めた！」を実感できます。',
          '急がせず穏やかに繰り返すことで、自然な流暢さが育ちます。',
        ],
        homeAction: '付箋3枚に c・a・t を書き、離して並べたあと少しずつ近づけながら音をつなげてみましょう。',
      },
      {
        id: 'montessori-prepared-hands',
        category: 'montessori',
        readTime: '約3分',
        ageTag: '9ヶ月 – 6歳',
        title: '手が触れたものを心は覚える：バイリンガル・モンテッソーリ教具の役割',
        summary:
          '幼い子どもは画面を見るだけでなく、実際に手で触れて分類する体験を通して言葉を深く吸収します。',
        keyTakeaways: [
          '1つのトレイに1つのねらいだけを置くことで、刺激過多を防ぎ集中を助けます。',
          '砂文字板や音のバスケットは視覚・聴覚・触覚を同時につなぎます。',
          'Kaylaの手作り教具20種以上は、目にやさしい色合いと発達段階に合わせて作られています。',
        ],
        homeAction: '家の中の小物を4つトレイに乗せ、2つの最初の音に分ける遊びをしてみましょう。',
      },
      {
        id: 'gentle-1on1-shy-kids',
        category: 'parenting',
        readTime: '約2分',
        ageTag: '3 – 9歳',
        title: '恥ずかしがり屋のお子さまへ：比べず待つ1対1レッスンの安心感',
        summary:
          '声に出す前にじっくり観察する時間を必要とするお子さまには、急かされない1対1の空間が最適です。',
        keyTakeaways: [
          '英語を聞くだけの「サイレントピリオド（沈黙期）」は自然な吸収ステップです。',
          '正誤よりも「集中していた姿勢」や「やってみた気持ち」を言葉にして褒めます。',
          'お子さまの好きなキャラクターを使ったAI絵本が自然な発話を引き出します。',
        ],
        homeAction: '「これ英語で何て言うの？」の代わりに「今日 /s/ の音にすごく集中して聞けていたね！」と伝えてみてください。',
      },
      {
        id: 'five-minute-sound-hunt',
        category: 'home-activity',
        readTime: 'お家活動',
        ageTag: '3 – 6歳',
        title: '寝る前5分のお楽しみ：リビングで「音の宝探し（Sound Hunt）」',
        summary: '特別な準備なしで、お休み前の親子の時間に楽しく英語の音を復習できる遊びです。',
        keyTakeaways: [
          'その日の音は1つだけ決めます（例：/b/ または /m/）。',
          'その音で始まる安全なアイテムを3つ、小さなバスケットに集めます。',
          '「I found a bear, a book, and a ball!」と短いフレーズで一緒に喜びます。',
        ],
        homeAction: '絵本の前の週3回、小さな布バスケットを持って5分間の宝探しを楽しんでみてください。',
      },
    ],
  },
};
