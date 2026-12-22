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

const SWIM_PATHS = [
  { top: '18%', left: '14%', delay: '0s', duration: '6.8s', flip: false },
  { top: '44%', left: '56%', delay: '-2.1s', duration: '7.6s', flip: true },
  { top: '62%', left: '24%', delay: '-1.3s', duration: '8.1s', flip: false },
  { top: '22%', left: '68%', delay: '-3.2s', duration: '7.2s', flip: true },
  { top: '60%', left: '66%', delay: '-0.8s', duration: '6.5s', flip: false },
  { top: '36%', left: '30%', delay: '-2.6s', duration: '7.9s', flip: false },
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

      <div className="space-y-4" data-testid="student-fish-pond-modal">
        {/* Peaceful Animated Storybook Pond */}
        <div
          className="relative h-[230px] w-full overflow-hidden rounded-3xl border-2 border-[#7BBBD4]/55 shadow-inner sm:h-[260px]"
          style={{
            background:
              'radial-gradient(circle at 25% 22%, #CBEFFA 0%, #8FD1E8 48%, #63B0D1 100%)',
          }}
        >
          {/* Decorative ripples & lily pads */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-6 top-6 h-12 w-12 rounded-full border border-white/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-12 top-12 h-16 w-16 rounded-full border border-white/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-10 h-10 w-16 rounded-full bg-[#68A86C]/75 shadow-sm"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-7 right-10 h-9 w-14 rounded-full bg-[#77B876]/75 shadow-sm"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-11 right-16 h-4 w-4 rounded-full bg-[#F6B4C6] shadow-xs"
          />

          {loading ? (
            <div className="flex h-full items-center justify-center text-white">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#1B4A61]">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/75 shadow-sm">
                <Fish className="h-7 w-7 text-[#2E82A8]" aria-hidden="true" />
              </div>
              <p className="mt-2.5 font-display text-sm font-bold sm:text-base">{ui.emptyTitle}</p>
              <p className="mt-1 max-w-md text-xs font-medium text-[#245973]">{ui.emptyBody}</p>
            </div>
          ) : (
            <div className="relative h-full w-full">
              {filtered.slice(0, 12).map((student, idx) => {
                const slot = SWIM_PATHS[idx % SWIM_PATHS.length];
                const meta = getStudentFishMeta(student.fishSpecies);
                const isActive = selectedId === student.id;
                const rowShift = idx >= 6 ? ((idx - 6) * 14) % 45 : 0;
                return (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => setSelectedId(student.id)}
                    data-testid={`pond-fish-${student.id}`}
                    className={`kp-pressable absolute flex flex-col items-center rounded-2xl px-2 py-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      idx % 2 === 0 ? 'kp-fish-swim-a' : 'kp-fish-swim-b'
                    } ${isActive ? 'z-20 scale-110' : 'z-10 hover:scale-105'}`}
                    style={{
                      top: `calc(${slot.top} + ${idx >= 6 ? 10 : 0}%)`,
                      left: `calc(${slot.left} - ${rowShift * 0.25}%)`,
                      animationDelay: slot.delay,
                      animationDuration: slot.duration,
                    }}
                  >
                    <span
                      className={`rounded-full p-1 transition-shadow ${
                        isActive ? 'bg-white/85 shadow-md ring-2 ring-[#FFE99F]' : ''
                      }`}
                    >
                      <StudentFishSvg species={student.fishSpecies} size={56} flipX={slot.flip} />
                    </span>
                    <span
                      className="mt-0.5 rounded-full border border-white/60 px-2 py-0.5 text-[10.5px] font-bold shadow-xs whitespace-nowrap"
                      style={{
                        backgroundColor: 'rgba(255,253,245,0.94)',
                        color: meta.accentHex,
                      }}
                    >
                      {student.studentName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div
            className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 max-w-[calc(100%-24px)] truncate whitespace-nowrap rounded-full border border-white/55 px-3.5 py-1 text-[11px] font-semibold text-[#1B4A61]"
            style={{ backgroundColor: 'rgba(255,253,248,0.88)' }}
          >
            {ui.poolHint}
          </div>
        </div>

        {/* Program Filter Tabs */}
        <div
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#7BBBD4]/35 bg-white/90 p-1.5"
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
                  active ? 'bg-[#3B82A6] text-white' : 'text-[#3B5968] hover:bg-[#EAF5FA]'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                    active ? 'bg-white/25 text-white' : 'bg-[#EAF5FA] text-[#3B82A6]'
                  }`}
                >
                  {countsByProgram[key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Student Fish Cards Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((student) => {
              const meta = getStudentFishMeta(student.fishSpecies);
              const active = selectedId === student.id;
              const ageText = formatStudentAge(student.age, ui.ageSuffix);
              const hasLinkedFb = findLinkedFeedbacksForStudent(student, feedbacks).length > 0;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => setSelectedId(student.id)}
                  data-testid={`pond-card-${student.id}`}
                  className={`kp-card-lift flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#3B82A6] bg-[#F4FAFD] shadow-md'
                      : 'border-[#D7E8F0] bg-white hover:border-[#7BBBD4]'
                  }`}
                >
                  <div>
                    <div className="flex items-start gap-2.5">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          backgroundColor: meta.softBgHex,
                          borderColor: meta.bodyHex + '55',
                        }}
                      >
                        <StudentFishSvg species={student.fishSpecies} size={42} />
                      </span>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold text-[#2F3E2B] truncate">
                          {student.studentName}
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: meta.accentHex }}>
                          {meta.label[lang]}
                          {ageText ? ` · ${ageText}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 text-[11px] font-bold text-[#35634B]">
                      {STUDENT_PROGRAM_LABELS[student.program]?.[lang] ?? student.program}
                      {student.currentLevel ? ` · ${student.currentLevel}` : ''}
                    </div>
                    {student.stageName && (
                      <p className="mt-1 line-clamp-1 text-[11px] font-medium text-[#2E5E76]">
                        {student.stageIndex && student.totalStages
                          ? `${ex.stagePrefix} ${student.stageIndex}/${student.totalStages} · `
                          : ''}
                        {student.stageName}
                      </p>
                    )}
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4C5C48]">
                      {student.kaylaNote}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E6F0F5] pt-2 text-[10.5px] font-semibold text-[#5D7A8A]">
                    <span className="inline-flex items-center gap-1 truncate">
                      <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{student.studyPeriod || 'Kayla Phonics'}</span>
                    </span>
                    {hasLinkedFb && (
                      <span className="shrink-0 inline-flex items-center gap-1 text-[#4E7B48]">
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

      {/* PORTALED CENTERED STUDENT JOURNAL POP-UP (Zero scrolling needed!) */}
      {selectedStudent &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="kp-motion-backdrop fixed inset-0 z-[65] flex items-center justify-center bg-[#1F313B]/60 p-3 backdrop-blur-[3px] sm:p-5"
            role="dialog"
            aria-modal="true"
            data-testid="pond-selected-student"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedId(null);
            }}
          >
            <div className="kp-motion-modal flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border-2 border-[#8DC4DA] bg-[#FFFDF8] shadow-[0_24px_70px_rgba(18,41,54,0.42)]">
              {/* Popup Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-[#D5E9F2] bg-[#EBF7FC] px-4 py-3 sm:px-6">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="kp-pressable inline-flex items-center gap-1.5 rounded-full border border-[#A4CFE0] bg-white px-3 py-1 text-[11px] font-bold text-[#245A73] hover:bg-[#F5FBFE] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{ex.backToPond}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label={ui.closeCard}
                  className="kp-pressable flex h-8 w-8 items-center justify-center rounded-full border border-[#A4CFE0] bg-white text-[#245A73] hover:bg-[#F5FBFE] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Journal Content */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                {/* Identity header */}
                <div className="flex flex-wrap items-center gap-4">
                  <div
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 shadow-xs"
                    style={{
                      backgroundColor: getStudentFishMeta(selectedStudent.fishSpecies).softBgHex,
                      borderColor: getStudentFishMeta(selectedStudent.fishSpecies).bodyHex + '66',
                    }}
                  >
                    <StudentFishSvg species={selectedStudent.fishSpecies} size={62} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-xs font-semibold"
                      style={{ color: getStudentFishMeta(selectedStudent.fishSpecies).accentHex }}
                    >
                      {getStudentFishMeta(selectedStudent.fishSpecies).label[lang]}
                      <span aria-hidden="true" className="mx-1.5 text-[#9BB3BF]">·</span>
                      <span className="text-[#3D6B44]">
                        {STUDENT_PROGRAM_LABELS[selectedStudent.program]?.[lang] ??
                          selectedStudent.program}
                      </span>
                    </div>
                    <h3 className="mt-0.5 font-display text-2xl font-bold text-[#253629]">
                      {selectedStudent.studentName}
                      {formatStudentAge(selectedStudent.age, ui.ageSuffix) ? (
                        <span className="ml-2 text-base font-semibold text-[#5C7060]">
                          · {formatStudentAge(selectedStudent.age, ui.ageSuffix)}
                        </span>
                      ) : null}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-medium text-[#4F6875]">
                      {selectedStudent.studyPeriod && (
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{selectedStudent.studyPeriod}</span>
                        </span>
                      )}
                      {selectedStudent.schoolName && (
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{selectedStudent.schoolName}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tightly Structured Learning Roadmap & Milestone Block */}
                {(selectedStudent.currentLevel ||
                  selectedStudent.stageName ||
                  selectedStudent.targetCompletion) && (
                  <div className="rounded-2xl border border-[#8DC4DA]/55 bg-[#F2FAFD] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#225A75]">
                        <Compass className="h-4 w-4" aria-hidden="true" />
                        <span>{ex.roadmapHeading}</span>
                      </div>
                      {selectedStudent.stageIndex && selectedStudent.totalStages && (
                        <span className="text-xs font-bold text-[#2B6E8C] tabular-nums">
                          {ex.stagePrefix} {selectedStudent.stageIndex} / {selectedStudent.totalStages}
                        </span>
                      )}
                    </div>

                    {/* Visual stage progress stepper */}
                    {selectedStudent.stageIndex && selectedStudent.totalStages && (
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {Array.from({ length: selectedStudent.totalStages }, (_, i) => {
                          const step = i + 1;
                          const reached = step <= (selectedStudent.stageIndex ?? 1);
                          return (
                            <div
                              key={step}
                              className={`h-2 flex-1 rounded-full transition-colors ${
                                reached ? 'bg-[#3B82A6]' : 'bg-[#D3E7F0]'
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {selectedStudent.currentLevel && (
                        <div>
                          <div className="text-[10.5px] font-semibold text-[#5C7A8A]">
                            {ex.currentLevelLabel}
                          </div>
                          <div className="text-xs font-bold text-[#1E475C]">
                            {selectedStudent.currentLevel}
                          </div>
                        </div>
                      )}
                      {selectedStudent.stageName && (
                        <div>
                          <div className="text-[10.5px] font-semibold text-[#5C7A8A]">
                            {ex.stageLabel}
                          </div>
                          <div className="text-xs font-bold text-[#1E475C]">
                            {selectedStudent.stageName}
                          </div>
                        </div>
                      )}
                    </div>

                    {selectedStudent.targetCompletion && (
                      <div className="flex items-start gap-2 border-t border-[#D3E7F0] pt-2.5 text-xs font-semibold text-[#2B5843]">
                        <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4E7B48]" aria-hidden="true" />
                        <span>
                          {ex.targetLabel}: {selectedStudent.targetCompletion}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Highlight & Kayla's Personal Note */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {selectedStudent.experienceHighlight && (
                    <div className="rounded-xl border border-[#CFE2D4] bg-[#F6FBF7] p-3.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#356243]">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ui.experienceHeading}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#384B3C]">
                        {selectedStudent.experienceHighlight}
                      </p>
                    </div>
                  )}
                  <div
                    className={`rounded-xl border border-[#DFD2BA] bg-[#FCF8EF] p-3.5 ${
                      selectedStudent.experienceHighlight ? '' : 'sm:col-span-2'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-[#6E5636]">
                      {ui.teacherNoteHeading}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#453A2C]">
                      {selectedStudent.kaylaNote}
                    </p>
                  </div>
                </div>

                {/* Linked Parent Feedback(s) with Direct Postcard Opener */}
                <div className="border-t border-[#E5DEC9] pt-4">
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#3D5C38]">
                    <MailOpen className="h-4 w-4" aria-hidden="true" />
                    <span>{ex.linkedFbHeading}</span>
                  </div>
                  {linkedFeedbacks.length === 0 ? (
                    <p className="text-xs italic text-[#73806E]">{ex.noLinkedFb}</p>
                  ) : (
                    <div className="space-y-2.5">
                      {linkedFeedbacks.map((fb) => {
                        const avg = computeAverageTeacherRating(fb.teacherRatings);
                        return (
                          <div
                            key={fb.id}
                            className="flex flex-col justify-between gap-3 rounded-2xl border border-[#DFC9B5] bg-[#FFFCF5] p-3.5 sm:flex-row sm:items-center"
                          >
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
                        );
                      })}
                    </div>
                  )}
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
