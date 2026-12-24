import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  PenTool,
  RotateCcw,
  Sparkles,
  Sprout,
  Volume2,
  X,
} from 'lucide-react';
import type { LangCode, PlanId } from '../../data/translations';

export type FocusSkillId = 'phonics' | 'reading' | 'writing' | 'montessori' | 'mixed';

interface SkillOption {
  id: FocusSkillId;
  icon: React.ComponentType<{ className?: string }>;
  accentHex: string;
  softBg: string;
}

const SKILL_OPTIONS: SkillOption[] = [
  { id: 'phonics', icon: Volume2, accentHex: '#D15B6C', softBg: '#FDF2F4' },
  { id: 'reading', icon: BookOpen, accentHex: '#5D8753', softBg: '#F2F8F0' },
  { id: 'writing', icon: PenTool, accentHex: '#316299', softBg: '#EFF5FC' },
  { id: 'montessori', icon: Sprout, accentHex: '#7A9A4E', softBg: '#F6F9EE' },
  { id: 'mixed', icon: Sparkles, accentHex: '#B67E26', softBg: '#FCF6E8' },
];

interface RecommendationResult {
  bookTitle: string;
  seriesSubtitle: string;
  targetLevelId?: string;
  planId: PlanId;
  sessionsSummary: string;
  scheduleSummary: string;
  whyFit: string;
  nextStepNote: string;
  accentHex: string;
}

interface AdvisorLocale {
  heading: string;
  subtitle: string;
  step1Title: string;
  step2Title: string;
  ageLabel: string;
  ageOptions: [string, string, string, string];
  comfortLabel: string;
  comfortOptions: Record<FocusSkillId, [string, string, string, string]>;
  paceLabel: string;
  paceOptions: [string, string];
  submitBtn: string;
  resetBtn: string;
  selectSkillHint: string;
  skills: Record<FocusSkillId, { label: string; desc: string }>;
  resultBadge: string;
  resultTitle: string;
  whyFitLabel: string;
  durationLabel: string;
  paceOutLabel: string;
  viewBookBtn: string;
  bookTrialBtn: string;
  closeBtn: string;
}

const ADVISOR_UI: Record<LangCode, AdvisorLocale> = {
  vi: {
    heading: 'Tư vấn chọn sách & lộ trình phù hợp',
    subtitle: 'Chọn kỹ năng bé muốn tập trung trước, sau đó trả lời nhanh 3 câu để hệ thống đề xuất đúng sách.',
    step1Title: 'Bước 1 · Ba mẹ muốn tập trung kỹ năng nào trước?',
    step2Title: 'Bước 2 · Chọn nhanh thông tin hiện tại của bé',
    ageLabel: 'Độ tuổi hiện tại của bé',
    ageOptions: ['Dưới 3 tuổi', '3.5 – 5 tuổi', '6 – 8 tuổi', '8+ tuổi'],
    comfortLabel: 'Mức độ làm quen hiện tại',
    comfortOptions: {
      phonics: [
        'Mới bắt đầu, chưa thuộc âm chữ cái',
        'Đã biết chữ cái, chưa ghép được từ 3 chữ (CVC)',
        'Đọc được từ CVC ngắn, cần học nguyên âm dài / ghép âm',
        'Đọc khá trôi chảy, muốn hoàn thiện âm khó & truyện ngắn',
      ],
      reading: [
        'Chưa quen nghe/đọc truyện tiếng Anh',
        'Nhận biết từ đơn quen thuộc qua tranh ảnh',
        'Đọc được câu ngắn lặp lại theo mẫu',
        'Đọc hiểu truyện ngắn và trả lời câu hỏi đơn giản',
      ],
      writing: [
        'Mới viết được từ đơn, chưa viết câu hoàn chỉnh',
        'Viết được câu ngắn cơ bản, còn hay sai ngữ pháp',
        'Viết được đoạn ngắn 4–5 câu, muốn viết mạch lạc hơn',
        'Đã quen viết đoạn, cần luyện bài luận & lập luận học thuật',
      ],
      montessori: [
        'Bé dưới 1 tuổi (cảm quan dịu nhẹ)',
        'Bé 1 – 2 tuổi (vận động tinh & từ đơn)',
        'Bé 2 – 4 tuổi (tự lập & giao tiếp đời sống)',
        'Bé 4 – 6 tuổi (quan sát, phân loại & kể chuyện)',
      ],
      mixed: [
        'Ưu tiên nền tảng Phonics + Chơi tương tác (Arts & Craft)',
        'Kết hợp Đọc hiểu (Read & Play) + Từ vựng',
        'Kết hợp Phonics + Viết câu cơ bản',
        'Buổi dài 2 tiếng kết hợp 2 môn linh hoạt (-5% học phí)',
      ],
    },
    paceLabel: 'Tần suất học dự kiến',
    paceOptions: ['1 buổi / tuần', '2 buổi / tuần'],
    submitBtn: 'Xem sách & lộ trình phù hợp',
    resetBtn: 'Chọn lại',
    selectSkillHint: 'Vui lòng chọn kỹ năng ở Bước 1 trước khi xem kết quả.',
    skills: {
      phonics: { label: 'Phonics & Bật âm', desc: 'Đánh vần, ghép từ & đọc chuẩn từ gốc' },
      reading: { label: 'Đọc hiểu · Read & Play', desc: 'Đọc Oxford Reading Tree & luôn trả lời câu hỏi sau khi đọc' },
      writing: { label: 'Viết & Ngữ pháp', desc: 'Viết câu, đoạn văn chuẩn với Great Writing' },
      montessori: { label: 'Montessori Sớm', desc: 'Giáo cụ trực quan, giác quan · chỉ Offline' },
      mixed: { label: 'Kết hợp 2 kỹ năng', desc: 'Mix linh hoạt theo mục tiêu của bé' },
    },
    resultBadge: 'Đề xuất lộ trình phù hợp',
    resultTitle: 'Gợi ý sách dành cho bé',
    whyFitLabel: 'Vì sao phù hợp',
    durationLabel: 'Ước tính số buổi',
    paceOutLabel: 'Nhịp học gợi ý',
    viewBookBtn: 'Xem chi tiết sách này',
    bookTrialBtn: 'Đăng ký học thử theo lộ trình này',
    closeBtn: 'Đóng',
  },
  en: {
    heading: 'Skill-First Book & Roadmap Finder',
    subtitle: 'Start with the skill you want to focus on, answer 3 quick questions, and submit to see the right book.',
    step1Title: 'Step 1 · Which skill do you want to focus on first?',
    step2Title: 'Step 2 · Quick snapshot of your child today',
    ageLabel: 'Current age',
    ageOptions: ['Under 3 yrs', '3.5 – 5 yrs', '6 – 8 yrs', '8+ yrs'],
    comfortLabel: 'Current comfort level',
    comfortOptions: {
      phonics: [
        'Just starting — learning letter sounds',
        'Knows letters, not yet blending CVC words',
        'Reads CVC words, ready for long vowels / blends',
        'Reads comfortably, ready for tricky spellings & stories',
      ],
      reading: [
        'New to English picture books',
        'Recognizes familiar single words from pictures',
        'Reads short patterned sentences',
        'Reads short stories and answers simple questions',
      ],
      writing: [
        'Writes single words, not full sentences yet',
        'Writes short sentences with some grammar gaps',
        'Writes 4–5 sentence paragraphs, wants better flow',
        'Writes paragraphs, ready for essays & academic structure',
      ],
      montessori: [
        'Under 1 year (gentle sensory play)',
        '1 – 2 yrs (fine motor & first words)',
        '2 – 4 yrs (independence & daily phrases)',
        '4 – 6 yrs (logic, sorting & storytelling)',
      ],
      mixed: [
        'Phonics foundation + Arts & Craft',
        'Read & Play + everyday vocabulary',
        'Phonics + foundational sentence writing',
        '2-hour mixed session (-5% tuition discount)',
      ],
    },
    paceLabel: 'Preferred weekly pace',
    paceOptions: ['1 session / week', '2 sessions / week'],
    submitBtn: 'Show My Recommended Book',
    resetBtn: 'Reset',
    selectSkillHint: 'Choose a focus skill in Step 1 first.',
    skills: {
      phonics: { label: 'Phonics & Sounds', desc: 'Decoding, blending & pronunciation' },
      reading: { label: 'Reading · Read & Play', desc: 'Oxford Reading Tree stories with post-reading Q&A' },
      writing: { label: 'Writing & Grammar', desc: 'Sentences to essays with Great Writing' },
      montessori: { label: 'Early Montessori', desc: 'Hands-on sensory · Offline only' },
      mixed: { label: 'Mixed Skills', desc: 'Blend 2 tracks around your child’s goals' },
    },
    resultBadge: 'Recommended Track',
    resultTitle: 'Suggested Book for Your Child',
    whyFitLabel: 'Why this fits',
    durationLabel: 'Estimated sessions',
    paceOutLabel: 'Suggested pace',
    viewBookBtn: 'Open Book Details',
    bookTrialBtn: 'Book a Trial on This Track',
    closeBtn: 'Close',
  },
  ko: {
    heading: '맞춤 교재 & 학습 로드맵 추천',
    subtitle: '집중하고 싶은 영역을 먼저 고른 뒤 3가지 질문에 답하고 제출하면 추천 교재가 팝업으로 열립니다.',
    step1Title: '1단계 · 어떤 영역에 먼저 집중하고 싶으신가요?',
    step2Title: '2단계 · 아이의 현재 상태를 선택하세요',
    ageLabel: '현재 나이',
    ageOptions: ['만 3세 미만', '3.5~5세', '6~8세', '8세 이상'],
    comfortLabel: '현재 익숙한 수준',
    comfortOptions: {
      phonics: [
        '처음 시작 (알파벳 음가 입문)',
        '알파벳은 알지만 CVC 블렌딩은 아직',
        '짧은 CVC 단어는 읽고 장모음·이중자음 준비',
        '비교적 잘 읽으며 복잡한 철자·스토리 마무리',
      ],
      reading: [
        '영어 그림책이 아직 낯설어요',
        '그림을 보고 친숙한 단어를 알아요',
        '짧고 반복되는 문장을 읽어요',
        '짧은 이야기를 읽고 질문에 답해요',
      ],
      writing: [
        '단어만 쓰고 완전한 문장은 어려워요',
        '짧은 문장은 쓰지만 문법 실수가 있어요',
        '4~5문장 단락을 쓰며 구성을 다듬고 싶어요',
        '단락 작성이 익숙해 에세이를 준비하고 싶어요',
      ],
      montessori: [
        '만 1세 미만 (감각 탐색)',
        '1~2세 (소근육 & 첫 단어)',
        '2~4세 (자립심 & 생활 표현)',
        '4~6세 (분류 논리 & 이야기 나누기)',
      ],
      mixed: [
        'Phonics 기초 + Arts & Craft',
        'Read & Play + 생활 어휘',
        'Phonics + 기초 문장 쓰기',
        '2시간 혼합 수업 (수강료 5% 할인)',
      ],
    },
    paceLabel: '희망 수업 횟수',
    paceOptions: ['주 1회', '주 2회'],
    submitBtn: '맞춤 교재 결과 보기',
    resetBtn: '다시 선택',
    selectSkillHint: '먼저 1단계에서 집중할 영역을 선택해 주세요.',
    skills: {
      phonics: { label: 'Phonics · 발음', desc: '음가·블렌딩·읽기 기초' },
      reading: { label: 'Read & Play · 독해', desc: 'Oxford Reading Tree 스토리와 독후 질의응답' },
      writing: { label: '쓰기 & 문법', desc: 'Great Writing 문장·단락·에세이' },
      montessori: { label: '몬테소리', desc: '감각·실물 활동 · 오프라인 전용' },
      mixed: { label: '혼합 코스', desc: '아이에게 맞춰 2가지 영역 결합' },
    },
    resultBadge: '추천 학습 코스',
    resultTitle: '아이에게 맞는 추천 교재',
    whyFitLabel: '추천 이유',
    durationLabel: '예상 수업 횟수',
    paceOutLabel: '권장 진행 속도',
    viewBookBtn: '교재 상세 보기',
    bookTrialBtn: '이 코스로 체험 수업 신청',
    closeBtn: '닫기',
  },
  zh: {
    heading: '按目标技能定制推荐教材',
    subtitle: '先选择想重点提升的技能，再快速回答 3 个问题，点击提交即可弹窗查看最适合的书目。',
    step1Title: '步骤 1 · 希望孩子优先提升哪项技能？',
    step2Title: '步骤 2 · 快速了解孩子当前情况',
    ageLabel: '当前年龄',
    ageOptions: ['3岁以下', '3.5–5岁', '6–8岁', '8岁以上'],
    comfortLabel: '当前熟悉程度',
    comfortOptions: {
      phonics: [
        '零基础，还未掌握字母发音',
        '认识字母，但还不能拼读 CVC 短词',
        '能读 CVC 短词，准备学长元音/辅音组合',
        '阅读较流畅，想完善复杂拼读与短篇故事',
      ],
      reading: [
        '刚开始接触英文绘本',
        '能看图认出常见单词',
        '能读简短重复句型',
        '能理解短故事并回答简单问题',
      ],
      writing: [
        '只能写单词，还不会写完整句子',
        '能写简单短句，但语法常出错',
        '能写 4–5 句短段落，想提升连贯性',
        '已熟悉段落写作，准备进阶议论文写作',
      ],
      montessori: [
        '1岁以下（温和感官启蒙）',
        '1–2岁（精细动作与第一批词汇）',
        '2–4岁（自理独立与生活表达）',
        '4–6岁（观察分类与故事表达）',
      ],
      mixed: [
        'Phonics 基础 + Arts & Craft',
        'Read & Play + 日常词汇',
        'Phonics + 基础造句',
        '2小时双科组合（学费立减5%）',
      ],
    },
    paceLabel: '每周上课频率',
    paceOptions: ['每周 1 次', '每周 2 次'],
    submitBtn: '提交并查看推荐教材',
    resetBtn: '重新选择',
    selectSkillHint: '请先在步骤 1 选择希望重点培养的技能。',
    skills: {
      phonics: { label: 'Phonics 自然拼读', desc: '发音、拼读与自主阅读基础' },
      reading: { label: 'Read & Play 阅读', desc: 'Oxford Reading Tree 分级故事与读后问答' },
      writing: { label: '写作与语法', desc: 'Great Writing 句子到学术作文' },
      montessori: { label: '早期蒙特梭利', desc: '感官教具与自理 · 仅限线下' },
      mixed: { label: '双技能组合', desc: '根据孩子目标灵活搭配两项' },
    },
    resultBadge: '系统推荐方案',
    resultTitle: '为孩子推荐的教材与路线',
    whyFitLabel: '推荐理由',
    durationLabel: '预计所需课时',
    paceOutLabel: '建议上课节奏',
    viewBookBtn: '查看该书详情',
    bookTrialBtn: '按此方案预约试听',
    closeBtn: '关闭',
  },
  ja: {
    heading: 'スキル別・おすすめ教材ナビ',
    subtitle: 'まず伸ばしたいスキルを選び、3つの質問に答えて送信すると、ぴったりの教材がポップアップで表示されます。',
    step1Title: 'ステップ 1 · まずどのスキルに集中したいですか？',
    step2Title: 'ステップ 2 · お子さまの現在のご様子',
    ageLabel: '現在の年齢',
    ageOptions: ['3歳未満', '3.5〜5歳', '6〜8歳', '8歳以上'],
    comfortLabel: '現在のレベル目安',
    comfortOptions: {
      phonics: [
        'これから開始（アルファベットの音）',
        '文字は分かるがCVCのつなぎ読みは未習得',
        '短いCVCが読めて長母音・ブレンドへ進む段階',
        'かなり読めて複雑なつづり・短い物語を仕上げたい',
      ],
      reading: [
        '英語絵本にまだ慣れていない',
        '絵を見ながら身近な単語が分かる',
        '短くくり返しのある文が読める',
        '短い物語を読んで簡単な質問に答えられる',
      ],
      writing: [
        '単語は書けるが文はまだ難しい',
        '短い文は書けるが文法ミスがある',
        '4〜5文の段落を分かりやすく整えたい',
        '段落に慣れておりエッセイ構成へ進みたい',
      ],
      montessori: [
        '1歳未満（やさしい感覚あそび）',
        '1〜2歳（手先の発達・はじめての言葉）',
        '2〜4歳（自立心・日常フレーズ）',
        '4〜6歳（観察分類・お話づくり）',
      ],
      mixed: [
        'Phonics基礎 + Arts & Craft',
        'Read & Play + 日常語彙',
        'Phonics + 基礎の文作り',
        '2時間ミックス受講（5%割引）',
      ],
    },
    paceLabel: 'ご希望の受講ペース',
    paceOptions: ['週 1 回', '週 2 回'],
    submitBtn: 'おすすめ教材を表示する',
    resetBtn: 'やり直す',
    selectSkillHint: '先にステップ1で伸ばしたいスキルを選んでください。',
    skills: {
      phonics: { label: 'Phonics・発音', desc: '音・ブレンディング・読みの基礎' },
      reading: { label: 'Read & Play・読解', desc: 'Oxford Reading Treeの物語と読後の質問練習' },
      writing: { label: 'ライティング・文法', desc: 'Great Writingで文からエッセイへ' },
      montessori: { label: 'モンテッソーリ', desc: '感覚教具・対面限定プログラム' },
      mixed: { label: 'ミックス受講', desc: '目標に合わせて2分野を組み合わせ' },
    },
    resultBadge: 'おすすめコース',
    resultTitle: 'お子さまに合った教材のご提案',
    whyFitLabel: 'おすすめの理由',
    durationLabel: '目安レッスン回数',
    paceOutLabel: 'おすすめペース',
    viewBookBtn: 'この教材の詳細を見る',
    bookTrialBtn: 'このコースで体験予約',
    closeBtn: '閉じる',
  },
};

function computeRecommendation(
  skill: FocusSkillId,
  ageIdx: number,
  comfortIdx: number,
  pacePerWeek: 1 | 2,
  lang: LangCode
): RecommendationResult {
  const perWeekText =
    lang === 'vi'
      ? `${pacePerWeek} buổi / tuần`
      : lang === 'ko'
      ? `주 ${pacePerWeek}회`
      : lang === 'zh'
      ? `每周 ${pacePerWeek} 次`
      : lang === 'ja'
      ? `週 ${pacePerWeek} 回`
      : `${pacePerWeek}x / week`;

  if (skill === 'phonics') {
    const level = Math.min(5, Math.max(1, comfortIdx + 1 + (comfortIdx === 3 ? 1 : 0)));
    const mappedLevel = comfortIdx === 0 ? 1 : comfortIdx === 1 ? 2 : comfortIdx === 2 ? 3 : ageIdx >= 2 ? 5 : 4;
    const minS = 14 + (mappedLevel - 1) * 2;
    const maxS = minS + 6;
    return {
      bookTitle: `Oxford Phonics World ${mappedLevel} (Student Book + Workbook)`,
      seriesSubtitle: 'Oxford University Press · 8 Units',
      targetLevelId: `level-opw-${mappedLevel}`,
      planId: 'phonics-cvc',
      sessionsSummary: `${minS}–${maxS} ${lang === 'vi' ? 'buổi' : lang === 'ko' ? '회' : lang === 'zh' ? '课时' : lang === 'ja' ? '回' : 'sessions'}`,
      scheduleSummary: `${perWeekText} (~${Math.ceil(minS / pacePerWeek)}–${Math.ceil(maxS / pacePerWeek)} ${lang === 'vi' ? 'tuần' : lang === 'ko' ? '주' : lang === 'zh' ? '周' : lang === 'ja' ? '週' : 'weeks'})`,
      whyFit:
        lang === 'vi'
          ? `Khớp trực tiếp với mức độ hiện tại của bé — học chắc Student Book trên lớp, Workbook đúc kết và Homework kiểm tra từ vựng mỗi buổi.`
          : lang === 'ko'
          ? '아이의 현재 음가 수준에 꼭 맞춘 단계입니다. Student Book 수업, Workbook 정리, Homework 어휘 확인 사이클로 진행됩니다.'
          : lang === 'zh'
          ? '贴合孩子当前拼读阶段：课堂使用 Student Book，课尾用 Workbook 总结，回家用 Homework 巩固词汇。'
          : lang === 'ja'
          ? '現在の音・読みの段階にぴったりです。授業・まとめ・家庭復習の3ステップで確実に定着します。'
          : 'Matches your child’s current decoding stage with the Student Book + Workbook + Homework cycle.',
      nextStepNote: level >= 4 ? 'Read & Play · Oxford Reading Tree' : 'Oxford Phonics World',
      accentHex: '#D15B6C',
    };
  }

  if (skill === 'reading') {
    const map = [
      { id: 'raz-aa', label: 'Oxford Reading Tree · Stage 1+', sessions: '12–16' },
      { id: 'raz-a', label: 'Oxford Reading Tree · Stage 2–3', sessions: '14–18' },
      { id: 'raz-c', label: 'Oxford Reading Tree · Stage 4–5', sessions: '16–22' },
      { id: 'raz-eg', label: 'Oxford Reading Tree · Stage 6–9', sessions: '18–26' },
    ];
    const picked = map[comfortIdx] ?? map[0];
    return {
      bookTitle: `${picked.label} · Read & Play`,
      seriesSubtitle: 'Oxford University Press · Biff, Chip, Kipper & Floppy',
      targetLevelId: picked.id,
      planId: 'read-and-play',
      sessionsSummary: `${picked.sessions} ${lang === 'vi' ? 'buổi' : lang === 'ko' ? '회' : lang === 'zh' ? '课时' : lang === 'ja' ? '回' : 'sessions'}`,
      scheduleSummary: perWeekText,
      whyFit:
        lang === 'vi'
          ? 'Sau mỗi cuốn truyện Oxford Reading Tree, bé luôn trả lời câu hỏi đọc hiểu (Who/What/Where/Why) và chơi đóng vai theo tình tiết — giúp hiểu sâu, nhớ từ và phản xạ kể chuyện tự nhiên.'
          : lang === 'ko'
          ? 'Oxford Reading Tree 한 권을 읽을 때마다 독후 질문(Who/What/Where/Why)에 답하고 역할 놀이를 진행해 어휘와 말하기가 자연스럽게 자랍니다.'
          : lang === 'zh'
          ? '每读完一本牛津阅读树，孩子都会回答读后理解问题（Who/What/Where/Why）并结合故事互动，深度掌握词汇与表达。'
          : lang === 'ja'
          ? 'Oxford Reading Treeを1冊読むたびに内容理解の質問（Who/What/Where/Why）に答え、物語遊びで語彙と表現力を定着させます。'
          : 'After every Oxford Reading Tree story, children answer comprehension questions (Who/What/Where/Why) and act out key scenes so vocabulary and storytelling stick.',
      nextStepNote: 'Read → Answer Questions → Role Play',
      accentHex: '#5D8753',
    };
  }

  if (skill === 'writing') {
    const map = [
      { id: 'gw-f', label: 'Great Writing Foundations' },
      { id: 'gw-1', label: 'Great Writing 1 · Great Sentences for Great Paragraphs' },
      { id: 'gw-2', label: 'Great Writing 2 · Great Paragraphs' },
      { id: 'gw-3', label: 'Great Writing 3 · From Great Paragraphs to Great Essays' },
    ];
    const picked = map[comfortIdx] ?? map[0];
    const sessions = comfortIdx === 0 ? '20–28' : '16–24';
    return {
      bookTitle: picked.label,
      seriesSubtitle: 'National Geographic Learning · Spark Online',
      targetLevelId: picked.id,
      planId: 'great-writing-assessment',
      sessionsSummary: `${sessions} ${lang === 'vi' ? 'buổi' : lang === 'ko' ? '회' : lang === 'zh' ? '课时' : lang === 'ja' ? '回' : 'sessions'}`,
      scheduleSummary: perWeekText,
      whyFit:
        lang === 'vi'
          ? 'Đi đúng năng lực viết hiện tại, kết hợp bài tập tương tác Spark giúp bé sửa lỗi ngữ pháp và tự tin viết mạch lạc.'
          : lang === 'ko'
          ? '현재 글쓰기 수준에 맞춰 문장·단락 구조를 다지고 Spark 온라인 연습으로 문법을 탄탄히 보완합니다.'
          : lang === 'zh'
          ? '匹配当前写作水平，搭配 Spark 在线互动练习精准巩固语法并提升写作结构。'
          : lang === 'ja'
          ? '現在のライティング力に合わせ、Sparkオンライン課題と組み合わせて文法と構成力を伸ばします。'
          : 'Aligned to your child’s current writing stage and paired with interactive Spark practice.',
      nextStepNote: 'Spark Online Practice',
      accentHex: '#316299',
    };
  }

  if (skill === 'montessori') {
    const title =
      comfortIdx === 0
        ? 'Montessori · Baby < 1 (Offline)'
        : comfortIdx <= 1
        ? 'Montessori · 1–2 Years (Offline)'
        : comfortIdx === 2
        ? 'Montessori · 2–4 Years (Offline)'
        : 'Montessori · 4–6 Years (Offline)';
    return {
      bookTitle: title,
      seriesSubtitle: lang === 'vi' ? 'Giáo dục sớm độc lập (không dạy Phonics)' : 'Standalone Early Childhood Track',
      planId: 'bilingual-montessori',
      sessionsSummary: lang === 'vi' ? 'Linh hoạt theo gói 5 buổi (-10%)' : 'Flexible 5-session pack (-10%)',
      scheduleSummary: perWeekText,
      whyFit:
        lang === 'vi'
          ? 'Chương trình Montessori tách biệt hoàn toàn với Phonics, tập trung giác quan, kỹ năng tự lập và ngôn ngữ đời sống qua giáo cụ thật tại nhà.'
          : lang === 'ko'
          ? 'Phonics와 별도로 운영되는 오프라인 전용 과정으로 감각·자립·생활 영어를 자연스럽게 키웁니다.'
          : lang === 'zh'
          ? '与 Phonics 完全独立，专注感官教具、自理能力与自然生活英语互动（仅限线下）。'
          : lang === 'ja'
          ? 'Phonicsとは別の対面限定コースで、感覚教具・自立心・自然な生活英語を育みます。'
          : 'A standalone offline track distinct from Phonics, centered on sensory materials and everyday independence.',
      nextStepNote: 'Offline Only',
      accentHex: '#7A9A4E',
    };
  }

  return {
    bookTitle:
      comfortIdx === 3
        ? '2-Hour Mixed Combo (Oxford / Writing + Read & Play / Arts & Craft)'
        : comfortIdx === 0
        ? 'Oxford Phonics World + Arts & Craft'
        : comfortIdx === 1
        ? 'Read & Play (Oxford Reading Tree) + Speaking'
        : 'Oxford Phonics World + Great Writing Foundations',
    seriesSubtitle: lang === 'vi' ? 'Ưu đãi 5% cho buổi 2 tiếng & 10% gói 5 buổi' : '5% off 2h combo · 10% off 5 sessions',
    targetLevelId: comfortIdx === 2 ? 'gw-f' : 'level-opw-1',
    planId: 'one-on-one',
    sessionsSummary: lang === 'vi' ? 'Gói 5 buổi ưu đãi -10%' : '5-session bundle (-10%)',
    scheduleSummary: perWeekText,
    whyFit:
      lang === 'vi'
        ? 'Thiết kế buổi học kết hợp giữ hứng thú cao cho bé mà vẫn đảm bảo mục tiêu rõ ràng cho cả 2 kỹ năng ba mẹ mong muốn.'
        : lang === 'ko'
        ? '두 가지 영역을 균형 있게 결합해 아이의 흥미를 유지하면서 원하는 학습 목표를 함께 달성합니다.'
        : lang === 'zh'
        ? '双技能搭配既保持孩子的高兴趣度，又能兼顾家长关注的各项核心能力。'
        : lang === 'ja'
        ? '2分野をバランスよく組み合わせ、楽しさを保ちながら目標スキルを同時に伸ばします。'
        : 'Combines two complementary skills to keep lessons joyful while meeting clear goals.',
    nextStepNote: 'Custom Combo',
    accentHex: '#B67E26',
  };
}

interface SmartPlacementAdvisorProps {
  lang: LangCode;
  onInspectBookLevel: (levelId: string) => void;
  onOpenMontessoriTab: () => void;
  onBookPlan: (planId: PlanId, goalSummary: string) => void;
}

export const SmartPlacementAdvisor: React.FC<SmartPlacementAdvisorProps> = ({
  lang,
  onInspectBookLevel,
  onOpenMontessoriTab,
  onBookPlan,
}) => {
  const ui = ADVISOR_UI[lang] ?? ADVISOR_UI.en;
  const [selectedSkill, setSelectedSkill] = useState<FocusSkillId | null>(null);
  const [ageIdx, setAgeIdx] = useState<number>(1);
  const [comfortIdx, setComfortIdx] = useState<number>(0);
  const [pacePerWeek, setPacePerWeek] = useState<1 | 2>(1);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [resultModalOpen, setResultModalOpen] = useState(false);

  const result = useMemo(() => {
    if (!selectedSkill) return null;
    return computeRecommendation(selectedSkill, ageIdx, comfortIdx, pacePerWeek, lang);
  }, [ageIdx, comfortIdx, lang, pacePerWeek, selectedSkill]);

  const handleSelectSkill = (skill: FocusSkillId) => {
    setSelectedSkill(skill);
    setComfortIdx(0);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkill) {
      setErrorMsg(ui.selectSkillHint);
      return;
    }
    setErrorMsg('');
    setResultModalOpen(true);
  };

  const handleReset = () => {
    setSelectedSkill(null);
    setAgeIdx(1);
    setComfortIdx(0);
    setPacePerWeek(1);
    setErrorMsg('');
    setResultModalOpen(false);
  };

  return (
    <section
      className="rounded-3xl border border-[#7CA678]/40 bg-[#FFFDF8] p-5 shadow-xs sm:p-6"
      data-testid="smart-placement-advisor"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#2F3E2D] sm:text-xl">
            <Compass className="h-5 w-5 text-[#4E7B4C]" aria-hidden="true" />
            <span>{ui.heading}</span>
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4C5C48] sm:text-sm">{ui.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="kp-pressable inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#7CA678]/40 bg-white px-3 py-1 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{ui.resetBtn}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        {/* Step 1: Choose Focus Skill FIRST */}
        <div>
          <div className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[#4E7B4C]">
            {ui.step1Title}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {SKILL_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = selectedSkill === opt.id;
              const copy = ui.skills[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  data-testid={`advisor-skill-${opt.id}`}
                  onClick={() => handleSelectSkill(opt.id)}
                  className={`kp-card-lift flex flex-col items-start rounded-2xl border-2 p-3.5 text-left cursor-pointer ${
                    active ? 'shadow-sm ring-2 ring-[#4E7B4C]/20' : 'border-[#E6DEC9] bg-white'
                  }`}
                  style={{
                    borderColor: active ? opt.accentHex : undefined,
                    backgroundColor: active ? opt.softBg : undefined,
                  }}
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: opt.accentHex }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="mt-2 font-display text-xs font-bold text-[#2F3E2D]">
                    {copy.label}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-snug text-[#5A6D54]">
                    {copy.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Follow-up Questions tailored to selected skill */}
        {selectedSkill && (
          <div className="kp-motion-panel grid grid-cols-1 gap-4 rounded-2xl border border-[#DFD5C3] bg-[#FCF9F2] p-4 lg:grid-cols-12">
            <div className="lg:col-span-12 text-xs font-bold uppercase tracking-wide text-[#7A5915]">
              {ui.step2Title}
            </div>

            <div className="space-y-1.5 lg:col-span-3">
              <div className="text-xs font-bold text-[#2F3E2D]">{ui.ageLabel}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {ui.ageOptions.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={ageIdx === idx}
                    onClick={() => setAgeIdx(idx)}
                    className={`kp-pressable rounded-xl border px-2.5 py-2 text-[11px] font-bold cursor-pointer ${
                      ageIdx === idx
                        ? 'border-[#4E7B4C] bg-[#4E7B4C] text-white'
                        : 'border-[#DDD2BE] bg-white text-[#465742] hover:bg-[#F3F8EF]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 lg:col-span-6">
              <div className="text-xs font-bold text-[#2F3E2D]">{ui.comfortLabel}</div>
              <div className="space-y-1.5">
                {ui.comfortOptions[selectedSkill].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={comfortIdx === idx}
                    onClick={() => setComfortIdx(idx)}
                    className={`kp-pressable flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold cursor-pointer ${
                      comfortIdx === idx
                        ? 'border-[#4E7B4C] bg-[#EDF5EB] text-[#1F311D]'
                        : 'border-[#DDD2BE] bg-white text-[#465742] hover:bg-[#F6F1E6]'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        comfortIdx === idx ? 'text-[#4E7B4C]' : 'text-[#C2CCC0]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 lg:col-span-3">
              <div className="text-xs font-bold text-[#2F3E2D]">{ui.paceLabel}</div>
              <div className="space-y-1.5">
                {([1, 2] as const).map((freq, idx) => (
                  <button
                    key={freq}
                    type="button"
                    aria-pressed={pacePerWeek === freq}
                    onClick={() => setPacePerWeek(freq)}
                    className={`kp-pressable w-full rounded-xl border px-3 py-2.5 text-xs font-bold cursor-pointer ${
                      pacePerWeek === freq
                        ? 'border-[#9A7222] bg-[#FAF1DA] text-[#5C410C]'
                        : 'border-[#DDD2BE] bg-white text-[#465742] hover:bg-[#FAF6EC]'
                    }`}
                  >
                    {ui.paceOptions[idx]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-[#E5B8AF] bg-[#FDF2F0] px-3.5 py-2 text-xs font-semibold text-[#9E3E2F]">
            {errorMsg}
          </div>
        )}

        {/* Prominent Submit Button -> Opens Pop-Up Result Modal */}
        <div className="flex justify-end">
          <button
            type="submit"
            data-testid="advisor-submit-btn"
            className="kp-pressable inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#4E7B4C] px-6 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#3A5F38] hover:bg-[#416B3F] cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{ui.submitBtn}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {/* Pop-Up Recommendation Result Modal */}
      {resultModalOpen && result && (
        <div
          className="kp-motion-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#1F2D1D]/60 p-4"
          role="dialog"
          aria-modal="true"
          data-testid="advisor-result-popup"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResultModalOpen(false);
          }}
        >
          <div className="kp-motion-modal w-full max-w-lg overflow-hidden rounded-3xl border-2 border-[#A6C89E]/70 bg-[#FFFDF8] shadow-2xl">
            <div
              className="flex items-start justify-between gap-3 px-6 py-4 text-white"
              style={{ backgroundColor: result.accentHex }}
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                  {ui.resultBadge}
                </div>
                <h4 className="font-display mt-0.5 text-lg font-bold">{ui.resultTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setResultModalOpen(false)}
                aria-label={ui.closeBtn}
                className="kp-pressable flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <div className="font-display text-xl font-bold text-[#2F3E2D]">
                  {result.bookTitle}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[#5A6D54]">
                  {result.seriesSubtitle}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E6DEC9] bg-[#FAF6ED] p-3.5 text-xs leading-relaxed text-[#3E4C3B]">
                <span className="font-bold text-[#2F3E2D]">{ui.whyFitLabel}: </span>
                {result.whyFit}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-[#DDE7D8] bg-[#F5FAF2] p-3">
                  <div className="font-semibold text-[#5A6D54]">{ui.durationLabel}</div>
                  <div className="mt-0.5 font-display text-sm font-bold text-[#2F3E2D] tabular-nums">
                    {result.sessionsSummary}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E5D7B6] bg-[#FCF7EC] p-3">
                  <div className="font-semibold text-[#7A6338]">{ui.paceOutLabel}</div>
                  <div className="mt-0.5 font-display text-sm font-bold text-[#4A3B1E] tabular-nums">
                    {result.scheduleSummary}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {result.targetLevelId ? (
                  <button
                    type="button"
                    onClick={() => {
                      setResultModalOpen(false);
                      onInspectBookLevel(result.targetLevelId!);
                    }}
                    className="kp-pressable inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#7CA678]/50 bg-white px-4 py-2 text-xs font-bold text-[#2F3E2D] hover:bg-[#EFF5EC] cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-[#4E7B4C]" aria-hidden="true" />
                    <span>{ui.viewBookBtn}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setResultModalOpen(false);
                      onOpenMontessoriTab();
                    }}
                    className="kp-pressable inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#7CA678]/50 bg-white px-4 py-2 text-xs font-bold text-[#2F3E2D] hover:bg-[#EFF5EC] cursor-pointer"
                  >
                    <Sprout className="h-4 w-4 text-[#4E7B4C]" aria-hidden="true" />
                    <span>Montessori</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setResultModalOpen(false);
                    onBookPlan(result.planId, result.bookTitle);
                  }}
                  className="kp-pressable inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-xs cursor-pointer"
                  style={{ backgroundColor: result.accentHex }}
                >
                  <span>{ui.bookTrialBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
