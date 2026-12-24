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
  const [mobileSlideBySeries, setMobileSlideBySeries] = useState<Record<string, number>>({});

  const stepMobileShelf = (seriesId: string, total: number, delta: number) => {
    if (total <= 1) return;
    setMobileSlideBySeries((prev) => ({
      ...prev,
      [seriesId]: ((prev[seriesId] ?? 0) + delta + total) % total,
    }));
  };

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
      className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-[#F4F8FA] text-[#1E3538]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-library-heading"
      data-testid="book-library-overlay"
    >
      {/* Crisp colorful pastel book-spine accent ribbon */}
      <div
        aria-hidden="true"
        className="flex h-2 shrink-0 w-full items-stretch bg-white"
      >
        {[
          'w-[7%] bg-[#4A9E82]',
          'w-[5%] bg-[#5EA4C6]',
          'w-[8%] bg-[#E07D70]',
          'w-[5%] bg-[#8B8DC7]',
          'w-[7%] bg-[#6BBFA4]',
          'w-[6%] bg-[#7BBCE0]',
          'w-[8%] bg-[#EC9E8F]',
          'w-[5%] bg-[#A5A7D8]',
          'w-[7%] bg-[#4A9E82]',
          'w-[6%] bg-[#5EA4C6]',
          'w-[7%] bg-[#E07D70]',
          'w-[5%] bg-[#8B8DC7]',
          'w-[7%] bg-[#6BBFA4]',
          'w-[6%] bg-[#7BBCE0]',
          'w-[6%] bg-[#EC9E8F]',
          'w-[5%] bg-[#A5A7D8]',
        ].map((cls, i) => (
          <span key={i} className={`${cls} border-r border-white/60`} />
        ))}
      </div>
      {/* Ultra-slim single-row Library Top Bar (~48px) */}
      <header className="shrink-0 border-b border-[#CFE0E6] bg-white/95 px-3 py-1.5 backdrop-blur-xs sm:px-5">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              data-testid="library-back-to-town"
              aria-label={ui.backToTown}
              className="kp-pressable inline-flex h-8 shrink-0 items-center gap-1 rounded-xl border border-[#B8D4DC] bg-[#F4F9FB] px-2.5 text-xs font-bold text-[#224A54] hover:bg-[#E7F2F6] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#4E7B4C]" aria-hidden="true" />
              <span className="hidden sm:inline">{ui.backToTown}</span>
            </button>
            <h2
              id="book-library-heading"
              className="hidden sm:block font-display truncate text-sm font-bold text-[#1F3A3D] sm:text-base"
            >
              {ui.headerTitle}
            </h2>
          </div>

          <div className="flex min-w-0 flex-1 sm:flex-none shrink-0 items-center justify-end gap-1.5">
            <div
              role="tablist"
              className="flex max-w-full sm:max-w-none items-center gap-0.5 overflow-x-auto rounded-xl border border-[#7CA678]/35 bg-white p-0.5"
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
            className="relative flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 sm:px-6 sm:py-7"
            data-testid="book-library-gallery"
          >
            <FeltMotifWatermark variant="study" />
            <div className="relative z-10 mx-auto w-full min-w-0 max-w-[1400px] space-y-6">
              {/* Airy Book Library Showcase Intro Banner */}
              <div className="overflow-hidden rounded-3xl border border-[#CFE0E6] bg-white shadow-[0_8px_24px_rgba(32,72,88,0.06)]">
                <div className="flex flex-col sm:flex-row sm:items-stretch">
                  <FeltStudyCornerBanner
                    className="h-36 w-full shrink-0 sm:h-auto sm:w-52"
                    alt={ui.introHeading}
                  />
                  <div className="min-w-0 flex-1 px-4 py-4 sm:px-6 sm:py-5">
                    <div className="inline-block rounded-full bg-[#E5F4FA] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#2A7296]">
                      {ui.introEyebrow}
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#1B3A42] sm:text-xl">
                      {ui.introHeading}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#48636B] sm:text-[13px]">
                      {ui.introBody}
                    </p>
                  </div>
                </div>
              </div>

              {/* Multi-Criteria Filter Bar */}
              <section
                aria-label="Filter books"
                className="min-w-0 max-w-full rounded-2xl border border-[#CFE0E6] bg-white p-3.5 shadow-xs sm:p-4"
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
                          {code === 'F' ? 'Foundations' : code.startsWith('Stage') ? code : `Level ${code}`}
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
                <div className="min-w-0 max-w-full space-y-7">
                  {groupedBySeries.map((entries, shelfIdx) => {
                    const series = localizeBookSeries(entries[0].series, lang);
                    const spinePalettes = [
                      { accent: '#3C8A64', soft: '#EEF8F3', border: '#BFE3CF', badge: 'bg-[#E3F5EB] text-[#236647]' },
                      { accent: '#3A84A8', soft: '#EFF7FB', border: '#BDDCEB', badge: 'bg-[#E5F4FA] text-[#225F7D]' },
                      { accent: '#CC6B5C', soft: '#FDF4F2', border: '#F0CFC9', badge: 'bg-[#FCEEEB] text-[#9A4234]' },
                      { accent: '#666AB0', soft: '#F4F4FC', border: '#D4D6F0', badge: 'bg-[#EFEFFB] text-[#454887]' },
                    ];
                    const palette = spinePalettes[shelfIdx % spinePalettes.length];
                    const mobileIdx = (mobileSlideBySeries[series.id] ?? 0) % entries.length;
                    const activeMobileEntry = entries[mobileIdx] ?? entries[0];

                    return (
                      <section
                        key={series.id}
                        data-testid={`series-shelf-${series.id}`}
                        className="relative min-w-0 max-w-full overflow-hidden rounded-3xl border bg-white p-4 shadow-[0_10px_28px_rgba(32,72,88,0.06)] sm:p-6"
                        style={{ borderColor: palette.border }}
                      >
                        {/* Colored vertical book-spine bar on the left edge */}
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 top-0 w-1.5"
                          style={{ backgroundColor: palette.accent }}
                        />

                        <div
                          className="flex flex-wrap items-end justify-between gap-3 border-b pb-4 pl-2"
                          style={{ borderColor: palette.border }}
                        >
                          <div className="min-w-0 max-w-3xl flex-1">
                            <span
                              className={`inline-block max-w-full break-words rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider ${palette.badge}`}
                            >
                              {series.publisher} · {series.subject} · {series.category}
                            </span>
                            <h3 className="mt-2 font-display text-xl font-bold text-[#1B3A42] sm:text-2xl">
                              {series.title}
                            </h3>
                            {series.subtitle && (
                              <p className="mt-0.5 text-xs font-semibold text-[#4D6A73] sm:text-sm">
                                {series.subtitle}
                              </p>
                            )}
                            {series.description && (
                              <p className="mt-1.5 text-xs leading-relaxed text-[#4F6870]">
                                {series.description}
                              </p>
                            )}
                          </div>

                          {/* Desktop Shelf Horizontal Scroll Controls */}
                          {entries.length > 3 && (
                            <div className="hidden items-center gap-1.5 md:flex">
                              <button
                                type="button"
                                onClick={() => scrollShelf(series.id, -1)}
                                aria-label={`Scroll ${series.title} left`}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CFE0E6] bg-white text-[#234A54] hover:bg-[#EFF7FA] cursor-pointer"
                              >
                                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => scrollShelf(series.id, 1)}
                                aria-label={`Scroll ${series.title} right`}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CFE0E6] bg-white text-[#234A54] hover:bg-[#EFF7FA] cursor-pointer"
                              >
                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Oxford Phonics World 3-step learning cycle (zero mobile overflow!) */}
                        {series.id === 'series-oxford-phonics' && (
                          <div
                            data-testid="shelf-oxford-routine"
                            className="mt-4 min-w-0 max-w-full rounded-2xl border border-[#BFE3CF] bg-[#F2FAF5] p-3.5 sm:p-4"
                          >
                            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                              <div className="min-w-0 flex-1">
                                <div className="font-display text-sm font-bold text-[#1B4232]">
                                  {ui.oxfordRoutine.title}
                                </div>
                                <p className="text-xs text-[#436557]">{ui.oxfordRoutine.subtitle}</p>
                              </div>
                              {entries[0]?.level.order_set_url && (
                                <a
                                  href={entries[0].level.order_set_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-order-set-link"
                                  className="inline-flex min-h-[38px] max-w-full items-center justify-center gap-1.5 rounded-xl border border-[#8ACBA8] bg-white px-3.5 py-2 text-center text-xs font-bold text-[#226145] shadow-xs transition-colors hover:bg-[#E7F6EE] whitespace-normal break-words"
                                >
                                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="min-w-0 break-words">{ui.purchase.orderSetFullLabel}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
                                </a>
                              )}
                            </div>

                            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                              {ui.oxfordRoutine.steps.map((step) => (
                                <div
                                  key={step.title}
                                  className="min-w-0 rounded-xl border border-[#D4EADF] bg-white px-3.5 py-2.5"
                                >
                                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#3C8A64]">
                                    {step.tag}
                                  </div>
                                  <div className="mt-0.5 font-display text-xs font-bold text-[#1B3A42]">
                                    {step.title}
                                  </div>
                                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#4C656C]">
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
                            className="mt-4 min-w-0 max-w-full rounded-2xl border border-[#BDDCEB] bg-[#F1F8FC] p-3.5 sm:p-4"
                          >
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                              <div className="min-w-0 max-w-2xl flex-1">
                                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-[#1F4A66]">
                                  <Sparkles className="h-4 w-4 shrink-0 text-[#3A84A8]" aria-hidden="true" />
                                  <span>{razUi.gwSparkTitle}</span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[#446478]">
                                  {razUi.gwSparkDesc}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={GREAT_WRITING_ORDER_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-gw-order-link"
                                  className="inline-flex min-h-[38px] max-w-full items-center gap-1.5 rounded-xl border border-[#8AC2DC] bg-white px-3.5 py-2 text-xs font-bold text-[#215C7C] shadow-xs transition-colors hover:bg-[#E5F4FA] whitespace-normal break-words"
                                >
                                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="min-w-0 break-words">{razUi.gwOrderBtn}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
                                </a>
                                <a
                                  href={NGL_SPARK_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-gw-spark-link"
                                  className="inline-flex min-h-[38px] max-w-full items-center gap-1.5 rounded-xl bg-[#3A84A8] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#2F7091] whitespace-normal break-words"
                                >
                                  <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="min-w-0 break-words">{razUi.gwSparkBtn}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0 opacity-85" aria-hidden="true" />
                                </a>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Oxford Reading Tree Read & Play 3-step routine + Standardized Stage Matrix */}
                        {series.id === 'series-raz-kids' && (
                          <div
                            data-testid="shelf-raz-kids-routine"
                            className="mt-4 min-w-0 max-w-full space-y-4 rounded-2xl border border-[#F0CFC9] bg-[#FDF5F3] p-3.5 sm:p-4"
                          >
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                              <div className="min-w-0 max-w-2xl flex-1">
                                <div className="font-display text-sm font-bold text-[#6E2F26]">
                                  {razUi.routineTitle}
                                </div>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#7D4C44]">
                                  {razUi.routineSubtitle}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={RAZ_KIDS_ORDER_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-raz-kids-order-link"
                                  className="inline-flex min-h-[38px] max-w-full items-center gap-1.5 rounded-xl border border-[#E6B2AA] bg-white px-3.5 py-2 text-xs font-bold text-[#9A4234] shadow-xs transition-colors hover:bg-[#FCECE9] whitespace-normal break-words"
                                >
                                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="min-w-0 break-words">{razUi.orderBtn}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
                                </a>
                                <a
                                  href={RAZ_KIDS_OFFICIAL_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid="shelf-raz-kids-site-link"
                                  className="inline-flex min-h-[38px] max-w-full items-center gap-1.5 rounded-xl bg-[#CC6B5C] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B6584A] whitespace-normal break-words"
                                >
                                  <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="min-w-0 break-words">{razUi.siteBtn}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0 opacity-85" aria-hidden="true" />
                                </a>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                              {razUi.steps.map((step) => (
                                <div
                                  key={step.title}
                                  className="min-w-0 rounded-xl border border-[#F0DCD8] bg-white px-3.5 py-2.5"
                                >
                                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#CC6B5C]">
                                    {step.tag}
                                  </div>
                                  <div className="mt-0.5 font-display text-xs font-bold text-[#2A3B3F]">
                                    {step.title}
                                  </div>
                                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#52656A]">
                                    {step.desc}
                                  </p>
                                </div>
                              ))}
                            </div>

                            {/* Standardized Oxford Reading Tree Curriculum Table */}
                            <div className="overflow-hidden rounded-xl border border-[#EED7D2] bg-white">
                              <div className="border-b border-[#F4E6E3] bg-[#FFF9F8] px-3.5 py-2 font-display text-xs font-bold text-[#5C2B24]">
                                {razUi.tableTitle}
                              </div>
                              <div className="overflow-x-auto">
                                <table className="w-full min-w-[640px] text-left text-xs">
                                  <thead className="bg-[#FDF4F2] text-[11px] font-bold text-[#7D4C44]">
                                    <tr>
                                      {razUi.cols.map((col) => (
                                        <th key={col} className="px-3 py-2">
                                          {col}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#F5EAE7] text-[#354B50]">
                                    {RAZ_KIDS_LEVEL_SPECS.map((spec) => (
                                      <tr
                                        key={spec.id}
                                        onClick={() => handleOpenBookDetail(spec.id)}
                                        className="cursor-pointer transition-colors hover:bg-[#FDF7F5]"
                                      >
                                        <td className="px-3 py-2 font-bold text-[#1B3A42]">
                                          {spec.levelCode}
                                        </td>
                                        <td className="px-3 py-2 tabular-nums text-[#4E6970]">
                                          {spec.ageRange}
                                        </td>
                                        <td className="px-3 py-2 tabular-nums text-[#4E6970]">
                                          {spec.wordsPerBook} · {spec.lexileRange}
                                        </td>
                                        <td className="px-3 py-2 font-medium text-[#2F7556]">
                                          {spec.pairedPhonics}
                                        </td>
                                        <td className="px-3 py-2 font-bold tabular-nums text-[#9A4234]">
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

                        {/* MOBILE (< sm): Single-book looping spotlight carousel with Left/Right circular arrows */}
                        <div className="mt-5 sm:hidden">
                          <div className="relative flex items-center gap-2">
                            {entries.length > 1 && (
                              <button
                                type="button"
                                onClick={() => stepMobileShelf(series.id, entries.length, -1)}
                                data-testid={`shelf-mobile-prev-${series.id}`}
                                aria-label={`Previous book in ${series.title}`}
                                className="kp-pressable flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 bg-white text-[#1E3B42] shadow-md cursor-pointer"
                                style={{ borderColor: palette.border }}
                              >
                                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                              </button>
                            )}
                            <div
                              key={activeMobileEntry.level.id}
                              className="kp-motion-panel min-w-0 flex-1"
                            >
                              <BookPedestalCard
                                entry={activeMobileEntry}
                                ui={ui}
                                onSelect={handleOpenBookDetail}
                              />
                            </div>
                            {entries.length > 1 && (
                              <button
                                type="button"
                                onClick={() => stepMobileShelf(series.id, entries.length, 1)}
                                data-testid={`shelf-mobile-next-${series.id}`}
                                aria-label={`Next book in ${series.title}`}
                                className="kp-pressable flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 bg-white text-[#1E3B42] shadow-md cursor-pointer"
                                style={{ borderColor: palette.border }}
                              >
                                <ChevronRight className="h-5 w-5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                          {entries.length > 1 && (
                            <div className="mt-3 flex items-center justify-center gap-2">
                              <div className="flex items-center gap-1.5">
                                {entries.map((entry, idx) => (
                                  <button
                                    key={entry.level.id}
                                    type="button"
                                    onClick={() =>
                                      setMobileSlideBySeries((prev) => ({
                                        ...prev,
                                        [series.id]: idx,
                                      }))
                                    }
                                    aria-label={`Book ${idx + 1} of ${entries.length}`}
                                    className="h-2 rounded-full transition-all cursor-pointer"
                                    style={{
                                      width: idx === mobileIdx ? 20 : 8,
                                      backgroundColor:
                                        idx === mobileIdx ? palette.accent : '#CFDDE2',
                                    }}
                                  />
                                ))}
                              </div>
                              <span className="text-[11px] font-bold text-[#526D75] tabular-nums">
                                {mobileIdx + 1} / {entries.length}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* DESKTOP (>= sm): Airy Horizontal Museum Shelf Row */}
                        <div
                          ref={(node) => {
                            shelfRowRefs.current[series.id] = node;
                          }}
                          className="mt-5 hidden snap-x snap-mandatory gap-5 overflow-x-auto pb-2 sm:flex"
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
        <div className="kp-motion-panel relative flex-1 overflow-x-hidden overflow-y-auto bg-[#F4F8FA] px-4 py-6 sm:px-6">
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
        <div className="kp-motion-panel relative flex-1 overflow-x-hidden overflow-y-auto bg-[#F4F8FA] px-4 py-6 sm:px-6">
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
