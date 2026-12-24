import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Fish, Star, X } from 'lucide-react';
import {
  computeAverageTeacherRating,
  formatStudyPeriod,
  getRadishMeta,
  RadishType,
  TEACHER_RATING_CRITERIA,
} from '../data/radishFeedbackConfig';
import type { LangCode } from '../data/translations';
import type { FeedbackTeacherRatings } from '../utils/enrollment';
import { RadishIllustrationSvg } from './CafeArtwork';

export interface PostcardFeedbackViewItem {
  id: string;
  radishType: RadishType;
  parent: string;
  childName?: string;
  childAge?: string;
  schoolName?: string;
  levels?: string[];
  childContext: string;
  quote: string;
  mediaUrl?: string;
  mediaKind?: 'image' | 'video';
  teacherRatings?: FeedbackTeacherRatings;
  teacherHighlights?: string[];
  linkedStudentId?: string;
  studyStartDate?: string | null;
  studyEndDate?: string | null;
  isOngoing?: boolean;
  createdAt?: string;
}

interface FeedbackPostcardModalProps {
  item: PostcardFeedbackViewItem | null;
  onClose: () => void;
  lang?: LangCode;
  linkedStudentName?: string;
  onOpenStudentJournal?: (studentId: string) => void;
}

const POSTCARD_LABELS: Record<
  LangCode,
  {
    airmail: string;
    greeting: string;
    fromSign: string;
    toHeading: string;
    studentField: string;
    schoolField: string;
    programField: string;
    periodField: string;
    ratingHeading: string;
    highlightsHeading: string;
    backBtn: string;
    closeBtn: string;
    openPondBtn: (name: string) => string;
  }
> = {
  vi: {
    airmail: 'BƯU THIẾP PHỤ HUYNH · POSTCARD',
    greeting: 'Gửi cô Kayla Phonics,',
    fromSign: 'Thương mến,',
    toHeading: 'THÔNG TIN BÉ & LỘ TRÌNH',
    studentField: 'Học viên',
    schoolField: 'Trường',
    programField: 'Chương trình',
    periodField: 'Thời gian',
    ratingHeading: 'Đánh giá quá trình đồng hành',
    highlightsHeading: 'Điểm ba mẹ hài lòng nhất',
    backBtn: 'Đóng bưu thiếp',
    closeBtn: 'Đóng',
    openPondBtn: (name) => `Xem Nhật ký Hồ Cá của ${name}`,
  },
  en: {
    airmail: 'PARENT POSTCARD · AIR MAIL',
    greeting: 'Dear Kayla Phonics,',
    fromSign: 'Warmly,',
    toHeading: 'STUDENT & JOURNEY',
    studentField: 'Learner',
    schoolField: 'School',
    programField: 'Program',
    periodField: 'Period',
    ratingHeading: 'Teacher Evaluation',
    highlightsHeading: 'What parents love most',
    backBtn: 'Close postcard',
    closeBtn: 'Close',
    openPondBtn: (name) => `Open ${name}’s Pond Journal`,
  },
  ko: {
    airmail: '학부모 엽서 · POSTCARD',
    greeting: 'Kayla Phonics 선생님께,',
    fromSign: '감사한 마음을 담아,',
    toHeading: '학생 및 학습 정보',
    studentField: '학생',
    schoolField: '학교',
    programField: '수강 과정',
    periodField: '학습 기간',
    ratingHeading: '수업 및 선생님 평가',
    highlightsHeading: '만족 포인트',
    backBtn: '엽서 닫기',
    closeBtn: '닫기',
    openPondBtn: (name) => `${name} 학생 연못 일지 보기`,
  },
  zh: {
    airmail: '家长明信片 · POSTCARD',
    greeting: '亲爱的 Kayla Phonics 老师：',
    fromSign: '此致敬礼，',
    toHeading: '学员与课程信息',
    studentField: '学员',
    schoolField: '学校',
    programField: '课程',
    periodField: '学习时间',
    ratingHeading: '教学与成长评价',
    highlightsHeading: '家长最满意之处',
    backBtn: '关闭明信片',
    closeBtn: '关闭',
    openPondBtn: (name) => `查看 ${name} 的鱼池日志`,
  },
  ja: {
    airmail: '保護者ポストカード · POSTCARD',
    greeting: 'Kayla Phonics 先生へ',
    fromSign: '心を込めて、',
    toHeading: '生徒・コース情報',
    studentField: '生徒',
    schoolField: '園・学校',
    programField: 'コース',
    periodField: '受講期間',
    ratingHeading: 'レッスン評価',
    highlightsHeading: '特に良かった点',
    backBtn: 'カードを閉じる',
    closeBtn: '閉じる',
    openPondBtn: (name) => `${name} の学習ログを見る`,
  },
};

export const FeedbackPostcardModal: React.FC<FeedbackPostcardModalProps> = ({
  item,
  onClose,
  lang = 'vi',
  linkedStudentName,
  onOpenStudentJournal,
}) => {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [item, onClose]);

  if (!item || typeof document === 'undefined') return null;

  const ui = POSTCARD_LABELS[lang] ?? POSTCARD_LABELS.vi;
  const meta = getRadishMeta(item.radishType);
  const periodLabel = formatStudyPeriod(
    item.studyStartDate,
    item.studyEndDate,
    item.isOngoing
  );
  const sentDateLabel = item.createdAt
    ? new Date(item.createdAt).toLocaleDateString('vi-VN')
    : '';
  const avgScore = computeAverageTeacherRating(item.teacherRatings);
  const childLabel = item.childName
    ? `${item.childName}${item.childAge ? ` · ${item.childAge}` : ''}`
    : item.parent;

  return createPortal(
    <div
      className="kp-motion-backdrop fixed inset-0 z-[80] flex items-center justify-center bg-[#231D16]/65 p-3 backdrop-blur-[3px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Postcard từ ${item.parent}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid="feedback-postcard-modal"
    >
      {/* Fresh Air-Mail Diagonal Striped Outer Postcard Frame */}
      <div
        className="kp-motion-modal relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[20px] p-2 shadow-[0_28px_72px_rgba(18,40,38,0.45)] sm:p-2.5"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-45deg, #D06C61 0 12px, #F6FAF9 12px 24px, #3A8A73 24px 36px, #F6FAF9 36px 48px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative rounded-[14px] border border-[#CFE0DC] bg-white px-4 py-4 sm:px-7 sm:py-6">
          {/* Top utility strip */}
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#DCEAE7] pb-2.5">
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold tracking-[0.14em] text-[#35635A]">
              <span>{ui.airmail}</span>
              <span aria-hidden="true">·</span>
              <span>{meta.labelVi}</span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onClose}
                className="kp-pressable hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#C6DCD7] bg-[#F2F8F6] px-2.5 py-1 text-[11px] font-bold text-[#274B44] hover:bg-white cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                <span>{ui.backBtn}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={ui.closeBtn}
                className="kp-pressable flex h-8 w-8 items-center justify-center rounded-full border border-[#C6DCD7] bg-white text-[#274B44] hover:bg-[#EEF6F4] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* TOP PRIORITY: STUDENT & JOURNEY Info Banner (pushed straight to the top for instant scanning!) */}
          <div
            data-testid="postcard-student-journey-top"
            className="mb-5 rounded-2xl border-2 border-[#C7E2DC] bg-[#F3FAF8] p-3.5 sm:p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#BBD8D1] pb-2">
              <span className="text-[10.5px] font-extrabold tracking-[0.14em] text-[#2F7260]">
                {ui.toHeading}
              </span>
              {sentDateLabel && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B7067] tabular-nums border border-[#CBE0DA]">
                  {sentDateLabel}
                </span>
              )}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2.5 min-[360px]:grid-cols-2 sm:grid-cols-4">
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold text-[#547A70]">
                  {ui.studentField}
                </span>
                <span className="block break-words font-display text-sm font-bold leading-snug text-[#1B3A34]">
                  {childLabel}
                </span>
              </div>
              {item.schoolName && (
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold text-[#547A70]">
                    {ui.schoolField}
                  </span>
                  <span className="block break-words text-xs font-bold leading-snug text-[#254A42]">
                    {item.schoolName}
                  </span>
                </div>
              )}
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold text-[#547A70]">
                  {ui.programField}
                </span>
                <span className="block break-words text-xs font-bold leading-snug text-[#254A42]">
                  {item.levels && item.levels.length > 0
                    ? item.levels.join(' · ')
                    : meta.programVi}
                </span>
              </div>
              {periodLabel && (
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold text-[#547A70]">
                    {ui.periodField}
                  </span>
                  <span className="block break-words text-xs font-bold leading-snug text-[#254A42] tabular-nums">
                    {periodLabel}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Horizontal Two-Sided Postcard Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-0">
            {/* LEFT SIDE: Handwritten Message & Standardized Evaluation */}
            <div className="flex flex-col justify-between md:col-span-7 md:border-r md:border-dashed md:border-[#C2DAD5] md:pr-7">
              <div>
                <p className="font-display text-sm font-bold text-[#2F7560]">
                  {ui.greeting}
                </p>

                {/* Crisp ruled stationery quote lines */}
                <div
                  className="mt-2 min-h-[116px] py-1"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0, transparent 27px, rgba(116,162,152,0.28) 28px)',
                  }}
                >
                  <p className="whitespace-pre-line text-[14px] leading-7 font-medium italic text-[#213B35]">
                    “{item.quote}”
                  </p>
                </div>

                {/* Standardized Teacher Evaluation Scores */}
                {item.teacherRatings && avgScore !== null && (
                  <div className="mt-5 rounded-xl border border-[#D4E6F0] bg-[#F4F9FC] p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#234B61]">
                        {ui.ratingHeading}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C77E1A] tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-[#EEAA3A] text-[#EEAA3A]" aria-hidden="true" />
                        <span>{avgScore.toFixed(1)} / 5.0</span>
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {TEACHER_RATING_CRITERIA.map((criterion) => {
                        const score = item.teacherRatings?.[criterion.key];
                        if (!score) return null;
                        return (
                          <div
                            key={criterion.key}
                            className="flex items-center justify-between gap-3 text-[11px]"
                          >
                            <span className="leading-snug text-[#3B5969]">
                              {criterion.label[lang]}
                            </span>
                            <div
                              className="flex shrink-0 items-center gap-0.5"
                              aria-label={`${score} / 5`}
                            >
                              {[1, 2, 3, 4, 5].map((n) => (
                                <Star
                                  key={n}
                                  className={`h-3 w-3 ${
                                    n <= score
                                      ? 'fill-[#EEAA3A] text-[#EEAA3A]'
                                      : 'text-[#C9DAE3]'
                                  }`}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Parent Highlights */}
                {item.teacherHighlights && item.teacherHighlights.length > 0 && (
                  <div className="mt-3.5">
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#54776E]">
                      {ui.highlightsHeading}
                    </div>
                    <p className="mt-1 text-xs font-semibold leading-relaxed text-[#265447]">
                      {item.teacherHighlights.join(' · ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Signature block */}
              <div className="mt-5 flex items-end justify-between border-t border-dotted border-[#C2DAD5] pt-3">
                <div>
                  <div className="text-[11px] italic text-[#5B7D74]">{ui.fromSign}</div>
                  <div className="font-display text-sm font-bold text-[#1E3B35]">
                    {item.parent}
                  </div>
                </div>
                {sentDateLabel && (
                  <span className="text-[10.5px] font-medium text-[#608279] tabular-nums">
                    {sentDateLabel}
                  </span>
                )}
              </div>
            </div>

            {/* RIGHT SIDE: Vintage Stamp, Circular Postmark & Polaroid Photo */}
            <div className="flex flex-col justify-between md:col-span-5 md:pl-7">
              <div>
                {/* Top stamp & circular ink cancellation mark */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border-2 border-[#5D8C80]/45 text-center opacity-80 -rotate-12 select-none">
                    <span className="text-[7.5px] font-extrabold tracking-widest text-[#356358]">
                      KAYLA
                    </span>
                    <span className="text-[7px] font-bold tracking-wider text-[#356358]">
                      PHONICS
                    </span>
                    <span className="mt-0.5 border-y border-[#5D8C80]/40 px-1.5 text-[7.5px] font-bold text-[#2F594F] tabular-nums">
                      {sentDateLabel || 'TP.HCM'}
                    </span>
                  </div>

                  {/* Perforated Postage Stamp */}
                  <div
                    className="relative flex w-[84px] shrink-0 flex-col items-center rounded-sm border-[3px] border-dotted p-1.5 shadow-xs"
                    style={{
                      backgroundColor: meta.softBgHex,
                      borderColor: meta.borderHex,
                    }}
                  >
                    <RadishIllustrationSvg radishType={item.radishType} size={46} />
                    <span
                      className="mt-0.5 text-[8.5px] font-extrabold tracking-widest"
                      style={{
                        color: meta.colorHex === '#EFECE3' ? '#3B5C54' : meta.colorHex,
                      }}
                    >
                      {meta.stampLabel}
                    </span>
                  </div>
                </div>

                {/* Polaroid-style attached photo or video */}
                {item.mediaUrl && (
                  <div className="mt-5 rotate-1 rounded-md border border-[#CFE0DC] bg-white p-2 pb-4 shadow-md">
                    {item.mediaKind === 'video' ? (
                      <video
                        src={item.mediaUrl}
                        controls
                        playsInline
                        className="max-h-52 w-full rounded-xs bg-[#F2F7F6] object-contain"
                      />
                    ) : (
                      <img
                        src={item.mediaUrl}
                        alt={`Kỷ niệm học tập ${item.childName || item.parent}`}
                        className="max-h-52 w-full rounded-xs object-cover"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Cross-link straight into the Student Fish Pond journal */}
              {onOpenStudentJournal && item.linkedStudentId && (
                <button
                  type="button"
                  onClick={() => onOpenStudentJournal(item.linkedStudentId!)}
                  className="kp-pressable mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#7BBBD4]/60 bg-[#EDF7FB] px-3.5 py-2.5 text-xs font-bold text-[#225C79] hover:bg-[#E1F2F9] cursor-pointer"
                >
                  <Fish className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{ui.openPondBtn(linkedStudentName || item.childName || '')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
