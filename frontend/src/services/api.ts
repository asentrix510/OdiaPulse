import type {
  AnnualCalendarResponse,
  DailyBriefingResponse,
  DailyPanjikaResponse,
  DistrictListResponse,
  FestivalDetailResponse,
  FestivalListResponse,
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

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const signal =
    init?.signal ??
    (typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
      ? AbortSignal.timeout(15000)
      : undefined);
  const resp = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
    signal,
  });
  if (!resp.ok) {
    throw new Error(`API ${resp.status}: ${resp.statusText}`);
  }
  return resp.json() as Promise<T>;
}

function toQuery(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  getDistricts: (params?: { region?: string; q?: string }) =>
    requestJson<DistrictListResponse>(`/locations/districts${toQuery(params ?? {})}`),

  resolveCoordinates: (lat: number, lon: number) =>
    requestJson<LocationResolveResponse>(`/locations/resolve${toQuery({ lat, lon })}`),

  getTodayPanjika: (district?: string) =>
    requestJson<DailyPanjikaResponse>(`/calendar/today${toQuery({ district })}`),

  getDayPanjika: (dateStr: string, district?: string) =>
    requestJson<DailyPanjikaResponse>(`/calendar/day/${dateStr}${toQuery({ district })}`),

  getMonthCalendar: (year: number, month: number, district?: string) =>
    requestJson<MonthlyCalendarResponse>(`/calendar/month/${year}/${month}${toQuery({ district })}`),

  getYearCalendar: (year: number, district?: string) =>
    requestJson<AnnualCalendarResponse>(`/calendar/year/${year}${toQuery({ district })}`),

  getFestivals: (params?: { category?: string; region?: string; q?: string }) =>
    requestJson<FestivalListResponse>(`/festivals${toQuery(params ?? {})}`),

  getUpcomingObservances: (params?: { from_date?: string; days?: number; include_lunar?: boolean }) =>
    requestJson<UpcomingObservancesResponse>(`/festivals/upcoming${toQuery(params ?? {})}`),

  getFestivalDetail: (slug: string) =>
    requestJson<FestivalDetailResponse>(`/festivals/${encodeURIComponent(slug)}`),

  getDailyBriefing: (params?: { district?: string; target_date?: string }) =>
    requestJson<DailyBriefingResponse>(`/briefing/today${toQuery(params ?? {})}`),

  getWeather: (district?: string) =>
    requestJson<WeatherResponse>(`/weather${toQuery({ district })}`),

  getNews: (params?: { category?: string; district?: string; q?: string; page?: number; page_size?: number }) =>
    requestJson<NewsListResponse>(`/news${toQuery(params ?? {})}`),

  refreshNews: () => requestJson<{ status: string; new_articles: number }>("/news/refresh", { method: "POST" }),

  getVapidPublicKey: () =>
    requestJson<{ configured: boolean; public_key: string | null }>("/notifications/vapid-public-key"),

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
    requestJson<UpcomingRemindersResponse>(`/notifications/upcoming-reminders${toQuery(params)}`),

  getUtilitiesOverview: (district?: string) =>
    requestJson<UtilityHubOverviewResponse>(`/utilities/overview${toQuery({ district })}`),
};
