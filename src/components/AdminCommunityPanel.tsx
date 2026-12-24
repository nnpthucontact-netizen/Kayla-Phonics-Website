import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Coffee,
  Fish,
  Loader2,
  Plus,
  Search,
  Sprout,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CAFE_DRINK_OPTIONS,
  CafeDrinkType,
  getCafeDrinkMeta,
} from '../data/cafeLoungeConfig';
import { searchInternationalSchools } from '../data/internationalSchools';
import {
  classifyRadishByLevels,
  FEEDBACK_LEVEL_OPTIONS,
  getRadishMeta,
  RadishType,
} from '../data/radishFeedbackConfig';
import {
  getStudentFishMeta,
  STUDENT_FISH_SPECIES,
  STUDENT_PROGRAM_LABELS,
  StudentFishSpeciesId,
  StudentProgramKey,
} from '../data/studentFishConfig';
import {
  CafePartnerRecord,
  deleteAdminFeedback,
  deleteCafePartner,
  deleteStudentFish,
  fetchAdminFeedbacks,
  fetchCafePartners,
  fetchStudentFishes,
  RadishFeedbackRecord,
  StudentFishRecord,
  submitCafePartner,
  submitRadishFeedback,
  submitStudentFish,
  updateAdminFeedback,
  uploadFeedbackMedia,
} from '../utils/enrollment';
import { CafeDrinkCupSvg } from './CafeArtwork';
import { StudentFishSvg } from './StudentFishArtwork';

interface AdminCommunityPanelProps {
  authToken: string;
  initialSection?: 'cafe' | 'garden' | 'pond';
}

const PROGRAM_GROUPS = [
  'Oxford Phonics',
  'Read & Play · Oxford Reading Tree',
  'Great Writing',
  'Montessori',
  'Khác',
] as const;

export const AdminCommunityPanel: React.FC<AdminCommunityPanelProps> = ({
  authToken,
  initialSection = 'cafe',
}) => {
  const [section, setSection] = useState<'cafe' | 'garden' | 'pond'>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // --- Student Fish Pond Admin State (Kayla-only upload) ---
  const [students, setStudents] = useState<StudentFishRecord[]>([]);
  const [studentLoading, setStudentLoading] = useState(false);
  const [stuName, setStuName] = useState('');
  const [stuAge, setStuAge] = useState('');
  const [stuSchool, setStuSchool] = useState('');
  const [stuProgram, setStuProgram] = useState<StudentProgramKey>('oxford-phonics');
  const [stuLevel, setStuLevel] = useState('');
  const [stuStageName, setStuStageName] = useState('');
  const [stuStageIndex, setStuStageIndex] = useState('1');
  const [stuTotalStages, setStuTotalStages] = useState('3');
  const [stuTarget, setStuTarget] = useState('');
  const [stuLinkedFbId, setStuLinkedFbId] = useState('');
  const [stuPeriod, setStuPeriod] = useState('');
  const [stuSpecies, setStuSpecies] = useState<StudentFishSpeciesId>('clownfish');
  const [stuExperience, setStuExperience] = useState('');
  const [stuNote, setStuNote] = useState('');
  const [stuMsg, setStuMsg] = useState('');

  // --- Linked Café Tutors State ---
  const [partners, setPartners] = useState<CafePartnerRecord[]>([]);
  const [partnerLoading, setPartnerLoading] = useState(false);
  const [tutorName, setTutorName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [area, setArea] = useState('Thủ Đức · Online');
  const [zaloUrl, setZaloUrl] = useState('');
  const [kakaoUrl, setKakaoUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [bio, setBio] = useState('');
  const [drinkType, setDrinkType] = useState<CafeDrinkType>('matcha');
  const [partnerMsg, setPartnerMsg] = useState('');

  // --- Feedback Garden Admin State (Add + Moderate) ---
  const [feedbacks, setFeedbacks] = useState<RadishFeedbackRecord[]>([]);
  const [fbLoading, setFbLoading] = useState(false);
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('');
  const [parentName, setParentName] = useState('');
  const [schoolQuery, setSchoolQuery] = useState('');
  const [showSchoolSuggestions, setShowSchoolSuggestions] = useState(false);
  const [programGroup, setProgramGroup] = useState<(typeof PROGRAM_GROUPS)[number]>('Oxford Phonics');
  const [levelId, setLevelId] = useState('opw-1');
  const [quote, setQuote] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | undefined>(undefined);
  const [mediaKind, setMediaKind] = useState<'image' | 'video' | undefined>(undefined);
  const [fbMsg, setFbMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [dateDrafts, setDateDrafts] = useState<
    Record<string, { start: string; end: string; ongoing: boolean }>
  >({});

  const levelOptionsForGroup = useMemo(
    () => FEEDBACK_LEVEL_OPTIONS.filter((o) => o.group === programGroup),
    [programGroup]
  );

  useEffect(() => {
    if (levelOptionsForGroup.length > 0 && !levelOptionsForGroup.some((o) => o.id === levelId)) {
      setLevelId(levelOptionsForGroup[0].id);
    }
  }, [levelId, levelOptionsForGroup]);

  const schoolMatches = useMemo(
    () => searchInternationalSchools(schoolQuery, 'all').slice(0, 6),
    [schoolQuery]
  );

  const loadAll = useCallback(async () => {
    if (!authToken) return;
    setPartnerLoading(true);
    setFbLoading(true);
    setStudentLoading(true);
    try {
      const [pItems, fItems, sItems] = await Promise.all([
        fetchCafePartners(),
        fetchAdminFeedbacks(authToken),
        fetchStudentFishes(),
      ]);
      setPartners(pItems);
      setFeedbacks(fItems);
      setStudents(sItems);
      const drafts: Record<string, { start: string; end: string; ongoing: boolean }> = {};
      fItems.forEach((f) => {
        drafts[f.id] = {
          start: f.studyStartDate || '',
          end: f.studyEndDate || '',
          ongoing: Boolean(f.isOngoing),
        };
      });
      setDateDrafts(drafts);
    } catch {
      // Quiet
    } finally {
      setPartnerLoading(false);
      setFbLoading(false);
      setStudentLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim() || stuNote.trim().length < 4) {
      setStuMsg('Nhập tên học viên và nhận xét của cô Kayla.');
      return;
    }
    try {
      const created = await submitStudentFish(
        {
          studentName: stuName.trim(),
          age: stuAge.trim() || undefined,
          schoolName: stuSchool.trim() || undefined,
          program: stuProgram,
          currentLevel: stuLevel.trim() || undefined,
          stageName: stuStageName.trim() || undefined,
          stageIndex: stuStageIndex ? Number(stuStageIndex) : undefined,
          totalStages: stuTotalStages ? Number(stuTotalStages) : undefined,
          targetCompletion: stuTarget.trim() || undefined,
          studyPeriod: stuPeriod.trim() || undefined,
          fishSpecies: stuSpecies,
          experienceHighlight: stuExperience.trim() || undefined,
          kaylaNote: stuNote.trim(),
          linkedFeedbackId: stuLinkedFbId || undefined,
        },
        authToken
      );
      setStudents((prev) => [created, ...prev]);
      setStuName('');
      setStuAge('');
      setStuSchool('');
      setStuLevel('');
      setStuStageName('');
      setStuTarget('');
      setStuLinkedFbId('');
      setStuPeriod('');
      setStuExperience('');
      setStuNote('');
      setStuMsg('Đã thả bạn cá học viên mới vào Hồ Cá!');
    } catch (err) {
      setStuMsg(err instanceof Error ? err.message : 'Không thể lưu học viên.');
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      await deleteStudentFish(id, authToken);
      setStudents((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setStuMsg('Không thể gỡ học viên.');
    }
  };

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tutorName.trim().length < 2 || specialty.trim().length < 2) {
      setPartnerMsg('Nhập tên gia sư và chuyên môn.');
      return;
    }
    try {
      const created = await submitCafePartner(
        {
          tutorName: tutorName.trim(),
          specialty: specialty.trim(),
          area: area.trim() || 'TP.HCM · Online',
          bio: bio.trim() || specialty.trim(),
          linkUrl: linkUrl.trim(),
          zaloUrl: zaloUrl.trim() || undefined,
          kakaoUrl: kakaoUrl.trim() || undefined,
          drinkType,
        },
        authToken
      );
      setPartners((prev) => [...prev, created]);
      setTutorName('');
      setSpecialty('');
      setZaloUrl('');
      setKakaoUrl('');
      setLinkUrl('');
      setBio('');
      setPartnerMsg('Đã thêm bàn gia sư mới lên Tiệm Cafe.');
    } catch (err) {
      setPartnerMsg(err instanceof Error ? err.message : 'Không thể thêm gia sư.');
    }
  };

  const handleDeletePartner = async (id: string) => {
    try {
      await deleteCafePartner(id, authToken);
      setPartners((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setPartnerMsg('Không thể gỡ bàn gia sư.');
    }
  };

  const handleUploadMedia = async (file: File) => {
    setUploading(true);
    setFbMsg('');
    try {
      const res = await uploadFeedbackMedia(file);
      setMediaUrl(res.url);
      setMediaKind(res.kind);
    } catch {
      setFbMsg('Tải ảnh/video thất bại (tối đa 18MB).');
    } finally {
      setUploading(false);
    }
  };

  const handleAddFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim() || !childAge.trim() || quote.trim().length < 6) {
      setFbMsg('Nhập tên bé, tuổi và nội dung cảm nhận.');
      return;
    }
    const chosenOpt = FEEDBACK_LEVEL_OPTIONS.find((o) => o.id === levelId);
    const radishType = classifyRadishByLevels([levelId]);
    try {
      const created = await submitRadishFeedback({
        cropType: 'tulip',
        radishType,
        childName: childName.trim(),
        childAge: childAge.trim(),
        childContext: [childName.trim(), childAge.trim(), schoolQuery.trim()].filter(Boolean).join(' · '),
        parent: parentName.trim(),
        schoolName: schoolQuery.trim() || undefined,
        levels: chosenOpt ? [chosenOpt.label] : [],
        quote: quote.trim(),
        mediaUrl,
        mediaKind,
      });
      // Immediately approve when added by Admin
      const approved = await updateAdminFeedback(authToken, created.id, {
        status: 'approved',
        isOngoing: true,
      });
      setFeedbacks((prev) => [approved, ...prev]);
      setDateDrafts((prev) => ({
        ...prev,
        [approved.id]: { start: '', end: '', ongoing: true },
      }));
      setChildName('');
      setChildAge('');
      setParentName('');
      setSchoolQuery('');
      setQuote('');
      setMediaUrl(undefined);
      setMediaKind(undefined);
      setFbMsg('Đã thêm & hiển thị lên Vườn Củ Quả.');
    } catch {
      setFbMsg('Không thể thêm feedback.');
    }
  };

  const handleApproveOrSave = async (id: string, approve = false) => {
    const d = dateDrafts[id] ?? { start: '', end: '', ongoing: false };
    try {
      const updated = await updateAdminFeedback(authToken, id, {
        ...(approve ? { status: 'approved' as const } : {}),
        studyStartDate: d.start || undefined,
        studyEndDate: d.ongoing ? undefined : d.end || undefined,
        isOngoing: d.ongoing,
      });
      setFeedbacks((prev) => prev.map((f) => (f.id === id ? updated : f)));
      setFbMsg('Đã lưu cập nhật.');
    } catch {
      setFbMsg('Lưu thất bại.');
    }
  };

  const handleDeleteFb = async (id: string) => {
    try {
      await deleteAdminFeedback(authToken, id);
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    } catch {
      setFbMsg('Xóa thất bại.');
    }
  };

  const inputCls =
    'min-h-[34px] w-full rounded-lg border border-[#7CA678]/35 bg-white px-2.5 text-[11px] text-[#2F3E2B] outline-none focus:border-[#4E7B48]';

  return (
    <div className="space-y-2.5 rounded-xl border border-[#7CA678]/30 bg-[#FAFDF8] p-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-bold text-[#2F462C]">
          Bảng điều khiển của cô Kayla (chỉ Admin thấy)
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#7CA678]/25 bg-white p-0.5">
        <button
          type="button"
          onClick={() => setSection('cafe')}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[10.5px] font-bold cursor-pointer ${
            section === 'cafe' ? 'bg-[#5B8759] text-white' : 'text-[#4E5F4A]'
          }`}
        >
          <Coffee className="h-3 w-3 shrink-0" />
          <span className="truncate">Gia sư · Cafe ({partners.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('pond')}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[10.5px] font-bold cursor-pointer ${
            section === 'pond' ? 'bg-[#3B82A6] text-white' : 'text-[#4E5F4A]'
          }`}
        >
          <Fish className="h-3 w-3 shrink-0" />
          <span className="truncate">Hồ cá ({students.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('garden')}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[10.5px] font-bold cursor-pointer ${
            section === 'garden' ? 'bg-[#5B8759] text-white' : 'text-[#4E5F4A]'
          }`}
        >
          <Sprout className="h-3 w-3 shrink-0" />
          <span className="truncate">Vườn Feedback ({feedbacks.length})</span>
        </button>
      </div>

      {section === 'pond' ? (
        <div className="space-y-2.5">
          <form onSubmit={handleAddStudent} className="space-y-2 rounded-lg border border-[#7BBBD4]/35 bg-white p-2.5">
            <div className="text-[11px] font-bold text-[#25607D]">
              Thả cá học viên mới (chỉ mình cô Kayla thấy)
            </div>
            <div className="grid grid-cols-4 gap-1">
              {STUDENT_FISH_SPECIES.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setStuSpecies(sp.id)}
                  title={sp.label.vi}
                  className={`flex flex-col items-center rounded-md border p-1 cursor-pointer ${
                    stuSpecies === sp.id ? 'border-[#3B82A6] bg-[#EDF7FB]' : 'border-[#E2EBF0]'
                  }`}
                >
                  <StudentFishSvg species={sp.id} size={28} />
                  <span className="mt-0.5 text-[8.5px] font-semibold text-[#3B5968] truncate max-w-full">
                    {sp.label.vi.replace('Cá ', '')}
                  </span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <input value={stuName} onChange={(e) => setStuName(e.target.value)} placeholder="Tên học viên *" className={inputCls} />
              <input value={stuAge} onChange={(e) => setStuAge(e.target.value)} placeholder="Tuổi (vd: 5)" className={inputCls} />
              <select
                value={stuProgram}
                onChange={(e) => setStuProgram(e.target.value as StudentProgramKey)}
                aria-label="Chương trình học"
                className={inputCls}
              >
                {(Object.keys(STUDENT_PROGRAM_LABELS) as StudentProgramKey[]).map((k) => (
                  <option key={k} value={k}>
                    {STUDENT_PROGRAM_LABELS[k].vi}
                  </option>
                ))}
              </select>
              <input value={stuPeriod} onChange={(e) => setStuPeriod(e.target.value)} placeholder="Thời gian (vd: 03–08/2026)" className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <input value={stuLevel} onChange={(e) => setStuLevel(e.target.value)} placeholder="Level hiện tại (vd: OPW 1 → 2)" className={inputCls} />
              <div className="flex gap-1">
                <select value={stuStageIndex} onChange={(e) => setStuStageIndex(e.target.value)} aria-label="Giai đoạn hiện tại" className={inputCls}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>GĐ {n}</option>
                  ))}
                </select>
                <select value={stuTotalStages} onChange={(e) => setStuTotalStages(e.target.value)} aria-label="Tổng số giai đoạn" className={inputCls}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>/ {n} GĐ</option>
                  ))}
                </select>
              </div>
            </div>
            <input value={stuStageName} onChange={(e) => setStuStageName(e.target.value)} placeholder="Mục tiêu giai đoạn (vd: Ghép vần CVC & nguyên âm ngắn)" className={inputCls} />
            <input value={stuTarget} onChange={(e) => setStuTarget(e.target.value)} placeholder="Dự kiến hoàn thành (vd: GĐ 1: 06/2026 · Trọn bộ: 2027)" className={inputCls} />
            <input value={stuSchool} onChange={(e) => setStuSchool(e.target.value)} placeholder="Trường học (tùy chọn)" className={inputCls} />
            <select
              value={stuLinkedFbId}
              onChange={(e) => setStuLinkedFbId(e.target.value)}
              aria-label="Liên kết feedback phụ huynh"
              className={inputCls}
            >
              <option value="">Liên kết Feedback phụ huynh (tự khớp tên bé nếu bỏ trống)</option>
              {feedbacks.map((fb) => (
                <option key={fb.id} value={fb.id}>
                  {fb.childName || fb.parent} — {(fb.levels || []).join(', ') || fb.quote.slice(0, 28)}
                </option>
              ))}
            </select>
            <input value={stuExperience} onChange={(e) => setStuExperience(e.target.value)} placeholder="Trải nghiệm / điểm nổi bật của bé (tùy chọn)" className={inputCls} />
            <textarea
              value={stuNote}
              onChange={(e) => setStuNote(e.target.value)}
              rows={2}
              placeholder="Nhận xét của cô Kayla về quá trình học của bé *"
              className="w-full rounded-lg border border-[#7BBBD4]/40 bg-white p-2 text-[11px]"
            />
            <button type="submit" className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#3B82A6] py-1.5 text-[11px] font-bold text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm học viên vào Hồ Cá</span>
            </button>
            {stuMsg && <p className="text-[10.5px] font-semibold text-[#25607D]">{stuMsg}</p>}
          </form>

          {studentLoading ? (
            <Loader2 className="mx-auto h-4 w-4 animate-spin text-[#3B82A6]" />
          ) : (
            <div className="max-h-48 space-y-1.5 overflow-y-auto">
              {students.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 rounded-lg border border-[#7BBBD4]/25 bg-white px-2 py-1.5 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <StudentFishSvg species={s.fishSpecies} size={28} />
                    <div className="min-w-0">
                      <div className="font-bold text-[#2F3E2B] truncate">
                        {s.studentName} · <span className="font-semibold text-[#3B82A6]">{getStudentFishMeta(s.fishSpecies).label.vi}</span>
                      </div>
                      <div className="text-[10px] text-[#5D6E59] truncate">
                        {STUDENT_PROGRAM_LABELS[s.program]?.vi ?? s.program}
                        {s.studyPeriod ? ` · ${s.studyPeriod}` : ''}
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={() => void handleDeleteStudent(s.id)} className="text-[#B44A3C] p-1 cursor-pointer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : section === 'cafe' ? (
        <div className="space-y-2.5">
          <form onSubmit={handleAddPartner} className="space-y-2 rounded-lg border border-[#7CA678]/20 bg-white p-2.5">
            <div className="text-[11px] font-bold text-[#3E4C3B]">Thêm bàn gia sư liên kết</div>
            <div className="grid grid-cols-7 gap-1">
              {CAFE_DRINK_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDrinkType(opt.id)}
                  className={`flex flex-col items-center rounded-md border p-1 cursor-pointer ${
                    drinkType === opt.id ? 'border-[#5B8759] bg-[#F2F7EE]' : 'border-[#E3D9CA]'
                  }`}
                >
                  <CafeDrinkCupSvg drinkType={opt.id} size={24} />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <input value={tutorName} onChange={(e) => setTutorName(e.target.value)} placeholder="Tên gia sư *" className={inputCls} />
              <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="Chuyên môn *" className={inputCls} />
              <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Khu vực dạy" className={inputCls} />
              <input value={zaloUrl} onChange={(e) => setZaloUrl(e.target.value)} placeholder="Zalo link / SĐT" className={inputCls} />
              <input value={kakaoUrl} onChange={(e) => setKakaoUrl(e.target.value)} placeholder="KakaoTalk ID / link" className={inputCls} />
              <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="Website / FB (tùy chọn)" className={inputCls} />
            </div>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={2} placeholder="Giới thiệu ngắn..." className="w-full rounded-lg border border-[#7CA678]/35 bg-white p-2 text-[11px]" />
            <button type="submit" className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#5B8759] py-1.5 text-[11px] font-bold text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm gia sư liên kết</span>
            </button>
            {partnerMsg && <p className="text-[10.5px] font-semibold text-[#4E7B48]">{partnerMsg}</p>}
          </form>

          {partnerLoading ? (
            <Loader2 className="mx-auto h-4 w-4 animate-spin text-[#5B8759]" />
          ) : (
            <div className="max-h-40 space-y-1.5 overflow-y-auto">
              {partners.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg border border-[#7CA678]/20 bg-white px-2 py-1.5 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <CafeDrinkCupSvg drinkType={getCafeDrinkMeta(p.drinkType).id} size={22} />
                    <div className="min-w-0">
                      <div className="font-bold text-[#2F3E2B] truncate">{p.tutorName}</div>
                      <div className="text-[10px] text-[#5D6E59] truncate">{p.specialty}</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => void handleDeletePartner(p.id)} className="text-[#B44A3C] p-1 cursor-pointer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Streamlined Add Feedback Form: single school search bar + 2 cascading dropdowns + clean placeholder */}
          <form onSubmit={handleAddFeedback} className="space-y-2 rounded-lg border border-[#7CA678]/20 bg-white p-2.5">
            <div className="text-[11px] font-bold text-[#3E4C3B]">Thêm cảm nhận mới</div>
            <div className="grid grid-cols-3 gap-1.5">
              <input value={childName} onChange={(e) => setChildName(e.target.value)} placeholder="Tên bé *" className={inputCls} />
              <input value={childAge} onChange={(e) => setChildAge(e.target.value)} placeholder="Tuổi *" className={inputCls} />
              <input value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="Tên PH (tùy chọn)" className={inputCls} />
            </div>

            {/* Single clean school search bar — NO district pills! */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-2.5 h-3 w-3 text-[#6B7E67]" />
              <input
                value={schoolQuery}
                onFocus={() => setShowSchoolSuggestions(true)}
                onBlur={() => window.setTimeout(() => setShowSchoolSuggestions(false), 150)}
                onChange={(e) => {
                  setSchoolQuery(e.target.value);
                  setShowSchoolSuggestions(true);
                }}
                placeholder="Tìm hoặc nhập tên trường của bé..."
                className="min-h-[34px] w-full rounded-lg border border-[#7CA678]/35 bg-white pl-7 pr-2.5 text-[11px] text-[#2F3E2B] outline-none focus:border-[#4E7B48]"
              />
              {showSchoolSuggestions && schoolQuery.trim().length > 0 && schoolMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-9 z-20 rounded-lg border border-[#7CA678]/35 bg-white shadow-md">
                  {schoolMatches.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onMouseDown={() => {
                        setSchoolQuery(s.name);
                        setShowSchoolSuggestions(false);
                      }}
                      className="block w-full px-2.5 py-1.5 text-left text-[11px] hover:bg-[#F2F7EE] cursor-pointer"
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Two clean cascading dropdowns instead of 30+ buttons! */}
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={programGroup}
                onChange={(e) => setProgramGroup(e.target.value as (typeof PROGRAM_GROUPS)[number])}
                aria-label="Chương trình học"
                className={inputCls}
              >
                {PROGRAM_GROUPS.map((grp) => (
                  <option key={grp} value={grp}>
                    {grp}
                  </option>
                ))}
              </select>
              <select
                value={levelId}
                onChange={(e) => setLevelId(e.target.value)}
                aria-label="Cấp độ / Level"
                className={inputCls}
              >
                {levelOptionsForGroup.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              rows={3}
              placeholder="Chia sẻ cảm xúc của bé khi học, trò chơi hoặc cuốn sách bé yêu thích..."
              className="w-full rounded-lg border border-[#7CA678]/35 bg-white p-2 text-[11px] outline-none focus:border-[#4E7B48]"
            />

            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadMedia(file);
                }}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#7CA678]/35 bg-[#F4F8F0] px-2.5 py-1 text-[10.5px] font-bold text-[#3E4C3B] cursor-pointer"
              >
                <Upload className="h-3 w-3" />
                <span>{uploading ? 'Đang tải...' : mediaUrl ? 'Đã đính kèm' : 'Ảnh / Video'}</span>
              </button>
              <button type="submit" className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#5B8759] py-1.5 text-[11px] font-bold text-white cursor-pointer">
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm & Đăng lên vườn</span>
              </button>
            </div>
            {fbMsg && <p className="text-[10.5px] font-semibold text-[#4E7B48]">{fbMsg}</p>}
          </form>

          {/* Pending / Published list */}
          {fbLoading ? (
            <Loader2 className="mx-auto h-4 w-4 animate-spin text-[#5B8759]" />
          ) : (
            <div className="max-h-56 space-y-2 overflow-y-auto">
              {feedbacks.map((f) => {
                const draft = dateDrafts[f.id] ?? { start: '', end: '', ongoing: false };
                const meta = getRadishMeta((f.radishType as RadishType) || 'mint_radish');
                return (
                  <div key={f.id} className="space-y-1.5 rounded-lg border border-[#7CA678]/25 bg-white p-2 text-[10.5px]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-[#2F3E2B]">{f.childName || f.parent}</span>{' '}
                        <span className="text-[#6B7B67]">({meta.programVi})</span>
                        <span className={`ml-1.5 rounded px-1 py-0.5 text-[9px] font-bold ${f.status === 'pending' ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#DCFCE7] text-[#166534]'}`}>
                          {f.status === 'pending' ? 'Chờ duyệt' : 'Đã đăng'}
                        </span>
                      </div>
                      <button type="button" onClick={() => void handleDeleteFb(f.id)} className="text-[#B44A3C] p-0.5 cursor-pointer">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="line-clamp-2 text-[#4E5C4A]">{f.quote}</p>
                    <div className="flex flex-wrap items-center gap-1">
                      <input
                        type="date"
                        value={draft.start}
                        onChange={(e) =>
                          setDateDrafts((prev) => ({
                            ...prev,
                            [f.id]: { ...draft, start: e.target.value },
                          }))
                        }
                        className="rounded border border-[#D4DFCE] px-1 py-0.5 text-[10px]"
                      />
                      {!draft.ongoing && (
                        <input
                          type="date"
                          value={draft.end}
                          onChange={(e) =>
                            setDateDrafts((prev) => ({
                              ...prev,
                              [f.id]: { ...draft, end: e.target.value },
                            }))
                          }
                          className="rounded border border-[#D4DFCE] px-1 py-0.5 text-[10px]"
                        />
                      )}
                      <label className="inline-flex items-center gap-1 text-[10px]">
                        <input
                          type="checkbox"
                          checked={draft.ongoing}
                          onChange={(e) =>
                            setDateDrafts((prev) => ({
                              ...prev,
                              [f.id]: { ...draft, ongoing: e.target.checked },
                            }))
                          }
                        />
                        Đang học
                      </label>
                      <button
                        type="button"
                        onClick={() => void handleApproveOrSave(f.id, f.status === 'pending')}
                        className="ml-auto inline-flex items-center gap-0.5 rounded bg-[#5B8759] px-2 py-0.5 text-[10px] font-bold text-white cursor-pointer"
                      >
                        <Check className="h-2.5 w-2.5" />
                        <span>{f.status === 'pending' ? 'Duyệt' : 'Lưu'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
