import React, { useMemo, useState } from 'react';
import {
  Baby,
  BookOpen,
  Calculator,
  Check,
  Clock,
  Eye,
  EyeOff,
  Gift,
  Info,
  KeyRound,
  Laptop,
  Lock,
  Mail,
  MapPin,
  Palette,
  PenTool,
  Puzzle,
  Sparkles,
  Stamp,
  Ticket,
  Unlock,
  Users,
} from 'lucide-react';
import {
  calculateTuitionEstimate,
  formatVnd,
  OFFLINE_PROGRAM_RATES,
  OfflineProgramRate,
  ONLINE_TUITION_OPTIONS,
  TUITION_OFFER_RULES,
} from '../data/pricingConfig';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { ContactChannelsBar } from './ContactChannelsBar';
import { LandmarkModalShell } from './LandmarkModalShell';

interface PostOfficeModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  onGoToReceptionist: () => void;
}

interface BoardCopy {
  stationBrand: string;
  stationTag: string;
  postmarkTop: string;
  postmarkCenter: string;
  postmarkBottom: string;
  counter1Badge: string;
  counter2Badge: string;
  offlineHeading: string;
  offlineSub: string;
  offlinePriorityBadge: string;
  onlineHeading: string;
  onlineSub: string;
  onlineLimitedNote: string;
  duration45: string;
  duration60: string;
  perLearnerSuffix: string;
  colProgram: string;
  colHourly: string;
  colNote: string;
  perHourSuffix: string;
  offlineOnlyTag: string;
  offersHeading: string;
  voucherLabel: string;
  calcHeading: string;
  receiptTitle: string;
  receiptCode: string;
  receiptStamp: string;
  calcModeOnline: string;
  calcModeOffline: string;
  calcHour1Label: string;
  calcHour2Label: string;
  calcHour2None: string;
  calcPack5Label: string;
  calcBaseLabel: string;
  calcTwoHourDiscountLabel: string;
  calcPackDiscountLabel: string;
  calcFinalLabel: string;
  calcPerSessionNote: string;
  footerNote: string;
}

interface LockCopy {
  badge: string;
  title: string;
  description: string;
  inputPlaceholder: string;
  unlockBtn: string;
  wrongCode: string;
  unlockedBadge: string;
  relockBtn: string;
  hintContact: string;
}

const TUITION_PASSCODE = '2027';
const TUITION_UNLOCK_STORAGE_KEY = 'kp_tuition_unlocked_v1';

const LOCK_COPY: Record<LangCode, LockCopy> = {
  vi: {
    badge: 'BIỂU PHÍ RIÊNG TƯ · CẦN MÃ KHÓA',
    title: 'Nhập mã khóa để mở biểu phí học phí',
    description:
      'Ba mẹ vẫn có thể tham quan các quầy chương trình, ưu đãi và quyền lợi đi kèm bên dưới. Vui lòng nhập mã khóa riêng do cô Kayla gửi để xem chi tiết học phí và công cụ tạm tính.',
    inputPlaceholder: 'Nhập mã khóa...',
    unlockBtn: 'Mở khóa biểu phí',
    wrongCode: 'Mã khóa chưa chính xác. Ba mẹ vui lòng kiểm tra lại hoặc nhắn cô Kayla nhé.',
    unlockedBadge: 'Đã mở khóa biểu phí',
    relockBtn: 'Khóa lại',
    hintContact: 'Chưa có mã khóa? Ba mẹ có thể nhắn Zalo / Gmail / KakaoTalk bên dưới để nhận mã trực tiếp.',
  },
  en: {
    badge: 'PRIVATE RATE SHEET · PASSCODE REQUIRED',
    title: 'Enter passcode to view tuition rates',
    description:
      'Feel free to tour our Post Office counters, included benefits, and contact options below. Enter the private passcode shared by Kayla to unlock detailed tuition fees and the estimator.',
    inputPlaceholder: 'Enter passcode...',
    unlockBtn: 'Unlock Rates',
    wrongCode: 'Incorrect passcode. Please try again or contact Kayla for access.',
    unlockedBadge: 'Rates unlocked',
    relockBtn: 'Lock again',
    hintContact: 'Need a passcode? Message Kayla via Zalo, Gmail, or KakaoTalk below.',
  },
  ko: {
    badge: '비공개 요금표 · 암호 필요',
    title: '수강료 확인을 위해 암호를 입력해 주세요',
    description:
      '아래 우체국 안내, 포함 혜택 및 문의 채널은 자유롭게 둘러보실 수 있습니다. 상세 수강료와 계산기를 보려면 케일라 선생님께 받은 암호를 입력해 주세요.',
    inputPlaceholder: '암호 입력...',
    unlockBtn: '요금표 열기',
    wrongCode: '암호가 일치하지 않습니다. 다시 확인하시거나 선생님께 문의해 주세요.',
    unlockedBadge: '요금표 잠금 해제됨',
    relockBtn: '다시 잠그기',
    hintContact: '암호가 없으시면 아래 Zalo / Gmail / KakaoTalk으로 편하게 문의해 주세요.',
  },
  zh: {
    badge: '私密资费表 · 需要密码',
    title: '请输入密码查看详细学费',
    description:
      '欢迎先浏览邮局各窗口介绍、课程权益与联系方式。输入 Kayla 老师提供的专属密码后，即可查看详细学费表及试算工具。',
    inputPlaceholder: '输入密码...',
    unlockBtn: '解锁学费表',
    wrongCode: '密码不正确，请重试或联系 Kayla 老师获取密码。',
    unlockedBadge: '学费表已解锁',
    relockBtn: '重新锁定',
    hintContact: '还没有密码？可通过下方 Zalo / Gmail / KakaoTalk 联系老师获取。',
  },
  ja: {
    badge: '限定料金表 · パスコード必要',
    title: '受講料をご覧になるにはパスコードを入力してください',
    description:
      '各窓口のご案内・特典・お問い合わせ先はどなたでもご覧いただけます。詳細な受講料とお見積り窓口は、Kayla先生から共有されたパスコードで解除できます。',
    inputPlaceholder: 'パスコードを入力...',
    unlockBtn: '料金表を開く',
    wrongCode: 'パスコードが正しくありません。再度ご確認いただくか先生までご連絡ください。',
    unlockedBadge: '料金表ロック解除中',
    relockBtn: '再ロック',
    hintContact: 'パスコードをご希望の方は下の Zalo / Gmail / KakaoTalk からご連絡ください。',
  },
};

const AIRMAIL_STRIPE_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(135deg, #B84C42 0px, #B84C42 14px, #FBF6EC 14px, #FBF6EC 25px, #355C8A 25px, #355C8A 39px, #FBF6EC 39px, #FBF6EC 50px)',
};

const BOARD_COPY: Record<LangCode, BoardCopy> = {
  vi: {
    stationBrand: 'TRẠM BƯU ĐIỆN HỌC PHÍ · KAYLA POST',
    stationTag: 'MÃ BƯU CỤC · Q9-Q2-05KM',
    postmarkTop: 'TP.HCM · VN',
    postmarkCenter: 'PRIORITY',
    postmarkBottom: 'POST OFFICE',
    counter1Badge: 'QUẦY 01 · TẠI NHÀ',
    counter2Badge: 'QUẦY 02 · AIR-MAIL ONLINE',
    offlineHeading: 'Bảng Cước Tại Nhà · Offline',
    offlineSub:
      'Tuyến ưu tiên: Vinhomes Grand Park (Q9) – The Vista An Phú (Q2) · bán kính 5km · giáo cụ mang tận nhà.',
    offlinePriorityBadge: 'Ưu tiên',
    onlineHeading: 'Quầy Air-Mail Trực Tuyến · Online (45 & 60 phút)',
    onlineSub:
      'Phù hợp cho học viên ở xa hoặc gia đình cần lịch linh hoạt. Khung 45 phút giúp bé giữ trọn sự tập trung.',
    onlineLimitedNote: 'Số lượng khung giờ có hạn',
    duration45: '45 phút',
    duration60: '60 phút',
    perLearnerSuffix: '/ 1 học sinh',
    colProgram: 'Chương trình học',
    colHourly: 'Tem cước / 1 giờ',
    colNote: 'Chi tiết & Giáo cụ',
    perHourSuffix: '/ 1 giờ / 1 học sinh',
    offlineOnlyTag: 'Chỉ dạy Offline',
    offersHeading: 'Tem Phiếu Ưu Đãi Đặc Biệt',
    voucherLabel: 'VOUCHER BƯU ĐIỆN',
    calcHeading: 'Quầy Tạm Tính Cước Học Phí',
    receiptTitle: 'PHIẾU TẠM TÍNH HỌC PHÍ',
    receiptCode: 'NO. KP-POST-2026',
    receiptStamp: 'BIỂU PHÍ CHUẨN',
    calcModeOnline: 'Học Online',
    calcModeOffline: 'Học Offline tại nhà',
    calcHour1Label: 'Môn giờ thứ 1',
    calcHour2Label: 'Thêm giờ thứ 2 (Mix 2 tiếng / buổi · Giảm 5%)',
    calcHour2None: 'Chỉ học 1 giờ / buổi (Không mix)',
    calcPack5Label: 'Đóng trọn gói 5 buổi (Giảm thêm 10%)',
    calcBaseLabel: 'Học phí gốc mỗi buổi',
    calcTwoHourDiscountLabel: 'Ưu đãi buổi 2 tiếng (-5%)',
    calcPackDiscountLabel: 'Ưu đãi gói 5 buổi (-10%)',
    calcFinalLabel: 'Tổng thanh toán dự kiến',
    calcPerSessionNote: 'buổi',
    footerNote: 'Gửi phiếu đăng ký hoặc nhắn KakaoTalk (kaylakayla) để chốt lịch sớm nhất.',
  },
  en: {
    stationBrand: 'TUITION POST OFFICE · KAYLA POST',
    stationTag: 'POSTAL CODE · D9-D2-05KM',
    postmarkTop: 'HCMC · VN',
    postmarkCenter: 'PRIORITY',
    postmarkBottom: 'POST OFFICE',
    counter1Badge: 'COUNTER 01 · IN-HOME',
    counter2Badge: 'COUNTER 02 · AIR-MAIL ONLINE',
    offlineHeading: 'In-Home Offline Tariff Board',
    offlineSub:
      'Priority corridor: Vinhomes Grand Park (D9) – The Vista An Phú (D2) · 5km radius · tactile kits brought home.',
    offlinePriorityBadge: 'Priority',
    onlineHeading: 'Air-Mail Online Window (45 & 60 mins)',
    onlineSub:
      'Best for families outside the priority corridor. 45-minute sessions keep young learners focused and engaged.',
    onlineLimitedNote: 'Limited Online slots',
    duration45: '45 mins',
    duration60: '60 mins',
    perLearnerSuffix: '/ learner',
    colProgram: 'Program',
    colHourly: 'Postage / 1h',
    colNote: 'Details & Kits',
    perHourSuffix: '/ 1 hour / learner',
    offlineOnlyTag: 'Offline only',
    offersHeading: 'Discount Postage Coupons',
    voucherLabel: 'POSTAL VOUCHER',
    calcHeading: 'Quick Postage & Tuition Estimator',
    receiptTitle: 'TUITION DISPATCH SLIP',
    receiptCode: 'NO. KP-POST-2026',
    receiptStamp: 'STANDARD RATE',
    calcModeOnline: 'Online Class',
    calcModeOffline: 'In-Home Offline',
    calcHour1Label: 'First Hour Program',
    calcHour2Label: 'Add Second Hour (2h Mixable Session · -5%)',
    calcHour2None: '1-hour session only (No mix)',
    calcPack5Label: 'Bundle 5 sessions upfront (-10% extra)',
    calcBaseLabel: 'Base rate per session',
    calcTwoHourDiscountLabel: '2-hour session discount (-5%)',
    calcPackDiscountLabel: '5-session bundle discount (-10%)',
    calcFinalLabel: 'Estimated total',
    calcPerSessionNote: 'sessions',
    footerNote: 'Submit registration or message KakaoTalk (kaylakayla) to lock your slot faster.',
  },
  ko: {
    stationBrand: '수강료 우체국 · KAYLA POST',
    stationTag: '우편 구역 · 9군-2군-05KM',
    postmarkTop: 'HCMC · VN',
    postmarkCenter: 'PRIORITY',
    postmarkBottom: 'POST OFFICE',
    counter1Badge: '창구 01 · 방문 수업',
    counter2Badge: '창구 02 · 항공 온라인',
    offlineHeading: '방문 오프라인 요금표',
    offlineSub:
      '우선 방문: 빈홈 그랜드 파크(9군) – 더 비스타 안푸(2군) · 반경 5km · 실물 교구 지참.',
    offlinePriorityBadge: '우선 진행',
    onlineHeading: '항공 온라인 창구 (45분 & 60분)',
    onlineSub:
      '거리가 먼 가정에 적합한 수업입니다. 온라인은 집중도가 높은 45분 수업을 중심으로 운영합니다.',
    onlineLimitedNote: '온라인 시간대 한정 운영',
    duration45: '45분',
    duration60: '60분',
    perLearnerSuffix: '/ 1명',
    colProgram: '프로그램',
    colHourly: '1시간 요금',
    colNote: '상세 안내',
    perHourSuffix: '/ 1시간 / 1명',
    offlineOnlyTag: '오프라인 전용',
    offersHeading: '특별 할인 우표 쿠폰',
    voucherLabel: 'POSTAL VOUCHER',
    calcHeading: '수강료 간편 계산 창구',
    receiptTitle: '수강료 임시 영수증',
    receiptCode: 'NO. KP-POST-2026',
    receiptStamp: '정가 안내',
    calcModeOnline: '온라인 수업',
    calcModeOffline: '오프라인 방문',
    calcHour1Label: '1교시 과목',
    calcHour2Label: '2교시 추가 (2시간 믹스 수업 · 5% 할인)',
    calcHour2None: '1시간 수업만 진행',
    calcPack5Label: '5회 패키지 일괄 등록 (10% 추가 할인)',
    calcBaseLabel: '1회 기본 수강료',
    calcTwoHourDiscountLabel: '2시간 연속 할인 (-5%)',
    calcPackDiscountLabel: '5회 패키지 할인 (-10%)',
    calcFinalLabel: '예상 총 수강료',
    calcPerSessionNote: '회',
    footerNote: '가장 빠른 일정 확정은 KakaoTalk(kaylakayla)으로 문의해 주세요.',
  },
  zh: {
    stationBrand: '学费邮局驿站 · KAYLA POST',
    stationTag: '邮区编码 · 9郡-2郡-05KM',
    postmarkTop: 'HCMC · VN',
    postmarkCenter: 'PRIORITY',
    postmarkBottom: 'POST OFFICE',
    counter1Badge: '1号窗口 · 线下上门',
    counter2Badge: '2号窗口 · 航空线上',
    offlineHeading: '线下上门资费表',
    offlineSub:
      '优先上门：Vinhomes Grand Park（9郡）– The Vista An Phú（2郡）· 半径5公里 · 携带实体教具。',
    offlinePriorityBadge: '优先推荐',
    onlineHeading: '航空线上窗口 (45 分钟 & 60 分钟)',
    onlineSub:
      '适合较远家庭或需要灵活安排时间的学员。45 分钟有助于孩子保持专注。',
    onlineLimitedNote: '线上时段名额有限',
    duration45: '45 分钟',
    duration60: '60 分钟',
    perLearnerSuffix: '/ 位',
    colProgram: '课程项目',
    colHourly: '邮票资费 / 1小时',
    colNote: '课程详情与教具',
    perHourSuffix: '/ 小时 / 位',
    offlineOnlyTag: '仅限线下',
    offersHeading: '专属折扣邮票券',
    voucherLabel: 'POSTAL VOUCHER',
    calcHeading: '学费试算窗口',
    receiptTitle: '学费预估回执单',
    receiptCode: 'NO. KP-POST-2026',
    receiptStamp: '标准资费',
    calcModeOnline: '线上课程',
    calcModeOffline: '线下上门',
    calcHour1Label: '第 1 小时课程',
    calcHour2Label: '加选第 2 小时（2小时自由拼课 · 减 5%）',
    calcHour2None: '仅单节 1 小时（不拼课）',
    calcPack5Label: '连报 5 节课时包（额外享 10% 折扣）',
    calcBaseLabel: '单节基础学费',
    calcTwoHourDiscountLabel: '2 小时连堂优惠 (-5%)',
    calcPackDiscountLabel: '5 节课程包优惠 (-10%)',
    calcFinalLabel: '预计总学费',
    calcPerSessionNote: '节',
    footerNote: '建议添加 KakaoTalk（kaylakayla）更快确认课表。',
  },
  ja: {
    stationBrand: '受講料郵便局 · KAYLA POST',
    stationTag: '局コード · 9区-2区-05KM',
    postmarkTop: 'HCMC · VN',
    postmarkCenter: 'PRIORITY',
    postmarkBottom: 'POST OFFICE',
    counter1Badge: '窓口 01 · ご自宅訪問',
    counter2Badge: '窓口 02 · エアメールオンライン',
    offlineHeading: '対面ご自宅訪問 料金表',
    offlineSub:
      '優先訪問：Vinhomes Grand Park（9区）– The Vista An Phú（2区）・半径5km圏内・実物教具持参。',
    offlinePriorityBadge: '優先案内',
    onlineHeading: 'オンライン窓口（45分・60分）',
    onlineSub:
      '遠方のご家庭向けのコースです。お子さまが集中しやすい45分枠を中心にご案内しています。',
    onlineLimitedNote: 'オンライン枠は限りがあります',
    duration45: '45分',
    duration60: '60分',
    perLearnerSuffix: '/ 1名',
    colProgram: 'プログラム',
    colHourly: '切手料金 / 1時間',
    colNote: '内容・教具',
    perHourSuffix: '/ 1時間 / 1名',
    offlineOnlyTag: '対面専用',
    offersHeading: '割引切手クーポン',
    voucherLabel: 'POSTAL VOUCHER',
    calcHeading: '受講料お見積り窓口',
    receiptTitle: '受講料お見積り控え',
    receiptCode: 'NO. KP-POST-2026',
    receiptStamp: '正規料金',
    calcModeOnline: 'オンライン',
    calcModeOffline: '対面訪問',
    calcHour1Label: '1時間目の科目',
    calcHour2Label: '2時間目を追加（2時間ミックス受講 · 5%オフ）',
    calcHour2None: '1時間のみ受講',
    calcPack5Label: '5回パックお申し込み（さらに10%オフ）',
    calcBaseLabel: '1回あたり基本料金',
    calcTwoHourDiscountLabel: '2時間連続割引 (-5%)',
    calcPackDiscountLabel: '5回パック割引 (-10%)',
    calcFinalLabel: '合計お見積り',
    calcPerSessionNote: '回',
    footerNote: 'お急ぎの際は KakaoTalk（kaylakayla）からご連絡ください。',
  },
};

function renderProgramIcon(iconName: OfflineProgramRate['iconName']) {
  switch (iconName) {
    case 'puzzle':
      return Puzzle;
    case 'baby':
      return Baby;
    case 'book-open':
      return BookOpen;
    case 'pen-tool':
      return PenTool;
    case 'sparkles':
      return Sparkles;
    case 'palette':
      return Palette;
  }
}

export const PostOfficeModal: React.FC<PostOfficeModalProps> = ({
  open,
  onClose,
  lang,
  onGoToReceptionist,
}) => {
  const t = TOWN_TRANSLATIONS[lang].postOffice;
  const common = TOWN_TRANSLATIONS[lang].common;
  const copy = BOARD_COPY[lang];
  const lockCopy = LOCK_COPY[lang];

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(TUITION_UNLOCK_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [passcodeError, setPasscodeError] = useState(false);

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === TUITION_PASSCODE) {
      setIsUnlocked(true);
      setPasscodeError(false);
      setPasscodeInput('');
      try {
        window.sessionStorage.setItem(TUITION_UNLOCK_STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    } else {
      setPasscodeError(true);
    }
  };

  const handleRelock = () => {
    setIsUnlocked(false);
    setPasscodeInput('');
    setPasscodeError(false);
    try {
      window.sessionStorage.removeItem(TUITION_UNLOCK_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const [calcMode, setCalcMode] = useState<'online' | 'offline'>('offline');
  const [onlineOptId, setOnlineOptId] = useState<'online-1on1' | 'online-group3'>('online-1on1');
  const [onlineMins, setOnlineMins] = useState<45 | 60>(45);
  const [hour1Id, setHour1Id] = useState<OfflineProgramRate['id']>('oxford-phonics');
  const [hour2Id, setHour2Id] = useState<OfflineProgramRate['id'] | 'none'>('arts-and-craft');
  const [isPack5, setIsPack5] = useState<boolean>(false);

  const estimate = useMemo(
    () =>
      calculateTuitionEstimate({
        mode: calcMode,
        onlineOptionId: onlineOptId,
        onlineMinutes: onlineMins,
        offlineHour1Id: hour1Id,
        offlineHour2Id: hour2Id === 'none' ? null : hour2Id,
        isFiveSessionPack: isPack5,
      }),
    [calcMode, onlineOptId, onlineMins, hour1Id, hour2Id, isPack5]
  );

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={t.title}
      subtitle={t.subtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#EEF4FB]"
      maxWidthClass="max-w-4xl"
      watermarkVariant="tuition"
      theme="post-office"
    >
      <div className="space-y-5">
        {/* VINTAGE POST OFFICE DISPATCH COUNTER MASTHEAD */}
        <div
          data-testid="post-office-station-header"
          className="relative overflow-hidden rounded-[26px] border-2 border-[#C7B393] bg-[#FBF6EA] shadow-[0_10px_28px_rgba(78,56,34,0.12)]"
        >
          {/* Classic air-mail striped awning strip */}
          <div className="h-3 w-full" style={AIRMAIL_STRIPE_STYLE} aria-hidden="true" />

          <div className="relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#B84C42]/45 bg-[#FFF9F2] text-[#A63D34] shadow-xs">
                <Mail className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#355C8A]">
                    {copy.stationTag}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold tracking-wide text-[#2D251D] sm:text-lg">
                  {copy.stationBrand}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="rounded border border-[#4E7B48]/45 bg-[#ECF4E8] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#31582C]">
                    {copy.counter1Badge}
                  </span>
                  <span className="rounded border border-[#355C8A]/35 bg-[#EDF2F8] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#2B4E75]">
                    {copy.counter2Badge}
                  </span>
                </div>
              </div>
            </div>

            {/* Vintage circular rubber postmark stamp */}
            <div
              aria-hidden="true"
              className="hidden h-20 w-20 shrink-0 -rotate-12 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#A63D34]/65 bg-[#FFF6F2]/70 text-center text-[#9E382F] sm:flex"
            >
              <span className="text-[7.5px] font-bold tracking-[0.14em]">{copy.postmarkTop}</span>
              <span className="my-0.5 border-y border-[#A63D34]/55 px-1.5 py-0.5 font-display text-[10px] font-bold tracking-wider">
                {copy.postmarkCenter}
              </span>
              <span className="text-[7px] font-bold tracking-[0.12em]">{copy.postmarkBottom}</span>
            </div>
          </div>
        </div>

        {/* PASSCODE GATE: Visitors can tour the Post Office, unlock with passcode to view tuition */}
        {!isUnlocked ? (
          <section
            data-testid="tuition-passcode-gate"
            className="relative overflow-hidden rounded-[26px] border-2 border-[#C7A779] bg-[#FDF8EC] p-5 shadow-[0_8px_24px_rgba(92,66,34,0.1)] sm:p-7"
          >
            <div className="mx-auto flex max-w-lg flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#B84C42]/45 bg-[#FFF4EE] text-[#A63D34] shadow-xs">
                <Lock className="h-7 w-7" aria-hidden="true" />
              </div>
              <div className="mt-3 font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#9A4A2E]">
                {lockCopy.badge}
              </div>
              <h3 className="font-display mt-1.5 text-lg font-bold text-[#2D241C] sm:text-xl">
                {lockCopy.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5F5040] sm:text-sm">
                {lockCopy.description}
              </p>

              <form
                onSubmit={handleUnlockSubmit}
                className="mt-5 flex w-full max-w-sm flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <KeyRound
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7355]"
                    aria-hidden="true"
                  />
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    inputMode="numeric"
                    autoComplete="off"
                    value={passcodeInput}
                    onChange={(e) => {
                      setPasscodeInput(e.target.value);
                      if (passcodeError) setPasscodeError(false);
                    }}
                    placeholder={lockCopy.inputPlaceholder}
                    aria-label={lockCopy.inputPlaceholder}
                    data-testid="tuition-passcode-input"
                    className={`min-h-[44px] w-full rounded-xl border-2 bg-white pl-9 pr-10 text-sm font-bold tracking-widest text-[#2E251D] outline-none transition-colors ${
                      passcodeError
                        ? 'border-[#C94A4A] focus:border-[#B23838]'
                        : 'border-[#CCB592] focus:border-[#4E7B48]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7D664D] hover:bg-[#F3ECE0] cursor-pointer"
                  >
                    {showPasscode ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <button
                  type="submit"
                  data-testid="tuition-passcode-submit"
                  className="kp-pressable inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#A63D34] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#8E322A] cursor-pointer whitespace-nowrap"
                >
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  <span>{lockCopy.unlockBtn}</span>
                </button>
              </form>

              {passcodeError && (
                <p
                  role="alert"
                  data-testid="tuition-passcode-error"
                  className="mt-2.5 text-xs font-semibold text-[#B23838]"
                >
                  {lockCopy.wrongCode}
                </p>
              )}

              <p className="mt-4 text-[11px] font-medium text-[#75614B]">
                {lockCopy.hintContact}
              </p>
            </div>
          </section>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#A5C69A] bg-[#F1F8EE] px-4 py-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#34612F]">
                <Unlock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{lockCopy.unlockedBadge}</span>
              </div>
              <button
                type="button"
                onClick={handleRelock}
                data-testid="tuition-relock-btn"
                className="kp-pressable inline-flex items-center gap-1.5 rounded-lg border border-[#A5C69A] bg-white px-2.5 py-1 text-[11px] font-bold text-[#3D6038] hover:bg-[#E7F2E2] cursor-pointer"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>{lockCopy.relockBtn}</span>
              </button>
            </div>

            {/* COUNTER 01 (PRIORITY): OFFLINE IN-HOME POSTAL TARIFF BOARD */}
        <section
          aria-labelledby="tuition-offline-heading"
          data-testid="tuition-offline-section"
          className="relative overflow-hidden rounded-[26px] border-2 border-[#B8A27E] bg-[#FDF9F0] p-4 shadow-sm sm:p-6"
        >
          {/* Decorative corner pin dots */}
          <span
            aria-hidden="true"
            className="absolute left-3 top-3 h-2 w-2 rounded-full bg-[#B5986B]/70"
          />
          <span
            aria-hidden="true"
            className="absolute right-3 top-3 h-2 w-2 rounded-full bg-[#B5986B]/70"
          />

          <div className="flex flex-wrap items-start justify-between gap-2.5 px-1">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#4E7B48]/40 bg-[#4E7B48] text-white shadow-xs">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-wider text-[#4E7B48]">
                    {copy.counter1Badge}
                  </span>
                  <span className="rounded bg-[#A63D34] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
                    {copy.offlinePriorityBadge}
                  </span>
                </div>
                <h3
                  id="tuition-offline-heading"
                  className="font-display text-base font-bold text-[#2E261E] sm:text-lg"
                >
                  {copy.offlineHeading}
                </h3>
                <p className="mt-0.5 text-xs font-medium leading-relaxed text-[#5E5142]">
                  {copy.offlineSub}
                </p>
              </div>
            </div>
          </div>

          {/* Mobile Stacked Postal Tariff Cards */}
          <div className="mt-4 space-y-2.5 md:hidden">
            {OFFLINE_PROGRAM_RATES.map((prog) => {
              const IconComp = renderProgramIcon(prog.iconName);
              return (
                <div
                  key={prog.id}
                  className="rounded-2xl border border-[#D4C2A5] bg-[#FFFDF8] p-3.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/5"
                        style={{
                          backgroundColor: prog.softBgHex,
                          color: prog.accentHex,
                        }}
                      >
                        <IconComp className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-snug text-[#2E261E]">
                          {prog.title[lang]}
                        </div>
                        {prog.offlineOnly && (
                          <span className="mt-0.5 inline-block text-[10.5px] font-semibold text-[#A63D34]">
                            {copy.offlineOnlyTag}
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Perforated Postage Stamp Price Badge */}
                    <div className="shrink-0 rounded border-2 border-dashed border-[#4E7B48]/50 bg-[#F2F8EE] px-2.5 py-1 text-right whitespace-nowrap">
                      <div className="font-display text-sm font-bold text-[#2E572A] tabular-nums">
                        {formatVnd(prog.hourlyRateVnd)}
                      </div>
                      <div className="text-[9.5px] font-medium text-[#536D4E]">
                        {copy.perHourSuffix}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2.5 border-t border-dashed border-[#D8C7AB] pt-2 text-xs leading-relaxed text-[#5C4E3E]">
                    {prog.note[lang]}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Desktop & Tablet Postal Tariff Ledger */}
          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[#CBB696] bg-[#FFFDF8] shadow-xs md:block">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-[#CBB696] bg-[#EFE5D2] text-[#3A2E22]">
                  <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider">
                    {copy.colProgram}
                  </th>
                  <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider">
                    {copy.colHourly}
                  </th>
                  <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider">
                    {copy.colNote}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-[#D6C4A8] text-[#4E4134]">
                {OFFLINE_PROGRAM_RATES.map((prog) => {
                  const IconComp = renderProgramIcon(prog.iconName);
                  return (
                    <tr key={prog.id} className="align-middle hover:bg-[#FAF4E8]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/5"
                            style={{
                              backgroundColor: prog.softBgHex,
                              color: prog.accentHex,
                            }}
                          >
                            <IconComp className="h-4.5 w-4.5" aria-hidden="true" />
                          </span>
                          <div>
                            <div className="font-bold text-[#2D251D]">
                              {prog.title[lang]}
                            </div>
                            {prog.offlineOnly && (
                              <span className="mt-0.5 inline-block text-[11px] font-semibold text-[#A63D34]">
                                {copy.offlineOnlyTag}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="inline-block rounded-md border-2 border-dashed border-[#4E7B48]/45 bg-[#F2F8EE] px-3 py-1.5">
                          <span className="font-display text-base font-bold text-[#2E572A] tabular-nums">
                            {formatVnd(prog.hourlyRateVnd)}
                          </span>
                          <div className="text-[10.5px] font-medium text-[#536D4E]">
                            {copy.perHourSuffix}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs leading-relaxed text-[#5C4E3E]">
                        {prog.note[lang]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* COUNTER 02 (SECONDARY): AIR-MAIL ONLINE WINDOW */}
        <section
          aria-labelledby="tuition-online-heading"
          data-testid="tuition-online-section"
          className="overflow-hidden rounded-[26px] border-2 border-[#A9BDD1] bg-[#F2F6FA] shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#A9BDD1] bg-[#E5EEF6] px-5 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#355C8A] text-white">
                <Laptop className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="font-mono text-[10px] font-bold tracking-wider text-[#355C8A]">
                  {copy.counter2Badge}
                </div>
                <h3
                  id="tuition-online-heading"
                  className="font-display text-sm font-bold text-[#253B52] sm:text-base"
                >
                  {copy.onlineHeading}
                </h3>
              </div>
            </div>
            <span className="rounded border border-[#8BA5BE] bg-white/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#3C5873]">
              {copy.onlineLimitedNote}
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <p className="mb-3.5 text-xs text-[#4F6478]">{copy.onlineSub}</p>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {ONLINE_TUITION_OPTIONS.map((opt) => {
                const IconComp = opt.iconName === 'laptop' ? Laptop : Users;
                return (
                  <div
                    key={opt.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#C3D3E2] bg-white p-4 shadow-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EAF1F7] text-[#355C8A]">
                            <IconComp className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <h4 className="font-display text-sm font-bold text-[#263C52]">
                              {opt.title[lang]}
                            </h4>
                            <p className="text-[11px] text-[#5B7083]">
                              {opt.subtitle[lang]}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-[10.5px] font-semibold text-[#5B7083] whitespace-nowrap">
                          {opt.badge[lang]}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        <div
                          data-testid={`online-45m-priority-${opt.id}`}
                          className="rounded-xl border-2 border-dashed border-[#6D94B8]/65 bg-[#F2F7FC] p-3"
                        >
                          <div className="text-[11px] font-bold text-[#2D5070]">
                            {copy.duration45}
                          </div>
                          <div className="mt-1 font-display text-lg font-bold text-[#234361] tabular-nums">
                            {formatVnd(opt.rate45Vnd)}
                          </div>
                          <div className="text-[10.5px] font-medium text-[#566C80]">
                            {copy.perLearnerSuffix}
                          </div>
                        </div>
                        <div
                          data-testid={`online-60m-rate-${opt.id}`}
                          className="rounded-xl border-2 border-dashed border-[#BDCBD8] bg-[#F9FBFD] p-3"
                        >
                          <div className="text-[11px] font-semibold text-[#506478]">
                            {copy.duration60}
                          </div>
                          <div className="mt-1 font-display text-lg font-semibold text-[#42586D] tabular-nums">
                            {formatVnd(opt.rate60Vnd)}
                          </div>
                          <div className="text-[10.5px] font-medium text-[#66798A]">
                            {copy.perLearnerSuffix}
                          </div>
                        </div>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1 text-xs text-[#4C6175]">
                      {opt.perks[lang].map((line) => (
                        <li key={line} className="flex items-start gap-1.5">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4F789E]"
                            aria-hidden="true"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: DISCOUNT POSTAGE COUPONS */}
        <section aria-labelledby="tuition-offers-heading" className="space-y-3">
          <div className="flex items-center gap-2">
            <Ticket className="h-4.5 w-4.5 text-[#A63D34]" aria-hidden="true" />
            <h3
              id="tuition-offers-heading"
              className="font-display text-base font-bold text-[#33291E] sm:text-lg"
            >
              {copy.offersHeading}
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {TUITION_OFFER_RULES.map((offer) => {
              const IconComp = offer.iconName === 'gift' ? Gift : Clock;
              const isPack = offer.id === 'pack-5-sessions';
              return (
                <div
                  key={offer.id}
                  className={`relative rounded-2xl border-2 border-dashed p-4 ${
                    isPack
                      ? 'border-[#C97188]/75 bg-[#FFF6F8]'
                      : 'border-[#C9963B]/75 bg-[#FFF9ED]'
                  }`}
                >
                  {/* Ticket side punch cutouts */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-r border-dashed border-[#CBB696] bg-[#F3EBDC]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-l border-dashed border-[#CBB696] bg-[#F3EBDC]"
                  />

                  <div className="flex items-start gap-3 px-1">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${
                        isPack ? 'bg-[#B94E6B]' : 'bg-[#BA8123]'
                      }`}
                    >
                      <IconComp className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#7A634C]">
                        {copy.voucherLabel}
                      </div>
                      <h4 className="font-display text-sm font-bold text-[#2F261D]">
                        {offer.title[lang]}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#574939]">
                        {offer.description[lang]}
                      </p>
                      <p className="mt-2 text-[11px] font-bold text-[#9A4929] tabular-nums">
                        {offer.exampleNote[lang]}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: POSTAL DISPATCH SLIP CALCULATOR */}
        <section
          aria-labelledby="tuition-calc-heading"
          data-testid="tuition-calculator"
          className="overflow-hidden rounded-[26px] border-2 border-[#C4AE88] bg-[#F8F0DF] shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#C4AE88] bg-[#EFE4CC] px-5 py-3">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-[#9A661B]" aria-hidden="true" />
              <h3
                id="tuition-calc-heading"
                className="font-display text-base font-bold text-[#2F261D]"
              >
                {copy.calcHeading}
              </h3>
            </div>

            <div
              role="group"
              aria-label="Calculator class mode"
              className="inline-flex rounded-xl border border-[#B89D72]/55 bg-[#FFFDF8] p-1"
            >
              <button
                type="button"
                onClick={() => setCalcMode('offline')}
                aria-pressed={calcMode === 'offline'}
                data-testid="calc-mode-offline"
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  calcMode === 'offline'
                    ? 'bg-[#4E7B48] text-white'
                    : 'text-[#5C4E3E] hover:text-[#2D251D]'
                }`}
              >
                {copy.calcModeOffline}
              </button>
              <button
                type="button"
                onClick={() => setCalcMode('online')}
                aria-pressed={calcMode === 'online'}
                data-testid="calc-mode-online"
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  calcMode === 'online'
                    ? 'bg-[#355C8A] text-white'
                    : 'text-[#5C4E3E] hover:text-[#2D251D]'
                }`}
              >
                {copy.calcModeOnline}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-12">
            {/* Left Postal Form Selectors */}
            <div className="space-y-3 lg:col-span-7">
              {calcMode === 'online' ? (
                <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="calc-online-format"
                      className="mb-1 block text-xs font-bold text-[#3A2E22]"
                    >
                      {copy.calcModeOnline}
                    </label>
                    <select
                      id="calc-online-format"
                      value={onlineOptId}
                      onChange={(e) =>
                        setOnlineOptId(e.target.value as 'online-1on1' | 'online-group3')
                      }
                      className="min-h-[40px] w-full rounded-xl border border-[#C2AA83] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#2E261E]"
                    >
                      {ONLINE_TUITION_OPTIONS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.title[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="calc-online-mins"
                      className="mb-1 block text-xs font-bold text-[#3A2E22]"
                    >
                      {copy.duration45} / {copy.duration60}
                    </label>
                    <select
                      id="calc-online-mins"
                      value={onlineMins}
                      onChange={(e) => setOnlineMins(Number(e.target.value) as 45 | 60)}
                      className="min-h-[40px] w-full rounded-xl border border-[#C2AA83] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#2E261E]"
                    >
                      <option value={45}>{copy.duration45}</option>
                      <option value={60}>{copy.duration60}</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="calc-offline-h1"
                      className="mb-1 block text-xs font-bold text-[#3A2E22]"
                    >
                      {copy.calcHour1Label}
                    </label>
                    <select
                      id="calc-offline-h1"
                      data-testid="calc-offline-h1"
                      value={hour1Id}
                      onChange={(e) => setHour1Id(e.target.value as OfflineProgramRate['id'])}
                      className="min-h-[40px] w-full rounded-xl border border-[#C2AA83] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#2E261E]"
                    >
                      {OFFLINE_PROGRAM_RATES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title[lang]} ({formatVnd(p.hourlyRateVnd)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="calc-offline-h2"
                      className="mb-1 block text-xs font-bold text-[#3A2E22]"
                    >
                      {copy.calcHour2Label}
                    </label>
                    <select
                      id="calc-offline-h2"
                      data-testid="calc-offline-h2"
                      value={hour2Id}
                      onChange={(e) =>
                        setHour2Id(e.target.value as OfflineProgramRate['id'] | 'none')
                      }
                      className="min-h-[40px] w-full rounded-xl border border-[#C2AA83] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#2E261E]"
                    >
                      <option value="none">{copy.calcHour2None}</option>
                      {OFFLINE_PROGRAM_RATES.map((p) => (
                        <option key={p.id} value={p.id}>
                          + {p.title[lang]} ({formatVnd(p.hourlyRateVnd)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <label className="flex min-h-[42px] items-center gap-2.5 rounded-xl border-2 border-dashed border-[#C97188]/65 bg-[#FFF9FB] px-3.5 py-2 text-xs font-bold text-[#3B262B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPack5}
                  onChange={(e) => setIsPack5(e.target.checked)}
                  data-testid="calc-pack-5-checkbox"
                  className="h-4 w-4 accent-[#B94E6B]"
                />
                <Gift className="h-4 w-4 shrink-0 text-[#B94E6B]" aria-hidden="true" />
                <span>{copy.calcPack5Label}</span>
              </label>
            </div>

            {/* Right Printed Post Office Receipt Slip */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-[#C8B598] bg-[#FFFDF9] shadow-sm lg:col-span-5">
              <div className="h-1.5 w-full shrink-0" style={AIRMAIL_STRIPE_STYLE} aria-hidden="true" />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-dashed border-[#C8B598] pb-2">
                    <div>
                      <div className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#7D664B]">
                        {copy.receiptCode}
                      </div>
                      <div className="font-display text-xs font-bold tracking-wide text-[#2E261E]">
                        {copy.receiptTitle}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded border border-[#A63D34]/55 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#A63D34]">
                      <Stamp className="h-2.5 w-2.5" aria-hidden="true" />
                      {copy.receiptStamp}
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-1.5 text-xs text-[#4F4235]">
                    <div className="flex items-center justify-between gap-2">
                      <span>{copy.calcBaseLabel}:</span>
                      <span className="font-bold tabular-nums text-[#2E261E]">
                        {formatVnd(estimate.basePerSessionVnd)}
                      </span>
                    </div>
                    {estimate.appliedTwoHourMixDiscount && (
                      <div className="flex items-center justify-between gap-2 text-[#A8721D]">
                        <span>{copy.calcTwoHourDiscountLabel}:</span>
                        <span className="font-bold tabular-nums">
                          -{formatVnd(estimate.twoHourDiscountVnd)}
                        </span>
                      </div>
                    )}
                    {estimate.appliedFiveSessionDiscount && (
                      <div className="flex items-center justify-between gap-2 text-[#B24764]">
                        <span>{copy.calcPackDiscountLabel}:</span>
                        <span className="font-bold tabular-nums">
                          -{formatVnd(estimate.packDiscountVnd)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2 border-t-2 border-dashed border-[#BFA886] pt-2.5">
                  <span className="text-xs font-bold text-[#2F261D]">
                    {copy.calcFinalLabel} ({estimate.sessionCount} {copy.calcPerSessionNote}):
                  </span>
                  <span
                    data-testid="tuition-calc-total"
                    className="font-display text-xl font-bold text-[#2E572A] tabular-nums"
                  >
                    {formatVnd(estimate.finalTotalVnd)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
          </>
        )}

        {/* Included Benefits List */}
        <div className="rounded-2xl border border-[#CBB696] bg-[#FFFDF8] p-4 sm:p-5">
          <h3 className="font-display text-sm font-bold text-[#2F261D] sm:text-base">
            {t.includedTitle}
          </h3>
          <ul className="mt-2.5 grid grid-cols-1 gap-2 text-xs text-[#54473A] sm:grid-cols-2 sm:text-sm">
            {t.includedItems.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4E7B48]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] font-medium text-[#6A5844]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A63D34]" aria-hidden="true" />
            <span>{copy.footerNote}</span>
          </p>
        </div>

        {/* Direct Channels & Go to Reception CTA */}
        <div className="flex flex-col gap-3 border-t border-dashed border-[#BFA886] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <ContactChannelsBar lang={lang} variant="compact" popoverPosition="top" />
          <button
            type="button"
            onClick={onGoToReceptionist}
            data-testid="tuition-go-receptionist"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#A63D34] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#8E322A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A63D34] cursor-pointer"
          >
            {t.goToReceptionBtn}
          </button>
        </div>
      </div>
    </LandmarkModalShell>
  );
};
