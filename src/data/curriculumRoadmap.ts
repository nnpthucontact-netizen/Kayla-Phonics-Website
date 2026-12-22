import type { ValidLangCode } from '../utils/registrationValidation.ts';

export interface CurriculumSampleLesson {
  title: string;
  duration: string;
  targetSoundsOrWords: string[];
  steps: string[];
  parentTip: string;
}

export interface CurriculumStage {
  id:
    | 'phonemic-awareness'
    | 'letter-sound'
    | 'cvc-blending'
    | 'decoding'
    | 'reading-fluency';
  stageNumber: string;
  ageRange: string;
  title: string;
  goal: string;
  milestone: string;
  montessoriActivity: string;
  sampleLesson: CurriculumSampleLesson;
}

export interface CurriculumSectionText {
  tabPlans: string;
  tabRoadmap: string;
  roadmapIntro: string;
  goalLabel: string;
  milestoneLabel: string;
  montessoriLabel: string;
  viewSampleBtn: string;
  hideSampleBtn: string;
  sampleTitlePrefix: string;
  sampleWordsLabel: string;
  sampleStepsLabel: string;
  sampleTipLabel: string;
  stages: CurriculumStage[];
}

export const CURRICULUM_ROADMAP: Record<ValidLangCode, CurriculumSectionText> = {
  vi: {
    tabPlans: '5 Chương trình học',
    tabRoadmap: 'Lộ trình Phonics',
    roadmapIntro:
      'Tiến trình 5 giai đoạn từ nghe – chạm âm thanh đến tự tin đọc sách tranh, kết hợp giáo cụ Montessori và truyện minh họa theo sở thích của bé.',
    goalLabel: 'Mục tiêu giai đoạn',
    milestoneLabel: 'Tiến trình bé đạt được',
    montessoriLabel: 'Hoạt động Montessori',
    viewSampleBtn: 'Xem mẫu bài học',
    hideSampleBtn: 'Thu gọn mẫu bài',
    sampleTitlePrefix: 'Mẫu bài học 1:1',
    sampleWordsLabel: 'Âm / Từ mục tiêu',
    sampleStepsLabel: 'Tiến trình trong buổi học',
    sampleTipLabel: 'Gợi ý đồng hành cùng con',
    stages: [
      {
        id: 'phonemic-awareness',
        stageNumber: '01',
        ageRange: '2.5 – 4.5 tuổi',
        title: 'Nhận thức âm vị (Phonemic Awareness)',
        goal: 'Lắng nghe, phân biệt âm đầu – âm cuối và nhịp điệu tiếng Anh tự nhiên không cần ép nhớ mặt chữ.',
        milestone: 'Bé nghe và nhận ra âm đầu của đồ vật quen thuộc qua trò chơi "I Spy".',
        montessoriActivity:
          'Rổ đồ vật mini (Sound Basket) & Trò chơi lắng nghe chuông gỗ Montessori.',
        sampleLesson: {
          title: 'I Spy âm /s/ và /m/ trong rổ đồ vật',
          duration: '35 – 45 phút',
          targetSoundsOrWords: ['/s/ (sun, sock, spoon)', '/m/ (milk, moon, mat)'],
          steps: [
            'Khởi động 5 phút với bài hát nhẹ nhàng và chạm đồ vật thật trong rổ.',
            'Cô và bé cùng chơi "I Spy something beginning with /s/..." để bé tìm món đồ.',
            'Phân loại 2 khay âm /s/ và /m/ theo nhịp vận động nhẹ, khen ngợi quá trình.',
          ],
          parentTip:
            'Cuối ngày ba mẹ có thể chỉ 2–3 đồ vật quanh nhà và hỏi "Con nghe âm đầu gì nhé?" trong 2 phút.',
        },
      },
      {
        id: 'letter-sound',
        stageNumber: '02',
        ageRange: '3.5 – 5.5 tuổi',
        title: 'Liên kết Chữ cái – Âm (Letter-Sound)',
        goal: 'Gắn âm thanh đã nghe với ký hiệu chữ cái thường qua đa giác quan: nhìn – nghe – chạm.',
        milestone: 'Bé đọc đúng âm (phonics sound, không nhầm tên chữ cái) của 26 chữ cái.',
        montessoriActivity:
          'Bảng chữ cái giấy nhám (Sandpaper Letters) & Khay cát viết nét chữ.',
        sampleLesson: {
          title: 'Chạm chữ giấy nhám s – a – t – p',
          duration: '45 phút',
          targetSoundsOrWords: ['s (/s/)', 'a (/æ/)', 't (/t/)', 'p (/p/)'],
          steps: [
            'Bé dùng 2 ngón tay lướt theo đường chữ nhám s, a, t và phát âm nhẹ theo cô.',
            'Viết lại nét chữ trên khay cát hoặc gạo mịn, kết hợp thẻ hình minh họa.',
            'Ghép thẻ chữ với mô hình đồ vật tương ứng (ant, sun, tiger, pig).',
          ],
          parentTip:
            'Ưu tiên đọc âm (/æ/, /s/, /t/) thay vì tên chữ cái (A, S, T) để bé dễ ghép vần về sau.',
        },
      },
      {
        id: 'cvc-blending',
        stageNumber: '03',
        ageRange: '4.5 – 6.5 tuổi',
        title: 'Ghép âm CVC (CVC Blending)',
        goal: 'Biết trượt âm mượt mà từ phụ âm đầu → nguyên âm ngắn → phụ âm cuối để đọc thành từ có nghĩa.',
        milestone: 'Bé tự ghép và đọc được các từ CVC nguyên âm ngắn (a, e, i, o, u) như cat, pen, pig.',
        montessoriActivity:
          'Bộ chữ cái rời Moveable Alphabet & Thanh trượt ghép âm gỗ.',
        sampleLesson: {
          title: 'Chuyến tàu ghép âm nguyên âm ngắn /æ/',
          duration: '45 – 60 phút',
          targetSoundsOrWords: ['sat', 'pat', 'mat', 'tap', 'cat'],
          steps: [
            'Ôn nhanh 4 âm đơn s, a, t, p bằng trò chơi đập thẻ nhẹ nhàng.',
            'Đẩy 3 khối chữ s – a – t xích lại gần nhau trên thanh gỗ để bé nghe âm nối liền.',
            'Bé tự chọn chữ cái rời xếp thành từ pat, mat và tìm tranh tương ứng.',
          ],
          parentTip:
            'Khi bé đọc chậm c-a-t, ba mẹ hãy gợi ý kéo dài âm trước khi nối âm cuối: caaat.',
        },
      },
      {
        id: 'decoding',
        stageNumber: '04',
        ageRange: '5.5 – 8 tuổi',
        title: 'Giải mã từ & Gia đình vần (Decoding)',
        goal: 'Mở rộng sang phụ âm ghép, âm đôi (sh, ch, th, ee, oo) và nhận diện gia đình từ vần.',
        milestone: 'Bé giải mã được từ mới dài hơn thay vì học vẹt từng từ riêng lẻ.',
        montessoriActivity:
          'Hộp thẻ từ màu xanh lam/lục Montessori (Blue & Green Series Word Boxes).',
        sampleLesson: {
          title: 'Khám phá âm ghép sh /ʃ/ & gia đình vần -ip, -op',
          duration: '60 phút',
          targetSoundsOrWords: ['ship', 'shop', 'fish', 'shell', 'wish'],
          steps: [
            'Kể câu chuyện ngắn về chú cá nhỏ tìm âm /ʃ/ (shhh) trong khu vườn biển.',
            'Ghép thẻ màu phân biệt phụ âm ghép (sh) và phần vần (-ip, -op).',
            'Đọc câu ngắn chứa từ vừa giải mã kết hợp tranh minh họa sinh động của bé.',
          ],
          parentTip:
            'Khuyến khích bé khoanh tròn cụm 2 chữ tạo thành 1 âm (như sh, ch) khi đọc truyện tranh.',
        },
      },
      {
        id: 'reading-fluency',
        stageNumber: '05',
        ageRange: '6 – 10 tuổi',
        title: 'Đọc trôi chảy & Kể chuyện (Reading Fluency)',
        goal: 'Kết hợp đọc câu hoàn chỉnh với ngữ điệu tự nhiên, hiểu nội dung và trả lời câu hỏi song ngữ.',
        milestone: 'Bé tự tin đọc sách tranh ngắn, diễn đạt ý và yêu thích đọc tiếng Anh mỗi tuần.',
        montessoriActivity:
          'Sách tranh phân cấp, thẻ kể chuyện trình tự & Hoạt động Read and Play.',
        sampleLesson: {
          title: 'Đọc truyện Read & Play: "Sam and the Pink Hat"',
          duration: '60 phút',
          targetSoundsOrWords: ['Sam', 'pink', 'hat', 'grass', 'smiles'],
          steps: [
            'Bé đoán nội dung câu chuyện qua 3 bức tranh mở đầu.',
            'Bé tự đọc từng câu ngắn; cô hỗ trợ giải mã nhẹ khi gặp từ dài.',
            'Trò chuyện 1:1 về chi tiết bé thích nhất và vẽ hoặc chọn kết thúc mới.',
          ],
          parentTip:
            'Mỗi tuần chỉ cần đọc lại 1 cuốn truyện bé đã quen để nuôi sự tự tin và tốc độ đọc tự nhiên.',
        },
      },
    ],
  },
  en: {
    tabPlans: '5 Learning Paths',
    tabRoadmap: 'Phonics Roadmap',
    roadmapIntro:
      'A 5-stage progression from gentle listening and tactile sounds to confident early reading with Montessori kits and illustrated Read & Play books.',
    goalLabel: 'Stage Goal',
    milestoneLabel: 'Child Milestone',
    montessoriLabel: 'Montessori Activity',
    viewSampleBtn: 'View Sample Lesson',
    hideSampleBtn: 'Hide Sample',
    sampleTitlePrefix: '1:1 Sample Lesson',
    sampleWordsLabel: 'Target Sounds / Words',
    sampleStepsLabel: 'Lesson Flow',
    sampleTipLabel: 'Home Support Tip',
    stages: [
      {
        id: 'phonemic-awareness',
        stageNumber: '01',
        ageRange: '2.5 – 4.5 yrs',
        title: 'Phonemic Awareness',
        goal: 'Hear beginning/ending sounds and gentle English rhythm naturally before memorizing letters.',
        milestone: 'Child isolates initial sounds of familiar objects during calm "I Spy" play.',
        montessoriActivity: 'Montessori Sound Basket with real miniature objects & listening chimes.',
        sampleLesson: {
          title: 'I Spy /s/ and /m/ Sound Basket',
          duration: '35 – 45 mins',
          targetSoundsOrWords: ['/s/ (sun, sock, spoon)', '/m/ (milk, moon, mat)'],
          steps: [
            '5-minute warm welcome touching familiar objects in the cloth basket.',
            'Calm "I Spy something starting with /s/..." turn-taking game.',
            'Sort items gently into two wooden sound trays with encouraging feedback.',
          ],
          parentTip: 'Try a 2-minute "I Spy" round with household items at dinner time.',
        },
      },
      {
        id: 'letter-sound',
        stageNumber: '02',
        ageRange: '3.5 – 5.5 yrs',
        title: 'Letter-Sound Correspondence',
        goal: 'Connect spoken phonemes to lowercase letter shapes through sight, sound, and touch.',
        milestone: 'Child recognizes and pronounces pure phonics sounds for all 26 letters.',
        montessoriActivity: 'Sandpaper Letters & shallow sand tracing tray.',
        sampleLesson: {
          title: 'Tracing Sandpaper Letters s – a – t – p',
          duration: '45 mins',
          targetSoundsOrWords: ['s (/s/)', 'a (/æ/)', 't (/t/)', 'p (/p/)'],
          steps: [
            'Trace sandpaper letters with two fingers while saying the pure sound softly.',
            'Practice the stroke in a tactile sand tray paired with picture cards.',
            'Match each letter card to real miniature figurines (sun, ant, tiger, pig).',
          ],
          parentTip: 'Focus on the sound (/æ/, /s/) rather than letter names ("ay", "ess") first.',
        },
      },
      {
        id: 'cvc-blending',
        stageNumber: '03',
        ageRange: '4.5 – 6.5 yrs',
        title: 'CVC Blending',
        goal: 'Slide consonant-vowel-consonant sounds together smoothly to read meaningful words.',
        milestone: 'Child blends short-vowel CVC words (cat, pen, pig, hop, sun) independently.',
        montessoriActivity: 'Montessori Moveable Alphabet & wooden blending track.',
        sampleLesson: {
          title: 'Short /æ/ Sound Blending Train',
          duration: '45 – 60 mins',
          targetSoundsOrWords: ['sat', 'pat', 'mat', 'tap', 'cat'],
          steps: [
            'Gentle 5-minute review of s, a, t, p sounds.',
            'Slide wooden letters closer step-by-step on the blending mat to hear them join.',
            'Child builds "pat" and "mat" with Moveable Alphabet tiles and pairs pictures.',
          ],
          parentTip: 'Help stretch the middle vowel gently ("ssaaat") instead of choppy pauses.',
        },
      },
      {
        id: 'decoding',
        stageNumber: '04',
        ageRange: '5.5 – 8 yrs',
        title: 'Decoding & Digraphs',
        goal: 'Expand into blends, digraphs (sh, ch, th, ee, oo), and word families without rote memorization.',
        milestone: 'Child decodes unfamiliar two-sound combinations in short sentences.',
        montessoriActivity: 'Montessori Blue & Green Series phonetic word boxes.',
        sampleLesson: {
          title: 'Exploring /ʃ/ ("sh") & -ip / -op Word Families',
          duration: '60 mins',
          targetSoundsOrWords: ['ship', 'shop', 'fish', 'shell', 'wish'],
          steps: [
            'Short ocean-pond story introducing the quiet "shhh" sound.',
            'Color-coded word tiles separating the digraph from the rime ending.',
            'Read short captions with personalized illustrated story cards.',
          ],
          parentTip: 'Invite your child to spot two letters making one team sound like "sh" in books.',
        },
      },
      {
        id: 'reading-fluency',
        stageNumber: '05',
        ageRange: '6 – 10 yrs',
        title: 'Reading Fluency & Comprehension',
        goal: 'Read short picture books with natural phrasing, expression, and bilingual understanding.',
        milestone: 'Child reads decodable stories smoothly and discusses favorite moments in English.',
        montessoriActivity: 'Decodable picture books, sequence cards & Read and Play storybooks.',
        sampleLesson: {
          title: 'Read & Play Story: "Sam and the Pink Hat"',
          duration: '60 mins',
          targetSoundsOrWords: ['Sam', 'pink', 'hat', 'grass', 'smiles'],
          steps: [
            'Preview 3 storybook frames to predict what happens next.',
            'Child reads short decodable lines aloud at a relaxed pace with gentle cueing.',
            '1:1 chat about favorite scenes and co-create an alternate ending.',
          ],
          parentTip: 'Re-reading one familiar decodable book each week builds joyful fluency.',
        },
      },
    ],
  },
  ko: {
    tabPlans: '5가지 학습 과정',
    tabRoadmap: '파닉스 로드맵',
    roadmapIntro:
      '소리 인지부터 첫 그림책 읽기까지 몬테소리 교구와 Read & Play 스토리북으로 이어지는 5단계 커리큘럼입니다.',
    goalLabel: '단계 목표',
    milestoneLabel: '기대 성장 포인트',
    montessoriLabel: '몬테소리 활동',
    viewSampleBtn: '샘플 수업 보기',
    hideSampleBtn: '샘플 닫기',
    sampleTitlePrefix: '1:1 샘플 레슨',
    sampleWordsLabel: '목표 음가 / 단어',
    sampleStepsLabel: '수업 진행 순서',
    sampleTipLabel: '가정 연계 팁',
    stages: [
      {
        id: 'phonemic-awareness',
        stageNumber: '01',
        ageRange: '2.5 – 4.5세',
        title: '음소 인식 (Phonemic Awareness)',
        goal: '글자를 억지로 외우기 전에 영어의 첫소리와 리듬을 귀로 자연스럽게 구분합니다.',
        milestone: '친숙한 사물의 첫소리를 놀이 속에서 스스로 찾아냅니다.',
        montessoriActivity: '몬테소리 소리 바구니(Sound Basket) 및 실물 소품 탐색.',
        sampleLesson: {
          title: '소리 바구니에서 /s/ · /m/ 찾기',
          duration: '35 – 45분',
          targetSoundsOrWords: ['/s/ (sun, sock)', '/m/ (milk, moon)'],
          steps: [
            '바구니 속 실물 교구를 만지며 가볍게 인사 나누기.',
            '부드러운 "I Spy" 게임으로 같은 첫소리 물건 고르기.',
            '나무 트레이 두 칸에 소리별로 차분히 분류하기.',
          ],
          parentTip: '저녁 시간에 집 안 물건 2~3개로 2분 I Spy 놀이를 해보세요.',
        },
      },
      {
        id: 'letter-sound',
        stageNumber: '02',
        ageRange: '3.5 – 5.5세',
        title: '문자-음가 연결 (Letter-Sound)',
        goal: '시각·청각·촉각을 함께 사용해 소문자의 모양과 순수 음가를 연결합니다.',
        milestone: '알파벳 26개의 파닉스 음가를 정확하게 발음합니다.',
        montessoriActivity: '몬테소리 사포 글자판(Sandpaper Letters) & 모래 트레이 쓰기.',
        sampleLesson: {
          title: '사포 글자 s – a – t – p 만지며 익히기',
          duration: '45분',
          targetSoundsOrWords: ['s (/s/)', 'a (/æ/)', 't (/t/)', 'p (/p/)'],
          steps: [
            '두 손가락으로 사포 글자를 따라 그리며 순수 음가 발음하기.',
            '모래 트레이에 글자를 쓰며 그림 카드와 짝짓기.',
            '미니어처 피규어(sun, ant, tiger, pig)와 글자 매칭하기.',
          ],
          parentTip: '알파벳 이름("에이")보다 소리("/애/")를 먼저 들려주세요.',
        },
      },
      {
        id: 'cvc-blending',
        stageNumber: '03',
        ageRange: '4.5 – 6.5세',
        title: 'CVC 음가 조합 (CVC Blending)',
        goal: '자음-단모음-자음 소리를 부드럽게 이어 하나의 의미 있는 단어로 읽습니다.',
        milestone: 'cat, pen, pig 같은 단모음 CVC 단어를 스스로 조합해 읽습니다.',
        montessoriActivity: '이동식 알파벳(Moveable Alphabet) & 원목 블렌딩 매트.',
        sampleLesson: {
          title: '단모음 /æ/ 기차 블렌딩 놀이',
          duration: '45 – 60분',
          targetSoundsOrWords: ['sat', 'pat', 'mat', 'tap', 'cat'],
          steps: [
            's, a, t, p 음가 가볍게 복습하기.',
            '원목 매트 위에서 글자 타일을 천천히 밀어 붙이며 소리 이어 읽기.',
            '아이가 직접 이동식 알파벳으로 pat, mat 단어를 만들어 보기.',
          ],
          parentTip: '끊어 읽지 않고 중간 모음을 길게 이어 읽도록 격려해 주세요.',
        },
      },
      {
        id: 'decoding',
        stageNumber: '04',
        ageRange: '5.5 – 8세',
        title: '단어 해독 및 이중음자 (Decoding)',
        goal: 'sh, ch, th 등 이중음자와 라임 패턴을 이해해 낯선 단어도 스스로 해독합니다.',
        milestone: '통암기 없이 새로운 조합의 단어와 짧은 문장을 읽어냅니다.',
        montessoriActivity: '몬테소리 블루/그린 시리즈 음운 단어 상자.',
        sampleLesson: {
          title: '/ʃ/ ("sh") 소리와 -ip/-op 패턴 탐험',
          duration: '60분',
          targetSoundsOrWords: ['ship', 'shop', 'fish', 'shell', 'wish'],
          steps: [
            '조용한 바닷속 "shhh" 이야기로 이중음자 개념 익히기.',
            '색상 구분 타일로 이중음자와 어미(-ip, -op) 분리·결합하기.',
            '아이가 좋아하는 캐릭터가 담긴 그림 문장 카드 읽기.',
          ],
          parentTip: '그림책에서 sh처럼 두 글자가 한 소리를 내는 팀을 함께 찾아보세요.',
        },
      },
      {
        id: 'reading-fluency',
        stageNumber: '05',
        ageRange: '6 – 10세',
        title: '유창한 읽기 & 스토리텔링',
        goal: '자연스러운 억양으로 짧은 영어 동화책을 읽고 생각을 영어로 나눕니다.',
        milestone: '디코더블 북을 편안하게 읽고 감상을 질문에 답할 수 있습니다.',
        montessoriActivity: '단계별 그림책, 순서 카드 & Read and Play 동화책.',
        sampleLesson: {
          title: 'Read & Play 스토리: "Sam and the Pink Hat"',
          duration: '60분',
          targetSoundsOrWords: ['Sam', 'pink', 'hat', 'grass', 'smiles'],
          steps: [
            '3컷 그림을 보며 이야기 내용 미리 상상해 보기.',
            '아이가 편안한 속도로 문장을 소리 내어 읽기.',
            '가장 좋았던 장면을 영어로 이야기하고 새 결말 만들기.',
          ],
          parentTip: '익숙한 책을 일주일에 한 번 다시 읽는 것만으로도 유창성이 크게 자랍니다.',
        },
      },
    ],
  },
  zh: {
    tabPlans: '5 条学习路线',
    tabRoadmap: 'Phonics 进阶路线图',
    roadmapIntro:
      '结合蒙台梭利实体教具与 Read & Play 绘本故事，陪伴孩子从辨音启蒙循序渐进迈向自主英文阅读。',
    goalLabel: '阶段目标',
    milestoneLabel: '阶段成长里程碑',
    montessoriLabel: '蒙氏操作活动',
    viewSampleBtn: '查看示例教案',
    hideSampleBtn: '收起示例',
    sampleTitlePrefix: '1对1 示例课',
    sampleWordsLabel: '目标音素 / 词汇',
    sampleStepsLabel: '课堂流程',
    sampleTipLabel: '家庭陪伴建议',
    stages: [
      {
        id: 'phonemic-awareness',
        stageNumber: '01',
        ageRange: '2.5 – 4.5 岁',
        title: '音素意识启蒙 (Phonemic Awareness)',
        goal: '在背字母前先用耳朵温柔聆听英文首尾音与自然语感节奏。',
        milestone: '能在“I Spy”游戏中听辨日常物品的首音。',
        montessoriActivity: '蒙氏声音篮子（Sound Basket）与实物配对。',
        sampleLesson: {
          title: '在声音篮中寻找 /s/ 与 /m/',
          duration: '35 – 45 分钟',
          targetSoundsOrWords: ['/s/ (sun, sock)', '/m/ (milk, moon)'],
          steps: [
            '轻柔触摸篮中实物，在儿歌氛围中暖场。',
            '师生轮流玩“I Spy”猜出以 /s/ 开头的物品。',
            '把实物分别放入两个木托盘，给予温暖鼓励。',
          ],
          parentTip: '晚餐后花 2 分钟用桌边小物和孩子玩一轮“I Spy”找声音。',
        },
      },
      {
        id: 'letter-sound',
        stageNumber: '02',
        ageRange: '3.5 – 5.5 岁',
        title: '音形对应 (Letter-Sound)',
        goal: '通过听觉、视觉与触觉，将自然拼读发音与小写字母形状建立联系。',
        milestone: '能准确读出 26 个字母的自然拼读音（而非仅背字母名）。',
        montessoriActivity: '蒙氏砂纸字母板（Sandpaper Letters）与沙盘描摹。',
        sampleLesson: {
          title: '触摸砂纸字母 s – a – t – p',
          duration: '45 分钟',
          targetSoundsOrWords: ['s (/s/)', 'a (/æ/)', 't (/t/)', 'p (/p/)'],
          steps: [
            '用两指轻抚砂纸字母笔顺，同时轻声发出纯正音素。',
            '在细沙盘中书写形状，并搭配插画卡片记忆。',
            '将字母卡与小模型（sun, ant, tiger, pig）一一配对。',
          ],
          parentTip: '优先带孩子读字母发音（/æ/, /s/），而非只念字母歌名字。',
        },
      },
      {
        id: 'cvc-blending',
        stageNumber: '03',
        ageRange: '4.5 – 6.5 岁',
        title: 'CVC 拼读组合 (CVC Blending)',
        goal: '流畅滑动连接辅音-短元音-辅音，独立拼出有意义的单词。',
        milestone: '能自主拼读 cat, pen, pig, hop 等短元音 CVC 单词。',
        montessoriActivity: '蒙氏可移动字母盒（Moveable Alphabet）与木制滑槽。',
        sampleLesson: {
          title: '短元音 /æ/ 拼读小火车',
          duration: '45 – 60 分钟',
          targetSoundsOrWords: ['sat', 'pat', 'mat', 'tap', 'cat'],
          steps: [
            '用轻快卡片游戏复习 s, a, t, p 发音。',
            '在木板上将 3 个字母缓慢推近，让孩子听见连音效果。',
            '孩子亲手用可移动字母拼出 pat、mat 并匹配图卡。',
          ],
          parentTip: '鼓励孩子把中间元音拉长滑向尾音（如 sssaaat），避免生硬卡顿。',
        },
      },
      {
        id: 'decoding',
        stageNumber: '04',
        ageRange: '5.5 – 8 岁',
        title: '解码拼读与词族 (Decoding)',
        goal: '掌握 sh, ch, th 等字母组合与常见词族，摆脱死记硬背。',
        milestone: '遇到包含常见组合的新词也能自己拆解朗读。',
        montessoriActivity: '蒙氏蓝绿系列拼读词盒（Blue & Green Series）。',
        sampleLesson: {
          title: '探索 /ʃ/ ("sh") 与 -ip / -op 词族',
          duration: '60 分钟',
          targetSoundsOrWords: ['ship', 'shop', 'fish', 'shell', 'wish'],
          steps: [
            '通过海洋小鱼故事引出轻声“shhh”组合概念。',
            '用双色词卡区分双字母组合与词尾韵脚（-ip, -op）。',
            '结合专属插画短句卡阅读并完成趣味找词。',
          ],
          parentTip: '读绘本时邀请孩子一起圈出像 sh 这样“手拉手发一个音”的好朋友。',
        },
      },
      {
        id: 'reading-fluency',
        stageNumber: '05',
        ageRange: '6 – 10 岁',
        title: '流利阅读与双语表达',
        goal: '以自然语调朗读分级绘本，理解故事并自信进行 1对1 交流。',
        milestone: '能够自主朗读短篇英文绘本并分享最喜爱的片段。',
        montessoriActivity: '分级解码绘本、故事排序卡与 Read and Play 绘本。',
        sampleLesson: {
          title: 'Read & Play 绘本：《Sam and the Pink Hat》',
          duration: '60 分钟',
          targetSoundsOrWords: ['Sam', 'pink', 'hat', 'grass', 'smiles'],
          steps: [
            '先观察 3 张故事图预测剧情走向。',
            '孩子按舒适节奏逐句朗读，老师在难点轻声引导。',
            '1对1 聊聊喜欢的情节，一起创作新结局。',
          ],
          parentTip: '每周陪孩子重读一本熟悉的小绘本，是最轻松有效的流畅度训练。',
        },
      },
    ],
  },
  ja: {
    tabPlans: '5つのコース',
    tabRoadmap: 'フォニックス工程表',
    roadmapIntro:
      '音の聞き取りから絵本の一人読みまで、手作りモンテッソーリ教具とRead & Play絵本でやさしく育む5段階ロードマップです。',
    goalLabel: 'この段階の目標',
    milestoneLabel: 'お子さまの成長ステップ',
    montessoriLabel: 'モンテッソーリ活動',
    viewSampleBtn: 'サンプル授業を見る',
    hideSampleBtn: 'サンプルを閉じる',
    sampleTitlePrefix: '1対1 サンプルレッスン',
    sampleWordsLabel: '目標の音・単語',
    sampleStepsLabel: 'レッスンの流れ',
    sampleTipLabel: 'お家でのサポートヒント',
    stages: [
      {
        id: 'phonemic-awareness',
        stageNumber: '01',
        ageRange: '2.5 – 4.5歳',
        title: '音韻認識（Phonemic Awareness）',
        goal: '文字を暗記する前に、英語の最初の音やリズムを耳から楽しく聞き分けます。',
        milestone: '「I Spy」ゲームで身近なものの最初の音に気づけるようになります。',
        montessoriActivity: 'モンテッソーリ音のバスケット（Sound Basket）と実物ミニチュア。',
        sampleLesson: {
          title: '音のバスケットで /s/ と /m/ を探そう',
          duration: '35 – 45分',
          targetSoundsOrWords: ['/s/ (sun, sock)', '/m/ (milk, moon)'],
          steps: [
            'バスケットの中の身近な小物を触りながらリラックスして導入。',
            'やさしい「I Spy」ゲームで /s/ で始まるアイテムを探す。',
            '2つの木製トレイに音ごとに分けて並べる。',
          ],
          parentTip: '食卓の身近なもので2分間の「I Spy」遊びを楽しむだけでも効果的です。',
        },
      },
      {
        id: 'letter-sound',
        stageNumber: '02',
        ageRange: '3.5 – 5.5歳',
        title: '文字と音の結びつけ（Letter-Sound）',
        goal: '視覚・聴覚・触覚を使って、小文字の形とフォニックスの音を結びつけます。',
        milestone: 'アルファベット26文字のフォニックス音を正しく発音できます。',
        montessoriActivity: '砂文字板（Sandpaper Letters）＆ 砂トレイなぞり書き。',
        sampleLesson: {
          title: '砂文字板 s – a – t – p を指でなぞる',
          duration: '45分',
          targetSoundsOrWords: ['s (/s/)', 'a (/æ/)', 't (/t/)', 'p (/p/)'],
          steps: [
            '2本の指で砂文字板をなぞりながら、文字の「音」をやさしく発音。',
            '砂トレイで文字を書き、イラストカードと合わせる。',
            '実物ミニチュア（sun, ant, tiger, pig）と文字カードをマッチング。',
          ],
          parentTip: '文字の名前（エー・ビー）より先に「音（ア・ブ）」を伝えるのがコツです。',
        },
      },
      {
        id: 'cvc-blending',
        stageNumber: '03',
        ageRange: '4.5 – 6.5歳',
        title: 'CVCブレンディング',
        goal: '子音・短母音・子音の音をなめらかにつなげて単語として読めるようになります。',
        milestone: 'cat, pen, pig などの短母音CVC単語を自力でつなげて読めます。',
        montessoriActivity: '移動五十音（Moveable Alphabet）＆ 木製ブレンディングマット。',
        sampleLesson: {
          title: '短母音 /æ/ の音つなぎ列車',
          duration: '45 – 60分',
          targetSoundsOrWords: ['sat', 'pat', 'mat', 'tap', 'cat'],
          steps: [
            's, a, t, p の音をゲーム感覚で軽く復習。',
            '木製マットの上で文字タイルを少しずつ近づけ、音がつながる感覚を体験。',
            '子ども自身が移動文字で pat, mat を並べて絵カードとペアにする。',
          ],
          parentTip: '音をぶつ切りにせず、真ん中の母音を少し伸ばしてつなぐと読みやすくなります。',
        },
      },
      {
        id: 'decoding',
        stageNumber: '04',
        ageRange: '5.5 – 8歳',
        title: 'デコーディング＆二重音字',
        goal: 'sh, ch, th などの二重音字や単語ファミリーを理解し、初見の単語も読み解きます。',
        milestone: '丸暗記に頼らず、2文字で1音になるルールを使って単語を読めます。',
        montessoriActivity: 'モンテッソーリ ブルー＆グリーンシリーズ単語ボックス。',
        sampleLesson: {
          title: '/ʃ/ ("sh") と -ip / -op ファミリーを探検',
          duration: '60分',
          targetSoundsOrWords: ['ship', 'shop', 'fish', 'shell', 'wish'],
          steps: [
            '海の小さなお魚のお話から静かな「shhh」の音を導入。',
            '色分けカードで二重音字と語尾パターン（-ip, -op）を分解して確認。',
            '専用イラスト付きの短い文を読んでみる。',
          ],
          parentTip: '絵本の中で「sh」など2文字で1つの音になるペアを一緒に見つけてみてください。',
        },
      },
      {
        id: 'reading-fluency',
        stageNumber: '05',
        ageRange: '6 – 10歳',
        title: '流暢なリーディング＆お話づくり',
        goal: '自然なイントネーションで短い絵本を読み、内容について1対1でやりとりします。',
        milestone: 'デコーダブル絵本を無理なく読み、英語を読む楽しさを感じられます。',
        montessoriActivity: '段階別デコーダブル絵本・お話並べ替えカード・Read and Play絵本。',
        sampleLesson: {
          title: 'Read & Play絵本："Sam and the Pink Hat"',
          duration: '60分',
          targetSoundsOrWords: ['Sam', 'pink', 'hat', 'grass', 'smiles'],
          steps: [
            '最初の3枚の絵を見ながら、どんなお話かワクワク予想する。',
            'お子さまのペースで声に出して読み、難しい語はやさしくヒントを出す。',
            'お気に入りの場面を話し合い、新しいエンディングを一緒に考える。',
          ],
          parentTip: '週に1冊、慣れた絵本を繰り返し読むことが自然な流暢さにつながります。',
        },
      },
    ],
  },
};
