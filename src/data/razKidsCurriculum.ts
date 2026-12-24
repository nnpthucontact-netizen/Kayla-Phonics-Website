export const GREAT_WRITING_ORDER_URL = 'https://s.shopee.vn/1BOpK5YCUG';
export const NGL_SPARK_URL = 'https://www.eltngl.com/now-on-spark';

export const RAZ_KIDS_ORDER_URL = 'https://s.shopee.vn/6q3C4n4o5R';
export const RAZ_KIDS_OFFICIAL_URL = 'https://www.oxfordowl.co.uk/';

export interface RazKidsLevelSpec {
  id: string;
  levelNumber: number;
  levelCode: string;
  levelName: string;
  subtitle: string;
  coverImageUrl: string;
  ageRange: string;
  wordsPerBook: string;
  lexileRange: string;
  pairedPhonics: string;
  recommendedSessions: number;
  sessionDurationLabel: string;
  accentColorHex: string;
  softTintHex: string;
  prerequisites: string;
  description: string;
  learningObjectives: string[];
  expectedOutcomes: string[];
  sampleStoryTitle: string;
  units: Array<{
    unitNumber: number;
    title: string;
    readFocus: string;
    playFromStory: string;
    vocabTokens: string[];
    sessions: number;
    minutesPerSession: number;
  }>;
}

export const RAZ_KIDS_LEVEL_SPECS: RazKidsLevelSpec[] = [
  {
    id: 'raz-aa',
    levelNumber: 1,
    levelCode: 'Stage 1+',
    levelName: 'Oxford Reading Tree · Stage 1+ (First Words)',
    subtitle: 'Biff, Chip, Kipper & Floppy · Band Pink · Ghép với Oxford Phonics World 1',
    coverImageUrl: '/assets/razkids/level-aa.jpg',
    ageRange: '3.5 – 5 tuổi (ages 3.5–5)',
    wordsPerBook: '20–45 từ/cuốn',
    lexileRange: 'Book Band Pink (ORT 1+)',
    pairedPhonics: 'Oxford Phonics World 1',
    recommendedSessions: 12,
    sessionDurationLabel: '45–60p/buổi',
    accentColorHex: '#3D7A4F',
    softTintHex: '#F0F7F1',
    prerequisites: 'Bé bắt đầu làm quen tiếng Anh & các nhân vật nhà Robinson (Biff, Chip, Kipper, Floppy).',
    description:
      'Những cuốn truyện đầu đời ngắn, lặp mẫu câu tự nhiên quanh Biff, Chip, Kipper & chú cún Floppy. Kế hoạch 1:1 cùng cô Kayla luôn khép lại mỗi câu chuyện bằng phần hỏi – đáp đọc hiểu (Who / What / Where) để bé hiểu sâu ngay từ trang đầu.',
    learningObjectives: [
      'Nhận diện từ vựng hình ảnh & mẫu câu ngắn đầu tiên qua tranh minh họa Oxford Reading Tree.',
      'Rèn thói quen lật trang trái → phải và chỉ tay theo từng chữ khi đọc.',
      'Luôn trả lời 3–4 câu hỏi đọc hiểu sau khi đọc xong mỗi truyện (Ai? Làm gì? Ở đâu?).',
    ],
    expectedOutcomes: [
      'Tự tin đọc và hiểu các câu 2–4 từ cùng cô Kayla.',
      'Hình thành thói quen đọc hiểu chủ động — luôn trả lời câu hỏi sau mỗi câu chuyện.',
    ],
    sampleStoryTitle: 'Who Is It? · Floppy’s Fun',
    units: [
      {
        unitNumber: 1,
        title: 'Who Is It? (Làm quen Biff, Chip, Kipper & Floppy)',
        readFocus: 'Đọc mẫu câu giới thiệu nhân vật và nhận diện tên thành viên gia đình Robinson.',
        playFromStory: 'Hỏi – đáp đọc hiểu sau khi đọc ("Who is this?", "Where is Floppy?") & đóng vai chào hỏi.',
        vocabTokens: ['Biff', 'Chip', 'Kipper', 'Floppy', 'Mum', 'Dad'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 2,
        title: 'The Pancake (Chiếc bánh kếp vui nhộn)',
        readFocus: 'Đọc từ vựng sinh hoạt gia đình và bắt nhịp chuỗi hành động theo tranh.',
        playFromStory: 'Trả lời câu hỏi hiểu tranh sau khi đọc ("Who made the pancake?", "What happened next?").',
        vocabTokens: ['pan', 'mix', 'milk', 'egg', 'flip', 'yum'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 3,
        title: 'Floppy’s Bath (Tắm cho cún Floppy)',
        readFocus: 'Luyện đọc lặp cấu trúc vui và nhận biết biểu cảm nhân vật trong truyện.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu & xếp tranh trình tự Đầu – Giữa – Cuối.',
        vocabTokens: ['bath', 'wet', 'mud', 'soap', 'run', 'clean'],
        sessions: 4,
        minutesPerSession: 45,
      },
    ],
  },
  {
    id: 'raz-a',
    levelNumber: 2,
    levelCode: 'Stage 2',
    levelName: 'Oxford Reading Tree · Stage 2 (Patterned Stories)',
    subtitle: '40–70 từ/cuốn · Band Red · Ghép với Oxford Phonics World 1 – 2',
    coverImageUrl: '/assets/razkids/level-a.jpg',
    ageRange: '4.5 – 6 tuổi (ages 4.5–6)',
    wordsPerBook: '40–70 từ/cuốn',
    lexileRange: 'Book Band Red (ORT 2)',
    pairedPhonics: 'Oxford Phonics World 1 – 2',
    recommendedSessions: 12,
    sessionDurationLabel: '45–60p/buổi',
    accentColorHex: '#4E825B',
    softTintHex: '#F2F8F3',
    prerequisites: 'Nhận biết âm chữ cái cơ bản hoặc đã hoàn thành ORT Stage 1+.',
    description:
      'Câu chuyện ngắn hài hước giàu tính lặp giúp bé nối âm Phonics vào sách thật. Sau MỖI câu chuyện, cô Kayla luôn dành thời gian hỏi – đáp đọc hiểu và gợi ý bé tự diễn đạt lại tình tiết chính.',
    learningObjectives: [
      'Đọc trơn mẫu câu có quy luật kết hợp chỉ tay từng chữ (one-to-one matching).',
      'Xây dựng vốn sight words cơ bản (the, a, is, in, on, said).',
      'Luôn trả lời câu hỏi đọc hiểu sau khi đọc để nắm chắc nội dung & cảm xúc nhân vật.',
    ],
    expectedOutcomes: [
      'Đọc trôi chảy các truyện Stage 2 mà không học vẹt.',
      'Trả lời đúng câu hỏi Who/What/Where/Why đơn giản ngay sau giờ đọc.',
    ],
    sampleStoryTitle: 'The Toy’s Party · New Trainers',
    units: [
      {
        unitNumber: 1,
        title: 'The Toy’s Party (Bữa tiệc của gấu bông)',
        readFocus: 'Đọc câu ngắn có từ chỉ đồ ăn & đồ chơi quen thuộc.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu sau khi đọc & kiểm tra trí nhớ nhân vật tham gia bữa tiệc.',
        vocabTokens: ['party', 'cake', 'teddy', 'doll', 'eat', 'mess'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 2,
        title: 'New Trainers (Đôi giày mới tinh)',
        readFocus: 'Ghép vần CVC & đọc đối thoại ngắn giữa bố mẹ và con.',
        playFromStory: 'Hỏi – đáp đọc hiểu ("Why were the trainers wet?") và đoán xem nhân vật cảm thấy thế nào.',
        vocabTokens: ['shoes', 'new', 'splash', 'mud', 'wash', 'happy'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 3,
        title: 'What a Bad Dog! (Floppy nghịch ngợm)',
        readFocus: 'Luyện ngữ điệu câu cảm thán (!) khi đọc chuyện hài hước.',
        playFromStory: 'Trả lời câu hỏi sau khi đọc & kể lại lỗi tinh nghịch của Floppy bằng 2–3 câu.',
        vocabTokens: ['dog', 'dig', 'hole', 'garden', 'bad', 'good'],
        sessions: 4,
        minutesPerSession: 45,
      },
    ],
  },
  {
    id: 'raz-b',
    levelNumber: 3,
    levelCode: 'Stage 3',
    levelName: 'Oxford Reading Tree · Stage 3 (Familiar Settings)',
    subtitle: '70–110 từ/cuốn · Band Yellow · Ghép với Oxford Phonics World 2 (CVC)',
    coverImageUrl: '/assets/razkids/level-b.jpg',
    ageRange: '5 – 6.5 tuổi (ages 5–6.5)',
    wordsPerBook: '70–110 từ/cuốn',
    lexileRange: 'Book Band Yellow (ORT 3)',
    pairedPhonics: 'Oxford Phonics World 2 (Short Vowels & CVC)',
    recommendedSessions: 12,
    sessionDurationLabel: '45–60p/buổi',
    accentColorHex: '#4379A3',
    softTintHex: '#F0F6FA',
    prerequisites: 'Đã đọc vững mẫu câu lặp Stage 2 và đang luyện ghép vần CVC.',
    description:
      'Giai đoạn vàng kết nối Phonics vào đọc truyện có tình tiết hài hước tại nhà và trường học (*On the Sand*, *The Egg Hunt*, *Nobody Wanted to Play*). Mọi buổi học với cô Kayla luôn kèm phần trả lời câu hỏi đọc hiểu sau khi đọc.',
    learningObjectives: [
      'Giải mã chính xác từ CVC & từ thường gặp trong ngữ cảnh truyện thật.',
      'Rèn đọc diễn cảm dấu chấm, dấu hỏi (?) và dấu chấm than (!).',
      'Luôn trả lời bộ câu hỏi sau khi đọc (comprehension Q&A) để chuyển từ "đọc chữ" sang "hiểu nghĩa".',
    ],
    expectedOutcomes: [
      'Đọc trôi chảy Stage 3 và giải thích được vì sao nhân vật cười hoặc buồn.',
      'Kể lại mạch truyện theo trình tự 3–4 câu ngắn rõ ràng.',
    ],
    sampleStoryTitle: 'The Egg Hunt · On the Sand',
    units: [
      {
        unitNumber: 1,
        title: 'The Egg Hunt (Cuộc săn trứng Phục Sinh)',
        readFocus: 'Đọc câu chuyện có từ chỉ vị trí (in, under, behind) & suy đoán chi tiết.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu sau khi đọc ("Where was each egg hidden?", "Who found the last one?").',
        vocabTokens: ['egg', 'hunt', 'look', 'tree', 'basket', 'find'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 2,
        title: 'On the Sand (Chuyến dạo bãi biển)',
        readFocus: 'Đọc từ vựng mùa hè & đối thoại giữa Biff, Chip và Kipper.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu & đóng vai một phân đoạn hài hước trên bãi biển.',
        vocabTokens: ['sand', 'sea', 'hat', 'shell', 'crab', 'wet'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 3,
        title: 'Nobody Wanted to Play (Ai sẽ chơi cùng Kipper?)',
        readFocus: 'Đọc hiểu cảm xúc nhân vật & nhận biết thông điệp sẻ chia.',
        playFromStory: 'Hỏi – đáp sau khi đọc về cảm xúc của Kipper và bài học tình bạn.',
        vocabTokens: ['play', 'sad', 'friend', 'share', 'smile', 'together'],
        sessions: 4,
        minutesPerSession: 45,
      },
    ],
  },
  {
    id: 'raz-c',
    levelNumber: 4,
    levelCode: 'Stage 4',
    levelName: 'Oxford Reading Tree · Stage 4 (The Magic Key)',
    subtitle: '100–160 từ/cuốn · Band Blue · Ghép với Oxford Phonics World 2 – 3',
    coverImageUrl: '/assets/razkids/level-c.jpg',
    ageRange: '5.5 – 7 tuổi (ages 5.5–7)',
    wordsPerBook: '100–160 từ/cuốn',
    lexileRange: 'Book Band Blue (ORT 4)',
    pairedPhonics: 'Oxford Phonics World 2 – 3',
    recommendedSessions: 12,
    sessionDurationLabel: '60p/buổi',
    accentColorHex: '#C26D4A',
    softTintHex: '#FCF4F0',
    prerequisites: 'Đọc tốt Stage 3 và sẵn sàng bước vào cốt truyện phiêu lưu.',
    description:
      'Bước ngoặt nổi tiếng nhất của Oxford Reading Tree: Chiếc chìa khóa thần kỳ (*The Magic Key*) bắt đầu phát sáng! Học sinh rèn ngữ điệu tự nhiên và luôn hoàn thành câu hỏi đọc hiểu suy luận sau mỗi tập.',
    learningObjectives: [
      'Hiểu mạch truyện có mở đầu – cao trào – kết thúc rõ ràng.',
      'Phát triển vốn từ vựng mô tả bối cảnh & hành động phiêu lưu.',
      'Luôn trả lời câu hỏi đọc hiểu (cả câu hỏi trực tiếp lẫn câu hỏi suy đoán "Why / What if?").',
    ],
    expectedOutcomes: [
      'Đọc tự tin sách 16–24 trang có lời thoại phong phú.',
      'Chủ động trả lời câu hỏi và nêu suy nghĩ cá nhân sau khi đọc.',
    ],
    sampleStoryTitle: 'House for Sale · The Secret Room',
    units: [
      {
        unitNumber: 1,
        title: 'House for Sale (Ngôi nhà mới của nhà Robinson)',
        readFocus: 'Đọc hiểu thay đổi bối cảnh & từ vựng đồ đạc trong nhà.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu sau khi đọc về từng căn phòng trong ngôi nhà mới.',
        vocabTokens: ['house', 'room', 'garden', 'box', 'move', 'key'],
        sessions: 4,
        minutesPerSession: 60,
      },
      {
        unitNumber: 2,
        title: 'The Secret Room (Căn phòng bí mật)',
        readFocus: 'Luyện đọc đoạn thoại dài hơn và đoán diễn biến tiếp theo.',
        playFromStory: 'Hỏi – đáp sau khi đọc ("What did they find?", "Would you open the door?").',
        vocabTokens: ['secret', 'door', 'magic', 'box', 'open', 'glow'],
        sessions: 4,
        minutesPerSession: 60,
      },
      {
        unitNumber: 3,
        title: 'The Storm (Cơn bão & Cây sồi lớn)',
        readFocus: 'Kết nối chi tiết nhân – quả trong tình huống kịch tính.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu sau khi đọc & tóm tắt bằng 3 mốc sự kiện.',
        vocabTokens: ['storm', 'wind', 'rain', 'tree', 'fall', 'safe'],
        sessions: 4,
        minutesPerSession: 60,
      },
    ],
  },
  {
    id: 'raz-d',
    levelNumber: 5,
    levelCode: 'Stage 5',
    levelName: 'Oxford Reading Tree · Stage 5 (Magic Adventures Begin)',
    subtitle: '150–250 từ/cuốn · Band Green · Ghép với Oxford Phonics World 3 (Long Vowels)',
    coverImageUrl: '/assets/razkids/level-d.jpg',
    ageRange: '6 – 8 tuổi (ages 6–8)',
    wordsPerBook: '150–250 từ/cuốn',
    lexileRange: 'Book Band Green (ORT 5)',
    pairedPhonics: 'Oxford Phonics World 3 (Long Vowels / Magic-e)',
    recommendedSessions: 12,
    sessionDurationLabel: '60p/buổi',
    accentColorHex: '#7A5EA6',
    softTintHex: '#F6F3FA',
    prerequisites: 'Đã quen cấu trúc ORT Stage 4 và đang học nguyên âm dài / Magic-e.',
    description:
      'Giai đoạn được các bé yêu thích bậc nhất: *The Magic Key*, *Pirate Adventure*, *The Dragon Tree*! Sau mỗi chuyến phiêu lưu, cô Kayla luôn dẫn dắt bé trả lời câu hỏi đọc hiểu sâu và mở rộng ý tưởng kể lại.',
    learningObjectives: [
      'Đọc trôi chảy các từ nguyên âm dài & Magic-e ngay trong truyện phiêu lưu.',
      'Phân tích nhân vật chính, xung đột và cách giải quyết.',
      'Luôn trả lời câu hỏi đọc hiểu sau khi đọc kèm tìm dẫn chứng trực tiếp từ trang sách.',
    ],
    expectedOutcomes: [
      'Tóm tắt trọn vẹn câu chuyện phiêu lưu bằng 4–5 câu mạch lạc.',
      'Đọc diễn cảm với ngữ điệu nhân vật rõ nét.',
    ],
    sampleStoryTitle: 'The Magic Key · Pirate Adventure',
    units: [
      {
        unitNumber: 1,
        title: 'The Magic Key (Chiếc chìa khóa phát sáng)',
        readFocus: 'Đọc câu dài có từ nguyên âm dài (key, glow, shrink, room).',
        playFromStory: 'Trả lời câu hỏi đọc hiểu sau khi đọc & tưởng tượng thế giới tiếp theo bé muốn đến.',
        vocabTokens: ['magic', 'glow', 'shrink', 'giant', 'adventure', 'key'],
        sessions: 4,
        minutesPerSession: 60,
      },
      {
        unitNumber: 2,
        title: 'Pirate Adventure (Phiêu lưu cùng cướp biển)',
        readFocus: 'Đọc lời thoại sống động & nhận diện trình tự hành động.',
        playFromStory: 'Hỏi – đáp đọc hiểu sau khi đọc ("Who stole the key?", "How did they escape?").',
        vocabTokens: ['pirate', 'ship', 'treasure', 'map', 'island', 'party'],
        sessions: 4,
        minutesPerSession: 60,
      },
      {
        unitNumber: 3,
        title: 'The Dragon Tree (Cây Rồng kỳ bí)',
        readFocus: 'Đọc hiểu miêu tả không gian & cảm xúc hồi hộp.',
        playFromStory: 'Trả lời câu hỏi sau khi đọc & đặt lại 1 câu hỏi cho cô Kayla.',
        vocabTokens: ['dragon', 'cave', 'owl', 'brave', 'bridge', 'home'],
        sessions: 4,
        minutesPerSession: 60,
      },
    ],
  },
  {
    id: 'raz-eg',
    levelNumber: 6,
    levelCode: 'Stage 6',
    levelName: 'Oxford Reading Tree · Stage 6 (Exciting Quests)',
    subtitle: '250–380 từ/cuốn · Band Orange · Ghép với Oxford Phonics World 3 – 4',
    coverImageUrl: '/assets/razkids/level-eg.jpg',
    ageRange: '7 – 9 tuổi (ages 7–9)',
    wordsPerBook: '250–380 từ/cuốn',
    lexileRange: 'Book Band Orange (ORT 6)',
    pairedPhonics: 'Oxford Phonics World 3 – 4 (Blends & Digraphs)',
    recommendedSessions: 15,
    sessionDurationLabel: '60p/buổi',
    accentColorHex: '#C28A28',
    softTintHex: '#FCF7EC',
    prerequisites: 'Đọc vững ORT Stage 5 và sẵn sàng tăng tốc đọc hiểu.',
    description:
      'Những tập truyện kinh điển như *In the Garden*, *Kipper and the Giant*, *The Outing* mở rộng vốn từ đa dạng và kỹ năng suy luận. Kết thúc mỗi buổi đọc luôn là phần trả lời câu hỏi đọc hiểu & thảo luận cùng cô Kayla.',
    learningObjectives: [
      'Tìm ý chính (Main Idea) & chi tiết hỗ trợ trong đoạn 2–4 câu/trang.',
      'Đoán nghĩa từ mới qua ngữ cảnh mà không phụ thuộc hoàn toàn vào tranh.',
      'Luôn trả lời câu hỏi đọc hiểu sau khi đọc bằng câu đầy đủ chủ – vị.',
    ],
    expectedOutcomes: [
      'Chuyển mượt từ "học để đọc" sang "đọc để khám phá kiến thức mới".',
      'Trả lời chính xác 80%+ câu hỏi đọc hiểu trực tiếp & suy luận.',
    ],
    sampleStoryTitle: 'In the Garden · Kipper and the Giant',
    units: [
      {
        unitNumber: 1,
        title: 'In the Garden (Thế giới tí hon trong vườn)',
        readFocus: 'Đọc hiểu miêu tả tương phản (big / tiny) và từ vựng thiên nhiên.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu sau khi đọc & so sánh góc nhìn của nhân vật.',
        vocabTokens: ['tiny', 'giant', 'grass', 'bee', 'jungle', 'escape'],
        sessions: 5,
        minutesPerSession: 60,
      },
      {
        unitNumber: 2,
        title: 'Kipper and the Giant (Kipper và người khổng lồ)',
        readFocus: 'Phân tích nguyên nhân – kết quả & bài học về sự tử tế.',
        playFromStory: 'Hỏi – đáp đọc hiểu sau khi đọc ("Why was the giant angry?", "How did Kipper help?").',
        vocabTokens: ['village', 'giant', 'clever', 'friend', 'laugh', 'solve'],
        sessions: 5,
        minutesPerSession: 60,
      },
      {
        unitNumber: 3,
        title: 'The Outing (Chuyến dã ngoại bất ngờ)',
        readFocus: 'Đọc hiểu trình tự thời gian & cảm xúc thay đổi trong truyện.',
        playFromStory: 'Trả lời câu hỏi sau khi đọc & thuyết trình mini 2 phút về khoảnh khắc bé thích nhất.',
        vocabTokens: ['outing', 'bus', 'zoo', 'rain', 'surprise', 'remember'],
        sessions: 5,
        minutesPerSession: 60,
      },
    ],
  },
  {
    id: 'raz-hj',
    levelNumber: 7,
    levelCode: 'Stage 7–9',
    levelName: 'Oxford Reading Tree · Stage 7–9 (Fluent Readers)',
    subtitle: '380–700+ từ/cuốn · Band Turquoise–Gold · Cầu nối sang Great Writing',
    coverImageUrl: '/assets/razkids/level-hj.jpg',
    ageRange: '8 – 10+ tuổi (ages 8–10+)',
    wordsPerBook: '380–700+ từ/cuốn',
    lexileRange: 'Band Turquoise–Gold (ORT 7–9)',
    pairedPhonics: 'Oxford Phonics World 4–5 → Great Writing F–1',
    recommendedSessions: 15,
    sessionDurationLabel: '60p/buổi',
    accentColorHex: '#2C7A7B',
    softTintHex: '#EEF7F7',
    prerequisites: 'Đọc trôi chảy Stage 6, sẵn sàng chuyển tiếp sang đọc hiểu chuyên sâu & viết đoạn văn.',
    description:
      'Cầu nối vững chắc từ đọc truyện phiêu lưu (*Red Planet*, *Lost in the Jungle*, *Green Island*) sang tư duy viết học thuật Great Writing. Luôn trả lời câu hỏi đọc hiểu phản biện & viết câu tóm tắt sau khi đọc.',
    learningObjectives: [
      'Đọc độc lập các tập dài 380–700+ từ với ngữ điệu tự nhiên.',
      'Phân tích cấu trúc cốt truyện: Setting, Characters, Conflict, Resolution.',
      'Luôn trả lời câu hỏi đọc hiểu phản biện sau khi đọc & chuyển ý chính thành đoạn viết 4–6 câu.',
    ],
    expectedOutcomes: [
      'Đọc hiểu vững vàng, tự tin đặt câu hỏi và giải thích bằng dẫn chứng.',
      'Sẵn sàng bước vào Great Writing Foundations hoặc Level 1.',
    ],
    sampleStoryTitle: 'Red Planet · Lost in the Jungle',
    units: [
      {
        unitNumber: 1,
        title: 'Red Planet (Chuyến du hành Hành Tinh Đỏ)',
        readFocus: 'Đọc hiểu truyện khoa học viễn tưởng & ghi chú key facts.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu sau khi đọc & thiết kế postcard từ Hành Tinh Đỏ.',
        vocabTokens: ['planet', 'rocket', 'space', 'helmet', 'rescue', 'explore'],
        sessions: 5,
        minutesPerSession: 60,
      },
      {
        unitNumber: 2,
        title: 'Lost in the Jungle (Lạc trong rừng rậm)',
        readFocus: 'Theo dõi diễn biến kịch tính và suy luận cách giải quyết vấn đề.',
        playFromStory: 'Hỏi – đáp đọc hiểu sau khi đọc & lập sơ đồ Cause & Effect.',
        vocabTokens: ['jungle', 'river', 'temple', 'clue', 'brave', 'solution'],
        sessions: 5,
        minutesPerSession: 60,
      },
      {
        unitNumber: 3,
        title: 'Green Island (Hòn đảo Xanh · Cầu nối Great Writing)',
        readFocus: 'Chuyển ý chính từ sách đã đọc thành câu chủ đề & 3 câu chi tiết.',
        playFromStory: 'Trả lời câu hỏi đọc hiểu & viết mini-review 4–6 câu về cuốn sách yêu thích.',
        vocabTokens: ['island', 'topic sentence', 'detail', 'opinion', 'summary', 'review'],
        sessions: 5,
        minutesPerSession: 60,
      },
    ],
  },
];

export const RAZ_KIDS_UI = {
  vi: {
    routineTitle: 'Lộ trình đọc Oxford Reading Tree 1:1 cùng cô Kayla (Luôn trả lời câu hỏi sau khi đọc)',
    routineSubtitle:
      'Đi theo những tập truyện kinh điển của Biff, Chip, Kipper & Floppy. Sau MỖI câu chuyện, cô Kayla luôn dành bước hỏi – đáp đọc hiểu để bé rèn phản xạ nghe hiểu, phát âm, từ vựng và tư duy kể lại.',
    orderBtn: 'Order sách Oxford Reading Tree (Shopee)',
    orderShortBtn: 'Order Oxford Reading Tree',
    siteBtn: 'Khám phá Oxford Owl (Official)',
    steps: [
      {
        tag: 'Bước 1 · Read & Decode',
        title: 'Ghép âm & Đọc truyện',
        desc: 'Đọc cùng cô bộ Oxford Reading Tree đúng Stage: rèn Phonics trong ngữ cảnh, sight words và ngữ điệu tự nhiên.',
      },
      {
        tag: 'Bước 2 · Q&A (Bắt buộc)',
        title: 'Luôn trả lời câu hỏi sau khi đọc',
        desc: 'Trả lời 4–5 câu hỏi đọc hiểu (Who / What / Where / Why & suy luận) để chắc chắn bé hiểu thật, không đọc vẹt.',
      },
      {
        tag: 'Bước 3 · Retell & Play',
        title: 'Kể lại & Mở rộng từ vựng',
        desc: 'Sắp xếp trình tự, đóng vai lời thoại nhân vật và dùng lại từ mới trong tình huống sáng tạo.',
      },
    ],
    tableTitle: 'Bảng lộ trình Oxford Reading Tree nổi bật (Stage 1+ → Stage 9) & Số buổi đề xuất',
    cols: ['Stage', 'Độ tuổi', 'Độ dài / Book Band', 'Ghép trình độ Phonics', 'Số buổi đề xuất'],
    gwOrderBtn: 'Đặt sách Great Writing (Shopee)',
    gwSparkBtn: 'Nền tảng online Spark',
    gwSparkTitle: 'Làm bài tập online tương tác trên Spark (National Geographic Learning)',
    gwSparkDesc:
      'Bộ sách Great Writing đi kèm nền tảng học tập trực tuyến Spark: học sinh luyện bài tập ngữ pháp – viết câu tương tác, xem video/audio đi kèm và theo dõi tiến độ từng Unit ngay trên trình duyệt song song buổi học 1:1 cùng cô Kayla.',
  },
  en: {
    routineTitle: 'Kayla’s 1:1 Oxford Reading Tree Plan (Always Ends with Comprehension Q&A)',
    routineSubtitle:
      'Follow the iconic Biff, Chip, Kipper & Floppy stories. After EVERY story, Kayla guides comprehension questions so learners build true understanding, phonics fluency, vocabulary, and confident speaking.',
    orderBtn: 'Order Oxford Reading Tree (Shopee)',
    orderShortBtn: 'Order Oxford Reading Tree',
    siteBtn: 'Explore Oxford Owl (Official)',
    steps: [
      {
        tag: 'Step 1 · Read & Decode',
        title: 'Phonics in Real Stories',
        desc: 'Read level-matched Oxford Reading Tree books with Kayla to strengthen decoding, sight words, and intonation.',
      },
      {
        tag: 'Step 2 · Q&A (Always)',
        title: 'Answer Questions After Reading',
        desc: 'Every story ends with Who/What/Where/Why & inference questions to ensure deep comprehension, never rote guessing.',
      },
      {
        tag: 'Step 3 · Retell & Play',
        title: 'Retell & Apply Vocabulary',
        desc: 'Sequence events, role-play character dialogue, and reuse new words naturally in playful activities.',
      },
    ],
    tableTitle: 'Famous Oxford Reading Tree Stages (Stage 1+ → Stage 9) & Suggested Sessions',
    cols: ['Stage', 'Ages', 'Words / Book Band', 'Matched Phonics Level', 'Suggested Sessions'],
    gwOrderBtn: 'Order Great Writing (Shopee)',
    gwSparkBtn: 'Spark Online Platform',
    gwSparkTitle: 'Interactive Online Practice on Spark (National Geographic Learning)',
    gwSparkDesc:
      'Great Writing pairs with the official Spark online platform for interactive grammar and writing exercises, authentic media, and unit-by-unit progress tracking alongside your 1:1 lessons with Kayla.',
  },
  ko: {
    routineTitle: 'Kayla 1:1 Oxford Reading Tree 독해 플랜 (읽기 후 항상 질의응답)',
    routineSubtitle:
      'Biff, Chip, Kipper & Floppy의 인기 스토리를 함께 읽고, 모든 책의 마지막에는 반드시 독해 질의응답(Who/What/Where/Why)을 진행합니다.',
    orderBtn: 'Oxford Reading Tree 주문 (Shopee)',
    orderShortBtn: 'ORT 단계별 주문',
    siteBtn: 'Oxford Owl 공식 사이트',
    steps: [
      { tag: '1단계 · Read', title: '스토리로 파닉스 읽기', desc: '단계별 ORT 원서를 읽으며 발음·억양·사이트워드를 익힙니다.' },
      { tag: '2단계 · Q&A (필수)', title: '읽기 후 항상 질문 답하기', desc: '매 이야기 후 내용 이해·추론 질문으로 정확히 이해했는지 확인합니다.' },
      { tag: '3단계 · Retell & Play', title: '다시 말하기 & 확장 놀이', desc: '줄거리 순서 배열과 역할놀이로 새 어휘를 자연스럽게 사용합니다.' },
    ],
    tableTitle: 'Oxford Reading Tree 대표 단계 (Stage 1+ → 9) 및 권장 수업 횟수',
    cols: ['Stage', '연령', '글자 수 / Band', '연계 Phonics 단계', '권장 수업'],
    gwOrderBtn: 'Great Writing 주문 (Shopee)',
    gwSparkBtn: 'Spark 온라인 플랫폼',
    gwSparkTitle: 'National Geographic Learning Spark 온라인 학습',
    gwSparkDesc:
      'Great Writing은 공식 Spark 온라인 플랫폼과 연계되어 인터랙티브 과제, 오디오·영상, 단원별 학습 관리를 함께 제공합니다.',
  },
  zh: {
    routineTitle: 'Kayla 1对1 牛津阅读树（ORT）共读计划（读后必答理解问题）',
    routineSubtitle:
      '跟随经典的 Biff、Chip、Kipper 与 Floppy 冒险故事，每读完一本都坚持完成阅读理解问答，真正做到读懂、会说、记得牢。',
    orderBtn: '订购牛津阅读树 ORT (Shopee)',
    orderShortBtn: '订购 Oxford Reading Tree',
    siteBtn: '访问 Oxford Owl 官网',
    steps: [
      { tag: '步骤 1 · Read', title: '语境拼读与朗读', desc: '按 Stage 朗读 ORT 故事，巩固自然拼读、高频词与语音语调。' },
      { tag: '步骤 2 · Q&A（必做）', title: '读后始终回答理解问题', desc: '每篇读完必做 Who/What/Where/Why 与推断问答，拒绝死记硬背。' },
      { tag: '步骤 3 · Retell & Play', title: '复述与情景延伸', desc: '通过情节排序、角色扮演与表达练习让新词真正用起来。' },
    ],
    tableTitle: '牛津阅读树核心阶段（Stage 1+ → Stage 9）与建议课时表',
    cols: ['Stage', '年龄段', '字数 / Book Band', '对应 Phonics 阶段', '建议课时'],
    gwOrderBtn: '订购 Great Writing (Shopee)',
    gwSparkBtn: 'Spark 在线练习平台',
    gwSparkTitle: 'Spark 在线互动练习平台（National Geographic Learning）',
    gwSparkDesc:
      'Great Writing 配套官方 Spark 在线平台，学生可在课后完成互动语法与写作练习、观看配套影音并实时追踪单元进度。',
  },
  ja: {
    routineTitle: 'Kayla 1対1 Oxford Reading Tree 計画（読後に必ず質問へ回答）',
    routineSubtitle:
      '定番の Biff・Chip・Kipper・Floppy の物語に沿って、毎回の読書後に必ず内容理解のQ&Aを行い、確かな読解力と表現力を育てます。',
    orderBtn: 'Oxford Reading Tree 注文 (Shopee)',
    orderShortBtn: 'ORTレベル別注文',
    siteBtn: 'Oxford Owl 公式サイト',
    steps: [
      { tag: 'Step 1 · Read', title: '物語の中でフォニックス実践', desc: 'Stage別のORTを読み、発音・サイトワード・イントネーションを強化します。' },
      { tag: 'Step 2 · Q&A（必須）', title: '読後に必ず質問へ答える', desc: '毎ストーリー後に Who/What/Where/Why や推論質問に答え、深い理解を定着させます。' },
      { tag: 'Step 3 · Retell & Play', title: 'リテル＆拡張アクティビティ', desc: 'ストーリーの要約やロールプレイで新語を楽しく使いこなします。' },
    ],
    tableTitle: 'Oxford Reading Tree 代表ステージ（Stage 1+ → 9）推奨回数表',
    cols: ['Stage', '対象年齢', '語数 / Band', '対応Phonics段階', '推奨回数'],
    gwOrderBtn: 'Great Writing注文 (Shopee)',
    gwSparkBtn: 'Sparkオンライン学習',
    gwSparkTitle: 'Spark オンライン課題プラットフォーム（NGL公式）',
    gwSparkDesc:
      'Great Writingには公式Sparkオンラインプラットフォームが付属し、インタラクティブな課題や教材音声・動画で1対1レッスンと連動して学べます。',
  },
} as const;
