import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ImagePlus,
  KeyRound,
  Layers,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BOOK_LIBRARY_UI } from '../../data/bookLibraryUi';
import { LIBRARY_DISCREET_ACCESS_UI } from '../../data/libraryLocalization';
import type { LangCode } from '../../data/translations';
import {
  BookLesson,
  BookLessonType,
  BookLevel,
  BookLibraryCatalog,
  BookSeries,
  BookUnit,
  getLessonsForUnit,
  getLevelsForSeries,
  getUnitsForLevel,
} from '../../utils/bookLibrary';
import {
  getCachedCalendarTokens,
  initGoogleCalendarAuth,
  signInWithGoogleCalendar,
  signOutGoogleCalendar,
} from '../../utils/googleCalendarAuth';

interface AdminBookManagerModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  catalog: BookLibraryCatalog;
  onCatalogUpdated: (nextCatalog: BookLibraryCatalog) => void;
}

type AdminManagerTab = 'series' | 'levels' | 'units' | 'lessons';

type DeleteTarget =
  | { kind: 'series'; id: string; label: string }
  | { kind: 'level'; id: string; label: string }
  | { kind: 'unit'; id: string; label: string }
  | { kind: 'lesson'; id: string; label: string };

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Invalid file read result'));
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export const AdminBookManagerModal: React.FC<AdminBookManagerModalProps> = ({
  open,
  onClose,
  lang,
  catalog,
  onCatalogUpdated,
}) => {
  const ui = (BOOK_LIBRARY_UI[lang] ?? BOOK_LIBRARY_UI.en).admin;
  const gateUi = LIBRARY_DISCREET_ACCESS_UI[lang] ?? LIBRARY_DISCREET_ACCESS_UI.en;

  const [authIdToken, setAuthIdToken] = useState<string | null>(null);
  const [adminTokenInput, setAdminTokenInput] = useState('');
  const [adminAuthorized, setAdminAuthorized] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminManagerTab>('series');
  const [busy, setBusy] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DeleteTarget | null>(null);

  // Selection IDs across hierarchy
  const [selectedSeriesId, setSelectedSeriesId] = useState<string>(() => catalog.series[0]?.id ?? '');
  const [selectedLevelId, setSelectedLevelId] = useState<string>('');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');

  // Mode: editing existing vs creating new
  const [creatingSeries, setCreatingSeries] = useState(false);
  const [creatingLevel, setCreatingLevel] = useState(false);
  const [creatingUnit, setCreatingUnit] = useState(false);
  const [creatingLesson, setCreatingLesson] = useState(false);

  // Series form
  const [seriesForm, setSeriesForm] = useState({
    title: '',
    subtitle: '',
    publisher: '',
    subject: '',
    category: '',
    age_group_summary: '',
    description: '',
    cover_image_url: '' as string,
    accent_color_hex: '#4E7B4C',
  });

  // Level form
  const [levelForm, setLevelForm] = useState({
    level_number: 1,
    level_code: '1',
    level_name: '',
    subtitle: '',
    age_group: '',
    isbn: '',
    description: '',
    prerequisites: '',
    learning_objectives_text: '',
    expected_outcomes_text: '',
    cover_image_url: '' as string,
    sample_pages: [] as string[],
    accent_color_hex: '#4E7B4C',
  });

  // Unit form
  const [unitForm, setUnitForm] = useState({
    unit_number: 1,
    unit_title: '',
    description: '',
    learning_objectives_text: '',
    vocabulary_text: '',
    skills_text: '',
    activities_text: '',
    outcomes_text: '',
    recommended_lesson_count: 2,
    estimated_duration_minutes: 120,
    sample_pages: [] as string[],
  });

  // Lesson form
  const [lessonForm, setLessonForm] = useState({
    lesson_number: 1,
    lesson_type: 'lesson' as BookLessonType,
    lesson_title: '',
    learning_content: '',
    learning_outcomes_text: '',
  });

  const buildHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = {};
    const cached = getCachedCalendarTokens();
    const idTok = authIdToken || cached.idToken;
    if (idTok) {
      headers['X-Firebase-Id-Token'] = idTok;
      headers['Authorization'] = `Bearer ${idTok}`;
    } else if (adminTokenInput.trim()) {
      headers['Authorization'] = `Bearer ${adminTokenInput.trim()}`;
    }
    return headers;
  }, [adminTokenInput, authIdToken]);

  const verifyAdminSession = useCallback(
    async (explicitHeaders?: Record<string, string>) => {
      const headers = explicitHeaders ?? buildHeaders();
      if (!headers['X-Firebase-Id-Token'] && !headers['Authorization']) {
        setAdminAuthorized(false);
        return false;
      }
      setAuthBusy(true);
      setAuthError('');
      try {
        const res = await fetch('/api/calendar/admin/status', { headers, cache: 'no-store' });
        if (res.ok) {
          setAdminAuthorized(true);
          return true;
        }
        setAdminAuthorized(false);
        setAuthError(gateUi.authFailed);
        return false;
      } catch {
        setAdminAuthorized(false);
        setAuthError(gateUi.authFailed);
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [buildHeaders]
  );

  useEffect(() => {
    if (!open) return;
    const unsub = initGoogleCalendarAuth(
      (user, idToken) => {
        if (idToken) {
          setAuthIdToken(idToken);
          setAdminEmail(user.email || null);
          void verifyAdminSession({
            'X-Firebase-Id-Token': idToken,
            Authorization: `Bearer ${idToken}`,
          });
        }
      },
      () => {
        setAuthIdToken(null);
      }
    );
    return () => unsub();
  }, [open, verifyAdminSession]);

  const seriesLevels = useMemo(
    () => (selectedSeriesId ? getLevelsForSeries(catalog, selectedSeriesId) : []),
    [catalog, selectedSeriesId]
  );

  const levelUnits = useMemo(
    () => (selectedLevelId ? getUnitsForLevel(catalog, selectedLevelId) : []),
    [catalog, selectedLevelId]
  );

  const unitLessons = useMemo(
    () => (selectedUnitId ? getLessonsForUnit(catalog, selectedUnitId) : []),
    [catalog, selectedUnitId]
  );

  // Keep selections valid when catalog updates
  useEffect(() => {
    if (!selectedSeriesId || !catalog.series.some((s) => s.id === selectedSeriesId)) {
      setSelectedSeriesId(catalog.series[0]?.id ?? '');
    }
  }, [catalog.series, selectedSeriesId]);

  useEffect(() => {
    if (seriesLevels.length > 0 && !seriesLevels.some((l) => l.id === selectedLevelId)) {
      setSelectedLevelId(seriesLevels[0].id);
    } else if (seriesLevels.length === 0) {
      setSelectedLevelId('');
    }
  }, [selectedLevelId, seriesLevels]);

  useEffect(() => {
    if (levelUnits.length > 0 && !levelUnits.some((u) => u.id === selectedUnitId)) {
      setSelectedUnitId(levelUnits[0].id);
    } else if (levelUnits.length === 0) {
      setSelectedUnitId('');
    }
  }, [levelUnits, selectedUnitId]);

  useEffect(() => {
    if (unitLessons.length > 0 && !unitLessons.some((ls) => ls.id === selectedLessonId)) {
      setSelectedLessonId(unitLessons[0].id);
    } else if (unitLessons.length === 0) {
      setSelectedLessonId('');
    }
  }, [selectedLessonId, unitLessons]);

  // Populate Series form
  useEffect(() => {
    if (creatingSeries) return;
    const s: BookSeries | undefined = catalog.series.find((x) => x.id === selectedSeriesId);
    if (!s) return;
    setSeriesForm({
      title: s.title,
      subtitle: s.subtitle,
      publisher: s.publisher,
      subject: s.subject,
      category: s.category,
      age_group_summary: s.age_group_summary,
      description: s.description,
      cover_image_url: s.cover_image_url ?? '',
      accent_color_hex: s.accent_color_hex || '#4E7B4C',
    });
  }, [catalog.series, creatingSeries, selectedSeriesId]);

  // Populate Level form
  useEffect(() => {
    if (creatingLevel) return;
    const lvl: BookLevel | undefined = catalog.levels.find((x) => x.id === selectedLevelId);
    if (!lvl) return;
    setLevelForm({
      level_number: lvl.level_number,
      level_code: lvl.level_code,
      level_name: lvl.level_name,
      subtitle: lvl.subtitle,
      age_group: lvl.age_group,
      isbn: lvl.isbn,
      description: lvl.description,
      prerequisites: lvl.prerequisites,
      learning_objectives_text: lvl.learning_objectives.join('\n'),
      expected_outcomes_text: lvl.expected_outcomes.join('\n'),
      cover_image_url: lvl.cover_image_url ?? '',
      sample_pages: [...lvl.sample_pages],
      accent_color_hex: lvl.accent_color_hex || '#4E7B4C',
    });
  }, [catalog.levels, creatingLevel, selectedLevelId]);

  // Populate Unit form
  useEffect(() => {
    if (creatingUnit) return;
    const u: BookUnit | undefined = catalog.units.find((x) => x.id === selectedUnitId);
    if (!u) return;
    setUnitForm({
      unit_number: u.unit_number,
      unit_title: u.unit_title,
      description: u.description,
      learning_objectives_text: u.learning_objectives.join('\n'),
      vocabulary_text: u.vocabulary_concepts.join(', '),
      skills_text: u.skills_focus.join('\n'),
      activities_text: u.activities.join('\n'),
      outcomes_text: u.expected_outcomes.join('\n'),
      recommended_lesson_count: u.recommended_lesson_count,
      estimated_duration_minutes: u.estimated_duration_minutes,
      sample_pages: [...u.sample_pages],
    });
  }, [catalog.units, creatingUnit, selectedUnitId]);

  // Populate Lesson form
  useEffect(() => {
    if (creatingLesson) return;
    const ls: BookLesson | undefined = catalog.lessons.find((x) => x.id === selectedLessonId);
    if (!ls) return;
    setLessonForm({
      lesson_number: ls.lesson_number,
      lesson_type: ls.lesson_type,
      lesson_title: ls.lesson_title,
      learning_content: ls.learning_content,
      learning_outcomes_text: ls.learning_outcomes.join('\n'),
    });
  }, [catalog.lessons, creatingLesson, selectedLessonId]);

  const handleUploadImageFile = async (
    file: File,
    onSuccessUrl: (imageUrl: string) => void
  ) => {
    setUploadingImage(true);
    setFeedback(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/api/admin/library/upload-cover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...buildHeaders(),
        },
        body: JSON.stringify({ fileName: file.name, dataUrl }),
      });
      const json = (await res.json()) as { ok?: boolean; imageUrl?: string; error?: string };
      if (!res.ok || !json.ok || !json.imageUrl) {
        setFeedback({ kind: 'err', text: json.error || 'Image upload failed.' });
        return;
      }
      onSuccessUrl(json.imageUrl);
      setFeedback({ kind: 'ok', text: `Uploaded: ${json.imageUrl}` });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to upload cover image.',
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveSeries = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const url = creatingSeries
        ? '/api/admin/library/series'
        : `/api/admin/library/series/${encodeURIComponent(selectedSeriesId)}`;
      const res = await fetch(url, {
        method: creatingSeries ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json', ...buildHeaders() },
        body: JSON.stringify({
          ...seriesForm,
          cover_image_url: seriesForm.cover_image_url || null,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        series?: BookSeries;
        catalog?: BookLibraryCatalog;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.catalog) {
        setFeedback({ kind: 'err', text: json.error || 'Could not save series.' });
        return;
      }
      onCatalogUpdated(json.catalog);
      if (creatingSeries && json.series) {
        setSelectedSeriesId(json.series.id);
        setCreatingSeries(false);
      }
      setFeedback({ kind: 'ok', text: 'Series saved to library database.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const payload = {
        book_series_id: selectedSeriesId,
        level_number: Number(levelForm.level_number),
        level_code: levelForm.level_code,
        level_name: levelForm.level_name,
        subtitle: levelForm.subtitle,
        age_group: levelForm.age_group,
        isbn: levelForm.isbn,
        description: levelForm.description,
        prerequisites: levelForm.prerequisites,
        learning_objectives: levelForm.learning_objectives_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        expected_outcomes: levelForm.expected_outcomes_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        cover_image_url: levelForm.cover_image_url || null,
        sample_pages: levelForm.sample_pages,
        accent_color_hex: levelForm.accent_color_hex,
      };
      const url = creatingLevel
        ? '/api/admin/library/levels'
        : `/api/admin/library/levels/${encodeURIComponent(selectedLevelId)}`;
      const res = await fetch(url, {
        method: creatingLevel ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json', ...buildHeaders() },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        level?: BookLevel;
        catalog?: BookLibraryCatalog;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.catalog) {
        setFeedback({ kind: 'err', text: json.error || 'Could not save level.' });
        return;
      }
      onCatalogUpdated(json.catalog);
      if (creatingLevel && json.level) {
        setSelectedLevelId(json.level.id);
        setCreatingLevel(false);
      }
      setFeedback({ kind: 'ok', text: 'Book level & cover saved to database.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const payload = {
        book_level_id: selectedLevelId,
        unit_number: Number(unitForm.unit_number),
        unit_title: unitForm.unit_title,
        description: unitForm.description,
        learning_objectives: unitForm.learning_objectives_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        vocabulary_concepts: unitForm.vocabulary_text
          .split(/[,\n]/)
          .map((s) => s.trim())
          .filter(Boolean),
        skills_focus: unitForm.skills_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        activities: unitForm.activities_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        expected_outcomes: unitForm.outcomes_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        recommended_lesson_count: Number(unitForm.recommended_lesson_count),
        estimated_duration_minutes: Number(unitForm.estimated_duration_minutes),
        sample_pages: unitForm.sample_pages,
      };
      const url = creatingUnit
        ? '/api/admin/library/units'
        : `/api/admin/library/units/${encodeURIComponent(selectedUnitId)}`;
      const res = await fetch(url, {
        method: creatingUnit ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json', ...buildHeaders() },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        unit?: BookUnit;
        catalog?: BookLibraryCatalog;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.catalog) {
        setFeedback({ kind: 'err', text: json.error || 'Could not save unit.' });
        return;
      }
      onCatalogUpdated(json.catalog);
      if (creatingUnit && json.unit) {
        setSelectedUnitId(json.unit.id);
        setCreatingUnit(false);
      }
      setFeedback({ kind: 'ok', text: 'Unit saved to library database.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const payload = {
        unit_id: selectedUnitId,
        lesson_number: Number(lessonForm.lesson_number),
        lesson_type: lessonForm.lesson_type,
        lesson_title: lessonForm.lesson_title,
        learning_content: lessonForm.learning_content,
        learning_outcomes: lessonForm.learning_outcomes_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const url = creatingLesson
        ? '/api/admin/library/lessons'
        : `/api/admin/library/lessons/${encodeURIComponent(selectedLessonId)}`;
      const res = await fetch(url, {
        method: creatingLesson ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json', ...buildHeaders() },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        lesson?: BookLesson;
        catalog?: BookLibraryCatalog;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.catalog) {
        setFeedback({ kind: 'err', text: json.error || 'Could not save lesson.' });
        return;
      }
      onCatalogUpdated(json.catalog);
      if (creatingLesson && json.lesson) {
        setSelectedLessonId(json.lesson.id);
        setCreatingLesson(false);
      }
      setFeedback({ kind: 'ok', text: 'Lesson saved to library database.' });
    } finally {
      setBusy(false);
    }
  };

  const executeConfirmedDelete = async () => {
    if (!pendingDelete) return;
    setBusy(true);
    setFeedback(null);
    try {
      const endpointMap = {
        series: `/api/admin/library/series/${encodeURIComponent(pendingDelete.id)}`,
        level: `/api/admin/library/levels/${encodeURIComponent(pendingDelete.id)}`,
        unit: `/api/admin/library/units/${encodeURIComponent(pendingDelete.id)}`,
        lesson: `/api/admin/library/lessons/${encodeURIComponent(pendingDelete.id)}`,
      } as const;
      const res = await fetch(endpointMap[pendingDelete.kind], {
        method: 'DELETE',
        headers: buildHeaders(),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        catalog?: BookLibraryCatalog;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.catalog) {
        setFeedback({ kind: 'err', text: json.error || 'Delete failed.' });
        return;
      }
      onCatalogUpdated(json.catalog);
      setFeedback({ kind: 'ok', text: `Deleted "${pendingDelete.label}".` });
      setPendingDelete(null);
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2A1E]/70 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-book-manager-heading"
      data-testid="admin-book-manager-modal"
    >
      <div className={`kp-motion-modal flex max-h-[92vh] w-full ${adminAuthorized ? 'max-w-5xl' : 'max-w-md'} flex-col overflow-hidden rounded-3xl border border-[#C8A252]/45 bg-[#FFFDF8] text-[#2F3E2D] shadow-2xl`}>
        {/* Header */}
        <header className="flex items-start justify-between gap-3 border-b border-[#E3D9C7] bg-[#FAF6ED] px-5 py-4">
          <div>
            <h3
              id="admin-book-manager-heading"
              className="font-display text-base font-bold text-[#2F3E2D] sm:text-lg"
            >
              {adminAuthorized ? ui.panelTitle : gateUi.gateTitle}
            </h3>
            {adminAuthorized && (
              <p className="mt-0.5 text-xs text-[#5A6D54]">{ui.panelSubtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {adminAuthorized && (
              <button
                type="button"
                onClick={async () => {
                  setAdminAuthorized(false);
                  setAdminTokenInput('');
                  setAuthIdToken(null);
                  setAdminEmail(null);
                  await signOutGoogleCalendar().catch(() => undefined);
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-bold text-[#465742] hover:bg-[#FCEEEB] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ui.signOutBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close manager"
              data-testid="close-admin-book-manager"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#7CA678]/35 bg-white text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {!adminAuthorized ? (
            <div className="space-y-3.5 rounded-2xl border border-[#E5DCCB] bg-[#FAF6ED] p-5">
              <button
                type="button"
                disabled={authBusy}
                onClick={async () => {
                  setAuthBusy(true);
                  setAuthError('');
                  try {
                    const res = await signInWithGoogleCalendar();
                    setAuthIdToken(res.idToken);
                    setAdminEmail(res.user.email || null);
                    await verifyAdminSession({
                      'X-Firebase-Id-Token': res.idToken,
                      Authorization: `Bearer ${res.idToken}`,
                    });
                  } catch {
                    setAuthError(gateUi.authFailed);
                  } finally {
                    setAuthBusy(false);
                  }
                }}
                className="kp-pressable inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#4E7B4C] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#41683F] disabled:opacity-60 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>{gateUi.signInBtn}</span>
              </button>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!adminTokenInput.trim()) return;
                  void verifyAdminSession({
                    Authorization: `Bearer ${adminTokenInput.trim()}`,
                  });
                }}
                className="flex gap-2"
              >
                <input
                  type="password"
                  value={adminTokenInput}
                  onChange={(e) => setAdminTokenInput(e.target.value)}
                  placeholder={ui.tokenPlaceholder}
                  data-testid="admin-library-token-input"
                  className="min-h-[38px] flex-1 rounded-xl border border-[#DDD2BE] bg-white px-3 text-xs text-[#2F3E2D]"
                />
                <button
                  type="submit"
                  disabled={authBusy}
                  data-testid="admin-library-token-submit"
                  className="min-h-[38px] rounded-xl bg-[#274B6E] px-4 text-xs font-bold text-white hover:bg-[#1E3A57] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {ui.tokenConnectBtn}
                </button>
              </form>

              {authError && (
                <div className="rounded-xl border border-[#C66B5B]/45 bg-[#FCEEEB] px-3 py-2 text-xs font-semibold text-[#9E4434]">
                  {authError}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Authorized Admin Status + Tab Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-[#7CA678]/35 bg-[#FAF6ED] p-1"
                >
                  {(
                    [
                      { id: 'series', label: ui.tabSeries },
                      { id: 'levels', label: ui.tabLevels },
                      { id: 'units', label: ui.tabUnits },
                      { id: 'lessons', label: ui.tabLessons },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === t.id}
                      data-testid={`admin-tab-${t.id}`}
                      onClick={() => setActiveTab(t.id)}
                      className={`min-h-[34px] shrink-0 rounded-lg px-3 py-1 text-xs font-bold whitespace-nowrap cursor-pointer ${
                        activeTab === t.id
                          ? 'bg-[#4E7B4C] text-white'
                          : 'text-[#465742] hover:bg-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {adminEmail && (
                  <div className="text-xs font-semibold text-[#4E7B4C]">
                    <Check className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                    {adminEmail}
                  </div>
                )}
              </div>

              {feedback && (
                <div
                  data-testid="admin-library-feedback"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                    feedback.kind === 'ok'
                      ? 'border-[#7CA678]/50 bg-[#EFF6ED] text-[#2F552E]'
                      : 'border-[#C66B5B]/50 bg-[#FCEEEB] text-[#9E4434]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {/* TAB 1: SERIES CRUD */}
              {activeTab === 'series' && (
                <form onSubmit={handleSaveSeries} className="space-y-4 rounded-2xl border border-[#DFD5C3] bg-[#FAF6ED] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={creatingSeries ? '__new__' : selectedSeriesId}
                      onChange={(e) => {
                        if (e.target.value === '__new__') {
                          setCreatingSeries(true);
                          setSeriesForm({
                            title: '',
                            subtitle: '',
                            publisher: '',
                            subject: 'English',
                            category: 'Phonics & Early Reading',
                            age_group_summary: '4 – 8 tuổi',
                            description: '',
                            cover_image_url: '',
                            accent_color_hex: '#4E7B4C',
                          });
                        } else {
                          setCreatingSeries(false);
                          setSelectedSeriesId(e.target.value);
                        }
                      }}
                      data-testid="admin-select-series"
                      className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-3 text-xs font-bold text-[#2F3E2D]"
                    >
                      {catalog.series.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title} ({s.publisher})
                        </option>
                      ))}
                      <option value="__new__">+ {ui.createBtn} Series</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCreatingSeries(true);
                          setSeriesForm({
                            title: '',
                            subtitle: '',
                            publisher: '',
                            subject: 'English',
                            category: 'Montessori & Phonics',
                            age_group_summary: '4 – 8 tuổi',
                            description: '',
                            cover_image_url: '',
                            accent_color_hex: '#4E7B4C',
                          });
                        }}
                        data-testid="admin-new-series-btn"
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#7CA678]/50 bg-white px-3 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ui.createBtn}</span>
                      </button>

                      {!creatingSeries && selectedSeriesId && (
                        <button
                          type="button"
                          onClick={() => {
                            const s = catalog.series.find((x) => x.id === selectedSeriesId);
                            if (s) setPendingDelete({ kind: 'series', id: s.id, label: s.title });
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#C66B5B]/45 bg-[#FFF5F3] px-3 text-xs font-bold text-[#B85747] hover:bg-[#FCE8E4] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{ui.deleteBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Title *
                      <input
                        required
                        value={seriesForm.title}
                        onChange={(e) => setSeriesForm((p) => ({ ...p, title: e.target.value }))}
                        data-testid="admin-series-title"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Publisher *
                      <input
                        required
                        value={seriesForm.publisher}
                        onChange={(e) =>
                          setSeriesForm((p) => ({ ...p, publisher: e.target.value }))
                        }
                        data-testid="admin-series-publisher"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Subject
                      <input
                        value={seriesForm.subject}
                        onChange={(e) => setSeriesForm((p) => ({ ...p, subject: e.target.value }))}
                        data-testid="admin-series-subject"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Category
                      <input
                        value={seriesForm.category}
                        onChange={(e) =>
                          setSeriesForm((p) => ({ ...p, category: e.target.value }))
                        }
                        data-testid="admin-series-category"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Subtitle
                      <input
                        value={seriesForm.subtitle}
                        onChange={(e) =>
                          setSeriesForm((p) => ({ ...p, subtitle: e.target.value }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Age Group Summary
                      <input
                        value={seriesForm.age_group_summary}
                        onChange={(e) =>
                          setSeriesForm((p) => ({ ...p, age_group_summary: e.target.value }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                  </div>

                  <label className="block text-xs font-bold text-[#2F3E2D]">
                    Description
                    <textarea
                      rows={3}
                      value={seriesForm.description}
                      onChange={(e) =>
                        setSeriesForm((p) => ({ ...p, description: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-3 text-xs font-medium"
                    />
                  </label>

                  {/* Series Cover Image Upload */}
                  <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E2D9C8] bg-white p-3.5">
                    {seriesForm.cover_image_url ? (
                      <img
                        src={seriesForm.cover_image_url}
                        alt="Series cover preview"
                        className="h-24 w-18 rounded border border-[#DDD2BE] object-contain"
                      />
                    ) : (
                      <div className="flex h-24 w-18 items-center justify-center rounded border border-dashed border-[#CBB99B] bg-[#FAF6ED] text-[#8A6727]">
                        <ImagePlus className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#4E7B4C] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#40683E] cursor-pointer">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{uploadingImage ? ui.uploadingLabel : ui.uploadCoverBtn}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="sr-only"
                          data-testid="admin-series-cover-file"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleUploadImageFile(f, (url) =>
                                setSeriesForm((p) => ({ ...p, cover_image_url: url }))
                              );
                            }
                          }}
                        />
                      </label>
                      {seriesForm.cover_image_url && (
                        <button
                          type="button"
                          onClick={() => setSeriesForm((p) => ({ ...p, cover_image_url: '' }))}
                          className="ml-2 text-xs font-bold text-[#B85747] hover:underline cursor-pointer"
                        >
                          Remove cover
                        </button>
                      )}
                      <div className="text-[11px] text-[#5A6D54]">
                        {seriesForm.cover_image_url || 'No cover uploaded yet.'}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy || uploadingImage}
                      data-testid="admin-save-series-btn"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4E7B4C] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#40683E] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{creatingSeries ? ui.createBtn : ui.saveBtn}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: LEVELS & COVERS */}
              {activeTab === 'levels' && (
                <form onSubmit={handleSaveLevel} className="space-y-4 rounded-2xl border border-[#DFD5C3] bg-[#FAF6ED] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={selectedSeriesId}
                        onChange={(e) => {
                          setSelectedSeriesId(e.target.value);
                          setCreatingLevel(false);
                        }}
                        className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-3 text-xs font-bold text-[#2F3E2D]"
                      >
                        {catalog.series.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>

                      <select
                        value={creatingLevel ? '__new__' : selectedLevelId}
                        onChange={(e) => {
                          if (e.target.value === '__new__') {
                            setCreatingLevel(true);
                            setLevelForm({
                              level_number: seriesLevels.length + 1,
                              level_code: String(seriesLevels.length + 1),
                              level_name: '',
                              subtitle: '',
                              age_group: '4 – 8 tuổi',
                              isbn: '',
                              description: '',
                              prerequisites: '',
                              learning_objectives_text: '',
                              expected_outcomes_text: '',
                              cover_image_url: '',
                              sample_pages: [],
                              accent_color_hex: '#4E7B4C',
                            });
                          } else {
                            setCreatingLevel(false);
                            setSelectedLevelId(e.target.value);
                          }
                        }}
                        data-testid="admin-select-level"
                        className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-3 text-xs font-bold text-[#2F3E2D]"
                      >
                        {seriesLevels.map((lvl) => (
                          <option key={lvl.id} value={lvl.id}>
                            {lvl.level_name}
                          </option>
                        ))}
                        <option value="__new__">+ {ui.createBtn} Level</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCreatingLevel(true);
                          setLevelForm({
                            level_number: seriesLevels.length + 1,
                            level_code: String(seriesLevels.length + 1),
                            level_name: '',
                            subtitle: '',
                            age_group: '4 – 8 tuổi',
                            isbn: '',
                            description: '',
                            prerequisites: '',
                            learning_objectives_text: '',
                            expected_outcomes_text: '',
                            cover_image_url: '',
                            sample_pages: [],
                            accent_color_hex: '#4E7B4C',
                          });
                        }}
                        data-testid="admin-new-level-btn"
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#7CA678]/50 bg-white px-3 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ui.createBtn}</span>
                      </button>

                      {!creatingLevel && selectedLevelId && (
                        <button
                          type="button"
                          onClick={() => {
                            const lvl = seriesLevels.find((x) => x.id === selectedLevelId);
                            if (lvl)
                              setPendingDelete({ kind: 'level', id: lvl.id, label: lvl.level_name });
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#C66B5B]/45 bg-[#FFF5F3] px-3 text-xs font-bold text-[#B85747] hover:bg-[#FCE8E4] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{ui.deleteBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Level Cover Upload */}
                  <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E2D9C8] bg-white p-3.5">
                    {levelForm.cover_image_url ? (
                      <img
                        src={levelForm.cover_image_url}
                        alt="Book level cover"
                        data-testid="admin-level-cover-preview"
                        className="h-28 w-20 rounded border border-[#DDD2BE] object-contain"
                      />
                    ) : (
                      <div className="flex h-28 w-20 items-center justify-center rounded border border-dashed border-[#CBB99B] bg-[#FAF6ED] text-[#8A6727]">
                        <BookOpen className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#4E7B4C] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#40683E] cursor-pointer">
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{uploadingImage ? ui.uploadingLabel : ui.uploadCoverBtn}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="sr-only"
                            data-testid="admin-level-cover-file"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                void handleUploadImageFile(f, (url) =>
                                  setLevelForm((p) => ({ ...p, cover_image_url: url }))
                                );
                              }
                            }}
                          />
                        </label>

                        <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#C8A252]/65 bg-[#FAF4E3] px-3 py-1.5 text-xs font-bold text-[#7A5915] hover:bg-[#F3E9CD] cursor-pointer">
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{ui.uploadSampleBtn}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="sr-only"
                            data-testid="admin-level-sample-file"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                void handleUploadImageFile(f, (url) =>
                                  setLevelForm((p) => ({
                                    ...p,
                                    sample_pages: [...p.sample_pages, url],
                                  }))
                                );
                              }
                            }}
                          />
                        </label>

                        {levelForm.cover_image_url && (
                          <button
                            type="button"
                            onClick={() => setLevelForm((p) => ({ ...p, cover_image_url: '' }))}
                            className="text-xs font-bold text-[#B85747] hover:underline cursor-pointer"
                          >
                            Clear cover
                          </button>
                        )}
                      </div>
                      <div className="text-[11px] text-[#5A6D54]">
                        {levelForm.cover_image_url || 'No uploaded level cover yet.'}
                      </div>

                      {levelForm.sample_pages.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {levelForm.sample_pages.map((sp) => (
                            <div key={sp} className="relative">
                              <img
                                src={sp}
                                alt="Sample page"
                                className="h-14 w-12 rounded border border-[#DDD2BE] object-contain bg-white"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setLevelForm((p) => ({
                                    ...p,
                                    sample_pages: p.sample_pages.filter((x) => x !== sp),
                                  }))
                                }
                                aria-label="Remove sample page"
                                className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#B85747] text-[10px] font-bold text-white cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Level Name *
                      <input
                        required
                        value={levelForm.level_name}
                        onChange={(e) =>
                          setLevelForm((p) => ({ ...p, level_name: e.target.value }))
                        }
                        data-testid="admin-level-name"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Level Code (e.g. 1, F)
                      <input
                        value={levelForm.level_code}
                        onChange={(e) =>
                          setLevelForm((p) => ({ ...p, level_code: e.target.value }))
                        }
                        data-testid="admin-level-code"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Age Group
                      <input
                        value={levelForm.age_group}
                        onChange={(e) =>
                          setLevelForm((p) => ({ ...p, age_group: e.target.value }))
                        }
                        data-testid="admin-level-age"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Subtitle
                      <input
                        value={levelForm.subtitle}
                        onChange={(e) =>
                          setLevelForm((p) => ({ ...p, subtitle: e.target.value }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      ISBN (optional)
                      <input
                        value={levelForm.isbn}
                        onChange={(e) => setLevelForm((p) => ({ ...p, isbn: e.target.value }))}
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                  </div>

                  <label className="block text-xs font-bold text-[#2F3E2D]">
                    Description
                    <textarea
                      rows={2}
                      value={levelForm.description}
                      onChange={(e) =>
                        setLevelForm((p) => ({ ...p, description: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Learning Objectives (1 per line)
                      <textarea
                        rows={3}
                        value={levelForm.learning_objectives_text}
                        onChange={(e) =>
                          setLevelForm((p) => ({ ...p, learning_objectives_text: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Expected Outcomes (1 per line)
                      <textarea
                        rows={3}
                        value={levelForm.expected_outcomes_text}
                        onChange={(e) =>
                          setLevelForm((p) => ({ ...p, expected_outcomes_text: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                      />
                    </label>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy || uploadingImage}
                      data-testid="admin-save-level-btn"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4E7B4C] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#40683E] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{creatingLevel ? ui.createBtn : ui.saveBtn}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: UNITS & CONFIGURABLE LESSON COUNT */}
              {activeTab === 'units' && (
                <form onSubmit={handleSaveUnit} className="space-y-4 rounded-2xl border border-[#DFD5C3] bg-[#FAF6ED] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={selectedSeriesId}
                        onChange={(e) => {
                          setSelectedSeriesId(e.target.value);
                          setCreatingUnit(false);
                        }}
                        className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-bold"
                      >
                        {catalog.series.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>

                      <select
                        value={selectedLevelId}
                        onChange={(e) => {
                          setSelectedLevelId(e.target.value);
                          setCreatingUnit(false);
                        }}
                        className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-bold"
                      >
                        {seriesLevels.map((lvl) => (
                          <option key={lvl.id} value={lvl.id}>
                            {lvl.level_name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={creatingUnit ? '__new__' : selectedUnitId}
                        onChange={(e) => {
                          if (e.target.value === '__new__') {
                            setCreatingUnit(true);
                            setUnitForm({
                              unit_number: levelUnits.length + 1,
                              unit_title: '',
                              description: '',
                              learning_objectives_text: '',
                              vocabulary_text: '',
                              skills_text: '',
                              activities_text: '',
                              outcomes_text: '',
                              recommended_lesson_count: 2,
                              estimated_duration_minutes: 120,
                              sample_pages: [],
                            });
                          } else {
                            setCreatingUnit(false);
                            setSelectedUnitId(e.target.value);
                          }
                        }}
                        data-testid="admin-select-unit"
                        className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-bold"
                      >
                        {levelUnits.map((u) => (
                          <option key={u.id} value={u.id}>
                            Unit {u.unit_number}: {u.unit_title}
                          </option>
                        ))}
                        <option value="__new__">+ {ui.createBtn} Unit</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCreatingUnit(true);
                          setUnitForm({
                            unit_number: levelUnits.length + 1,
                            unit_title: '',
                            description: '',
                            learning_objectives_text: '',
                            vocabulary_text: '',
                            skills_text: '',
                            activities_text: '',
                            outcomes_text: '',
                            recommended_lesson_count: 2,
                            estimated_duration_minutes: 120,
                            sample_pages: [],
                          });
                        }}
                        data-testid="admin-new-unit-btn"
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#7CA678]/50 bg-white px-3 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ui.createBtn}</span>
                      </button>

                      {!creatingUnit && selectedUnitId && (
                        <button
                          type="button"
                          onClick={() => {
                            const u = levelUnits.find((x) => x.id === selectedUnitId);
                            if (u) setPendingDelete({ kind: 'unit', id: u.id, label: u.unit_title });
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#C66B5B]/45 bg-[#FFF5F3] px-3 text-xs font-bold text-[#B85747] hover:bg-[#FCE8E4] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{ui.deleteBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Unit #
                      <input
                        type="number"
                        min={1}
                        required
                        value={unitForm.unit_number}
                        onChange={(e) =>
                          setUnitForm((p) => ({ ...p, unit_number: Number(e.target.value) || 1 }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D] sm:col-span-2">
                      Unit Title *
                      <input
                        required
                        value={unitForm.unit_title}
                        onChange={(e) =>
                          setUnitForm((p) => ({ ...p, unit_title: e.target.value }))
                        }
                        data-testid="admin-unit-title"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Recommended Lessons *
                      <input
                        type="number"
                        min={1}
                        max={24}
                        required
                        value={unitForm.recommended_lesson_count}
                        onChange={(e) => {
                          const count = Math.max(1, Math.min(24, Number(e.target.value) || 1));
                          setUnitForm((p) => ({
                            ...p,
                            recommended_lesson_count: count,
                            estimated_duration_minutes: count * 60,
                          }));
                        }}
                        data-testid="admin-unit-lesson-count"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-bold text-[#4E7B4C]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Estimated Total Duration (minutes)
                      <input
                        type="number"
                        min={15}
                        max={2400}
                        value={unitForm.estimated_duration_minutes}
                        onChange={(e) =>
                          setUnitForm((p) => ({
                            ...p,
                            estimated_duration_minutes: Number(e.target.value) || 60,
                          }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Vocabulary / Key Concepts (comma-separated)
                      <input
                        value={unitForm.vocabulary_text}
                        onChange={(e) =>
                          setUnitForm((p) => ({ ...p, vocabulary_text: e.target.value }))
                        }
                        data-testid="admin-unit-vocab"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                  </div>

                  <label className="block text-xs font-bold text-[#2F3E2D]">
                    Description
                    <textarea
                      rows={2}
                      value={unitForm.description}
                      onChange={(e) =>
                        setUnitForm((p) => ({ ...p, description: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Objectives (1 per line)
                      <textarea
                        rows={3}
                        value={unitForm.learning_objectives_text}
                        onChange={(e) =>
                          setUnitForm((p) => ({ ...p, learning_objectives_text: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Skills Focus (1 per line)
                      <textarea
                        rows={3}
                        value={unitForm.skills_text}
                        onChange={(e) =>
                          setUnitForm((p) => ({ ...p, skills_text: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Activities (1 per line)
                      <textarea
                        rows={3}
                        value={unitForm.activities_text}
                        onChange={(e) =>
                          setUnitForm((p) => ({ ...p, activities_text: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                      />
                    </label>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy || !selectedLevelId}
                      data-testid="admin-save-unit-btn"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4E7B4C] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#40683E] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{creatingUnit ? ui.createBtn : ui.saveBtn}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 4: LESSONS */}
              {activeTab === 'lessons' && (
                <form onSubmit={handleSaveLesson} className="space-y-4 rounded-2xl border border-[#DFD5C3] bg-[#FAF6ED] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={selectedLevelId}
                        onChange={(e) => setSelectedLevelId(e.target.value)}
                        className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-bold"
                      >
                        {seriesLevels.map((lvl) => (
                          <option key={lvl.id} value={lvl.id}>
                            {lvl.level_name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={selectedUnitId}
                        onChange={(e) => setSelectedUnitId(e.target.value)}
                        className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-bold"
                      >
                        {levelUnits.map((u) => (
                          <option key={u.id} value={u.id}>
                            Unit {u.unit_number}: {u.unit_title}
                          </option>
                        ))}
                      </select>

                      <select
                        value={creatingLesson ? '__new__' : selectedLessonId}
                        onChange={(e) => {
                          if (e.target.value === '__new__') {
                            setCreatingLesson(true);
                            setLessonForm({
                              lesson_number: unitLessons.length + 1,
                              lesson_type: 'lesson',
                              lesson_title: '',
                              learning_content: '',
                              learning_outcomes_text: '',
                            });
                          } else {
                            setCreatingLesson(false);
                            setSelectedLessonId(e.target.value);
                          }
                        }}
                        className="min-h-[38px] rounded-xl border border-[#DDD2BE] bg-white px-2.5 text-xs font-bold"
                      >
                        {unitLessons.map((ls) => (
                          <option key={ls.id} value={ls.id}>
                            #{ls.lesson_number} ({ls.lesson_type}): {ls.lesson_title}
                          </option>
                        ))}
                        <option value="__new__">+ {ui.createBtn} Lesson</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCreatingLesson(true);
                          setLessonForm({
                            lesson_number: unitLessons.length + 1,
                            lesson_type: 'lesson',
                            lesson_title: '',
                            learning_content: '',
                            learning_outcomes_text: '',
                          });
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#7CA678]/50 bg-white px-3 text-xs font-bold text-[#3E4C3B] hover:bg-[#EFF5EC] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ui.createBtn}</span>
                      </button>

                      {!creatingLesson && selectedLessonId && (
                        <button
                          type="button"
                          onClick={() => {
                            const ls = unitLessons.find((x) => x.id === selectedLessonId);
                            if (ls)
                              setPendingDelete({
                                kind: 'lesson',
                                id: ls.id,
                                label: ls.lesson_title,
                              });
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#C66B5B]/45 bg-[#FFF5F3] px-3 text-xs font-bold text-[#B85747] hover:bg-[#FCE8E4] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{ui.deleteBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Lesson #
                      <input
                        type="number"
                        min={1}
                        required
                        value={lessonForm.lesson_number}
                        onChange={(e) =>
                          setLessonForm((p) => ({
                            ...p,
                            lesson_number: Number(e.target.value) || 1,
                          }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D]">
                      Type
                      <select
                        value={lessonForm.lesson_type}
                        onChange={(e) =>
                          setLessonForm((p) => ({
                            ...p,
                            lesson_type: e.target.value as BookLessonType,
                          }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      >
                        <option value="lesson">Lesson</option>
                        <option value="review">Review / Practice</option>
                        <option value="assessment">Assessment</option>
                      </select>
                    </label>
                    <label className="text-xs font-bold text-[#2F3E2D] sm:col-span-2">
                      Lesson Title *
                      <input
                        required
                        value={lessonForm.lesson_title}
                        onChange={(e) =>
                          setLessonForm((p) => ({ ...p, lesson_title: e.target.value }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDD2BE] bg-white px-3 font-medium"
                      />
                    </label>
                  </div>

                  <label className="block text-xs font-bold text-[#2F3E2D]">
                    Learning Content
                    <textarea
                      rows={3}
                      value={lessonForm.learning_content}
                      onChange={(e) =>
                        setLessonForm((p) => ({ ...p, learning_content: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                    />
                  </label>

                  <label className="block text-xs font-bold text-[#2F3E2D]">
                    Learning Outcomes (1 per line)
                    <textarea
                      rows={2}
                      value={lessonForm.learning_outcomes_text}
                      onChange={(e) =>
                        setLessonForm((p) => ({ ...p, learning_outcomes_text: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#DDD2BE] bg-white p-2.5 text-xs font-medium"
                    />
                  </label>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy || !selectedUnitId}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4E7B4C] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#40683E] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{creatingLesson ? ui.createBtn : ui.saveBtn}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Custom React Delete Confirmation Dialog (Never window.confirm) */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#C66B5B]/45 bg-[#FFFDF8] p-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCEEEB] text-[#B85747]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h4 className="font-display text-base font-bold text-[#2F3E2D]">
                  {ui.confirmDeleteTitle}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#4C5C48]">
                  {ui.confirmDeleteBody} (<strong>{pendingDelete.label}</strong>)
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="min-h-[36px] rounded-xl border border-[#DDD2BE] bg-white px-4 text-xs font-bold text-[#3E4C3B] hover:bg-[#FAF6ED] cursor-pointer"
              >
                {ui.cancelBtn}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void executeConfirmedDelete()}
                data-testid="admin-confirm-delete-btn"
                className="min-h-[36px] rounded-xl bg-[#B85747] px-4 text-xs font-bold text-white hover:bg-[#9E4434] disabled:opacity-60 cursor-pointer"
              >
                {ui.deleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
