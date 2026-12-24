import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Calendar,
  Compass,
  Fish,
  GraduationCap,
  Loader2,
  Lock,
  MailOpen,
  Sparkles,
  Star,
  Target,
  X,
} from 'lucide-react';
import {
  classifyRadishByLevels,
  computeAverageTeacherRating,
  RadishType,
} from '../data/radishFeedbackConfig';
import {
  getStudentFishMeta,
  STUDENT_POND_UI,
  STUDENT_PROGRAM_LABELS,
  StudentProgramKey,
} from '../data/studentFishConfig';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import {
  fetchRadishFeedbacks,
  fetchStudentFishes,
  RadishFeedbackRecord,
  StudentFishRecord,
} from '../utils/enrollment';
import {
  FeedbackPostcardModal,
  PostcardFeedbackViewItem,
} from './FeedbackPostcardModal';
import bottleOceanImg from '../assets/images/bottle_ocean_scrapbook_1797989615741.jpg';
import { LandmarkModalShell } from './LandmarkModalShell';
import { OwnerQuickAccessModal } from './OwnerQuickAccessModal';
import { StudentFishSvg } from './StudentFishArtwork';

interface StudentFishPondModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
}

const PROGRAM_KEYS: Array<'all' | StudentProgramKey> = [
  'all',
  'oxford-phonics',
  'montessori',
  'read-and-play',
  'great-writing',
  'arts-and-craft',
  'other',
];

const EXTRA_LABELS: Record<
  LangCode,
  {
    roadmapHeading: string;
    currentLevelLabel: string;
    stageLabel: string;
    stagePrefix: string;
    targetLabel: string;
    linkedFbHeading: string;
    openPostcardBtn: string;
    noLinkedFb: string;
    backToPond: string;
    linkedBadge: string;
    manageTooltip: string;
    bottleHeader: string;
    seaPostLabel: string;
  }
> = {
  vi: {
    roadmapHeading: 'Lộ trình & tiến độ học tập',
    currentLevelLabel: 'Level hiện tại',
    stageLabel: 'Giai đoạn đang học',
    stagePrefix: 'GĐ',
    targetLabel: 'Dự kiến hoàn thành',
    linkedFbHeading: 'Feedback từ phụ huynh (liên kết trực tiếp)',
    openPostcardBtn: 'Mở bưu thiếp Postcard',
    noLinkedFb: 'Chưa gắn feedback phụ huynh cho học viên này.',
    backToPond: 'Quay lại hồ cá',
    linkedBadge: 'Có feedback',
    manageTooltip: 'Thêm / chỉnh sửa học viên (chỉ cô Kayla)',
    bottleHeader: 'Lá thư trong chai thủy tinh · Hồ Cá Học Viên',
    seaPostLabel: 'THƯ BIỂN',
  },
  en: {
    roadmapHeading: 'Learning Roadmap & Progress',
    currentLevelLabel: 'Current level',
    stageLabel: 'Active stage',
    stagePrefix: 'Stage',
    targetLabel: 'Target completion',
    linkedFbHeading: 'Linked Parent Feedback',
    openPostcardBtn: 'Open Postcard',
    noLinkedFb: 'No parent feedback linked yet.',
    backToPond: 'Back to pond',
    linkedBadge: 'Feedback linked',
    manageTooltip: 'Manage student logs (Owner only)',
    bottleHeader: 'Message in a Bottle · Student Pond',
    seaPostLabel: 'SEA MAIL',
  },
  ko: {
    roadmapHeading: '학습 로드맵 및 진행 상황',
    currentLevelLabel: '현재 레벨',
    stageLabel: '현재 단계',
    stagePrefix: '단계',
    targetLabel: '완료 예정',
    linkedFbHeading: '연결된 학부모 피드백',
    openPostcardBtn: '엽서 열기',
    noLinkedFb: '연결된 학부모 후기가 아직 없습니다.',
    backToPond: '연못으로 돌아가기',
    linkedBadge: '후기 연결됨',
    manageTooltip: '학생 일지 관리 (선생님 전용)',
    bottleHeader: '유리병 속 편지 · 학생 연못',
    seaPostLabel: '해상 우편',
  },
  zh: {
    roadmapHeading: '学习路线与进度',
    currentLevelLabel: '当前级别',
    stageLabel: '当前阶段',
    stagePrefix: '阶段',
    targetLabel: '预计完成',
    linkedFbHeading: '关联家长反馈',
    openPostcardBtn: '打开明信片',
    noLinkedFb: '暂未关联家长反馈。',
    backToPond: '返回鱼池',
    linkedBadge: '已关联反馈',
    manageTooltip: '管理学员日志（仅店主）',
    bottleHeader: '漂流瓶书信 · 学员鱼池',
    seaPostLabel: '海洋邮戳',
  },
  ja: {
    roadmapHeading: '学習ロードマップ・進捗',
    currentLevelLabel: '現在のレベル',
    stageLabel: '現在のステージ',
    stagePrefix: '段階',
    targetLabel: '完了予定',
    linkedFbHeading: '連携された保護者フィードバック',
    openPostcardBtn: 'ポストカードを開く',
    noLinkedFb: 'まだ保護者の感想は連携されていません。',
    backToPond: '池に戻る',
    linkedBadge: '感想あり',
    manageTooltip: '生徒ログ管理（オーナー専用）',
    bottleHeader: 'ボトルメール · 生徒の池',
    seaPostLabel: '海の手紙',
  },
};

function formatStudentAge(age: string | undefined, suffix: string): string {
  const trimmed = (age ?? '').trim();
  if (!trimmed) return '';
  if (/^\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?$/.test(trimmed)) {
    return `${trimmed} ${suffix}`;
  }
  return trimmed;
}

function normalizeNameKey(raw?: string): string {
  return (raw ?? '')
    .toLowerCase()
    .replace(/\(mẫu\)|\(bài mẫu\)|bé\s+/g, '')
    .trim();
}

function findLinkedFeedbacksForStudent(
  student: StudentFishRecord,
  feedbacks: RadishFeedbackRecord[]
): RadishFeedbackRecord[] {
  const stuNorm = normalizeNameKey(student.studentName);
  return feedbacks.filter((fb) => {
    if (student.linkedFeedbackId && fb.id === student.linkedFeedbackId) return true;
    if (fb.linkedStudentId && fb.linkedStudentId === student.id) return true;
    if (stuNorm.length >= 2 && normalizeNameKey(fb.childName) === stuNorm) return true;
    return false;
  });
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

export const StudentFishPondModal: React.FC<StudentFishPondModalProps> = ({
  open,
  onClose,
  lang,
}) => {
  const ui = STUDENT_POND_UI[lang] ?? STUDENT_POND_UI.vi;
  const ex = EXTRA_LABELS[lang] ?? EXTRA_LABELS.vi;
  const common = TOWN_TRANSLATIONS[lang].common;

  const [students, setStudents] = useState<StudentFishRecord[]>([]);
  const [feedbacks, setFeedbacks] = useState<RadishFeedbackRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterProgram, setFilterProgram] = useState<'all' | StudentProgramKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activePostcard, setActivePostcard] = useState<PostcardFeedbackViewItem | null>(null);
  const [ownerOpen, setOwnerOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [studentItems, fbItems] = await Promise.all([
        fetchStudentFishes(),
        fetchRadishFeedbacks().catch(() => [] as RadishFeedbackRecord[]),
      ]);
      setStudents(studentItems);
      setFeedbacks(fbItems);
    } catch {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setSelectedId(null);
    setActivePostcard(null);
    void loadData();
  }, [loadData, open]);

  // Capture Escape so pressing Escape closes only the student journal popup first
  useEffect(() => {
    if (!selectedId || activePostcard || ownerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [selectedId, activePostcard, ownerOpen]);

  const filtered = useMemo(() => {
    if (filterProgram === 'all') return students;
    return students.filter((s) => s.program === filterProgram);
  }, [filterProgram, students]);

  const countsByProgram = useMemo(() => {
    const map: Record<string, number> = { all: students.length };
    for (const s of students) {
      map[s.program] = (map[s.program] ?? 0) + 1;
    }
    return map;
  }, [students]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedId) ?? null,
    [selectedId, students]
  );

  const linkedFeedbacks = useMemo(() => {
    if (!selectedStudent) return [];
    return findLinkedFeedbacksForStudent(selectedStudent, feedbacks);
  }, [feedbacks, selectedStudent]);

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={ui.modalTitle}
      subtitle={ui.modalSubtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#E4F4FA]"
      maxWidthClass="max-w-5xl"
      watermarkVariant="pond"
      theme="pond"
      headerExtra={
        <button
          type="button"
          onClick={() => setOwnerOpen(true)}
          aria-label={ex.manageTooltip}
          title={ex.manageTooltip}
          data-testid="student-pond-owner-btn"
          className="kp-pressable flex h-8 w-8 items-center justify-center rounded-xl border border-[#7BBBD4]/50 bg-white/85 text-[#2E6A85] hover:bg-white cursor-pointer"
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      }
    >
      <OwnerQuickAccessModal
        open={ownerOpen}
        onClose={() => {
          setOwnerOpen(false);
          void loadData();
        }}
        initialSection="pond"
        title={ui.modalTitle}
      />

      <div className="space-y-5" data-testid="student-fish-pond-modal">
        {/* Serene 2D Watercolor Ocean & Message-in-a-Bottle Scrapbook Stage (Zero 3D motion) */}
        <div
          data-testid="pond-calm-2d-illustration"
          className="relative w-full overflow-hidden rounded-[26px] border-2 border-[#B8D6E2] bg-[#EAF6FA] shadow-[0_14px_34px_rgba(28,74,94,0.14)]"
        >
          {/* Decorative coastal sea-mail top ribbon */}
          <div
            aria-hidden="true"
            className="h-2 w-full bg-[repeating-linear-gradient(90deg,#3C89A8_0px,#3C89A8_26px,#B9E2F0_26px,#B9E2F0_42px,#E5D4B6_42px,#E5D4B6_56px)]"
          />

          <div className="relative px-4 pb-12 pt-5 sm:px-6 sm:pt-6">
            {/* Soft watercolor ocean backdrop photo */}
            <img
              src={bottleOceanImg}
              alt={ex.bottleHeader}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F4FBFE]/75 via-[#D9F0F8]/70 to-[#BEE3F1]/82"
            />

            {/* Vintage Sea-Mail stamp watermark in upper right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-3 hidden h-16 w-16 -rotate-12 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#3C82A0]/50 bg-white/45 text-[#2B6B86]/80 sm:flex"
            >
              <span className="text-[7px] font-bold tracking-[0.14em]">{ex.seaPostLabel}</span>
              <svg width="24" height="9" viewBox="0 0 26 10" fill="none" className="my-0.5">
                <path d="M1 3C4 0.5 7 5.5 10 3C13 0.5 16 5.5 19 3C22 0.5 24 4 25 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M1 7C4 4.5 7 9.5 10 7C13 4.5 16 9.5 19 7C22 4.5 24 8 25 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span className="text-[6.5px] font-semibold tracking-wider">KAYLA</span>
            </div>

            <div className="relative z-10 mb-4 flex justify-center sm:justify-start">
              <span className="inline-flex items-center gap-2 rounded-sm border border-[#B8A07B]/70 bg-[#FFFCF4]/95 px-3.5 py-1 text-[10.5px] font-bold tracking-[0.12em] text-[#5B4B33] shadow-xs -rotate-1">
                <svg
                  width="14"
                  height="16"
                  viewBox="0 0 18 22"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <rect x="6.5" y="1" width="5" height="3.2" rx="0.8" fill="#B88758" stroke="#6E4C2B" strokeWidth="1" />
                  <path
                    d="M6 4.2H12L12.6 7.5C14.8 8.6 15.6 10.6 15.6 13.5V18.2C15.6 19.7 14.4 20.8 12.9 20.8H5.1C3.6 20.8 2.4 19.7 2.4 18.2V13.5C2.4 10.6 3.2 8.6 5.4 7.5L6 4.2Z"
                    fill="#D9F1FA"
                    stroke="#3E7C96"
                    strokeWidth="1.2"
                  />
                  <rect x="5.8" y="11" width="6.4" height="6.8" rx="1" fill="#FBF0CF" stroke="#A6824C" strokeWidth="0.9" />
                  <line x1="7.2" y1="13.2" x2="10.8" y2="13.2" stroke="#A6824C" strokeWidth="0.8" />
                  <line x1="7.2" y1="15.3" x2="10" y2="15.3" stroke="#A6824C" strokeWidth="0.8" />
                </svg>
                <span className="uppercase">{ex.bottleHeader}</span>
              </span>
            </div>

            {loading ? (
              <div className="relative z-10 flex min-h-[160px] items-center justify-center text-[#1B5C79]">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="relative z-10 flex min-h-[170px] flex-col items-center justify-center px-4 text-center text-[#1B4A61]">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#8BBCD0] bg-white/90 shadow-xs">
                  <Fish className="h-7 w-7 text-[#2E82A8]" aria-hidden="true" />
                </div>
                <p className="mt-2.5 font-display text-sm font-bold sm:text-base">{ui.emptyTitle}</p>
                <p className="mt-1 max-w-md text-xs font-medium text-[#245973]">{ui.emptyBody}</p>
              </div>
            ) : (
              <div className="relative z-10 flex min-h-[175px] flex-wrap items-end justify-center gap-4 pb-2 sm:gap-6">
                {filtered.slice(0, 12).map((student, idx) => {
                  const meta = getStudentFishMeta(student.fishSpecies);
                  const isActive = selectedId === student.id;
                  const tilt = idx % 3 === 0 ? '-rotate-2' : idx % 3 === 1 ? 'rotate-1' : 'rotate-2';
                  return (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => setSelectedId(student.id)}
                      data-testid={`pond-fish-${student.id}`}
                      className={`group relative flex flex-col items-center cursor-pointer transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E6A8C] rounded-2xl ${tilt}`}
                    >
                      {/* Cork stopper + bottle neck */}
                      <div className="relative flex flex-col items-center">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-6 rounded-t-[3px] border border-[#7A5230] bg-[#C49160] shadow-xs"
                        />
                        <span
                          aria-hidden="true"
                          className="h-2 w-8 border-x-2 border-[#5D9BB5] bg-[#E8F7FC]/90"
                        />
                        {/* Twine cord tied at neck */}
                        <span
                          aria-hidden="true"
                          className="absolute top-[11px] h-[2px] w-10 bg-[#A78254]"
                        />
                      </div>

                      {/* Glass bottle body holding rolled letter + student fish */}
                      <div
                        className={`relative -mt-[1px] flex min-h-[112px] w-[112px] flex-col items-center justify-between overflow-hidden rounded-t-[20px] rounded-b-[22px] border-2 px-2 pb-2 pt-2 shadow-[0_8px_18px_rgba(25,74,94,0.16)] backdrop-blur-[2px] transition-all sm:w-[126px] ${
                          isActive
                            ? 'border-[#1E6A8C] bg-white/95 ring-4 ring-[#63B0CC]/45'
                            : 'border-[#6EAAC2] bg-[#EDF9FD]/85 group-hover:border-[#2E7FA0] group-hover:bg-white/92'
                        }`}
                      >
                        {/* Subtle glass reflection streak */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1.5 top-2 h-16 w-1.5 rounded-full bg-white/70"
                        />
                        <div className="mt-0.5 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4C3A3]/75 bg-[#FFFCF4]/92 shadow-xs">
                          <StudentFishSvg species={student.fishSpecies} size={38} />
                        </div>
                        {/* Rolled kraft twine nameplate inside bottle */}
                        <span
                          className="mt-1.5 w-full rounded-[5px] border border-[#C9B38B]/80 bg-[#FFFDF4] px-1.5 py-0.5 text-center text-[10.5px] font-bold leading-tight shadow-xs whitespace-normal break-words"
                          style={{ color: meta.accentHex }}
                        >
                          {student.studentName}
                        </span>
                      </div>

                      {/* Soft foam wave cradle underneath */}
                      <span
                        aria-hidden="true"
                        className="mt-0.5 h-2 w-16 rounded-full bg-white/70 blur-[1px]"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[calc(100%-24px)] truncate whitespace-nowrap rounded-full border border-[#96C2D4]/80 bg-[#FFFCF5]/94 px-3.5 py-1 text-[11px] font-semibold text-[#1E5066] shadow-xs">
              {ui.poolHint}
            </div>
          </div>
        </div>

        {/* Program Filter Tabs (Clean Sea-Glass Strip) */}
        <div
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#B8D6E2] bg-white p-1.5 shadow-xs"
          role="tablist"
          aria-label="Student programs"
        >
          {PROGRAM_KEYS.map((key) => {
            const active = filterProgram === key;
            const label =
              key === 'all' ? ui.allFilter : (STUDENT_PROGRAM_LABELS[key]?.[lang] ?? key);
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilterProgram(key)}
                className={`kp-pressable inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  active ? 'bg-[#367FA0] text-white shadow-xs' : 'text-[#315566] hover:bg-[#EAF5FA]'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                    active ? 'bg-white/25 text-white' : 'bg-[#EAF5FA] text-[#2B6E8C]'
                  }`}
                >
                  {countsByProgram[key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scrapbook Sea-Post Letter Cards Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((student, idx) => {
              const meta = getStudentFishMeta(student.fishSpecies);
              const active = selectedId === student.id;
              const ageText = formatStudentAge(student.age, ui.ageSuffix);
              const hasLinkedFb = findLinkedFeedbacksForStudent(student, feedbacks).length > 0;
              const tapeColor = idx % 2 === 0 ? 'bg-[#A2D6E8]/80 border-[#6AAEC7]/40 -rotate-3' : 'bg-[#E5CEAA]/80 border-[#BE9F72]/40 rotate-2';
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => setSelectedId(student.id)}
                  data-testid={`pond-card-${student.id}`}
                  className={`kp-card-lift relative flex flex-col justify-between rounded-[18px] border-2 p-4 pt-5 text-left transition-all cursor-pointer shadow-[0_8px_20px_rgba(32,74,94,0.08)] ${
                    active
                      ? 'border-[#367FA0] bg-[#F4FAFD] shadow-md'
                      : 'border-[#CFC0A3] bg-[#FFFDF8] hover:border-[#5D9EB8]'
                  }`}
                >
                  {/* Washi tape strip pinned on top edge */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-2.5 left-1/2 h-4.5 w-14 -translate-x-1/2 rounded-[2px] border shadow-xs ${tapeColor}`}
                  />

                  <div>
                    <div className="flex items-start gap-3">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-white shadow-xs"
                        style={{
                          backgroundColor: meta.softBgHex,
                          borderColor: meta.bodyHex + '66',
                        }}
                      >
                        <StudentFishSvg species={student.fishSpecies} size={40} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-sm font-bold text-[#1F3A47] truncate">
                          {student.studentName}
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: meta.accentHex }}>
                          {meta.label[lang]}
                          {ageText ? ` · ${ageText}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 rounded-lg border border-dashed border-[#A6CBD9] bg-[#F2F9FC] px-2.5 py-1.5">
                      <div className="text-[11px] font-bold text-[#225C76]">
                        {STUDENT_PROGRAM_LABELS[student.program]?.[lang] ?? student.program}
                        {student.currentLevel ? ` · ${student.currentLevel}` : ''}
                      </div>
                      {student.stageName && (
                        <p className="mt-0.5 line-clamp-1 text-[10.5px] font-medium text-[#466E80]">
                          {student.stageIndex && student.totalStages
                            ? `${ex.stagePrefix} ${student.stageIndex}/${student.totalStages} · `
                            : ''}
                          {student.stageName}
                        </p>
                      )}
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#42525A]">
                      {student.kaylaNote}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#D6C7AA] pt-2.5 text-[10.5px] font-semibold text-[#557280]">
                    <span className="inline-flex items-center gap-1 truncate">
                      <Calendar className="h-3 w-3 shrink-0 text-[#367FA0]" aria-hidden="true" />
                      <span className="truncate">{student.studyPeriod || 'Kayla Phonics'}</span>
                    </span>
                    {hasLinkedFb && (
                      <span className="shrink-0 inline-flex items-center gap-1 rounded-sm border border-[#A6C9AE] bg-[#EFF7F1] px-1.5 py-0.5 text-[#30693F]">
                        <MailOpen className="h-3 w-3" aria-hidden="true" />
                        <span>{ex.linkedBadge}</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* PORTALED MESSAGE-IN-A-BOTTLE SCRAPBOOK STUDENT PROFILE */}
      {selectedStudent &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="kp-motion-backdrop fixed inset-0 z-[65] flex items-center justify-center bg-[#183340]/62 p-3 backdrop-blur-[4px] sm:p-5"
            role="dialog"
            aria-modal="true"
            data-testid="pond-selected-student"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedId(null);
            }}
          >
            <div className="kp-motion-modal relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border-2 border-[#C8B48E] bg-[#F6EFE1] shadow-[0_28px_80px_rgba(14,39,52,0.48)]">
              {/* Decorative wave-sand scrapbook border stripe */}
              <div
                aria-hidden="true"
                className="h-2 w-full shrink-0 bg-[repeating-linear-gradient(90deg,#5BA9C7_0px,#5BA9C7_24px,#B7E4F3_24px,#B7E4F3_40px,#DFC9A4_40px,#DFC9A4_52px)]"
              />

              {/* Scrollable Bottle-on-the-Sea Scrapbook Sheet */}
              <div className="flex-1 overflow-y-auto">
                {/* Clean Watercolor Ocean Banner with floating glass bottle */}
                <div className="relative h-40 w-full overflow-hidden border-b border-[#D6C5A4] sm:h-52">
                  <img
                    src={bottleOceanImg}
                    alt={ex.bottleHeader}
                    className="h-full w-full object-cover object-[50%_54%]"
                  />

                  {/* Subtle floating top controls (never covering the bottle) */}
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3 sm:p-4">
                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      className="kp-pressable inline-flex items-center gap-1.5 rounded-full border border-[#8E7755]/45 bg-[#FFFDF7]/92 px-3 py-1.5 text-[11px] font-bold text-[#23546B] shadow-sm backdrop-blur-xs hover:bg-white cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ex.backToPond}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      aria-label={ui.closeCard}
                      className="kp-pressable flex h-8 w-8 items-center justify-center rounded-full border border-[#8E7755]/45 bg-[#FFFDF7]/92 text-[#23546B] shadow-sm backdrop-blur-xs hover:bg-white cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Inner Scrapbook Table Surface */}
                <div className="relative bg-[#F5ECDB] px-4 pb-6 pt-2 sm:px-7 sm:pb-7">
                  {/* Small kraft label pinned over the seam between sea & letter */}
                  <div className="relative -mt-6 mb-4 flex justify-center">
                    <span className="inline-flex items-center gap-2 rounded-sm border border-[#B89F76] bg-[#FFFDF4] px-3.5 py-1 text-[10.5px] font-bold tracking-[0.12em] text-[#5B4B33] shadow-xs -rotate-1">
                      <svg
                        width="14"
                        height="16"
                        viewBox="0 0 18 22"
                        fill="none"
                        aria-hidden="true"
                        className="shrink-0"
                      >
                        <rect x="6.5" y="1" width="5" height="3.2" rx="0.8" fill="#B88758" stroke="#6E4C2B" strokeWidth="1" />
                        <path
                          d="M6 4.2H12L12.6 7.5C14.8 8.6 15.6 10.6 15.6 13.5V18.2C15.6 19.7 14.4 20.8 12.9 20.8H5.1C3.6 20.8 2.4 19.7 2.4 18.2V13.5C2.4 10.6 3.2 8.6 5.4 7.5L6 4.2Z"
                          fill="#D9F1FA"
                          stroke="#3E7C96"
                          strokeWidth="1.2"
                        />
                        <rect x="5.8" y="11" width="6.4" height="6.8" rx="1" fill="#FBF0CF" stroke="#A6824C" strokeWidth="0.9" />
                        <line x1="7.2" y1="13.2" x2="10.8" y2="13.2" stroke="#A6824C" strokeWidth="0.8" />
                        <line x1="7.2" y1="15.3" x2="10" y2="15.3" stroke="#A6824C" strokeWidth="0.8" />
                      </svg>
                      <span className="uppercase">{ex.bottleHeader}</span>
                    </span>
                  </div>

                  {/* MAIN TORN PARCHMENT LETTER SHEET */}
                  <div className="relative rounded-[18px] border border-[#CBB58E] bg-[#FFFDF6] p-5 shadow-[0_12px_28px_rgba(74,56,30,0.12)] sm:p-7">
                    {/* Two translucent washi tape strips holding the letter corners */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2.5 left-7 h-5 w-16 -rotate-6 rounded-[2px] border border-[#72B0C7]/35 bg-[#9AD3E6]/60 shadow-xs"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2.5 right-8 h-5 w-14 rotate-6 rounded-[2px] border border-[#C9A673]/35 bg-[#E6CBA1]/65 shadow-xs"
                    />

                    {/* Subtle ruled paper lines inside letter */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-5 inset-y-6 opacity-35 bg-[repeating-linear-gradient(180deg,transparent_0px,transparent_27px,#D7E6EB_27px,#D7E6EB_28px)]"
                    />

                    {/* Vintage Sea-Mail Postal Stamp (top right inside letter) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-4 hidden h-16 w-16 -rotate-12 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#4D8DA8]/55 text-[#38758F]/75 sm:flex"
                    >
                      <span className="text-[7px] font-bold tracking-[0.14em]">{ex.seaPostLabel}</span>
                      <svg width="26" height="10" viewBox="0 0 26 10" fill="none" className="my-0.5">
                        <path d="M1 3C4 0.5 7 5.5 10 3C13 0.5 16 5.5 19 3C22 0.5 24 4 25 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                        <path d="M1 7C4 4.5 7 9.5 10 7C13 4.5 16 9.5 19 7C22 4.5 24 8 25 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                      </svg>
                      <span className="text-[6.5px] font-semibold tracking-wider">KAYLA</span>
                    </div>

                    <div className="relative z-10 space-y-5">
                      {/* Identity Header: Tilted Polaroid Fish Snapshot + Handwritten Nameplate */}
                      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-5 sm:pr-16">
                        <div className="relative shrink-0 -rotate-2 rounded-[4px] border border-[#D4C5AA] bg-white p-2 pb-4 shadow-[0_6px_16px_rgba(44,62,74,0.14)]">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 rotate-2 bg-[#F1C9B9]/75 shadow-xs"
                          />
                          <div
                            className="flex h-20 w-20 items-center justify-center rounded-[2px] border"
                            style={{
                              backgroundColor: getStudentFishMeta(selectedStudent.fishSpecies).softBgHex,
                              borderColor: getStudentFishMeta(selectedStudent.fishSpecies).bodyHex + '66',
                            }}
                          >
                            <StudentFishSvg species={selectedStudent.fishSpecies} size={64} />
                          </div>
                          <div
                            className="mt-1.5 text-center text-[9.5px] font-bold tracking-wide"
                            style={{ color: getStudentFishMeta(selectedStudent.fishSpecies).accentHex }}
                          >
                            {getStudentFishMeta(selectedStudent.fishSpecies).label[lang]}
                          </div>
                        </div>

                        <div className="min-w-0 flex-1 text-center sm:pt-1 sm:text-left">
                          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold text-[#35634B] sm:justify-start">
                            <span className="rounded-sm border border-[#9CC5A7]/50 bg-[#EFF7F1] px-2 py-0.5">
                              {STUDENT_PROGRAM_LABELS[selectedStudent.program]?.[lang] ??
                                selectedStudent.program}
                            </span>
                            {formatStudentAge(selectedStudent.age, ui.ageSuffix) && (
                              <span className="text-[#685A45]">
                                · {formatStudentAge(selectedStudent.age, ui.ageSuffix)}
                              </span>
                            )}
                          </div>

                          <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-[#253B45] sm:text-[28px]">
                            {selectedStudent.studentName}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium text-[#4E6976] sm:justify-start">
                            {selectedStudent.studyPeriod && (
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Calendar className="h-3.5 w-3.5 text-[#3B82A6]" aria-hidden="true" />
                                <span>{selectedStudent.studyPeriod}</span>
                              </span>
                            )}
                            {selectedStudent.schoolName && (
                              <span className="inline-flex items-center gap-1">
                                <GraduationCap className="h-3.5 w-3.5 text-[#4E7B48]" aria-hidden="true" />
                                <span>{selectedStudent.schoolName}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Dotted Nautical Sea-Chart Learning Roadmap */}
                      {(selectedStudent.currentLevel ||
                        selectedStudent.stageName ||
                        selectedStudent.targetCompletion) && (
                        <div className="relative rounded-2xl border border-dashed border-[#6AA8C2]/75 bg-[#EDF8FC]/92 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D5670]">
                              <Compass className="h-4 w-4 text-[#2F7FA3]" aria-hidden="true" />
                              <span>{ex.roadmapHeading}</span>
                            </div>
                            {selectedStudent.stageIndex && selectedStudent.totalStages && (
                              <span className="rounded-sm border border-[#7BBBD4]/60 bg-white px-2 py-0.5 text-[11px] font-bold text-[#246684] tabular-nums">
                                {ex.stagePrefix} {selectedStudent.stageIndex} / {selectedStudent.totalStages}
                              </span>
                            )}
                          </div>

                          {/* Nautical buoy stepping line */}
                          {selectedStudent.stageIndex && selectedStudent.totalStages && (
                            <div className="relative flex items-center justify-between px-1 py-1" aria-hidden="true">
                              <span className="absolute inset-x-3 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#7BBBD4]" />
                              {Array.from({ length: selectedStudent.totalStages }, (_, i) => {
                                const step = i + 1;
                                const active = step === (selectedStudent.stageIndex ?? 1);
                                const reached = step <= (selectedStudent.stageIndex ?? 1);
                                return (
                                  <span
                                    key={step}
                                    className={`relative z-10 flex items-center justify-center rounded-full border-2 text-[9px] font-bold transition-transform ${
                                      active
                                        ? 'h-6 w-6 scale-110 border-[#1D5670] bg-[#3B82A6] text-white shadow-xs'
                                        : reached
                                          ? 'h-4.5 w-4.5 border-[#3B82A6] bg-[#7CC4DE] text-white'
                                          : 'h-4 w-4 border-[#9AC6D6] bg-white text-[#7A9AA8]'
                                    }`}
                                  >
                                    {active ? step : ''}
                                  </span>
                                );
                              })}
                            </div>
                          )}

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {selectedStudent.currentLevel && (
                              <div className="rounded-lg bg-white/80 px-3 py-2 border border-[#CFE6EF]">
                                <div className="text-[10.5px] font-semibold text-[#567686]">
                                  {ex.currentLevelLabel}
                                </div>
                                <div className="text-xs font-bold text-[#1B4559]">
                                  {selectedStudent.currentLevel}
                                </div>
                              </div>
                            )}
                            {selectedStudent.stageName && (
                              <div className="rounded-lg bg-white/80 px-3 py-2 border border-[#CFE6EF]">
                                <div className="text-[10.5px] font-semibold text-[#567686]">
                                  {ex.stageLabel}
                                </div>
                                <div className="text-xs font-bold text-[#1B4559]">
                                  {selectedStudent.stageName}
                                </div>
                              </div>
                            )}
                          </div>

                          {selectedStudent.targetCompletion && (
                            <div className="flex items-start gap-2 border-t border-dashed border-[#A6D1E2] pt-2.5 text-xs font-semibold text-[#295944]">
                              <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4E7B48]" aria-hidden="true" />
                              <span>
                                {ex.targetLabel}: {selectedStudent.targetCompletion}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Scrapbook Scraps: Taped Highlight + Pinned Kraft Teacher Note */}
                      <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                        {selectedStudent.experienceHighlight && (
                          <div className="relative rotate-[0.6deg] rounded-[6px] border border-[#B8D2C0] bg-[#F1F9F3] p-4 shadow-[0_6px_14px_rgba(45,78,56,0.08)]">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -top-2 left-5 h-4 w-12 -rotate-3 bg-[#B7DEC1]/75 shadow-xs"
                            />
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#326142]">
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{ui.experienceHeading}</span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#354B3B]">
                              {selectedStudent.experienceHighlight}
                            </p>
                          </div>
                        )}

                        <div
                          className={`relative -rotate-[0.6deg] rounded-[6px] border border-[#CEB68B] bg-[#FAF0D8] p-4 shadow-[0_6px_14px_rgba(88,63,31,0.1)] ${
                            selectedStudent.experienceHighlight ? '' : 'sm:col-span-2'
                          }`}
                        >
                          {/* Tiny brass thumbtack */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-[#8A5A26] bg-[#D99E4E] shadow-sm"
                          />
                          <div className="pt-0.5 text-[11px] font-bold text-[#6B4F2A]">
                            {ui.teacherNoteHeading}
                          </div>
                          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#433524]">
                            {selectedStudent.kaylaNote}
                          </p>
                        </div>
                      </div>

                      {/* Tucked Sea-Mail Postcard for Linked Parent Feedback */}
                      <div className="border-t border-dashed border-[#CDB995] pt-4">
                        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#3C5B39]">
                          <MailOpen className="h-4 w-4 text-[#B85E50]" aria-hidden="true" />
                          <span>{ex.linkedFbHeading}</span>
                        </div>

                        {linkedFeedbacks.length === 0 ? (
                          <p className="text-xs italic text-[#736D5E]">{ex.noLinkedFb}</p>
                        ) : (
                          <div className="space-y-3">
                            {linkedFeedbacks.map((fb) => {
                              const avg = computeAverageTeacherRating(fb.teacherRatings);
                              return (
                                <div
                                  key={fb.id}
                                  className="relative overflow-hidden rounded-xl border-2 border-[#D4B89B] bg-[#FFFCF3] shadow-xs"
                                >
                                  {/* Thin airmail border top strip */}
                                  <div
                                    aria-hidden="true"
                                    className="h-1.5 w-full bg-[repeating-linear-gradient(-45deg,#C66B5B_0px,#C66B5B_10px,#FFFDF6_10px,#FFFDF6_16px,#4E84A2_16px,#4E84A2_26px,#FFFDF6_26px,#FFFDF6_32px)]"
                                  />
                                  <div className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#3B4B36]">
                                        <span>{fb.parent}</span>
                                        {avg !== null && (
                                          <span className="inline-flex items-center gap-0.5 text-[#B87A1E] tabular-nums">
                                            <Star
                                              className="h-3.5 w-3.5 fill-[#E5A93B] text-[#E5A93B]"
                                              aria-hidden="true"
                                            />
                                            <span>{avg.toFixed(1)}/5</span>
                                          </span>
                                        )}
                                      </div>
                                      <p className="mt-1 line-clamp-2 text-xs italic leading-relaxed text-[#4D5A48]">
                                        “{fb.quote}”
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setActivePostcard(toPostcardItem(fb))}
                                      data-testid={`pond-open-linked-postcard-${fb.id}`}
                                      className="kp-pressable shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C66B5B] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#AE5849] cursor-pointer"
                                    >
                                      <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>{ex.openPostcardBtn}</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      <FeedbackPostcardModal
        item={activePostcard}
        onClose={() => setActivePostcard(null)}
        lang={lang}
      />
    </LandmarkModalShell>
  );
};
