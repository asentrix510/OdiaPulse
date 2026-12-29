import type {
  AnnualCalendarResponse,
  DailyBriefingResponse,
  DailyPanjikaResponse,
  DistrictListResponse,
  DistrictPlacesResponse,
  FestivalDetailResponse,
  FestivalListResponse,
  FestivalMediaResponse,
  JobListResponse,
  LocationResolveResponse,
  MonthlyCalendarResponse,
  NewsListResponse,
  NotificationPreferences,
  UpcomingObservancesResponse,
  UpcomingRemindersResponse,
  UtilityHubOverviewResponse,
  WeatherResponse,
} from "../types/api.ts";

export function resolveApiBase(configured?: string): string {
  const trimmed = (configured ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return "/api/v1";
  return trimmed.endsWith("/api/v1") ? trimmed : `${trimmed}/api/v1`;
}

const API_BASE = resolveApiBase(import.meta.env.VITE_API_BASE_URL);
const PROXIED_MEDIA_HOSTS = new Set([
  "upload.wikimedia.org",
  "thumb.wikimedia.org",
  "live.staticflickr.com",
]);

/** Return a safe direct HTTPS/relative image URL, rejecting broken Openverse /thumb/ URLs. */
export function resolveMediaUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  if (rawUrl.startsWith("/")) return rawUrl;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    // Openverse /thumb/ proxy endpoints frequently return HTTP 424 in production
    if (
      parsed.hostname.toLowerCase() === "api.openverse.org" &&
      parsed.pathname.includes("/thumb")
    ) {
      return null;
    }
    // Reject known locator maps, emblems, flags, or mismatched Wikipedia images
    const lowPath = decodeURIComponent(parsed.pathname).toLowerCase();
    const blockedFragments = [
      "location_map",
      "locator_map",
      "_locator",
      "coat_of_arms",
      "flag_of_",
      "gorakshanath.jpg",
    ];
    if (blockedFragments.some((frag) => lowPath.includes(frag))) {
      return null;
    }
    return rawUrl;
  } catch {
    return null;
  }
}

const WIKI_THUMB_CACHE = new Map<string, string | null>();

/** Fetch a CORS-enabled real Wikipedia summary image when the backend returns null or a broken Openverse thumb. */
export async function fetchWikipediaThumb(wikiTitle?: string | null): Promise<string | null> {
  const key = (wikiTitle ?? "").trim();
  if (!key) return null;
  if (WIKI_THUMB_CACHE.has(key)) return WIKI_THUMB_CACHE.get(key) ?? null;

  try {
    const slug = encodeURIComponent(key.replace(/ /g, "_"));
    const resp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`);
    if (resp.ok) {
      const json = (await resp.json()) as {
        originalimage?: { source?: string; width?: number };
        thumbnail?: { source?: string };
      };
      const candidate =
        json.thumbnail?.source ||
        (json.originalimage?.source && (json.originalimage.width ?? 0) <= 2200
          ? json.originalimage.source
          : null);
      const valid = resolveMediaUrl(candidate);
      if (valid) {
        WIKI_THUMB_CACHE.set(key, valid);
        return valid;
      }
    }
  } catch {
    // Fall through to strict Wikimedia Commons search
  }

  // Fallback: CORS-enabled Wikimedia Commons search with strict filename & keyword verification
  try {
    const keywords = key
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .split(/\s+/)
      .filter(
        (w) =>
          w.length >= 4 &&
          !new Set([
            "temple",
            "shrine",
            "waterfall",
            "falls",
            "hill",
            "hills",
            "river",
            "lake",
            "beach",
            "dam",
            "palace",
            "fort",
            "park",
            "sanctuary",
            "complex",
            "site",
            "buddhist",
            "odisha",
            "india",
          ]).has(w)
      );

    if (keywords.length === 0) {
      WIKI_THUMB_CACHE.set(key, null);
      return null;
    }

    const url =
      `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
      `&generator=search&gsrnamespace=6&gsrlimit=6` +
      `&gsrsearch=${encodeURIComponent(`${key} Odisha`)}` +
      `&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=800`;
    const resp = await fetch(url);
    if (!resp.ok) {
      WIKI_THUMB_CACHE.set(key, null);
      return null;
    }
    const data = (await resp.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              mime?: string;
              url?: string;
              thumburl?: string;
              width?: number;
              height?: number;
            }>;
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages ?? {});
    for (const page of pages) {
      const titleLow = (page.title ?? "").toLowerCase();
      if (!titleLow.endsWith(".jpg") && !titleLow.endsWith(".jpeg") && !titleLow.endsWith(".webp")) {
        continue;
      }
      if (!keywords.some((kw) => titleLow.includes(kw))) continue;
      if (/(map|locator|logo|icon|flag|seal|chart|diagram|djvu|booth|signboard|plaque)/.test(titleLow)) {
        continue;
      }
      const info = page.imageinfo?.[0];
      if (!info || !info.mime?.startsWith("image/jpeg")) continue;
      if ((info.width ?? 0) < 480 || (info.height ?? 0) < 300) continue;
      const valid = resolveMediaUrl(info.thumburl || info.url);
      if (valid) {
        WIKI_THUMB_CACHE.set(key, valid);
        return valid;
      }
    }
  } catch {
    // Ignore network errors
  }

  WIKI_THUMB_CACHE.set(key, null);
  return null;
}

/** Return the allow-listed backend proxy URL for hotlink-sensitive media hosts. */
export function getProxiedMediaUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || rawUrl.startsWith("/")) return null;
  try {
    const parsed = new URL(rawUrl);
    if (PROXIED_MEDIA_HOSTS.has(parsed.hostname.toLowerCase())) {
      return `${API_BASE}/media/proxy?url=${encodeURIComponent(rawUrl)}`;
    }
    return null;
  } catch {
    return null;
  }
}

/** Retry a failed direct CDN image once through the backend proxy before hiding it. */
export function handleMediaImgError(
  img: HTMLImageElement,
  rawUrl?: string | null,
  onExhausted?: () => void
): void {
  const alreadyProxied = img.dataset.mediaProxyTried === "1";
  const proxyUrl = !alreadyProxied ? getProxiedMediaUrl(rawUrl) : null;
  if (proxyUrl && img.src !== proxyUrl) {
    img.dataset.mediaProxyTried = "1";
    img.src = proxyUrl;
    return;
  }
  if (onExhausted) {
    onExhausted();
  } else {
    img.style.display = "none";
  }
}
const STALE_WINDOW_MS = 6 * 60 * 60_000;
const SESSION_PREFIX = "op:api:";

function getPersistStorage(): Storage | null {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    // Ignore blocked localStorage
  }
  try {
    if (typeof sessionStorage !== "undefined") return sessionStorage;
  } catch {
    // Ignore blocked sessionStorage
  }
  return null;
}

interface CachedEntry<T> {
  data: T;
  expiresAt: number;
  staleUntil: number;
}

const MEMORY_CACHE = new Map<string, CachedEntry<unknown>>();
const IN_FLIGHT = new Map<string, Promise<unknown>>();

// Pre-warm DNS + TLS connection to external API origin immediately at module load
if (typeof document !== "undefined" && API_BASE.startsWith("http")) {
  try {
    const apiOrigin = new URL(API_BASE).origin;
    if (
      apiOrigin !== window.location.origin &&
      !document.querySelector(`link[rel="preconnect"][href="${apiOrigin}"]`)
    ) {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = apiOrigin;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    }
  } catch {
    // Ignore invalid URL in non-browser/test runtimes
  }
}

function readCachedEntry<T>(path: string): CachedEntry<T> | null {
  const now = Date.now();
  const mem = MEMORY_CACHE.get(path) as CachedEntry<T> | undefined;
  if (mem) {
    if (now <= mem.staleUntil) return mem;
    MEMORY_CACHE.delete(path);
  }
  const store = getPersistStorage();
  if (!store) return null;
  try {
    const raw = store.getItem(`${SESSION_PREFIX}${path}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEntry<T>;
    if (now <= parsed.staleUntil) {
      MEMORY_CACHE.set(path, parsed);
      return parsed;
    }
    store.removeItem(`${SESSION_PREFIX}${path}`);
  } catch {
    // Ignore corrupt or unavailable storage
  }
  return null;
}

function writeCachedEntry<T>(path: string, data: T, ttlMs: number): void {
  const now = Date.now();
  const entry: CachedEntry<T> = {
    data,
    expiresAt: now + ttlMs,
    staleUntil: now + Math.max(ttlMs, STALE_WINDOW_MS),
  };
  MEMORY_CACHE.set(path, entry);
  const store = getPersistStorage();
  if (!store) return;
  try {
    store.setItem(`${SESSION_PREFIX}${path}`, JSON.stringify(entry));
  } catch {
    // Evict expired cache entries and skip silently if quota is full
  }
}

export function peekApiCache<T>(path: string): { data: T; isFresh: boolean } | null {
  const entry = readCachedEntry<T>(path);
  if (!entry) return null;
  return { data: entry.data, isFresh: Date.now() < entry.expiresAt };
}

export function invalidateApiCache(prefix?: string): void {
  for (const key of Array.from(MEMORY_CACHE.keys())) {
    if (!prefix || key.startsWith(prefix)) MEMORY_CACHE.delete(key);
  }
  const store = getPersistStorage();
  if (!store) return;
  try {
    for (let i = store.length - 1; i >= 0; i--) {
      const k = store.key(i);
      if (k?.startsWith(SESSION_PREFIX)) {
        const path = k.slice(SESSION_PREFIX.length);
        if (!prefix || path.startsWith(prefix)) store.removeItem(k);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

async function requestJson<T>(
  path: string,
  init?: RequestInit & { cacheTtlMs?: number }
): Promise<T> {
  const { cacheTtlMs = 0, ...fetchInit } = init ?? {};
  const method = (fetchInit.method ?? "GET").toUpperCase();
  const isGet = method === "GET" && fetchInit.body === undefined;

  if (isGet && cacheTtlMs > 0) {
    const cached = peekApiCache<T>(path);
    if (cached?.isFresh) {
      return cached.data;
    }
    const existing = IN_FLIGHT.get(path) as Promise<T> | undefined;
    if (existing) return existing;
  }

  // Only attach Content-Type when sending a JSON body so GETs stay CORS simple requests (no OPTIONS preflight)
  const headers: HeadersInit | undefined =
    fetchInit.body !== undefined
      ? { "Content-Type": "application/json", ...(fetchInit.headers ?? {}) }
      : fetchInit.headers;

  const exec = (async (): Promise<T> => {
    const fetchOnce = async () => {
      const signal =
        fetchInit.signal ??
        (typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
          ? AbortSignal.timeout(25000)
          : undefined);
      return fetch(`${API_BASE}${path}`, {
        ...fetchInit,
        headers,
        signal,
      });
    };

    let resp: Response;
    try {
      resp = await fetchOnce();
      if (isGet && (resp.status === 502 || resp.status === 503 || resp.status === 504)) {
        if (import.meta.env.MODE !== "test") {
          await new Promise((r) => setTimeout(r, 350));
        }
        resp = await fetchOnce();
      }
    } catch (err) {
      if (!isGet || fetchInit.signal?.aborted) throw err;
      if (import.meta.env.MODE !== "test") {
        await new Promise((r) => setTimeout(r, 350));
      }
      resp = await fetchOnce();
    }

    if (!resp.ok) {
      throw new Error(`API ${resp.status}: ${resp.statusText}`);
    }
    const data = (await resp.json()) as T;
    if (isGet && cacheTtlMs > 0) {
      writeCachedEntry(path, data, cacheTtlMs);
    }
    return data;
  })();

  if (isGet && cacheTtlMs > 0) {
    IN_FLIGHT.set(path, exec);
    try {
      return await exec;
    } finally {
      IN_FLIGHT.delete(path);
    }
  }
  return exec;
}

function toQuery(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const apiPaths = {
  districts: (params?: { region?: string; q?: string }) =>
    `/locations/districts${toQuery(params ?? {})}`,
  todayPanjika: (district?: string) => `/calendar/today${toQuery({ district })}`,
  dayPanjika: (dateStr: string, district?: string) => `/calendar/day/${dateStr}${toQuery({ district })}`,
  monthCalendar: (year: number, month: number, district?: string) =>
    `/calendar/month/${year}/${month}${toQuery({ district })}`,
  yearCalendar: (year: number, district?: string) => `/calendar/year/${year}${toQuery({ district })}`,
  festivals: (params?: { category?: string; region?: string; q?: string }) =>
    `/festivals${toQuery(params ?? {})}`,
  upcomingObservances: (params?: { from_date?: string; days?: number; include_lunar?: boolean }) =>
    `/festivals/upcoming${toQuery(params ?? {})}`,
  festivalDetail: (slug: string) => `/festivals/${encodeURIComponent(slug)}`,
  dailyBriefing: (params?: { district?: string; target_date?: string }) =>
    `/briefing/today${toQuery(params ?? {})}`,
  weather: (district?: string) => `/weather${toQuery({ district })}`,
  news: (params?: { category?: string; district?: string; q?: string; page?: number; page_size?: number }) =>
    `/news${toQuery(params ?? {})}`,
  utilitiesOverview: (district?: string) => `/utilities/overview${toQuery({ district })}`,
  jobs: (params?: {
    q?: string;
    scope?: string;
    employment_type?: string;
    sector?: string;
    role?: string;
    qualification?: string;
    age?: number;
    age_relaxation?: number;
    apply_mode?: string;
    district?: string;
    closing_soon?: boolean;
    verified_only?: boolean;
    sort?: string;
    page?: number;
    page_size?: number;
  }) => `/jobs${toQuery(params ?? {})}`,
  districtPlaces: (district?: string) => `/media/places${toQuery({ district })}`,
  festivalMedia: () => "/media/festivals",
};

export const api = {
  getDistricts: (params?: { region?: string; q?: string }) =>
    requestJson<DistrictListResponse>(apiPaths.districts(params), { cacheTtlMs: 30 * 60_000 }),

  resolveCoordinates: (lat: number, lon: number) =>
    requestJson<LocationResolveResponse>(`/locations/resolve${toQuery({ lat, lon })}`, {
      cacheTtlMs: 10 * 60_000,
    }),

  getTodayPanjika: (district?: string) =>
    requestJson<DailyPanjikaResponse>(apiPaths.todayPanjika(district), { cacheTtlMs: 10 * 60_000 }),

  getDayPanjika: (dateStr: string, district?: string) =>
    requestJson<DailyPanjikaResponse>(apiPaths.dayPanjika(dateStr, district), { cacheTtlMs: 10 * 60_000 }),

  getMonthCalendar: (year: number, month: number, district?: string) =>
    requestJson<MonthlyCalendarResponse>(apiPaths.monthCalendar(year, month, district), {
      cacheTtlMs: 10 * 60_000,
    }),

  getYearCalendar: (year: number, district?: string) =>
    requestJson<AnnualCalendarResponse>(apiPaths.yearCalendar(year, district), {
      cacheTtlMs: 10 * 60_000,
    }),

  getFestivals: (params?: { category?: string; region?: string; q?: string }) =>
    requestJson<FestivalListResponse>(apiPaths.festivals(params), { cacheTtlMs: 10 * 60_000 }),

  getUpcomingObservances: (params?: { from_date?: string; days?: number; include_lunar?: boolean }) =>
    requestJson<UpcomingObservancesResponse>(apiPaths.upcomingObservances(params), {
      cacheTtlMs: 10 * 60_000,
    }),

  getFestivalDetail: (slug: string) =>
    requestJson<FestivalDetailResponse>(apiPaths.festivalDetail(slug), { cacheTtlMs: 10 * 60_000 }),

  getDailyBriefing: (params?: { district?: string; target_date?: string }) =>
    requestJson<DailyBriefingResponse>(apiPaths.dailyBriefing(params), { cacheTtlMs: 3 * 60_000 }),

  getWeather: (district?: string) =>
    requestJson<WeatherResponse>(apiPaths.weather(district), { cacheTtlMs: 3 * 60_000 }),

  getNews: (params?: { category?: string; district?: string; q?: string; page?: number; page_size?: number }) =>
    requestJson<NewsListResponse>(apiPaths.news(params), { cacheTtlMs: 3 * 60_000 }),

  refreshNews: async () => {
    const res = await requestJson<{ status: string; new_articles: number }>("/news/refresh", {
      method: "POST",
    });
    invalidateApiCache("/news");
    invalidateApiCache("/briefing");
    return res;
  },

  getVapidPublicKey: () =>
    requestJson<{ configured: boolean; public_key: string | null }>("/notifications/vapid-public-key", {
      cacheTtlMs: 30 * 60_000,
    }),

  subscribePush: (body: {
    endpoint: string;
    keys: { p256dh: string; auth: string };
    district_slug: string;
    language: string;
    preferences: NotificationPreferences;
  }) =>
    requestJson("/notifications/subscribe", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getUpcomingReminders: (params: Partial<NotificationPreferences> & { from_date?: string; days?: number }) =>
    requestJson<UpcomingRemindersResponse>(`/notifications/upcoming-reminders${toQuery(params)}`, {
      cacheTtlMs: 60_000,
    }),

  getUtilitiesOverview: (district?: string) =>
    requestJson<UtilityHubOverviewResponse>(apiPaths.utilitiesOverview(district), {
      cacheTtlMs: 10 * 60_000,
    }),

  getJobs: (params?: {
    q?: string;
    scope?: string;
    employment_type?: string;
    sector?: string;
    role?: string;
    qualification?: string;
    age?: number;
    age_relaxation?: number;
    apply_mode?: string;
    district?: string;
    closing_soon?: boolean;
    verified_only?: boolean;
    sort?: string;
    page?: number;
    page_size?: number;
  }) =>
    requestJson<JobListResponse>(apiPaths.jobs(params), {
      cacheTtlMs: 3 * 60_000,
    }),

  refreshJobs: async () => {
    const res = await requestJson<{ status: string; curated_added: number; new_feed_jobs: number }>(
      "/jobs/refresh",
      { method: "POST" }
    );
    invalidateApiCache("/jobs");
    return res;
  },

  getDistrictPlaces: (district?: string) =>
    requestJson<DistrictPlacesResponse>(apiPaths.districtPlaces(district), {
      cacheTtlMs: 6 * 60 * 60_000,
    }),

  getFestivalMedia: () =>
    requestJson<FestivalMediaResponse>(apiPaths.festivalMedia(), {
      cacheTtlMs: 6 * 60 * 60_000,
    }),
};
