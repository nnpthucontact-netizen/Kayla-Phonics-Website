import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Lock,
  PenLine,
  Search,
  Sprout,
  Star,
  Trash2,
} from 'lucide-react';
import {
  DISTRICT_FILTER_LABELS,
  SchoolDistrictKey,
  searchInternationalSchools,
} from '../data/internationalSchools';
import {
  classifyRadishByLevels,
  computeAverageTeacherRating,
  FEEDBACK_LEVEL_OPTIONS,
  FeedbackLevelOption,
  formatStudyPeriod,
  getRadishMeta,
  RADISH_CATEGORIES,
  RADISH_GARDEN_UI,
  RadishType,
  TEACHER_HIGHLIGHT_OPTIONS,
  TEACHER_RATING_CRITERIA,
  TeacherRatingKey,
} from '../data/radishFeedbackConfig';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import {
  fetchRadishFeedbacks,
  RadishFeedbackRecord,
  submitRadishFeedback,
  uploadFeedbackMedia,
} from '../utils/enrollment';
import {
  RadishGardenBanner,
  RadishIllustrationSvg,
} from './CafeArtwork';
import {
  FeedbackPostcardModal,
  PostcardFeedbackViewItem,
} from './FeedbackPostcardModal';
import { LandmarkModalShell } from './LandmarkModalShell';
import { OwnerQuickAccessModal } from './OwnerQuickAccessModal';

interface GardenOfFeedbackModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
}

const GARDEN_PUBLIC_UI: Record<
  LangCode,
  {
    title: string;
    subtitle: string;
    heroTag: string;
    heroQuote: string;
    viewGardenBtn: string;
    writeFeedbackBtn: string;
    allFilter: string;
    categories: Record<RadishType, string>;
    notesUnit: string;
    emptyTitle: string;
    emptyBody: string;
    openPostcard: string;
    ownerBtnLabel: string;
    mediaUploading: string;
    mediaRemove: string;
    formErrorName: string;
    formErrorQuote: string;
    backToGarden: string;
    writeAnother: string;
    allDistrictsLabel: Record<SchoolDistrictKey, string>;
  }
> = {
  vi: {
    title: 'Vườn Củ Cải Feedback',
    subtitle: 'Mỗi luống củ cải là một chương trình học — đọc chia sẻ chân thật hoặc gửi cảm nhận mới của gia đình.',
    heroTag: 'Góc cảm nhận phụ huynh',
    heroQuote: 'Mỗi niềm vui nhỏ sau giờ học đều được gieo lại như một củ cải ấm áp trong khu vườn nhỏ.',
    viewGardenBtn: 'Vườn & Đọc Feedback',
    writeFeedbackBtn: 'Viết Feedback Mới',
    allFilter: 'Tất cả luống',
    categories: {
      pink_radish: 'Oxford Phonics World',
      white_daikon: 'Montessori Song ngữ',
      purple_radish: 'Read & Play · Oxford Reading Tree',
      golden_radish: 'Great Writing & Spark',
      orange_radish: 'Arts & Craft · Bé <1t',
      mint_radish: 'Gói Kết Hợp & Khác',
    },
    notesUnit: 'cảm nhận',
    emptyTitle: 'Luống củ cải này đang chờ những cảm nhận đầu tiên',
    emptyBody: 'Ba mẹ có thể gửi đôi dòng về niềm vui học tập của bé — cô Kayla sẽ sớm duyệt và trồng lên khu vườn.',
    openPostcard: 'Mở postcard →',
    ownerBtnLabel: 'Quản lý Vườn Feedback (Chủ trang)',
    mediaUploading: 'Đang tải tệp...',
    mediaRemove: 'Bỏ tệp',
    formErrorName: 'Ba mẹ vui lòng nhập tên hoặc biệt danh của bé.',
    formErrorQuote: 'Vui lòng chia sẻ ít nhất 8 ký tự về trải nghiệm học của bé.',
    backToGarden: 'Về lại vườn củ cải',
    writeAnother: 'Gửi thêm cảm nhận',
    allDistrictsLabel: {
      all: 'Tất cả',
      q2: 'Q2',
      q7: 'Q7',
      nhabe: 'Nhà Bè',
      thuduc: 'Thủ Đức',
    },
  },
  en: {
    title: 'Radish Feedback Garden',
    subtitle: 'Each bed grows reflections for a different program — read postcards or share your child’s journey.',
    heroTag: 'Parent Reflections',
    heroQuote: 'Every small spark of joy after class is planted here like a warm little radish in our garden.',
    viewGardenBtn: 'Garden & Read',
    writeFeedbackBtn: 'Write New Feedback',
    allFilter: 'All beds',
    categories: {
      pink_radish: 'Oxford Phonics World',
      white_daikon: 'Bilingual Montessori',
      purple_radish: 'Read & Play · Oxford Reading Tree',
      golden_radish: 'Great Writing & Spark',
      orange_radish: 'Arts & Craft · Under 1',
      mint_radish: 'Mixed Packages & Others',
    },
    notesUnit: 'notes',
    emptyTitle: 'This garden bed is waiting for its first reflection',
    emptyBody: 'Share a few warm lines about how your child feels — Kayla will review and plant it in the garden.',
    openPostcard: 'Open postcard →',
    ownerBtnLabel: 'Manage Feedback Garden (Owner)',
    mediaUploading: 'Uploading...',
    mediaRemove: 'Remove',
    formErrorName: 'Please enter your child’s name or nickname.',
    formErrorQuote: 'Please write at least 8 characters about your child’s experience.',
    backToGarden: 'Back to garden',
    writeAnother: 'Write another note',
    allDistrictsLabel: {
      all: 'All',
      q2: 'D2',
      q7: 'D7',
      nhabe: 'Nha Be',
      thuduc: 'Thu Duc',
    },
  },
  ko: {
    title: '무 피드백 정원',
    subtitle: '각 텃밭 구역은 서로 다른 수업 과정입니다 — 엽서를 읽거나 새 후기를 남겨보세요.',
    heroTag: '학부모 후기 공간',
    heroQuote: '수업 후 아이의 작은 기쁨 하나하나가 따뜻한 무가 되어 이 정원에 자라납니다.',
    viewGardenBtn: '정원 & 후기 보기',
    writeFeedbackBtn: '새 후기 작성하기',
    allFilter: '전체 보기',
    categories: {
      pink_radish: 'Oxford Phonics World',
      white_daikon: '이중언어 몬테소리',
      purple_radish: 'Read & Play · Oxford Reading Tree',
      golden_radish: 'Great Writing & Spark',
      orange_radish: 'Arts & Craft · 영아',
      mint_radish: '결합 과정 및 기타',
    },
    notesUnit: '개의 후기',
    emptyTitle: '첫 번째 후기를 기다리고 있어요',
    emptyBody: '아이의 즐거운 학습 이야기를 남겨주시면 Kayla 선생님 확인 후 정원에 올라갑니다.',
    openPostcard: '엽서 열기 →',
    ownerBtnLabel: '피드백 정원 관리 (선생님)',
    mediaUploading: '업로드 중...',
    mediaRemove: '삭제',
    formErrorName: '아이의 이름 또는 애칭을 입력해 주세요.',
    formErrorQuote: '아이의 수업 경험에 대해 8자 이상 작성해 주세요.',
    backToGarden: '정원으로 돌아가기',
    writeAnother: '후기 더 남기기',
    allDistrictsLabel: {
      all: '전체',
      q2: '2군',
      q7: '7군',
      nhabe: '냐베',
      thuduc: '투득',
    },
  },
  zh: {
    title: '萝卜反馈花园',
    subtitle: '每块菜畦对应不同课程 — 阅读家长明信片或写下您和孩子的新分享。',
    heroTag: '家长心声角落',
    heroQuote: '孩子课后的每一份小喜悦，都会化作一颗温暖的小萝卜种在这座花园里。',
    viewGardenBtn: '花园与阅读反馈',
    writeFeedbackBtn: '写新反馈',
    allFilter: '全部菜畦',
    categories: {
      pink_radish: 'Oxford Phonics World',
      white_daikon: '双语蒙特梭利',
      purple_radish: 'Read & Play · Oxford Reading Tree',
      golden_radish: 'Great Writing & Spark',
      orange_radish: 'Arts & Craft · 1岁以下',
      mint_radish: '组合课程及其他',
    },
    notesUnit: '条反馈',
    emptyTitle: '这块菜畦正在等待第一份心声',
    emptyBody: '欢迎家长留下孩子的学习感受，Kayla 老师审核后会种入花园展示。',
    openPostcard: '打开明信片 →',
    ownerBtnLabel: '管理反馈花园（店主）',
    mediaUploading: '正在上传...',
    mediaRemove: '移除',
    formErrorName: '请填写孩子的姓名或昵称。',
    formErrorQuote: '请至少输入 8 个字分享孩子的学习体验。',
    backToGarden: '返回萝卜花园',
    writeAnother: '再写一条',
    allDistrictsLabel: {
      all: '全部',
      q2: '2郡',
      q7: '7郡',
      nhabe: '家贝',
      thuduc: '守德',
    },
  },
  ja: {
    title: 'ラディッシュ感想ガーデン',
    subtitle: '各うねは別々のコースです — ポストカードを読むか、新しい感想をお寄せください。',
    heroTag: '保護者の声',
    heroQuote: 'レッスンのあとに生まれる小さな笑顔が、あたたかなラディッシュとしてここに育ちます。',
    viewGardenBtn: 'ガーデンを見る',
    writeFeedbackBtn: '新しい感想を書く',
    allFilter: 'すべて表示',
    categories: {
      pink_radish: 'Oxford Phonics World',
      white_daikon: 'バイリンガル・モンテッソーリ',
      purple_radish: 'Read & Play · Oxford Reading Tree',
      golden_radish: 'Great Writing & Spark',
      orange_radish: 'Arts & Craft · 1歳未満',
      mint_radish: 'ミックスコース・その他',
    },
    notesUnit: '件の声',
    emptyTitle: 'このうねは最初の感想を待っています',
    emptyBody: 'お子さまの学びの楽しさをぜひお寄せください。先生が確認後に公開します。',
    openPostcard: 'カードを開く →',
    ownerBtnLabel: 'ガーデン管理（オーナー）',
    mediaUploading: 'アップロード中...',
    mediaRemove: '削除',
    formErrorName: 'お子さまのお名前またはニックネームを入力してください。',
    formErrorQuote: 'レッスンの感想を8文字以上でご入力ください。',
    backToGarden: 'ガーデンに戻る',
    writeAnother: 'もう1件書く',
    allDistrictsLabel: {
      all: 'すべて',
      q2: '2区',
      q7: '7区',
      nhabe: 'ニャーベー',
      thuduc: 'トゥードゥック',
    },
  },
};

const LEVEL_GROUPS: FeedbackLevelOption['group'][] = [
  'Oxford Phonics',
  'Read & Play · Oxford Reading Tree',
  'Great Writing',
  'Montessori',
  'Khác',
];

function getLocalizedGroupLabel(group: FeedbackLevelOption['group'], lang: LangCode): string {
  if (group !== 'Khác') return group;
  switch (lang) {
    case 'en':
      return 'Other programs';
    case 'ko':
      return '기타 과정';
    case 'zh':
      return '其他课程';
    case 'ja':
      return 'その他';
    default:
      return 'Khác';
  }
}

function getLocalizedRadishName(radishType: RadishType, lang: LangCode): string {
  const meta = getRadishMeta(radishType);
  if (lang === 'vi') return meta.labelVi;
  const labels: Record<Exclude<LangCode, 'vi'>, Record<RadishType, string>> = {
    en: {
      pink_radish: 'Pink Radish',
      white_daikon: 'White Daikon',
      purple_radish: 'Purple Radish',
      golden_radish: 'Golden Radish',
      orange_radish: 'Orange Radish',
      mint_radish: 'Mint Radish',
    },
    ko: {
      pink_radish: '핑크 무',
      white_daikon: '화이트 무',
      purple_radish: '보라 무',
      golden_radish: '황금 무',
      orange_radish: '주황 무',
      mint_radish: '민트 무',
    },
    zh: {
      pink_radish: '粉萝卜',
      white_daikon: '白萝卜',
      purple_radish: '紫萝卜',
      golden_radish: '金萝卜',
      orange_radish: '橙萝卜',
      mint_radish: '青萝卜',
    },
    ja: {
      pink_radish: 'ピンクラディッシュ',
      white_daikon: '白だいこん',
      purple_radish: '紫ラディッシュ',
      golden_radish: '黄金ラディッシュ',
      orange_radish: 'オレンジラディッシュ',
      mint_radish: 'ミントラディッシュ',
    },
  };
  return labels[lang][radishType];
}

function toPostcardItem(item: RadishFeedbackRecord): PostcardFeedbackViewItem {
  return {
    id: item.id,
    radishType: (item.radishType as RadishType) || classifyRadishByLevels(item.levels || []),
    parent: item.parent,
    childName: item.childName,
    childAge: item.childAge,
    schoolName: item.schoolName,
    levels: item.levels,
    childContext: item.childContext,
    quote: item.quote,
    mediaUrl: item.mediaUrl,
    mediaKind: item.mediaKind,
    teacherRatings: item.teacherRatings,
    teacherHighlights: item.teacherHighlights,
    linkedStudentId: item.linkedStudentId,
    studyStartDate: item.studyStartDate,
    studyEndDate: item.studyEndDate,
    isOngoing: item.isOngoing,
    createdAt: item.createdAt,
  };
}

export const GardenOfFeedbackModal: React.FC<GardenOfFeedbackModalProps> = ({
  open,
  onClose,
  lang,
}) => {
  const common = TOWN_TRANSLATIONS[lang].common;
  const gUi = GARDEN_PUBLIC_UI[lang] ?? GARDEN_PUBLIC_UI.en;
  const formUi = RADISH_GARDEN_UI[lang] ?? RADISH_GARDEN_UI.en;

  const [view, setView] = useState<'garden' | 'write'>('garden');
  const [feedbacks, setFeedbacks] = useState<RadishFeedbackRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | RadishType>('all');
  const [activePostcard, setActivePostcard] = useState<PostcardFeedbackViewItem | null>(null);
  const [ownerOpen, setOwnerOpen] = useState(false);

  // Parent feedback submission form state
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('');
  const [parentName, setParentName] = useState('');
  const [schoolDistrict, setSchoolDistrict] = useState<SchoolDistrictKey>('all');
  const [schoolQuery, setSchoolQuery] = useState('');
  const [schoolDropdownOpen, setSchoolDropdownOpen] = useState(false);
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [teacherRatings, setTeacherRatings] = useState<Record<TeacherRatingKey, number>>({
    engagement: 5,
    teachingClarity: 5,
    progress: 5,
    materials: 5,
  });
  const [teacherHighlights, setTeacherHighlights] = useState<string[]>([]);
  const [quote, setQuote] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | undefined>(undefined);
  const [mediaKind, setMediaKind] = useState<'image' | 'video' | undefined>(undefined);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const loadPublicFeedbacks = useCallback(async () => {
    setLoading(true);
    try {
      const items = await fetchRadishFeedbacks();
      setFeedbacks(items);
    } catch {
      setFeedbacks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void loadPublicFeedbacks();
  }, [loadPublicFeedbacks, open]);

  const countsByType = useMemo(() => {
    const counts: Record<RadishType, number> = {
      pink_radish: 0,
      white_daikon: 0,
      purple_radish: 0,
      golden_radish: 0,
      orange_radish: 0,
      mint_radish: 0,
    };
    feedbacks.forEach((f) => {
      const rType = ((f.radishType as RadishType) || classifyRadishByLevels(f.levels || [])) as RadishType;
      if (rType in counts) counts[rType] += 1;
      else counts.mint_radish += 1;
    });
    return counts;
  }, [feedbacks]);

  const filteredFeedbacks = useMemo(() => {
    if (selectedCategory === 'all') return feedbacks;
    return feedbacks.filter((f) => {
      const rType = (f.radishType as RadishType) || classifyRadishByLevels(f.levels || []);
      return rType === selectedCategory;
    });
  }, [feedbacks, selectedCategory]);

  const matchingSchools = useMemo(
    () => searchInternationalSchools(schoolQuery, schoolDistrict).slice(0, 8),
    [schoolQuery, schoolDistrict]
  );

  const previewRadishType: RadishType = useMemo(
    () => classifyRadishByLevels(selectedLevels),
    [selectedLevels]
  );

  const toggleLevel = (id: string) => {
    setSelectedLevels((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetForm = () => {
    setChildName('');
    setChildAge('');
    setParentName('');
    setSchoolQuery('');
    setSchoolDistrict('all');
    setSelectedLevels([]);
    setTeacherRatings({
      engagement: 5,
      teachingClarity: 5,
      progress: 5,
      materials: 5,
    });
    setTeacherHighlights([]);
    setQuote('');
    setMediaUrl(undefined);
    setMediaKind(undefined);
    setFormError('');
    setSubmittedSuccess(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectCategory = (next: 'all' | RadishType) => {
    setSelectedCategory(next);
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const toggleHighlight = (label: string) => {
    setTeacherHighlights((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleMediaChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    setFormError('');
    try {
      const result = await uploadFeedbackMedia(file);
      setMediaUrl(result.url);
      setMediaKind(result.kind);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const trimmedChild = childName.trim();
    const trimmedQuote = quote.trim();
    if (!trimmedChild) {
      setFormError(gUi.formErrorName);
      return;
    }
    if (trimmedQuote.length < 8) {
      setFormError(gUi.formErrorQuote);
      return;
    }

    const levelLabels = selectedLevels.map((id) => {
      const found = FEEDBACK_LEVEL_OPTIONS.find((opt) => opt.id === id);
      return found ? found.label : id;
    });
    const displayParent =
      parentName.trim() ||
      (lang === 'vi'
        ? `Phụ huynh bé ${trimmedChild}`
        : `Parent of ${trimmedChild}`);

    const contextParts = [childAge.trim(), schoolQuery.trim()].filter(Boolean);

    setSubmitting(true);
    try {
      await submitRadishFeedback({
        cropType: 'tulip',
        radishType: previewRadishType,
        parent: displayParent,
        childName: trimmedChild,
        childAge: childAge.trim() || undefined,
        schoolName: schoolQuery.trim() || undefined,
        levels: levelLabels,
        childContext: contextParts.join(' · ') || trimmedChild,
        quote: trimmedQuote,
        mediaUrl,
        mediaKind,
        teacherRatings,
        teacherHighlights: teacherHighlights.length > 0 ? teacherHighlights : undefined,
      });
      setSubmittedSuccess(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={gUi.title}
      subtitle={gUi.subtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#ECF4E6]"
      maxWidthClass="max-w-5xl"
      watermarkVariant="garden"
      theme="garden"
      headerExtra={
        <button
          type="button"
          onClick={() => setOwnerOpen(true)}
          aria-label={gUi.ownerBtnLabel}
          title={gUi.ownerBtnLabel}
          data-testid="garden-owner-btn"
          className="kp-pressable flex h-9 w-9 items-center justify-center rounded-xl border border-[#7CA678]/35 bg-white/80 text-[#54664F] hover:bg-white hover:text-[#2F3E2B] cursor-pointer"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
        </button>
      }
    >
      <div className="space-y-5" data-testid="vegetable-feedback-garden">
        {/* Compact Handcrafted 2D Felt Garden Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-[#A8C19B]/55 bg-[#EEF4E7] shadow-xs">
          <RadishGardenBanner
            className="h-24 w-full object-cover object-center sm:h-28"
            alt={gUi.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#243220]/78 via-[#243220]/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-3 sm:px-5 sm:py-3.5">
            <p className="max-w-2xl font-display text-xs font-semibold leading-snug text-[#FFFDF7] sm:text-sm drop-shadow-xs">
              “{gUi.heroQuote}”
            </p>
          </div>
        </div>

        {/* Primary Action Toggle Bar (Browse Garden vs Write New Feedback) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-1 rounded-2xl border border-[#7CA678]/30 bg-white/90 p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setView('garden')}
              data-testid="garden-view-toggle-read"
              className={`kp-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                view === 'garden'
                  ? 'bg-[#4E7B48] text-white shadow-xs'
                  : 'text-[#3F533B] hover:bg-[#EDF4E7]'
              }`}
            >
              <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{gUi.viewGardenBtn}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                  view === 'garden' ? 'bg-white/20 text-white' : 'bg-[#EEF4E9] text-[#4E6948]'
                }`}
              >
                {feedbacks.length}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setView('write');
              setSubmittedSuccess(false);
            }}
            data-testid="garden-write-feedback-btn"
            className={`kp-pressable inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow-xs cursor-pointer ${
              view === 'write'
                ? 'bg-[#A65041] text-white ring-2 ring-[#C66B5B]/30'
                : 'bg-[#C66B5B] text-white hover:bg-[#B25A4B]'
            }`}
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            <span>{gUi.writeFeedbackBtn}</span>
          </button>
        </div>

        {/* VIEW 1: 2D STORYBOOK RADISH BEDS & POSTCARD GRID */}
        {view === 'garden' && (
          <div className="kp-motion-panel space-y-5">
            {/* Interactive 2D Storybook Radish Garden Beds */}
            <div className="rounded-3xl border border-[#C6D5BD]/70 bg-[#FBF8F0] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#53644E]">
                  {formUi.postcardHint}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectCategory('all')}
                  data-testid="garden-tab-all"
                  className={`kp-pressable rounded-lg px-3 py-1 text-[11px] font-bold cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-[#4E7B48] text-white'
                      : 'border border-[#B6C9AC] bg-white text-[#4A6144] hover:bg-[#EEF4E7]'
                  }`}
                >
                  {gUi.allFilter} ({feedbacks.length})
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {RADISH_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  const count = countsByType[cat.id];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(active ? 'all' : cat.id)}
                      data-testid={`garden-tab-${cat.id}`}
                      aria-pressed={active}
                      className={`kp-card-lift flex flex-col items-center rounded-2xl border-2 px-2 py-2.5 text-center transition-all cursor-pointer ${
                        active ? 'shadow-md ring-2 ring-[#4E7B48]/25' : 'shadow-xs'
                      }`}
                      style={{
                        backgroundColor: cat.softBgHex,
                        borderColor: active ? '#4E7B48' : cat.borderHex,
                      }}
                    >
                      <RadishIllustrationSvg radishType={cat.id} size={34} />
                      <div className="mt-1 text-[11px] font-bold leading-tight text-[#354032]">
                        {gUi.categories[cat.id]}
                      </div>
                      <div className="mt-0.5 text-[10px] font-semibold text-[#5C6B56] tabular-nums">
                        {count} {gUi.notesUnit}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instant Filtered Results Header & Postcards Grid */}
            <div ref={resultsRef} className="space-y-3" data-testid="garden-results-panel">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#354830]">
                  {selectedCategory === 'all'
                    ? `${gUi.allFilter} · ${filteredFeedbacks.length} ${gUi.notesUnit}`
                    : `${gUi.categories[selectedCategory]} · ${filteredFeedbacks.length} ${gUi.notesUnit}`}
                </div>
                {selectedCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('all')}
                    className="text-[11px] font-semibold text-[#4E7B48] hover:underline cursor-pointer"
                  >
                    {gUi.allFilter}
                  </button>
                )}
              </div>
            {loading ? (
              <div className="flex items-center justify-center py-10 text-xs text-[#54664F]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                ...
              </div>
            ) : filteredFeedbacks.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#B7C9AE] bg-[#FCFBF6] px-6 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF4E7]">
                  <RadishIllustrationSvg
                    radishType={selectedCategory === 'all' ? 'pink_radish' : selectedCategory}
                    size={42}
                  />
                </div>
                <h4 className="mt-3 font-display text-base font-bold text-[#354830]">
                  {gUi.emptyTitle}
                </h4>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5C6F56]">
                  {gUi.emptyBody}
                </p>
                <button
                  type="button"
                  onClick={() => setView('write')}
                  className="kp-pressable mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#C66B5B] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#B25A4B] cursor-pointer"
                >
                  <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{gUi.writeFeedbackBtn}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredFeedbacks.map((item) => {
                  const rType =
                    (item.radishType as RadishType) || classifyRadishByLevels(item.levels || []);
                  const meta = getRadishMeta(rType);
                  const period = formatStudyPeriod(
                    item.studyStartDate,
                    item.studyEndDate,
                    item.isOngoing
                  );
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActivePostcard(toPostcardItem(item))}
                      className="kp-card-lift group flex flex-col justify-between rounded-2xl border bg-[#FFFCF4] p-4 text-left shadow-xs hover:shadow-md cursor-pointer"
                      style={{ borderColor: meta.borderHex }}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <RadishIllustrationSvg radishType={rType} size={40} />
                            <div>
                              <div className="font-display text-sm font-bold text-[#2F3E2B]">
                                {item.childName || item.parent}
                              </div>
                              {(item.childAge || item.schoolName) && (
                                <div className="text-[11px] font-medium text-[#64755E]">
                                  {[item.childAge, item.schoolName].filter(Boolean).join(' · ')}
                                </div>
                              )}
                            </div>
                          </div>
                          {(() => {
                            const avg = computeAverageTeacherRating(item.teacherRatings);
                            return avg !== null ? (
                              <span className="shrink-0 inline-flex items-center gap-0.5 text-xs font-bold text-[#B87A1E] tabular-nums">
                                <Star className="h-3.5 w-3.5 fill-[#E5A93B] text-[#E5A93B]" aria-hidden="true" />
                                <span>{avg.toFixed(1)}</span>
                              </span>
                            ) : null;
                          })()}
                        </div>

                        {item.mediaUrl && item.mediaKind === 'image' && (
                          <div className="mt-3 overflow-hidden rounded-xl border border-[#E7DEC8]">
                            <img
                              src={item.mediaUrl}
                              alt={item.childName || item.parent}
                              className="h-32 w-full object-cover"
                            />
                          </div>
                        )}

                        <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#465341]">
                          “{item.quote}”
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#E6DCC6] pt-2 text-[10.5px] font-semibold text-[#6F6351]">
                        <span>{period || gUi.categories[rType]}</span>
                        <span className="text-[#4E7B48] group-hover:underline">
                          {gUi.openPostcard}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            </div>
          </div>
        )}

        {/* VIEW 2: PARENT FEEDBACK SUBMISSION FORM */}
        {view === 'write' && (
          <div
            className="kp-motion-panel rounded-3xl border border-[#D8CBB3] bg-[#FFFDF8] p-4 sm:p-6 shadow-xs"
            data-testid="garden-write-form"
          >
            {submittedSuccess ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF4E6] text-[#4E7B48]">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </div>
                <div className="mx-auto mt-3 flex justify-center">
                  <RadishIllustrationSvg radishType={previewRadishType} size={58} />
                </div>
                <h4 className="mt-2 font-display text-lg font-bold text-[#2F3E2B]">
                  {getLocalizedRadishName(previewRadishType, lang)}
                </h4>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4E614A]">
                  {formUi.submittedOk}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setView('garden');
                    }}
                    className="kp-pressable rounded-xl bg-[#4E7B48] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#3F663A] cursor-pointer"
                  >
                    {gUi.backToGarden}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="kp-pressable rounded-xl border border-[#C6B8A0] bg-white px-5 py-2.5 text-xs font-bold text-[#4B5B46] hover:bg-[#F7F3E8] cursor-pointer"
                  >
                    {gUi.writeAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Child / Parent info */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="fb-child-name"
                      className="mb-1 block text-xs font-bold text-[#3A4A36]"
                    >
                      {formUi.childNameLabel}
                    </label>
                    <input
                      id="fb-child-name"
                      type="text"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      placeholder={formUi.childNamePlaceholder}
                      required
                      className="min-h-[42px] w-full rounded-xl border border-[#C8BDA7] bg-white px-3 text-xs text-[#2F3E2B] focus:border-[#4E7B48] focus:outline-none focus:ring-2 focus:ring-[#4E7B48]/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fb-child-age"
                      className="mb-1 block text-xs font-bold text-[#3A4A36]"
                    >
                      {formUi.childAgeLabel}
                    </label>
                    <input
                      id="fb-child-age"
                      type="text"
                      value={childAge}
                      onChange={(e) => setChildAge(e.target.value)}
                      placeholder={formUi.childAgePlaceholder}
                      className="min-h-[42px] w-full rounded-xl border border-[#C8BDA7] bg-white px-3 text-xs text-[#2F3E2B] focus:border-[#4E7B48] focus:outline-none focus:ring-2 focus:ring-[#4E7B48]/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fb-parent-name"
                      className="mb-1 block text-xs font-bold text-[#3A4A36]"
                    >
                      {formUi.parentLabel}
                    </label>
                    <input
                      id="fb-parent-name"
                      type="text"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder={formUi.parentPlaceholder}
                      className="min-h-[42px] w-full rounded-xl border border-[#C8BDA7] bg-white px-3 text-xs text-[#2F3E2B] focus:border-[#4E7B48] focus:outline-none focus:ring-2 focus:ring-[#4E7B48]/20"
                    />
                  </div>
                </div>

                {/* School search with area chips */}
                <div className="space-y-2">
                  <label
                    htmlFor="fb-school-search"
                    className="block text-xs font-bold text-[#3A4A36]"
                  >
                    {formUi.schoolLabel}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {DISTRICT_FILTER_LABELS.map((d) => {
                      const active = schoolDistrict === d.key;
                      return (
                        <button
                          key={d.key}
                          type="button"
                          onClick={() => {
                            setSchoolDistrict(d.key);
                            setSchoolDropdownOpen(true);
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#4E7B48] text-white'
                              : 'border border-[#C8D4C2] bg-white text-[#4A5E46] hover:bg-[#EEF4E7]'
                          }`}
                        >
                          {gUi.allDistrictsLabel[d.key]}
                        </button>
                      );
                    })}
                  </div>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#71826C]"
                      aria-hidden="true"
                    />
                    <input
                      id="fb-school-search"
                      type="text"
                      value={schoolQuery}
                      onFocus={() => setSchoolDropdownOpen(true)}
                      onBlur={() => setTimeout(() => setSchoolDropdownOpen(false), 160)}
                      onChange={(e) => {
                        setSchoolQuery(e.target.value);
                        setSchoolDropdownOpen(true);
                      }}
                      placeholder={formUi.schoolPlaceholder}
                      className="min-h-[42px] w-full rounded-xl border border-[#C8BDA7] bg-white pl-9 pr-3 text-xs text-[#2F3E2B] focus:border-[#4E7B48] focus:outline-none focus:ring-2 focus:ring-[#4E7B48]/20"
                    />
                    {schoolDropdownOpen && matchingSchools.length > 0 && (
                      <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-2xl border border-[#C8BDA7] bg-white p-1.5 shadow-lg">
                        {matchingSchools.map((school) => (
                          <button
                            key={school.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setSchoolQuery(school.shortName || school.name);
                              setSchoolDropdownOpen(false);
                            }}
                            className="flex w-full flex-col rounded-xl px-3 py-2 text-left hover:bg-[#EEF4E7] cursor-pointer"
                          >
                            <span className="text-xs font-bold text-[#2F3E2B]">{school.name}</span>
                            <span className="text-[10.5px] text-[#667861]">{school.areaLabel}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B7967]">{formUi.schoolCustomHint}</p>
                </div>

                {/* Program/Level Multi-Select + Live Radish Preview */}
                <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#D4DFCD] bg-[#F7FAF4] p-4 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-9">
                    <div>
                      <div className="text-xs font-bold text-[#354632]">{formUi.levelsLabel}</div>
                      <div className="text-[11px] text-[#5C6F57]">{formUi.levelsHint}</div>
                    </div>
                    <div className="space-y-2.5">
                      {LEVEL_GROUPS.map((group) => {
                        const opts = FEEDBACK_LEVEL_OPTIONS.filter((o) => o.group === group);
                        return (
                          <div key={group}>
                            <div className="mb-1 text-[11px] font-bold text-[#4D6349]">
                              {getLocalizedGroupLabel(group, lang)}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {opts.map((opt) => {
                                const selected = selectedLevels.includes(opt.id);
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => toggleLevel(opt.id)}
                                    aria-pressed={selected}
                                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                                      selected
                                        ? 'border-[#4E7B48] bg-[#4E7B48] text-white shadow-xs'
                                        : 'border-[#C6D2BF] bg-white text-[#41523E] hover:border-[#7CA678]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-2xl border border-[#D8CEBA] bg-[#FFFDF8] p-3 text-center lg:col-span-3">
                    <span className="text-[10.5px] font-semibold text-[#66735F]">
                      {formUi.autoRadishLabel}
                    </span>
                    <div className="mt-2">
                      <RadishIllustrationSvg radishType={previewRadishType} size={58} />
                    </div>
                    <div className="mt-1.5 font-display text-xs font-bold text-[#2F3E2B]">
                      {getLocalizedRadishName(previewRadishType, lang)}
                    </div>
                    <div className="mt-0.5 text-[10.5px] text-[#5C6D58]">
                      {gUi.categories[previewRadishType]}
                    </div>
                  </div>
                </div>

                {/* Standardized Parent-to-Teacher Evaluation Rubric */}
                <div className="rounded-2xl border border-[#E2D4B8] bg-[#FAF6EC] p-4 space-y-3.5">
                  <div>
                    <div className="text-xs font-bold text-[#3C4B36]">
                      {lang === 'vi'
                        ? 'Đánh giá quá trình giảng dạy của cô Kayla (chuẩn hoá)'
                        : lang === 'en'
                          ? 'Standardized Teaching Evaluation'
                          : lang === 'ko'
                            ? '선생님 수업 평가'
                            : lang === 'zh'
                              ? '教学体验标准评价'
                              : 'レッスン・先生への評価'}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#6E634F]">
                      {lang === 'vi'
                        ? 'Chạm vào số sao để đánh giá và chọn các điểm ba mẹ hài lòng nhất.'
                        : lang === 'en'
                          ? 'Tap stars to rate each aspect and pick what your family appreciated most.'
                          : lang === 'ko'
                            ? '별을 눌러 항목별로 평가하고 만족스러웠던 점을 선택해 주세요.'
                            : lang === 'zh'
                              ? '点击星星进行分项评分，并勾选最让您满意的亮点。'
                              : '星をタップして各項目の評価と良かった点をお選びください。'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {TEACHER_RATING_CRITERIA.map((criterion) => {
                      const val = teacherRatings[criterion.key];
                      return (
                        <div
                          key={criterion.key}
                          className="flex flex-col justify-between gap-1.5 rounded-xl border border-[#E6DAC2] bg-[#FFFDF8] p-3"
                        >
                          <span className="text-[11.5px] font-semibold leading-snug text-[#394835]">
                            {criterion.label[lang]}
                          </span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((starNum) => (
                              <button
                                key={starNum}
                                type="button"
                                onClick={() =>
                                  setTeacherRatings((prev) => ({
                                    ...prev,
                                    [criterion.key]: starNum,
                                  }))
                                }
                                aria-label={`${criterion.label[lang]}: ${starNum}/5`}
                                className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                              >
                                <Star
                                  className={`h-5 w-5 ${
                                    starNum <= val
                                      ? 'fill-[#E5A93B] text-[#E5A93B]'
                                      : 'text-[#D6CCBA]'
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            ))}
                            <span className="ml-1.5 text-[11px] font-bold text-[#9C6C1C] tabular-nums">
                              {val}/5
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div>
                    <div className="mb-1.5 text-[11px] font-bold text-[#4D5D48]">
                      {lang === 'vi'
                        ? 'Điểm ba mẹ ấn tượng nhất (chọn nhiều mục)'
                        : lang === 'en'
                          ? 'Highlights you loved (multi-select)'
                          : lang === 'ko'
                            ? '가장 만족스러웠던 점 (복수 선택)'
                            : lang === 'zh'
                              ? '最令家长满意的亮点（可多选）'
                              : '特に印象に残った点（複数選択可）'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(TEACHER_HIGHLIGHT_OPTIONS[lang] ?? TEACHER_HIGHLIGHT_OPTIONS.vi).map(
                        (label) => {
                          const picked = teacherHighlights.includes(label);
                          return (
                            <button
                              key={label}
                              type="button"
                              onClick={() => toggleHighlight(label)}
                              aria-pressed={picked}
                              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                                picked
                                  ? 'border-[#4E7B48] bg-[#4E7B48] text-white'
                                  : 'border-[#D5C9B2] bg-white text-[#4A5A45] hover:border-[#7CA678]'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>

                {/* Quote Textarea */}
                <div>
                  <label
                    htmlFor="fb-quote"
                    className="mb-1 block text-xs font-bold text-[#3A4A36]"
                  >
                    {formUi.quoteLabel}
                  </label>
                  <textarea
                    id="fb-quote"
                    rows={4}
                    required
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder={formUi.quotePlaceholder}
                    className="w-full rounded-xl border border-[#C8BDA7] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#2F3E2B] focus:border-[#4E7B48] focus:outline-none focus:ring-2 focus:ring-[#4E7B48]/20"
                  />
                </div>

                {/* Optional Media Upload */}
                <div className="rounded-2xl border border-dashed border-[#C7BFA9] bg-[#FBF8F1] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div>
                      <div className="text-xs font-bold text-[#3A4A36]">{formUi.mediaLabel}</div>
                      <p className="mt-0.5 text-[11px] text-[#66705F]">{formUi.mediaPrivacyNote}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,video/*"
                        onChange={handleMediaChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingMedia}
                        onClick={() => fileInputRef.current?.click()}
                        className="kp-pressable inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#96B28F] bg-white px-3 py-1.5 text-xs font-bold text-[#3C5B37] hover:bg-[#EEF4E7] disabled:opacity-60 cursor-pointer"
                      >
                        {uploadingMedia ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{uploadingMedia ? gUi.mediaUploading : formUi.mediaUploadBtn}</span>
                      </button>
                    </div>
                  </div>
                  {mediaUrl && (
                    <div className="mt-3 flex items-center gap-3">
                      {mediaKind === 'video' ? (
                        <video
                          src={mediaUrl}
                          className="h-16 w-24 rounded-xl border border-[#D8CEBA] object-cover"
                        />
                      ) : (
                        <img
                          src={mediaUrl}
                          alt="Preview"
                          className="h-16 w-16 rounded-xl border border-[#D8CEBA] object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMediaUrl(undefined);
                          setMediaKind(undefined);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#B34A3C] hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{gUi.mediaRemove}</span>
                      </button>
                    </div>
                  )}
                </div>

                {formError && (
                  <div className="rounded-xl border border-[#D87C74]/50 bg-[#FFF2F0] px-3.5 py-2.5 text-xs font-semibold text-[#9F3D34]">
                    {formError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setView('garden')}
                    className="rounded-xl border border-[#C8BDA7] bg-white px-4 py-2.5 text-xs font-bold text-[#50604B] hover:bg-[#F5F1E8] cursor-pointer"
                  >
                    {gUi.backToGarden}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || uploadingMedia}
                    data-testid="garden-submit-feedback-btn"
                    className="kp-pressable inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#C66B5B] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#B25A4B] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>{submitting ? formUi.submittingBtn : formUi.submitBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      <FeedbackPostcardModal
        item={activePostcard}
        onClose={() => setActivePostcard(null)}
        lang={lang}
      />

      <OwnerQuickAccessModal
        open={ownerOpen}
        onClose={() => {
          setOwnerOpen(false);
          void loadPublicFeedbacks();
        }}
        initialSection="garden"
        title={gUi.ownerBtnLabel}
      />
    </LandmarkModalShell>
  );
};
