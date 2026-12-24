import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  ImagePlus,
  Layers,
  PenTool,
  ShoppingBag,
  Sparkles,
  Target,
  X,
  ZoomIn,
} from 'lucide-react';
import type { BookLibraryUiBundle } from '../../data/bookLibraryUi';
import type { PlanId } from '../../data/translations';
import {
  BookLevel,
  BookLibraryCatalog,
  BookSeries,
  BookUnit,
  RoadmapStepNode,
  buildUnitLearningRoadmap,
  computeLevelStats,
  getLessonsForUnit,
  getLevelsForSeries,
  getUnitsForLevel,
  resolveBookCoverUrl,
} from '../../utils/bookLibrary';
import { isOxfordReadingTreeLevel, OxfordReadingTreeCover } from './OxfordReadingTreeCover';

interface BookDetailViewProps {
  catalog: BookLibraryCatalog;
  series: BookSeries;
  level: BookLevel;
  ui: BookLibraryUiBundle;
  onBackToLibrary: () => void;
  onSelectLevel: (levelId: string) => void;
  onBookConsultation: (planId: PlanId, goalSummary?: string) => void;
}

export const BookDetailView: React.FC<BookDetailViewProps> = ({
  catalog,
  series,
  level,
  ui,
  onBackToLibrary,
  onSelectLevel,
  onBookConsultation,
}) => {
  const siblingLevels = useMemo(
    () => getLevelsForSeries(catalog, series.id),
    [catalog, series.id]
  );
  const units = useMemo(
    () => getUnitsForLevel(catalog, level.id),
    [catalog, level.id]
  );
  const levelStats = useMemo(() => computeLevelStats(units), [units]);

  const detailScrollRef = useRef<HTMLDivElement | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string>(() => units[0]?.id ?? '');
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>('');
  const [coverFailed, setCoverFailed] = useState(false);
  const [companionFailed, setCompanionFailed] = useState(false);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  useEffect(() => {
    setCoverFailed(false);
    setCompanionFailed(false);
    setSelectedUnitId(units[0]?.id ?? '');
    setSelectedRoadmapId('');
    detailScrollRef.current?.scrollTo({ top: 0 });
  }, [level.id, units]);

  const selectedUnit: BookUnit | undefined =
    units.find((u) => u.id === selectedUnitId) ?? units[0];

  const explicitLessons = useMemo(
    () => (selectedUnit ? getLessonsForUnit(catalog, selectedUnit.id) : []),
    [catalog, selectedUnit]
  );

  const roadmapNodes = useMemo(() => {
    if (!selectedUnit) return [];
    return buildUnitLearningRoadmap(
      series,
      level,
      selectedUnit,
      explicitLessons,
      ui.roadmapLabels
    );
  }, [explicitLessons, level, selectedUnit, series, ui.roadmapLabels]);

  useEffect(() => {
    if (roadmapNodes.length > 0 && !roadmapNodes.some((n) => n.id === selectedRoadmapId)) {
      const firstLesson = roadmapNodes.find((n) => n.kind === 'lesson') ?? roadmapNodes[0];
      setSelectedRoadmapId(firstLesson.id);
    }
  }, [roadmapNodes, selectedRoadmapId]);

  const activeRoadmapNode: RoadmapStepNode | undefined =
    roadmapNodes.find((n) => n.id === selectedRoadmapId) ?? roadmapNodes[0];

  const resolvedCoverUrl = resolveBookCoverUrl(level, series);
  const showRealCover = Boolean(resolvedCoverUrl && !coverFailed);
  const showCompanionCover = Boolean(level.companion_cover_url && !companionFailed);
  const isOxfordPhonicsSet = series.id === 'series-oxford-phonics';

  const combinedSamplePages = useMemo(() => {
    const set = new Set<string>([
      ...(level.sample_pages ?? []),
      ...(selectedUnit?.sample_pages ?? []),
    ]);
    if (showCompanionCover && level.companion_cover_url) {
      set.delete(level.companion_cover_url);
    }
    return Array.from(set);
  }, [level.companion_cover_url, level.sample_pages, selectedUnit?.sample_pages, showCompanionCover]);

  const accentHex = level.accent_color_hex || series.accent_color_hex || '#4E7B4C';

  return (
    <div
      ref={detailScrollRef}
      className="flex-1 overflow-y-auto bg-[#FAF6ED]"
      data-testid="book-detail-view"
      data-level-id={level.id}
    >
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
        {/* Top Back Navigation & Series Level Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3D9C7] pb-4">
          <button
            type="button"
            onClick={onBackToLibrary}
            data-testid="back-to-book-library"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#7CA678]/55 bg-white px-4 py-2 text-xs font-bold text-[#2F3E2D] shadow-xs transition-colors hover:bg-[#EFF5EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer whitespace-nowrap sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 text-[#4E7B4C]" aria-hidden="true" />
            <span>{ui.backToLibrary}</span>
          </button>

          {siblingLevels.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" aria-label={ui.detail.seriesLevelSwitcher}>
              <span className="mr-1 text-xs font-semibold text-[#5A6D54]">
                {ui.detail.seriesLevelSwitcher}:
              </span>
              {siblingLevels.map((sib) => {
                const active = sib.id === level.id;
                return (
                  <button
                    key={sib.id}
                    type="button"
                    onClick={() => onSelectLevel(sib.id)}
                    aria-pressed={active}
                    data-testid={`detail-level-switch-${sib.id}`}
                    className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'text-white shadow-xs'
                        : 'border border-[#DDD2BE] bg-white text-[#465742] hover:bg-[#F3ECE0]'
                    }`}
                    style={{
                      backgroundColor: active ? sib.accent_color_hex || accentHex : undefined,
                    }}
                  >
                    {sib.level_code ? `Lv ${sib.level_code}` : sib.level_name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Two-Column Editorial Book Showcase */}
        <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* LEFT COLUMN: Large Real 2D Cover on Pedestal + Sample Pages + Biblio Metadata */}
          <div className="lg:col-span-5">
            <div
              className="flex flex-col items-center rounded-2xl border border-[#DFD5C3] p-6 shadow-xs"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #FAF4E8 75%, #F0E6D3 100%)',
              }}
            >
              <div className="relative z-10 flex min-h-[280px] w-full items-end justify-center">
                {showRealCover && showCompanionCover ? (
                  <div className="flex items-end justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setLightboxImageUrl(resolvedCoverUrl!)}
                      aria-label={`${level.level_name} ${ui.purchase.studentBookTag} — zoom`}
                      className="group relative z-10 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-zoom-in"
                    >
                      <img
                        src={resolvedCoverUrl!}
                        alt={`${series.title} — ${level.level_name} ${ui.purchase.studentBookTag}`}
                        referrerPolicy="no-referrer"
                        onError={() => setCoverFailed(true)}
                        data-testid="detail-book-cover-img"
                        className="max-h-[280px] w-auto max-w-[168px] rounded-[6px] border border-[#D4C7B0] bg-white object-contain shadow-[0_20px_36px_-10px_rgba(32,44,30,0.34)] transition-transform duration-200 group-hover:-translate-y-1"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxImageUrl(level.companion_cover_url!)}
                      aria-label={`${level.level_name} ${ui.purchase.workbookTag} — zoom`}
                      className="group relative z-10 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-zoom-in"
                    >
                      <img
                        src={level.companion_cover_url!}
                        alt={`${series.title} — ${level.level_name} ${ui.purchase.workbookTag}`}
                        referrerPolicy="no-referrer"
                        onError={() => setCompanionFailed(true)}
                        data-testid="detail-book-companion-cover-img"
                        className="max-h-[258px] w-auto max-w-[152px] rounded-[6px] border border-[#D4C7B0] bg-white object-contain shadow-[0_18px_32px_-10px_rgba(32,44,30,0.28)] transition-transform duration-200 group-hover:-translate-y-1"
                      />
                    </button>
                  </div>
                ) : isOxfordReadingTreeLevel(level.id) ? (
                  <div className="relative z-10 flex flex-col items-center">
                    <OxfordReadingTreeCover levelId={level.id} size="detail" />
                  </div>
                ) : showRealCover ? (
                  <button
                    type="button"
                    onClick={() => setLightboxImageUrl(resolvedCoverUrl!)}
                    aria-label={`${level.level_name} — zoom cover`}
                    className="group relative z-10 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-zoom-in"
                  >
                    <img
                      src={resolvedCoverUrl!}
                      alt={`${series.title} — ${level.level_name}`}
                      referrerPolicy="no-referrer"
                      onError={() => setCoverFailed(true)}
                      data-testid="detail-book-cover-img"
                      className="max-h-[360px] w-auto max-w-full rounded-[6px] border border-[#D4C7B0] bg-white object-contain shadow-[0_20px_36px_-10px_rgba(32,44,30,0.34)] transition-transform duration-200 group-hover:-translate-y-1"
                    />
                  </button>
                ) : (
                  <div
                    data-testid="detail-book-cover-placeholder"
                    className="relative z-10 flex h-[320px] w-[235px] flex-col items-center justify-between rounded-lg border-2 border-[#CBB99B] bg-[#FFFDF8] p-5 text-center shadow-[0_18px_30px_-10px_rgba(32,44,30,0.22)]"
                    style={{ borderTopWidth: '6px', borderTopColor: accentHex }}
                  >
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#667661]">
                        {series.publisher}
                      </div>
                      <div className="mt-2 font-display text-lg font-bold text-[#2F3E2D]">
                        {level.level_name}
                      </div>
                      {level.subtitle && (
                        <div className="mt-1 text-xs font-medium text-[#5A6D54]">
                          {level.subtitle}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D8C7A6] bg-[#F7F1E2] text-[#8A6727]">
                        <ImagePlus className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div className="text-xs font-bold text-[#6E5625]">
                        {ui.card.missingCoverTitle}
                      </div>
                    </div>

                    <p className="border-t border-[#ECE2CE] pt-2.5 text-[11px] leading-snug text-[#6E7C69]">
                      {ui.detail.missingCoverBanner}
                    </p>
                  </div>
                )}
              </div>

              {/* Circular Museum Pedestal Disc Underneath Detail Book */}
              <div
                className={`relative z-0 -mt-3 flex flex-col items-center ${
                  showCompanionCover ? 'w-full max-w-[336px]' : 'w-[272px]'
                }`}
                aria-hidden="true"
              >
                <div
                  className={`relative z-20 -mb-6 h-4 rounded-[50%] bg-[#243222]/24 blur-[5px] ${
                    showCompanionCover ? 'w-[78%]' : 'w-[186px]'
                  }`}
                />
                <div
                  className="relative z-10 flex h-11 w-full items-center justify-center rounded-[50%] border border-[#C8A252]/65 shadow-[inset_0_2px_6px_rgba(255,255,255,0.95)]"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 35%, #FFFFFF 0%, #F5ECDA 58%, #E3D3B4 100%)',
                  }}
                >
                  <div
                    className={`h-6 rounded-[50%] border border-[#C8A252]/35 ${
                      showCompanionCover ? 'w-[82%]' : 'w-[216px]'
                    }`}
                  />
                </div>
                <div
                  className={`-mt-4.5 h-4.5 rounded-b-[50%] border-x border-b border-[#C2B08C]/75 shadow-[0_10px_20px_rgba(47,62,45,0.18)] ${
                    showCompanionCover ? 'w-[96%]' : 'w-[264px]'
                  }`}
                  style={{
                    background:
                      'linear-gradient(90deg, #D5C4A1 0%, #F4EBDA 45%, #D9C8A5 100%)',
                  }}
                />
              </div>

              {showRealCover && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLightboxImageUrl(resolvedCoverUrl!)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD2BE] bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#4C5C48] shadow-xs transition-colors hover:bg-[#EFF5EC] cursor-zoom-in"
                  >
                    <ZoomIn className="h-3.5 w-3.5 text-[#4E7B4C]" aria-hidden="true" />
                    <span>{showCompanionCover ? ui.purchase.studentBookTag : level.level_name}</span>
                  </button>
                  {showCompanionCover && (
                    <button
                      type="button"
                      onClick={() => setLightboxImageUrl(level.companion_cover_url!)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD2BE] bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#4C5C48] shadow-xs transition-colors hover:bg-[#EFF5EC] cursor-zoom-in"
                    >
                      <ZoomIn className="h-3.5 w-3.5 text-[#4E7B4C]" aria-hidden="true" />
                      <span>{ui.purchase.workbookTag}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Bibliographic Specification Grid */}
              <dl className="mt-5 grid w-full grid-cols-2 gap-2.5 border-t border-[#E6DCCB] pt-4 text-xs">
                <div>
                  <dt className="text-[11px] font-semibold text-[#667861]">
                    {ui.detail.publisherLabel}
                  </dt>
                  <dd className="font-bold text-[#2F3E2D]">{series.publisher}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-[#667861]">
                    {ui.detail.subjectLabel}
                  </dt>
                  <dd className="font-bold text-[#2F3E2D]">{series.subject}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-[#667861]">
                    {ui.detail.ageGroupLabel}
                  </dt>
                  <dd className="font-bold text-[#2F3E2D]">
                    {level.age_group || series.age_group_summary}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-[#667861]">
                    {ui.detail.categoryLabel}
                  </dt>
                  <dd className="font-bold text-[#2F3E2D]">{series.category}</dd>
                </div>
                {level.isbn && (
                  <div className="col-span-2">
                    <dt className="text-[11px] font-semibold text-[#667861]">
                      {ui.detail.isbnLabel}
                    </dt>
                    <dd className="font-bold tabular-nums text-[#2F3E2D]">{level.isbn}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Optional Uploaded Sample / Preview Pages */}
            {combinedSamplePages.length > 0 && (
              <div className="mt-4 rounded-2xl border border-[#DFD5C3] bg-[#FFFDF8] p-4">
                <h4 className="font-display text-sm font-bold text-[#2F3E2D]">
                  {ui.detail.samplePagesTitle}
                </h4>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {combinedSamplePages.map((imgUrl, idx) => (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() => setLightboxImageUrl(imgUrl)}
                      className="group overflow-hidden rounded-lg border border-[#DDD2BE] bg-white p-1 hover:border-[#4E7B4C] cursor-zoom-in"
                    >
                      <img
                        src={imgUrl}
                        alt={`${level.level_name} sample ${idx + 1}`}
                        className="h-24 w-full object-contain transition-transform duration-200 group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Introduction, Learning Objectives, Outcomes, Duration & Enrollment CTA */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#DFD5C3] bg-[#FFFDF8] p-6 shadow-xs lg:col-span-7">
            <div className="space-y-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: accentHex }}>
                  {series.title} · {ui.detail.levelLabel} {level.level_code || level.level_number}
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#2F3E2D] sm:text-3xl">
                  {level.level_name}
                </h2>
                {level.subtitle && (
                  <p className="mt-1 text-sm font-semibold text-[#556A50]">{level.subtitle}</p>
                )}
              </div>

              {/* Key Quantitative Overview Row */}
              <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#E7DEC9] bg-[#FAF6ED] p-3.5 tabular-nums">
                <div>
                  <div className="text-[11px] font-semibold text-[#60725B]">
                    {ui.card.unitsLabel}
                  </div>
                  <div className="font-display text-lg font-bold text-[#2F3E2D]">
                    {levelStats.unitCount}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-[#60725B]">
                    {ui.detail.recommendedLessonsLabel}
                  </div>
                  <div className="font-display text-lg font-bold text-[#4E7B4C]">
                    {levelStats.totalLessons} {ui.detail.sessionsUnit}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-[#60725B]">
                    {ui.detail.estimatedDurationLabel}
                  </div>
                  <div className="font-display text-lg font-bold text-[#2F3E2D]">
                    {Math.round(levelStats.totalMinutes / 60)}h ({levelStats.totalMinutes}{' '}
                    {ui.detail.minutesUnit})
                  </div>
                </div>
              </div>

              {/* Book Overview */}
              <section>
                <h3 className="font-display flex items-center gap-2 text-sm font-bold text-[#2F3E2D]">
                  <BookOpen className="h-4 w-4 shrink-0" style={{ color: accentHex }} aria-hidden="true" />
                  <span>{ui.detail.overviewTitle}</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#42523E]">
                  {level.description || series.description}
                </p>
                {level.prerequisites && (
                  <div className="mt-3 rounded-xl border border-[#E5DCC9] bg-[#FAF6EC] px-3.5 py-2.5 text-xs text-[#4C5C48]">
                    <span className="font-bold text-[#2F3E2D]">{ui.detail.prerequisitesLabel}: </span>
                    {level.prerequisites}
                  </div>
                )}
              </section>

              {/* Learning Objectives & Expected Outcomes */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {level.learning_objectives.length > 0 && (
                  <section>
                    <h4 className="font-display flex items-center gap-1.5 text-sm font-bold text-[#2F3E2D]">
                      <Target className="h-4 w-4 shrink-0" style={{ color: accentHex }} aria-hidden="true" />
                      <span>{ui.detail.objectivesTitle}</span>
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#465742]">
                      {level.learning_objectives.map((obj) => (
                        <li key={obj} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            style={{ color: accentHex }}
                            aria-hidden="true"
                          />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {level.expected_outcomes.length > 0 && (
                  <section>
                    <h4 className="font-display flex items-center gap-1.5 text-sm font-bold text-[#2F3E2D]">
                      <GraduationCap className="h-4 w-4 shrink-0 text-[#4E7B4C]" aria-hidden="true" />
                      <span>{ui.detail.outcomesTitle}</span>
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#465742]">
                      {level.expected_outcomes.map((out) => (
                        <li key={out} className="flex items-start gap-2">
                          <Sparkles
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7222]"
                            aria-hidden="true"
                          />
                          <span>{out}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
              {/* 3-Step Oxford Phonics World Learning Routine */}
              {isOxfordPhonicsSet && (
                <section
                  data-testid="detail-oxford-routine"
                  className="rounded-2xl border border-[#7CA678]/45 bg-[#F4F9F1] p-4"
                >
                  <h4 className="font-display text-sm font-bold text-[#2F3E2D]">
                    {ui.oxfordRoutine.title}
                  </h4>
                  <p className="mt-0.5 text-xs text-[#4C5C48]">{ui.oxfordRoutine.subtitle}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {ui.oxfordRoutine.steps.map((step) => (
                      <div
                        key={step.title}
                        className="rounded-xl border border-[#DDE7D8] bg-white p-3"
                      >
                        <div className="text-[10px] font-bold uppercase tracking-wide text-[#4E7B4C]">
                          {step.tag}
                        </div>
                        <div className="mt-0.5 font-display text-xs font-bold text-[#2F3E2D]">
                          {step.title}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#4C5C48]">
                          {step.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Authentic Purchase, Companion Platform & Home Practice Links */}
              {(level.order_set_url ||
                level.practice_workbook_url ||
                level.companion_platform_url) && (
                <section
                  data-testid="detail-purchase-section"
                  className="rounded-2xl border border-[#C8A252]/45 bg-[#FCF8EE] p-4"
                >
                  <h4 className="font-display flex items-center gap-1.5 text-sm font-bold text-[#2F3E2D]">
                    <ShoppingBag className="h-4 w-4 shrink-0 text-[#9A7222]" aria-hidden="true" />
                    <span>{ui.purchase.practiceSectionTitle}</span>
                  </h4>
                  <p className="mt-0.5 text-xs text-[#5A6D54]">
                    {ui.purchase.practiceSectionSubtitle}
                  </p>

                  <div className="mt-3 flex flex-col gap-2">
                    {level.order_set_url && (
                      <a
                        href={level.order_set_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="detail-order-set-link"
                        className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-[#C8A252]/65 bg-[#FFF6DD] px-3.5 py-2 text-xs font-bold text-[#6E4E10] transition-colors hover:bg-[#FAEBC2]"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {level.order_label || ui.purchase.orderSetFullLabel}
                          </span>
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    )}

                    {level.companion_platform_url && (
                      <a
                        href={level.companion_platform_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="detail-platform-link"
                        className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-[#5B8AC2]/55 bg-[#F1F6FC] px-3.5 py-2 text-xs font-bold text-[#2B4E7B] transition-colors hover:bg-[#E4EEF9]"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <Sparkles className="h-4 w-4 shrink-0 text-[#3F73B0]" aria-hidden="true" />
                          <span className="truncate">
                            {level.companion_platform_label || 'Online Platform'}
                          </span>
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#3F73B0]" aria-hidden="true" />
                      </a>
                    )}

                    {level.practice_workbook_url && (
                      <a
                        href={level.practice_workbook_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="detail-practice-workbook-link"
                        className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-[#7CA678]/55 bg-white px-3.5 py-2 text-xs font-bold text-[#2F522E] transition-colors hover:bg-[#EFF5EC]"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <PenTool className="h-4 w-4 shrink-0 text-[#4E7B4C]" aria-hidden="true" />
                          <span className="truncate">
                            {ui.purchase.practiceShortPrefix}:{' '}
                            {level.practice_workbook_title || level.level_name}
                            {level.practice_workbook_note
                              ? ` (${level.practice_workbook_note})`
                              : ''}
                          </span>
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#4E7B4C]" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {level.companion_platform_note ? (
                    <p className="mt-2 text-[11px] leading-relaxed text-[#4E5E73]">
                      {level.companion_platform_note}
                    </p>
                  ) : (
                    level.order_set_url && (
                      <p className="mt-2 text-[11px] text-[#6D644F]">{ui.purchase.orderSetNote}</p>
                    )
                  )}
                </section>
              )}
            </div>

            {/* Primary Consultation / Trial Booking CTA */}
            <div className="border-t border-[#E6DCCB] pt-4">
              <button
                type="button"
                onClick={() =>
                  onBookConsultation(
                    level.linked_plan_id,
                    `${series.title} — ${level.level_name}`
                  )
                }
                data-testid="detail-book-trial-cta"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer"
                style={{ backgroundColor: accentHex }}
              >
                <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{ui.detail.bookTrialCta}</span>
              </button>
            </div>
          </div>
        </div>

        {/* BELOW: Interactive Unit List + Unit Learning Details + Interactive Learning Roadmap */}
        <section
          className="mt-8 rounded-2xl border border-[#DFD5C3] bg-[#FFFDF8] p-5 shadow-xs sm:p-6"
          data-testid="book-units-section"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE2CE] pb-3.5">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#2F3E2D]">
              <Layers className="h-5 w-5 shrink-0" style={{ color: accentHex }} aria-hidden="true" />
              <span>
                {ui.detail.unitsSectionTitle} ({units.length})
              </span>
            </h3>
          </div>

          {units.length === 0 ? (
            <p className="mt-4 text-sm text-[#5A6D54]">
              Chưa có Unit nào cho cấp độ này.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Clickable Unit Selection List */}
              <div
                className="space-y-2 lg:col-span-4"
                role="listbox"
                aria-label={ui.detail.unitsSectionTitle}
              >
                {units.map((unit) => {
                  const selected = selectedUnit?.id === unit.id;
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setSelectedUnitId(unit.id);
                        setSelectedRoadmapId('');
                      }}
                      data-testid={`unit-select-btn-${unit.unit_number}`}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#4E7B4C] bg-[#EFF6ED] shadow-xs'
                          : 'border-[#E6DCCB] bg-[#FCF9F2] hover:bg-[#F5EFE0]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-[#4E7B4C] tabular-nums">
                          Unit {unit.unit_number}
                        </div>
                        <div className="mt-0.5 font-display text-sm font-bold text-[#2F3E2D]">
                          {unit.unit_title}
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-[#5A6D54] tabular-nums">
                          {unit.recommended_lesson_count} {ui.detail.sessionsUnit} ·{' '}
                          {unit.estimated_duration_minutes} {ui.detail.minutesUnit}
                        </div>
                      </div>
                      <ArrowRight
                        className={`mt-1 h-4 w-4 shrink-0 ${
                          selected ? 'text-[#4E7B4C]' : 'text-[#A0AC9B]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Selected Unit Detailed Content & Learning Roadmap */}
              {selectedUnit && (
                <div className="space-y-6 lg:col-span-8" data-testid="selected-unit-panel">
                  {/* Unit Overview Card */}
                  <div className="rounded-2xl border border-[#E5DCC9] bg-[#FCF9F2] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-[#4E7B4C]">
                          Unit {selectedUnit.unit_number}
                        </div>
                        <h4 className="mt-0.5 font-display text-xl font-bold text-[#2F3E2D]">
                          {selectedUnit.unit_title}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold tabular-nums text-[#2F3E2D]">
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#7CA678]/40 bg-white px-3 py-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-[#4E7B4C]" aria-hidden="true" />
                          <span>
                            {ui.detail.recommendedLessonsLabel}:{' '}
                            <strong data-testid="unit-lesson-count">
                              {selectedUnit.recommended_lesson_count}
                            </strong>{' '}
                            {ui.detail.sessionsUnit}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8A252]/40 bg-white px-3 py-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#9A7222]" aria-hidden="true" />
                          <span>
                            {selectedUnit.estimated_duration_minutes} {ui.detail.minutesUnit}
                          </span>
                        </span>
                      </div>
                    </div>

                    {selectedUnit.description && (
                      <p className="mt-3 text-sm leading-relaxed text-[#42523E]">
                        {selectedUnit.description}
                      </p>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {selectedUnit.learning_objectives.length > 0 && (
                        <div>
                          <div className="text-xs font-bold text-[#2F3E2D]">
                            {ui.detail.unitObjectivesLabel}
                          </div>
                          <ul className="mt-1.5 space-y-1 text-xs text-[#465742]">
                            {selectedUnit.learning_objectives.map((item) => (
                              <li key={item} className="flex items-start gap-1.5">
                                <CheckCircle2
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4E7B4C]"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {selectedUnit.vocabulary_concepts.length > 0 && (
                        <div>
                          <div className="text-xs font-bold text-[#2F3E2D]">
                            {ui.detail.vocabularyLabel}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#3E4C3B]">
                            {selectedUnit.vocabulary_concepts.join(' · ')}
                          </p>
                        </div>
                      )}

                      {selectedUnit.skills_focus.length > 0 && (
                        <div>
                          <div className="text-xs font-bold text-[#2F3E2D]">
                            {ui.detail.skillsLabel}
                          </div>
                          <ul className="mt-1.5 space-y-1 text-xs text-[#465742]">
                            {selectedUnit.skills_focus.map((sk) => (
                              <li key={sk}>• {sk}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {selectedUnit.activities.length > 0 && (
                        <div>
                          <div className="text-xs font-bold text-[#2F3E2D]">
                            {ui.detail.activitiesLabel}
                          </div>
                          <ul className="mt-1.5 space-y-1 text-xs text-[#465742]">
                            {selectedUnit.activities.map((act) => (
                              <li key={act}>• {act}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {selectedUnit.expected_outcomes.length > 0 && (
                      <div className="mt-4 rounded-xl border border-[#8EB685]/40 bg-[#F3F9F0] p-3 text-xs text-[#2F3E2D]">
                        <div className="font-bold text-[#386036]">
                          {ui.detail.outcomesUnitLabel}
                        </div>
                        <ul className="mt-1 space-y-1 text-[#3E4C3B]">
                          {selectedUnit.expected_outcomes.map((out) => (
                            <li key={out}>• {out}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Interactive Visual Learning Roadmap (Book -> Level -> Unit -> Lessons -> Review -> Assessment) */}
                  <div
                    className="rounded-2xl border border-[#7CA678]/40 bg-white p-5"
                    data-testid="unit-learning-roadmap"
                  >
                    <h4 className="font-display text-base font-bold text-[#2F3E2D]">
                      {ui.detail.roadmapTitle}
                    </h4>
                    <p className="mt-0.5 text-xs text-[#5A6D54]">{ui.detail.roadmapSubtitle}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {roadmapNodes.map((node, idx) => {
                        const isSelected = activeRoadmapNode?.id === node.id;
                        const kindTone =
                          node.kind === 'review'
                            ? 'border-[#C8A252]/65 bg-[#FAF4E3] text-[#7A5915]'
                            : node.kind === 'assessment'
                            ? 'border-[#C66B5B]/60 bg-[#FCEEEB] text-[#9E4434]'
                            : node.kind === 'lesson'
                            ? 'border-[#7CA678]/55 bg-[#F2F8EF] text-[#2F3E2D]'
                            : 'border-[#DDD2BE] bg-[#FAF6ED] text-[#465742]';

                        return (
                          <React.Fragment key={node.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedRoadmapId(node.id)}
                              aria-pressed={isSelected}
                              data-testid={`roadmap-node-${node.kind}${
                                node.lessonNumber ? `-${node.lessonNumber}` : ''
                              }`}
                              className={`rounded-xl border px-3 py-2 text-left text-xs transition-all cursor-pointer ${kindTone} ${
                                isSelected ? 'ring-2 ring-[#4E7B4C] shadow-xs' : 'hover:opacity-90'
                              }`}
                            >
                              <div className="text-[10px] font-bold uppercase tracking-wide opacity-80">
                                {node.label}
                              </div>
                              <div className="max-w-[160px] truncate font-display font-bold">
                                {node.title}
                              </div>
                            </button>
                            {idx < roadmapNodes.length - 1 && (
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0 text-[#97A692]"
                                aria-hidden="true"
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {activeRoadmapNode && (
                      <div
                        className="mt-4 rounded-xl border border-[#E2D9C8] bg-[#FCF9F2] p-4"
                        data-testid="roadmap-active-step-detail"
                      >
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#4E7B4C]">
                          {activeRoadmapNode.label}
                        </div>
                        <div className="mt-0.5 font-display text-sm font-bold text-[#2F3E2D]">
                          {activeRoadmapNode.title}
                        </div>
                        {activeRoadmapNode.content && (
                          <p className="mt-1.5 text-xs leading-relaxed text-[#465742]">
                            {activeRoadmapNode.content}
                          </p>
                        )}
                        {activeRoadmapNode.outcomes.length > 0 && (
                          <ul className="mt-2 space-y-1 text-xs text-[#3E4C3B]">
                            {activeRoadmapNode.outcomes.map((out) => (
                              <li key={out} className="flex items-start gap-1.5">
                                <CheckCircle2
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4E7B4C]"
                                  aria-hidden="true"
                                />
                                <span>{out}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Simple 2D Image Zoom Lightbox */}
      {lightboxImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F291E]/85 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImageUrl(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl border border-[#DDD2BE] bg-[#FFFDF8] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImageUrl(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border border-[#7CA678]/45 bg-white text-[#2F3E2D] shadow-sm hover:bg-[#EFF5EC] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <img
              src={lightboxImageUrl}
              alt={level.level_name}
              className="max-h-[82vh] w-auto max-w-full rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
