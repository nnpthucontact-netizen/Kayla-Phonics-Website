import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { LangCode, PlanId, TOWN_TRANSLATIONS } from '../data/translations';
import {
  buildRegistrationEmailParams,
  buildRegistrationMailtoHref,
  sendRegistrationViaEmailJS,
} from '../utils/emailjsConfig';
import {
  EnrollmentRecord,
  loadSessionReceipts,
  saveSessionReceipts,
  submitRegistrationToServer,
  validateExtendedReceptionForm,
  ValidationErrors,
} from '../utils/enrollment';
import { CalendarSyncStatus, LessonDurationMinutes } from '../utils/trialScheduler';
import { AdminCalendarPanel } from './AdminCalendarPanel';
import { ContactChannelsBar } from './ContactChannelsBar';
import { LandmarkModalShell } from './LandmarkModalShell';
import { KaylaChibiAvatar } from './TownArtwork';
import { TrialSchedulerGrid } from './TrialSchedulerGrid';

interface ReceptionistModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  selectedPlan: PlanId;
  initialGoal?: string;
  onChangePlan: (plan: PlanId) => void;
}

export const ReceptionistModal: React.FC<ReceptionistModalProps> = ({
  open,
  onClose,
  lang,
  selectedPlan,
  initialGoal = '',
  onChangePlan,
}) => {
  const t = TOWN_TRANSLATIONS[lang].receptionist;
  const plans = TOWN_TRANSLATIONS[lang].school.plans;
  const common = TOWN_TRANSLATIONS[lang].common;

  // Section A: Parent & Student Info
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentContact, setParentContact] = useState('');
  const [childName, setChildName] = useState('');
  const [childGender, setChildGender] = useState<string>(t.genderBoy);
  const [childBirthYear, setChildBirthYear] = useState('');
  const [childNationality, setChildNationality] = useState('');
  const [childSchool, setChildSchool] = useState('');
  const [livingArea, setLivingArea] = useState('');
  const [englishLevel, setEnglishLevel] = useState<string>(t.englishLevels[0]);

  // Section B: Learning Format & Area (Multi-select)
  const [selectedAreas, setSelectedAreas] = useState<string[]>([
    t.areaOptions[0] ?? 'Quận 9',
  ]);

  // Section C: Desired Learning Pathways (Multi-select)
  const [selectedPathwayIds, setSelectedPathwayIds] = useState<PlanId[]>(() =>
    plans.some((p) => p.id === selectedPlan) ? [selectedPlan] : [plans[0].id]
  );

  // Interactive Weekly Schedule & Trial Booking (Green selected slots -> Google Calendar event)
  const [lessonDuration, setLessonDuration] = useState<LessonDurationMinutes>(60);
  const [selectedTrialSlots, setSelectedTrialSlots] = useState<Record<string, string>>({});
  const [scheduleRefreshKey, setScheduleRefreshKey] = useState(0);
  const [calendarSyncStatus, setCalendarSyncStatus] = useState<CalendarSyncStatus>('syncing');

  // Optional goal / note
  const [goal, setGoal] = useState(initialGoal);

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [latestReceipt, setLatestReceipt] = useState<EnrollmentRecord | null>(null);
  const [latestMailtoHref, setLatestMailtoHref] = useState('');
  const [latestSummaryText, setLatestSummaryText] = useState('');
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [copiedKakao, setCopiedKakao] = useState(false);
  const [registrations, setRegistrations] = useState<EnrollmentRecord[]>(() =>
    loadSessionReceipts()
  );

  const kakaoNudge = useMemo(() => {
    switch (lang) {
      case 'en':
        return {
          title: 'Fastest way to lock in your trial: KakaoTalk',
          body: 'Your full form goes automatically to nnpthu.contact@gmail.com and Kayla will reach out. Message KakaoTalk (kaylakayla) to chat faster and confirm your schedule sooner!',
          copyBtn: 'Copy Kakao ID',
          copiedBtn: 'Copied!',
        };
      case 'ko':
        return {
          title: '가장 빠르게 일정을 확정하는 방법: KakaoTalk',
          body: '신청서 전체 내용이 nnpthu.contact@gmail.com 으로 자동 전송되며 선생님이 연락드립니다. KakaoTalk(kaylakayla)으로 메시지 남겨 주시면 더 빠르게 상담·확정하실 수 있어요!',
          copyBtn: 'Kakao ID 복사',
          copiedBtn: '복사됨!',
        };
      case 'zh':
        return {
          title: '最快确认课表的方式：KakaoTalk',
          body: '完整登记表会自动发送至 nnpthu.contact@gmail.com，老师会主动联系您。欢迎直接添加 KakaoTalk（kaylakayla）沟通更快、更早锁定上课时间！',
          copyBtn: '复制 Kakao ID',
          copiedBtn: '已复制!',
        };
      case 'ja':
        return {
          title: '最速で日程を確定する方法：KakaoTalk',
          body: 'お申込み内容はすべて nnpthu.contact@gmail.com へ自動送信され、先生からご連絡いたします。KakaoTalk（kaylakayla）へご連絡いただくとより早く調整できます！',
          copyBtn: 'Kakao IDコピー',
          copiedBtn: 'コピー済み!',
        };
      default:
        return {
          title: 'Trao đổi nhanh & chốt lịch sớm nhất qua KakaoTalk',
          body: 'Toàn bộ phiếu đăng ký sẽ tự động gửi về email nnpthu.contact@gmail.com và cô Kayla sẽ chủ động liên hệ lại. Ba mẹ hãy nhắn thêm qua KakaoTalk (kaylakayla) để trao đổi nhanh và chốt lịch sớm hơn nhé!',
          copyBtn: 'Copy Kakao ID',
          copiedBtn: 'Đã sao chép!',
        };
    }
  }, [lang]);

  const pavilionTheme = useMemo(() => {
    switch (lang) {
      case 'en':
        return {
          bannerEyebrow: 'WELCOME PAVILION · KAYLA PHONICS',
          hostGreeting: 'Hi! I am right here at the gazebo waiting to welcome you and your little one.',
          bellHint: 'Ring to book a 1:1 Trial',
          stepALabel: 'A',
          stepBLabel: 'B',
          stepCLabel: 'C',
          boardTitle: 'Gazebo Noticeboard',
          boardSub: 'Direct channels pinned right beside the welcome desk',
        };
      case 'ko':
        return {
          bannerEyebrow: '웰컴 파빌리온 · KAYLA PHONICS',
          hostGreeting: '안녕하세요! 정자 안내 데스크에서 어머님과 아이를 기다리고 있어요.',
          bellHint: '1:1 체험 수업 접수처',
          stepALabel: 'A',
          stepBLabel: 'B',
          stepCLabel: 'C',
          boardTitle: '파빌리온 안내판',
          boardSub: '안내 데스크 옆에 준비된 빠른 연락 채널',
        };
      case 'zh':
        return {
          bannerEyebrow: '花园迎宾亭 · KAYLA PHONICS',
          hostGreeting: '您好！老师就在凉亭接待台前等着迎接您和宝贝。',
          bellHint: '1对1 试听课预约处',
          stepALabel: 'A',
          stepBLabel: 'B',
          stepCLabel: 'C',
          boardTitle: '凉亭联系公告栏',
          boardSub: '接待台旁的直连沟通方式',
        };
      case 'ja':
        return {
          bannerEyebrow: 'ウェルカムパビリオン · KAYLA PHONICS',
          hostGreeting: 'こんにちは！東屋の受付で保護者さまとお子さまをお待ちしています。',
          bellHint: '1対1 体験レッスン受付',
          stepALabel: 'A',
          stepBLabel: 'B',
          stepCLabel: 'C',
          boardTitle: '受付掲示ボード',
          boardSub: '受付横のダイレクト連絡先',
        };
      default:
        return {
          bannerEyebrow: 'CHÒI ĐÓN KHÁCH · WELCOME PAVILION',
          hostGreeting: 'Chào ba mẹ! Cô đang ngồi trực ở chòi đón khách chờ ba mẹ đăng ký cho bé đây ạ.',
          bellHint: 'Chuông đón khách · Học thử 1:1',
          stepALabel: 'A',
          stepBLabel: 'B',
          stepCLabel: 'C',
          boardTitle: 'Bảng Liên Hệ Trước Chòi',
          boardSub: 'Ghim sẵn ngay bên cạnh bàn lễ tân để ba mẹ nhắn cô thật nhanh',
        };
    }
  }, [lang]);

  const handleCopyKakao = async () => {
    try {
      await navigator.clipboard.writeText('kaylakayla');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = 'kaylakayla';
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopiedKakao(true);
    window.setTimeout(() => setCopiedKakao(false), 2200);
  };

  useEffect(() => {
    if (initialGoal) {
      setGoal(initialGoal);
    }
  }, [initialGoal]);

  useEffect(() => {
    if (plans.some((p) => p.id === selectedPlan)) {
      setSelectedPathwayIds((prev) =>
        prev.includes(selectedPlan) ? prev : [selectedPlan, ...prev]
      );
    }
  }, [selectedPlan, plans]);

  useEffect(() => {
    setChildGender((prev) => (prev === t.genderGirl ? t.genderGirl : t.genderBoy));
    setEnglishLevel(t.englishLevels[0]);
    setSelectedAreas([t.areaOptions[t.areaOptions.length - 1] ?? 'Học Online']);
    setErrors({});
    setServerError('');
  }, [lang, t.areaOptions, t.englishLevels, t.genderBoy, t.genderGirl]);

  const toggleArea = (option: string) => {
    setSelectedAreas((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const togglePathway = (planId: PlanId) => {
    setSelectedPathwayIds((prev) => {
      const next = prev.includes(planId)
        ? prev.filter((id) => id !== planId)
        : [...prev, planId];
      if (next.length > 0) {
        onChangePlan(next[0]);
      }
      return next;
    });
  };

  const toggleTrialSlot = (slotId: string, readableLabel: string) => {
    setSelectedTrialSlots((prev) => {
      const next = { ...prev };
      if (next[slotId]) {
        delete next[slotId];
      } else {
        next[slotId] = readableLabel;
      }
      return next;
    });
  };

  const selectedTrialSlotIds = useMemo(
    () => Object.keys(selectedTrialSlots),
    [selectedTrialSlots]
  );

  const selectedTrialSlotLabels = useMemo(
    () => Object.values(selectedTrialSlots),
    [selectedTrialSlots]
  );

  const selectedPathwayTitles = useMemo(
    () =>
      plans
        .filter((p) => selectedPathwayIds.includes(p.id))
        .map((p) => `${p.title} (${p.age})`),
    [plans, selectedPathwayIds]
  );

  const nonOnlineCheckedArea = useMemo(
    () =>
      selectedAreas.find(
        (item) => item && !/online|trực tuyến|온라인|线上|オンライン/i.test(item)
      ) ?? '',
    [selectedAreas]
  );
  const isOfflinePreferred = Boolean(nonOnlineCheckedArea) || Boolean(livingArea.trim());
  const effectiveCommuteArea = livingArea.trim() || nonOnlineCheckedArea;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    setLatestReceipt(null);

    const nextErrors = validateExtendedReceptionForm(
      {
        parentName,
        parentEmail,
        parentContact,
      },
      lang
    );

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const primaryPlanId: PlanId = selectedPathwayIds[0] ?? selectedPlan ?? 'phonics-cvc';
    const areaSummary =
      selectedAreas.length > 0
        ? selectedAreas.join(', ')
        : t.areaOptions[t.areaOptions.length - 1] ?? 'Online';
    const scheduleSummary =
      selectedTrialSlotLabels.length > 0
        ? selectedTrialSlotLabels.join(' | ')
        : t.schedules[t.schedules.length - 1] ?? 'Flexible';

    try {
      const savedRecord = await submitRegistrationToServer(
        {
          planId: primaryPlanId,
          parentName,
          parentEmail,
          childName: childName.trim() || 'Not specified',
          parentContact,
          area: areaSummary,
          preferredSchedule: scheduleSummary,
          goal,
          childGender,
          childBirthYear,
          childNationality,
          childSchool,
          livingArea,
          englishLevel,
          selectedAreas,
          selectedPathways: selectedPathwayTitles,
          selectedTrialSlots: selectedTrialSlotLabels,
          selectedTrialSlotIds,
        },
        lang
      );

      const emailPayload = {
        receiptId: savedRecord.id,
        lang,
        parentName: savedRecord.parentName || parentName,
        parentEmail: savedRecord.parentEmail || parentEmail,
        parentContact: savedRecord.parentContact,
        childName: savedRecord.childName,
        childGender,
        childBirthYear,
        childNationality,
        childSchool,
        livingArea,
        englishLevel,
        selectedAreas,
        selectedPathways: selectedPathwayTitles,
        generalAvailability: [],
        selectedTrialSlots: selectedTrialSlotLabels,
        goal,
        submittedAt: savedRecord.createdAt,
      };

      const emailStatus = await sendRegistrationViaEmailJS(emailPayload);
      const emailParams = buildRegistrationEmailParams(emailPayload);
      setLatestMailtoHref(buildRegistrationMailtoHref(emailPayload));
      setLatestSummaryText(emailParams.summary_text);
      setCopiedReceipt(false);

      const finalRecord: EnrollmentRecord = {
        ...savedRecord,
        emailStatus,
      };

      const updated = [finalRecord, ...registrations];
      setRegistrations(updated);
      saveSessionReceipts(updated);
      setLatestReceipt(finalRecord);
      setScheduleRefreshKey((k) => k + 1);

      setParentName('');
      setParentEmail('');
      setParentContact('');
      setChildName('');
      setChildBirthYear('');
      setChildNationality('');
      setChildSchool('');
      setLivingArea('');
      setGoal('');
      setSelectedTrialSlots({});
    } catch (err) {
      const typedErr = err as Error & { code?: string; conflictingSlotId?: string };
      setScheduleRefreshKey((k) => k + 1);
      if (typedErr?.conflictingSlotId) {
        setSelectedTrialSlots((prev) => {
          const next = { ...prev };
          delete next[typedErr.conflictingSlotId!];
          return next;
        });
      }
      if (
        typedErr?.code === 'SLOT_CONFLICT' ||
        typedErr?.code === 'CALENDAR_SYNC_UNAVAILABLE' ||
        typedErr?.code === 'CALENDAR_WRITE_FAILED'
      ) {
        setServerError(typedErr.message);
      } else {
        setServerError(t.errors.serverFailed);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!latestSummaryText) return;
    try {
      await navigator.clipboard.writeText(latestSummaryText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = latestSummaryText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopiedReceipt(true);
    window.setTimeout(() => setCopiedReceipt(false), 2200);
  };

  const handleClear = () => {
    setRegistrations([]);
    saveSessionReceipts([]);
    setLatestReceipt(null);
    setLatestMailtoHref('');
    setLatestSummaryText('');
  };

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={t.title}
      subtitle={t.subtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#FFF4DA]"
      maxWidthClass="max-w-6xl"
      watermarkVariant="schedule"
      theme="reception"
    >
      {/* Sunlit Garden Welcome Gazebo Awning Banner */}
      <div
        data-testid="pavilion-welcome-banner"
        className="relative mb-6 overflow-hidden rounded-3xl border-2 border-[#C99B58]/55 bg-[#FFFBF2] shadow-[0_6px_0_rgba(181,134,67,0.18)]"
      >
        {/* Striped golden-cream gazebo awning roof */}
        <div
          aria-hidden="true"
          className="h-4 w-full border-b-2 border-[#B9853E]/50 bg-[repeating-linear-gradient(90deg,#E8AF42_0px,#E8AF42_22px,#FFF7E2_22px,#FFF7E2_44px)]"
        />
        {/* Decorative brass corner rivets */}
        <span aria-hidden="true" className="absolute left-3 top-6 h-2 w-2 rounded-full bg-[#C89642] shadow-inner" />
        <span aria-hidden="true" className="absolute right-3 top-6 h-2 w-2 rounded-full bg-[#C89642] shadow-inner" />

        <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
              <span className="block h-16 w-16 overflow-hidden rounded-2xl border-2 border-[#D49A3A]/70 bg-[#FFF4D6] shadow-md sm:h-18 sm:w-18">
                <KaylaChibiAvatar className="h-full w-full" alt={t.title} />
              </span>
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#E8AF42] text-[#4A2E05] shadow-sm"
              >
                <Bell className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A751]/55 bg-[#FFF2CE] px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.12em] text-[#83530C] uppercase">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>{pavilionTheme.bannerEyebrow}</span>
              </div>
              <p className="max-w-xl text-sm font-semibold leading-snug text-[#354431]">
                “{pavilionTheme.hostGreeting}”
              </p>
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A6136]">
                <MapPin className="h-3 w-3 text-[#C66B5B]" aria-hidden="true" />
                <span>{pavilionTheme.bellHint}</span>
              </div>
            </div>
          </div>

          {/* Decorative wax/stamp crest on desktop */}
          <div
            aria-hidden="true"
            className="hidden shrink-0 -rotate-6 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#C66B5B]/60 bg-[#FFF3EF] px-4 py-2 text-center shadow-xs md:flex"
          >
            <span className="text-[9px] font-black tracking-[0.16em] text-[#B45747] uppercase">
              Kayla Phonics
            </span>
            <span className="font-display text-xs font-extrabold text-[#8A3B2D]">
              EST. 1:1
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
        {/* Left: Complete Consultation & Trial Registration Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5 lg:col-span-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8AF42] text-[#4A2E05] shadow-xs">
                <Bell className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-lg font-bold text-[#2F3F2B]">{t.formTitle}</h3>
            </div>
            <div
              data-testid="reception-kakao-nudge"
              className="flex flex-col gap-2.5 rounded-2xl border-2 border-[#E5C935]/80 bg-[#FFFBE0] px-4 py-3 text-xs text-[#4A3B00] shadow-[0_3px_0_rgba(212,184,36,0.25)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#FEE500] text-[#3A2900] shadow-xs">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <div className="font-bold text-[#3A2900]">{kakaoNudge.title}</div>
                  <p className="leading-relaxed text-[#5C4908]">{kakaoNudge.body}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyKakao}
                className="inline-flex min-h-[34px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D4B824] bg-[#FEE500] px-3 py-1.5 text-[11px] font-bold text-[#3A2900] shadow-xs transition-all hover:bg-[#F5DC00] active:scale-95 cursor-pointer whitespace-nowrap"
              >
                {copiedKakao ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1F5E2F]" aria-hidden="true" />
                    <span>{kakaoNudge.copiedBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{kakaoNudge.copyBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {latestReceipt && (
            <div
              role="status"
              data-testid="registration-success-banner"
              className="rounded-2xl border border-[#5B8759]/45 bg-[#EFF8EB] p-4 text-xs text-[#2F4D2D]"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#497A47]"
                  aria-hidden="true"
                />
                <div className="flex-1 space-y-1.5">
                  <div className="font-display text-sm font-bold">{t.successTitle}</div>
                  {latestReceipt.serverEmailStatus === 'sent' ||
                  latestReceipt.emailStatus === 'sent' ? (
                    <p className="leading-relaxed">{t.successDesc}</p>
                  ) : (
                    <p className="leading-relaxed font-medium text-[#7C3A14]">
                      {lang === 'vi'
                        ? 'Phiếu đăng ký đã được lưu trên hệ thống, nhưng email tự động hiện chưa gửi được về hộp thư của cô Kayla (nnpthu.contact@gmail.com). Ba mẹ vui lòng bấm nút "Gửi Gmail" bên dưới hoặc nhắn KakaoTalk (kaylakayla) để cô nhận thông tin ngay nhé!'
                        : lang === 'ko'
                        ? '신청서가 저장되었지만, 현재 자동 이메일 전송이 완료되지 않았습니다. 아래 "Gmail 보내기" 버튼을 누르시거나 KakaoTalk(kaylakayla)으로 알려 주시면 바로 확인하겠습니다!'
                        : lang === 'zh'
                        ? '登记表已保存，但自动邮件暂未成功发出。请点击下方“发送 Gmail”按钮或通过 KakaoTalk（kaylakayla）告知老师，方便老师第一时间确认！'
                        : lang === 'ja'
                        ? 'お申込みは保存されましたが、自動メール送信が完了していない状態です。下の「Gmailで送信」ボタン、または KakaoTalk（kaylakayla）からご連絡いただけると確実です！'
                        : 'Your registration is saved, but automatic email delivery did not complete. Please click "Gmail" below or message KakaoTalk (kaylakayla) so Kayla receives your request right away!'}
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5C935]/75 bg-[#FFFBE0] px-3 py-2 text-[#4A3B00]">
                    <span className="font-bold">{t.emailSavedNote}</span>
                    <button
                      type="button"
                      onClick={handleCopyKakao}
                      className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg bg-[#FEE500] px-2.5 py-1 text-[11px] font-bold text-[#3A2900] hover:bg-[#F5DC00] cursor-pointer"
                    >
                      {copiedKakao ? (
                        <>
                          <Check className="h-3 w-3 text-[#1F5E2F]" aria-hidden="true" />
                          <span>{kakaoNudge.copiedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>KakaoTalk: kaylakayla</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-1 rounded-xl border border-[#7CA678]/30 bg-white/85 p-2.5 text-[11px] sm:grid-cols-2">
                    <div>
                      <span className="font-bold">{t.receiptCodeLabel}: </span>
                      <span className="font-mono">{latestReceipt.id}</span>
                    </div>
                    <div>
                      <span className="font-bold">{t.summaryChildLabel}: </span>
                      <span>
                        {latestReceipt.childName}
                        {latestReceipt.childGender ? ` · ${latestReceipt.childGender}` : ''}
                        {latestReceipt.childBirthYear ? ` · ${latestReceipt.childBirthYear}` : ''}
                        {latestReceipt.childNationality ? ` · ${latestReceipt.childNationality}` : ''}
                      </span>
                    </div>
                    {latestReceipt.livingArea && (
                      <div className="sm:col-span-2">
                        <span className="font-bold">{t.summaryLivingAreaLabel}: </span>
                        <span>{latestReceipt.livingArea}</span>
                      </div>
                    )}
                    {latestReceipt.selectedAreas && latestReceipt.selectedAreas.length > 0 && (
                      <div>
                        <span className="font-bold">{t.summaryAreasLabel}: </span>
                        <span>{latestReceipt.selectedAreas.join(', ')}</span>
                      </div>
                    )}
                    {latestReceipt.selectedPathways &&
                      latestReceipt.selectedPathways.length > 0 && (
                        <div>
                          <span className="font-bold">{t.summaryPathwaysLabel}: </span>
                          <span>{latestReceipt.selectedPathways.join(' · ')}</span>
                        </div>
                      )}
                    {latestReceipt.selectedTrialSlots &&
                      latestReceipt.selectedTrialSlots.length > 0 && (
                        <div className="sm:col-span-2">
                          <span className="font-bold">{t.summarySlotsLabel}: </span>
                          <span className="font-semibold text-[#065F46]">
                            {latestReceipt.selectedTrialSlots.join(' | ')}
                          </span>
                        </div>
                      )}
                  </div>

                  {latestReceipt.emailStatus !== 'sent' &&
                    latestReceipt.serverEmailStatus !== 'sent' &&
                    latestMailtoHref && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={latestMailtoHref}
                          data-testid="receipt-mailto-fallback"
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#B44438] px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#99362C]"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.gmailLabel} (nnpthu.contact@gmail.com)</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          data-testid="receipt-copy-summary-btn"
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#7CA678]/45 bg-white px-3 py-1.5 text-[11px] font-bold text-[#2F4D2D] hover:bg-[#F5FAF2] cursor-pointer"
                        >
                          {copiedReceipt ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                              <span>{common.copiedIdBtn}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{common.copyIdBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                </div>
              </div>
            </div>
          )}

          {serverError && (
            <div
              role="alert"
              data-testid="registration-error-banner"
              className="flex items-start gap-2.5 rounded-2xl border border-[#C66B5B]/50 bg-[#FFF3F0] p-3.5 text-xs font-semibold text-[#9B3B2E]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Section A: Parent & Student Info — Pavilion Ledger Card */}
          <fieldset className="rounded-3xl border-2 border-[#D7C6A5]/70 bg-[#FFFDF8] p-4 shadow-[0_4px_0_rgba(166,136,88,0.12)] sm:p-5">
            <legend className="inline-flex items-center gap-2 rounded-full border border-[#D7C6A5] bg-[#FAF0D7] px-3 py-1 font-display text-sm font-bold text-[#3F311A] shadow-xs">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#4E7B48] text-[11px] font-extrabold text-white">
                {pavilionTheme.stepALabel}
              </span>
              <span>{t.sectionATitle}</span>
            </legend>

            <div className="mt-2 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* Parent Name (Required) */}
              <div>
                <label
                  htmlFor="receptionParentName"
                  className="block text-xs font-semibold text-[#3E4C3B]"
                >
                  {t.parentNameLabel} <span className="text-[#C66B5B]">*</span>
                </label>
                <input
                  id="receptionParentName"
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => {
                    setParentName(e.target.value);
                    if (errors.parentName) setErrors({ ...errors, parentName: undefined });
                  }}
                  placeholder={t.parentNamePlaceholder}
                  aria-invalid={Boolean(errors.parentName)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm text-[#3E4C3B]"
                />
                {errors.parentName && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-[#C66B5B]">
                    {errors.parentName}
                  </p>
                )}
              </div>

              {/* Parent Contact: Phone / Zalo / KakaoTalk (Required) */}
              <div>
                <label
                  htmlFor="receptionContact"
                  className="block text-xs font-semibold text-[#3E4C3B]"
                >
                  {t.contactLabel} <span className="text-[#C66B5B]">*</span>
                </label>
                <input
                  id="receptionContact"
                  type="text"
                  required
                  value={parentContact}
                  onChange={(e) => {
                    setParentContact(e.target.value);
                    if (errors.parentContact)
                      setErrors({ ...errors, parentContact: undefined });
                  }}
                  placeholder={t.contactPlaceholder}
                  aria-invalid={Boolean(errors.parentContact)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm text-[#3E4C3B]"
                />
                {errors.parentContact && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-[#C66B5B]">
                    {errors.parentContact}
                  </p>
                )}
              </div>

              {/* Parent Email (Required for auto-confirmation) */}
              <div>
                <label
                  htmlFor="receptionParentEmail"
                  className="block text-xs font-semibold text-[#3E4C3B]"
                >
                  {t.parentEmailLabel} <span className="text-[#C66B5B]">*</span>
                </label>
                <input
                  id="receptionParentEmail"
                  type="email"
                  required
                  value={parentEmail}
                  onChange={(e) => {
                    setParentEmail(e.target.value);
                    if (errors.parentEmail) setErrors({ ...errors, parentEmail: undefined });
                  }}
                  placeholder={t.parentEmailPlaceholder}
                  aria-invalid={Boolean(errors.parentEmail)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm text-[#3E4C3B]"
                />
                {errors.parentEmail && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-[#C66B5B]">
                    {errors.parentEmail}
                  </p>
                )}
              </div>

              {/* Child Name */}
              <div>
                <label
                  htmlFor="receptionChildName"
                  className="block text-xs font-semibold text-[#3E4C3B]"
                >
                  {t.childNameOnlyLabel}
                </label>
                <input
                  id="receptionChildName"
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder={t.childNameOnlyPlaceholder}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm text-[#3E4C3B]"
                />
              </div>

              {/* Child Gender Radio */}
              <div>
                <span className="block text-xs font-semibold text-[#3E4C3B]">
                  {t.childGenderLabel}
                </span>
                <div className="mt-1 flex min-h-[40px] items-center gap-4 rounded-xl border border-[#7CA678]/30 bg-white px-3">
                  {[t.genderBoy, t.genderGirl].map((genderOption) => (
                    <label
                      key={genderOption}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3E4C3B] cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="childGender"
                        value={genderOption}
                        checked={childGender === genderOption}
                        onChange={() => setChildGender(genderOption)}
                        className="h-4 w-4 accent-[#5B8759]"
                      />
                      <span>{genderOption}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Birth Year & Nationality */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="receptionBirthYear"
                    className="block text-xs font-semibold text-[#3E4C3B]"
                  >
                    {t.birthYearLabel}
                  </label>
                  <input
                    id="receptionBirthYear"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={childBirthYear}
                    onChange={(e) => setChildBirthYear(e.target.value)}
                    placeholder={t.birthYearPlaceholder}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm text-[#3E4C3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="receptionNationality"
                    className="block text-xs font-semibold text-[#3E4C3B]"
                  >
                    {t.nationalityLabel}
                  </label>
                  <input
                    id="receptionNationality"
                    type="text"
                    value={childNationality}
                    onChange={(e) => setChildNationality(e.target.value)}
                    placeholder={t.nationalityPlaceholder}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm text-[#3E4C3B]"
                  />
                </div>
              </div>

              {/* Current School */}
              <div>
                <label
                  htmlFor="receptionChildSchool"
                  className="block text-xs font-semibold text-[#3E4C3B]"
                >
                  {t.childSchoolLabel}
                </label>
                <input
                  id="receptionChildSchool"
                  type="text"
                  value={childSchool}
                  onChange={(e) => setChildSchool(e.target.value)}
                  placeholder={t.childSchoolPlaceholder}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm text-[#3E4C3B]"
                />
              </div>

              {/* English Level Dropdown */}
              <div>
                <label
                  htmlFor="receptionEnglishLevel"
                  className="block text-xs font-semibold text-[#3E4C3B]"
                >
                  {t.englishLevelLabel}
                </label>
                <select
                  id="receptionEnglishLevel"
                  value={englishLevel}
                  onChange={(e) => setEnglishLevel(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm font-medium text-[#3E4C3B]"
                >
                  {t.englishLevels.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              {/* Current Living / Study Area (for Offline tutor travel estimation) */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="receptionLivingArea"
                  className="block text-xs font-semibold text-[#3E4C3B]"
                >
                  {t.livingAreaLabel}
                </label>
                <input
                  id="receptionLivingArea"
                  type="text"
                  value={livingArea}
                  onChange={(e) => setLivingArea(e.target.value)}
                  placeholder={t.livingAreaPlaceholder}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3 text-sm text-[#3E4C3B]"
                />
              </div>
            </div>
          </fieldset>

          {/* Section B: Learning Format & Area — Pavilion Ledger Card */}
          <fieldset className="rounded-3xl border-2 border-[#D7C6A5]/70 bg-[#FFFDF8] p-4 shadow-[0_4px_0_rgba(166,136,88,0.12)] sm:p-5">
            <legend className="inline-flex items-center gap-2 rounded-full border border-[#D7C6A5] bg-[#FAF0D7] px-3 py-1 font-display text-sm font-bold text-[#3F311A] shadow-xs">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#D4912A] text-[11px] font-extrabold text-white">
                {pavilionTheme.stepBLabel}
              </span>
              <span>{t.sectionBTitle}</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {t.areaOptions.map((option) => {
                const checked = selectedAreas.includes(option);
                const isDistrict9Priority = /qu[aậ]n\s*9|district\s*9|9군|第9郡|9区/i.test(option);
                const priorityLabel =
                  lang === 'vi'
                    ? 'Ưu tiên'
                    : lang === 'ko'
                      ? '우선'
                      : lang === 'zh'
                        ? '优先'
                        : lang === 'ja'
                          ? '優先'
                          : 'Priority';

                return (
                  <label
                    key={option}
                    data-priority-area={isDistrict9Priority ? 'true' : undefined}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      isDistrict9Priority
                        ? checked
                          ? 'border-[#DB2777] bg-[#FCE7F3] text-[#831843] shadow-xs ring-1 ring-[#F472B6]/40'
                          : 'border-[#F472B6]/70 bg-[#FFF1F6] text-[#9D174D] hover:bg-[#FCE7F3]'
                        : checked
                          ? 'border-[#4E7B4C] bg-[#EAF4E6] text-[#264225]'
                          : 'border-[#7CA678]/30 bg-white text-[#485A44] hover:bg-[#F3F8F0]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleArea(option)}
                      className={`h-4 w-4 ${isDistrict9Priority ? 'accent-[#DB2777]' : 'accent-[#4E7B4C]'}`}
                    />
                    <span>{option}</span>
                    {isDistrict9Priority && (
                      <span className="rounded bg-[#EC4899] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {priorityLabel}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Section C: Desired Learning Pathways — Pavilion Ledger Card */}
          <fieldset className="rounded-3xl border-2 border-[#D7C6A5]/70 bg-[#FFFDF8] p-4 shadow-[0_4px_0_rgba(166,136,88,0.12)] sm:p-5">
            <legend className="inline-flex items-center gap-2 rounded-full border border-[#D7C6A5] bg-[#FAF0D7] px-3 py-1 font-display text-sm font-bold text-[#3F311A] shadow-xs">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C66B5B] text-[11px] font-extrabold text-white">
                {pavilionTheme.stepCLabel}
              </span>
              <span>{t.sectionCTitle}</span>
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {plans.map((plan) => {
                const checked = selectedPathwayIds.includes(plan.id);
                return (
                  <label
                    key={plan.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-colors cursor-pointer ${
                      checked
                        ? 'border-[#C66B5B]/60 bg-[#FFF5F2] text-[#3E4C3B]'
                        : 'border-[#7CA678]/25 bg-white text-[#485A44] hover:bg-[#F5F9F2]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePathway(plan.id)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#C66B5B]"
                    />
                    <span className="leading-snug">
                      <span className="block font-bold text-[#3E4C3B]">{plan.title}</span>
                      <span className="text-[11px] font-semibold text-[#B45747]">
                        ({plan.age})
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Live Google Calendar Synced Weekly Schedule Grid (06:00–23:00 Asia/Ho_Chi_Minh) */}
          <TrialSchedulerGrid
            lang={lang}
            selectedSlotIds={selectedTrialSlotIds}
            durationMinutes={lessonDuration}
            onChangeDuration={(dur) => {
              setLessonDuration(dur);
              setSelectedTrialSlots({});
            }}
            refreshKey={scheduleRefreshKey}
            parentAreaLabel={effectiveCommuteArea}
            isOfflinePreferred={isOfflinePreferred}
            onSyncStatusChange={setCalendarSyncStatus}
            onToggleSlot={toggleTrialSlot}
          />

          {/* Goal / Notes + Submit */}
          <div>
            <label
              htmlFor="receptionGoal"
              className="block text-xs font-semibold text-[#3E4C3B]"
            >
              {t.goalLabel}
            </label>
            <input
              id="receptionGoal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder={t.goalPlaceholder}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#7CA678]/35 bg-white px-3.5 text-sm text-[#3E4C3B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid="reception-submit-btn"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#C66B5B] px-6 py-2.5 text-sm font-bold text-white shadow-[0_2px_0_#9B4A3C] transition-colors hover:bg-[#AE5849] disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66B5B] cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
          </button>
        </form>

        {/* Right: Wooden Pavilion Noticeboard for Direct Contact Channels & Receipts */}
        <div className="flex flex-col justify-between lg:sticky lg:top-0 lg:col-span-4">
          <div className="relative rounded-3xl border-2 border-[#B9925D]/60 bg-[#FBF3E0] p-4 shadow-[0_5px_0_rgba(138,103,56,0.2)] sm:p-5">
            {/* Decorative wooden push-pins */}
            <span aria-hidden="true" className="absolute left-4 top-3 h-2.5 w-2.5 rounded-full bg-[#C66B5B] shadow-xs ring-2 ring-white/70" />
            <span aria-hidden="true" className="absolute right-4 top-3 h-2.5 w-2.5 rounded-full bg-[#4E7B48] shadow-xs ring-2 ring-white/70" />

            <div className="mt-2 border-b border-dashed border-[#C9B38C] pb-3 text-center">
              <div className="text-[10px] font-extrabold tracking-[0.14em] text-[#8E642A] uppercase">
                {pavilionTheme.boardTitle}
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-[#364431]">
                {t.directConnectTitle}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#5C634E]">
                {pavilionTheme.boardSub}
              </p>
            </div>

            <div className="mt-4">
              <ContactChannelsBar lang={lang} variant="cards" popoverPosition="bottom" />
            </div>

            <div className="mt-4 rounded-2xl border border-[#C9B38C]/70 bg-[#FFFDF7] p-3 text-xs font-medium text-[#54624E]">
              <span className="font-bold text-[#354431]">{t.areaBadgeLabel}: </span>
              <span>{t.areaBadgeValue}</span>
            </div>
          </div>

          {registrations.length > 0 && (
            <div
              data-testid="saved-registrations"
              className="mt-6 border-t border-[#7CA678]/25 pt-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-[#5B8759]">
                  {t.savedHeading} ({registrations.length})
                </h4>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#60725B] hover:text-[#C66B5B] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.clearBtn}</span>
                </button>
              </div>
              <ul className="mt-2 max-h-60 divide-y divide-[#7CA678]/20 overflow-y-auto pr-1 text-xs">
                {registrations.map((reg) => (
                  <li key={reg.id} className="py-2 first:pt-1 last:pb-0">
                    <div className="font-bold text-[#3E4C3B]">
                      {reg.parentName ? `${reg.parentName} · ` : ''}
                      {reg.childName}
                    </div>
                    <div className="font-semibold text-[#C66B5B]">{reg.planTitle}</div>
                    <div className="text-[#54664F]">
                      {reg.area}
                      {reg.preferredSchedule ? ` · ${reg.preferredSchedule}` : ''}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <AdminCalendarPanel
            publicSyncStatus={calendarSyncStatus}
            onScheduleMutated={() => setScheduleRefreshKey((k) => k + 1)}
          />
        </div>
      </div>
    </LandmarkModalShell>
  );
};
