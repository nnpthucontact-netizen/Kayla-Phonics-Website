import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
  X,
  ZoomIn,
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
    prevPageShort: string;
    nextPageShort: string;
    roleLine: string;
    hostTag: string;
    partnerTag: string;
    orgIntroLabel: string;
    orgPrestigeLabel: string;
    roleDetailLabel: string;
    viewProofLabel: string;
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
    prevPageShort: 'Trang trước',
    nextPageShort: 'Trang sau',
    roleLine: 'Gia sư Tiếng Anh 1:1 · Mầm non & Tiểu học · ENTP',
    hostTag: 'Chủ quán',
    partnerTag: 'Gia sư liên kết',
    orgIntroLabel: 'Giới thiệu tổ chức',
    orgPrestigeLabel: 'Quy mô & Tầm vóc',
    roleDetailLabel: 'Vai trò & Thành tích',
    viewProofLabel: 'Xem ảnh chứng nhận / hoạt động',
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
    prevPageShort: 'Previous',
    nextPageShort: 'Next',
    roleLine: '1:1 English Tutor · Preschool & Primary · ENTP',
    hostTag: 'Host',
    partnerTag: 'Partner Tutor',
    orgIntroLabel: 'About the organization',
    orgPrestigeLabel: 'Scale & Prestige',
    roleDetailLabel: 'My Role & Achievement',
    viewProofLabel: 'View certificate / photo',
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
    prevPageShort: '이전 쪽',
    nextPageShort: '다음 쪽',
    roleLine: '1:1 영어 튜터 · 유아 및 초등 · ENTP',
    hostTag: '호스트',
    partnerTag: '연계 튜터',
    orgIntroLabel: '기관 소개',
    orgPrestigeLabel: '규모 및 위상',
    roleDetailLabel: '담당 역할 및 성과',
    viewProofLabel: '활동 / 인증 사진 크게 보기',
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
    prevPageShort: '上一页',
    nextPageShort: '下一页',
    roleLine: '1对1 英语导师 · 幼儿与小学 · ENTP',
    hostTag: '店主',
    partnerTag: '合作导师',
    orgIntroLabel: '机构简介',
    orgPrestigeLabel: '规模与影响力',
    roleDetailLabel: '担任角色与成果',
    viewProofLabel: '查看大图',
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
    prevPageShort: '前のページ',
    nextPageShort: '次のページ',
    roleLine: '1対1 英語チューター · 幼児・小学生 · ENTP',
    hostTag: 'ホスト',
    partnerTag: '連携チューター',
    orgIntroLabel: '組織紹介',
    orgPrestigeLabel: '規模・実績',
    roleDetailLabel: '担当役割・成果',
    viewProofLabel: '写真を拡大表示',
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
  const [flipDir, setFlipDir] = useState<'next' | 'prev'>('next');
  const [mobileStageIdx, setMobileStageIdx] = useState(0);
  const [mobileSlideDir, setMobileSlideDir] = useState<'next' | 'prev'>('next');
  const stageTouchStartX = useRef<number | null>(null);
  const bookTouchStartX = useRef<number | null>(null);
  const [copiedKakao, setCopiedKakao] = useState<string | null>(null);
  const [partners, setPartners] = useState<CafePartnerRecord[]>([]);
  const [spotlight, setSpotlight] = useState<SpotlightTarget | null>(null);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [proofLightbox, setProofLightbox] = useState<{ src: string; caption: string } | null>(null);
  const arriContent = ARRI_PROFILE[lang] ?? ARRI_PROFILE.vi;

  const TAB_ORDER: KaylaTab[] = ['basic', 'journey', 'education'];

  const switchKaylaTab = (next: KaylaTab) => {
    if (next === tab) return;
    setFlipDir(TAB_ORDER.indexOf(next) > TAB_ORDER.indexOf(tab) ? 'next' : 'prev');
    setTab(next);
  };

  const switchArriTab = (next: KaylaTab) => {
    if (next === arriTab) return;
    setFlipDir(TAB_ORDER.indexOf(next) > TAB_ORDER.indexOf(arriTab) ? 'next' : 'prev');
    setArriTab(next);
  };

  const handleCopyKakao = async (idValue: string) => {
    try {
      await navigator.clipboard.writeText(idValue);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = idValue;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(ta);
      }
    }
    setCopiedKakao(idValue);
    window.setTimeout(() => setCopiedKakao(null), 2000);
  };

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

  // Capture Escape & Left/Right arrow keys when the sketchbook spotlight is open
  useEffect(() => {
    if (!spotlight) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (proofLightbox) {
          setProofLightbox(null);
        } else {
          setSpotlight(null);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        setFlipDir(delta > 0 ? 'next' : 'prev');
        if (spotlight.kind === 'kayla') {
          setTab((prev) => {
            const idx = TAB_ORDER.indexOf(prev);
            return TAB_ORDER[(idx + delta + TAB_ORDER.length) % TAB_ORDER.length];
          });
        } else if (isArriTutor(spotlight.partner)) {
          setArriTab((prev) => {
            const idx = TAB_ORDER.indexOf(prev);
            return TAB_ORDER[(idx + delta + TAB_ORDER.length) % TAB_ORDER.length];
          });
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [spotlight, proofLightbox]);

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

  const stageEntries = useMemo<SpotlightTarget[]>(() => {
    const list: SpotlightTarget[] = [{ kind: 'kayla' }];
    for (const p of partners) {
      list.push({ kind: 'partner', partner: p });
    }
    return list;
  }, [partners]);

  const safeMobileIdx = stageEntries.length > 0 ? mobileStageIdx % stageEntries.length : 0;
  const activeMobileEntry = stageEntries[safeMobileIdx] ?? stageEntries[0];

  const stepMobileStage = (delta: number) => {
    if (stageEntries.length <= 1) return;
    setMobileSlideDir(delta >= 0 ? 'next' : 'prev');
    setMobileStageIdx((prev) => (prev + delta + stageEntries.length) % stageEntries.length);
  };

  const handleStageTouchStart = (e: React.TouchEvent) => {
    stageTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleStageTouchEnd = (e: React.TouchEvent) => {
    if (stageTouchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? stageTouchStartX.current;
    const diff = endX - stageTouchStartX.current;
    stageTouchStartX.current = null;
    if (Math.abs(diff) > 42) {
      stepMobileStage(diff < 0 ? 1 : -1);
    }
  };

  const handleBookTouchStart = (e: React.TouchEvent) => {
    bookTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleBookTouchEnd = (e: React.TouchEvent, kind: 'kayla' | 'arri') => {
    if (bookTouchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? bookTouchStartX.current;
    const diff = endX - bookTouchStartX.current;
    bookTouchStartX.current = null;
    if (Math.abs(diff) > 54) {
      const delta = diff < 0 ? 1 : -1;
      if (kind === 'kayla') {
        const i = TAB_ORDER.indexOf(tab);
        switchKaylaTab(TAB_ORDER[(i + delta + TAB_ORDER.length) % TAB_ORDER.length]);
      } else {
        const i = TAB_ORDER.indexOf(arriTab);
        switchArriTab(TAB_ORDER[(i + delta + TAB_ORDER.length) % TAB_ORDER.length]);
      }
    }
  };

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={ui.modalTitle}
      subtitle={ui.modalSubtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#EEF5F3]"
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
          className="kp-pressable flex h-8 w-8 items-center justify-center rounded-xl border border-[#7FA89B]/45 bg-white/90 text-[#335C52] hover:bg-white cursor-pointer"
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
        {/* Interactive Animated 2D Cozy Game Café Stage (Desktop side-by-side + Mobile looping carousel) */}
        <div className="relative overflow-hidden rounded-[28px] border-2 border-[#BBD4CC] bg-[#EDF4F2] shadow-[0_14px_34px_rgba(32,64,58,0.12)]">
          {/* Background + ambient animated layers */}
          <div className="relative aspect-[16/10] min-h-[430px] max-h-[520px] w-full sm:min-h-[430px]">
            <CozyCafeBg2D
              className={`h-full w-full object-cover object-center transition-all duration-300 ${
                spotlight ? 'scale-[1.03] blur-[3px] brightness-75' : ''
              }`}
              alt="Tiệm Cafe Kayla Phonics"
            />

            {/* Soft airy sunlight glows */}
            <div
              aria-hidden="true"
              className="kp-lamp-glow pointer-events-none absolute left-[31%] top-[10%] h-24 w-24 rounded-full bg-[#FFF7D6]/45 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="kp-lamp-glow pointer-events-none absolute left-[74%] top-[8%] h-28 w-28 rounded-full bg-[#D8F3EE]/45 blur-2xl"
              style={{ animationDelay: '-2.2s' }}
            />

            {/* Gentle light motes */}
            {SUN_MOTES.map((mote, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="kp-sunlight-mote pointer-events-none absolute rounded-full bg-white/85"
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
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1E3330]/55 via-[#1E3330]/15 to-transparent"
            />

            {/* MOBILE (< sm): Single-character looping carousel with swipe + Left/Right arrows — ZERO overlap */}
            <div
              className="absolute inset-0 z-10 flex items-center justify-center px-12 pb-20 pt-5 sm:hidden touch-pan-y"
              onTouchStart={handleStageTouchStart}
              onTouchEnd={handleStageTouchEnd}
            >
              {stageEntries.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepMobileStage(-1)}
                  data-testid="cafe-mobile-prev"
                  aria-label="Previous tutor"
                  className="kp-pressable absolute left-2.5 top-[44%] z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-white/95 text-[#234A42] shadow-lg cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              )}

              {activeMobileEntry && (
                activeMobileEntry.kind === 'kayla' ? (
                  <button
                    type="button"
                    key={`mobile-kayla-${safeMobileIdx}`}
                    onClick={() => {
                      setFlipDir('next');
                      setTab('basic');
                      setSpotlight({ kind: 'kayla' });
                    }}
                    data-testid="cafe-mobile-char-kayla"
                    className={`${mobileSlideDir === 'next' ? 'kp-carousel-slide-next' : 'kp-carousel-slide-prev'} group flex max-w-[230px] flex-col items-center cursor-pointer focus-visible:outline-none`}
                    aria-label="Kayla Phonics"
                  >
                    <div className="mb-2.5 max-w-[220px] rounded-2xl border border-[#BBD4CC] bg-white/96 px-3 py-1.5 text-center text-[11px] font-bold text-[#23423B] shadow-md">
                      {ui.kaylaBubble}
                    </div>
                    <div className="kp-char-breathe relative">
                      <div className="h-[156px] w-[156px] overflow-hidden rounded-[30px] border-4 border-white bg-[#F3F8F6] shadow-[0_14px_30px_rgba(24,52,46,0.28)]">
                        <KaylaCharacter2D
                          className="h-full w-full object-cover object-top"
                          alt="Kayla Phonics"
                        />
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#EEF6F4] shadow-md"
                      >
                        <CafeDrinkCupSvg drinkType="latte" size={24} />
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-col items-center rounded-xl border border-[#BBD4CC] bg-white/95 px-4 py-1 shadow-md">
                      <span className="font-display text-sm font-bold leading-tight text-[#1E3B35]">
                        Kayla Phonics
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#3C7C66]">
                        {ui.hostTag} · {getCafeDrinkLabel('latte', lang)}
                      </span>
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    key={`mobile-${activeMobileEntry.partner.id}-${safeMobileIdx}`}
                    onClick={() => {
                      setFlipDir('next');
                      setArriTab('basic');
                      setSpotlight({ kind: 'partner', partner: activeMobileEntry.partner });
                    }}
                    data-testid={`cafe-mobile-char-${activeMobileEntry.partner.id}`}
                    className={`${mobileSlideDir === 'next' ? 'kp-carousel-slide-next' : 'kp-carousel-slide-prev'} group flex max-w-[230px] flex-col items-center cursor-pointer focus-visible:outline-none`}
                    aria-label={activeMobileEntry.partner.tutorName}
                  >
                    <div className="mb-2.5 max-w-[220px] rounded-2xl border border-[#B5D7C8] bg-white/96 px-3 py-1.5 text-center text-[11px] font-bold text-[#21463A] shadow-md">
                      {ui.partnerBubble(activeMobileEntry.partner.tutorName)}
                    </div>
                    <div className="kp-char-breathe-alt relative">
                      <div className="h-[156px] w-[156px] overflow-hidden rounded-[30px] border-4 border-white bg-[#F2F8F5] shadow-[0_14px_30px_rgba(24,52,46,0.28)]">
                        {renderPartnerPortrait(
                          activeMobileEntry.partner,
                          'h-full w-full object-cover object-top'
                        )}
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#EEF6F2] shadow-md"
                      >
                        <CafeDrinkCupSvg
                          drinkType={activeMobileEntry.partner.drinkType || 'genmaicha'}
                          size={24}
                        />
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-col items-center rounded-xl border border-[#B5D7C8] bg-white/95 px-4 py-1 shadow-md">
                      <span className="font-display text-sm font-bold leading-tight text-[#1E3D34]">
                        {activeMobileEntry.partner.tutorName}
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#3C7C66] whitespace-nowrap">
                        {ui.partnerTag} ·{' '}
                        {getCafeDrinkLabel(activeMobileEntry.partner.drinkType || 'genmaicha', lang)}
                      </span>
                    </div>
                  </button>
                )
              )}

              {stageEntries.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepMobileStage(1)}
                  data-testid="cafe-mobile-next"
                  aria-label="Next tutor"
                  className="kp-pressable absolute right-2.5 top-[44%] z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-white/95 text-[#234A42] shadow-lg cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              )}

              {/* Compact dot + counter indicator cleanly lifted above bottom guidance bar */}
              {stageEntries.length > 1 && (
                <div className="absolute bottom-14 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#CBE0D8] bg-white/95 px-3 py-1 shadow-sm">
                  <div className="flex items-center gap-1.5">
                    {stageEntries.map((entry, idx) => (
                      <button
                        key={entry.kind === 'kayla' ? 'dot-kayla' : `dot-${entry.partner.id}`}
                        type="button"
                        onClick={() => {
                          setMobileSlideDir(idx >= safeMobileIdx ? 'next' : 'prev');
                          setMobileStageIdx(idx);
                        }}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === safeMobileIdx ? 'w-5 bg-[#3A846C]' : 'w-2 bg-[#B5CCC4]'
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    data-testid="cafe-mobile-counter"
                    className="border-l border-[#D5E6DF] pl-2 text-[10px] font-bold text-[#3C6A5C] tabular-nums"
                  >
                    {safeMobileIdx + 1} / {stageEntries.length}
                  </span>
                </div>
              )}
            </div>

            {/* DESKTOP (>= sm): Both seated tutor characters side by side */}
            <button
              type="button"
              onClick={() => {
                setFlipDir('next');
                setTab('basic');
                setSpotlight({ kind: 'kayla' });
              }}
              data-testid="cafe-char-kayla"
              className="group absolute bottom-[11%] left-[18%] z-10 hidden sm:flex flex-col items-center cursor-pointer focus-visible:outline-none md:left-[20%]"
              aria-label="Kayla Phonics"
            >
              <div className="kp-speech-bounce absolute -top-11 left-1/2 whitespace-nowrap rounded-2xl border border-[#BBD4CC] bg-white/96 px-3 py-1.5 text-[11px] font-bold text-[#22413A] shadow-md transition-transform group-hover:scale-105">
                <span>{ui.kaylaBubble}</span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-[#BBD4CC] bg-white"
                />
              </div>
              <div className="kp-char-breathe relative">
                <div className="h-[172px] w-[172px] overflow-hidden rounded-[30px] border-4 border-white bg-[#F3F8F6] shadow-[0_12px_26px_rgba(24,52,46,0.28)] transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:scale-[1.05] group-hover:ring-4 group-hover:ring-[#8ECBB6]/70">
                  <KaylaCharacter2D
                    className="h-full w-full object-cover object-top"
                    alt="Kayla Phonics"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#EEF6F4] shadow-md"
                >
                  <CafeDrinkCupSvg drinkType="latte" size={24} />
                </span>
              </div>
              <div className="mt-2.5 flex flex-col items-center rounded-xl border border-[#BBD4CC] bg-white/95 px-3.5 py-1 shadow-md">
                <span className="font-display text-sm font-bold leading-tight text-[#1E3B35]">
                  Kayla Phonics
                </span>
                <span className="text-[10px] font-semibold text-[#3C7C66]">
                  {ui.hostTag} · {getCafeDrinkLabel('latte', lang)}
                </span>
              </div>
            </button>

            {featuredPartner && (
              <button
                type="button"
                onClick={() => {
                  setFlipDir('next');
                  setArriTab('basic');
                  setSpotlight({ kind: 'partner', partner: featuredPartner });
                }}
                data-testid={`cafe-char-${featuredPartner.id}`}
                className="group absolute bottom-[10%] right-[12%] z-10 hidden sm:flex flex-col items-center cursor-pointer focus-visible:outline-none md:right-[15%]"
                aria-label={featuredPartner.tutorName}
              >
                <div
                  className="kp-speech-bounce absolute -top-11 left-1/2 whitespace-nowrap rounded-2xl border border-[#B5D7C8] bg-white/96 px-3 py-1.5 text-[11px] font-bold text-[#21463A] shadow-md transition-transform group-hover:scale-105"
                  style={{ animationDelay: '-1.3s' }}
                >
                  <span>{ui.partnerBubble(featuredPartner.tutorName)}</span>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-[#B5D7C8] bg-white"
                  />
                </div>
                <div className="kp-char-breathe-alt relative">
                  <div className="h-[172px] w-[172px] overflow-hidden rounded-[30px] border-4 border-white bg-[#F2F8F5] shadow-[0_12px_26px_rgba(24,52,46,0.28)] transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:scale-[1.05] group-hover:ring-4 group-hover:ring-[#9CD2B8]/80">
                    {renderPartnerPortrait(featuredPartner, 'h-full w-full object-cover object-top')}
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#EEF6F2] shadow-md"
                  >
                    <CafeDrinkCupSvg drinkType={featuredPartner.drinkType || 'genmaicha'} size={24} />
                  </span>
                </div>
                <div className="mt-2.5 flex flex-col items-center rounded-xl border border-[#B5D7C8] bg-white/95 px-3.5 py-1 shadow-md">
                  <span className="font-display text-sm font-bold leading-tight text-[#1E3D34]">
                    {featuredPartner.tutorName}
                  </span>
                  <span className="text-[10px] font-semibold text-[#3C7C66] whitespace-nowrap">
                    {ui.partnerTag} · {getCafeDrinkLabel(featuredPartner.drinkType || 'genmaicha', lang)}
                  </span>
                </div>
              </button>
            )}

            {/* Bottom stage guidance bar */}
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center px-3">
              <p className="rounded-full bg-[#1F3633]/75 px-4 py-1 text-[10.5px] font-medium text-white/95 backdrop-blur-[2px] text-center">
                {ui.stageHint}
              </p>
            </div>
          </div>
        </div>

        {/* Extra linked tutors beyond the two featured café seats */}
        {extraPartners.length > 0 && (
          <section className="space-y-2.5">
            <h4 className="font-display text-sm font-bold text-[#223F38]">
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
                    className="kp-pressable flex items-center gap-3 rounded-2xl border border-[#C6DCD4] bg-white p-3 text-left shadow-xs hover:border-[#3A846C] cursor-pointer"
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
                      <div className="truncate font-display text-sm font-bold text-[#1E3B35]">
                        {partner.tutorName}
                      </div>
                      <div className="truncate text-[11px] font-semibold text-[#3A846C]">
                        {partner.specialty}
                      </div>
                      <div className="truncate text-[10.5px] text-[#5B756D]">{partner.area}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* COLORFUL OPEN-SKETCHBOOK / DOODLE FLIPBOOK TEACHER PROFILE (Portaled to document.body) */}
      {spotlight &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="kp-motion-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[#182B28]/60 p-2.5 backdrop-blur-[3px] sm:p-5"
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
            {/* Outer Colorful Hardcover Sketchbook Frame */}
            <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-y-auto rounded-[28px] border-[3px] border-[#8FB8AB] bg-white p-1.5 shadow-[0_26px_72px_rgba(18,44,40,0.42)] md:flex-row md:overflow-hidden md:p-2">
              {/* Top Close Button */}
              <div className="absolute right-3.5 top-3.5 z-30 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSpotlight(null)}
                  aria-label={common.close}
                  className="kp-pressable flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#BBD4CC] bg-white text-[#22423B] shadow-md hover:bg-[#EEF6F4] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* LEFT SKETCHBOOK PAGE: Polaroid doodle portrait + pastel washi tape + hand-drawn SVG accents */}
              <div className="kp-sketch-paper relative flex shrink-0 flex-row items-center gap-4 overflow-hidden rounded-t-[20px] border-b-2 border-dashed border-[#BFD6CE] px-4 pb-5 pt-14 sm:px-6 md:w-[34%] md:flex-col md:justify-center md:gap-0 md:rounded-l-[20px] md:rounded-tr-none md:border-b-0 md:border-r-2 md:pb-8 md:pt-12">
                {/* Back button */}
                <button
                  type="button"
                  onClick={() => setSpotlight(null)}
                  data-testid="cafe-spotlight-back"
                  className="kp-pressable absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#BBD4CC] bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#22423B] shadow-xs hover:bg-[#EEF6F4] cursor-pointer md:left-4 md:top-4"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{ui.backToCafe}</span>
                </button>

                {/* Playful colorful SVG doodles floating behind the portrait */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 220"
                  className="pointer-events-none absolute -right-6 -top-4 h-36 w-36 opacity-55"
                >
                  <circle cx="170" cy="48" r="30" fill="#D5F2E8" />
                  <path d="M128 36 L133 48 L146 49 L136 57 L139 70 L128 63 L117 70 L120 57 L110 49 L123 48 Z" fill="#FFD1B8" />
                  <path d="M148 92 Q165 78 184 95" fill="none" stroke="#5EA4C6" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 120"
                  className="pointer-events-none absolute -bottom-3 -left-3 hidden h-28 w-40 opacity-50 md:block"
                >
                  <circle cx="38" cy="86" r="28" fill="#E3E6FA" />
                  <path d="M16 42 Q40 24 62 46 T108 42" fill="none" stroke="#E07D70" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 6" />
                  <circle cx="122" cy="78" r="8" fill="#9ED8BE" />
                </svg>

                {/* Polaroid Doodle Frame with Washi Tape */}
                <div className="kp-portrait-hero-in relative z-10 shrink-0 md:mt-2">
                  {/* Pastel washi tape strip */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-3 left-1/2 z-20 h-5 w-16 -translate-x-1/2 -rotate-3 rounded-xs opacity-90 shadow-xs ${
                      spotlight.kind === 'kayla' ? 'bg-[#A6DCE8]' : 'bg-[#B2E3C9]'
                    }`}
                  />
                  <div className="kp-char-breathe relative -rotate-1 rounded-[22px] border-2 border-[#D2E2DC] bg-white p-2 pb-3 shadow-[0_14px_28px_rgba(32,68,62,0.16)] md:p-2.5 md:pb-4">
                    <div className="h-24 w-24 overflow-hidden rounded-[16px] bg-[#F2F8F6] md:h-44 md:w-44 lg:h-52 lg:w-52">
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
                      className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#F0F7F5] shadow-md md:h-11 md:w-11"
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

                <div className="relative z-10 min-w-0 text-left md:mt-5 md:text-center">
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-bold shadow-xs ${
                      spotlight.kind === 'kayla'
                        ? 'bg-[#E5F4FA] text-[#286B8C]'
                        : 'bg-[#E3F5EB] text-[#2A6F4F]'
                    }`}
                  >
                    {spotlight.kind === 'kayla' ? ui.hostTag : ui.partnerTag}
                  </span>
                  <h3 className="font-display mt-1 text-xl font-bold text-[#1E3B35] md:mt-2 md:text-2xl">
                    {spotlight.kind === 'kayla' ? 'Kayla Phonics' : spotlight.partner.tutorName}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#507067]">
                    {spotlight.kind === 'kayla'
                      ? getCafeDrinkLabel('latte', lang)
                      : getCafeDrinkLabel(spotlight.partner.drinkType || 'genmaicha', lang)}
                  </p>
                  {/* Color swatch dots doodle */}
                  <div className="mt-3 hidden items-center justify-center gap-1.5 md:flex" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#4A9E82]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5EA4C6]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E07D70]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#8B8DC7]" />
                  </div>
                </div>
              </div>

              {/* Center stitched notebook spiral rings (Desktop only) */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden md:flex md:flex-col md:justify-evenly md:py-6 md:-mx-3 md:z-20"
              >
                {[0, 1, 2, 3, 4, 5, 6].map((ring) => (
                  <span
                    key={ring}
                    className="h-2.5 w-6 rounded-full border-2 border-[#7FA89B] bg-[#F5FAF8] shadow-xs"
                  />
                ))}
              </div>

              {/* RIGHT SKETCHBOOK PAGE: Colorful tabbed doodle pages with 3D page-flip motion */}
              <div className="relative flex-1 rounded-b-[20px] bg-white p-4 sm:p-5 md:max-h-[89vh] md:overflow-y-auto md:rounded-r-[20px] md:rounded-bl-none md:p-6">
                {spotlight.kind === 'kayla' ? (
                  <div className="space-y-4">
                    {/* Colorful Washi Tab Bookmarks */}
                    <div
                      role="tablist"
                      aria-label="Kayla Phonics profile tabs"
                      className="flex flex-wrap gap-2 border-b-2 border-dashed border-[#D6E4DF] pb-3 pr-8"
                    >
                      {(
                        [
                          { id: 'basic', bg: 'bg-[#E5F4FA]', activeBg: 'bg-[#3A84A8]', text: 'text-[#215975]' },
                          { id: 'journey', bg: 'bg-[#E6F5EC]', activeBg: 'bg-[#3C8A64]', text: 'text-[#235B40]' },
                          { id: 'education', bg: 'bg-[#FCEEEB]', activeBg: 'bg-[#CC6B5C]', text: 'text-[#84382C]' },
                        ] as const
                      ).map((meta) => {
                        const active = tab === meta.id;
                        return (
                          <button
                            key={meta.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            data-testid={`about-tab-${meta.id}`}
                            onClick={() => switchKaylaTab(meta.id)}
                            className={`kp-pressable rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap sm:text-[12.5px] ${
                              active
                                ? `${meta.activeBg} text-white shadow-sm -translate-y-0.5`
                                : `${meta.bg} ${meta.text} hover:opacity-90`
                            }`}
                          >
                            {ui.tabs[meta.id]}
                          </button>
                        );
                      })}
                    </div>

                    {/* Flipbook Animated Page Content (swipe left/right or press Arrow keys) */}
                    <div
                      key={`kayla-page-${tab}`}
                      onTouchStart={handleBookTouchStart}
                      onTouchEnd={(e) => handleBookTouchEnd(e, 'kayla')}
                      className={`${flipDir === 'next' ? 'kp-book-flip-next' : 'kp-book-flip-prev'} touch-pan-y`}
                    >
                      {tab === 'basic' && (
                        <div className="space-y-4" data-testid="about-panel-basic">
                          {/* Speech doodle note */}
                          <div className="relative rounded-2xl border-2 border-[#C7E3EF] bg-[#F2F9FC] p-4">
                            <span
                              aria-hidden="true"
                              className="absolute -top-2.5 right-4 rounded-full bg-white px-2 text-[10px] font-bold text-[#3A84A8] border border-[#C7E3EF]"
                            >
                              PAGE 01
                            </span>
                            <div className="text-[11px] font-bold text-[#2F7597]">{ui.roleLine}</div>
                            <p className="mt-1 text-sm italic leading-relaxed text-[#253C46]">
                              {ui.kaylaGreeting}
                            </p>
                            <p className="mt-2 text-xs font-medium text-[#53707E]">{t.metaLine}</p>
                          </div>

                          <p className="text-sm leading-[1.75] text-[#2F423B]">{t.bio}</p>

                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                            {t.stats.map((s, i) => {
                              const palettes = [
                                'border-[#C5E4D6] bg-[#F2FAF6] text-[#26694A]',
                                'border-[#C7E2F0] bg-[#F1F8FC] text-[#256284]',
                                'border-[#F2CFC9] bg-[#FDF4F2] text-[#A44839]',
                                'border-[#D4D6F0] bg-[#F5F5FC] text-[#4C4F8D]',
                              ];
                              return (
                                <div
                                  key={s.label}
                                  className={`rounded-2xl border p-3 text-center ${palettes[i % palettes.length]}`}
                                >
                                  <div className="font-display text-lg font-bold tabular-nums">
                                    {s.value}
                                  </div>
                                  <div className="mt-0.5 text-[10.5px] font-semibold opacity-85">
                                    {s.label}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* MBTI · ENTP Colorful Doodle Chart */}
                          <section
                            data-testid="kayla-mbti-entp-chart"
                            aria-label="MBTI ENTP Personality Chart"
                            className="rounded-2xl border-2 border-[#D4E6DF] bg-[#F7FCFA] p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex items-center gap-3">
                                <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#3A84A8] font-display text-base font-bold tracking-wider text-white shadow-xs">
                                  ENTP
                                </div>
                                <div>
                                  <h4 className="font-display text-sm font-bold text-[#1E3B35]">
                                    {ui.mbtiHeading}
                                  </h4>
                                  <p className="text-[11px] font-medium text-[#526E66]">{ui.mbtiSub}</p>
                                </div>
                              </div>
                              <span className="rounded-full border border-[#BBD4CC] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#3C6E60]">
                                {ui.mbtiBadgeLabel}
                              </span>
                            </div>

                            <div className="mt-3.5 space-y-3">
                              {ui.mbtiTraits.map((trait) => (
                                <div key={trait.code} className="space-y-1">
                                  <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <span className="font-bold text-[#1E3B35]">
                                      {trait.primary}{' '}
                                      <span
                                        className="font-display tabular-nums"
                                        style={{ color: trait.accent }}
                                      >
                                        {trait.pct}%
                                      </span>
                                    </span>
                                    <span className="font-medium text-[#6C827B]">
                                      {trait.opposite} {100 - trait.pct}%
                                    </span>
                                  </div>
                                  <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#E1ECE8]">
                                    <div
                                      className="h-full rounded-full transition-all duration-500"
                                      style={{
                                        width: `${trait.pct}%`,
                                        backgroundColor: trait.accent,
                                      }}
                                    />
                                    <span
                                      aria-hidden="true"
                                      className="absolute bottom-0 top-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-white/90"
                                    />
                                  </div>
                                  <p className="text-[10.5px] leading-snug text-[#49635B]">
                                    {trait.howItHelps}
                                  </p>
                                </div>
                              ))}
                            </div>

                            <p className="mt-3 border-t border-dashed border-[#C7DBD4] pt-2.5 text-[11px] leading-relaxed text-[#38524A]">
                              {ui.mbtiNote}
                            </p>
                          </section>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="flex items-start gap-2.5 rounded-xl border border-[#DCEAE4] bg-white p-3">
                              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#3C8A64]" aria-hidden="true" />
                              <div>
                                <div className="text-xs font-bold text-[#1E3B35]">{t.overviewCards.whatIsTitle}</div>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#4C635C]">
                                  {t.overviewCards.whatIsDesc}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2.5 rounded-xl border border-[#F0DDD9] bg-white p-3">
                              <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#CC6B5C]" aria-hidden="true" />
                              <div>
                                <div className="text-xs font-bold text-[#1E3B35]">{t.overviewCards.audienceTitle}</div>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#4C635C]">
                                  {t.overviewCards.audienceDesc}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2.5 rounded-xl border border-[#D4E6F0] bg-white p-3">
                              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#3A84A8]" aria-hidden="true" />
                              <div>
                                <div className="text-xs font-bold text-[#1E3B35]">
                                  {t.overviewCards.phonicsMontessoriTitle}
                                </div>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#4C635C]">
                                  {t.overviewCards.phonicsMontessoriDesc}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2.5 rounded-xl border border-[#DDDFF2] bg-white p-3">
                              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#666AB0]" aria-hidden="true" />
                              <div>
                                <div className="text-xs font-bold text-[#1E3B35]">
                                  {t.overviewCards.oneOnOneTitle}
                                </div>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#4C635C]">
                                  {t.overviewCards.oneOnOneDesc}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {tab === 'journey' && (
                        <div className="space-y-3.5" data-testid="about-panel-journey">
                          <div className="flex items-center justify-between text-[10.5px] font-bold text-[#3C8A64]">
                            <span>{ui.tabs.journey}</span>
                            <span className="rounded-full bg-[#E6F5EC] px-2.5 py-0.5">PAGE 02</span>
                          </div>
                          <div className="relative space-y-4 border-l-2 border-dashed border-[#8CC7AA] pl-5">
                            {t.journey.map((item) => (
                              <div key={item.id} className="relative flex flex-col gap-3 rounded-2xl border border-[#DCEBE3] bg-[#F8FCFA] p-3.5">
                                <span
                                  aria-hidden="true"
                                  className="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-white bg-[#3C8A64]"
                                />
                                <div className="flex items-start gap-3">
                                  <OrgEmblemBadge
                                    emblem={resolveKaylaJourneyEmblem(item.id)}
                                    size="md"
                                    className="mt-0.5"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-[#2F7A56] tabular-nums">
                                      <span>{item.period}</span>
                                      <span aria-hidden="true" className="text-[#9AB5A8]">·</span>
                                      <span className="text-[#557065]">{item.place}</span>
                                    </div>
                                    <h4 className="font-display mt-0.5 text-sm font-bold text-[#1E3B35] sm:text-base">
                                      {item.role}
                                    </h4>
                                  </div>
                                </div>

                                {(item.orgIntro || item.orgPrestige || item.roleDetail) ? (
                                  <div className="space-y-1.5 border-t border-dashed border-[#CFE3D9] pt-2.5 text-xs leading-relaxed text-[#385249]">
                                    {item.orgIntro && (
                                      <p>
                                        <span className="font-bold text-[#246648]">{ui.orgIntroLabel}:</span>{' '}
                                        {item.orgIntro}
                                      </p>
                                    )}
                                    {item.orgPrestige && (
                                      <p>
                                        <span className="font-bold text-[#256284]">{ui.orgPrestigeLabel}:</span>{' '}
                                        {item.orgPrestige}
                                      </p>
                                    )}
                                    {item.roleDetail && (
                                      <p className="rounded-xl border border-[#CFE6DA] bg-white px-3 py-2 text-[#1E3B35]">
                                        <span className="font-bold text-[#9A4234]">{ui.roleDetailLabel}:</span>{' '}
                                        {item.roleDetail}
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-xs leading-relaxed text-[#465E56]">{item.summary}</p>
                                )}

                                {item.proofImage && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setProofLightbox({
                                        src: item.proofImage!,
                                        caption: item.proofCaption || item.place,
                                      })
                                    }
                                    data-testid={`proof-photo-${item.id}`}
                                    className="group relative overflow-hidden rounded-xl border border-[#BBD8C9] bg-white text-left shadow-xs transition-transform hover:scale-[1.01] cursor-pointer"
                                  >
                                    <img
                                      src={item.proofImage}
                                      alt={item.proofCaption || item.place}
                                      loading="lazy"
                                      className="h-36 w-full object-cover object-center sm:h-44"
                                    />
                                    <div className="flex items-center justify-between gap-2 bg-[#EFF7F3] px-3 py-1.5 text-[11px] font-semibold text-[#235B40]">
                                      <span className="truncate">{item.proofCaption || ui.viewProofLabel}</span>
                                      <ZoomIn className="h-3.5 w-3.5 shrink-0 opacity-80 group-hover:scale-110 transition-transform" aria-hidden="true" />
                                    </div>
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {tab === 'education' && (
                        <div className="space-y-3" data-testid="about-panel-education">
                          <div className="flex items-center justify-between text-[10.5px] font-bold text-[#CC6B5C]">
                            <span>{ui.tabs.education}</span>
                            <span className="rounded-full bg-[#FCEEEB] px-2.5 py-0.5">PAGE 03</span>
                          </div>
                          {t.credentials.map((cred) => (
                            <div
                              key={cred.title}
                              className="flex flex-col gap-2.5 rounded-2xl border border-[#EFE0DC] bg-[#FFFAF9] p-3.5"
                            >
                              <div className="flex items-start gap-3">
                                <OrgEmblemBadge
                                  emblem={resolveKaylaCredentialEmblem(cred.title)}
                                  size="md"
                                  className="mt-0.5"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="text-[11px] font-bold text-[#B8594B] tabular-nums">
                                    {cred.period}
                                  </div>
                                  <h4 className="font-display text-sm font-bold text-[#2B3734] sm:text-base">
                                    {cred.title}
                                  </h4>
                                </div>
                              </div>
                              {(cred.orgIntro || cred.orgPrestige || cred.roleDetail) ? (
                                <div className="space-y-1.5 border-t border-dashed border-[#ECD6D1] pt-2.5 text-xs leading-relaxed text-[#46524F]">
                                  {cred.orgIntro && (
                                    <p>
                                      <span className="font-bold text-[#256284]">{ui.orgIntroLabel}:</span>{' '}
                                      {cred.orgIntro}
                                    </p>
                                  )}
                                  {cred.orgPrestige && (
                                    <p>
                                      <span className="font-bold text-[#246648]">{ui.orgPrestigeLabel}:</span>{' '}
                                      {cred.orgPrestige}
                                    </p>
                                  )}
                                  {cred.roleDetail && (
                                    <p className="rounded-xl border border-[#EEDAD5] bg-white px-3 py-2 text-[#243430]">
                                      <span className="font-bold text-[#A44839]">{ui.roleDetailLabel}:</span>{' '}
                                      {cred.roleDetail}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <p className="text-xs leading-relaxed text-[#52605C]">
                                  {cred.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Flipbook Prev / Next Page Buttons */}
                    <div className="flex items-center justify-between gap-2 border-t border-dashed border-[#D6E4DF] pt-3">
                      <button
                        type="button"
                        data-testid="kayla-flipbook-prev"
                        onClick={() => {
                          const i = TAB_ORDER.indexOf(tab);
                          switchKaylaTab(TAB_ORDER[(i - 1 + TAB_ORDER.length) % TAB_ORDER.length]);
                        }}
                        className="kp-pressable inline-flex items-center gap-1 rounded-full border border-[#BBD4CC] bg-[#F4F9F7] px-3 py-1.5 text-[11px] font-bold text-[#2A594D] hover:bg-[#E7F2EE] cursor-pointer whitespace-nowrap"
                      >
                        <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="sm:hidden">{ui.prevPageShort}</span>
                        <span className="hidden sm:inline">{ui.tabs[TAB_ORDER[(TAB_ORDER.indexOf(tab) - 1 + TAB_ORDER.length) % TAB_ORDER.length]]}</span>
                      </button>
                      <span
                        data-testid="kayla-flipbook-counter"
                        className="rounded-full bg-[#EFF7F4] px-2.5 py-0.5 text-[10.5px] font-bold text-[#3B6B5C] tabular-nums shrink-0"
                      >
                        {TAB_ORDER.indexOf(tab) + 1} / {TAB_ORDER.length}
                      </span>
                      <button
                        type="button"
                        data-testid="kayla-flipbook-next"
                        onClick={() => {
                          const i = TAB_ORDER.indexOf(tab);
                          switchKaylaTab(TAB_ORDER[(i + 1) % TAB_ORDER.length]);
                        }}
                        className="kp-pressable inline-flex items-center gap-1 rounded-full border border-[#BBD4CC] bg-[#F4F9F7] px-3 py-1.5 text-[11px] font-bold text-[#2A594D] hover:bg-[#E7F2EE] cursor-pointer whitespace-nowrap"
                      >
                        <span className="sm:hidden">{ui.nextPageShort}</span>
                        <span className="hidden sm:inline">{ui.tabs[TAB_ORDER[(TAB_ORDER.indexOf(tab) + 1) % TAB_ORDER.length]]}</span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-[#E3ECE9] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <ContactChannelsBar lang={lang} variant="compact" popoverPosition="top" />
                      <div className="flex flex-wrap items-center gap-2">
                        {onExploreCurriculum && (
                          <button
                            type="button"
                            onClick={onExploreCurriculum}
                            className="kp-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#8BBCA7] bg-white px-3.5 py-1.5 text-xs font-bold text-[#265A48] hover:bg-[#EFF7F4] cursor-pointer whitespace-nowrap"
                          >
                            <span>{t.ctaExploreCurriculum}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {onBookTrial && (
                          <button
                            type="button"
                            onClick={onBookTrial}
                            className="kp-pressable inline-flex min-h-[38px] items-center rounded-xl bg-[#CC6B5C] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#B45849] cursor-pointer whitespace-nowrap"
                          >
                            {t.ctaBookTrial}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : isArriTutor(spotlight.partner) ? (
                  <div className="space-y-4" data-testid="arri-spotlight-profile">
                    {/* Colorful Washi Tab Bookmarks for Arri 4 skills for kids */}
                    <div
                      role="tablist"
                      aria-label="Arri 4 skills for kids profile tabs"
                      className="flex flex-wrap gap-2 border-b-2 border-dashed border-[#D2E4DB] pb-3 pr-8"
                    >
                      {(
                        [
                          { id: 'basic', bg: 'bg-[#E3F5EB]', activeBg: 'bg-[#3C8A64]', text: 'text-[#235B40]' },
                          { id: 'journey', bg: 'bg-[#E5F4FA]', activeBg: 'bg-[#3A84A8]', text: 'text-[#215975]' },
                          { id: 'education', bg: 'bg-[#F0EFFB]', activeBg: 'bg-[#666AB0]', text: 'text-[#3F4280]' },
                        ] as const
                      ).map((meta) => {
                        const active = arriTab === meta.id;
                        return (
                          <button
                            key={meta.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            data-testid={`arri-tab-${meta.id}`}
                            onClick={() => switchArriTab(meta.id)}
                            className={`kp-pressable rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap sm:text-[12.5px] ${
                              active
                                ? `${meta.activeBg} text-white shadow-sm -translate-y-0.5`
                                : `${meta.bg} ${meta.text} hover:opacity-90`
                            }`}
                          >
                            {ui.tabs[meta.id]}
                          </button>
                        );
                      })}
                    </div>

                    <div
                      key={`arri-page-${arriTab}`}
                      onTouchStart={handleBookTouchStart}
                      onTouchEnd={(e) => handleBookTouchEnd(e, 'arri')}
                      className={`${flipDir === 'next' ? 'kp-book-flip-next' : 'kp-book-flip-prev'} touch-pan-y`}
                    >
                      {arriTab === 'basic' && (
                        <div className="space-y-4" data-testid="arri-panel-basic">
                          <div className="relative rounded-2xl border-2 border-[#BFE3CF] bg-[#F1FAF5] p-4">
                            <span
                              aria-hidden="true"
                              className="absolute -top-2.5 right-4 rounded-full bg-white px-2 text-[10px] font-bold text-[#3C8A64] border border-[#BFE3CF]"
                            >
                              PAGE 01
                            </span>
                            <div className="text-[11px] font-bold text-[#2E7553]">
                              {arriContent.roleLine}
                            </div>
                            <p className="mt-1 text-sm italic leading-relaxed text-[#244235]">
                              {arriContent.greeting}
                            </p>
                            <p className="mt-2 text-xs font-medium text-[#4D6E5F]">
                              {arriContent.metaLine}
                            </p>
                          </div>

                          <div>
                            <div className="text-xs font-bold text-[#2E7553]">
                              {arriContent.fullName}
                            </div>
                            <p className="mt-1 text-sm leading-[1.75] text-[#2E4239]">
                              {arriContent.bio}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                            {arriContent.stats.map((s, i) => {
                              const palettes = [
                                'border-[#BFE3CF] bg-[#F1FAF5] text-[#236B49]',
                                'border-[#C7E2F0] bg-[#F1F8FC] text-[#256284]',
                                'border-[#F2CFC9] bg-[#FDF4F2] text-[#A44839]',
                                'border-[#D4D6F0] bg-[#F5F5FC] text-[#4C4F8D]',
                              ];
                              return (
                                <div
                                  key={s.label}
                                  className={`rounded-2xl border p-3 text-center ${palettes[i % palettes.length]}`}
                                >
                                  <div className="font-display text-lg font-bold tabular-nums">
                                    {s.value}
                                  </div>
                                  <div className="mt-0.5 text-[10.5px] font-semibold opacity-85">
                                    {s.label}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <section
                            data-testid="arri-mbti-enfj-chart"
                            aria-label="MBTI ENFJ Personality Chart"
                            className="rounded-2xl border-2 border-[#C7E3D4] bg-[#F4FBF7] p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex items-center gap-3">
                                <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#3C8A64] font-display text-base font-bold tracking-wider text-white shadow-xs">
                                  ENFJ
                                </div>
                                <div>
                                  <h4 className="font-display text-sm font-bold text-[#1E3D31]">
                                    {arriContent.mbtiHeading}
                                  </h4>
                                  <p className="text-[11px] font-medium text-[#4D6D5E]">
                                    {arriContent.mbtiSub}
                                  </p>
                                </div>
                              </div>
                              <span className="rounded-full border border-[#B5D7C6] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#3C6E58]">
                                {arriContent.mbtiBadgeLabel}
                              </span>
                            </div>

                            <div className="mt-3.5 space-y-3">
                              {arriContent.mbtiTraits.map((trait) => (
                                <div key={trait.code} className="space-y-1">
                                  <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <span className="font-bold text-[#1E3D31]">
                                      {trait.primary}{' '}
                                      <span
                                        className="font-display tabular-nums"
                                        style={{ color: trait.accent }}
                                      >
                                        {trait.pct}%
                                      </span>
                                    </span>
                                    <span className="font-medium text-[#6C8478]">
                                      {trait.opposite} {100 - trait.pct}%
                                    </span>
                                  </div>
                                  <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#DCECE3]">
                                    <div
                                      className="h-full rounded-full transition-all duration-500"
                                      style={{
                                        width: `${trait.pct}%`,
                                        backgroundColor: trait.accent,
                                      }}
                                    />
                                    <span
                                      aria-hidden="true"
                                      className="absolute bottom-0 top-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-white/90"
                                    />
                                  </div>
                                  <p className="text-[10.5px] leading-snug text-[#466355]">
                                    {trait.howItHelps}
                                  </p>
                                </div>
                              ))}
                            </div>

                            <p className="mt-3 border-t border-dashed border-[#BFE0CE] pt-2.5 text-[11px] leading-relaxed text-[#355446]">
                              {arriContent.mbtiNote}
                            </p>
                          </section>

                          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DCEAE4] bg-[#F8FCFA] px-3.5 py-2.5 text-xs text-[#2F4B3F]">
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#3C8A64]" aria-hidden="true" />
                            <span className="font-bold">{arriContent.interestsLabel}:</span>
                            <span>{arriContent.interestsValue}</span>
                          </div>
                        </div>
                      )}

                      {arriTab === 'journey' && (
                        <div className="space-y-3.5" data-testid="arri-panel-journey">
                          <div className="flex items-center justify-between text-[10.5px] font-bold text-[#3A84A8]">
                            <span>{ui.tabs.journey}</span>
                            <span className="rounded-full bg-[#E5F4FA] px-2.5 py-0.5">PAGE 02</span>
                          </div>
                          <div className="relative space-y-4 border-l-2 border-dashed border-[#8EC0D8] pl-5">
                            {arriContent.journey.map((item) => (
                              <div key={item.id} className="relative flex flex-col gap-2.5 rounded-2xl border border-[#D4E6F0] bg-[#F5FAFD] p-3.5">
                                <span
                                  aria-hidden="true"
                                  className="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-white bg-[#3A84A8]"
                                />
                                <div className="flex items-start gap-3">
                                  <OrgEmblemBadge
                                    emblem={resolveArriJourneyEmblem(item.id)}
                                    size="md"
                                    className="mt-0.5"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-[#2E7496] tabular-nums">
                                      <span>{item.period}</span>
                                      <span aria-hidden="true" className="text-[#9AB4C2]">·</span>
                                      <span className="text-[#506C7A]">{item.place}</span>
                                    </div>
                                    <h4 className="font-display mt-0.5 text-sm font-bold text-[#1E3B4A] sm:text-base">
                                      {item.role}
                                    </h4>
                                  </div>
                                </div>
                                {(item.orgIntro || item.orgPrestige || item.roleDetail) ? (
                                  <div className="space-y-1.5 border-t border-dashed border-[#C7DCE8] pt-2.5 text-xs leading-relaxed text-[#395360]">
                                    {item.orgIntro && (
                                      <p>
                                        <span className="font-bold text-[#256284]">{ui.orgIntroLabel}:</span>{' '}
                                        {item.orgIntro}
                                      </p>
                                    )}
                                    {item.orgPrestige && (
                                      <p>
                                        <span className="font-bold text-[#246648]">{ui.orgPrestigeLabel}:</span>{' '}
                                        {item.orgPrestige}
                                      </p>
                                    )}
                                    {item.roleDetail && (
                                      <p className="rounded-xl border border-[#CBE0EB] bg-white px-3 py-2 text-[#1E3B4A]">
                                        <span className="font-bold text-[#9A4234]">{ui.roleDetailLabel}:</span>{' '}
                                        {item.roleDetail}
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-xs leading-relaxed text-[#465F6B]">
                                    {item.summary}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {arriTab === 'education' && (
                        <div className="space-y-3" data-testid="arri-panel-education">
                          <div className="flex items-center justify-between text-[10.5px] font-bold text-[#666AB0]">
                            <span>{ui.tabs.education}</span>
                            <span className="rounded-full bg-[#F0EFFB] px-2.5 py-0.5">PAGE 03</span>
                          </div>
                          {arriContent.credentials.map((cred) => (
                            <div
                              key={cred.title}
                              className="flex flex-col gap-2.5 rounded-2xl border border-[#E0E1F2] bg-[#F9F9FE] p-3.5"
                            >
                              <div className="flex items-start gap-3">
                                <OrgEmblemBadge
                                  emblem={resolveArriCredentialEmblem(cred.title, cred.description)}
                                  size="md"
                                  className="mt-0.5"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="text-[11px] font-bold text-[#5C60A6] tabular-nums">
                                    {cred.period}
                                  </div>
                                  <h4 className="font-display text-sm font-bold text-[#2B2E4D] sm:text-base">
                                    {cred.title}
                                  </h4>
                                </div>
                              </div>
                              {(cred.orgIntro || cred.orgPrestige || cred.roleDetail) ? (
                                <div className="space-y-1.5 border-t border-dashed border-[#D6D8EE] pt-2.5 text-xs leading-relaxed text-[#434663]">
                                  {cred.orgIntro && (
                                    <p>
                                      <span className="font-bold text-[#4C4F8D]">{ui.orgIntroLabel}:</span>{' '}
                                      {cred.orgIntro}
                                    </p>
                                  )}
                                  {cred.orgPrestige && (
                                    <p>
                                      <span className="font-bold text-[#246648]">{ui.orgPrestigeLabel}:</span>{' '}
                                      {cred.orgPrestige}
                                    </p>
                                  )}
                                  {cred.roleDetail && (
                                    <p className="rounded-xl border border-[#D8DAF0] bg-white px-3 py-2 text-[#232540]">
                                      <span className="font-bold text-[#9A4234]">{ui.roleDetailLabel}:</span>{' '}
                                      {cred.roleDetail}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <p className="text-xs leading-relaxed text-[#4E516E]">
                                  {cred.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Flipbook Prev / Next Page Buttons */}
                    <div className="flex items-center justify-between gap-2 border-t border-dashed border-[#D2E4DB] pt-3">
                      <button
                        type="button"
                        data-testid="arri-flipbook-prev"
                        onClick={() => {
                          const i = TAB_ORDER.indexOf(arriTab);
                          switchArriTab(TAB_ORDER[(i - 1 + TAB_ORDER.length) % TAB_ORDER.length]);
                        }}
                        className="kp-pressable inline-flex items-center gap-1 rounded-full border border-[#B5D7C6] bg-[#F2FAF6] px-3 py-1.5 text-[11px] font-bold text-[#265D44] hover:bg-[#E5F4EC] cursor-pointer whitespace-nowrap"
                      >
                        <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="sm:hidden">{ui.prevPageShort}</span>
                        <span className="hidden sm:inline">{ui.tabs[TAB_ORDER[(TAB_ORDER.indexOf(arriTab) - 1 + TAB_ORDER.length) % TAB_ORDER.length]]}</span>
                      </button>
                      <span
                        data-testid="arri-flipbook-counter"
                        className="rounded-full bg-[#EDF8F2] px-2.5 py-0.5 text-[10.5px] font-bold text-[#2F6A50] tabular-nums shrink-0"
                      >
                        {TAB_ORDER.indexOf(arriTab) + 1} / {TAB_ORDER.length}
                      </span>
                      <button
                        type="button"
                        data-testid="arri-flipbook-next"
                        onClick={() => {
                          const i = TAB_ORDER.indexOf(arriTab);
                          switchArriTab(TAB_ORDER[(i + 1) % TAB_ORDER.length]);
                        }}
                        className="kp-pressable inline-flex items-center gap-1 rounded-full border border-[#B5D7C6] bg-[#F2FAF6] px-3 py-1.5 text-[11px] font-bold text-[#265D44] hover:bg-[#E5F4EC] cursor-pointer whitespace-nowrap"
                      >
                        <span className="sm:hidden">{ui.nextPageShort}</span>
                        <span className="hidden sm:inline">{ui.tabs[TAB_ORDER[(TAB_ORDER.indexOf(arriTab) + 1) % TAB_ORDER.length]]}</span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="space-y-3 border-t border-[#E0ECE6] pt-3.5">
                      {/* Arri's open tuition & monthly capacity strip */}
                      <div
                        data-testid="arri-tuition-capacity"
                        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#BFE3CF] bg-[#F1FAF5] p-3.5 sm:grid-cols-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#BFE3CF] bg-white text-[#2F7A56] shadow-xs">
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-semibold text-[#4C6E5E]">
                              {arriContent.tuitionLabel}
                            </div>
                            <div className="font-display text-sm font-bold text-[#1E4A36] tabular-nums">
                              {arriContent.tuitionValue}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#BFE3CF] bg-white text-[#2F7A56] shadow-xs">
                            <Users className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-semibold text-[#4C6E5E]">
                              {arriContent.capacityLabel}
                            </div>
                            <div className="font-display text-sm font-bold text-[#1E4A36]">
                              {arriContent.capacityValue}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Korea time-zone online 4-skills class banner */}
                      <div
                        data-testid="arri-korea-online-class"
                        className="flex flex-col gap-2 rounded-2xl border border-[#BDDCEB] bg-[#F1F8FC] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#BDDCEB] bg-white text-[#2A7296] shadow-xs">
                            <Globe className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-[#1D5470]">
                              {arriContent.koreaClassLabel}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#3F6376]">
                              <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>{arriContent.koreaClassSchedule}</span>
                            </div>
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 self-start rounded-xl border border-[#96C7DF] bg-white px-3 py-1.5 font-display text-sm font-bold text-[#1C5573] shadow-xs tabular-nums sm:self-center">
                          {arriContent.koreaClassTuition}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#486B5B]">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#3C8A64]" aria-hidden="true" />
                          <span>{spotlight.partner.area}</span>
                        </span>
                        <span className="text-[11px] font-medium text-[#5B7569]">
                          {arriContent.contactNote}
                        </span>
                      </div>

                      {/* Contact buttons: Zalo link ONLY (NO raw phone digits!) + Copyable KakaoTalk ID + Email */}
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={spotlight.partner.zaloUrl || ARRI_CONTACT.zaloUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="arri-zalo-link"
                          className="kp-pressable inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0068FF] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#0056D6]"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>{cafeUi.contactZalo}</span>
                          <ExternalLink className="h-3 w-3 opacity-85" aria-hidden="true" />
                        </a>

                        <button
                          type="button"
                          onClick={() => void handleCopyKakao(spotlight.partner.kakaoUrl || ARRI_CONTACT.kakaoId)}
                          data-testid="arri-kakao-btn"
                          className="kp-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFC62F] bg-[#FEE500] px-3.5 py-2 text-xs font-bold text-[#3C1E1E] shadow-xs hover:bg-[#F5DC00] cursor-pointer"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {cafeUi.contactKakao}: {spotlight.partner.kakaoUrl || ARRI_CONTACT.kakaoId}
                          </span>
                          {copiedKakao === (spotlight.partner.kakaoUrl || ARRI_CONTACT.kakaoId) ? (
                            <Check className="h-3.5 w-3.5 text-[#065F46]" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3 w-3 opacity-75" aria-hidden="true" />
                          )}
                        </button>

                        <a
                          href={`mailto:${ARRI_CONTACT.email}`}
                          className="kp-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#BBD4CC] bg-white px-3.5 py-2 text-xs font-bold text-[#254D40] shadow-xs hover:bg-[#F2FAF6]"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#CC6B5C]" aria-hidden="true" />
                          <span>{arriContent.contactEmailLabel}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="rounded-2xl border border-[#D4E6F0] bg-[#F3F9FC] p-4">
                      <div className="text-xs font-bold text-[#3A84A8]">
                        {spotlight.partner.specialty}
                      </div>
                      <p className="mt-1 text-sm italic leading-relaxed text-[#253C46]">
                        {ui.partnerGreeting(
                          spotlight.partner.tutorName,
                          spotlight.partner.specialty
                        )}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#506E67]">
                        <MapPin className="h-4 w-4 text-[#CC6B5C]" aria-hidden="true" />
                        <span>{spotlight.partner.area}</span>
                      </div>
                      <p className="text-sm leading-[1.78] text-[#2F423B]">
                        {spotlight.partner.bio}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 border-t border-[#DFECE7] pt-4">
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
                          <button
                            type="button"
                            onClick={() => void handleCopyKakao(spotlight.partner.kakaoUrl!)}
                            className="kp-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFC62F] bg-[#FEE500] px-4 py-2 text-xs font-bold text-[#3C1E1E] cursor-pointer"
                          >
                            <span>
                              {cafeUi.contactKakao}: {spotlight.partner.kakaoUrl}
                            </span>
                            {copiedKakao === spotlight.partner.kakaoUrl ? (
                              <Check className="h-3.5 w-3.5 text-[#065F46]" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3 w-3 opacity-75" aria-hidden="true" />
                            )}
                          </button>
                        ))}
                      {spotlight.partner.linkUrl && (
                        <a
                          href={spotlight.partner.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="kp-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#BBD4CC] bg-white px-4 py-2 text-xs font-bold text-[#265045]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cafeUi.contactWebsite}</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
                {/* Subtle playful sketchbook corner page-curl fold */}
                <span
                  aria-hidden="true"
                  className="kp-page-curl pointer-events-none absolute bottom-0 right-0 hidden h-7 w-7 rounded-tl-xl md:block"
                />
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Proof Photo Lightbox Modal */}
      {proofLightbox &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="kp-motion-backdrop fixed inset-0 z-[80] flex items-center justify-center bg-[#0F2026]/82 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            data-testid="proof-lightbox-modal"
            onClick={() => setProofLightbox(null)}
          >
            <div
              className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border-2 border-white/80 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setProofLightbox(null)}
                aria-label={common.close}
                className="kp-pressable absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#1E3B35] shadow-md cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <img
                src={proofLightbox.src}
                alt={proofLightbox.caption}
                className="max-h-[78vh] w-full object-contain bg-[#F6F9F8]"
              />
              <div className="border-t border-[#DDEAE5] bg-white px-4 py-2.5 text-center text-xs font-bold text-[#1E3B35]">
                {proofLightbox.caption}
              </div>
            </div>
          </div>,
          document.body
        )}
    </LandmarkModalShell>
  );
};
