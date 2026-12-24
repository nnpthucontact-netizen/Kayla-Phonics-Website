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
  orgIntro?: string;
  orgPrestige?: string;
  roleDetail?: string;
}

export interface ArriCredentialItem {
  period: string;
  title: string;
  description: string;
  orgIntro?: string;
  orgPrestige?: string;
  roleDetail?: string;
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
  koreaClassLabel: string;
  koreaClassSchedule: string;
  koreaClassTuition: string;
  contactNote: string;
}

export const ARRI_PROFILE: Record<LangCode, ArriProfileContent> = {
  vi: {
    fullName: 'Arri 4 skills for kids',
    roleLine: 'English Kids Tutor · 4 kỹ năng (Trọng tâm Nghe – Nói) · ENFJ',
    greeting:
      '“Chào ba mẹ và các bé! Mình là Arri (ENFJ) — nhấp một ngụm trà Genmaicha ấm nhé! Từ tháng 7/2026 đến nay mình đồng hành cùng các bé với vai trò English Kids Tutor, dạy trọn vẹn cả 4 kỹ năng (ưu tiên Nghe – Nói tự nhiên). Rất vui được đồng hành cùng bé!”',
    metaLine: 'English: C1 (Good User) · Vietnamese: Bản ngữ · SV Năm 2 ĐH Quốc Tế – ĐHQG TP.HCM (GPA 3.4/4.0)',
    bio: 'Arri 4 skills for kids là sinh viên ngành Quản trị Kinh doanh (ĐH Quốc Tế – ĐHQG TP.HCM) yêu thích kết nối, trò chuyện và xây dựng các hoạt động học tương tác sinh động cho trẻ nhỏ. Với tinh thần ENFJ ấm áp và giàu động lực, Arri luôn lắng nghe nhịp độ riêng của từng bé để giúp bé tự tin nghe – nói tiếng Anh và phát triển đều cả 4 kỹ năng.',
    stats: [
      { value: '3 bé', label: 'Học sinh đã dạy' },
      { value: '07/2026', label: 'English Kids Tutor' },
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
        howItHelps: 'Giàu ý tưởng kể chuyện, trò chơi tương tác và hoạt động sáng tạo giúp bé nhớ bài tự nhiên.',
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
        role: 'English Kids Tutor · Gia sư 1:1 (4 kỹ năng · 3 học sinh)',
        orgIntro: 'Lớp kèm 1:1 tiếng Anh cá nhân hóa dành cho trẻ mầm non & tiểu học (học sinh trường quốc tế / expat).',
        orgPrestige: 'Đã đồng hành trực tiếp cùng 3 bé với chương trình cá nhân hóa theo năng lực & mục tiêu từng gia đình.',
        roleDetail:
          'Dạy đầy đủ 4 kỹ năng (Nghe – Nói – Đọc – Viết), trọng tâm Nghe & Nói tự nhiên; biên soạn giáo án riêng, lồng ghép trò chơi tương tác và báo cáo tiến độ định kỳ cùng phụ huynh.',
        summary: 'Gia sư 1:1 đủ 4 kỹ năng, trọng tâm Nghe – Nói tự nhiên.',
      },
      {
        id: 'arri-aiesec',
        period: 'Hiện tại',
        place: 'AIESEC in Vietnam',
        role: 'Thành viên Ban Sales (Sales Member)',
        orgIntro: 'Tổ chức thanh niên phi lợi nhuận quốc tế lớn nhất thế giới do sinh viên điều hành, phát triển năng lực lãnh đạo và kết nối trao đổi toàn cầu.',
        orgPrestige: 'Có mặt tại hơn 100 quốc gia và vùng lãnh thổ với mạng lưới hàng chục nghìn thành viên & đối tác doanh nghiệp quốc tế.',
        roleDetail:
          'Thành viên Ban Sales — trực tiếp tìm kiếm, tiếp cận, đàm phán và duy trì mối quan hệ đối tác / nhà tài trợ phục vụ các dự án thanh niên & chương trình giáo dục của tổ chức.',
        summary: 'Thành viên Ban Sales của tổ chức thanh niên quốc tế AIESEC.',
      },
      {
        id: 'arri-ztudy',
        period: '05/2026 – nay',
        place: 'Dự án “Ztudy With U2”',
        role: 'Đồng sáng lập & Trưởng dự án',
        orgIntro: 'Cộng đồng học tập tập trung theo phương pháp Pomodoro trực tuyến (“Vườn ươm sự tập trung”).',
        orgPrestige: 'Thu hút và duy trì gần 70 thành viên trẻ học tập chủ động mỗi tuần cùng nhau.',
        roleDetail:
          'Đồng sáng lập, thiết lập quy trình điều phối, trực tiếp dẫn dắt các phiên học nhóm và xây dựng nội dung gắn kết cộng đồng.',
        summary: 'Đồng sáng lập & trưởng dự án cộng đồng học tập ~70 thành viên.',
      },
      {
        id: 'arri-ats',
        period: 'Part-time',
        place: 'ATS · Avenue to Success (Triển lãm Du học)',
        role: 'Hỗ trợ gian hàng & Phiên dịch tiếng Anh',
        orgIntro: 'Đơn vị tư vấn du học quốc tế uy tín, kết nối học sinh Việt Nam với hàng trăm trường đại học hàng đầu thế giới.',
        orgPrestige: 'Quy tụ nhiều đại diện trường quốc tế từ Úc, Anh, Mỹ, Canada... trong các kỳ triển lãm quy mô lớn.',
        roleDetail:
          'Hỗ trợ đón tiếp, giải đáp thông tin du học ban đầu và phiên dịch tiếng Anh trực tiếp giữa đối tác quốc tế với phụ huynh & học sinh.',
        summary: 'Phiên dịch tiếng Anh trực tiếp & hỗ trợ điều phối triển lãm du học ATS.',
      },
    ],
    credentials: [
      {
        period: '09/2025 – 09/2029',
        title: 'Trường Đại học Quốc Tế – ĐHQG TP.HCM (HCM-IU)',
        orgIntro: 'Trường đại học công lập đầu tiên tại Việt Nam giảng dạy 100% bằng tiếng Anh trực thuộc Đại học Quốc gia TP.HCM.',
        orgPrestige: 'Top đầu cả nước về môi trường học thuật quốc tế & chuẩn kiểm định AUN-QA, ABET.',
        roleDetail: 'Sinh viên năm 2 ngành Quản trị Kinh doanh · GPA: 3.4 / 4.0 · Tiếng Anh C1 (Good User), tiếng Việt bản ngữ.',
        description: 'Sinh viên năm 2 QTKD · GPA 3.4/4.0 · Tiếng Anh C1.',
      },
      {
        period: '2025 – 2026',
        title: 'Học bổng Khuyến khích & Danh hiệu Sinh viên 5 Tốt cấp Khoa (HCM-IU)',
        orgIntro: 'Hệ thống ghi nhận thành tích học thuật và rèn luyện toàn diện uy tín dành cho sinh viên trường ĐH Quốc Tế – ĐHQG TP.HCM.',
        orgPrestige: 'Xét chọn khắt khe trên cả 5 tiêu chí: Đạo đức tốt, Học tập tốt, Thể lực tốt, Tình nguyện tốt và Hội nhập tốt.',
        roleDetail: 'Đạt Học bổng Khuyến khích Học tập loại Khá năm nhất & Danh hiệu Sinh viên 5 Tốt cấp Khoa (2025–2026).',
        description: 'Học bổng loại Khá năm nhất & Sinh viên 5 Tốt cấp Khoa.',
      },
      {
        period: '10/2025 – nay',
        title: 'Đoàn – Hội Khoa Quản trị Kinh doanh · ĐH Quốc Tế (IU)',
        orgIntro: 'Tổ chức thanh niên – sinh viên chính thức của Khoa Quản trị Kinh doanh, Trường ĐH Quốc Tế – ĐHQG TP.HCM.',
        orgPrestige: 'Tổ chức các sự kiện học thuật, kỹ năng & thiện nguyện lớn của Khoa với nguồn quỹ ~30 triệu VNĐ và 7 đối tác tài trợ doanh nghiệp.',
        roleDetail: 'Phó Chủ tịch & Phụ trách Tài trợ (Vice President & Sponsorship Executive) — điều phối đội ngũ 50 thành viên tổ chức 7 workshop/sự kiện và dẫn dắt chiến dịch “Xuân Tình Nguyện” (20 thành viên).',
        description: 'Phó Chủ tịch & Phụ trách Tài trợ — điều phối 50 thành viên.',
      },
      {
        period: 'Chứng chỉ AI',
        title: 'Coursera · Google AI Professional Program',
        orgIntro: 'Nền tảng học tập trực tuyến toàn cầu Coursera hợp tác trực tiếp với Google.',
        orgPrestige: 'Chương trình đào tạo AI ứng dụng chuẩn quốc tế được công nhận rộng rãi trong giáo dục & doanh nghiệp.',
        roleDetail: 'Hoàn thành chương trình Google AI Professional Program, ứng dụng công cụ AI thông minh để sáng tạo bài học và học liệu sinh động cho trẻ.',
        description: 'Chứng chỉ Google AI Professional Program trên Coursera.',
      },
      {
        period: '2023',
        title: 'Microsoft Office Specialist (MOS 2023 · Excel & Word)',
        orgIntro: 'Chứng chỉ tin học văn phòng quốc tế do Microsoft chính thức cấp phép và xác nhận toàn cầu.',
        orgPrestige: 'Chuẩn đánh giá kỹ năng số uy tín hàng đầu thế giới do Certiport tổ chức.',
        roleDetail: 'Đạt chứng nhận quốc tế MOS 2023 ở hai môn Excel & Word, hỗ trợ soạn giáo án, theo dõi tiến độ học viên khoa học.',
        description: 'Chứng chỉ quốc tế Microsoft Excel & Word 2023.',
      },
      {
        period: '08/2023 – 12/2025',
        title: 'WECO Environmental Club',
        orgIntro: 'Câu lạc bộ môi trường và phát triển bền vững năng động của học sinh.',
        orgPrestige: 'Tổ chức nhiều chiến dịch cộng đồng về giảm rác thải nhựa và nâng cao nhận thức sống xanh.',
        roleDetail: 'Phó ban Truyền thông & Trưởng nội dung (Vice Head of Media & Content Lead) — lên ý tưởng, viết nội dung truyền thông và trực tiếp tham gia dọn dẹp cộng đồng.',
        description: 'Phó ban Truyền thông & Nội dung · CLB Môi trường WECO.',
      },
    ],
    contactEmailLabel: 'Gửi Email',
    tuitionLabel: 'Học phí lớp cùng cô Arri',
    tuitionValue: '190.000đ / giờ',
    capacityLabel: 'Giới hạn sĩ số',
    capacityValue: 'Tối đa 3 bé / tháng',
    koreaClassLabel: 'Online cho bé tại Hàn Quốc (4 kỹ năng · trái múi giờ)',
    koreaClassSchedule: 'Thứ Sáu & Chủ Nhật · 06:00 – 09:00 sáng (giờ VN · 08:00 – 11:00 KST)',
    koreaClassTuition: '150.000đ / giờ',
    contactNote: 'Liên hệ trực tiếp Zalo hoặc KakaoTalk để trao đổi lịch học và giữ suất cho bé nhé!',
  },
  en: {
    fullName: 'Arri 4 skills for kids',
    roleLine: 'English Kids Tutor · 4 Skills (Listening & Speaking Focus) · ENFJ',
    greeting:
      '“Hi parents and little learners! I’m Arri (ENFJ) — sip some warm Genmaicha tea with me! Since July 2026 I’ve taught as an English Kids Tutor covering all 4 English skills with a strong focus on natural Listening & Speaking. So excited to meet your family!”',
    metaLine: 'English: C1 (Good User) · Vietnamese: Native · Year-2 Student, International University – VNU-HCM (GPA 3.4/4.0)',
    bio: 'Arri 4 skills for kids is a Business Administration student at International University (VNU-HCM) who loves connecting with children, storytelling, and designing interactive lessons. With warm ENFJ energy, she listens to every child’s unique pace to build confident Listening & Speaking alongside balanced 4-skill growth.',
    stats: [
      { value: '3 kids', label: 'Learners taught' },
      { value: 'Jul 2026', label: 'English Kids Tutor' },
      { value: '4 skills', label: 'Listening & Speaking' },
      { value: 'C1', label: 'English level' },
    ],
    mbtiHeading: 'MBTI Personality · ENFJ',
    mbtiSub: 'The Protagonist — Warm, empathetic, energetic & well-organized',
    mbtiBadgeLabel: 'Self-reported',
    mbtiNote:
      'ENFJ energy fills every lesson with encouragement: a safe space for shy speakers to open up, joyful games that build natural reflexes, and clear check-ins with parents.',
    mbtiTraits: [
      { code: 'E', primary: 'Extraverted (E)', opposite: 'Introverted (I)', pct: 78, accent: '#5E9E6E', howItHelps: 'Warm, lively presence that makes children eager to communicate.' },
      { code: 'N', primary: 'Intuitive (N)', opposite: 'Observant (S)', pct: 76, accent: '#C66B5B', howItHelps: 'Rich storytelling and interactive activity ideas so words stick naturally.' },
      { code: 'F', primary: 'Feeling (F)', opposite: 'Thinking (T)', pct: 84, accent: '#D07A8E', howItHelps: 'Deeply empathetic and patient when guiding shy young learners.' },
      { code: 'J', primary: 'Judging (J)', opposite: 'Perceiving (P)', pct: 72, accent: '#4F7DB8', howItHelps: 'Carefully prepares every lesson plan and shares consistent parent updates.' },
    ],
    interestsLabel: 'Favorite Things',
    interestsValue: 'Genmaicha tea · Singing · Drawing · Journaling · Blogging · Sustainability',
    journey: [
      {
        id: 'arri-tutor',
        period: 'Jul 2026 – Present',
        place: 'International & Expat Elementary Students',
        role: 'English Kids Tutor · 1:1 (4 Skills · 3 Learners)',
        orgIntro: 'Personalized 1:1 English tutoring for preschool and primary international / expat learners.',
        orgPrestige: 'Trusted by 3 families with tailored four-skill learning plans.',
        roleDetail: 'Covers all 4 skills (Listening, Speaking, Reading & Writing) focusing on natural Listening & Speaking, paired with interactive games and parent progress updates.',
        summary: '1:1 English Kids Tutor covering all 4 skills.',
      },
      {
        id: 'arri-aiesec',
        period: 'Present',
        place: 'AIESEC in Vietnam',
        role: 'Sales Team Member',
        orgIntro: 'The world’s largest youth-run, non-profit leadership and global exchange organization.',
        orgPrestige: 'Active in 100+ countries and territories with a vast global network of partners and young leaders.',
        roleDetail: 'Sales Member — builds corporate partnerships, handles outreach and sponsor relations to support youth leadership and education initiatives.',
        summary: 'Sales Team Member at global youth organization AIESEC.',
      },
      {
        id: 'arri-ztudy',
        period: 'May 2026 – Present',
        place: '“Ztudy With U2” Project',
        role: 'Co-founder & Project Lead',
        orgIntro: 'An online Pomodoro-based study community encouraging deep focus and mutual accountability.',
        orgPrestige: 'Grew organically to nearly 70 active young learners.',
        roleDetail: 'Co-founded the community, designed session workflows, hosted live focus sessions, and led outreach.',
        summary: 'Co-founded a Pomodoro study community of ~70 active learners.',
      },
      {
        id: 'arri-ats',
        period: 'Part-time',
        place: 'ATS · Avenue to Success Study Abroad Exhibition',
        role: 'Booth Supporter & English Interpreter',
        orgIntro: 'A reputable international education consultancy linking Vietnamese students with global universities.',
        orgPrestige: 'Hosts major study-abroad fairs bringing together university representatives from Australia, the UK, the US, and Canada.',
        roleDetail: 'Assisted visitors with study-abroad inquiries and delivered real-time English interpretation between international partners and families.',
        summary: 'Real-time English interpretation and event coordination.',
      },
    ],
    credentials: [
      {
        period: 'Sep 2025 – Sep 2029',
        title: 'International University – VNU-HCM (HCM-IU)',
        orgIntro: 'Vietnam’s first public university teaching 100% in English under Vietnam National University – HCMC.',
        orgPrestige: 'Recognized nationally and internationally under AUN-QA & ABET quality standards.',
        roleDetail: 'Year-2 Business Administration student · GPA 3.4/4.0 · English C1 (Good User), Native Vietnamese.',
        description: 'Year-2 Business Administration · GPA 3.4/4.0.',
      },
      {
        period: '2025 – 2026',
        title: 'Academic Encouragement Scholarship & “Five-Merits Student” (HCM-IU)',
        orgIntro: 'Prestigious university honors recognizing balanced academic excellence and community leadership.',
        orgPrestige: 'Awarded strictly across 5 pillars: Ethics, Academics, Fitness, Volunteering, and Global Integration.',
        roleDetail: 'Received Freshman Academic Encouragement Scholarship (Good Tier) and Faculty-level Five-Merits Student title.',
        description: 'Scholarship & Faculty-level Five-Merits Student Title.',
      },
      {
        period: 'Oct 2025 – Present',
        title: 'School of Business Youth Union · HCM-IU',
        orgIntro: 'The official student leadership and community body of the School of Business at International University.',
        orgPrestige: 'Leads 7+ academic workshops, the “Xuân Tình Nguyện” campaign (~30M VND budget), and 7 corporate sponsorships.',
        roleDetail: 'Vice President & Sponsorship Executive — leads a 50-member team and drives B2B sponsorship outreach.',
        description: 'Vice President & Sponsorship Executive (50-member team).',
      },
      {
        period: 'AI Certificate',
        title: 'Coursera · Google AI Professional Program',
        orgIntro: 'Leading global online learning platform Coursera in partnership with Google.',
        orgPrestige: 'Internationally recognized applied AI credential.',
        roleDetail: 'Completed the Google AI Professional Program to design engaging, modern visual learning materials for kids.',
        description: 'Google AI Professional Program on Coursera.',
      },
      {
        period: '2023',
        title: 'Microsoft Office Specialist (MOS 2023 · Excel & Word)',
        orgIntro: 'Official global digital-skills certification issued by Microsoft.',
        orgPrestige: 'World-standard competency credential administered via Certiport.',
        roleDetail: 'Certified in Excel & Word 2023 for clear lesson planning and learner progress tracking.',
        description: 'MOS 2023 Certification (Excel & Word).',
      },
      {
        period: 'Aug 2023 – Dec 2025',
        title: 'WECO Environmental Club',
        orgIntro: 'A student-led environmental and sustainability awareness club.',
        orgPrestige: 'Organizes local clean-ups and plastic-reduction community campaigns.',
        roleDetail: 'Vice Head of Media & Content Lead — drove copywriting, campaign ideas, and eco-action outreach.',
        description: 'Vice Head of Media & Content Lead.',
      },
    ],
    contactEmailLabel: 'Email',
    tuitionLabel: "Arri's Tuition Rate",
    tuitionValue: '190,000 VND / hour',
    capacityLabel: 'Monthly Capacity',
    capacityValue: 'Max 3 students / month',
    koreaClassLabel: 'Online 4-Skills Class · Korea Time Zone',
    koreaClassSchedule: 'Fri & Sun · 06:00 – 09:00 AM (VN time · 08:00 – 11:00 AM KST)',
    koreaClassTuition: '150,000 VND / hour',
    contactNote: 'Message directly on Zalo or KakaoTalk to check availability and reserve your child’s spot!',
  },
  ko: {
    fullName: 'Arri 4 skills for kids',
    roleLine: 'English Kids Tutor · 4가지 영역 (듣기·말하기 중심) · ENFJ',
    greeting:
      '“안녕하세요! ENFJ 성향의 Arri입니다. 따뜻한 겐마이차(현미녹차) 한 잔과 함께하세요! 2026년 7월부터 English Kids Tutor로서 자연스러운 듣기·말하기를 중심으로 4가지 영역을 모두 지도하고 있습니다.”',
    metaLine: 'English: C1 (Good User) · 베트남어 모국어 · 호치민 국립대 국제대학(IU) 2학년 (GPA 3.4/4.0)',
    bio: 'Arri 4 skills for kids는 호치민 국립대 국제대학(HCM-IU) 경영학과 재학생으로 아이들과의 따뜻한 소통과 창의적인 놀이형 수업을 사랑합니다.',
    stats: [
      { value: '3명', label: '지도 학생' },
      { value: '2026.07', label: 'English Kids Tutor' },
      { value: '4영역', label: '듣기·말하기 중심' },
      { value: 'C1', label: '영어 실력' },
    ],
    mbtiHeading: 'MBTI 성격 유형 · ENFJ',
    mbtiSub: '정의로운 사회운동가 — 따뜻함, 공감력, 활기, 체계적 준비',
    mbtiBadgeLabel: '본인 소개',
    mbtiNote: '격려가 넘치는 ENFJ 스타일로 아이가 편안하게 말문을 열 수 있는 안전한 수업 환경을 만듭니다.',
    mbtiTraits: [
      { code: 'E', primary: '외향형 (E)', opposite: '내향형 (I)', pct: 78, accent: '#5E9E6E', howItHelps: '밝고 친근한 분위기로 아이의 말하기 자신감을 높여줍니다.' },
      { code: 'N', primary: '직관형 (N)', opposite: '감각형 (S)', pct: 76, accent: '#C66B5B', howItHelps: '스토리와 창의 활동으로 어휘가 자연스럽게 기억되도록 돕습니다.' },
      { code: 'F', primary: '감정형 (F)', opposite: '사고형 (T)', pct: 84, accent: '#D07A8E', howItHelps: '수줍은 아이의 마음을 세심하게 살피며 인내심 있게 격려합니다.' },
      { code: 'J', primary: '판단형 (J)', opposite: '인식형 (P)', pct: 72, accent: '#4F7DB8', howItHelps: '꼼꼼한 수업 준비와 꾸준한 학부모 피드백을 제공합니다.' },
    ],
    interestsLabel: '관심사',
    interestsValue: '겐마이차 · 노래 · 그림 · 다이어리 꾸미기 · 블로그 · 지속가능성',
    journey: [
      {
        id: 'arri-tutor',
        period: '2026.07 – 현재',
        place: '국제학교 및 외국인 초등학생',
        role: 'English Kids Tutor · 1:1 (4영역 · 3명)',
        orgIntro: '유아 및 초등학생 대상 맞춤형 1:1 영어 수업입니다.',
        orgPrestige: '현재까지 3명의 학생과 가족별 맞춤 목표로 수업 진행.',
        roleDetail: '듣기·말하기를 중심으로 읽기·쓰기까지 4가지 영역을 균형 있게 지도하며, 정기적인 성장 피드백을 공유합니다.',
        summary: '4영역 1:1 English Kids Tutor.',
      },
      {
        id: 'arri-aiesec',
        period: '현재',
        place: 'AIESEC in Vietnam',
        role: 'Sales팀 멤버 (Sales Member)',
        orgIntro: '세계 최대 규모의 학생 주도 비영리 국제 리더십·교류 단체입니다.',
        orgPrestige: '100개 이상의 국가 및 지역에서 글로벌 기업 파트너십과 청년 리더십 프로그램을 운영합니다.',
        roleDetail: 'Sales팀 멤버로 기업 파트너 발굴, 후원 제안 및 협력을 담당하고 있습니다.',
        summary: '국제 청년 단체 AIESEC Sales팀 멤버.',
      },
      {
        id: 'arri-ztudy',
        period: '2026.05 – 현재',
        place: '“Ztudy With U2” 프로젝트',
        role: '공동 창립자 & 프로젝트 리더',
        orgIntro: '온라인 뽀모도로 집중 스터디 커뮤니티입니다.',
        orgPrestige: '약 70명의 적극적인 학습자가 함께 성장하는 커뮤니티.',
        roleDetail: '운영 체계 설계, 라이브 스터디 진행 및 홍보를 총괄합니다.',
        summary: '약 70명 규모의 스터디 커뮤니티 공동 창립.',
      },
      {
        id: 'arri-ats',
        period: '파트타임',
        place: 'ATS 유학 박람회 (Avenue to Success)',
        role: '부스 지원 & 영어 통역',
        orgIntro: '해외 명문 대학들과 학생을 연결하는 글로벌 유학 컨설팅 기관입니다.',
        orgPrestige: '호주·영국·미국·캐나다 등 다수 대학이 참여하는 대규모 박람회 개최.',
        roleDetail: '방문객 상담 지원 및 해외 대학 담당자–학부모 간 실시간 영어 통역을 담당했습니다.',
        summary: 'ATS 유학 박람회 실시간 영어 통역.',
      },
    ],
    credentials: [
      {
        period: '2025.09 – 2029.09',
        title: '호치민 국립대 국제대학 (HCM-IU)',
        orgIntro: '베트남 최초로 모든 강의를 100% 영어로 진행하는 국립 명문 대학입니다.',
        orgPrestige: 'AUN-QA, ABET 국제 인증을 받은 글로벌 교육 환경.',
        roleDetail: '경영학과 2학년 · GPA 3.4/4.0 · 영어 C1.',
        description: '경영학과 2학년 · GPA 3.4/4.0 · 영어 C1.',
      },
      {
        period: '2025 – 2026',
        title: '성적 장학금 & 학부 우수 학생상(Five-Merits Student)',
        orgIntro: '학업과 봉사, 글로벌 역량을 겸비한 학생에게 수여하는 권위 있는 상입니다.',
        orgPrestige: '도덕·학업·체력·봉사·국제교류 5개 기준을 모두 충족한 학생 선정.',
        roleDetail: '1학년 성적 우수 장학금 및 학부 Five-Merits Student 수상.',
        description: '성적 장학금 & Five-Merits Student 수상.',
      },
      {
        period: '2025.10 – 현재',
        title: '국제대학(IU) 경영학부 학생회 · 청년단',
        orgIntro: 'HCM-IU 경영학부를 대표하는 공식 학생 자치·행사 조직입니다.',
        orgPrestige: '7회 이상의 학술 워크숍, 3천만 동 규모 봉사 캠페인, 7개 기업 후원 유치.',
        roleDetail: '부회장 겸 후원 담당으로 50명 규모의 팀을 이끌고 있습니다.',
        description: '부회장 & 후원 총괄 (50명 팀 운영).',
      },
      {
        period: 'AI 자격',
        title: 'Coursera · Google AI Professional Program',
        orgIntro: '글로벌 온라인 교육 플랫폼 Coursera와 Google의 공식 AI 과정입니다.',
        orgPrestige: '실무 AI 활용 역량을 인증하는 국제 프로그램.',
        roleDetail: '수료 완료 — 아이 눈높이에 맞는 창의적 시각 학습 자료 제작에 활용합니다.',
        description: 'Coursera Google AI 과정 수료.',
      },
      {
        period: '2023',
        title: 'Microsoft Office Specialist (MOS 2023)',
        orgIntro: 'Microsoft가 공식 인증하는 국제 오피스 활용 자격증입니다.',
        orgPrestige: '전 세계적으로 통용되는 디지털 역량 표준.',
        roleDetail: 'Excel & Word 2023 취득.',
        description: 'MOS 2023 (Excel & Word).',
      },
      {
        period: '2023.08 – 2025.12',
        title: 'WECO 환경 동아리',
        orgIntro: '지속가능성과 환경 보호를 실천하는 학생 동아리입니다.',
        orgPrestige: '플라스틱 저감 및 지역사회 환경 정화 캠페인 전개.',
        roleDetail: '홍보부 차장 & 콘텐츠 리더.',
        description: '홍보부 차장 & 콘텐츠 리더.',
      },
    ],
    contactEmailLabel: '이메일 보내기',
    tuitionLabel: 'Arri 튜터 수업료',
    tuitionValue: '190,000 VND / 시간',
    capacityLabel: '월 정원 제한',
    capacityValue: '월 최대 3명',
    koreaClassLabel: '한국 시차 맞춤 온라인 4영역 수업',
    koreaClassSchedule: '금·일요일 · 오전 08:00 – 11:00 KST (베트남 시간 06:00 – 09:00)',
    koreaClassTuition: '150,000 VND / 시간',
    contactNote: 'Zalo 또는 KakaoTalk으로 직접 연락해 일정과 자리를 확인해 주세요!',
  },
  zh: {
    fullName: 'Arri 4 skills for kids',
    roleLine: 'English Kids Tutor · 听说读写四技能（听说为主）· ENFJ',
    greeting:
      '“家长和宝贝们好呀！我是 ENFJ 性格的 Arri，请喝一杯温暖的玄米茶（Genmaicha）吧！从 2026 年 7 月起，我作为 English Kids Tutor 教授听说读写四项技能，重点培养自然的听说表达！”',
    metaLine: 'English: C1 (Good User) · 越南语母语 · 胡志明市国家大学国际大学（HCM-IU）大二（GPA 3.4/4.0）',
    bio: 'Arri 4 skills for kids 是国际大学（HCM-IU）工商管理大二学生，擅长用温暖鼓励与互动故事激发孩子对英语的兴趣，均衡培养听说读写四项能力。',
    stats: [
      { value: '3 位', label: '已带学员' },
      { value: '2026.07', label: 'English Kids Tutor' },
      { value: '4 技能', label: '听说为主' },
      { value: 'C1', label: '英语水平' },
    ],
    mbtiHeading: 'MBTI 性格 · ENFJ',
    mbtiSub: '主人公 — 温暖、同理心强、热情且有条理',
    mbtiBadgeLabel: '自我介绍',
    mbtiNote: '以 ENFJ 充满鼓励的方式陪伴孩子，营造安全宽松的开口环境，并定期与家长同步学习进度。',
    mbtiTraits: [
      { code: 'E', primary: '外向 (E)', opposite: '内向 (I)', pct: 78, accent: '#5E9E6E', howItHelps: '活泼开朗，让孩子轻松乐于开口交流。' },
      { code: 'N', primary: '直觉 (N)', opposite: '实感 (S)', pct: 76, accent: '#C66B5B', howItHelps: '擅长讲故事与创意互动活动，帮助自然记忆。' },
      { code: 'F', primary: '情感 (F)', opposite: '理性 (T)', pct: 84, accent: '#D07A8E', howItHelps: '细心体贴孩子情绪，耐心鼓励害羞的孩子。' },
      { code: 'J', primary: '判断 (J)', opposite: '感知 (P)', pct: 72, accent: '#4F7DB8', howItHelps: '认真备课并坚持向家长反馈学习进展。' },
    ],
    interestsLabel: '兴趣爱好',
    interestsValue: '玄米茶 · 唱歌 · 绘画 · 手账装饰 · 写博客 · 可持续发展',
    journey: [
      {
        id: 'arri-tutor',
        period: '2026.07 – 至今',
        place: '国际学校 / 外籍小学生',
        role: 'English Kids Tutor · 1对1（4技能 · 3位学员）',
        orgIntro: '面向幼儿与小学生的个性化 1对1 英语教学。',
        orgPrestige: '已为 3 个家庭提供定制化的四技能学习方案。',
        roleDetail: '全面覆盖听说读写，重点培养自然听说表达，搭配互动游戏与定期家长反馈。',
        summary: '1对1 English Kids Tutor（四技能）。',
      },
      {
        id: 'arri-aiesec',
        period: '目前',
        place: 'AIESEC in Vietnam',
        role: 'Sales 部门成员（Sales Member）',
        orgIntro: '全球最大的由青年主导的非营利国际领导力与交流组织。',
        orgPrestige: '遍布全球 100 多个国家和地区，拥有广泛的企业合作与青年领导力网络。',
        roleDetail: '担任 Sales 部门成员，负责拓展合作企业、沟通赞助资源以支持青年项目。',
        summary: 'AIESEC 国际青年组织 Sales 部门成员。',
      },
      {
        id: 'arri-ztudy',
        period: '2026.05 – 至今',
        place: '“Ztudy With U2” 项目',
        role: '联合创始人 & 项目负责人',
        orgIntro: '线上番茄钟专注自习社群。',
        orgPrestige: '吸引近 70 位活跃学习者共同打卡成长。',
        roleDetail: '共同创立社群，设计学习流程并主持线上共学。',
        summary: '近 70 人学习社群联合创始人。',
      },
      {
        id: 'arri-ats',
        period: '兼职',
        place: 'ATS 国际教育展（Avenue to Success）',
        role: '展位协助 & 英语口译',
        orgIntro: '知名国际留学机构，连接越南学生与全球名校。',
        orgPrestige: '定期举办大型教育展，汇聚澳、英、美、加等国高校代表。',
        roleDetail: '提供现场咨询协助及外方校代与家长之间的实时英语口译。',
        summary: 'ATS 教育展实时英语口译与协助。',
      },
    ],
    credentials: [
      {
        period: '2025.09 – 2029.09',
        title: '胡志明市国家大学国际大学（HCM-IU）',
        orgIntro: '越南首所全英文授课的公立研究型大学，隶属胡志明市国家大学。',
        orgPrestige: '获 AUN-QA 与 ABET 国际质量认证。',
        roleDetail: '工商管理大二 · GPA 3.4/4.0 · 英语 C1。',
        description: '工商管理大二 · GPA 3.4/4.0 · 英语 C1。',
      },
      {
        period: '2025 – 2026',
        title: '学业鼓励奖学金 & 院级“五好学生”',
        orgIntro: '表彰学业与综合素质俱佳学生的校级荣誉体系。',
        orgPrestige: '综合品德、学业、体育、志愿、国际融合五大维度评选。',
        roleDetail: '荣获大一学业鼓励奖学金（良好）及院级“五好学生”称号。',
        description: '奖学金与院级“五好学生”。',
      },
      {
        period: '2025.10 – 至今',
        title: '国际大学（IU）商学院团委与学生会',
        orgIntro: '商学院官方学生组织。',
        orgPrestige: '统筹 7 场学术工作坊、约 3000 万越南盾公益活动与 7 家企业赞助。',
        roleDetail: '副主席兼赞助主管，协调 50 人团队。',
        description: '副主席兼赞助主管（50 人团队）。',
      },
      {
        period: 'AI 证书',
        title: 'Coursera · Google AI Professional Program',
        orgIntro: '全球知名在线学习平台 Coursera 联合 Google 推出的专业课程。',
        orgPrestige: '国际认可的 AI 应用能力证书。',
        roleDetail: '完成课程，用于设计更生动直观的少儿教学素材。',
        description: 'Coursera Google AI 专业课程证书。',
      },
      {
        period: '2023',
        title: 'Microsoft Office Specialist（MOS 2023）',
        orgIntro: '微软官方认证的全球通用办公技能证书。',
        orgPrestige: '由 Certiport 组织的国际权威数字技能考核。',
        roleDetail: '通过 Excel 与 Word 2023 认证。',
        description: 'MOS 2023（Excel、Word）。',
      },
      {
        period: '2023.08 – 2025.12',
        title: 'WECO 环保社团',
        orgIntro: '关注环保与可持续发展的学生社团。',
        orgPrestige: '长期开展减塑与社区清洁公益行动。',
        roleDetail: '宣传部副部长 & 内容负责人。',
        description: '宣传部副部长 & 内容负责人。',
      },
    ],
    contactEmailLabel: '发送邮件',
    tuitionLabel: 'Arri 老师学费',
    tuitionValue: '190,000 越南盾 / 小时',
    capacityLabel: '每月限额',
    capacityValue: '每月最多 3 名学员',
    koreaClassLabel: '韩国时差线上 4 技能班',
    koreaClassSchedule: '周五 & 周日 · 越南时间 06:00 – 09:00（韩国时间 08:00 – 11:00）',
    koreaClassTuition: '150,000 越南盾 / 小时',
    contactNote: '请通过 Zalo 或 KakaoTalk 直接联系老师了解空余时间并预留名额！',
  },
  ja: {
    fullName: 'Arri 4 skills for kids',
    roleLine: 'English Kids Tutor · 4技能（リスニング・スピーキング重視）· ENFJ',
    greeting:
      '“こんにちは！ENFJタイプの Arri です。温かい玄米茶（Genmaicha）をどうぞ！2026年7月より English Kids Tutor として、自然なリスニング・スピーキングを中心に4技能すべてを丁寧に指導しています。”',
    metaLine: 'English: C1 (Good User) · ベトナム語母語 · ホーチミン国家大学国際大学（HCM-IU）2年（GPA 3.4/4.0）',
    bio: 'Arri 4 skills for kids は国際大学（HCM-IU）経営学部の学生。温かい ENFJ の性格で、お子さま一人ひとりのペースに寄り添いながら楽しく4技能を伸ばします。',
    stats: [
      { value: '3名', label: '指導経験' },
      { value: '2026.07', label: 'English Kids Tutor' },
      { value: '4技能', label: '聴く・話す重視' },
      { value: 'C1', label: '英語力' },
    ],
    mbtiHeading: 'MBTI 性格タイプ · ENFJ',
    mbtiSub: '主人公 — 温かさ・共感力・明るさ・計画性',
    mbtiBadgeLabel: '自己紹介',
    mbtiNote: '前向きな声かけで安心できる教室をつくり、保護者さまへも丁寧に成長をご共有します。',
    mbtiTraits: [
      { code: 'E', primary: '外向型 (E)', opposite: '内向型 (I)', pct: 78, accent: '#5E9E6E', howItHelps: '明るく親しみやすく、話す楽しさを自然に引き出します。' },
      { code: 'N', primary: '直感型 (N)', opposite: '感覚型 (S)', pct: 76, accent: '#C66B5B', howItHelps: '物語や工夫ある活動で無理なく語彙を定着させます。' },
      { code: 'F', primary: '感情型 (F)', opposite: '思考型 (T)', pct: 84, accent: '#D07A8E', howItHelps: 'お子さまの気持ちに寄り添い、根気強く励まします。' },
      { code: 'J', primary: '判断型 (J)', opposite: '知覚型 (P)', pct: 72, accent: '#4F7DB8', howItHelps: '丁寧なレッスン準備と保護者さまへの定期報告を行います。' },
    ],
    interestsLabel: '趣味',
    interestsValue: '玄米茶 · 歌 · 絵 · ジャーナルデコ · ブログ · サステナビリティ',
    journey: [
      {
        id: 'arri-tutor',
        period: '2026.07 – 現在',
        place: 'インターナショナル校・駐在員の小学生',
        role: 'English Kids Tutor · 1対1（4技能・3名）',
        orgIntro: '幼児・小学生向けの個別カスタマイズ英語レッスンです。',
        orgPrestige: '現在まで3名のお子さまを担当し、ご家庭ごとの目標に合わせて指導。',
        roleDetail: '自然なリスニング・スピーキングを中心に4技能すべてをバランスよく伸ばします。',
        summary: '4技能対応の1対1 English Kids Tutor。',
      },
      {
        id: 'arri-aiesec',
        period: '現在',
        place: 'AIESEC in Vietnam',
        role: 'Salesチーム メンバー（Sales Member）',
        orgIntro: '学生が運営する世界最大級の非営利国際リーダーシップ・交換プログラム団体です。',
        orgPrestige: '100以上の国と地域に展開し、幅広い企業パートナー網を持っています。',
        roleDetail: 'Salesチームにて企業連携・スポンサー開拓および関係構築を担当。',
        summary: '国際青年団体 AIESEC の Sales チーム所属。',
      },
      {
        id: 'arri-ztudy',
        period: '2026.05 – 現在',
        place: '「Ztudy With U2」プロジェクト',
        role: '共同創設者 & プロジェクトリード',
        orgIntro: 'オンラインのポモドーロ集中学習コミュニティです。',
        orgPrestige: '約70名のアクティブな学習者が参加。',
        roleDetail: 'コミュニティの企画・運営および進行を担当。',
        summary: '約70名規模の学習コミュニティを共同創設。',
      },
      {
        id: 'arri-ats',
        period: 'パートタイム',
        place: 'ATS 留学フェア（Avenue to Success）',
        role: 'ブースサポート & 英語通訳',
        orgIntro: 'ベトナムの学生と世界の大学をつなぐ留学支援機関です。',
        orgPrestige: '豪・英・米・加などの大学が集う大規模フェアを開催。',
        roleDetail: '海外担当者・ご家庭間のリアルタイム英語通訳および運営補助を担当。',
        summary: 'ATS 留学フェアでの英語通訳・運営補助。',
      },
    ],
    credentials: [
      {
        period: '2025.09 – 2029.09',
        title: 'ホーチミン国家大学国際大学（HCM-IU）',
        orgIntro: '全授業を100%英語で行うベトナム初の国立大学です。',
        orgPrestige: 'AUN-QA・ABET 国際認証取得。',
        roleDetail: '経営学部2年 · GPA 3.4/4.0 · 英語C1。',
        description: '経営学部2年 · GPA 3.4/4.0 · 英語C1。',
      },
      {
        period: '2025 – 2026',
        title: '奨学金 & 学部優秀学生賞（Five-Merits Student）',
        orgIntro: '学業と課外活動の両面で優れた学生を表彰する制度です。',
        orgPrestige: '倫理・学業・体力・奉仕・国際交流の5分野で厳格に評価。',
        roleDetail: '1年次奨学金（良好）および学部 Five-Merits Student 受賞。',
        description: '奨学金 & Five-Merits Student 受賞。',
      },
      {
        period: '2025.10 – 現在',
        title: '国際大学（IU）経営学部 青年連合・学生会',
        orgIntro: '経営学部の公式学生組織です。',
        orgPrestige: '7回以上のワークショップ、約3000万ドン規模のボランティア企画、企業7社の協賛を実現。',
        roleDetail: '副会長兼協賛担当として50名チームを統括。',
        description: '副会長 & 協賛担当（50名チーム）。',
      },
      {
        period: 'AI資格',
        title: 'Coursera · Google AI Professional Program',
        orgIntro: 'Coursera と Google による公式 AI プログラムです。',
        orgPrestige: '国際的に認められた実践的 AI スキル認定。',
        roleDetail: '修了済み。子どもにわかりやすい視覚教材制作に活用しています。',
        description: 'Coursera Google AI プログラム修了。',
      },
      {
        period: '2023',
        title: 'Microsoft Office Specialist（MOS 2023）',
        orgIntro: 'Microsoft 公認の国際オフィススキル資格です。',
        orgPrestige: '世界共通のデジタル活用基準。',
        roleDetail: 'Excel & Word 2023 を取得。',
        description: 'MOS 2023（Excel・Word）。',
      },
      {
        period: '2023.08 – 2025.12',
        title: 'WECO 環境クラブ',
        orgIntro: '環境保護とサステナビリティに取り組む学生団体です。',
        orgPrestige: 'プラスチック削減や地域清掃活動を推進。',
        roleDetail: '広報副リーダー & コンテンツ担当。',
        description: '広報副リーダー & コンテンツ担当。',
      },
    ],
    contactEmailLabel: 'メールを送る',
    tuitionLabel: 'Arri先生の授業料',
    tuitionValue: '190,000 VND / 時間',
    capacityLabel: '月間定員',
    capacityValue: '月最大3名まで',
    koreaClassLabel: '韓国時差対応 オンライン4技能クラス',
    koreaClassSchedule: '金・日曜 · ベトナム時間 06:00 – 09:00（韓国時間 08:00 – 11:00）',
    koreaClassTuition: '150,000 VND / 時間',
    contactNote: '空き状況やご予約は Zalo・KakaoTalk から直接ご連絡ください！',
  },
};

export const ARRI_CONTACT = {
  email: 'arringuyentran@gmail.com',
  zaloUrl: 'https://zalo.me/84783470309',
  kakaoId: 'ArriNguyen_0739',
} as const;
