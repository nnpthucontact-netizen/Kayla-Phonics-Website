import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CalendarOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Hourglass,
  Lock,
  MapPin,
  Navigation,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { LangCode } from '../data/translations';
import { GRID_SLOT_STEP_MINUTES, PublicBusyBlock } from '../utils/calendarAvailability';
import {
  analyzeSelectedSlotCommute,
  CommuteProposal,
  estimateTutorTravelMinutes,
  isOnlineOnlyText,
} from '../utils/tutorCommute';
import {
  CalendarSyncStatus,
  DAY_LABELS,
  DEFAULT_ADMIN_CALENDAR_SETTINGS,
  fetchScheduleAvailability,
  formatSlotReadable,
  LessonDurationMinutes,
  PublicSlotCell,
  WeekDayInfo,
} from '../utils/trialScheduler';
import { formatMinutesHHMM, formatVnTimestamp } from '../utils/vnTime';
import { FeltMotifWatermark } from './FeltMotifWatermark';

interface TrialSchedulerGridProps {
  lang: LangCode;
  selectedSlotIds: string[];
  durationMinutes: LessonDurationMinutes;
  onChangeDuration: (duration: LessonDurationMinutes) => void;
  refreshKey?: number;
  parentAreaLabel?: string;
  isOfflinePreferred?: boolean;
  onSyncStatusChange?: (status: CalendarSyncStatus) => void;
  onToggleSlot: (slotId: string, readableLabel: string) => void;
}

interface SchedulerCopy {
  heading: string;
  guideTitle: string;
  guideSteps: [string, string, string];
  durationLabel: string;
  minuteUnit: string;
  privacyNote: string;
  prevWeek: string;
  currentWeek: string;
  nextWeek: string;
  refreshBtn: string;
  syncConnected: string;
  syncSyncing: string;
  syncExpired: string;
  syncDisconnected: string;
  syncError: string;
  lastSyncPrefix: string;
  unverifiedWarningDisconnected: string;
  unverifiedWarningExpired: string;
  unverifiedWarningError: string;
  legendAvailable: string;
  legendSelected: string;
  legendTrial: string;
  legendPending: string;
  legendBooked: string;
  legendOnlineTag: string;
  statusAvailableShort: string;
  statusSelectedShort: string;
  ariaUnavailable: string;
  ariaBooked: string;
  ariaBookedOnline: string;
  ariaTrial: string;
  ariaPending: string;
  ariaRestDay: string;
  ariaUnverified: string;
  allDayShort: string;
  onlineShort: string;
  selectedCountLabel: string;
  noneSelectedHint: string;
  timeColHeader: string;
  periodMorning: string;
  periodAfternoon: string;
  periodEvening: string;
  commuteBoxTitle: string;
  commuteBaselineNote: (area: string, mins: number) => string;
  commuteAdjacentSafe: (area: string, adjArea: string, adjTime: string, travelMins: number, gapMins: number, slotRange: string) => string;
  commuteAdjacentConflict: (area: string, adjArea: string, adjTime: string, travelMins: number, gapMins: number, suggestedRange?: string) => string;
}

const SCHEDULER_COPY: Record<LangCode, SchedulerCopy> = {
  vi: {
    heading: 'Lịch Học Hàng Tuần',
    guideTitle: 'Hướng dẫn book học thử',
    guideSteps: [
      '1. Chọn thời lượng buổi học (45p, 60p, 90p hoặc 120p).',
      '2. Nhấp vào ô trắng "Trống" phù hợp — toàn bộ khung giờ (vd 90p: 08:00–09:30) sẽ tự tô xanh lá.',
      '3. Điền thông tin bên trên và bấm Gửi Đăng Ký — đồng bộ trực tiếp theo tuần với Google Calendar.',
    ],
    durationLabel: 'Thời lượng buổi học',
    minuteUnit: 'phút',
    privacyNote: 'Giờ Việt Nam (Asia/Ho_Chi_Minh) · Ẩn tên riêng học viên · Tự đồng bộ trực tiếp mỗi 5 giây.',
    prevWeek: 'Tuần trước',
    currentWeek: 'Tuần này',
    nextWeek: 'Tuần sau',
    refreshBtn: 'Cập nhật lịch',
    syncConnected: 'Đã đồng bộ Google Calendar',
    syncSyncing: 'Đang đồng bộ...',
    syncExpired: 'Phiên kết nối Calendar hết hạn',
    syncDisconnected: 'Chưa kết nối Google Calendar',
    syncError: 'Lỗi đồng bộ Google Calendar',
    lastSyncPrefix: 'Cập nhật lúc',
    unverifiedWarningDisconnected:
      'Lịch Google Calendar của cô Kayla chưa được kết nối. Tạm khóa chọn giờ trống để tránh trùng lịch — cô Kayla vui lòng đăng nhập Google ở mục Quản trị bên phải.',
    unverifiedWarningExpired:
      'Kết nối Google Calendar đã hết hạn. Tạm khóa chọn giờ đến khi cô Kayla kết nối lại tài khoản Google.',
    unverifiedWarningError:
      'Không thể xác minh lịch trống từ Google Calendar lúc này. Hệ thống tạm khóa đặt giờ để đảm bảo không trùng lịch.',
    legendAvailable: 'Còn trống (Trắng)',
    legendSelected: 'Đang chọn (Xanh lá)',
    legendTrial: 'Học thử · Trial (Tím)',
    legendPending: 'Chờ xác nhận (Cam)',
    legendBooked: 'Đã có lịch / Bận (Mặc định Đỏ · giữ màu Calendar)',
    legendOnlineTag: 'Online (Meet / Zoom / ClassIn) · Offline hiện Phường/Quận',
    statusAvailableShort: 'Trống',
    statusSelectedShort: 'Đã chọn',
    ariaUnavailable: 'Không khả dụng',
    ariaBooked: 'Đã có lịch / Đã khóa',
    ariaBookedOnline: 'Lớp Online (Meet/Zoom/ClassIn)',
    ariaTrial: 'Học thử (Trial)',
    ariaPending: 'Chờ xác nhận (Pending)',
    ariaRestDay: 'Nghỉ',
    ariaUnverified: 'Chưa xác minh lịch',
    allDayShort: 'Cả ngày',
    onlineShort: 'Online',
    selectedCountLabel: 'Khung giờ học thử đã chọn',
    noneSelectedHint: 'Chưa chọn khung giờ — chọn thời lượng rồi nhấp ô trắng "Trống" ở bảng trên.',
    timeColHeader: 'Giờ (VN)',
    periodMorning: 'Sáng (06h)',
    periodAfternoon: 'Chiều (13h)',
    periodEvening: 'Tối (18h)',
    commuteBoxTitle: 'Đề xuất thời gian di chuyển gia sư (Offline)',
    commuteBaselineNote: (area, mins) =>
      `Khu vực bé đang ở/học: ${area}. Thời gian di chuyển dự kiến của gia sư từ khu vực trung tâm dạy là khoảng ${mins} phút — ba mẹ có thể chọn ô Trống phù hợp bên trên.`,
    commuteAdjacentSafe: (area, adjArea, adjTime, travelMins, gapMins, slotRange) =>
      `Ca liền kề tại ${adjArea} (${adjTime}) → ${area}: dự kiến di chuyển ${travelMins} phút. Khoảng đệm hiện tại là ${gapMins} phút nên khung ${slotRange} đủ thời gian di chuyển.`,
    commuteAdjacentConflict: (area, adjArea, adjTime, travelMins, gapMins, suggestedRange) =>
      `Ca liền kề tại ${adjArea} (${adjTime}) → ${area}: gia sư cần khoảng ${travelMins} phút di chuyển (hiện chỉ trống ${gapMins} phút).${suggestedRange ? ` Đề xuất dời lịch học sang khung ${suggestedRange} để đảm bảo giờ vào lớp.` : ' Ba mẹ vui lòng chọn khung cách ít nhất thời gian di chuyển trên.'}`,
  },
  en: {
    heading: 'Weekly Schedule',
    guideTitle: 'How to Book a Trial Lesson',
    guideSteps: [
      '1. Pick your preferred lesson duration (45m, 60m, 90m, or 120m).',
      '2. Click any open white slot (it turns green).',
      '3. Complete family details above and submit — synced live per week with Google Calendar.',
    ],
    durationLabel: 'Lesson Duration',
    minuteUnit: 'min',
    privacyNote: 'Vietnam local time (Asia/Ho_Chi_Minh) · Student names hidden · Auto-syncs every 5s.',
    prevWeek: 'Prev week',
    currentWeek: 'This week',
    nextWeek: 'Next week',
    refreshBtn: 'Refresh',
    syncConnected: 'Google Calendar Connected',
    syncSyncing: 'Synchronizing...',
    syncExpired: 'Calendar connection expired',
    syncDisconnected: 'Google Calendar disconnected',
    syncError: 'Calendar sync error',
    lastSyncPrefix: 'Last synchronized at',
    unverifiedWarningDisconnected:
      'Google Calendar is not connected yet. Slot selection is disabled so no unverified slots appear as open.',
    unverifiedWarningExpired:
      'Google Calendar authorization expired. Slot selection is paused until Kayla reconnects.',
    unverifiedWarningError:
      'Unable to verify Google Calendar availability right now. Slot selection is temporarily disabled.',
    legendAvailable: 'Available (White)',
    legendSelected: 'Selected (Green)',
    legendTrial: 'Trial (Purple)',
    legendPending: 'Pending (Orange)',
    legendBooked: 'Scheduled / Busy (Default Red · preserves Calendar color)',
    legendOnlineTag: 'Online (Meet / Zoom / ClassIn) · Offline shows place',
    statusAvailableShort: 'Open',
    statusSelectedShort: 'Selected',
    ariaUnavailable: 'Unavailable',
    ariaBooked: 'Booked / Locked',
    ariaBookedOnline: 'Online Lesson (Meet/Zoom/ClassIn)',
    ariaTrial: 'Trial Lesson',
    ariaPending: 'Pending Confirmation',
    ariaRestDay: 'Day Off',
    ariaUnverified: 'Verification required',
    allDayShort: 'All day',
    onlineShort: 'Online',
    selectedCountLabel: 'Selected trial slots',
    noneSelectedHint: 'No slot selected yet — pick a duration and click any open white slot.',
    timeColHeader: 'Time (VN)',
    periodMorning: 'Morning (06:00)',
    periodAfternoon: 'Afternoon (13:00)',
    periodEvening: 'Evening (18:00)',
    commuteBoxTitle: 'Tutor Travel-Time Proposal (Offline)',
    commuteBaselineNote: (area, mins) =>
      `Student area: ${area}. Estimated tutor commute from Kayla's teaching hub is ~${mins} min — feel free to select an open slot above.`,
    commuteAdjacentSafe: (area, adjArea, adjTime, travelMins, gapMins, slotRange) =>
      `Adjacent class at ${adjArea} (${adjTime}) → ${area}: ~${travelMins} min travel. With a ${gapMins}-min gap, ${slotRange} fits comfortably.`,
    commuteAdjacentConflict: (area, adjArea, adjTime, travelMins, gapMins, suggestedRange) =>
      `Adjacent class at ${adjArea} (${adjTime}) → ${area}: tutor needs ~${travelMins} min travel (only ${gapMins} min gap).${suggestedRange ? ` Suggested window: ${suggestedRange}.` : ' Please leave enough commute buffer between classes.'}`,
  },
  ko: {
    heading: '주간 수업 일정',
    guideTitle: '체험 수업 예약 안내',
    guideSteps: [
      '1. 수업 시간(45분, 60분, 90분, 120분)을 선택하세요.',
      '2. 흰색 가능 시간 칸을 클릭하세요(초록색으로 변경).',
      '3. 위 가족 정보를 입력하고 제출하면 Google Calendar와 실시간 동기화됩니다.',
    ],
    durationLabel: '수업 시간',
    minuteUnit: '분',
    privacyNote: '베트남 시간(Asia/Ho_Chi_Minh) 기준 · 학생 이름 비공개 · 5초마다 자동 동기화.',
    prevWeek: '이전 주',
    currentWeek: '이번 주',
    nextWeek: '다음 주',
    refreshBtn: '새로고침',
    syncConnected: 'Google Calendar 연결됨',
    syncSyncing: '동기화 중...',
    syncExpired: '연결 만료됨',
    syncDisconnected: 'Google Calendar 미연결',
    syncError: '동기화 오류',
    lastSyncPrefix: '마지막 동기화',
    unverifiedWarningDisconnected:
      'Google Calendar가 연결되지 않았습니다. 확인되지 않은 시간 예약 방지를 위해 선택이 비활성화됩니다.',
    unverifiedWarningExpired:
      'Google Calendar 인증이 만료되었습니다. 재연결 전까지 시간 선택이 일시 중지됩니다.',
    unverifiedWarningError:
      '현재 Google Calendar 일정을 확인할 수 없어 시간 선택이 일시 중지되었습니다.',
    legendAvailable: '예약 가능 (흰색)',
    legendSelected: '선택됨 (초록)',
    legendTrial: '체험 수업 (보라)',
    legendPending: '확인 대기 (주황)',
    legendBooked: '예약됨 / 불가 (기본 빨강 · 캘린더 색상 유지)',
    legendOnlineTag: '온라인(Meet/Zoom/ClassIn) · 오프라인 장소 표시',
    statusAvailableShort: '가능',
    statusSelectedShort: '선택',
    ariaUnavailable: '예약 불가',
    ariaBooked: '예약됨 / 잠김',
    ariaBookedOnline: '온라인 수업',
    ariaTrial: 'Trial',
    ariaPending: '대기 중',
    ariaRestDay: '휴무일',
    ariaUnverified: '확인 필요',
    allDayShort: '종일',
    onlineShort: 'Online',
    selectedCountLabel: '선택한 체험 수업 시간',
    noneSelectedHint: '시간을 선택해 주세요.',
    timeColHeader: '시간 (VN)',
    periodMorning: '오전 (06:00)',
    periodAfternoon: '오후 (13:00)',
    periodEvening: '저녁 (18:00)',
    commuteBoxTitle: '강사 이동 시간 제안 (방문 수업)',
    commuteBaselineNote: (area, mins) =>
      `선택 지역: ${area}. 강사 예상 이동 시간은 약 ${mins}분입니다.`,
    commuteAdjacentSafe: (area, adjArea, adjTime, travelMins, gapMins, slotRange) =>
      `인접 수업 ${adjArea} (${adjTime}) → ${area}: 이동 약 ${travelMins}분 (여유 ${gapMins}분 · ${slotRange} 가능).`,
    commuteAdjacentConflict: (area, adjArea, adjTime, travelMins, gapMins, suggestedRange) =>
      `인접 수업 ${adjArea} (${adjTime}) → ${area}: 이동 약 ${travelMins}분 필요 (현재 간격 ${gapMins}분).${suggestedRange ? ` 추천 시간: ${suggestedRange}.` : ''}`,
  },
  zh: {
    heading: '每周课程时间表',
    guideTitle: '试听课预约指南',
    guideSteps: [
      '1. 选择课程时长（45分钟、60分钟、90分钟或120分钟）。',
      '2. 点击白色空闲时段（选中后变为绿色）。',
      '3. 填写上方家庭信息并提交，系统与 Google 日历按周实时同步。',
    ],
    durationLabel: '课时长度',
    minuteUnit: '分钟',
    privacyNote: '越南当地时间 (Asia/Ho_Chi_Minh) · 隐藏学员姓名 · 每5秒自动同步。',
    prevWeek: '上一周',
    currentWeek: '本周',
    nextWeek: '下一周',
    refreshBtn: '刷新日历',
    syncConnected: 'Google 日历已同步',
    syncSyncing: '同步中...',
    syncExpired: '日历授权已过期',
    syncDisconnected: '未连接 Google 日历',
    syncError: '日历同步失败',
    lastSyncPrefix: '上次同步',
    unverifiedWarningDisconnected:
      'Google 日历尚未连接。为避免冲突，暂不支持选择具体时段。',
    unverifiedWarningExpired:
      'Google 日历授权已过期，请在右侧重新登录后恢复时段选择。',
    unverifiedWarningError:
      '当前无法校验 Google 日历空闲状态，已暂时禁用时段选择。',
    legendAvailable: '可预约（白）',
    legendSelected: '已选中（绿）',
    legendTrial: '试听 · Trial（紫）',
    legendPending: '待确认（橙）',
    legendBooked: '已约 / 不可用（默认红 · 保留日历原色）',
    legendOnlineTag: '线上（Meet/Zoom/ClassIn）· 线下显示地点',
    statusAvailableShort: '可选',
    statusSelectedShort: '已选',
    ariaUnavailable: '不可用',
    ariaBooked: '已约 / 锁定',
    ariaBookedOnline: '线上课程',
    ariaTrial: 'Trial',
    ariaPending: '待确认',
    ariaRestDay: '休息日',
    ariaUnverified: '未校验',
    allDayShort: '全天',
    onlineShort: 'Online',
    selectedCountLabel: '已选试听时段',
    noneSelectedHint: '尚未选择时段，请选择时长后点击白色可约格子。',
    timeColHeader: '时间 (VN)',
    periodMorning: '上午 (06:00)',
    periodAfternoon: '下午 (13:00)',
    periodEvening: '晚上 (18:00)',
    commuteBoxTitle: '老师路程时间建议（线下上门）',
    commuteBaselineNote: (area, mins) =>
      `孩子所在区域：${area}。老师预计路程约 ${mins} 分钟。`,
    commuteAdjacentSafe: (area, adjArea, adjTime, travelMins, gapMins, slotRange) =>
      `相邻课程 ${adjArea}（${adjTime}）→ ${area}：预计路程 ${travelMins} 分钟（间隔 ${gapMins} 分钟，${slotRange} 时间充足）。`,
    commuteAdjacentConflict: (area, adjArea, adjTime, travelMins, gapMins, suggestedRange) =>
      `相邻课程 ${adjArea}（${adjTime}）→ ${area}：老师需约 ${travelMins} 分钟路程（当前仅间隔 ${gapMins} 分钟）。${suggestedRange ? ` 建议调整至 ${suggestedRange}。` : ''}`,
  },
  ja: {
    heading: '週間レッスンスケジュール',
    guideTitle: '体験レッスンの予約方法',
    guideSteps: [
      '1. ご希望のレッスン時間（45分 / 60分 / 90分 / 120分）を選択します。',
      '2. 白い空き枠をクリックします（選択すると緑色になります）。',
      '3. 上のフォームを入力して送信すると、Googleカレンダーと週次でリアルタイム同期されます。',
    ],
    durationLabel: 'レッスン時間',
    minuteUnit: '分',
    privacyNote: 'ベトナム時間 (Asia/Ho_Chi_Minh) · 生徒名非公開 · 5秒ごとに自動同期。',
    prevWeek: '前週',
    currentWeek: '今週',
    nextWeek: '翌週',
    refreshBtn: '更新',
    syncConnected: 'Googleカレンダー連携中',
    syncSyncing: '同期中...',
    syncExpired: '連携期限切れ',
    syncDisconnected: 'Googleカレンダー未連携',
    syncError: '同期エラー',
    lastSyncPrefix: '最終同期',
    unverifiedWarningDisconnected:
      'Googleカレンダーが未連携のため、重複防止のため時間選択を一時無効化しています。',
    unverifiedWarningExpired:
      'Googleカレンダーの認証期限が切れています。再連携するまで予約枠の選択は無効です。',
    unverifiedWarningError:
      '現在Googleカレンダーの空き状況を確認できないため、時間選択を一時停止しています。',
    legendAvailable: '空き（白）',
    legendSelected: '選択中（緑）',
    legendTrial: '体験（紫）',
    legendPending: '承認待ち（橙）',
    legendBooked: '予約済 / 不可（標準赤・カレンダー色保持）',
    legendOnlineTag: 'オンライン（Meet/Zoom/ClassIn）・対面は場所表示',
    statusAvailableShort: '空き',
    statusSelectedShort: '選択中',
    ariaUnavailable: '不可',
    ariaBooked: '予約済 / ロック中',
    ariaBookedOnline: 'オンライン授業',
    ariaTrial: 'Trial',
    ariaPending: '承認待ち',
    ariaRestDay: '休講日',
    ariaUnverified: '未確認',
    allDayShort: '終日',
    onlineShort: 'Online',
    selectedCountLabel: '選択中の体験レッスン枠',
    noneSelectedHint: '上の白い空き枠をクリックして選択してください。',
    timeColHeader: '時間 (VN)',
    periodMorning: '朝 (06:00)',
    periodAfternoon: '午後 (13:00)',
    periodEvening: '夜 (18:00)',
    commuteBoxTitle: '講師の移動時間のご提案（対面レッスン）',
    commuteBaselineNote: (area, mins) =>
      `ご希望エリア：${area}。講師の移動時間は約 ${mins} 分を見込んでおります。`,
    commuteAdjacentSafe: (area, adjArea, adjTime, travelMins, gapMins, slotRange) =>
      `前後の対面枠 ${adjArea}（${adjTime}）→ ${area}：移動約 ${travelMins} 分（空き ${gapMins} 分・${slotRange} で余裕があります）。`,
    commuteAdjacentConflict: (area, adjArea, adjTime, travelMins, gapMins, suggestedRange) =>
      `前後の対面枠 ${adjArea}（${adjTime}）→ ${area}：移動に約 ${travelMins} 分必要です（現在の間隔 ${gapMins} 分）。${suggestedRange ? ` ご提案枠：${suggestedRange}。` : ''}`,
  },
};

const GOOGLE_COLOR_ID_TAILWIND_CLASSES: Record<string, string> = {
  '1': 'border-[#5C6BC0] bg-[#7986CB] text-white shadow-xs',
  '2': 'border-[#0B8043] bg-[#33B679] text-white shadow-xs',
  '3': 'border-[#5B21B6] bg-[#7C3AED] text-white shadow-xs',
  '4': 'border-[#D85E53] bg-[#E67C73] text-white shadow-xs',
  '5': 'border-[#CA8A04] bg-[#F6BF26] text-[#422006] shadow-xs',
  '6': 'border-[#C2410C] bg-[#F4511E] text-white shadow-xs',
  '7': 'border-[#0284C7] bg-[#039BE5] text-white shadow-xs',
  '8': 'border-[#424242] bg-[#616161] text-white shadow-xs',
  '9': 'border-[#303F9F] bg-[#3F51B5] text-white shadow-xs',
  '10': 'border-[#065F46] bg-[#0B8043] text-white shadow-xs',
  '11': 'border-[#B91C1C] bg-[#EF4444] text-white shadow-xs',
};

function getBusyBlockContainerClass(block: PublicBusyBlock): string {
  if (block.status === 'trial') {
    return 'border-[#5B21B6] bg-[#7C3AED] text-white shadow-xs';
  }
  if (block.status === 'pending') {
    return 'border-dashed border-[#EA580C] bg-[#FFEDD5] text-[#9A3412]';
  }
  if (
    !block.isFixedWeeklyLock &&
    block.googleColorId &&
    GOOGLE_COLOR_ID_TAILWIND_CLASSES[block.googleColorId]
  ) {
    return GOOGLE_COLOR_ID_TAILWIND_CLASSES[block.googleColorId];
  }
  return 'border-[#B91C1C] bg-[#EF4444] text-white shadow-xs';
}

function getBusyBlockIcon(block: PublicBusyBlock): React.ReactNode {
  if (block.status === 'trial') {
    return block.isOnline ? (
      <Video className="h-3 w-3 shrink-0" aria-hidden="true" />
    ) : (
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
    );
  }
  if (block.status === 'pending') {
    return <Hourglass className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
  if (block.isFixedWeeklyLock) {
    return <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
  if (block.isOnline) {
    return <Video className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
  if (block.locationLabel) {
    return <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
  return <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />;
}

export const TrialSchedulerGrid: React.FC<TrialSchedulerGridProps> = ({
  lang,
  selectedSlotIds,
  durationMinutes,
  onChangeDuration,
  refreshKey = 0,
  parentAreaLabel = '',
  isOfflinePreferred = false,
  onSyncStatusChange,
  onToggleSlot,
}) => {
  const copy = SCHEDULER_COPY[lang];
  const dayLabels = DAY_LABELS[lang];
  const [weekOffset, setWeekOffset] = useState(0);
  const [syncStatus, setSyncStatus] = useState<CalendarSyncStatus>('syncing');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncErrorMsg, setSyncErrorMsg] = useState<string | undefined>(undefined);
  const [weekDays, setWeekDays] = useState<WeekDayInfo[]>([]);
  const [cells, setCells] = useState<PublicSlotCell[]>([]);
  const [busyBlocks, setBusyBlocks] = useState<PublicBusyBlock[]>([]);
  const [allowedDurations, setAllowedDurations] = useState<LessonDurationMinutes[]>(
    DEFAULT_ADMIN_CALENDAR_SETTINGS.allowedDurations
  );
  const [startHour, setStartHour] = useState(DEFAULT_ADMIN_CALENDAR_SETTINGS.startHour);
  const [endHour, setEndHour] = useState(DEFAULT_ADMIN_CALENDAR_SETTINGS.endHour);

  const tableScrollRef = useRef<HTMLDivElement | null>(null);
  const selectedSet = useMemo(() => new Set(selectedSlotIds), [selectedSlotIds]);

  const loadAvailability = useCallback(
    async (silent = false) => {
      if (!silent) {
        setSyncStatus('syncing');
      }
      const res = await fetchScheduleAvailability({ weekOffset, durationMinutes });
      setSyncStatus(res.syncStatus);
      setLastSyncedAt(res.lastSyncedAt ?? null);
      setSyncErrorMsg(res.errorMessage);
      setWeekDays(res.weekDays ?? []);
      setCells(res.slots ?? []);
      setBusyBlocks(res.busyBlocks ?? []);
      if (res.settings) {
        setStartHour(res.settings.startHour);
        setEndHour(res.settings.endHour);
        if (Array.isArray(res.settings.allowedDurations) && res.settings.allowedDurations.length > 0) {
          setAllowedDurations(res.settings.allowedDurations);
        }
      }
      onSyncStatusChange?.(res.syncStatus);
    },
    [weekOffset, durationMinutes, onSyncStatusChange]
  );

  // Refresh on mount, week change, duration change, and manual refreshKey bumps
  useEffect(() => {
    void loadAvailability(false);
  }, [loadAvailability, refreshKey]);

  // Real-time refresh when returning to tab (focus / visibilitychange) + 5s periodic polling
  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void loadAvailability(true);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const intervalId = window.setInterval(() => {
      void loadAvailability(true);
    }, 5_000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(intervalId);
    };
  }, [loadAvailability]);

  // 30-minute timeline step rows -> 30px height per 30 minutes = exact 1px per minute
  const stepRows = useMemo(() => {
    const rows: number[] = [];
    for (let m = startHour * 60; m < endHour * 60; m += GRID_SLOT_STEP_MINUTES) {
      rows.push(m);
    }
    return rows;
  }, [startHour, endHour]);

  const cellsByKey = useMemo(() => {
    const map = new Map<string, PublicSlotCell>();
    for (const cell of cells) {
      const displayStatus =
        cell.selectable && selectedSet.has(cell.slotId) ? 'selected' : cell.status;
      map.set(`${cell.dayKey}|${cell.startMinutes}`, {
        ...cell,
        status: displayStatus,
      });
    }
    return map;
  }, [cells, selectedSet]);

  const busyBlocksByDay = useMemo(() => {
    const map = new Map<string, PublicBusyBlock[]>();
    for (const block of busyBlocks) {
      const arr = map.get(block.isoDate) ?? [];
      arr.push(block);
      map.set(block.isoDate, arr);
    }
    return map;
  }, [busyBlocks]);

  const selectedCells = useMemo(() => {
    const known = new Map<string, PublicSlotCell>();
    for (const c of cells) {
      known.set(c.slotId, c);
    }
    return selectedSlotIds.map((id) => {
      const cell = known.get(id);
      return {
        slotId: id,
        cell,
        label: cell ? formatSlotReadable(cell, lang) : id.replace(/\|/g, ' · '),
      };
    });
  }, [cells, lang, selectedSlotIds]);

  const commuteProposals = useMemo<CommuteProposal[]>(() => {
    const cleanArea = parentAreaLabel.trim();
    if (!isOfflinePreferred || !cleanArea || isOnlineOnlyText(cleanArea)) {
      return [];
    }
    const proposals: CommuteProposal[] = [];
    for (const item of selectedCells) {
      if (!item.cell) continue;
      const dayBlocks = busyBlocksByDay.get(item.cell.isoDate) ?? [];
      const proposal = analyzeSelectedSlotCommute({
        isoDate: item.cell.isoDate,
        dayBlocks,
        slotStartMinutes: item.cell.startMinutes,
        slotEndMinutes: item.cell.endMinutes,
        parentAreaLabel: cleanArea,
        isOfflineSession: true,
        dayEndHour: endHour,
      });
      if (proposal) proposals.push(proposal);
    }
    return proposals;
  }, [busyBlocksByDay, endHour, isOfflinePreferred, parentAreaLabel, selectedCells]);

  const baselineCommuteMins = useMemo(() => {
    const cleanArea = parentAreaLabel.trim();
    if (!isOfflinePreferred || !cleanArea || isOnlineOnlyText(cleanArea)) return null;
    return estimateTutorTravelMinutes('Quận 9', cleanArea);
  }, [isOfflinePreferred, parentAreaLabel]);

  const weekRangeText =
    weekDays.length > 0
      ? `${weekDays[0]?.dateLabel ?? ''} – ${weekDays[weekDays.length - 1]?.dateLabel ?? ''}`
      : '—';

  const scrollToHour = (targetHour: number) => {
    const container = tableScrollRef.current;
    if (!container) return;
    const targetRow = container.querySelector<HTMLElement>(`[data-hour-row="${targetHour * 60}"]`);
    if (targetRow) {
      targetRow.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  };

  const isVerified = syncStatus === 'connected';
  const timelineTotalHeightPx = stepRows.length * GRID_SLOT_STEP_MINUTES;

  const statusToAria = (status: PublicSlotCell['status']): string => {
    switch (status) {
      case 'available':
        return copy.statusAvailableShort;
      case 'selected':
        return copy.statusSelectedShort;
      case 'trial':
        return copy.ariaTrial;
      case 'booked':
        return copy.ariaBooked;
      case 'pending':
        return copy.ariaPending;
      case 'rest_day':
        return copy.ariaRestDay;
      case 'unverified':
        return copy.ariaUnverified;
      default:
        return copy.ariaUnavailable;
    }
  };

  return (
    <section
      aria-label={copy.heading}
      data-testid="trial-scheduler-grid"
      data-sync-status={syncStatus}
      className="relative overflow-hidden rounded-2xl border border-[#7CA678]/35 bg-[#FAFDF8] p-3.5 sm:p-4"
    >
      <FeltMotifWatermark variant="schedule" />
      <div className="relative z-10">
      {/* Header + Week Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <h4 className="font-display text-sm font-bold text-[#2E3F2B] sm:text-base">
            {copy.heading}
          </h4>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span
              data-testid="public-sync-badge"
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 ${
                syncStatus === 'connected'
                  ? 'bg-[#ECFDF5] text-[#065F46]'
                  : syncStatus === 'syncing'
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'bg-[#FEF2F2] text-[#991B1B]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  syncStatus === 'connected'
                    ? 'bg-[#10B981]'
                    : syncStatus === 'syncing'
                      ? 'bg-[#3B82F6] animate-pulse'
                      : 'bg-[#EF4444]'
                }`}
              />
              <span>
                {syncStatus === 'connected'
                  ? copy.syncConnected
                  : syncStatus === 'syncing'
                    ? copy.syncSyncing
                    : syncStatus === 'expired'
                      ? copy.syncExpired
                      : syncStatus === 'disconnected'
                        ? copy.syncDisconnected
                        : copy.syncError}
              </span>
            </span>
            {lastSyncedAt && (
              <span className="text-[#54664F] tabular-nums">
                {copy.lastSyncPrefix}: {formatVnTimestamp(lastSyncedAt)}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void loadAvailability(false)}
            data-testid="scheduler-refresh-btn"
            className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#7CA678]/35 bg-white px-2.5 text-[11px] font-bold text-[#2F462C] hover:bg-[#EAF3E5] cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{copy.refreshBtn}</span>
          </button>

          <div className="inline-flex items-center gap-1 rounded-xl border border-[#7CA678]/35 bg-white p-1">
            <button
              type="button"
              onClick={() => setWeekOffset((w) => Math.max(-1, w - 1))}
              disabled={weekOffset <= -1}
              aria-label={copy.prevWeek}
              data-testid="scheduler-prev-week-btn"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#43563F] hover:bg-[#EAF3E5] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              data-testid="scheduler-current-week-btn"
              className="rounded-lg px-2 py-1 text-[11px] font-bold text-[#2F462C] hover:bg-[#EAF3E5] tabular-nums cursor-pointer whitespace-nowrap"
            >
              {weekOffset === 0 ? `${copy.currentWeek} (${weekRangeText})` : weekRangeText}
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => Math.min(5, w + 1))}
              disabled={weekOffset >= 5}
              aria-label={copy.nextWeek}
              data-testid="scheduler-next-week-btn"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#43563F] hover:bg-[#EAF3E5] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* How to Book a Trial Instructions */}
      <div className="mt-3 rounded-xl border border-[#7CA678]/25 bg-white p-3 text-xs text-[#3E4C3B]">
        <div className="font-display font-bold text-[#2E462C]">{copy.guideTitle}</div>
        <ul className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-[#4F614B]">
          {copy.guideSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </div>

      {/* Lesson Duration Picker (45m / 60m / 90m / 120m) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#7CA678]/25 bg-white p-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F462C]">
          <Clock className="h-3.5 w-3.5 text-[#5B8759]" aria-hidden="true" />
          <span>{copy.durationLabel}:</span>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={copy.durationLabel}>
          {allowedDurations.map((dur) => {
            const active = durationMinutes === dur;
            return (
              <button
                key={dur}
                type="button"
                data-testid={`duration-btn-${dur}`}
                aria-pressed={active}
                onClick={() => onChangeDuration(dur)}
                className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4E7B4C] text-white shadow-xs'
                    : 'border border-[#7CA678]/35 bg-[#FAFDF8] text-[#3E4C3B] hover:bg-[#EAF4E6]'
                }`}
              >
                {dur} {copy.minuteUnit}
              </button>
            );
          })}
        </div>
      </div>

      {/* Standard Color Legend */}
      <div
        data-testid="scheduler-color-legend"
        className="mt-2.5 grid grid-cols-1 gap-1.5 rounded-xl border border-[#7CA678]/25 bg-white p-2.5 text-[10.5px] font-semibold sm:grid-cols-2 lg:grid-cols-3"
      >
        <div className="flex items-center gap-1.5 text-[#334155]">
          <span
            className="inline-flex h-4 w-4 shrink-0 rounded border border-slate-300 bg-white"
            aria-hidden="true"
          />
          <span>{copy.legendAvailable}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#065F46]">
          <span
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#10B981] text-white"
            aria-hidden="true"
          >
            <CheckCircle2 className="h-2.5 w-2.5" />
          </span>
          <span>{copy.legendSelected}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#6D28D9]">
          <span
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#7C3AED] text-white"
            aria-hidden="true"
          >
            <Sparkles className="h-2.5 w-2.5" />
          </span>
          <span>{copy.legendTrial}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#C2410C]">
          <span
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-dashed border-[#EA580C] bg-[#FFEDD5] text-[#C2410C]"
            aria-hidden="true"
          >
            <Hourglass className="h-2.5 w-2.5" />
          </span>
          <span>{copy.legendPending}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#991B1B] sm:col-span-2 lg:col-span-2">
          <span
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#EF4444] text-white"
            aria-hidden="true"
          >
            <Lock className="h-2.5 w-2.5" />
          </span>
          <span>{copy.legendBooked}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#43563F] sm:col-span-2 lg:col-span-3">
          <span
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#EBF3E7] text-[#355333]"
            aria-hidden="true"
          >
            <Video className="h-2.5 w-2.5" />
          </span>
          <span>{copy.legendOnlineTag}</span>
        </div>
      </div>

      {/* Fail-Closed Warning Banner when Calendar cannot be verified */}
      {!isVerified && syncStatus !== 'syncing' && (
        <div
          role="alert"
          data-testid="calendar-unverified-alert"
          className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#EA580C]/45 bg-[#FFF7ED] p-3 text-xs font-semibold text-[#9A3412]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" aria-hidden="true" />
          <div>
            <div>
              {syncStatus === 'expired'
                ? copy.unverifiedWarningExpired
                : syncStatus === 'disconnected'
                  ? copy.unverifiedWarningDisconnected
                  : copy.unverifiedWarningError}
            </div>
            {syncErrorMsg && (
              <div className="mt-0.5 text-[11px] font-medium opacity-90">{syncErrorMsg}</div>
            )}
          </div>
        </div>
      )}

      {/* Privacy Note + Quick Time-of-Day Jump */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#4D6149]">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#497A47]" aria-hidden="true" />
          <span>{copy.privacyNote}</span>
        </div>
        <div className="flex items-center gap-1">
          {[
            { hour: Math.max(startHour, 6), label: copy.periodMorning },
            { hour: 13, label: copy.periodAfternoon },
            { hour: 18, label: copy.periodEvening },
          ].map((jump) => (
            <button
              key={jump.label}
              type="button"
              onClick={() => scrollToHour(jump.hour)}
              className="rounded-md border border-[#7CA678]/30 bg-white px-2 py-0.5 text-[10px] font-bold text-[#3E4C3B] hover:bg-[#EAF3E5] cursor-pointer"
            >
              {jump.label}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly 06:00–23:00 Proportional 30-Minute Timeline (1px = 1 minute) */}
      <div className="mt-2 flex items-center justify-end text-[10px] font-semibold text-[#5E725A] sm:hidden">
        <span>
          {lang === 'vi'
            ? '← Vuốt ngang để xem đủ các ngày →'
            : lang === 'ko'
              ? '← 가로로 밀어 요일을 확인하세요 →'
              : lang === 'zh'
                ? '← 左右滑动查看完整星期 →'
                : lang === 'ja'
                  ? '← 横にスワイプして全曜日を表示 →'
                  : '← Swipe sideways to view all days →'}
        </span>
      </div>
      <div
        ref={tableScrollRef}
        className="mt-1.5 sm:mt-2.5 max-h-[460px] w-full min-w-0 max-w-full overflow-auto rounded-xl border border-[#7CA678]/30 bg-white overscroll-x-contain"
      >
        <div className="min-w-[580px]">
          {/* Sticky Header Row */}
          <div className="sticky top-0 z-20 flex border-b border-[#7CA678]/25 bg-[#F2F7EE] text-[#2F432C]">
            <div className="sticky left-0 z-30 w-[68px] shrink-0 border-r border-[#7CA678]/20 bg-[#F2F7EE] px-1.5 py-2 text-left text-[10.5px] font-bold whitespace-nowrap">
              {copy.timeColHeader}
            </div>
            {weekDays.length > 0
              ? weekDays.map((day) => (
                  <div
                    key={day.dayKey}
                    className="min-w-[82px] flex-1 border-r border-[#7CA678]/15 px-1 py-2 text-center last:border-r-0"
                  >
                    <div className="truncate text-[10.5px] font-bold">{dayLabels[day.dayKey]}</div>
                    <div className="text-[9.5px] font-semibold text-[#5E725A] tabular-nums">
                      {day.dateLabel}
                    </div>
                  </div>
                ))
              : (['sun', 'mon', 'tue', 'wed', 'thu', 'fri'] as const).map((dayKey) => (
                  <div
                    key={dayKey}
                    className="min-w-[82px] flex-1 border-r border-[#7CA678]/15 px-1 py-2 text-center last:border-r-0"
                  >
                    <div className="truncate text-[10.5px] font-bold">{dayLabels[dayKey]}</div>
                    <div className="mx-auto mt-1 h-2 w-8 animate-pulse rounded bg-[#D7E4D1]" />
                  </div>
                ))}
          </div>

          {/* Body Timeline */}
          <div className="flex" style={{ height: `${timelineTotalHeightPx}px` }}>
            {/* Sticky Left Time Axis (30-min ticks) */}
            <div className="sticky left-0 z-10 w-[68px] shrink-0 border-r border-[#7CA678]/20 bg-white">
              {stepRows.map((startMin) => {
                const hhmm = formatMinutesHHMM(startMin);
                const isTopOfHour = startMin % 60 === 0;
                return (
                  <div
                    key={startMin}
                    data-hour-row={startMin}
                    className={`box-border flex h-[30px] items-center border-b px-1.5 text-[10px] tabular-nums ${
                      isTopOfHour
                        ? 'border-[#7CA678]/25 font-bold text-[#2F432C]'
                        : 'border-slate-100 font-medium text-[#7A8C76]'
                    }`}
                  >
                    {hhmm}
                  </div>
                );
              })}
            </div>

            {/* Day Columns: Clickable 30-min Slots + Exact Minute Busy Block Overlays */}
            {weekDays.map((day) => {
              const dayBlocks = busyBlocksByDay.get(day.isoDate) ?? [];

              return (
                <div
                  key={day.dayKey}
                  data-testid={`day-column-${day.dayKey}`}
                  className="relative min-w-[82px] flex-1 border-r border-[#7CA678]/15 last:border-r-0"
                  style={{ height: `${timelineTotalHeightPx}px` }}
                >
                  {/* Layer 1: 30-minute interactive slot buttons */}
                  {stepRows.map((startMin) => {
                    const rowStartHHMM = formatMinutesHHMM(startMin);
                    const cell = cellsByKey.get(`${day.dayKey}|${startMin}`);
                    if (!cell) {
                      return <div key={startMin} className="box-border h-[30px] border-b border-slate-100" />;
                    }

                    const readable = formatSlotReadable(cell, lang);
                    const isTopOfHour = startMin % 60 === 0;
                    const rowBorder = isTopOfHour ? 'border-[#7CA678]/20' : 'border-slate-100';
                    const statusAria = statusToAria(cell.status);

                    let btnClass = `box-border flex h-[30px] w-full items-center justify-center gap-1 border-b px-1 text-[9.5px] font-bold transition-colors ${rowBorder} `;
                    let content: React.ReactNode = null;

                    switch (cell.status) {
                      case 'available':
                        btnClass +=
                          'bg-white text-[#475569] hover:bg-[#ECFDF5] hover:text-[#065F46] cursor-pointer';
                        content = <span>{copy.statusAvailableShort}</span>;
                        break;
                      case 'selected':
                        btnClass +=
                          'bg-[#10B981] text-white ring-1 ring-inset ring-[#059669] hover:bg-[#059669] cursor-pointer';
                        content = (
                          <>
                            <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{copy.statusSelectedShort}</span>
                          </>
                        );
                        break;
                      case 'rest_day':
                        btnClass += 'bg-[#FCE7F3] text-[#9D174D]/80 cursor-not-allowed';
                        content = <CalendarOff className="h-3 w-3 shrink-0" aria-hidden="true" />;
                        break;
                      case 'unverified':
                        btnClass += 'bg-slate-100 text-slate-300 cursor-not-allowed';
                        content = <Ban className="h-3 w-3 shrink-0" aria-hidden="true" />;
                        break;
                      case 'trial':
                      case 'booked':
                      case 'pending':
                        // Exact proportional overlay block renders visibly on top (Layer 2)
                        btnClass += 'bg-[#F8FAFC] text-transparent cursor-not-allowed';
                        break;
                      default:
                        btnClass += 'bg-[#F3F5F0] text-[#9AA896] cursor-not-allowed';
                        content = <span className="text-[10px] font-semibold">–</span>;
                        break;
                    }

                    return (
                      <button
                        key={startMin}
                        type="button"
                        disabled={!cell.selectable}
                        aria-pressed={cell.status === 'selected'}
                        aria-label={`${readable} — ${statusAria}`}
                        title={`${readable} · ${statusAria}`}
                        data-testid={`trial-slot-${day.dayKey}-${rowStartHHMM.replace(':', '')}`}
                        data-slot-status={cell.status}
                        onClick={() => {
                          if (cell.selectable) {
                            onToggleSlot(cell.slotId, readable);
                          }
                        }}
                        className={btnClass}
                      >
                        {content}
                      </button>
                    );
                  })}

                  {/* Layer 2: Exact proportional anonymized event blocks */}
                  {(() => {
                    const sortedBlocks = [...dayBlocks].sort((a, b) => a.startMinutes - b.startMinutes);
                    const laneEndMinutes: number[] = [];
                    const placed = sortedBlocks.map((block) => {
                      let lane = laneEndMinutes.findIndex((endMin) => endMin <= block.startMinutes);
                      if (lane === -1) {
                        lane = laneEndMinutes.length;
                        laneEndMinutes.push(block.endMinutes);
                      } else {
                        laneEndMinutes[lane] = block.endMinutes;
                      }
                      return { block, lane };
                    });

                    return placed.map(({ block, lane }, idx) => {
                      const overlappingCount = placed.filter(
                        (other) =>
                          other.block.startMinutes < block.endMinutes &&
                          other.block.endMinutes > block.startMinutes
                      ).length;
                      const maxLaneInCluster = Math.max(
                        1,
                        ...placed
                          .filter(
                            (other) =>
                              other.block.startMinutes < block.endMinutes &&
                              other.block.endMinutes > block.startMinutes
                          )
                          .map((other) => other.lane + 1)
                      );
                      const laneCount = overlappingCount > 1 ? maxLaneInCluster : 1;
                      const topPx = Math.max(0, block.startMinutes - startHour * 60);
                      const durationMin = Math.max(15, block.endMinutes - block.startMinutes);
                      const heightPx = Math.min(timelineTotalHeightPx - topPx, Math.max(22, durationMin));
                      const containerClass = getBusyBlockContainerClass(block);
                      const iconNode = getBusyBlockIcon(block);
                      const timeText = block.isAllDay
                        ? copy.allDayShort
                        : `${block.startHHMM}–${block.endHHMM}`;
                      const leftPct = (lane / laneCount) * 100;
                      const widthPct = 100 / laneCount;

                      // Sub-label: show "Online" on line 2 for tall Online blocks (compact 30m shows Video icon + time without clipping);
                      // show exact safe place name for Offline blocks!
                      const secondaryText = block.isFixedWeeklyLock
                        ? undefined
                        : block.isOnline
                          ? heightPx >= 38
                            ? copy.onlineShort
                            : undefined
                          : block.locationLabel;

                      const isTall = heightPx >= 38 && Boolean(secondaryText);
                      const isTallFixedLock = Boolean(block.isFixedWeeklyLock && heightPx >= 90);

                      return (
                        <div
                          key={`${block.isoDate}-${block.startHHMM}-${block.endHHMM}-${block.status}-${idx}`}
                          data-testid={`busy-block-${day.dayKey}-${block.startHHMM.replace(':', '')}`}
                          data-block-status={block.status}
                          data-block-online={block.isOnline ? 'true' : 'false'}
                          data-block-color-id={block.googleColorId ?? ''}
                          aria-hidden="true"
                          style={{
                            top: `${topPx}px`,
                            height: `${heightPx}px`,
                            left: `calc(${leftPct}% + 2px)`,
                            width: `calc(${widthPct}% - 4px)`,
                          }}
                          className={`pointer-events-none absolute z-10 flex overflow-hidden rounded-md border px-1 leading-tight tabular-nums ${
                            isTallFixedLock
                              ? 'flex-col items-center justify-start pt-2 text-[9px] font-bold'
                              : isTall
                                ? 'flex-col items-center justify-center gap-0.5 text-[9px] font-bold'
                                : 'items-center justify-center gap-0.5 text-[8.5px] font-bold'
                          } ${containerClass}`}
                        >
                          <div className="flex max-w-full items-center justify-center gap-0.5">
                            {iconNode}
                            <span className="truncate">{timeText}</span>
                          </div>
                          {secondaryText && (
                            <div className="max-w-full truncate text-[8px] font-extrabold opacity-95">
                              {secondaryText}
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                  {/* Layer 2B: Full-duration Green overlay blocks for selected trial slots (e.g. 90m = 08:00–09:30) */}
                  {cells
                    .filter((c) => c.dayKey === day.dayKey && c.selectable && selectedSet.has(c.slotId))
                    .map((selectedCell) => {
                      const topPx = Math.max(0, selectedCell.startMinutes - startHour * 60);
                      const heightPx = Math.min(
                        timelineTotalHeightPx - topPx,
                        Math.max(30, selectedCell.durationMinutes)
                      );
                      return (
                        <div
                          key={`selected-span-${selectedCell.slotId}`}
                          data-testid={`selected-span-${day.dayKey}-${selectedCell.startHHMM.replace(':', '')}`}
                          data-duration-minutes={selectedCell.durationMinutes}
                          aria-hidden="true"
                          style={{
                            top: `${topPx}px`,
                            height: `${heightPx}px`,
                            left: '2px',
                            width: 'calc(100% - 4px)',
                          }}
                          className="pointer-events-none absolute z-[15] flex flex-col items-center justify-center gap-0.5 rounded-md border-2 border-[#047857] bg-[#10B981] px-1 text-center text-[9.5px] font-extrabold text-white shadow-sm tabular-nums"
                        >
                          <div className="flex items-center justify-center gap-0.5">
                            <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>
                              {selectedCell.startHHMM}–{selectedCell.endHHMM}
                            </span>
                          </div>
                          <div className="text-[8.5px] font-bold opacity-95">
                            {selectedCell.durationMinutes} {copy.minuteUnit}
                          </div>
                        </div>
                      );
                    })}
                </div>
              );
            })}
            {weekDays.length === 0 &&
              (['sun', 'mon', 'tue', 'wed', 'thu', 'fri'] as const).map((dayKey) => (
                <div
                  key={`skel-${dayKey}`}
                  className="relative min-w-[82px] flex-1 border-r border-[#7CA678]/15 last:border-r-0"
                  style={{ height: `${timelineTotalHeightPx}px` }}
                >
                  {stepRows.map((startMin, idx) => (
                    <div
                      key={startMin}
                      className={`box-border flex h-[30px] items-center justify-center border-b px-1.5 ${
                        startMin % 60 === 0 ? 'border-[#7CA678]/15' : 'border-slate-100'
                      }`}
                    >
                      {idx % 3 === 0 && (
                        <div className="h-2.5 w-3/4 animate-pulse rounded bg-[#EBF1E8]" />
                      )}
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Selected Slots Summary */}
      <div className="mt-3 rounded-xl border border-[#7CA678]/25 bg-white px-3 py-2 text-xs">
        <div className="font-bold text-[#2F462C]">
          {copy.selectedCountLabel}: {selectedCells.length}
        </div>
        {selectedCells.length === 0 ? (
          <p className="mt-0.5 text-[11px] text-[#5B6F56]">{copy.noneSelectedHint}</p>
        ) : (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {selectedCells.map((item) => (
              <button
                key={item.slotId}
                type="button"
                onClick={() => onToggleSlot(item.slotId, item.label)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#059669] cursor-pointer"
              >
                <span>{item.label}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tutor Travel-Time Proposal Box (Offline) */}
      {isOfflinePreferred && baselineCommuteMins !== null && (
        <div
          data-testid="tutor-commute-proposal-box"
          className={`mt-2.5 rounded-xl border p-3 text-xs ${
            commuteProposals.some((p) => p.hasConflict)
              ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#78350F]'
              : 'border-[#7CA678]/35 bg-[#F2F9F0] text-[#264225]'
          }`}
        >
          <div className="flex items-center gap-1.5 font-display font-bold">
            <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.commuteBoxTitle}</span>
          </div>
          {commuteProposals.length === 0 ? (
            <p className="mt-1 text-[11px] leading-relaxed">
              {copy.commuteBaselineNote(parentAreaLabel.trim(), baselineCommuteMins)}
            </p>
          ) : (
            <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed">
              {commuteProposals.map((prop) => (
                <li key={`${prop.isoDate}-${prop.slotStartHHMM}`} className="font-medium">
                  {prop.adjacentDirection === 'baseline'
                    ? copy.commuteBaselineNote(prop.parentAreaLabel, prop.travelMinutes)
                    : prop.hasConflict
                      ? copy.commuteAdjacentConflict(
                          prop.parentAreaLabel,
                          prop.adjacentAreaLabel ?? '',
                          prop.adjacentTimeRange ?? '',
                          prop.travelMinutes,
                          prop.gapMinutes ?? 0,
                          prop.suggestedStartHHMM && prop.suggestedEndHHMM
                            ? `${prop.suggestedStartHHMM}–${prop.suggestedEndHHMM}`
                            : undefined
                        )
                      : copy.commuteAdjacentSafe(
                          prop.parentAreaLabel,
                          prop.adjacentAreaLabel ?? '',
                          prop.adjacentTimeRange ?? '',
                          prop.travelMinutes,
                          prop.gapMinutes ?? 0,
                          `${prop.slotStartHHMM}–${prop.slotEndHHMM}`
                        )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      </div>
    </section>
  );
};
