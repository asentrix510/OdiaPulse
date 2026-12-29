import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { Card } from "../../components/ui/Card.tsx";
import { useDebouncedValue } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths, invalidateApiCache, peekApiCache } from "../../services/api.ts";
import type { JobListingItem, JobListResponse, JobPortalLink } from "../../types/api.ts";
import {
  QUALIFICATION_LABELS,
  ROLE_LABELS,
  SECTOR_LABELS,
  VERIFIED_JOBS_SNAPSHOT,
  VERIFIED_PORTALS,
  filterSnapshotJobs,
} from "./verifiedJobs.ts";

const SAVED_STORAGE_KEY = "odiapulse:saved-jobs:v1";
const PAGE_SIZE = 50;

type ScopeTab = "all" | "govt" | "private" | "it_tech" | "saved";

function readSavedUrls(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function getDaysUntil(dateStr: string | null): number | null {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function JobsPage() {
  const { lang, t, pick } = useLanguage();
  const { district, districtSlug } = useLocality();

  const [tab, setTab] = useState<ScopeTab>("all");
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 220);
  const [ageInput, setAgeInput] = useState("");
  const [ageRelax, setAgeRelax] = useState(false);
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState<string>("");
  const [sector, setSector] = useState("");
  const [role, setRole] = useState("");
  const [qualification, setQualification] = useState("");
  const [applyMode, setApplyMode] = useState("");
  const [sort, setSort] = useState("relevance");
  const [closingSoon, setClosingSoon] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [districtOnly, setDistrictOnly] = useState(false);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [savedUrls, setSavedUrls] = useState<string[]>(() => readSavedUrls());
  const [savedItemsCache, setSavedItemsCache] = useState<Record<string, JobListingItem>>(() => {
    const map: Record<string, JobListingItem> = {};
    for (const j of VERIFIED_JOBS_SNAPSHOT) map[j.url] = j;
    return map;
  });

  const parsedAge = useMemo(() => {
    const trimmed = ageInput.trim();
    if (!trimmed) return undefined;
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n < 16 || n > 65) return undefined;
    return Math.round(n);
  }, [ageInput]);

  const effectiveEmploymentType =
    tab === "govt" ? "govt" : tab === "private" ? "private" : employmentTypeFilter || undefined;

  const apiParams = useMemo(
    () => ({
      q: debouncedQuery.trim() || undefined,
      scope: "odisha",
      employment_type: effectiveEmploymentType,
      sector: tab === "it_tech" ? "it_software" : sector || undefined,
      role: role || undefined,
      qualification: qualification || undefined,
      age: parsedAge,
      age_relaxation: parsedAge !== undefined && ageRelax ? 5 : undefined,
      apply_mode: applyMode || undefined,
      district: districtOnly ? districtSlug : undefined,
      closing_soon: closingSoon || undefined,
      verified_only: verifiedOnly || undefined,
      sort,
      page,
      page_size: PAGE_SIZE,
    }),
    [
      debouncedQuery,
      effectiveEmploymentType,
      tab,
      sector,
      role,
      qualification,
      parsedAge,
      ageRelax,
      applyMode,
      districtOnly,
      districtSlug,
      closingSoon,
      verifiedOnly,
      sort,
      page,
    ]
  );

  const cachePath = apiPaths.jobs(apiParams);
  const initialHit = peekApiCache<JobListResponse>(cachePath);

  const [data, setData] = useState<JobListResponse | null>(() => initialHit?.data ?? null);
  const [usingSnapshot, setUsingSnapshot] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tab === "saved") return;

    const hit = refreshTick === 0 ? peekApiCache<JobListResponse>(cachePath) : null;
    if (hit) {
      setData(hit.data);
      setUsingSnapshot(false);
      setSavedItemsCache((prev) => {
        const next = { ...prev };
        for (const j of hit.data.jobs) next[j.url] = j;
        return next;
      });
      if (hit.isFresh) return;
    }

    let active = true;
    setLoading(true);
    api
      .getJobs(apiParams)
      .then((res) => {
        if (!active) return;
        setData(res);
        setUsingSnapshot(false);
        setSavedItemsCache((prev) => {
          const next = { ...prev };
          for (const j of res.jobs) next[j.url] = j;
          return next;
        });
      })
      .catch(() => {
        if (active && !hit) {
          setUsingSnapshot(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [apiParams, cachePath, refreshTick, tab]);

  const fallbackResponse = useMemo(
    () =>
      filterSnapshotJobs(VERIFIED_JOBS_SNAPSHOT, {
        q: debouncedQuery,
        scope: "odisha",
        employment_type: effectiveEmploymentType,
        sector: tab === "it_tech" ? "it_software" : sector || undefined,
        role: role || undefined,
        qualification: qualification || undefined,
        age: parsedAge,
        age_relaxation: parsedAge !== undefined && ageRelax ? 5 : 0,
        apply_mode: applyMode || undefined,
        district: districtOnly ? districtSlug : undefined,
        closing_soon: closingSoon,
        verified_only: verifiedOnly,
        sort,
      }),
    [
      debouncedQuery,
      effectiveEmploymentType,
      tab,
      sector,
      role,
      qualification,
      parsedAge,
      ageRelax,
      applyMode,
      districtOnly,
      districtSlug,
      closingSoon,
      verifiedOnly,
      sort,
    ]
  );

  const effective = data && !usingSnapshot ? data : fallbackResponse;
  const isSnapshotMode = !data || usingSnapshot;

  const savedJobsList = useMemo(() => {
    const items = savedUrls
      .map((u) => savedItemsCache[u])
      .filter((item): item is JobListingItem => Boolean(item));
    return filterSnapshotJobs(items, {
      q: debouncedQuery,
      employment_type: employmentTypeFilter || undefined,
      sector: sector || undefined,
      role: role || undefined,
      qualification: qualification || undefined,
      age: parsedAge,
      age_relaxation: parsedAge !== undefined && ageRelax ? 5 : 0,
      apply_mode: applyMode || undefined,
      district: districtOnly ? districtSlug : undefined,
      closing_soon: closingSoon,
      verified_only: verifiedOnly,
      sort,
    }).jobs;
  }, [
    savedUrls,
    savedItemsCache,
    debouncedQuery,
    employmentTypeFilter,
    sector,
    role,
    qualification,
    parsedAge,
    ageRelax,
    applyMode,
    districtOnly,
    districtSlug,
    closingSoon,
    verifiedOnly,
    sort,
  ]);

  const visibleJobs = tab === "saved" ? savedJobsList : effective.jobs;
  const totalPages =
    tab === "saved" ? 1 : Math.max(1, Math.ceil((effective.total || 0) / PAGE_SIZE));
  const portals: JobPortalLink[] =
    effective.portals && effective.portals.length > 0 ? effective.portals : VERIFIED_PORTALS;

  const govtCount = effective.stats.govt_count ?? 0;
  const privateCount = effective.stats.private_count ?? 0;
  const itTechCount = effective.sector_counts.it_software ?? 0;

  const activeFilterCount =
    (debouncedQuery.trim() ? 1 : 0) +
    (parsedAge !== undefined ? 1 : 0) +
    (employmentTypeFilter ? 1 : 0) +
    (sector ? 1 : 0) +
    (role ? 1 : 0) +
    (qualification ? 1 : 0) +
    (applyMode ? 1 : 0) +
    (closingSoon ? 1 : 0) +
    (verifiedOnly ? 1 : 0) +
    (districtOnly ? 1 : 0);

  function clearAllFilters() {
    setQuery("");
    setAgeInput("");
    setAgeRelax(false);
    setEmploymentTypeFilter("");
    setSector("");
    setRole("");
    setQualification("");
    setApplyMode("");
    setClosingSoon(false);
    setVerifiedOnly(false);
    setDistrictOnly(false);
    setSort("relevance");
    setPage(1);
  }

  function toggleSave(job: JobListingItem) {
    setSavedItemsCache((prev) => ({ ...prev, [job.url]: job }));
    setSavedUrls((prev) => {
      const exists = prev.includes(job.url);
      const next = exists ? prev.filter((u) => u !== job.url) : [job.url, ...prev];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota/storage errors
      }
      return next;
    });
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      try {
        await api.refreshJobs();
      } catch {
        // Production restricts manual RSS refresh with X-Admin-Key; still reload cached API data
      }
      invalidateApiCache("/jobs");
      setPage(1);
      setRefreshTick((n) => n + 1);
    } finally {
      setRefreshing(false);
    }
  }

  const formatDate = (iso: string | null) => {
    if (!iso) return t.jobs.checkNotice;
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(lang === "od" ? "or-IN" : "en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAge = (job: JobListingItem) => {
    if (job.age_min !== null && job.age_max !== null) {
      return `${job.age_min}–${job.age_max} yrs`;
    }
    if (job.age_max !== null) return `Max ${job.age_max} yrs`;
    if (job.age_min !== null) return `Min ${job.age_min} yrs`;
    return t.jobs.checkNotice;
  };

  const formatStatus = (status: string) => {
    if (status === "upcoming") return t.jobs.upcomingStatus;
    if (status === "exam_scheduled") return t.jobs.examStatus;
    return t.jobs.openStatus;
  };

  const formatApplyMode = (mode: string) => {
    if (mode === "offline") return t.jobs.offline;
    if (mode === "walk_in") return t.jobs.walkIn;
    return t.jobs.online;
  };

  const odishaItPortals = portals.filter((p) => p.sector === "it_software");
  const odishaPrivatePortals = portals.filter((p) => p.sector === "private_sector");
  const odishaPortals = portals.filter(
    (p) => p.sector !== "it_software" && p.sector !== "private_sector"
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      {/* Editorial Jobs Masthead */}
      <header className="border-b editorial-rule pb-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
                {t.jobs.eyebrow}
              </span>
              <span className="h-[2px] w-7 bg-[#B91C1C]" aria-hidden="true" />
              {isSnapshotMode && (
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
                  {t.jobs.showingVerifiedSnapshot}
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-charcoal leading-[1.06]">
              {t.jobs.pageTitle}
            </h1>
            <p className="font-serif text-sm sm:text-base text-muted max-w-2xl leading-relaxed">
              {t.jobs.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex h-10 items-center gap-1.5 border border-charcoal bg-ivory-card px-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-charcoal hover:bg-charcoal hover:text-ivory transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              {t.jobs.refresh}
            </button>
          </div>
        </div>

        {/* Hairline 4-Cell Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-ivory-border bg-ivory-card divide-y lg:divide-y-0 lg:divide-x divide-ivory-border">
          <div className="px-4 py-3 border-r border-ivory-border lg:border-r-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {t.jobs.activePostsStat}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-charcoal">
              {effective.stats.total_active.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {lang === "od" ? "ସରକାରୀ ଚାକିରି" : "Government"}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#B91C1C] dark:text-[#F87171]">
              {govtCount.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-4 py-3 border-r border-ivory-border lg:border-r-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {lang === "od" ? "ଘରୋଇ ଚାକିରି" : "Private"}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-sky-700 dark:text-sky-400">
              {privateCount.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {t.jobs.closingSoonStat}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-amber-700 dark:text-amber-400">
              {effective.stats.closing_soon_count.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </header>

      {/* Scope Underline Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-border">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(
            [
              { id: "all", label: t.jobs.tabAll, count: effective.stats.total_active },
              { id: "govt", label: lang === "od" ? "ସରକାରୀ" : "Government", count: govtCount },
              { id: "private", label: lang === "od" ? "ଘରୋଇ" : "Private", count: privateCount },
              { id: "it_tech", label: lang === "od" ? "ଆଇଟି ଓ ଟେକ୍" : "IT & Tech", count: itTechCount },
              { id: "saved", label: t.jobs.tabSaved, count: savedUrls.length },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setPage(1);
                }}
                className={`relative px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "text-[#B91C1C] dark:text-[#F87171]"
                    : "text-muted hover:text-charcoal"
                }`}
              >
                {item.label}{" "}
                <span className="tabular-nums opacity-75">({item.count})</span>
                {active && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B91C1C]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowFiltersMobile((v) => !v)}
          className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-charcoal cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {t.jobs.filtersLabel}
          {activeFilterCount > 0 && (
            <span className="inline-flex h-4 min-w-[16px] items-center justify-center bg-[#B91C1C] px-1 text-[10px] text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter Console */}
      <section className="border border-ivory-border bg-ivory-card p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.jobs.searchPlaceholder}
              className="h-10 w-full border border-ivory-border bg-ivory pl-9 pr-8 text-sm text-charcoal placeholder:text-muted focus:border-charcoal focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Age Filter + Sort right on primary bar */}
          <div className="flex items-center gap-2 shrink-0">
            <label className="flex items-center gap-2 border border-ivory-border bg-ivory px-3 h-10">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-muted whitespace-nowrap">
                {t.jobs.ageLabel}
              </span>
              <input
                type="number"
                min={16}
                max={65}
                value={ageInput}
                onChange={(e) => {
                  setAgeInput(e.target.value);
                  setPage(1);
                }}
                placeholder={t.jobs.agePlaceholder}
                className="w-16 bg-transparent text-sm font-semibold tabular-nums text-charcoal placeholder:text-muted focus:outline-none"
              />
            </label>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label={t.jobs.sortLabel}
              className="h-10 border border-ivory-border bg-ivory px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
            >
              <option value="relevance">{t.jobs.sortRelevance}</option>
              <option value="deadline">{t.jobs.sortDeadline}</option>
              <option value="vacancies">{t.jobs.sortVacancies}</option>
              <option value="latest">{t.jobs.sortLatest}</option>
            </select>
          </div>
        </div>

        {/* Detailed Filter Grid */}
        <div className={`${showFiltersMobile ? "block" : "hidden lg:block"} space-y-3 pt-1`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Govt vs Private */}
            <label className="space-y-1 block">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                {lang === "od" ? "ଚାକିରି ପ୍ରକାର" : "Job Type"}
              </span>
              <select
                value={tab === "govt" || tab === "private" ? tab : employmentTypeFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmploymentTypeFilter(val);
                  if (tab === "govt" || tab === "private") setTab("all");
                  setPage(1);
                }}
                className="h-9 w-full border border-ivory-border bg-ivory px-2.5 text-xs font-medium text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
              >
                <option value="">{t.jobs.allOption}</option>
                <option value="govt">{lang === "od" ? "ସରକାରୀ (Govt & PSU)" : "Government & PSU"}</option>
                <option value="private">{lang === "od" ? "ଘରୋଇ (Private)" : "Private Sector"}</option>
              </select>
            </label>

            {/* Sector */}
            <label className="space-y-1 block">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                {t.jobs.sectorLabel}
              </span>
              <select
                value={sector}
                onChange={(e) => {
                  setSector(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full border border-ivory-border bg-ivory px-2.5 text-xs font-medium text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
              >
                <option value="">{t.jobs.allOption}</option>
                {Object.entries(SECTOR_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {pick(label)} ({effective.sector_counts[key] ?? 0})
                  </option>
                ))}
              </select>
            </label>

            {/* Role Category */}
            <label className="space-y-1 block">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                {t.jobs.roleLabel}
              </span>
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full border border-ivory-border bg-ivory px-2.5 text-xs font-medium text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
              >
                <option value="">{t.jobs.allOption}</option>
                {Object.entries(ROLE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {pick(label)} ({effective.role_counts[key] ?? 0})
                  </option>
                ))}
              </select>
            </label>

            {/* Qualification */}
            <label className="space-y-1 block">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                {t.jobs.qualificationLabel}
              </span>
              <select
                value={qualification}
                onChange={(e) => {
                  setQualification(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full border border-ivory-border bg-ivory px-2.5 text-xs font-medium text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
              >
                <option value="">{t.jobs.allOption}</option>
                {Object.entries(QUALIFICATION_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {pick(label)} ({effective.qualification_counts[key] ?? 0})
                  </option>
                ))}
              </select>
            </label>

            {/* Apply Mode */}
            <label className="space-y-1 block">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                {t.jobs.applyModeLabel}
              </span>
              <select
                value={applyMode}
                onChange={(e) => {
                  setApplyMode(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full border border-ivory-border bg-ivory px-2.5 text-xs font-medium text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
              >
                <option value="">{t.jobs.allOption}</option>
                <option value="online">{t.jobs.online}</option>
                <option value="offline">{t.jobs.offline}</option>
                <option value="walk_in">{t.jobs.walkIn}</option>
              </select>
            </label>
          </div>

          {/* Toggle Pills Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-ivory-border">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setClosingSoon((v) => !v);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                  closingSoon
                    ? "border-[#B91C1C] bg-[#B91C1C] text-white"
                    : "border-ivory-border bg-ivory text-charcoal hover:border-charcoal"
                }`}
              >
                <CalendarClock className="h-3.5 w-3.5" />
                {t.jobs.closingSoonToggle}
              </button>

              <button
                type="button"
                onClick={() => {
                  setVerifiedOnly((v) => !v);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                  verifiedOnly
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : "border-ivory-border bg-ivory text-charcoal hover:border-charcoal"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.jobs.verifiedOnlyToggle}
              </button>

              <button
                type="button"
                onClick={() => {
                  setDistrictOnly((v) => !v);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                  districtOnly
                    ? "border-charcoal bg-charcoal text-ivory"
                    : "border-ivory-border bg-ivory text-charcoal hover:border-charcoal"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                {district ? pick(district.name) : t.jobs.districtFocusToggle}
              </button>

              <label className="inline-flex items-center gap-1.5 border border-ivory-border bg-ivory px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageRelax}
                  onChange={(e) => {
                    setAgeRelax(e.target.checked);
                    setPage(1);
                  }}
                  className="accent-[#B91C1C]"
                />
                {t.jobs.relaxationLabel}
              </label>
            </div>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                {t.jobs.clearFilters}
              </button>
            )}
          </div>
          {odishaPrivatePortals.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
                Odisha Private Industry, Healthcare, Banking & Hospitality
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {odishaPrivatePortals.map((portal) => (
                  <a
                    key={portal.key}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 border border-ivory-border bg-ivory-card px-3.5 py-3 hover:border-amber-600 transition-colors"
                  >
                    <span className="text-xs font-bold text-charcoal group-hover:text-amber-700 dark:group-hover:text-amber-400 leading-snug">
                      {pick(portal.name)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-amber-700 dark:group-hover:text-amber-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Listings Count Bar */}
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
          {loading
            ? t.common.loading
            : `${visibleJobs.length} / ${tab === "saved" ? savedJobsList.length : effective.total} ${
                t.jobs.activePostsStat
              }`}
        </p>
        {totalPages > 1 && (
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted tabular-nums">
            {t.jobs.pageLabel} {page} {t.jobs.ofLabel} {totalPages}
          </p>
        )}
      </div>

      {/* Jobs Grid */}
      {visibleJobs.length === 0 ? (
        <Card className="py-12 px-6 text-center space-y-3">
          <Briefcase className="h-7 w-7 mx-auto text-muted" />
          <p className="font-serif text-base text-charcoal">
            {tab === "saved" ? t.jobs.noSaved : t.jobs.noJobs}
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 border border-charcoal px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-charcoal hover:bg-charcoal hover:text-ivory transition-colors cursor-pointer"
            >
              {t.jobs.clearFilters}
            </button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleJobs.map((job) => {
            const isSaved = savedUrls.includes(job.url);
            const daysLeft = getDaysUntil(job.last_date);
            const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;
            const applyHref = job.official_url || job.url;

            return (
              <article
                key={job.url}
                className="flex flex-col border border-ivory-border bg-ivory-card hover:border-charcoal transition-colors"
              >
                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col gap-3">
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] ${
                          job.employment_type === "private"
                            ? "bg-sky-700 text-white"
                            : "bg-[#B91C1C] text-white"
                        }`}
                      >
                        {job.employment_type === "private"
                          ? lang === "od"
                            ? "ଘରୋଇ"
                            : "PRIVATE"
                          : lang === "od"
                          ? "ସରକାରୀ"
                          : "GOVT"}
                      </span>

                      {job.is_verified && (
                        <span className="inline-flex items-center gap-1 border border-emerald-700/40 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-800 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          {t.jobs.verifiedBadge}
                        </span>
                      )}

                      <span className="inline-flex items-center border border-ivory-border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-muted">
                        {formatStatus(job.status)}
                      </span>
                    </div>

                    {daysLeft !== null && daysLeft >= 0 && (
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] tabular-nums ${
                          isUrgent
                            ? "text-[#B91C1C] dark:text-[#F87171]"
                            : "text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        <CalendarClock className="h-3 w-3" />
                        {daysLeft === 0
                          ? t.common.todayLabel
                          : daysLeft === 1
                          ? t.common.tomorrow
                          : `${daysLeft} ${t.common.daysLeft}`}
                      </span>
                    )}
                  </div>

                  {/* Title & Org */}
                  <div className="space-y-1">
                    <h2 className="font-display text-lg font-extrabold leading-[1.22] tracking-[-0.02em] text-charcoal">
                      {job.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1 font-medium text-charcoal/85">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-[#B91C1C] dark:text-[#F87171]" />
                        {job.organization}
                      </span>
                      {job.advt_no && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.06em]">
                          Advt: {job.advt_no}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Short Copyright-Safe Summary */}
                  <p className="font-serif text-[13.5px] leading-relaxed text-muted line-clamp-3">
                    {job.summary}
                  </p>

                  {job.salary_info && (
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-charcoal/80">
                      {job.salary_info}
                    </p>
                  )}
                </div>

                {/* 4-Stat Hairline Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-b border-ivory-border bg-ivory/60 divide-y sm:divide-y-0 sm:divide-x divide-ivory-border">
                  <div className="px-3 py-2 border-r border-ivory-border sm:border-r-0">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-muted flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {t.jobs.vacanciesLabel}
                    </p>
                    <p className="mt-0.5 text-xs font-bold tabular-nums text-charcoal truncate">
                      {job.vacancies !== null
                        ? job.vacancies.toLocaleString("en-IN")
                        : t.jobs.checkNotice}
                    </p>
                  </div>
                  <div className="px-3 py-2">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
                      {t.jobs.ageLimitLabel}
                    </p>
                    <p className="mt-0.5 text-xs font-bold tabular-nums text-charcoal truncate">
                      {formatAge(job)}
                    </p>
                  </div>
                  <div className="px-3 py-2 border-r border-ivory-border sm:border-r-0">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
                      {t.jobs.qualificationLabel}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-charcoal truncate">
                      {pick(job.qualification_label)}
                    </p>
                  </div>
                  <div className="px-3 py-2">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
                      {job.last_date || !job.exam_date
                        ? t.jobs.lastDateLabel
                        : t.jobs.examDateLabel}
                    </p>
                    <p
                      className={`mt-0.5 text-xs font-bold tabular-nums truncate ${
                        isUrgent ? "text-[#B91C1C] dark:text-[#F87171]" : "text-charcoal"
                      }`}
                    >
                      {formatDate(job.last_date || job.exam_date)}
                    </p>
                  </div>
                </div>

                {/* Card Footer: Meta + Actions */}
                <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                    <span>{pick(job.sector_label)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pick(job.role_label)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatApplyMode(job.apply_mode)}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSave(job)}
                      aria-label={isSaved ? t.jobs.savedJob : t.jobs.saveJob}
                      title={isSaved ? t.jobs.savedJob : t.jobs.saveJob}
                      className={`inline-flex h-8 items-center gap-1 border px-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                        isSaved
                          ? "border-charcoal bg-charcoal text-ivory"
                          : "border-ivory-border bg-ivory text-charcoal hover:border-charcoal"
                      }`}
                    >
                      <Bookmark className={`h-3 w-3 ${isSaved ? "fill-current" : ""}`} />
                      <span className="hidden sm:inline">
                        {isSaved ? t.jobs.savedJob : t.jobs.saveJob}
                      </span>
                    </button>

                    {job.official_url && job.url !== job.official_url && (
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 border border-ivory-border bg-ivory px-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-charcoal hover:border-charcoal transition-colors"
                      >
                        {t.jobs.sourceNotice}
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}

                    <a
                      href={applyHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 editorial-cta px-3 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-colors"
                    >
                      {t.jobs.officialApply}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-9 border border-ivory-border bg-ivory-card px-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-charcoal hover:border-charcoal disabled:opacity-40 cursor-pointer"
          >
            {t.common.previous}
          </button>
          <span className="px-3 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted tabular-nums">
            {t.jobs.pageLabel} {page} {t.jobs.ofLabel} {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="h-9 border border-ivory-border bg-ivory-card px-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-charcoal hover:border-charcoal disabled:opacity-40 cursor-pointer"
          >
            {t.common.next}
          </button>
        </div>
      )}

      {/* Official Recruitment Portals Directory */}
      <section className="pt-4 border-t editorial-rule space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-charcoal">
              {t.jobs.portalsHeading}
            </h2>
            <span className="h-[2px] w-7 bg-[#B91C1C]" aria-hidden="true" />
          </div>
          <p className="font-serif text-sm text-muted">{t.jobs.portalsSubtitle}</p>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#B91C1C] dark:text-[#F87171]">
              Odisha State, PSU & Institute Portals
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {odishaPortals.map((portal) => (
                <a
                  key={portal.key}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 border border-ivory-border bg-ivory-card px-3.5 py-3 hover:border-[#B91C1C] transition-colors"
                >
                  <span className="text-xs font-bold text-charcoal group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] leading-snug">
                    {pick(portal.name)}
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171]" />
                </a>
              ))}
            </div>
          </div>

          {odishaItPortals.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400">
                Odisha IT & Tech Employers (Direct Career Portals)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {odishaItPortals.map((portal) => (
                  <a
                    key={portal.key}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 border border-ivory-border bg-ivory-card px-3.5 py-3 hover:border-sky-600 transition-colors"
                  >
                    <span className="text-xs font-bold text-charcoal group-hover:text-sky-700 dark:group-hover:text-sky-400 leading-snug">
                      {pick(portal.name)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-sky-700 dark:group-hover:text-sky-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
          {odishaPrivatePortals.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
                Odisha Private Industry, Healthcare, Banking & Hospitality
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {odishaPrivatePortals.map((portal) => (
                  <a
                    key={portal.key}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 border border-ivory-border bg-ivory-card px-3.5 py-3 hover:border-amber-600 transition-colors"
                  >
                    <span className="text-xs font-bold text-charcoal group-hover:text-amber-700 dark:group-hover:text-amber-400 leading-snug">
                      {pick(portal.name)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-amber-700 dark:group-hover:text-amber-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
}
