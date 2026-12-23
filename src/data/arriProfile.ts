import type { LangCode } from './translations';

export interface ArriMbtiTrait {
  code: string;
  primary: string;
  opposite: string;
  pct: number;
  accent: string;
  howItHelps: string;
}

export interface ArriJourneyItem {
  id: string;
  period: string;
  place: string;
  role: string;
  summary: string;
}

export interface ArriCredentialItem {
  period: string;
  title: string;
  description: string;
}

export interface ArriProfileContent {
  fullName: string;
  roleLine: string;
  greeting: string;
  metaLine: string;
  bio: string;
  stats: Array<{ value: string; label: string }>;
  mbtiHeading: string;
  mbtiSub: string;
  mbtiBadgeLabel: string;
  mbtiNote: string;
  mbtiTraits: ArriMbtiTrait[];
  interestsLabel: string;
  interestsValue: string;
  journey: ArriJourneyItem[];
  credentials: ArriCredentialItem[];
  contactEmailLabel: string;
  tuitionLabel: string;
  tuitionValue: string;
  capacityLabel: string;
  capacityValue: string;
  contactNote: string;
}

export const ARRI_PROFILE: Record<LangCode, ArriProfileContent> = {
  vi: {
    fullName: 'Arri',
    roleLine: 'Play-Tutor · 4 kỹ năng (Trọng tâm Nghe – Nói) · ENFJ',
    greeting:
      '“Chào ba mẹ và các bé! Mình là Arri (ENFJ) — nhấp một ngụm trà Genmaicha ấm nhé! Từ tháng 7/2026 đến nay mình định hướng là Play-Tutor nhưng dạy trọn vẹn cả 4 kỹ năng (ưu tiên Nghe – Nói tự nhiên). Rất vui được đồng hành cùng bé!”',
    metaLine: 'English: C1 (Good User) · Vietnamese: Bản ngữ · SV Năm 2 ĐH Quốc Tế – ĐHQG TP.HCM (GPA 3.4/4.0)',
    bio: 'Là sinh viên ngành Quản trị Kinh doanh (ĐH Quốc Tế – ĐHQG TP.HCM) yêu thích kết nối, trò chuyện và sáng tạo trò chơi học tập. Với tinh thần ENFJ ấm áp và giàu động lực, Arri luôn lắng nghe nhịp độ riêng của từng bé, kết hợp trò chơi tương tác sinh động cùng giáo án cá nhân hóa để giúp bé tự tin nghe – nói tiếng Anh và phát triển đều cả 4 kỹ năng.',
    stats: [
      { value: '3 bé', label: 'Học sinh đã dạy' },
      { value: '07/2026', label: 'Bắt đầu Play-Tutor' },
      { value: '4 kỹ năng', label: 'Trọng tâm Nghe – Nói' },
      { value: 'C1', label: 'Trình độ tiếng Anh' },
    ],
    mbtiHeading: 'Tính cách MBTI · ENFJ',
    mbtiSub: 'Người Truyền Cảm Hứng — Ấm áp, thấu cảm, sôi nổi & có tổ chức',
    mbtiBadgeLabel: 'Hồ sơ tự chia sẻ',
    mbtiNote:
      'Phong cách ENFJ giúp lớp học của Arri luôn ngập tràn sự khích lệ: tạo không gian an toàn để bé mạnh dạn mở lời, biến trò chơi thành bài học phản xạ tự nhiên nhưng vẫn theo sát tiến bộ từng buổi cùng ba mẹ.',
    mbtiTraits: [
      {
        code: 'E',
        primary: 'Hướng ngoại (E)',
        opposite: 'Hướng nội (I)',
        pct: 78,
        accent: '#5E9E6E',
        howItHelps: 'Hoạt bát, cởi mở, dễ tạo không khí vui vẻ để bé hào hứng giao tiếp.',
      },
      {
        code: 'N',
        primary: 'Trực giác (N)',
        opposite: 'Thực tế (S)',
        pct: 76,
        accent: '#C66B5B',
        howItHelps: 'Giàu ý tưởng trò chơi, kể chuyện và hoạt động sáng tạo giúp bé nhớ bài tự nhiên.',
      },
      {
        code: 'F',
        primary: 'Cảm xúc (F)',
        opposite: 'Lý trí (T)',
        pct: 84,
        accent: '#D07A8E',
        howItHelps: 'Thấu hiểu cảm xúc và tâm lý trẻ nhỏ, kiên nhẫn khích lệ khi bé còn rụt rè.',
      },
      {
        code: 'J',
        primary: 'Nguyên tắc (J)',
        opposite: 'Linh hoạt (P)',
        pct: 72,
        accent: '#4F7DB8',
        howItHelps: 'Chuẩn bị giáo án kỹ lưỡng và cập nhật tiến độ đều đặn cho phụ huynh.',
      },
    ],
    interestsLabel: 'Sở thích cá nhân',
    interestsValue: 'Trà Genmaicha · Ca hát · Vẽ · Trang trí sổ Journal · Viết blog · Phát triển bền vững',
    journey: [
      {
        id: 'arri-tutor',
        period: '07/2026 – nay',
        place: 'Học sinh Tiểu học Quốc tế / Nước ngoài (Expat)',
        role: 'Play-Tutor & Gia sư 1:1 (4 kỹ năng · 3 học sinh)',
        summary:
          'Định hướng Play-Tutor nhưng dạy đầy đủ 4 kỹ năng (Nghe – Nói – Đọc – Viết), trong đó trọng tâm là Nghe & Nói tự nhiên. Thiết kế giáo án riêng theo nhịp từng bé, lồng ghép trò chơi tương tác và trao đổi tiến độ thường xuyên với gia đình. Đã nhận dạy 3 học sinh đến nay.',
      },
      {
        id: 'arri-ztudy',
        period: '05/2026 – nay',
        place: 'Dự án “Ztudy With U2”',
        role: 'Đồng sáng lập & Trưởng dự án',
        summary:
          'Xây dựng và dẫn dắt cộng đồng học tập Pomodoro trực tuyến với gần 70 thành viên học tích cực, điều phối hoạt động nhóm và giữ nhịp học bền vững.',
      },
      {
        id: 'arri-ats',
        period: 'Part-time',
        place: 'Triển lãm Du học ATS',
        role: 'Hỗ trợ gian hàng & Phiên dịch tiếng Anh',
        summary:
          'Phiên dịch tiếng Anh trực tiếp giữa đối tác quốc tế và khách tham dự, giải đáp thông tin du học và hỗ trợ điều phối sự kiện mượt mà.',
      },
    ],
    credentials: [
      {
        period: '09/2025 – 09/2029',
        title: 'Cử nhân Quản trị Kinh doanh · ĐH Quốc Tế – ĐHQG TP.HCM',
        description: 'Sinh viên năm 2 · GPA: 3.4 / 4.0 · Tiếng Anh C1 (Good User), tiếng Việt bản ngữ.',
      },
      {
        period: '2025 – 2026',
        title: 'Học bổng Khuyến khích Học tập & Danh hiệu Sinh viên 5 Tốt cấp Khoa',
        description:
          'Đạt học bổng loại Khá năm nhất và danh hiệu “Sinh viên 5 tốt” nhờ thành tích học tập tốt cùng hoạt động ngoại khóa nổi bật.',
      },
      {
        period: '10/2025 – nay',
        title: 'Phó Chủ tịch & Phụ trách Tài trợ · Đoàn Khoa Kinh doanh (IU)',
        description:
          'Điều phối đội ngũ 50 thành viên tổ chức 7 workshop/sự kiện học thuật, dẫn dắt chiến dịch tình nguyện “Xuân Tình Nguyện” (20 thành viên) và kết nối tài trợ với 7 đối tác doanh nghiệp.',
      },
      {
        period: '2023 – nay',
        title: 'Chứng chỉ & Hoạt động cộng đồng',
        description:
          'MOS 2023 (Excel, Word) · Google AI Professional Program (Coursera) · Cựu Phó ban Truyền thông CLB Môi trường WECO (2023–2025).',
      },
    ],
    contactEmailLabel: 'Gửi Email',
    tuitionLabel: 'Học phí lớp cùng cô Arri',
    tuitionValue: '190.000đ / giờ',
    capacityLabel: 'Giới hạn sĩ số',
    capacityValue: 'Tối đa 3 bé / tháng',
    contactNote: 'Liên hệ trực tiếp Zalo để trao đổi lịch học và giữ suất cho bé nhé!',
  },
  en: {
    fullName: 'Arri',
    roleLine: 'Play-Tutor · 4 Skills (Listening & Speaking Focus) · ENFJ',
    greeting:
      '“Hi parents and little learners! I’m Arri (ENFJ) — sip some warm Genmaicha tea with me! Since July 2026 I’ve focused on being a Play-Tutor covering all 4 English skills with a strong focus on natural Listening & Speaking. So excited to meet your family!”',
    metaLine: 'English: C1 (Good User) · Native Vietnamese · Year-2 Student, International University – VNU HCM (GPA 3.4/4.0)',
    bio: 'A warm, energetic Business Administration undergraduate at International University – VNU HCM who loves connecting with children, designing interactive games, and tailoring lessons to each learner’s pace. With classic ENFJ empathy and structure, Arri builds a safe, encouraging space where kids speak naturally and grow across all 4 skills.',
    stats: [
      { value: '3 kids', label: 'Learners taught' },
      { value: 'Jul 2026', label: 'Play-Tutor since' },
      { value: '4 skills', label: 'L & S focus' },
      { value: 'C1', label: 'English level' },
    ],
    mbtiHeading: 'MBTI Personality · ENFJ',
    mbtiSub: 'The Protagonist — Warm, empathetic, motivating & well-organized',
    mbtiBadgeLabel: 'Self-reported',
    mbtiNote:
      'ENFJ energy shines in every class: warm encouragement that helps shy learners speak up, joyful game-based practice, and organized progress check-ins with parents.',
    mbtiTraits: [
      {
        code: 'E',
        primary: 'Extraverted (E)',
        opposite: 'Introverted (I)',
        pct: 78,
        accent: '#5E9E6E',
        howItHelps: 'Brings bright, approachable energy that gets young learners talking happily.',
      },
      {
        code: 'N',
        primary: 'Intuitive (N)',
        opposite: 'Observant (S)',
        pct: 76,
        accent: '#C66B5B',
        howItHelps: 'Sparks creative games, stories, and memorable real-life contexts.',
      },
      {
        code: 'F',
        primary: 'Feeling (F)',
        opposite: 'Thinking (T)',
        pct: 84,
        accent: '#D07A8E',
        howItHelps: 'Deeply empathetic and patient with every child’s emotions and pace.',
      },
      {
        code: 'J',
        primary: 'Judging (J)',
        opposite: 'Perceiving (P)',
        pct: 72,
        accent: '#4F7DB8',
        howItHelps: 'Plans structured sessions and keeps parents consistently updated.',
      },
    ],
    interestsLabel: 'Interests',
    interestsValue: 'Genmaicha tea · Singing · Drawing · Journal decoration · Blogging · Sustainability',
    journey: [
      {
        id: 'arri-tutor',
        period: 'Jul 2026 – Present',
        place: 'Foreign / Expat Elementary Students',
        role: 'Play-Tutor & 1:1 Tutor (4 Skills · 3 Learners)',
        summary:
          'Play-Tutor approach covering all 4 skills (Listening, Speaking, Reading & Writing) with primary focus on natural Listening & Speaking. Prepares tailored lesson plans, engaging games, and regular progress check-ins with families. Taught 3 learners to date.',
      },
      {
        id: 'arri-ztudy',
        period: 'May 2026 – Present',
        place: '“Ztudy With U2” Project',
        role: 'Co-founder & Project Lead',
        summary:
          'Built and coordinated a Pomodoro study community growing to nearly 70 active learners with consistent session hosting and encouragement.',
      },
      {
        id: 'arri-ats',
        period: 'Part-time',
        place: 'ATS Study Abroad Exhibition',
        role: 'Booth Supporter & English Interpreter',
        summary:
          'Delivered real-time English interpretation between international partners and visitors while keeping event inquiries smooth.',
      },
    ],
    credentials: [
      {
        period: 'Sep 2025 – Sep 2029',
        title: 'B.A. Business Administration · International University – VNU HCM',
        description: 'Year-2 student · GPA 3.4 / 4.0 · English C1 (Good User), Native Vietnamese.',
      },
      {
        period: '2025 – 2026',
        title: 'Academic Encouragement Scholarship & “Five-merits Student” Title',
        description:
          'Awarded Good Tier Freshman Scholarship and faculty-level “Five-merits Student” recognition.',
      },
      {
        period: 'Oct 2025 – Present',
        title: 'Vice President & Sponsorship Executive · School of Business Youth Union',
        description:
          'Coordinated 50 members across 7 academic events, led the “Xuân Tình Nguyện” volunteer campaign, and secured 7 corporate sponsorships.',
      },
      {
        period: '2023 – Present',
        title: 'Certifications & Community',
        description:
          'MOS 2023 (Excel, Word) · Google AI Professional Program (Coursera) · Former Vice Head of Media, WECO Environmental Club.',
      },
    ],
    contactEmailLabel: 'Email',
    tuitionLabel: 'Tuition with Arri',
    tuitionValue: '190,000 VND / hour',
    capacityLabel: 'Monthly capacity',
    capacityValue: 'Max 3 students / month',
    contactNote: 'Reach out directly on Zalo to check openings and reserve your child’s spot.',
  },
  ko: {
    fullName: 'Arri',
    roleLine: '플레이 튜터 · 4대 영역 (듣기·말하기 중심) · ENFJ',
    greeting:
      '“안녕하세요 어머님, 친구들! 따뜻한 겐마이차(현미녹차) 한 잔과 함께하는 ENFJ 튜터 Arri예요. 2026년 7월부터 놀이형 플레이 튜터로서 듣기·말하기를 중심으로 4대 영역을 함께 지도하고 있어요!”',
    metaLine: '영어 C1 (Good User) · 베트남어 원어민 · 베트남 국립대 국제대학(IU) 2학년 (GPA 3.4/4.0)',
    bio: '아이들과 따뜻하게 소통하고 창의적인 게임을 설계하는 것을 좋아하는 경영학 전공 대학생입니다. ENFJ 특유의 공감 능력과 꼼꼼한 준비력으로 아이의 속도에 맞춘 즐거운 4대 영역 영어 수업을 이끌어 갑니다.',
    stats: [
      { value: '3명', label: '지도 학생' },
      { value: '2026.07', label: '플레이 튜터 시작' },
      { value: '4대 영역', label: '듣기·말하기 중심' },
      { value: 'C1', label: '영어 실력' },
    ],
    mbtiHeading: 'MBTI 성격 유형 · ENFJ',
    mbtiSub: '선도자 · 따뜻함, 공감력, 긍정 에너지와 체계적인 계획성',
    mbtiBadgeLabel: '본인 소개',
    mbtiNote:
      '따뜻한 격려로 수줍은 아이도 편안하게 말문을 열 수 있게 돕고, 즐거운 게임과 꼼꼼한 학부모 피드백으로 성장을 함께 챙깁니다.',
    mbtiTraits: [
      { code: 'E', primary: '외향형 (E)', opposite: '내향형 (I)', pct: 78, accent: '#5E9E6E', howItHelps: '밝은 에너지로 아이가 즐겁게 영어로 말하도록 이끌어 줍니다.' },
      { code: 'N', primary: '직관형 (N)', opposite: '감각형 (S)', pct: 76, accent: '#C66B5B', howItHelps: '창의적인 게임과 이야기로 자연스럽게 표현을 익히게 합니다.' },
      { code: 'F', primary: '감정형 (F)', opposite: '사고형 (T)', pct: 84, accent: '#D07A8E', howItHelps: '아이의 감정과 속도를 세심하게 살피고 인내심 있게 격려합니다.' },
      { code: 'J', primary: '판단형 (J)', opposite: '인식형 (P)', pct: 72, accent: '#4F7DB8', howItHelps: '체계적인 수업 계획과 꾸준한 진도 공유를 실천합니다.' },
    ],
    interestsLabel: '관심사',
    interestsValue: '겐마이차 · 노래 · 그림 · 다이어리 꾸미기 · 블로그 · 지속가능성',
    journey: [
      {
        id: 'arri-tutor',
        period: '2026.07 – 현재',
        place: '외국인/주재원 초등학생',
        role: '플레이 튜터 · 1:1 튜터 (4대 영역 · 3명 지도)',
        summary: '듣기·말하기를 중심으로 4대 영역 전체를 놀이형 맞춤 수업으로 지도하며, 현재까지 3명의 학생과 함께하고 있습니다.',
      },
      {
        id: 'arri-ztudy',
        period: '2026.05 – 현재',
        place: '“Ztudy With U2” 커뮤니티',
        role: '공동 설립자 & 프로젝트 리더',
        summary: '약 70명의 활성 학습자가 참여하는 포모도로 스터디 커뮤니티를 운영했습니다.',
      },
      {
        id: 'arri-ats',
        period: '파트타임',
        place: 'ATS 유학 박람회',
        role: '부스 지원 및 영어 통역',
        summary: '해외 파트너와 방문객 간 실시간 영어 통역 및 안내 업무를 담당했습니다.',
      },
    ],
    credentials: [
      { period: '2025.09 – 2029.09', title: '경영학 학사 재학 · 베트남 국립대 국제대학(IU)', description: '2학년 · GPA 3.4 / 4.0 · 영어 C1.' },
      { period: '2025 – 2026', title: '성적 장학금 및 “5가지 모범 학생(Five-merits)” 수상', description: '우수한 학업 성취와 활발한 교내 활동으로 선정되었습니다.' },
      { period: '2025.10 – 현재', title: '경영대학 학생회 부회장 및 스폰서십 담당', description: '50명 팀과 7개 학술 행사를 조율하고 7개 기업 후원을 유치했습니다.' },
      { period: '2023 – 현재', title: '자격증 및 대외 활동', description: 'MOS 2023 (Excel, Word) · Google AI Professional Program (Coursera) · WECO 환경 동아리 전 미디어 부대표.' },
    ],
    contactEmailLabel: '이메일',
    tuitionLabel: 'Arri 선생님 수업료',
    tuitionValue: '190,000 VND / 시간',
    capacityLabel: '월 정원 제한',
    capacityValue: '월 최대 3명',
    contactNote: 'Zalo로 직접 연락하여 수업 가능 일정을 확인해 주세요.',
  },
  zh: {
    fullName: 'Arri',
    roleLine: '趣味陪伴导师 (Play-Tutor) · 听说读写四技能（听说为主）· ENFJ',
    greeting:
      '“家长和宝贝们好呀！我是 ENFJ 性格的 Arri，请喝一杯温暖的玄米茶（Genmaicha）吧！从 2026 年 7 月起，我以 Play-Tutor 方式教授听说读写四项技能，重点培养自然的听说表达！”',
    metaLine: '英语 C1 (Good User) · 越南语母语 · 胡志明市国际大学 (IU – VNU HCM) 大二 (GPA 3.4/4.0)',
    bio: '温暖开朗的工商管理本科生，热衷于与孩子互动并设计有趣的课堂游戏。凭借 ENFJ 细腻的共情力与条理性，根据每个孩子的节奏定制课程，让孩子在快乐中提升听说读写四项英语能力。',
    stats: [
      { value: '3位', label: '已带学员' },
      { value: '2026.07', label: 'Play-Tutor 起' },
      { value: '四项技能', label: '听说为核心' },
      { value: 'C1', label: '英语水平' },
    ],
    mbtiHeading: 'MBTI 性格 · ENFJ',
    mbtiSub: '主人公 — 温暖热情、善于共情、富有感染力且条理清晰',
    mbtiBadgeLabel: '自我介绍',
    mbtiNote: '用温柔鼓励帮助内向孩子大胆开口，以互动游戏激发兴趣，并定期向家长同步学习进度。',
    mbtiTraits: [
      { code: 'E', primary: '外向 (E)', opposite: '内向 (I)', pct: 78, accent: '#5E9E6E', howItHelps: '营造轻松活泼的课堂氛围，激发孩子开口表达欲。' },
      { code: 'N', primary: '直觉 (N)', opposite: '实感 (S)', pct: 76, accent: '#C66B5B', howItHelps: '擅长设计创意游戏与情境故事，记忆更自然。' },
      { code: 'F', primary: '情感 (F)', opposite: '理性 (T)', pct: 84, accent: '#D07A8E', howItHelps: '细心关注孩子情绪与节奏，耐心鼓励每一步进步。' },
      { code: 'J', primary: '判断 (J)', opposite: '感知 (P)', pct: 72, accent: '#4F7DB8', howItHelps: '备课严谨有序，定期与家长沟通学习反馈。' },
    ],
    interestsLabel: '个人兴趣',
    interestsValue: '玄米茶 · 唱歌 · 绘画 · 手账装饰 · 写博客 · 可持续发展',
    journey: [
      {
        id: 'arri-tutor',
        period: '2026.07 – 至今',
        place: '外籍 / 国际学校小学生',
        role: 'Play-Tutor 1对1 导师（4技能 · 已带 3 位学员）',
        summary: '以趣味陪伴方式教授听说读写四技能，重点强化英语听力与口语自然表达；量身定制教案并定期与家长沟通进度。',
      },
      {
        id: 'arri-ztudy',
        period: '2026.05 – 至今',
        place: '“Ztudy With U2” 学习社群',
        role: '联合创始人 & 项目负责人',
        summary: '打造并运营近 70 位活跃成员的番茄钟共学社群。',
      },
      {
        id: 'arri-ats',
        period: '兼职',
        place: 'ATS 留学展',
        role: '展位支持与英语口译',
        summary: '负责国际合作方与参展访客之间的现场英语口译与咨询引导。',
      },
    ],
    credentials: [
      { period: '2025.09 – 2029.09', title: '工商管理本科 · 越南国家大学国际大学 (IU)', description: '大二在读 · GPA 3.4 / 4.0 · 英语 C1。' },
      { period: '2025 – 2026', title: '学业鼓励奖学金 & 院级“五好学生”称号', description: '因学业与综合素质表现优异获得表彰。' },
      { period: '2025.10 – 至今', title: '商学院青年团副主席 & 赞助负责人', description: '协调 50 人团队举办 7 场学术活动，并成功对接 7 家企业赞助。' },
      { period: '2023 – 至今', title: '证书与社团经历', description: 'MOS 2023 (Excel, Word) · Google AI Professional Program (Coursera) · 前 WECO 环保社媒体副社长。' },
    ],
    contactEmailLabel: '发送邮件',
    tuitionLabel: 'Arri 老师学费',
    tuitionValue: '190,000 越南盾 / 小时',
    capacityLabel: '每月名额上限',
    capacityValue: '每月最多 3 位学员',
    contactNote: '欢迎直接通过 Zalo 联系咨询档期并预留名额。',
  },
  ja: {
    fullName: 'Arri',
    roleLine: 'プレイチューター · 4技能（リスニング＆スピーキング重視）· ENFJ',
    greeting:
      '“こんにちは！ENFJタイプのArriです。温かい玄米茶（Genmaicha）をどうぞ♪ 2026年7月からプレイチューターとして、リスニングとスピーキングを中心に4技能すべてを楽しく教えています！”',
    metaLine: '英語 C1 (Good User) · ベトナム語ネイティブ · ベトナム国家大学国際大学 (IU) 2年生 (GPA 3.4/4.0)',
    bio: '子どもたちと心を通わせ、楽しい学習ゲームを作ることが大好きな経営学部の大学生です。ENFJならではの温かな共感力と丁寧な準備で、お子さまのペースに寄り添いながら4技能をバランスよく育てます。',
    stats: [
      { value: '3名', label: '指導生徒数' },
      { value: '2026.07', label: '指導開始' },
      { value: '4技能', label: '聴く・話す重視' },
      { value: 'C1', label: '英語レベル' },
    ],
    mbtiHeading: 'MBTI 性格タイプ · ENFJ',
    mbtiSub: '主人公 — 温かく共感力があり、明るく計画的',
    mbtiBadgeLabel: '自己紹介',
    mbtiNote:
      'シャイなお子さまも安心して声が出せる温かい雰囲気づくりと、楽しいゲーム、保護者さまへの丁寧な進捗共有を大切にしています。',
    mbtiTraits: [
      { code: 'E', primary: '外向型 (E)', opposite: '内向型 (I)', pct: 78, accent: '#5E9E6E', howItHelps: '明るい雰囲気で「話してみたい！」という気持ちを自然に引き出します。' },
      { code: 'N', primary: '直感型 (N)', opposite: '感覚型 (S)', pct: 76, accent: '#C66B5B', howItHelps: '創造的なゲームや物語を通して楽しく表現が身につきます。' },
      { code: 'F', primary: '感情型 (F)', opposite: '思考型 (T)', pct: 84, accent: '#D07A8E', howItHelps: 'お子さまの気持ちやペースに優しく寄り添い、自信を育てます。' },
      { code: 'J', primary: '判断型 (J)', opposite: '知覚型 (P)', pct: 72, accent: '#4F7DB8', howItHelps: 'レッスン準備が丁寧で、保護者さまへの共有もスムーズです。' },
    ],
    interestsLabel: '好きなこと',
    interestsValue: '玄米茶 · 歌 · イラスト · 手帳デコ · ブログ · サステナビリティ',
    journey: [
      {
        id: 'arri-tutor',
        period: '2026.07 – 現在',
        place: '外国人・駐在家庭の小学生',
        role: 'プレイチューター・1対1講師（4技能・3名指導）',
        summary: '遊びを取り入れながら4技能を指導し、特にリスニングとスピーキングを重視。これまでに3名のお子さまを担当しています。',
      },
      {
        id: 'arri-ztudy',
        period: '2026.05 – 現在',
        place: '「Ztudy With U2」学習コミュニティ',
        role: '共同創設者＆プロジェクトリーダー',
        summary: '約70名が参加するポモドーロ学習コミュニティを企画・運営しています。',
      },
      {
        id: 'arri-ats',
        period: 'パートタイム',
        place: 'ATS 留学フェア',
        role: 'ブースサポート・英語通訳',
        summary: '海外パートナーと来場者の間のリアルタイム英語通訳および案内を担当しました。',
      },
    ],
    credentials: [
      { period: '2025.09 – 2029.09', title: '経営学学士 在学 · ベトナム国家大学国際大学 (IU)', description: '2年生 · GPA 3.4 / 4.0 · 英語 C1。' },
      { period: '2025 – 2026', title: '学業奨励奨学金＆学部「Five-merits Student」受賞', description: '優秀な学業成績と課外活動が評価されました。' },
      { period: '2025.10 – 現在', title: '商学部学生会 副会長・スポンサー担当', description: '50名のチームで7件の学術イベントを運営し、7社の企業協賛を獲得。' },
      { period: '2023 – 現在', title: '資格・課外活動', description: 'MOS 2023 (Excel, Word) · Google AI Professional Program (Coursera) · 元WECO環境クラブ広報副代表。' },
    ],
    contactEmailLabel: 'メール',
    tuitionLabel: 'Arri先生のレッスン料金',
    tuitionValue: '190,000 VND / 時間',
    capacityLabel: '月間受け入れ上限',
    capacityValue: '月最大 3 名まで',
    contactNote: '空き枠の確認・ご予約はZaloからお気軽にご連絡ください。',
  },
};

export const ARRI_CONTACT = {
  email: 'arringuyentran@gmail.com',
  phoneDisplay: '078 347 0309',
  zaloUrl: 'https://zalo.me/84783470309',
};
