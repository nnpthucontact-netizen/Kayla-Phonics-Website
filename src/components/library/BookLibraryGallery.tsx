import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Lock,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import { BOOK_LIBRARY_UI } from '../../data/bookLibraryUi';
import {
  LIBRARY_DISCREET_ACCESS_UI,
  localizeBookSeries,
  MONTESSORI_STANDALONE_UI,
  RAZ_KIDS_SESSION_UNIT_BY_LANG,
} from '../../data/libraryLocalization';
import { GREAT_WRITING_KAYLA_CONFIG, getMergedGreatWritingLevels } from '../../data/greatWritingCurriculum';
import {
  GREAT_WRITING_ORDER_URL,
  NGL_SPARK_URL,
  RAZ_KIDS_LEVEL_SPECS,
  RAZ_KIDS_OFFICIAL_URL,
  RAZ_KIDS_ORDER_URL,
  RAZ_KIDS_UI,
} from '../../data/razKidsCurriculum';
import type { LangCode, PlanId } from '../../data/translations';
import {
  BookLibraryCatalog,
  BookLibraryFilters,
  DEFAULT_BOOK_LIBRARY_FILTERS,
  filterBookLibraryCatalog,
} from '../../utils/bookLibrary';
import { buildDefaultBookLibraryCatalog } from '../../data/defaultBookCatalog';
import { CurriculumRoadmap } from '../curriculum/CurriculumRoadmap';
import { GreatWritingToolsTab } from '../curriculum/GreatWritingToolsTab';
import { GreatWritingDigitalSection } from '../curriculum/GreatWritingDigitalSection';
import { SmartPlacementAdvisor } from '../curriculum/SmartPlacementAdvisor';
import { BookPedestalCard } from './BookPedestalCard';
import { BookDetailView } from './BookDetailView';
import { AdminBookManagerModal } from './AdminBookManagerModal';
import { FeltMotifWatermark } from '../FeltMotifWatermark';
import { FeltStudyCornerBanner } from '../TownArtwork';

interface BookLibraryGalleryProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  onChoosePlanForEnrollment: (planId: PlanId, prefillGoal?: string) => void;
}

type LibraryViewTab = 'library' | 'phonicsRoadmap' | 'montessori' | 'writingTools';

export const BookLibraryGallery: React.FC<BookLibraryGalleryProps> = ({
  open,
  onClose,
  lang,
  onChoosePlanForEnrollment,
}) => {
  const ui = BOOK_LIBRARY_UI[lang] ?? BOOK_LIBRARY_UI.en;
  const montUi = MONTESSORI_STANDALONE_UI[lang] ?? MONTESSORI_STANDALONE_UI.en;
  const gateUi = LIBRARY_DISCREET_ACCESS_UI[lang] ?? LIBRARY_DISCREET_ACCESS_UI.en;
  const rkUnits = RAZ_KIDS_SESSION_UNIT_BY_LANG[lang] ?? RAZ_KIDS_SESSION_UNIT_BY_LANG.en;
  const razUi = RAZ_KIDS_UI[lang] ?? RAZ_KIDS_UI.en;
  const gwBundle = GREAT_WRITING_KAYLA_CONFIG[lang] ?? GREAT_WRITING_KAYLA_CONFIG.en;
  const gwLevels = useMemo(() => getMergedGreatWritingLevels(lang), [lang]);

  const [catalog, setCatalog] = useState<BookLibraryCatalog>(() =>
    buildDefaultBookLibraryCatalog()
  );
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<LibraryViewTab>('library');
  const [filters, setFilters] = useState<BookLibraryFilters>(DEFAULT_BOOK_LIBRARY_FILTERS);
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const galleryScrollRef = useRef<HTMLDivElement | null>(null);
  const savedScrollTopRef = useRef<number>(0);
  const shelfRowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const fetchCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/library/books', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as { ok?: boolean; catalog?: BookLibraryCatalog };
        if (json.ok && json.catalog) {
          setCatalog(json.catalog);
        }
      }
    } catch {
      // Keep fallback seed catalog if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void fetchCatalog();
  }, [fetchCatalog, open]);

  // Escape key closes Admin modal -> Book detail -> Library overlay
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (adminOpen) {
        setAdminOpen(false);
      } else if (selectedLevelId) {
        setSelectedLevelId(null);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminOpen, onClose, open, selectedLevelId]);

  const filtered = useMemo(
    () => filterBookLibraryCatalog(catalog, filters),
    [catalog, filters]
  );

  // Group filtered entries by series while preserving series sort order
  const groupedBySeries = useMemo(() => {
    const groups = new Map<string, typeof filtered.entries>();
    for (const entry of filtered.entries) {
      const arr = groups.get(entry.series.id) ?? [];
      arr.push(entry);
      groups.set(entry.series.id, arr);
    }
    return Array.from(groups.values());
  }, [filtered.entries]);

  const selectedLevelObj = useMemo(() => {
    if (!selectedLevelId) return null;
    const level = catalog.levels.find((l) => l.id === selectedLevelId);
    if (!level) return null;
    const series = catalog.series.find((s) => s.id === level.book_series_id);
    if (!series) return null;
    return { series, level };
  }, [catalog.levels, catalog.series, selectedLevelId]);

  const handleOpenBookDetail = (levelId: string) => {
    if (galleryScrollRef.current) {
      savedScrollTopRef.current = galleryScrollRef.current.scrollTop;
    }
    setSelectedLevelId(levelId);
  };

  const handleBackToGallery = () => {
    setSelectedLevelId(null);
    requestAnimationFrame(() => {
      if (galleryScrollRef.current) {
        galleryScrollRef.current.scrollTop = savedScrollTopRef.current;
      }
    });
  };

  const scrollShelf = (seriesId: string, dir: -1 | 1) => {
    const el = shelfRowRefs.current[seriesId];
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  if (!open) return null;

  const hasActiveFilter =
    Boolean(filters.search.trim()) ||
    filters.seriesId !== 'all' ||
    filters.publisher !== 'all' ||
    filters.subject !== 'all' ||
    filters.category !== 'all' ||
    filters.ageGroup !== 'all' ||
    filters.levelQuery !== 'all';

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-[#F7F2E7] text-[#2F3E2D]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-library-heading"
      data-testid="book-library-overlay"
    >
      {/* Signature wooden book-spine shelf trim matching School of Joy */}
      <div
        aria-hidden="true"
        className="flex h-2 shrink-0 w-full items-stretch border-b border-[#8C6438]/45 bg-[#6E4D2C]"
      >
        {[
          'w-[6%] bg-[#C96B56]',
          'w-[4%] bg-[#E0B153]',
          'w-[7%] bg-[#5B8E6E]',
          'w-[5%] bg-[#4C7FA3]',
          'w-[6%] bg-[#D9886A]',
          'w-[4%] bg-[#8DA662]',
          'w-[8%] bg-[#B85A4D]',
          'w-[5%] bg-[#D6A445]',
          'w-[6%] bg-[#6C9688]',
          'w-[4%] bg-[#6D7FA8]',
          'w-[7%] bg-[#C97B4B]',
          'w-[5%] bg-[#5D8A58]',
          'w-[6%] bg-[#E3C16E]',
          'w-[5%] bg-[#547A96]',
          'w-[7%] bg-[#BA6D63]',
          'w-[5%] bg-[#7B9E6B]',
          'w-[6%] bg-[#D49558]',
          'w-[4%] bg-[#4D7A72]',
        ].map((cls, i) => (
          <span
            key={i}
            className={`${cls} border-r border-[#3B2614]/35 opacity-95`}
          />
        ))}
      </div>
      {/* Ultra-slim single-row Library Top Bar (~48px) so scrolling shows almost full screen */}
      <header className="shrink-0 border-b-2 border-[#C8A252]/40 bg-[#FAF6ED] px-3 py-1.5 sm:px-5">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              data-testid="library-back-to-town"
              aria-label={ui.backToTown}
              className="kp-pressable inline-flex h-8 shrink-0 items-center gap-1 rounded-xl border border-[#7CA678]/45 bg-white px-2.5 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#4E7B4C]" aria-hidden="true" />
              <span className="hidden sm:inline">{ui.backToTown}</span>
            </button>
            <h2
              id="book-library-heading"
              className="font-display truncate text-sm font-bold text-[#2F3E2D] sm:text-base"
            >
              {ui.headerTitle}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div
              role="tablist"
              className="flex max-w-[58vw] items-center gap-0.5 overflow-x-auto rounded-xl border border-[#7CA678]/35 bg-white p-0.5 sm:max-w-none"
            >
              {(
                [
                  { id: 'library', label: ui.tabs.library },
                  { id: 'phonicsRoadmap', label: ui.tabs.phonicsRoadmap },
                  { id: 'montessori', label: montUi.tabLabel },
                  { id: 'writingTools', label: ui.tabs.writingTools },
                ] as const
              ).map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`library-tab-${t.id}`}
                    onClick={() => {
                      setActiveTab(t.id);
                      if (t.id !== 'library') setSelectedLevelId(null);
                    }}
                    className={`kp-pressable h-7 shrink-0 rounded-lg px-2.5 text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#4E7B4C] text-white'
                        : 'text-[#465742] hover:bg-[#EFF5EC]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Discreet owner-only access icon (no loud admin label for public visitors) */}
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              data-testid="open-library-admin-btn"
              aria-label={gateUi.accessLabel}
              title={gateUi.accessLabel}
              className="kp-pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-transparent text-[#8A7D66] opacity-55 hover:border-[#C8A252]/40 hover:bg-white hover:opacity-100 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={ui.backToTown}
              className="kp-pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#7CA678]/35 bg-white text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {activeTab === 'library' ? (
        selectedLevelObj ? (
          <BookDetailView
            catalog={catalog}
            series={selectedLevelObj.series}
            level={selectedLevelObj.level}
            ui={ui}
            onBackToLibrary={handleBackToGallery}
            onSelectLevel={(nextId) => setSelectedLevelId(nextId)}
            onBookConsultation={onChoosePlanForEnrollment}
          />
        ) : (
          <div
            ref={galleryScrollRef}
            className="relative flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-7"
            data-testid="book-library-gallery"
          >
            <FeltMotifWatermark variant="study" />
            <div className="relative z-10 mx-auto max-w-[1400px] space-y-6">
              {/* Refined Book Library Showcase Intro Banner */}
              <div className="overflow-hidden rounded-2xl border border-[#DFD5C3] bg-[#FFFDF8]/95 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-stretch">
                  <FeltStudyCornerBanner
                    className="h-36 w-full shrink-0 sm:h-auto sm:w-52"
                    alt={ui.introHeading}
                  />
                  <div className="flex-1 px-4 py-4 sm:px-6 sm:py-5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#4E7B4C]">
                      {ui.introEyebrow}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#2F3E2D] sm:text-xl">
                      {ui.introHeading}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#465742] sm:text-[13px]">
                      {ui.introBody}
                    </p>
                  </div>
                </div>
              </div>

              {/* Multi-Criteria Filter Bar */}
              <section
                aria-label="Filter books"
                className="rounded-2xl border border-[#DFD5C3] bg-[#FFFDF8] p-4 shadow-xs"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                  {/* Search */}
                  <div className="relative lg:col-span-2">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7E66]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={filters.search}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, search: e.target.value }))
                      }
                      placeholder={ui.filters.searchPlaceholder}
                      data-testid="library-filter-search"
                      className="min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white pl-9 pr-3 text-xs font-medium text-[#2F3E2D] placeholder:text-[#869482] focus:border-[#4E7B4C] focus:outline-none"
                    />
                  </div>

                  {/* Series / Program */}
                  <select
                    value={filters.seriesId}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, seriesId: e.target.value }))
                    }
                    aria-label={ui.filters.allSeries}
                    data-testid="library-filter-series"
                    className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-semibold text-[#2F3E2D] focus:border-[#4E7B4C] focus:outline-none"
                  >
                    <option value="all">{ui.filters.allSeries}</option>
                    {filtered.facets.series.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>

                  {/* Publisher */}
                  <select
                    value={filters.publisher}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, publisher: e.target.value }))
                    }
                    aria-label={ui.filters.allPublishers}
                    data-testid="library-filter-publisher"
                    className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-semibold text-[#2F3E2D] focus:border-[#4E7B4C] focus:outline-none"
                  >
                    <option value="all">{ui.filters.allPublishers}</option>
                    {filtered.facets.publishers.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>

                  {/* Subject */}
                  <select
                    value={filters.subject}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    aria-label={ui.filters.allSubjects}
                    data-testid="library-filter-subject"
                    className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-semibold text-[#2F3E2D] focus:border-[#4E7B4C] focus:outline-none"
                  >
                    <option value="all">{ui.filters.allSubjects}</option>
                    {filtered.facets.subjects.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>

                  {/* Age Group */}
                  <select
                    value={filters.ageGroup}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, ageGroup: e.target.value }))
                    }
                    aria-label={ui.filters.allAges}
                    data-testid="library-filter-age"
                    className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-semibold text-[#2F3E2D] focus:border-[#4E7B4C] focus:outline-none"
                  >
                    <option value="all">{ui.filters.allAges}</option>
                    {filtered.facets.ageGroups.map((age) => (
                      <option key={age} value={age}>
                        {age}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Second subtle row: Category + Level + Result count + Reset */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE7D8] pt-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={filters.category}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, category: e.target.value }))
                      }
                      aria-label={ui.filters.allCategories}
                      data-testid="library-filter-category"
                      className="min-h-[32px] rounded-lg border border-[#DDD2BE] bg-white px-2.5 text-xs font-semibold text-[#465742] focus:border-[#4E7B4C] focus:outline-none"
                    >
                      <option value="all">{ui.filters.allCategories}</option>
                      {filtered.facets.categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    <select
                      value={filters.levelQuery}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, levelQuery: e.target.value }))
                      }
                      aria-label={ui.filters.allLevels}
                      data-testid="library-filter-level"
                      className="min-h-[32px] rounded-lg border border-[#DDD2BE] bg-white px-2.5 text-xs font-semibold text-[#465742] focus:border-[#4E7B4C] focus:outline-none"
                    >
                      <option value="all">{ui.filters.allLevels}</option>
                      {filtered.facets.levelCodes.map((code) => (
                        <option key={code} value={code}>
                          {code === 'F' ? 'Foundations' : `Level ${code}`}
                        </option>
                      ))}
                    </select>

                    {hasActiveFilter && (
                      <button
                        type="button"
                        onClick={() => setFilters(DEFAULT_BOOK_LIBRARY_FILTERS)}
                        data-testid="library-reset-filters"
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#C66B5B]/40 bg-[#FFF5F3] px-2.5 text-xs font-bold text-[#B85747] hover:bg-[#FCE8E4] cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>{ui.filters.resetFilters}</span>
                      </button>
                    )}
                  </div>

                  <div className="text-xs font-bold text-[#5A6D54] tabular-nums">
                    {filtered.entries.length} {ui.filters.showingCountSuffix}
                  </div>
                </div>
              </section>

              {/* Museum Book Exhibition Shelves Grouped Cleanly by Series */}
              {loading && filtered.entries.length === 0 ? (
                <div className="rounded-2xl border border-[#DFD5C3] bg-[#FFFDF8] p-10 text-center text-sm font-medium text-[#5A6D54]">
                  ...
                </div>
              ) : groupedBySeries.length === 0 ? (
                <div className="rounded-2xl border border-[#DFD5C3] bg-[#FFFDF8] p-10 text-center">
                  <p className="text-sm font-semibold text-[#4C5C48]">
                    {ui.filters.showingCountSuffix}: 0
                  </p>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={() => setFilters(DEFAULT_BOOK_LIBRARY_FILTERS)}
                      className="mt-3 rounded-xl bg-[#4E7B4C] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      {ui.filters.resetFilters}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-8">
                  {groupedBySeries.map((entries) => {
                    const series = localizeBookSeries(entries[0].series, lang);
                    return (
                      <section
                        key={series.id}
                        data-testid={`series-shelf-${series.id}`}
                        className="rounded-3xl border border-[#D8C5A2] bg-[#FFFDF8]/92 p-5 shadow-xs sm:p-6"
                      >
                        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#C8A252]/25 pb-4">
                          <div className="max-w-3xl">
                            <div
                              className="text-xs font-bold uppercase tracking-wider"
                              style={{ color: series.accent_color_hex || '#4E7B4C' }}
                            >
                              {series.publisher} · {series.subject} · {series.category}
                            </div>
                            <h3 className="mt-1 font-display text-xl font-bold text-[#2F3E2D] sm:text-2xl">
                              {series.title}
                            </h3>
                            {series.subtitle && (
                              <p className="mt-0.5 text-xs font-semibold text-[#5A6D54] sm:text-sm">
                                {series.subtitle}
                              </p>
                            )}
                            {series.description && (
                              <p className="mt-1.5 text-xs leading-relaxed text-[#4C5C48]">
                                {series.description}
                              </p>
                            )}
                          </div>

                          {/* Shelf Horizontal Scroll Controls */}
                          {entries.length > 3 && (
                            <div className="hidden items-center gap-1.5 md:flex">
                              <button
                                type="button"
                                onClick={() => scrollShelf(series.id, -1)}
                                aria-label={`Scroll ${series.title} left`}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDD2BE] bg-white text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
                              >
                                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => scrollShelf(series.id, 1)}
                                aria-label={`Scroll ${series.title} right`}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDD2BE] bg-white text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
                              >
                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Oxford Phonics World 3-step learning cycle + shared 5-level order link */}
                        {series.id === 'series-oxford-phonics' && (
                          <div
                            data-testid="shelf-oxford-routine"
                            className="mt-4 rounded-2xl border border-[#7CA678]/40 bg-[#F4F9F1] p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2.5">
                              <div>
                                <div className="font-display text-sm font-bold text-[#2F3E2D]">
                                  {ui.oxfordRoutine.title}
                                </div>
                                <p className="text-xs text-[#4C5C48]">{ui.oxfordRoutine.subtitle}</p>
                              </div>
                              {entries[0]?.level.order_set_url && (
                                <a
                                  href={entries[0].level.order_set_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-order-set-link"
                                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-[#C8A252]/65 bg-[#FFF6DD] px-3.5 py-1.5 text-xs font-bold text-[#6E4E10] transition-colors hover:bg-[#FAEBC2]"
                                >
                                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{ui.purchase.orderSetFullLabel}</span>
                                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                                </a>
                              )}
                            </div>

                            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                              {ui.oxfordRoutine.steps.map((step) => (
                                <div
                                  key={step.title}
                                  className="rounded-xl border border-[#DDE7D8] bg-white/95 px-3.5 py-2.5"
                                >
                                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#4E7B4C]">
                                    {step.tag}
                                  </div>
                                  <div className="mt-0.5 font-display text-xs font-bold text-[#2F3E2D]">
                                    {step.title}
                                  </div>
                                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#4C5C48]">
                                    {step.desc}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Great Writing Shopee + National Geographic Learning Spark banner */}
                        {series.id === 'series-great-writing' && (
                          <div
                            data-testid="shelf-gw-spark"
                            className="mt-4 rounded-2xl border border-[#5B8AC2]/40 bg-[#F2F7FC] p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="max-w-2xl">
                                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-[#233E5F]">
                                  <Sparkles className="h-4 w-4 shrink-0 text-[#3F73B0]" aria-hidden="true" />
                                  <span>{razUi.gwSparkTitle}</span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[#3D536D]">
                                  {razUi.gwSparkDesc}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={GREAT_WRITING_ORDER_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-gw-order-link"
                                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-[#C8A252]/65 bg-[#FFF6DD] px-3.5 py-1.5 text-xs font-bold text-[#6E4E10] transition-colors hover:bg-[#FAEBC2]"
                                >
                                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{razUi.gwOrderBtn}</span>
                                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                                </a>
                                <a
                                  href={NGL_SPARK_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-gw-spark-link"
                                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-[#5B8AC2]/55 bg-white px-3.5 py-1.5 text-xs font-bold text-[#274F80] transition-colors hover:bg-[#E7F0FA]"
                                >
                                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{razUi.gwSparkBtn}</span>
                                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                                </a>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Raz-Kids Read & Play 3-step routine + Standardized Level Matrix */}
                        {series.id === 'series-raz-kids' && (
                          <div
                            data-testid="shelf-raz-kids-routine"
                            className="mt-4 space-y-4 rounded-2xl border border-[#7CA678]/45 bg-[#F4F9F1] p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="max-w-2xl">
                                <div className="font-display text-sm font-bold text-[#2F3E2D]">
                                  {razUi.routineTitle}
                                </div>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#4C5C48]">
                                  {razUi.routineSubtitle}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={RAZ_KIDS_ORDER_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-raz-kids-order-link"
                                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-[#C8A252]/65 bg-[#FFF6DD] px-3.5 py-1.5 text-xs font-bold text-[#6E4E10] transition-colors hover:bg-[#FAEBC2]"
                                >
                                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{razUi.orderBtn}</span>
                                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                                </a>
                                <a
                                  href={RAZ_KIDS_OFFICIAL_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-raz-kids-site-link"
                                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-[#5B8AC2]/55 bg-white px-3.5 py-1.5 text-xs font-bold text-[#274F80] transition-colors hover:bg-[#E7F0FA]"
                                >
                                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{razUi.siteBtn}</span>
                                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                                </a>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                              {razUi.steps.map((step) => (
                                <div
                                  key={step.title}
                                  className="rounded-xl border border-[#DDE7D8] bg-white/95 px-3.5 py-2.5"
                                >
                                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#4E7B4C]">
                                    {step.tag}
                                  </div>
                                  <div className="mt-0.5 font-display text-xs font-bold text-[#2F3E2D]">
                                    {step.title}
                                  </div>
                                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#4C5C48]">
                                    {step.desc}
                                  </p>
                                </div>
                              ))}
                            </div>

                            {/* Standardized Raz-Kids Curriculum Table */}
                            <div className="overflow-hidden rounded-xl border border-[#D4E1CE] bg-white">
                              <div className="border-b border-[#E3ECE0] bg-[#FAFDF8] px-3.5 py-2 font-display text-xs font-bold text-[#2F3E2D]">
                                {razUi.tableTitle}
                              </div>
                              <div className="overflow-x-auto">
                                <table className="w-full min-w-[680px] text-left text-xs">
                                  <thead className="bg-[#F4F8F1] text-[11px] font-bold text-[#4C5C48]">
                                    <tr>
                                      {razUi.cols.map((col) => (
                                        <th key={col} className="px-3 py-2">
                                          {col}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#EEF3EC] text-[#3E4C3B]">
                                    {RAZ_KIDS_LEVEL_SPECS.map((spec) => (
                                      <tr
                                        key={spec.id}
                                        onClick={() => handleOpenBookDetail(spec.id)}
                                        className="cursor-pointer transition-colors hover:bg-[#F7FBF5]"
                                      >
                                        <td className="px-3 py-2 font-bold text-[#2F3E2D]">
                                          Level {spec.levelCode}
                                        </td>
                                        <td className="px-3 py-2 tabular-nums text-[#556651]">
                                          {spec.ageRange}
                                        </td>
                                        <td className="px-3 py-2 tabular-nums text-[#556651]">
                                          {spec.wordsPerBook} · {spec.lexileRange}
                                        </td>
                                        <td className="px-3 py-2 font-medium text-[#3F6B3C]">
                                          {spec.pairedPhonics}
                                        </td>
                                        <td className="px-3 py-2 font-bold tabular-nums text-[#6E4E10]">
                                          {spec.recommendedSessions} {rkUnits.sessions} ({spec.sessionDurationLabel.replace('buổi', rkUnits.perClass)})
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Horizontal Museum Exhibition Shelf Row */}
                        <div
                          ref={(node) => {
                            shelfRowRefs.current[series.id] = node;
                          }}
                          className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:gap-5"
                        >
                          {entries.map((entry) => (
                            <div key={entry.level.id} className="snap-start">
                              <BookPedestalCard
                                entry={entry}
                                ui={ui}
                                onSelect={handleOpenBookDetail}
                              />
                            </div>
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )
      ) : activeTab === 'phonicsRoadmap' ? (
        <div className="kp-motion-panel relative flex-1 overflow-y-auto bg-[#FCF9F0] px-4 py-6 sm:px-6">
          <FeltMotifWatermark variant="study" />
          <div className="relative z-10 mx-auto max-w-4xl">
            <CurriculumRoadmap
              lang={lang}
              mode="roadmap"
              onChoosePlanForEnrollment={(planId) => onChoosePlanForEnrollment(planId)}
            />
          </div>
        </div>
      ) : activeTab === 'montessori' ? (
        <div
          className="kp-motion-panel relative flex-1 overflow-y-auto bg-[#F8FAF3] px-4 py-6 sm:px-6"
          data-testid="library-montessori-standalone"
        >
          <FeltMotifWatermark variant="garden" />
          <div className="relative z-10 mx-auto max-w-4xl space-y-5">
            <div className="rounded-3xl border border-[#B8CE9C] bg-white/95 p-6 shadow-xs">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF4E3] px-3 py-1 text-[11px] font-bold text-[#4E6E2B]">
                <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{montUi.eyebrow}</span>
              </div>
              <h3 className="font-display mt-3 text-xl font-bold text-[#2F3E2D] sm:text-2xl">
                {montUi.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4C5C48]">{montUi.intro}</p>
              <div className="mt-3 rounded-2xl border border-[#D8E5C8] bg-[#F6FAF0] px-4 py-2.5 text-xs font-medium text-[#465E30]">
                {montUi.noteBanner}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {montUi.areas.map((area) => (
                <div
                  key={area.age}
                  className="kp-card-lift flex flex-col justify-between rounded-2xl border border-[#C8DAB0] bg-[#FFFDF8] p-5 shadow-xs"
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wide text-[#5C8035]">
                      {area.age}
                    </div>
                    <h4 className="font-display mt-1 text-base font-bold text-[#2F3E2D]">
                      {area.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-[#4C5C48]">{area.focus}</p>
                    <p className="mt-2.5 rounded-xl bg-[#F2F7EA] px-3 py-2 text-[11px] leading-relaxed text-[#3F5726]">
                      {area.activities}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onChoosePlanForEnrollment('bilingual-montessori', montUi.title)}
                className="kp-pressable inline-flex min-h-[42px] items-center gap-2 rounded-2xl bg-[#5C8035] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#4B6B29] cursor-pointer"
              >
                <Sprout className="h-4 w-4" aria-hidden="true" />
                <span>{montUi.ctaLabel}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="kp-motion-panel relative flex-1 overflow-y-auto bg-[#FCF9F0] px-4 py-6 sm:px-6">
          <FeltMotifWatermark variant="study" />
          <div className="relative z-10 mx-auto max-w-5xl space-y-6">
            <SmartPlacementAdvisor
              lang={lang}
              onInspectBookLevel={(levelId) => {
                setActiveTab('library');
                setSelectedLevelId(levelId);
              }}
              onOpenMontessoriTab={() => setActiveTab('montessori')}
              onBookPlan={(planId, goalSummary) => onChoosePlanForEnrollment(planId, goalSummary)}
            />
            <GreatWritingToolsTab
              levels={gwLevels}
              placementCopy={gwBundle.placement}
              calculatorCopy={gwBundle.calculator}
              initialSelectedLevelId="gw-f"
              onInspectBookLevel={(levelId) => {
                setActiveTab('library');
                setSelectedLevelId(levelId);
              }}
              onBookAssessment={(_levelId, goalSummary) =>
                onChoosePlanForEnrollment('great-writing-assessment', goalSummary)
              }
            />
            <GreatWritingDigitalSection
              digitalCopy={gwBundle.digitalCompanion}
              compact
            />
          </div>
        </div>
      )}

      {/* Admin Book & Cover Manager Modal */}
      <AdminBookManagerModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        lang={lang}
        catalog={catalog}
        onCatalogUpdated={(nextCatalog) => setCatalog(nextCatalog)}
      />
    </div>
  );
};
