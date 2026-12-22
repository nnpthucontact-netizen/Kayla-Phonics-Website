export const GREAT_WRITING_ORDER_URL = 'https://s.shopee.vn/1BOpK5YCUG';
export const NGL_SPARK_URL = 'https://www.eltngl.com/now-on-spark';

export const RAZ_KIDS_ORDER_URL = 'https://s.shopee.vn/6q3C4n4o5R';
export const RAZ_KIDS_OFFICIAL_URL = 'https://www.raz-kids.com/';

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
    levelCode: 'aa',
    levelName: 'Raz-Kids Level aa · Read & Play',
    subtitle: '10–30 từ/cuốn · BR (Beginning Reader) · Ghép với Pre-Phonics / Oxford Phonics World 1',
    coverImageUrl: '/assets/razkids/level-aa.jpg',
    ageRange: '3 – 4.5 tuổi (ages 3–4.5)',
    wordsPerBook: '10–30 từ/cuốn',
    lexileRange: 'BR (Beginning Reader)',
    pairedPhonics: 'Pre-Phonics / Oxford Phonics World 1',
    recommendedSessions: 12,
    sessionDurationLabel: '45–60p/buổi',
    accentColorHex: '#3D7A4F',
    softTintHex: '#F0F7F1',
    prerequisites: 'Bé bắt đầu làm quen tiếng Anh, chưa cần biết đọc chữ.',
    description:
      'Mỗi buổi bắt đầu bằng nghe – đọc sách tranh cực ngắn (1–2 từ lặp lại trên trang) rồi biến ngay nội dung cuốn sách thành trò chơi chạm – tìm – đóng vai giúp bé bật từ tự nhiên.',
    learningObjectives: [
      'Nhận biết từ vựng hình ảnh quen thuộc gắn đúng bối cảnh sách.',
      'Rèn thói quen lật trang trái → phải và chỉ tay theo từng từ khi nghe audio Kids A-Z.',
      'Phản xạ nói cụm từ 1–2 tiếng qua trò chơi mô phỏng trực tiếp câu chuyện.',
    ],
    expectedOutcomes: [
      'Bé tự tin nghe hiểu & gọi tên 60–90 từ vựng chủ đề gần gũi.',
      'Yêu thích giờ Read & Play và chủ động chọn truyện muốn đọc.',
    ],
    sampleStoryTitle: 'Big & Little Friends',
    units: [
      {
        unitNumber: 1,
        title: 'Big & Little Friends (Kích thước & Thú quen)',
        readFocus: 'Đọc lặp cấu trúc "big / little + animal" trên sách tranh và audio Raz-Kids.',
        playFromStory: 'Săn đồ chơi to – nhỏ trong phòng và đóng vai voi bước chậm, chuột chạy nhanh.',
        vocabTokens: ['big', 'little', 'elephant', 'mouse', 'friend', 'happy'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 2,
        title: 'Colors & Classroom Objects (Màu sắc quanh bé)',
        readFocus: 'Nhận diện mẫu câu ngắn lặp lại gắn màu sắc vật dụng thật trong lớp.',
        playFromStory: 'Trò chơi phân loại rổ màu theo đúng đồ vật xuất hiện trong sách vừa đọc.',
        vocabTokens: ['red', 'blue', 'yellow', 'green', 'bag', 'crayon'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 3,
        title: 'Farm & Home Routines (Con vật & Sinh hoạt ngày)',
        readFocus: 'Nghe audio bản xứ, chỉ tay theo từ và vỗ tay theo nhịp câu đơn.',
        playFromStory: 'Hát vận động theo hành động nhân vật & ghép thẻ tranh – bóng mờ.',
        vocabTokens: ['farm', 'duck', 'cow', 'eat', 'sleep', 'play'],
        sessions: 4,
        minutesPerSession: 45,
      },
    ],
  },
  {
    id: 'raz-a',
    levelNumber: 2,
    levelCode: 'A',
    levelName: 'Raz-Kids Level A · Read & Play',
    subtitle: '30–50 từ/cuốn · BR–70L (F&P A) · Ghép với Oxford Phonics World 1 – 2',
    coverImageUrl: '/assets/razkids/level-a.jpg',
    ageRange: '4 – 5.5 tuổi (ages 4–5.5)',
    wordsPerBook: '30–50 từ/cuốn',
    lexileRange: 'BR–70L (F&P A)',
    pairedPhonics: 'Oxford Phonics World 1 – 2',
    recommendedSessions: 12,
    sessionDurationLabel: '45–60p/buổi',
    accentColorHex: '#4E825B',
    softTintHex: '#F2F8F3',
    prerequisites: 'Nhận biết âm chữ cái cơ bản hoặc đã qua Level aa.',
    description:
      'Sách cấu trúc câu lặp lại 3–5 từ/trang giúp bé bắt đầu đọc nhẩm độc lập trên Raz-Kids và làm quen câu hỏi hiểu nhanh e-Quiz ngay trước khi bước vào hoạt động Play.',
    learningObjectives: [
      'Đọc trơn mẫu câu đơn lặp lại kết hợp chỉ tay từng chữ (one-to-one matching).',
      'Trả lời câu hỏi "What / Where / How many" từ tranh minh họa.',
      'Diễn lại hành động trong sách bằng đạo cụ giấy & đất nặn.',
    ],
    expectedOutcomes: [
      'Đọc được 10–15 cuốn sách ngắn Level A trên Kids A-Z.',
      'Bật phản xạ câu ngắn đầy đủ chủ – vị đơn giản.',
    ],
    sampleStoryTitle: 'My Red Apple Tree',
    units: [
      {
        unitNumber: 1,
        title: 'My Red Apple Tree (Đếm số & Vườn cây)',
        readFocus: 'Mẫu câu "I see..." / "Here is..." kết hợp âm chữ cái đầu từ.',
        playFromStory: 'Thu hoạch táo giấy đúng số lượng theo câu chuyện và dán vào cây của bé.',
        vocabTokens: ['apple', 'tree', 'red', 'count', 'basket', 'leaf'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 2,
        title: 'My Family & Helping Hands (Gia đình & Cảm xúc)',
        readFocus: 'Đọc câu mô tả thành viên gia đình & biểu cảm nhân vật.',
        playFromStory: 'Rối ngón tay đóng vai các thành viên chào hỏi theo mạch truyện.',
        vocabTokens: ['mom', 'dad', 'sister', 'brother', 'smile', 'help'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 3,
        title: 'Things That Go (Phương tiện quanh em)',
        readFocus: 'Làm quen âm thanh, chuyển động và giới từ "in / on" qua sách.',
        playFromStory: 'Đường đua giấy phân loại xe – thuyền – máy bay đúng tình tiết sách.',
        vocabTokens: ['car', 'bus', 'boat', 'train', 'fast', 'stop'],
        sessions: 4,
        minutesPerSession: 45,
      },
    ],
  },
  {
    id: 'raz-b',
    levelNumber: 3,
    levelCode: 'B',
    levelName: 'Raz-Kids Level B · Read & Play',
    subtitle: '50–60 từ/cuốn · BR–160L (F&P B) · Ghép với Oxford Phonics World 2 (Short Vowels & CVC)',
    coverImageUrl: '/assets/razkids/level-b.jpg',
    ageRange: '4.5 – 6 tuổi (ages 4.5–6)',
    wordsPerBook: '50–60 từ/cuốn',
    lexileRange: 'BR–160L (F&P B)',
    pairedPhonics: 'Oxford Phonics World 2 (Short Vowels & CVC)',
    recommendedSessions: 12,
    sessionDurationLabel: '45–60p/buổi',
    accentColorHex: '#4379A3',
    softTintHex: '#F0F6FA',
    prerequisites: 'Biết đọc âm đơn và đang học ghép vần CVC.',
    description:
      'Giai đoạn vàng kết nối Phonics CVC vào đọc sách thật: mỗi trang sách xuất hiện các từ CVC dễ giải mã cùng biến đổi nhẹ ở cuối câu để bé đọc có ý thức.',
    learningObjectives: [
      'Tự giải mã từ CVC xuất hiện trong truyện (pup, run, bag, hop...).',
      'Xếp đúng 3–4 tranh trình tự Đầu → Giữa → Cuối của câu chuyện.',
      'Chơi trò đóng vai biến tấu danh từ/động từ từ sách vừa đọc.',
    ],
    expectedOutcomes: [
      'Không còn học vẹt câu mẫu mà thực sự nhìn chữ để đọc.',
      'Kể lại câu chuyện bằng 3–4 câu ngắn tự nhiên.',
    ],
    sampleStoryTitle: 'Go, Little Pup!',
    units: [
      {
        unitNumber: 1,
        title: 'Go, Little Pup! (Hành động CVC & Thú cưng)',
        readFocus: 'Đọc kết hợp từ CVC (pup, run, hop, dig) và cấu trúc chỉ dẫn hành động.',
        playFromStory: 'Sân vượt chướng ngại vật mini cho cún bông đi đúng đường đi trong sách.',
        vocabTokens: ['pup', 'run', 'jump', 'balloon', 'garden', 'chase'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 2,
        title: 'In My Picnic Basket (Đồ ăn & Sở thích)',
        readFocus: 'Phân biệt biến đổi từ cuối câu ("I like... / I can...").',
        playFromStory: 'Dã ngoại giả tưởng sắp món ăn đúng danh sách nhân vật mang theo.',
        vocabTokens: ['picnic', 'jam', 'ham', 'cup', 'apple', 'share'],
        sessions: 4,
        minutesPerSession: 45,
      },
      {
        unitNumber: 3,
        title: 'Up & Down Play (Vị trí & Đối lập)',
        readFocus: 'Luyện đọc nhanh cặp từ trái nghĩa và sight words cơ bản.',
        playFromStory: 'Trò chơi Simon Says & thẻ ghép trái nghĩa từ trang sách.',
        vocabTokens: ['up', 'down', 'in', 'out', 'look', 'find'],
        sessions: 4,
        minutesPerSession: 45,
      },
    ],
  },
  {
    id: 'raz-c',
    levelNumber: 4,
    levelCode: 'C',
    levelName: 'Raz-Kids Level C · Read & Play',
    subtitle: '60–90 từ/cuốn · BR–160L (F&P C) · Ghép với Oxford Phonics World 2 – 3',
    coverImageUrl: '/assets/razkids/level-c.jpg',
    ageRange: '5 – 6.5 tuổi (ages 5–6.5)',
    wordsPerBook: '60–90 từ/cuốn',
    lexileRange: 'BR–160L (F&P C)',
    pairedPhonics: 'Oxford Phonics World 2 – 3',
    recommendedSessions: 12,
    sessionDurationLabel: '60p/buổi',
    accentColorHex: '#C26D4A',
    softTintHex: '#FCF4F0',
    prerequisites: 'Đọc vững câu ngắn 4–6 từ và nắm chắc nhóm CVC.',
    description:
      'Truyện bắt đầu có câu dài hơn, xuất hiện lời thoại nhân vật và kiến thức khám phá khoa học nhỏ (non-fiction) giúp bé vừa luyện đọc vừa đặt câu hỏi tò mò.',
    learningObjectives: [
      'Đọc đúng ngữ điệu câu hỏi (?) và câu cảm thán (!) theo lời nhân vật.',
      'Hoàn thành e-Quiz kiểm tra chi tiết & từ khóa chính trên Kids A-Z.',
      'Tham gia trò chơi đoán nhân vật/môi trường sống dựa vào dữ kiện sách.',
    ],
    expectedOutcomes: [
      'Tự tin đọc sách 8–12 trang có ít hình gợi ý hơn.',
      'Nắm được 100+ từ vựng khoa học – đời sống cơ bản.',
    ],
    sampleStoryTitle: 'What Lives in the Pond?',
    units: [
      {
        unitNumber: 1,
        title: 'What Lives in the Pond? (Khám phá thiên nhiên)',
        readFocus: 'Đọc non-fiction câu hỏi – trả lời và nhận diện từ chỉ sinh vật ao hồ.',
        playFromStory: 'Tạo ao hồ mini từ giấy xanh và đặt ếch, cá, chuồn chuồn đúng chỗ.',
        vocabTokens: ['pond', 'frog', 'fish', 'lily pad', 'dragonfly', 'swim'],
        sessions: 4,
        minutesPerSession: 60,
      },
      {
        unitNumber: 2,
        title: 'Funny Hat Day (Đóng vai & Đối thoại)',
        readFocus: 'Thực hành ngắt nghỉ dấu câu và đọc thay đổi giọng nhân vật.',
        playFromStory: 'Thiết kế chiếc mũ vui & diễn lại màn giới thiệu theo lời thoại truyện.',
        vocabTokens: ['hat', 'funny', 'tall', 'spot', 'wear', 'show'],
        sessions: 4,
        minutesPerSession: 60,
      },
      {
        unitNumber: 3,
        title: 'Busy Morning (Thói quen & Thời gian)',
        readFocus: 'Sắp xếp trình tự sự việc bằng từ nối "First / Next / Last".',
        playFromStory: 'Trò chơi đồng hồ xoay & đóng vai nhân vật đi học đúng giờ.',
        vocabTokens: ['wake', 'brush', 'eat', 'first', 'next', 'school'],
        sessions: 4,
        minutesPerSession: 60,
      },
    ],
  },
  {
    id: 'raz-d',
    levelNumber: 5,
    levelCode: 'D',
    levelName: 'Raz-Kids Level D · Read & Play',
    subtitle: '80–110 từ/cuốn · 160L–310L (F&P D) · Ghép với Oxford Phonics World 3 (Long Vowels / Magic-e)',
    coverImageUrl: '/assets/razkids/level-d.jpg',
    ageRange: '5.5 – 7.5 tuổi (ages 5.5–7.5)',
    wordsPerBook: '80–110 từ/cuốn',
    lexileRange: '160L–310L (F&P D)',
    pairedPhonics: 'Oxford Phonics World 3 (Long Vowels / Magic-e)',
    recommendedSessions: 12,
    sessionDurationLabel: '60p/buổi',
    accentColorHex: '#7A5EA6',
    softTintHex: '#F6F3FA',
    prerequisites: 'Đã đọc tốt Level C và bắt đầu làm quen nguyên âm dài / Magic-e.',
    description:
      'Câu chuyện đã có vấn đề – cách giải quyết rõ rệt. Trong phần Play, bé không chỉ tái hiện mà còn thử sáng tạo cái kết mới cho nhân vật dựa trên vốn từ sách.',
    learningObjectives: [
      'Đọc trôi chảy các câu có từ nguyên âm dài & Magic-e (rain, cake, lake, bike...).',
      'Xác định nhân vật chính, bối cảnh và tình huống xảy ra trong truyện.',
      'Thảo luận "What would you do?" và đóng kịch đổi kết thúc.',
    ],
    expectedOutcomes: [
      'Tóm tắt được câu chuyện ngắn bằng 4–5 câu mạch lạc.',
      'Tự tin đọc diễn cảm trước cô và ba mẹ.',
    ],
    sampleStoryTitle: 'A Rainy Day Adventure',
    units: [
      {
        unitNumber: 1,
        title: 'A Rainy Day Adventure (Thời tiết & Phiêu lưu)',
        readFocus: 'Nhận diện nguyên âm dài (rain, play, day, boat) trong ngữ cảnh truyện.',
        playFromStory: 'Lập bản đồ vũng nước trên giấy & dự đoán đường đi tiếp theo của nhân vật.',
        vocabTokens: ['rainy', 'puddle', 'umbrella', 'duck', 'splash', 'boots'],
        sessions: 4,
        minutesPerSession: 60,
      },
      {
        unitNumber: 2,
        title: 'Lost & Found (Tìm đồ & Suy luận)',
        readFocus: 'Đọc câu hỏi suy luận nhẹ và tìm bằng chứng ngay trong trang sách.',
        playFromStory: 'Trò chơi thám tử truy tìm đồ thất lạc bằng gợi ý tiếng Anh.',
        vocabTokens: ['lost', 'clue', 'under', 'behind', 'found', 'smile'],
        sessions: 4,
        minutesPerSession: 60,
      },
      {
        unitNumber: 3,
        title: 'Seed to Sprout (Chu trình thực vật)',
        readFocus: 'Đọc hiểu thứ tự phát triển & thuật ngữ khoa học dễ hiểu.',
        playFromStory: 'Vẽ vòng đời hạt mầm & gắn nhãn từ vựng từ sách.',
        vocabTokens: ['seed', 'soil', 'water', 'sun', 'sprout', 'grow'],
        sessions: 4,
        minutesPerSession: 60,
      },
    ],
  },
  {
    id: 'raz-eg',
    levelNumber: 6,
    levelCode: 'E–G',
    levelName: 'Raz-Kids Level E–G · Read & Play',
    subtitle: '110–230 từ/cuốn · 160L–450L (F&P E–G) · Ghép với Oxford Phonics World 3 – 4 (Blends & Digraphs)',
    coverImageUrl: '/assets/razkids/level-eg.jpg',
    ageRange: '6.5 – 8.5 tuổi (ages 6.5–8.5)',
    wordsPerBook: '110–230 từ/cuốn',
    lexileRange: '160L–450L (F&P E–G)',
    pairedPhonics: 'Oxford Phonics World 3 – 4 (Blends & Digraphs)',
    recommendedSessions: 15,
    sessionDurationLabel: '60p/buổi',
    accentColorHex: '#C28A28',
    softTintHex: '#FCF7EC',
    prerequisites: 'Đọc hiểu Level D, sẵn sàng tăng tốc độ đọc và vốn từ học thuật.',
    description:
      'Dành cho bé tiểu học bắt đầu đọc các câu chuyện có cấu trúc chặt chẽ hơn và bài đọc kiến thức xã hội – khoa học. Play chuyển thành phỏng vấn nhân vật, lập bảng so sánh và thuyết trình mini.',
    learningObjectives: [
      'Đọc hiểu ý chính (Main Idea) và chi tiết hỗ trợ trong đoạn 2–4 câu/trang.',
      'Giải nghĩa từ mới dựa vào ngữ cảnh và tranh minh họa.',
      'Trình bày lại câu chuyện hoặc đóng vai phỏng vấn nghề nghiệp.',
    ],
    expectedOutcomes: [
      'Chuyển từ "học để đọc" sang "đọc để khám phá kiến thức mới".',
      'Trả lời chính xác 80%+ câu hỏi e-Quiz trên Raz-Kids.',
    ],
    sampleStoryTitle: 'Community Helpers',
    units: [
      {
        unitNumber: 1,
        title: 'Community Helpers (Nghề nghiệp & Đóng vai)',
        readFocus: 'Tìm chi tiết mô tả công việc, công cụ & lợi ích của từng ngành nghề.',
        playFromStory: 'Chợ nghề nghiệp mini: bé phỏng vấn và đóng vai thợ bánh, bác sĩ thú y, người đưa thư.',
        vocabTokens: ['baker', 'vet', 'gardener', 'mail carrier', 'community', 'tool'],
        sessions: 5,
        minutesPerSession: 60,
      },
      {
        unitNumber: 2,
        title: 'Problem Solvers (Suy luận nhân – quả)',
        readFocus: 'Phân tích vì sao nhân vật hành động & bài học rút ra.',
        playFromStory: 'Vẽ sơ đồ Cause & Effect và đề xuất giải pháp mới của riêng bé.',
        vocabTokens: ['problem', 'plan', 'because', 'solution', 'teamwork', 'idea'],
        sessions: 5,
        minutesPerSession: 60,
      },
      {
        unitNumber: 3,
        title: 'City & Nature Stories (So sánh & Thuyết trình)',
        readFocus: 'Ghi chú điểm giống – khác giữa hai bối cảnh trong truyện.',
        playFromStory: 'Mini-presentation 2 phút với thẻ minh họa do bé tự làm.',
        vocabTokens: ['compare', 'different', 'quiet', 'busy', 'map', 'describe'],
        sessions: 5,
        minutesPerSession: 60,
      },
    ],
  },
  {
    id: 'raz-hj',
    levelNumber: 7,
    levelCode: 'H–J',
    levelName: 'Raz-Kids Level H–J · Read & Play',
    subtitle: '220–450 từ/cuốn · 430L–530L (F&P H–J) · Ghép với Oxford Phonics World 4–5 → Great Writing F–1',
    coverImageUrl: '/assets/razkids/level-hj.jpg',
    ageRange: '7.5 – 10 tuổi (ages 7.5–10)',
    wordsPerBook: '220–450 từ/cuốn',
    lexileRange: '430L–530L (F&P H–J)',
    pairedPhonics: 'Oxford Phonics World 4–5 → Great Writing F–1',
    recommendedSessions: 15,
    sessionDurationLabel: '60p/buổi',
    accentColorHex: '#2C7A7B',
    softTintHex: '#EEF7F7',
    prerequisites: 'Đọc trôi chảy Level G, sẵn sàng chuyển tiếp sang đọc hiểu & viết đoạn văn.',
    description:
      'Cầu nối vững chắc từ Read & Play sang Viết học thuật (Great Writing Foundations – Level 1). Bé rèn đọc sách chương ngắn, ghi chép ý chính và biến thông tin sách thành poster hoặc bài viết ngắn.',
    learningObjectives: [
      'Đọc hiểu sâu bài đọc khoa học/lịch sử dài 220–450 từ và ghi chú key facts.',
      'Trả lời câu hỏi suy luận & từ vựng học thuật trên Kids A-Z.',
      'Tóm tắt sách thành đoạn văn ngắn 4–6 câu hoặc mini-book tự thiết kế.',
    ],
    expectedOutcomes: [
      'Đọc độc lập trôi chảy với ngữ điệu tự nhiên và khả năng đặt câu hỏi phản biện.',
      'Sẵn sàng bước vào Great Writing Foundations hoặc Level 1.',
    ],
    sampleStoryTitle: 'Amazing Animal Habitats',
    units: [
      {
        unitNumber: 1,
        title: 'Amazing Animal Habitats (Thuyết trình sinh thái)',
        readFocus: 'Phân loại thông tin từ bài đọc về 4 môi trường sống: rạn san hô, rừng, sa mạc, Bắc Cực.',
        playFromStory: 'Thiết kế bản đồ 4 môi trường sống & thuyết trình hướng dẫn viên bảo tồn.',
        vocabTokens: ['habitat', 'coral reef', 'canopy', 'oasis', 'arctic', 'adapt'],
        sessions: 5,
        minutesPerSession: 60,
      },
      {
        unitNumber: 2,
        title: 'Mystery & Story Elements (Phân tích truyện)',
        readFocus: 'Nhận diện cấu trúc cốt truyện: Setting, Characters, Conflict, Resolution.',
        playFromStory: 'Viết tiếp chương kết mở rộng hoặc sân khấu kịch ngắn theo nhóm/1:1.',
        vocabTokens: ['setting', 'character', 'conflict', 'resolution', 'evidence', 'retell'],
        sessions: 5,
        minutesPerSession: 60,
      },
      {
        unitNumber: 3,
        title: 'Bridge to Great Writing (Từ Đọc sang Viết)',
        readFocus: 'Chuyển ý chính đã đọc thành câu chủ đề & 3 câu chi tiết hỗ trợ.',
        playFromStory: 'Xưởng sáng tác mini-magazine: ghép tranh, chú thích và câu chuyện của riêng bé.',
        vocabTokens: ['topic sentence', 'detail', 'fact', 'opinion', 'summary', 'publish'],
        sessions: 5,
        minutesPerSession: 60,
      },
    ],
  },
];

export const RAZ_KIDS_UI = {
  vi: {
    routineTitle: 'Chu trình Read & Play theo đúng câu chuyện Raz-Kids',
    routineSubtitle:
      'Mọi hoạt động Play trên lớp đều bắt nguồn trực tiếp từ cuốn sách bé vừa Read — giúp nhớ từ sâu, hiểu cốt truyện thật và hào hứng nói tiếng Anh.',
    orderBtn: 'Order sách Raz-Kids theo Level (Shopee)',
    orderShortBtn: 'Order Raz-Kids theo Level',
    siteBtn: 'Website Raz-Kids (Kids A-Z)',
    steps: [
      {
        tag: 'Bước 1 · Read',
        title: 'Nghe & Đọc truyện',
        desc: 'Kết hợp sách giấy theo level cùng audio bản xứ trên Raz-Kids (Listen → Read).',
      },
      {
        tag: 'Bước 2 · Check',
        title: 'Quiz & Kể lại',
        desc: 'Làm e-Quiz hoặc hỏi nhanh theo tranh để chắc chắn bé hiểu đúng tình tiết.',
      },
      {
        tag: 'Bước 3 · Play từ sách',
        title: 'Chơi theo cốt truyện',
        desc: 'Xếp tranh trình tự, đóng vai lời thoại, săn đồ vật hay sáng tạo kết mới từ đúng truyện vừa đọc.',
      },
    ],
    tableTitle: 'Bảng chuẩn hóa lộ trình Raz-Kids theo Level & Số buổi',
    cols: ['Level', 'Độ tuổi', 'Độ dài / Lexile', 'Ghép trình độ Phonics', 'Số buổi đề xuất'],
    gwOrderBtn: 'Đặt sách Great Writing (Shopee)',
    gwSparkBtn: 'Nền tảng online Spark',
    gwSparkTitle: 'Làm bài tập online tương tác trên Spark (National Geographic Learning)',
    gwSparkDesc:
      'Bộ sách Great Writing đi kèm nền tảng học tập trực tuyến Spark: học sinh luyện bài tập ngữ pháp – viết câu tương tác, xem video/audio đi kèm và theo dõi tiến độ từng Unit ngay trên trình duyệt song song buổi học 1:1 cùng cô Kayla.',
  },
  en: {
    routineTitle: 'Read & Play Cycle Grounded in Each Raz-Kids Book',
    routineSubtitle:
      'Every Play activity stems directly from the story your child just Read — building real comprehension, deeper vocabulary retention, and joyful speaking.',
    orderBtn: 'Order Raz-Kids by Level (Shopee)',
    orderShortBtn: 'Order Raz-Kids by Level',
    siteBtn: 'Raz-Kids Website (Kids A-Z)',
    steps: [
      {
        tag: 'Step 1 · Read',
        title: 'Listen & Read Story',
        desc: 'Pair the leveled book with native audio on Raz-Kids (Listen → Read).',
      },
      {
        tag: 'Step 2 · Check',
        title: 'e-Quiz & Retell',
        desc: 'Use the Kids A-Z quiz or quick picture prompts to confirm true understanding.',
      },
      {
        tag: 'Step 3 · Play from Book',
        title: 'Story-Based Play',
        desc: 'Sequence events, role-play dialogue, hunt objects, or invent a new ending from the story.',
      },
    ],
    tableTitle: 'Standardized Raz-Kids Curriculum Matrix (Level & Sessions)',
    cols: ['Level', 'Ages', 'Words / Lexile', 'Matched Phonics Level', 'Suggested Sessions'],
    gwOrderBtn: 'Order Great Writing (Shopee)',
    gwSparkBtn: 'Spark Online Platform',
    gwSparkTitle: 'Interactive Online Practice on Spark (National Geographic Learning)',
    gwSparkDesc:
      'Great Writing pairs with the official Spark online platform for interactive grammar and writing exercises, authentic media, and unit-by-unit progress tracking alongside your 1:1 lessons with Kayla.',
  },
  ko: {
    routineTitle: 'Raz-Kids 스토리 기반 Read & Play 사이클',
    routineSubtitle:
      '수업의 모든 Play 활동은 방금 Read한 책의 줄거리에서 직접 연결되어 깊은 이해와 자연스러운 발화를 이끌어냅니다.',
    orderBtn: 'Raz-Kids 레벨별 주문 (Shopee)',
    orderShortBtn: 'Raz-Kids 레벨별 주문',
    siteBtn: 'Raz-Kids 공식 사이트',
    steps: [
      {
        tag: '1단계 · Read',
        title: '듣고 읽기',
        desc: '종이책과 Raz-Kids 원어민 오디오(Listen → Read)를 함께 활용합니다.',
      },
      {
        tag: '2단계 · Check',
        title: '퀴즈 & 다시 말하기',
        desc: 'e-Quiz와 그림 질문으로 줄거리 이해도를 확인합니다.',
      },
      {
        tag: '3단계 · Play',
        title: '스토리 연계 놀이',
        desc: '순서 맞추기, 역할놀이, 물건 찾기, 새 결말 만들기를 책 내용으로 진행합니다.',
      },
    ],
    tableTitle: 'Raz-Kids 레벨별 커리큘럼 및 권장 수업 횟수',
    cols: ['레벨', '연령', '글자 수 / Lexile', '연계 Phonics 단계', '권장 수업'],
    gwOrderBtn: 'Great Writing 주문 (Shopee)',
    gwSparkBtn: 'Spark 온라인 플랫폼',
    gwSparkTitle: 'National Geographic Learning Spark 온라인 학습',
    gwSparkDesc:
      'Great Writing은 공식 Spark 온라인 플랫폼과 연계되어 인터랙티브 과제, 오디오·영상, 단원별 학습 관리를 함께 제공합니다.',
  },
  zh: {
    routineTitle: '紧扣 Raz-Kids 故事内容的 Read & Play 闭环',
    routineSubtitle: '课堂上的每项 Play 活动都直接来源于刚刚 Read 的绘本，让孩子真正理解情节、牢记词汇并开心开口说。',
    orderBtn: '按级别订购 Raz-Kids (Shopee)',
    orderShortBtn: '订购 Raz-Kids 绘本',
    siteBtn: 'Raz-Kids 官网 (Kids A-Z)',
    steps: [
      {
        tag: '步骤 1 · Read',
        title: '听读原版绘本',
        desc: '结合分级纸质书与 Raz-Kids 官方音频完成 Listen → Read。',
      },
      {
        tag: '步骤 2 · Check',
        title: '理解问答与复述',
        desc: '通过 e-Quiz 与图片提问确认孩子掌握故事细节。',
      },
      {
        tag: '步骤 3 · Play',
        title: '基于故事做游戏',
        desc: '情节排序、角色扮演、寻宝互动与改写新结局，全部源自所读书目。',
      },
    ],
    tableTitle: 'Raz-Kids 标准化分级路线与课时表',
    cols: ['级别', '年龄段', '字数 / Lexile', '对应 Phonics 阶段', '建议课时'],
    gwOrderBtn: '订购 Great Writing (Shopee)',
    gwSparkBtn: 'Spark 在线练习平台',
    gwSparkTitle: 'Spark 在线互动练习平台（National Geographic Learning）',
    gwSparkDesc:
      'Great Writing 配套官方 Spark 在线平台，学生可在课后完成互动语法与写作练习、观看配套影音并实时追踪单元进度。',
  },
  ja: {
    routineTitle: 'Raz-Kidsの物語に連動したRead & Playサイクル',
    routineSubtitle:
      'レッスンのPlay活動はすべて直前にReadした絵本の内容がベース。物語の理解を深めながら楽しく英語を話せます。',
    orderBtn: 'Raz-Kidsレベル別注文 (Shopee)',
    orderShortBtn: 'Raz-Kidsレベル別注文',
    siteBtn: 'Raz-Kids公式サイト',
    steps: [
      {
        tag: 'Step 1 · Read',
        title: '音声と絵本で読む',
        desc: '紙の本とRaz-Kids公式音声（Listen → Read）を組み合わせて読みます。',
      },
      {
        tag: 'Step 2 · Check',
        title: 'クイズ＆内容確認',
        desc: 'e-Quizや絵を見ながらの質問で理解度を確認します。',
      },
      {
        tag: 'Step 3 · Play',
        title: 'ストーリー連動あそび',
        desc: '並べ替え・ごっこ遊び・もの探し・新しい結末づくりを絵本の内容から行います。',
      },
    ],
    tableTitle: 'Raz-Kids レベル別カリキュラム・推奨回数表',
    cols: ['レベル', '対象年齢', '語数 / Lexile', '対応Phonics段階', '推奨回数'],
    gwOrderBtn: 'Great Writing注文 (Shopee)',
    gwSparkBtn: 'Sparkオンライン学習',
    gwSparkTitle: 'Spark オンライン課題プラットフォーム（NGL公式）',
    gwSparkDesc:
      'Great Writingには公式Sparkオンラインプラットフォームが付属し、インタラクティブな課題や教材音声・動画で1対1レッスンと連動して学べます。',
  },
} as const;
