import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ARRI_CONTACT, ARRI_PROFILE } from '../data/arriProfile';
import {
  OrgEmblemBadge,
  resolveArriCredentialEmblem,
  resolveArriJourneyEmblem,
  resolveKaylaCredentialEmblem,
  resolveKaylaJourneyEmblem,
} from './OrgEmblemBadge';
import {
  CAFE_LOUNGE_UI,
  getCafeDrinkLabel,
  getCafeDrinkMeta,
} from '../data/cafeLoungeConfig';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import {
  CafePartnerRecord,
  fetchCafePartners,
} from '../utils/enrollment';
import {
  ArriCharacter2D,
  CafeDrinkCupSvg,
  CozyCafeBg2D,
  KaylaCharacter2D,
} from './CafeArtwork';
import { ContactChannelsBar } from './ContactChannelsBar';
import { LandmarkModalShell } from './LandmarkModalShell';
import { OwnerQuickAccessModal } from './OwnerQuickAccessModal';

interface HouseOfCoffeeModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  initialTutorId?: string;
  onExploreCurriculum?: () => void;
  onBookTrial?: () => void;
}

type KaylaTab = 'basic' | 'journey' | 'education';
type SpotlightTarget = { kind: 'kayla' } | { kind: 'partner'; partner: CafePartnerRecord };

const ABOUT_UI: Record<
  LangCode,
  {
    modalTitle: string;
    modalSubtitle: string;
    stageHint: string;
    backToCafe: string;
    kaylaBubble: string;
    kaylaGreeting: string;
    partnerBubble: (name: string) => string;
    partnerGreeting: (name: string, specialty: string) => string;
    extraTablesHeading: string;
    tabs: Record<KaylaTab, string>;
    roleLine: string;
    hostTag: string;
    partnerTag: string;
    mbtiHeading: string;
    mbtiSub: string;
    mbtiBadgeLabel: string;
    mbtiNote: string;
    mbtiTraits: Array<{
      code: string;
      primary: string;
      opposite: string;
      pct: number;
      accent: string;
      howItHelps: string;
    }>;
  }
> = {
  vi: {
    modalTitle: 'Giới thiệu · Tiệm Cafe Kayla Phonics',
    modalSubtitle: 'Nhấp vào từng nhân vật trong quán để trò chuyện trực tiếp và xem hồ sơ chi tiết.',
    stageHint: 'Nhấp vào nhân vật đang ngồi ở bàn cafe để mở khung giới thiệu ngay trước màn hình.',
    backToCafe: 'Quay lại quán cafe',
    kaylaBubble: 'Chào ba mẹ! Nhấp vào cô nhé',
    kaylaGreeting:
      '“Chào ba mẹ ghé chơi! Mình là Kayla Phonics (ENTP) — pha một ly cà phê sữa tươi Oatmilk rồi cùng xem cách tư duy hệ thống, sự nhanh nhạy và các ý tưởng học sáng tạo biến giờ học tiếng Anh 1:1 thành chuyến phiêu lưu thú vị cho bé nhé!”',
    partnerBubble: (name) => `Chào ba mẹ! Mình là ${name}`,
    partnerGreeting: (name, specialty) =>
      `“Xin chào ba mẹ! Mình là ${name}, gia sư liên kết tại tiệm cafe chuyên đồng hành cùng bé về ${specialty}. Rất vui được kết nối với gia đình mình!”`,
    extraTablesHeading: 'Các bàn gia sư liên kết khác',
    tabs: {
      basic: 'Thông tin cơ bản',
      journey: 'Hành trình giảng dạy',
      education: 'Học vấn và kinh nghiệm',
    },
    roleLine: 'Gia sư Tiếng Anh 1:1 · Mầm non & Tiểu học · ENTP',
    hostTag: 'Chủ quán',
    partnerTag: 'Gia sư liên kết',
    mbtiHeading: 'Tính cách MBTI · ENTP',
    mbtiSub: 'Người Khám Phá Ý Tưởng — Sôi nổi, sáng tạo, tư duy logic & linh hoạt',
    mbtiBadgeLabel: 'Hồ sơ tự chia sẻ',
    mbtiNote:
      'Phong cách giảng dạy phản ánh đúng năng lượng ENTP: không rập khuôn học vẹt, luôn đặt câu hỏi gợi mở, biến bài học thành trò chơi thông minh nhưng vẫn bám sát lộ trình rõ ràng.',
    mbtiTraits: [
      {
        code: 'E',
        primary: 'Hướng ngoại (E)',
        opposite: 'Hướng nội (I)',
        pct: 74,
        accent: '#5B8759',
        howItHelps: 'Giàu năng lượng, dễ bắt sóng cảm xúc và khuấy động sự tự tin khi bé nói.',
      },
      {
        code: 'N',
        primary: 'Trực giác (N)',
        opposite: 'Thực tế (S)',
        pct: 82,
        accent: '#C66B5B',
        howItHelps: 'Kết nối câu chuyện, hình ảnh & trò chơi sáng tạo thay vì chép bài nhàm chán.',
      },
      {
        code: 'T',
        primary: 'Lý trí (T)',
        opposite: 'Cảm xúc (F)',
        pct: 66,
        accent: '#4F7DB8',
        howItHelps: 'Thiết kế lộ trình Phonics & Writing bài bản, đo lường tiến bộ rõ ràng.',
      },
      {
        code: 'P',
        primary: 'Linh hoạt (P)',
        opposite: 'Nguyên tắc (J)',
        pct: 78,
        accent: '#C9892B',
        howItHelps: 'Ứng biến nhanh theo hứng thú & năng lượng của bé ngay trong từng buổi học.',
      },
    ],
  },
  en: {
    modalTitle: 'About · Kayla Phonics Café',
    modalSubtitle: 'Click any character inside the cozy café to chat directly and open their profile.',
    stageHint: 'Click a seated tutor character to bring their introduction card right in front of you.',
    backToCafe: 'Back to café',
    kaylaBubble: 'Hi there! Click me to chat',
    kaylaGreeting:
      '“Welcome in! I’m Kayla Phonics (ENTP). Grab a glass of creamy oatmilk coffee and let me show you how energetic curiosity, creative games, and structured systems make 1:1 English genuinely fun for kids!”',
    partnerBubble: (name) => `Hi! I’m ${name}`,
    partnerGreeting: (name, specialty) =>
      `“Hello! I’m ${name}, a partner tutor at our café focusing on ${specialty}. Feel free to reach out anytime to chat about your child!”`,
    extraTablesHeading: 'More Partner Tutors',
    tabs: {
      basic: 'Basic Info',
      journey: 'Teaching Journey',
      education: 'Education & Experience',
    },
    roleLine: '1:1 English Tutor · Preschool & Primary · ENTP',
    hostTag: 'Host',
    partnerTag: 'Partner Tutor',
    mbtiHeading: 'MBTI Personality · ENTP',
    mbtiSub: 'The Debater / Idea Explorer — Energetic, inventive, logical & adaptable',
    mbtiBadgeLabel: 'Self-reported',
    mbtiNote:
      'Classrooms reflect real ENTP energy: curious questioning, clever mini-games, flexible pacing, and clear milestone tracking — never dry rote memorization.',
    mbtiTraits: [
      {
        code: 'E',
        primary: 'Extraverted (E)',
        opposite: 'Introverted (I)',
        pct: 74,
        accent: '#5B8759',
        howItHelps: 'Upbeat, conversational energy that draws kids into speaking with confidence.',
      },
      {
        code: 'N',
        primary: 'Intuitive (N)',
        opposite: 'Observant (S)',
        pct: 82,
        accent: '#C66B5B',
        howItHelps: 'Turns phonics & reading into stories, visuals, and big-picture ideas.',
      },
      {
        code: 'T',
        primary: 'Thinking (T)',
        opposite: 'Feeling (F)',
        pct: 66,
        accent: '#4F7DB8',
        howItHelps: 'Structured roadmaps and clear logic behind every book and lesson stage.',
      },
      {
        code: 'P',
        primary: 'Perceiving (P)',
        opposite: 'Judging (J)',
        pct: 78,
        accent: '#C9892B',
        howItHelps: 'Adapts activities on the fly to match your child’s mood and curiosity.',
      },
    ],
  },
  ko: {
    modalTitle: '소개 · Kayla Phonics 카페',
    modalSubtitle: '카페 안 캐릭터를 클릭해 직접 인사하고 상세 프로필을 확인해 보세요.',
    stageHint: '자리에 앉아 있는 튜터를 클릭하면 화면 앞으로 소개 카드가 열립니다.',
    backToCafe: '카페로 돌아가기',
    kaylaBubble: '안녕하세요! 클릭해 주세요',
    kaylaGreeting:
      '“어서 오세요! ENTP 성향의 Kayla Phonics입니다. 부드러운 오트밀크 라떼 커피 한 잔과 함께 호기심 가득한 창의 놀이와 체계적인 1:1 영어 수업을 소개해 드릴게요!”',
    partnerBubble: (name) => `안녕하세요! ${name}입니다`,
    partnerGreeting: (name, specialty) =>
      `“반갑습니다! ${specialty} 수업을 함께하는 연계 튜터 ${name}입니다. 편하게 연락 주세요!”`,
    extraTablesHeading: '다른 연계 튜터',
    tabs: {
      basic: '기본 정보',
      journey: '교육 여정',
      education: '학력 및 경력',
    },
    roleLine: '1:1 영어 튜터 · 유아 및 초등 · ENTP',
    hostTag: '호스트',
    partnerTag: '연계 튜터',
    mbtiHeading: 'MBTI 성격 유형 · ENTP',
    mbtiSub: '아이디어 탐험가 — 밝은 에너지, 창의력, 논리적 구조, 유연함',
    mbtiBadgeLabel: '본인 소개',
    mbtiNote:
      '단순 암기 대신 질문과 놀이로 호기심을 깨우고, 명확한 로드맵으로 실력을 쌓아가는 ENTP식 수업입니다.',
    mbtiTraits: [
      { code: 'E', primary: '외향형 (E)', opposite: '내향형 (I)', pct: 74, accent: '#5B8759', howItHelps: '활기찬 소통으로 아이의 영어 말하기 자신감을 끌어올립니다.' },
      { code: 'N', primary: '직관형 (N)', opposite: '감각형 (S)', pct: 82, accent: '#C66B5B', howItHelps: '스토리와 창의적인 게임으로 파닉스와 읽기를 재미있게 연결합니다.' },
      { code: 'T', primary: '사고형 (T)', opposite: '감정형 (F)', pct: 66, accent: '#4F7DB8', howItHelps: '단계별 커리큘럼과 학습 성과를 체계적으로 설계합니다.' },
      { code: 'P', primary: '인식형 (P)', opposite: '판단형 (J)', pct: 78, accent: '#C9892B', howItHelps: '그날 아이의 컨디션과 흥미에 맞춰 유연하게 활동을 전환합니다.' },
    ],
  },
  zh: {
    modalTitle: '关于 · Kayla Phonics 咖啡屋',
    modalSubtitle: '点击咖啡屋里的任意角色即可打开专属对话介绍卡片。',
    stageHint: '点击坐在桌边的导师，即可在屏幕前直接开启对话与详细资料。',
    backToCafe: '返回咖啡屋',
    kaylaBubble: '你好呀！点我聊聊吧',
    kaylaGreeting:
      '“欢迎来坐！我是 ENTP 性格的 Kayla Phonics。来一杯香浓的燕麦鲜奶咖啡，带你了解我们充满好奇心、创意互动与清晰逻辑的 1对1 英语课！”',
    partnerBubble: (name) => `你好！我是 ${name}`,
    partnerGreeting: (name, specialty) =>
      `“你好呀！我是咖啡屋的合作导师 ${name}，擅长 ${specialty}。欢迎随时联系交流！”`,
    extraTablesHeading: '更多合作导师',
    tabs: {
      basic: '基本信息',
      journey: '教学历程',
      education: '学历与经验',
    },
    roleLine: '1对1 英语导师 · 幼儿与小学 · ENTP',
    hostTag: '店主',
    partnerTag: '合作导师',
    mbtiHeading: 'MBTI 性格 · ENTP',
    mbtiSub: '灵感探索家 — 活泼外向、充满创意、逻辑清晰、灵活应变',
    mbtiBadgeLabel: '自我介绍',
    mbtiNote:
      '拒绝枯燥死记硬背：用启发式提问、聪明小游戏和清晰的学习路线图，点燃孩子的学习热情。',
    mbtiTraits: [
      { code: 'E', primary: '外向 (E)', opposite: '内向 (I)', pct: 74, accent: '#5B8759', howItHelps: '富有感染力的互动氛围，鼓励孩子勇敢开口说英语。' },
      { code: 'N', primary: '直觉 (N)', opposite: '实感 (S)', pct: 82, accent: '#C66B5B', howItHelps: '用故事、图像与创意联想代替机械重复练习。' },
      { code: 'T', primary: '理性 (T)', opposite: '情感 (F)', pct: 66, accent: '#4F7DB8', howItHelps: '教学阶段与进步评估条理分明、结构清晰。' },
      { code: 'P', primary: '感知 (P)', opposite: '判断 (J)', pct: 78, accent: '#C9892B', howItHelps: '根据孩子当天的状态与兴趣灵活调整课堂节奏。' },
    ],
  },
  ja: {
    modalTitle: 'ご案内 · Kayla Phonics カフェ',
    modalSubtitle: 'カフェ内のキャラクターをクリックすると、目の前に紹介カードが開きます。',
    stageHint: 'テーブルの先生をクリックして、直接お話しするようにプロフィールをご覧いただけます。',
    backToCafe: 'カフェに戻る',
    kaylaBubble: 'こんにちは！クリックしてね',
    kaylaGreeting:
      '“ようこそ！ENTPタイプの Kayla Phonics です。まろやかなオーツミルクコーヒーと一緒に、好奇心とアイデアにあふれた1対1英語レッスンをご紹介します！”',
    partnerBubble: (name) => `こんにちは！${name}です`,
    partnerGreeting: (name, specialty) =>
      `“はじめまして！${specialty}を担当する連携チューターの ${name} です。お気軽にご連絡くださいね！”`,
    extraTablesHeading: 'その他の連携チューター',
    tabs: {
      basic: '基本情報',
      journey: '指導経歴',
      education: '学歴・経験',
    },
    roleLine: '1対1 英語チューター · 幼児・小学生 · ENTP',
    hostTag: 'ホスト',
    partnerTag: '連携チューター',
    mbtiHeading: 'MBTI 性格タイプ · ENTP',
    mbtiSub: 'アイデア探求家 — 明るい行動力・創造性・論理的思考・柔軟さ',
    mbtiBadgeLabel: '自己紹介',
    mbtiNote:
      '丸暗記ではなく、問いかけと工夫あるゲームで興味を引き出し、明確なロードマップで着実に伸ばすレッスンです。',
    mbtiTraits: [
      { code: 'E', primary: '外向型 (E)', opposite: '内向型 (I)', pct: 74, accent: '#5B8759', howItHelps: '明るいテンポで、お子さまの「話してみたい」を引き出します。' },
      { code: 'N', primary: '直感型 (N)', opposite: '感覚型 (S)', pct: 82, accent: '#C66B5B', howItHelps: '物語やビジュアル遊びを通して楽しくフォニックスを定着させます。' },
      { code: 'T', primary: '思考型 (T)', opposite: '感情型 (F)', pct: 66, accent: '#4F7DB8', howItHelps: 'カリキュラムと進捗の見える化で論理的にサポートします。' },
      { code: 'P', primary: '知覚型 (P)', opposite: '判断型 (J)', pct: 78, accent: '#C9892B', howItHelps: 'その日の気分や興味に合わせて柔軟にレッスンを調整します。' },
    ],
  },
};

function resolveKakaoHref(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

function isArriTutor(partner: CafePartnerRecord): boolean {
  return partner.tutorName.trim().toLowerCase().includes('arri');
}

const SUN_MOTES = [
  { top: '18%', left: '24%', size: 6, delay: '0s' },
  { top: '34%', left: '38%', size: 5, delay: '-2.1s' },
  { top: '26%', left: '46%', size: 7, delay: '-3.8s' },
  { top: '42%', left: '20%', size: 4, delay: '-1.4s' },
  { top: '22%', left: '62%', size: 5, delay: '-4.2s' },
  { top: '38%', left: '72%', size: 6, delay: '-2.7s' },
];

export const HouseOfCoffeeModal: React.FC<HouseOfCoffeeModalProps> = ({
  open,
  onClose,
  lang,
  initialTutorId,
  onExploreCurriculum,
  onBookTrial,
}) => {
  const t = TOWN_TRANSLATIONS[lang].coffee;
  const cafeUi = CAFE_LOUNGE_UI[lang] ?? CAFE_LOUNGE_UI.vi;
  const ui = ABOUT_UI[lang] ?? ABOUT_UI.vi;
  const common = TOWN_TRANSLATIONS[lang].common;

  const [tab, setTab] = useState<KaylaTab>('basic');
  const [arriTab, setArriTab] = useState<KaylaTab>('basic');
  const [partners, setPartners] = useState<CafePartnerRecord[]>([]);
  const [spotlight, setSpotlight] = useState<SpotlightTarget | null>(null);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const arriContent = ARRI_PROFILE[lang] ?? ARRI_PROFILE.vi;

  const loadPartners = useCallback(async () => {
    try {
      const items = await fetchCafePartners();
      setPartners(items);
      if (initialTutorId && initialTutorId !== 'whale-lagoon') {
        const matched = items.find((p) => p.id === initialTutorId) ?? null;
        if (matched) setSpotlight({ kind: 'partner', partner: matched });
      }
    } catch {
      // Keep the café serene when offline
    }
  }, [initialTutorId]);

  useEffect(() => {
    if (!open) return;
    setTab('basic');
    setSpotlight(null);
    void loadPartners();
  }, [loadPartners, open]);

  // Capture Escape when spotlight is open so only the spotlight closes first
  useEffect(() => {
    if (!spotlight) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSpotlight(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [spotlight]);

  // Featured right-seat tutor inside the 2D café scene (prefer Arri, else first partner)
  const featuredPartner = useMemo(() => {
    return partners.find((p) => isArriTutor(p)) ?? partners[0] ?? null;
  }, [partners]);

  const extraPartners = useMemo(() => {
    if (!featuredPartner) return [];
    return partners.filter((p) => p.id !== featuredPartner.id);
  }, [featuredPartner, partners]);

  const renderPartnerPortrait = (partner: CafePartnerRecord, className: string) => {
    if (isArriTutor(partner)) {
      return <ArriCharacter2D className={className} alt={partner.tutorName} />;
    }
    const drink = getCafeDrinkMeta(partner.drinkType);
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{
          background: `radial-gradient(circle at 50% 40%, #FFFDF8 0%, ${drink.cupHex} 100%)`,
        }}
      >
        <CafeDrinkCupSvg drinkType={drink.id} size={96} />
      </div>
    );
  };

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={ui.modalTitle}
      subtitle={ui.modalSubtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#F5EADC]"
      maxWidthClass="max-w-5xl"
      watermarkVariant="cafe"
      theme="cafe"
      headerExtra={
        <button
          type="button"
          onClick={() => setOwnerOpen(true)}
          aria-label="Manage"
          title="Manage"
          data-testid="cafe-owner-btn"
          className="kp-pressable flex h-8 w-8 items-center justify-center rounded-xl border border-[#CBB390]/55 bg-white/85 text-[#6C5236] hover:bg-white cursor-pointer"
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      }
    >
      <OwnerQuickAccessModal
        open={ownerOpen}
        onClose={() => {
          setOwnerOpen(false);
          void loadPartners();
        }}
        initialSection="cafe"
        title={ui.modalTitle}
      />

      <div className="space-y-4" data-testid="about-kayla-editorial">
        {/* Interactive Animated 2D Cozy Game Café Stage */}
        <div className="relative overflow-hidden rounded-[28px] border-2 border-[#DEC8A8] bg-[#F5EAD7] shadow-[0_14px_38px_rgba(88,63,36,0.12)]">
          {/* Background + ambient animated layers */}
          <div className="relative aspect-[16/10] min-h-[370px] max-h-[520px] w-full sm:min-h-[430px]">
            <CozyCafeBg2D
              className={`h-full w-full object-cover object-center transition-all duration-300 ${
                spotlight ? 'scale-[1.03] blur-[3px] brightness-75' : ''
              }`}
              alt="Tiệm Cafe Kayla Phonics"
            />

            {/* Soft warm pendant lamp glows (animated gently like a cozy game GIF) */}
            <div
              aria-hidden="true"
              className="kp-lamp-glow pointer-events-none absolute left-[31%] top-[10%] h-24 w-24 rounded-full bg-[#FFE49B]/55 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="kp-lamp-glow pointer-events-none absolute left-[74%] top-[8%] h-28 w-28 rounded-full bg-[#FFE08A]/50 blur-2xl"
              style={{ animationDelay: '-2.2s' }}
            />

            {/* Drifting golden sunlight motes */}
            {SUN_MOTES.map((mote, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="kp-sunlight-mote pointer-events-none absolute rounded-full bg-[#FFF7D1]"
                style={{
                  top: mote.top,
                  left: mote.left,
                  width: mote.size,
                  height: mote.size,
                  animationDelay: mote.delay,
                }}
              />
            ))}

            {/* Gentle bottom gradient scrim for legible hint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#3B2A1A]/55 via-[#3B2A1A]/15 to-transparent"
            />

            {/* CLICKABLE ANIMATED CHARACTER 1: KAYLA PHONICS (Left sunlit window table) */}
            <button
              type="button"
              onClick={() => {
                setTab('basic');
                setSpotlight({ kind: 'kayla' });
              }}
              data-testid="cafe-char-kayla"
              className="group absolute bottom-[11%] left-[14%] sm:left-[20%] z-10 flex flex-col items-center cursor-pointer focus-visible:outline-none"
              aria-label="Kayla Phonics"
            >
              {/* Floating comic speech bubble (clickable as part of the character button) */}
              <div className="kp-speech-bounce absolute -top-11 left-1/2 whitespace-nowrap rounded-2xl border border-[#D4C3A3] bg-[#FFFDF8]/96 px-3 py-1.5 text-[11px] font-bold text-[#3D2E21] shadow-md transition-transform group-hover:scale-105">
                <span>{ui.kaylaBubble}</span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-[#D4C3A3] bg-[#FFFDF8]"
                />
              </div>

              {/* Animated cute 2D die-cut portrait standee */}
              <div className="kp-char-breathe relative">
                <div className="h-[136px] w-[136px] overflow-hidden rounded-[30px] border-4 border-[#FFFDF8] bg-[#FBF6EC] shadow-[0_12px_26px_rgba(70,46,24,0.28)] transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:scale-[1.06] group-hover:ring-4 group-hover:ring-[#FFE29A]/70 sm:h-[178px] sm:w-[178px]">
                  <KaylaCharacter2D
                    className="h-full w-full object-cover object-top"
                    alt="Kayla Phonics"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFFDF8] bg-[#F6EFE2] shadow-md"
                >
                  <CafeDrinkCupSvg drinkType="latte" size={24} />
                </span>
              </div>

              {/* Wooden game nameplate */}
              <div className="mt-2.5 flex flex-col items-center rounded-xl border border-[#C9AD88] bg-[#FFFDF7]/95 px-3.5 py-1 shadow-md">
                <span className="font-display text-xs font-bold leading-tight text-[#332418] sm:text-sm">
                  Kayla Phonics
                </span>
                <span className="text-[10px] font-semibold text-[#5B8759]">
                  {ui.hostTag} · {getCafeDrinkLabel('latte', lang)}
                </span>
              </div>
            </button>

            {/* CLICKABLE ANIMATED CHARACTER 2: ARRI / FEATURED PARTNER TUTOR (Right tea table) */}
            {featuredPartner && (
              <button
                type="button"
                onClick={() => {
                  setArriTab('basic');
                  setSpotlight({ kind: 'partner', partner: featuredPartner });
                }}
                data-testid={`cafe-char-${featuredPartner.id}`}
                className="group absolute bottom-[10%] right-[10%] sm:right-[14%] z-10 flex flex-col items-center cursor-pointer focus-visible:outline-none"
                aria-label={featuredPartner.tutorName}
              >
                {/* Floating comic speech bubble (clickable as part of the character button) */}
                <div
                  className="kp-speech-bounce absolute -top-11 left-1/2 whitespace-nowrap rounded-2xl border border-[#C6D8BA] bg-[#FFFDF8]/96 px-3 py-1.5 text-[11px] font-bold text-[#2F462D] shadow-md transition-transform group-hover:scale-105"
                  style={{ animationDelay: '-1.3s' }}
                >
                  <span>{ui.partnerBubble(featuredPartner.tutorName)}</span>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-[#C6D8BA] bg-[#FFFDF8]"
                  />
                </div>

                {/* Animated cute 2D die-cut portrait standee */}
                <div className="kp-char-breathe-alt relative">
                  <div className="h-[136px] w-[136px] overflow-hidden rounded-[30px] border-4 border-[#FFFDF8] bg-[#FBF6EC] shadow-[0_12px_26px_rgba(70,46,24,0.28)] transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:scale-[1.06] group-hover:ring-4 group-hover:ring-[#BDD6A6]/85 sm:h-[178px] sm:w-[178px]">
                    {renderPartnerPortrait(featuredPartner, 'h-full w-full object-cover object-top')}
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFFDF8] bg-[#F2F0DF] shadow-md"
                  >
                    <CafeDrinkCupSvg drinkType={featuredPartner.drinkType || 'genmaicha'} size={24} />
                  </span>
                </div>

                {/* Wooden game nameplate */}
                <div className="mt-2.5 flex flex-col items-center rounded-xl border border-[#C6D4B8] bg-[#FFFDF7]/95 px-3.5 py-1 shadow-md">
                  <span className="font-display text-xs font-bold leading-tight text-[#2E3C2B] sm:text-sm">
                    {featuredPartner.tutorName}
                  </span>
                  <span className="text-[10px] font-semibold text-[#567D4F] whitespace-nowrap">
                    {ui.partnerTag} · {getCafeDrinkLabel(featuredPartner.drinkType || 'genmaicha', lang)}
                  </span>
                </div>
              </button>
            )}

            {/* Bottom stage guidance bar */}
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center px-3">
              <p className="rounded-full bg-[#3A2919]/75 px-4 py-1 text-[11px] font-medium text-[#FFF9EC] backdrop-blur-[2px]">
                {ui.stageHint}
              </p>
            </div>
          </div>
        </div>

        {/* Extra linked tutors beyond the two featured café seats */}
        {extraPartners.length > 0 && (
          <section className="space-y-2.5">
            <h4 className="font-display text-sm font-bold text-[#3D2E21]">
              {ui.extraTablesHeading} ({extraPartners.length})
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {extraPartners.map((partner) => {
                const drink = getCafeDrinkMeta(partner.drinkType);
                return (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => setSpotlight({ kind: 'partner', partner })}
                    className="kp-pressable flex items-center gap-3 rounded-2xl border border-[#DFCEB5] bg-[#FFFDF8] p-3 text-left shadow-xs hover:border-[#5B8759] cursor-pointer"
                  >
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: drink.cupHex,
                        borderColor: drink.accentHex + '55',
                      }}
                    >
                      <CafeDrinkCupSvg drinkType={drink.id} size={32} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-sm font-bold text-[#33271D]">
                        {partner.tutorName}
                      </div>
                      <div className="truncate text-[11px] font-semibold text-[#5B8759]">
                        {partner.specialty}
                      </div>
                      <div className="truncate text-[10.5px] text-[#7A634C]">{partner.area}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* GAME-STYLE CHARACTER SPOTLIGHT / VISUAL-NOVEL ENCOUNTER POP-UP (Portaled cleanly to document.body) */}
      {spotlight &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="kp-motion-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[#281F16]/65 p-3 backdrop-blur-[3px] sm:p-5"
            role="dialog"
            aria-modal="true"
            data-testid={
              spotlight.kind === 'kayla'
                ? 'cafe-spotlight-kayla'
                : `cafe-spotlight-partner-${spotlight.partner.id}`
            }
            onClick={(e) => {
              if (e.target === e.currentTarget) setSpotlight(null);
            }}
          >
          <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-y-auto rounded-[28px] border-2 border-[#DEC6A2] bg-[#FAF4E8] shadow-[0_24px_70px_rgba(32,21,11,0.45)] md:flex-row md:overflow-hidden">
            {/* Close button */}
            <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSpotlight(null)}
                aria-label={common.close}
                className="kp-pressable flex h-9 w-9 items-center justify-center rounded-full border border-[#D4BEA0] bg-[#FFFDF8]/95 text-[#4A3828] shadow-sm hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* LEFT: Hero Animated Character Portrait Stepping Front-and-Center */}
            <div className="relative flex shrink-0 flex-row items-center gap-4 bg-gradient-to-b from-[#F4E6CF] via-[#EFE0C6] to-[#E6D1AE] px-4 pb-4 pt-14 sm:px-6 md:w-[33%] md:flex-col md:justify-center md:gap-0 md:pb-6 md:pt-12 lg:w-[34%] lg:px-7">
              <button
                type="button"
                onClick={() => setSpotlight(null)}
                data-testid="cafe-spotlight-back"
                className="kp-pressable absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#CEB696] bg-[#FFFDF8]/95 px-3 py-1.5 text-[11px] font-bold text-[#4A3828] shadow-xs hover:bg-white cursor-pointer md:left-4 md:top-4"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ui.backToCafe}</span>
              </button>

              <div className="kp-portrait-hero-in shrink-0 md:mt-2">
                <div className="kp-char-breathe relative">
                  <div className="h-24 w-24 overflow-hidden rounded-[22px] border-3 border-[#FFFDF8] bg-[#FBF6EC] shadow-[0_12px_28px_rgba(70,46,24,0.24)] md:h-44 md:w-44 md:rounded-[30px] md:border-4 lg:h-56 lg:w-56">
                    {spotlight.kind === 'kayla' ? (
                      <KaylaCharacter2D
                        className="h-full w-full object-cover object-top"
                        alt="Kayla Phonics"
                      />
                    ) : (
                      renderPartnerPortrait(
                        spotlight.partner,
                        'h-full w-full object-cover object-top'
                      )
                    )}
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FFFDF8] bg-[#FFF8EB] shadow-md md:-bottom-2 md:-right-2 md:h-11 md:w-11"
                  >
                    <CafeDrinkCupSvg
                      drinkType={
                        spotlight.kind === 'kayla'
                          ? 'latte'
                          : spotlight.partner.drinkType || 'genmaicha'
                      }
                      size={24}
                    />
                  </span>
                </div>
              </div>

              <div className="min-w-0 text-left md:mt-4 md:text-center">
                <div className="inline-block text-[11px] font-bold text-[#4C7549] md:rounded-full md:bg-[#FFFDF8]/90 md:px-3 md:py-0.5 md:shadow-xs">
                  {spotlight.kind === 'kayla' ? ui.hostTag : ui.partnerTag}
                </div>
                <h3 className="font-display mt-0.5 text-xl font-bold text-[#332418] md:mt-1.5 md:text-2xl">
                  {spotlight.kind === 'kayla' ? 'Kayla Phonics' : spotlight.partner.tutorName}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[#6B543E]">
                  {spotlight.kind === 'kayla'
                    ? getCafeDrinkLabel('latte', lang)
                    : getCafeDrinkLabel(spotlight.partner.drinkType || 'genmaicha', lang)}
                </p>
              </div>
            </div>

            {/* RIGHT: Visual-Novel Dialogue & Profile Info Box */}
            <div className="kp-dialogue-pop flex-1 bg-[#FFFDF8] p-4 sm:p-5 md:max-h-[90vh] md:overflow-y-auto md:p-6">
              {spotlight.kind === 'kayla' ? (
                <div className="space-y-5">
                  {/* Direct spoken dialogue bubble */}
                  <div className="rounded-2xl border border-[#DFD0B8] bg-[#FBF6EB] p-4">
                    <div className="text-[11px] font-bold text-[#5B8759]">{ui.roleLine}</div>
                    <p className="mt-1 text-sm italic leading-relaxed text-[#3F3124]">
                      {ui.kaylaGreeting}
                    </p>
                    <p className="mt-2 text-xs font-medium text-[#7B6550]">{t.metaLine}</p>
                  </div>

                  {/* Clean underline tabs */}
                  <div
                    role="tablist"
                    aria-label="Kayla Phonics profile tabs"
                    className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[#E6DAC8]"
                  >
                    {(['basic', 'journey', 'education'] as KaylaTab[]).map((key) => {
                      const active = tab === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          data-testid={`about-tab-${key}`}
                          onClick={() => setTab(key)}
                          className={`relative pb-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap sm:text-[13px] ${
                            active
                              ? 'text-[#3D5D38]'
                              : 'text-[#806E5B] hover:text-[#3D2E21]'
                          }`}
                        >
                          <span>{ui.tabs[key]}</span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-[-1px] left-0 right-0 h-[2.5px] rounded-full bg-[#5B8759]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {tab === 'basic' && (
                    <div className="kp-motion-panel space-y-4" data-testid="about-panel-basic">
                      <p className="text-sm leading-[1.75] text-[#43372C]">{t.bio}</p>

                      <div className="grid grid-cols-2 gap-y-3 border-y border-[#E6DAC8] py-3.5 sm:grid-cols-4 sm:divide-x sm:divide-[#E6DAC8]">
                        {t.stats.map((s) => (
                          <div key={s.label} className="text-center sm:px-2">
                            <div className="font-display text-xl font-bold text-[#3D5D38] tabular-nums">
                              {s.value}
                            </div>
                            <div className="mt-0.5 text-[11px] font-medium text-[#6C5C4C]">
                              {s.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* MBTI · ENTP Interactive 4-Axis Personality Chart */}
                      <section
                        data-testid="kayla-mbti-entp-chart"
                        aria-label="MBTI ENTP Personality Chart"
                        className="rounded-2xl border border-[#DFCEB5] bg-[#FAF4E8]/90 p-4 shadow-xs"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#3D5D38] font-display text-base font-bold tracking-wider text-[#FFFDF8] shadow-xs">
                              ENTP
                            </div>
                            <div>
                              <h4 className="font-display text-sm font-bold text-[#2F3F2C]">
                                {ui.mbtiHeading}
                              </h4>
                              <p className="text-[11px] font-medium text-[#6E5C48]">{ui.mbtiSub}</p>
                            </div>
                          </div>
                          <span className="rounded-full border border-[#D4BEA0] bg-[#FFFDF8] px-2.5 py-0.5 text-[10px] font-semibold text-[#7A634C]">
                            {ui.mbtiBadgeLabel}
                          </span>
                        </div>

                        <div className="mt-3.5 space-y-3">
                          {ui.mbtiTraits.map((trait) => (
                            <div key={trait.code} className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-bold text-[#2F3F2C]">
                                  {trait.primary}{' '}
                                  <span
                                    className="font-display tabular-nums"
                                    style={{ color: trait.accent }}
                                  >
                                    {trait.pct}%
                                  </span>
                                </span>
                                <span className="font-medium text-[#8B7864]">
                                  {trait.opposite} {100 - trait.pct}%
                                </span>
                              </div>
                              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#E8DCCA]">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{
                                    width: `${trait.pct}%`,
                                    backgroundColor: trait.accent,
                                  }}
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute bottom-0 top-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-[#FFFDF8]/85"
                                />
                              </div>
                              <p className="text-[10.5px] leading-snug text-[#635241]">
                                {trait.howItHelps}
                              </p>
                            </div>
                          ))}
                        </div>

                        <p className="mt-3 border-t border-dashed border-[#DFCEB5] pt-2.5 text-[11px] leading-relaxed text-[#54473B]">
                          {ui.mbtiNote}
                        </p>
                      </section>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex items-start gap-2.5">
                          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#5B8759]" aria-hidden="true" />
                          <div>
                            <div className="text-xs font-bold text-[#2F3F2C]">{t.overviewCards.whatIsTitle}</div>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#5C4E41]">
                              {t.overviewCards.whatIsDesc}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#C66B5B]" aria-hidden="true" />
                          <div>
                            <div className="text-xs font-bold text-[#2F3F2C]">{t.overviewCards.audienceTitle}</div>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#5C4E41]">
                              {t.overviewCards.audienceDesc}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#4F7DB8]" aria-hidden="true" />
                          <div>
                            <div className="text-xs font-bold text-[#2F3F2C]">
                              {t.overviewCards.phonicsMontessoriTitle}
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#5C4E41]">
                              {t.overviewCards.phonicsMontessoriDesc}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#C9892B]" aria-hidden="true" />
                          <div>
                            <div className="text-xs font-bold text-[#2F3F2C]">
                              {t.overviewCards.oneOnOneTitle}
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#5C4E41]">
                              {t.overviewCards.oneOnOneDesc}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === 'journey' && (
                    <div
                      className="kp-motion-panel relative space-y-4 border-l-2 border-[#D4E2CE] pl-5"
                      data-testid="about-panel-journey"
                    >
                      {t.journey.map((item) => (
                        <div key={item.id} className="relative flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="absolute -left-[27px] top-3 h-3 w-3 rounded-full border-2 border-[#FFFDF8] bg-[#5B8759]"
                          />
                          <OrgEmblemBadge
                            emblem={resolveKaylaJourneyEmblem(item.id)}
                            className="mt-0.5"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#5B8759] tabular-nums">
                              <span>{item.period}</span>
                              <span aria-hidden="true" className="text-[#B8AB98]">
                                ·
                              </span>
                              <span className="text-[#7D664E]">{item.place}</span>
                            </div>
                            <h4 className="font-display mt-0.5 text-base font-bold text-[#2F3F2C]">
                              {item.role}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#54473B]">{item.summary}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {tab === 'education' && (
                    <div
                      className="kp-motion-panel divide-y divide-[#E7DAC6]"
                      data-testid="about-panel-education"
                    >
                      {t.credentials.map((cred) => (
                        <div key={cred.title} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                          <OrgEmblemBadge
                            emblem={resolveKaylaCredentialEmblem(cred.title)}
                            className="mt-0.5"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-[#8A6D47] tabular-nums">
                              {cred.period}
                            </div>
                            <h4 className="font-display text-base font-bold text-[#2F3F2C]">
                              {cred.title}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#54473B]">
                              {cred.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 border-t border-[#E6DAC8] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <ContactChannelsBar lang={lang} variant="compact" popoverPosition="top" />
                    <div className="flex flex-wrap items-center gap-2">
                      {onExploreCurriculum && (
                        <button
                          type="button"
                          onClick={onExploreCurriculum}
                          className="kp-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#7CA678]/45 bg-white px-3.5 py-1.5 text-xs font-bold text-[#3E4C3B] hover:bg-[#F2F7EE] cursor-pointer whitespace-nowrap"
                        >
                          <span>{t.ctaExploreCurriculum}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      {onBookTrial && (
                        <button
                          type="button"
                          onClick={onBookTrial}
                          className="kp-pressable inline-flex min-h-[38px] items-center rounded-xl bg-[#C66B5B] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#AE5849] cursor-pointer whitespace-nowrap"
                        >
                          {t.ctaBookTrial}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : isArriTutor(spotlight.partner) ? (
                <div className="space-y-5" data-testid="arri-spotlight-profile">
                  {/* Direct spoken greeting bubble from Arri (ENFJ · Genmaicha) */}
                  <div className="rounded-2xl border border-[#C6D8BA] bg-[#F4F8EF] p-4">
                    <div className="text-[11px] font-bold text-[#4C7A4A]">
                      {arriContent.roleLine}
                    </div>
                    <p className="mt-1 text-sm italic leading-relaxed text-[#2F3F2D]">
                      {arriContent.greeting}
                    </p>
                    <p className="mt-2 text-xs font-medium text-[#5A6E56]">
                      {arriContent.metaLine}
                    </p>
                  </div>

                  {/* Clean underline tabs for Arri */}
                  <div
                    role="tablist"
                    aria-label="Arri profile tabs"
                    className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[#E6DAC8]"
                  >
                    {(['basic', 'journey', 'education'] as KaylaTab[]).map((key) => {
                      const active = arriTab === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          data-testid={`arri-tab-${key}`}
                          onClick={() => setArriTab(key)}
                          className={`relative pb-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap sm:text-[13px] ${
                            active
                              ? 'text-[#3D5D38]'
                              : 'text-[#806E5B] hover:text-[#3D2E21]'
                          }`}
                        >
                          <span>{ui.tabs[key]}</span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-[-1px] left-0 right-0 h-[2.5px] rounded-full bg-[#5E9E6E]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {arriTab === 'basic' && (
                    <div className="kp-motion-panel space-y-4" data-testid="arri-panel-basic">
                      <div>
                        <div className="text-xs font-bold text-[#4C7A4A]">
                          {arriContent.fullName}
                        </div>
                        <p className="mt-1 text-sm leading-[1.75] text-[#43372C]">
                          {arriContent.bio}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-y-3 border-y border-[#E6DAC8] py-3.5 sm:grid-cols-4 sm:divide-x sm:divide-[#E6DAC8]">
                        {arriContent.stats.map((s) => (
                          <div key={s.label} className="text-center sm:px-2">
                            <div className="font-display text-xl font-bold text-[#3D6A43] tabular-nums">
                              {s.value}
                            </div>
                            <div className="mt-0.5 text-[11px] font-medium text-[#6C5C4C]">
                              {s.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* MBTI · ENFJ Interactive 4-Axis Personality Chart */}
                      <section
                        data-testid="arri-mbti-enfj-chart"
                        aria-label="MBTI ENFJ Personality Chart"
                        className="rounded-2xl border border-[#CBDCC2] bg-[#F3F8EE]/90 p-4 shadow-xs"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#4E7E53] font-display text-base font-bold tracking-wider text-[#FFFDF8] shadow-xs">
                              ENFJ
                            </div>
                            <div>
                              <h4 className="font-display text-sm font-bold text-[#2F3F2C]">
                                {arriContent.mbtiHeading}
                              </h4>
                              <p className="text-[11px] font-medium text-[#5A6D57]">
                                {arriContent.mbtiSub}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full border border-[#BDD3B2] bg-[#FFFDF8] px-2.5 py-0.5 text-[10px] font-semibold text-[#546B4F]">
                            {arriContent.mbtiBadgeLabel}
                          </span>
                        </div>

                        <div className="mt-3.5 space-y-3">
                          {arriContent.mbtiTraits.map((trait) => (
                            <div key={trait.code} className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-bold text-[#2F3F2C]">
                                  {trait.primary}{' '}
                                  <span
                                    className="font-display tabular-nums"
                                    style={{ color: trait.accent }}
                                  >
                                    {trait.pct}%
                                  </span>
                                </span>
                                <span className="font-medium text-[#7D8A78]">
                                  {trait.opposite} {100 - trait.pct}%
                                </span>
                              </div>
                              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#DCE6D5]">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{
                                    width: `${trait.pct}%`,
                                    backgroundColor: trait.accent,
                                  }}
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute bottom-0 top-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-[#FFFDF8]/85"
                                />
                              </div>
                              <p className="text-[10.5px] leading-snug text-[#546350]">
                                {trait.howItHelps}
                              </p>
                            </div>
                          ))}
                        </div>

                        <p className="mt-3 border-t border-dashed border-[#CBDCC2] pt-2.5 text-[11px] leading-relaxed text-[#485745]">
                          {arriContent.mbtiNote}
                        </p>
                      </section>

                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DFCEB5] bg-[#FAF5EB] px-3.5 py-2.5 text-xs text-[#4C3F30]">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#5E9E6E]" aria-hidden="true" />
                        <span className="font-bold">{arriContent.interestsLabel}:</span>
                        <span>{arriContent.interestsValue}</span>
                      </div>
                    </div>
                  )}

                  {arriTab === 'journey' && (
                    <div
                      className="kp-motion-panel relative space-y-4 border-l-2 border-[#C8DDC0] pl-5"
                      data-testid="arri-panel-journey"
                    >
                      {arriContent.journey.map((item) => (
                        <div key={item.id} className="relative flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="absolute -left-[27px] top-3 h-3 w-3 rounded-full border-2 border-[#FFFDF8] bg-[#5E9E6E]"
                          />
                          <OrgEmblemBadge
                            emblem={resolveArriJourneyEmblem(item.id)}
                            className="mt-0.5"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#4C7A4A] tabular-nums">
                              <span>{item.period}</span>
                              <span aria-hidden="true" className="text-[#B8AB98]">
                                ·
                              </span>
                              <span className="text-[#6F5E4A]">{item.place}</span>
                            </div>
                            <h4 className="font-display mt-0.5 text-base font-bold text-[#2F3F2C]">
                              {item.role}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#54473B]">
                              {item.summary}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {arriTab === 'education' && (
                    <div
                      className="kp-motion-panel divide-y divide-[#E7DAC6]"
                      data-testid="arri-panel-education"
                    >
                      {arriContent.credentials.map((cred) => (
                        <div
                          key={cred.title}
                          className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
                        >
                          <OrgEmblemBadge
                            emblem={resolveArriCredentialEmblem(cred.title, cred.description)}
                            className="mt-0.5"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-[#6E7E46] tabular-nums">
                              {cred.period}
                            </div>
                            <h4 className="font-display text-base font-bold text-[#2F3F2C]">
                              {cred.title}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#54473B]">
                              {cred.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-3 border-t border-[#E6DAC8] pt-4">
                    {/* Arri's open tuition & monthly capacity strip */}
                    <div
                      data-testid="arri-tuition-capacity"
                      className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#C6D8BA] bg-[#F4F8EF] p-3.5 sm:grid-cols-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#4C7A4A] border border-[#C6D8BA] shadow-xs">
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-semibold text-[#5A6E56]">
                            {arriContent.tuitionLabel}
                          </div>
                          <div className="font-display text-sm font-bold text-[#2F4A2D] tabular-nums">
                            {arriContent.tuitionValue}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#4C7A4A] border border-[#C6D8BA] shadow-xs">
                          <Users className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-semibold text-[#5A6E56]">
                            {arriContent.capacityLabel}
                          </div>
                          <div className="font-display text-sm font-bold text-[#2F4A2D]">
                            {arriContent.capacityValue}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#5A6E56]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#5E9E6E]" aria-hidden="true" />
                        <span>{spotlight.partner.area}</span>
                      </span>
                      <span className="text-[11px] font-medium text-[#6C5C4C]">
                        {arriContent.contactNote}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={spotlight.partner.zaloUrl || ARRI_CONTACT.zaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="arri-zalo-link"
                        className="kp-pressable inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0068FF] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#0056D6]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {cafeUi.contactZalo} ({ARRI_CONTACT.phoneDisplay})
                        </span>
                        <ExternalLink className="h-3 w-3 opacity-85" aria-hidden="true" />
                      </a>
                      <a
                        href={`mailto:${ARRI_CONTACT.email}`}
                        className="kp-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C6D4B8] bg-white px-4 py-2 text-xs font-bold text-[#3C5639] shadow-xs"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#B44438]" aria-hidden="true" />
                        <span>
                          {arriContent.contactEmailLabel} ({ARRI_CONTACT.email})
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Spoken greeting bubble from other Partner Tutor */}
                  <div className="rounded-2xl border border-[#E5C9B9] bg-[#FDF5EF] p-4">
                    <div className="text-xs font-bold text-[#B9624F]">
                      {spotlight.partner.specialty}
                    </div>
                    <p className="mt-1 text-sm italic leading-relaxed text-[#462F24]">
                      {ui.partnerGreeting(
                        spotlight.partner.tutorName,
                        spotlight.partner.specialty
                      )}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5644]">
                      <MapPin className="h-4 w-4 text-[#B9624F]" aria-hidden="true" />
                      <span>{spotlight.partner.area}</span>
                    </div>
                    <p className="text-sm leading-[1.78] text-[#45382C]">
                      {spotlight.partner.bio}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 border-t border-[#EADFD0] pt-4">
                    {spotlight.partner.zaloUrl && (
                      <a
                        href={spotlight.partner.zaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="kp-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0068FF] px-4 py-2 text-xs font-bold text-white shadow-xs"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{cafeUi.contactZalo}</span>
                      </a>
                    )}
                    {spotlight.partner.kakaoUrl &&
                      (resolveKakaoHref(spotlight.partner.kakaoUrl) ? (
                        <a
                          href={resolveKakaoHref(spotlight.partner.kakaoUrl)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="kp-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FEE500] px-4 py-2 text-xs font-bold text-[#3A2900] shadow-xs"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cafeUi.contactKakao}</span>
                        </a>
                      ) : (
                        <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFC62F] bg-[#FFF8C8] px-4 py-2 text-xs font-bold text-[#4A3700]">
                          <span>
                            {cafeUi.contactKakao}: {spotlight.partner.kakaoUrl}
                          </span>
                        </span>
                      ))}
                    {spotlight.partner.linkUrl && (
                      <a
                        href={spotlight.partner.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="kp-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBB69A] bg-white px-4 py-2 text-xs font-bold text-[#4A3B2D]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{cafeUi.contactWebsite}</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          </div>,
          document.body
        )}
    </LandmarkModalShell>
  );
};
