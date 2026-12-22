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
      {/* Classic Air-Mail Diagonal Striped Outer Postcard Frame */}
      <div
        className="kp-motion-modal relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[20px] p-2 shadow-[0_28px_72px_rgba(24,18,12,0.48)] sm:p-2.5"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-45deg, #C86D5B 0 12px, #FBF5E8 12px 24px, #5E8758 24px 36px, #FBF5E8 36px 48px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative rounded-[14px] border border-[#D9CBB0] bg-[#FFFDF6] px-4 py-4 sm:px-7 sm:py-6">
          {/* Top utility strip */}
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E7DAC3] pb-2.5">
            <div className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-[#7A664C]">
              <span>{ui.airmail}</span>
              <span aria-hidden="true">·</span>
              <span>{meta.labelVi}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onClose}
                className="kp-pressable hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#D8C9B0] bg-[#FAF4E8] px-2.5 py-1 text-[11px] font-bold text-[#4D3E2E] hover:bg-white cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                <span>{ui.backBtn}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={ui.closeBtn}
                className="kp-pressable flex h-8 w-8 items-center justify-center rounded-full border border-[#D8C9B0] bg-white text-[#4A3B2B] hover:bg-[#F4ECDC] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Authentic Horizontal Two-Sided Postcard Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-0">
            {/* LEFT SIDE: Handwritten Message & Standardized Evaluation */}
            <div className="flex flex-col justify-between md:col-span-7 md:border-r md:border-dashed md:border-[#CFBE9F] md:pr-7">
              <div>
                <p className="font-display text-sm font-bold text-[#4E6B47]">
                  {ui.greeting}
                </p>

                {/* Ruled stationery quote lines */}
                <div
                  className="mt-2 min-h-[124px] py-1"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0, transparent 27px, rgba(202,186,154,0.38) 28px)',
                  }}
                >
                  <p className="whitespace-pre-line text-[14px] leading-7 font-medium italic text-[#2F3A2C]">
                    “{item.quote}”
                  </p>
                </div>

                {/* Standardized Teacher Evaluation Scores */}
                {item.teacherRatings && avgScore !== null && (
                  <div className="mt-5 rounded-xl border border-[#E5DAC2] bg-[#FAF5E9] p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#3D4E38]">
                        {ui.ratingHeading}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B87A1E] tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-[#E5A93B] text-[#E5A93B]" aria-hidden="true" />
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
                            <span className="text-[#4F5B4A] leading-snug">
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
                                      ? 'fill-[#E5A93B] text-[#E5A93B]'
                                      : 'text-[#D8CEBA]'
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

                {/* Parent Highlights (clean typographic list) */}
                {item.teacherHighlights && item.teacherHighlights.length > 0 && (
                  <div className="mt-3.5">
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#7A6B55]">
                      {ui.highlightsHeading}
                    </div>
                    <p className="mt-1 text-xs font-semibold leading-relaxed text-[#43563E]">
                      {item.teacherHighlights.join(' · ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Signature block */}
              <div className="mt-5 flex items-end justify-between border-t border-dotted border-[#D8CBB1] pt-3">
                <div>
                  <div className="text-[11px] italic text-[#7B6D59]">{ui.fromSign}</div>
                  <div className="font-display text-sm font-bold text-[#2F3E2B]">
                    {item.parent}
                  </div>
                </div>
                {sentDateLabel && (
                  <span className="text-[10.5px] font-medium text-[#8B7D67] tabular-nums">
                    {sentDateLabel}
                  </span>
                )}
              </div>
            </div>

            {/* RIGHT SIDE: Vintage Stamp, Circular Postmark, Address Lines & Polaroid Photo */}
            <div className="flex flex-col justify-between md:col-span-5 md:pl-7">
              <div>
                {/* Top stamp & circular ink cancellation mark */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border-2 border-[#7E6B53]/45 text-center opacity-80 -rotate-12 select-none">
                    <span className="text-[7.5px] font-extrabold tracking-widest text-[#63513D]">
                      KAYLA
                    </span>
                    <span className="text-[7px] font-bold tracking-wider text-[#63513D]">
                      PHONICS
                    </span>
                    <span className="mt-0.5 border-y border-[#7E6B53]/40 px-1.5 text-[7.5px] font-bold text-[#5E4E3B] tabular-nums">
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
                        color: meta.colorHex === '#EFECE3' ? '#5E5648' : meta.colorHex,
                      }}
                    >
                      {meta.stampLabel}
                    </span>
                  </div>
                </div>

                {/* Ruled Address Lines */}
                <div className="mt-5 space-y-2.5">
                  <div className="text-[10px] font-extrabold tracking-[0.16em] text-[#8B7860]">
                    {ui.toHeading}
                  </div>
                  <div className="border-b border-[#D8CBB1] pb-1.5">
                    <span className="block text-[10px] font-semibold text-[#8A7B67]">
                      {ui.studentField}
                    </span>
                    <span className="font-display text-sm font-bold text-[#2E3C2A]">
                      {childLabel}
                    </span>
                  </div>
                  {item.schoolName && (
                    <div className="border-b border-[#D8CBB1] pb-1.5">
                      <span className="block text-[10px] font-semibold text-[#8A7B67]">
                        {ui.schoolField}
                      </span>
                      <span className="text-xs font-semibold text-[#3C4B38]">
                        {item.schoolName}
                      </span>
                    </div>
                  )}
                  <div className="border-b border-[#D8CBB1] pb-1.5">
                    <span className="block text-[10px] font-semibold text-[#8A7B67]">
                      {ui.programField}
                    </span>
                    <span className="text-xs font-semibold text-[#3C4B38]">
                      {item.levels && item.levels.length > 0
                        ? item.levels.join(' · ')
                        : meta.programVi}
                    </span>
                  </div>
                  {periodLabel && (
                    <div className="border-b border-[#D8CBB1] pb-1.5">
                      <span className="block text-[10px] font-semibold text-[#8A7B67]">
                        {ui.periodField}
                      </span>
                      <span className="text-xs font-semibold text-[#3C4B38] tabular-nums">
                        {periodLabel}
                      </span>
                    </div>
                  )}
                </div>

                {/* Polaroid-style attached photo or video */}
                {item.mediaUrl && (
                  <div className="mt-4 rotate-1 rounded-md border border-[#DFD2BA] bg-white p-2 pb-4 shadow-md">
                    {item.mediaKind === 'video' ? (
                      <video
                        src={item.mediaUrl}
                        controls
                        playsInline
                        className="max-h-48 w-full rounded-xs object-contain bg-[#FAF6ED]"
                      />
                    ) : (
                      <img
                        src={item.mediaUrl}
                        alt={`Kỷ niệm học tập ${item.childName || item.parent}`}
                        className="max-h-48 w-full rounded-xs object-cover"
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
