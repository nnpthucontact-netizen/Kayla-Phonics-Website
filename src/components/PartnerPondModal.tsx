import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Fish,
  MapPin,
  Plus,
  Sparkles,
  Waves,
} from 'lucide-react';
import { LangCode, PartnerFishProfile, TOWN_TRANSLATIONS } from '../data/translations';
import { fetchPartnerTutors, submitPartnerTutor } from '../utils/enrollment';
import { ContactChannelsBar } from './ContactChannelsBar';
import { LandmarkModalShell } from './LandmarkModalShell';
import { KaylaChibiAvatar } from './TownArtwork';

interface PartnerPondModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  initialFishId?: string;
  onBookConsultation?: () => void;
}

const FishBadgeSvg: React.FC<{ color: string; isWhale?: boolean }> = ({ color, isWhale }) => (
  <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="#E6F5FD" stroke="#A8D9F5" strokeWidth="1.5" />
    {isWhale ? (
      <>
        <ellipse cx="23" cy="27" rx="13" ry="8.5" fill={color} />
        <path d="M35 27 L42 22 L41 31 Z" fill={color} />
        <path d="M18 32 Q24 35 29 31" stroke="#F4F9FD" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M21 17 Q19 12 16 13 M21 17 Q23 11 26 13" stroke="#68BEF0" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="16" cy="25" r="1.7" fill="#FFFFFF" />
      </>
    ) : (
      <>
        <ellipse cx="22" cy="25" rx="11" ry="7.5" fill={color} />
        <path d="M32 25 L40 19 L40 31 Z" fill={color} />
        <path d="M20 18 L24 13 L26 19 Z" fill="#FFFDF8" opacity="0.85" />
        <path d="M21 18 Q23 25 21 32" stroke="#FFFDF8" strokeWidth="2.6" fill="none" opacity="0.9" />
        <circle cx="15.5" cy="23.5" r="1.6" fill="#2A3328" />
        <circle cx="15" cy="23" r="0.6" fill="#FFFFFF" />
      </>
    )}
  </svg>
);

export const PartnerPondModal: React.FC<PartnerPondModalProps> = ({
  open,
  onClose,
  lang,
  initialFishId,
  onBookConsultation,
}) => {
  const t = TOWN_TRANSLATIONS[lang].partnerPond;
  const common = TOWN_TRANSLATIONS[lang].common;

  const [partnerTutors, setPartnerTutors] = useState<PartnerFishProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string>(t.tutors[0].id);

  const [showAddForm, setShowAddForm] = useState(false);
  const [tutorName, setTutorName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [area, setArea] = useState('');
  const [bio, setBio] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  const loadPartners = useCallback(async () => {
    try {
      const items = await fetchPartnerTutors();
      setPartnerTutors(items);
    } catch {
      // Keep verified host profile accessible even if partner list fails
    }
  }, []);

  useEffect(() => {
    if (open) {
      void loadPartners();
    }
  }, [open, loadPartners]);

  const allTutors = [...t.tutors, ...partnerTutors];

  useEffect(() => {
    if (!open) return;
    if (initialFishId && allTutors.some((item) => item.id === initialFishId)) {
      setSelectedId(initialFishId);
    } else {
      setSelectedId(t.tutors[0].id);
    }
  }, [open, initialFishId, t.tutors, allTutors.length]);

  const activeTutor = allTutors.find((item) => item.id === selectedId) ?? allTutors[0];

  const handleAddTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tutorName.trim().length < 2 || specialty.trim().length < 2) {
      setSubmitError(true);
      return;
    }
    setSubmitting(true);
    setSubmitError(false);
    try {
      const created = await submitPartnerTutor({
        tutorName,
        specialty,
        area,
        bio,
        linkUrl,
      });
      setPartnerTutors((prev) => [...prev, created]);
      setSelectedId(created.id);
      setTutorName('');
      setSpecialty('');
      setArea('');
      setBio('');
      setLinkUrl('');
      setShowAddForm(false);
    } catch {
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LandmarkModalShell
      open={open}
      onClose={onClose}
      title={t.title}
      subtitle={t.subtitle}
      closeLabel={common.close}
      backToOverviewLabel={common.backToOverview}
      accentBg="bg-[#E5F4FB]"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-5">
        {/* Verified Lead Tutor Profile Card (Kayla) */}
        <div className="rounded-3xl border border-[#A8D9F5] bg-[#F5FBFE] p-5 shadow-xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="shrink-0 overflow-hidden rounded-2xl border-2 border-[#7D4C8C]/45 shadow-xs">
                <KaylaChibiAvatar
                  className="h-20 w-20 sm:h-24 sm:w-24"
                  alt={t.tutors[0].tutorName}
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#B9DEF2] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#2884D4]">
                  <Fish className="h-3 w-3" aria-hidden="true" />
                  <span>{t.tutors[0].speciesName}</span>
                </span>
                <h3 className="mt-1.5 font-display text-lg font-bold text-[#2B4152] sm:text-xl">
                  {t.tutors[0].tutorName}
                </h3>
                <p className="text-xs font-semibold text-[#3C6E96]">{t.tutors[0].specialty}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#5A7587]">
                  <MapPin className="h-3.5 w-3.5 text-[#2884D4]" aria-hidden="true" />
                  <span>{t.tutors[0].area}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="flex flex-wrap gap-2">
                {onBookConsultation && (
                  <button
                    type="button"
                    onClick={onBookConsultation}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#C66B5B] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#AE5849] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66B5B] cursor-pointer"
                  >
                    <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.bookConsultBtn}</span>
                  </button>
                )}
                <a
                  href={t.tutors[0].linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2884D4] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#1E6FB8]"
                >
                  <span>{t.visitProfileBtn}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <ContactChannelsBar lang={lang} variant="compact" popoverPosition="bottom" />
            </div>
          </div>

          <p className="mt-3.5 rounded-2xl border border-[#D4ECFA] bg-white px-4 py-3 text-sm leading-relaxed text-[#3F586B]">
            {t.tutors[0].bio}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#D4ECFA] bg-white p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#2884D4]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.teachingStyleLabel}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#3F586B]">
                {t.teachingStyleText}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D4ECFA] bg-white p-3.5">
              <div className="text-xs font-bold text-[#2884D4]">{t.highlightsTitle}</div>
              <ul className="mt-1.5 space-y-1 text-xs text-[#3F586B]">
                {t.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B8759]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Real Partner Referral Section */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#B9DEF2]/60 pt-4">
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#3C5B6E] sm:text-sm">
            <Waves className="h-4 w-4 text-[#2884D4]" aria-hidden="true" />
            <span>{t.introNote}</span>
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#2884D4] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#1E6FB8] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t.addTutorBtn}</span>
          </button>
        </div>

        {partnerTutors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#A8D9F5] bg-[#FAFDFE] p-5 text-center">
            <p className="font-display text-sm font-bold text-[#2F4454]">{t.emptyNetworkTitle}</p>
            <p className="mt-1 text-xs text-[#526F82]">{t.emptyNetworkDesc}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {allTutors.map((tutor) => {
              const isSelected = activeTutor?.id === tutor.id;
              return (
                <button
                  key={tutor.id}
                  type="button"
                  onClick={() => setSelectedId(tutor.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#2884D4] bg-[#EDF7FD] shadow-sm ring-2 ring-[#2884D4]/20'
                      : 'border-[#B9DEF2] bg-white hover:bg-[#F5FBFE]'
                  }`}
                >
                  {tutor.isHost ? (
                    <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#2884D4]/45 bg-white">
                      <KaylaChibiAvatar className="h-full w-full" alt={tutor.tutorName} />
                    </span>
                  ) : (
                    <FishBadgeSvg color={tutor.fishColor} />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#2C72A8]">
                      {tutor.speciesName}
                    </div>
                    <div className="truncate font-display text-sm font-bold text-[#2F4454]">
                      {tutor.tutorName}
                    </div>
                    <div className="truncate text-xs font-medium text-[#526F82]">
                      {tutor.specialty}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {partnerTutors.length > 0 && activeTutor && !activeTutor.isHost && (
          <div className="rounded-2xl border border-[#A8D9F5] bg-[#F5FBFE] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-base font-bold text-[#2B4152]">
                  {activeTutor.tutorName}
                </h4>
                <p className="text-xs font-semibold text-[#3C6E96]">
                  {activeTutor.specialty} · {activeTutor.area}
                </p>
              </div>
              <a
                href={activeTutor.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#2884D4] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1E6FB8]"
              >
                <span>{t.visitProfileBtn}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#3F586B]">{activeTutor.bio}</p>
          </div>
        )}

        {showAddForm && (
          <form
            onSubmit={handleAddTutor}
            className="space-y-3 rounded-2xl border border-[#A8D9F5] bg-white p-4 shadow-sm"
          >
            <div className="font-display text-base font-bold text-[#2F4454]">{t.addTutorTitle}</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3C5B6E]">
                  {t.tutorNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={tutorName}
                  onChange={(e) => {
                    setTutorName(e.target.value);
                    setSubmitError(false);
                  }}
                  placeholder={t.tutorNamePlaceholder}
                  className="w-full rounded-xl border border-[#B9DEF2] bg-[#F7FCFF] px-3 py-2 text-sm text-[#2F4454] outline-none focus:border-[#2884D4]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3C5B6E]">
                  {t.specialtyLabel}
                </label>
                <input
                  type="text"
                  required
                  value={specialty}
                  onChange={(e) => {
                    setSpecialty(e.target.value);
                    setSubmitError(false);
                  }}
                  placeholder={t.specialtyPlaceholder}
                  className="w-full rounded-xl border border-[#B9DEF2] bg-[#F7FCFF] px-3 py-2 text-sm text-[#2F4454] outline-none focus:border-[#2884D4]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3C5B6E]">
                  {t.areaLabel}
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder={t.areaPlaceholder}
                  className="w-full rounded-xl border border-[#B9DEF2] bg-[#F7FCFF] px-3 py-2 text-sm text-[#2F4454] outline-none focus:border-[#2884D4]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3C5B6E]">
                  {t.linkLabel}
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder={t.linkPlaceholder}
                  className="w-full rounded-xl border border-[#B9DEF2] bg-[#F7FCFF] px-3 py-2 text-sm text-[#2F4454] outline-none focus:border-[#2884D4]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#3C5B6E]">
                {t.bioLabel}
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t.bioPlaceholder}
                className="w-full rounded-xl border border-[#B9DEF2] bg-[#F7FCFF] px-3 py-2 text-sm text-[#2F4454] outline-none focus:border-[#2884D4]"
              />
            </div>

            {submitError && (
              <p role="alert" className="text-xs font-semibold text-[#C66B5B]">
                {t.submitErrorText}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-xl border border-[#B9DEF2] px-4 py-2 text-xs font-bold text-[#4A687A] hover:bg-[#F5FBFE] cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#2884D4] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E6FB8] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? t.savingTutorBtn : t.saveTutorBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </LandmarkModalShell>
  );
};
