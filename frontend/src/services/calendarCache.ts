import type {
  AnnualCalendarResponse,
  DailyPanjikaResponse,
  MonthlyCalendarResponse,
} from "../types/api.ts";
import { api } from "./api.ts";

const DB_NAME = "odiapulse-calendar-db";
const DB_VERSION = 1;
const STORES = ["daily_panjika", "monthly_calendar", "annual_calendar"] as const;
type StoreName = (typeof STORES)[number];

interface CacheEntry<T> {
  key: string;
  data: T;
  savedAt: number;
}

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

function openCalendarDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const store of STORES) {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: "key" });
          }
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(store: StoreName, key: string): Promise<CacheEntry<T> | null> {
  const db = await openCalendarDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, "readonly");
      const req = tx.objectStore(store).get(key);
      req.onsuccess = () => resolve((req.result as CacheEntry<T> | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPut<T>(store: StoreName, key: string, data: T): Promise<void> {
  const db = await openCalendarDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, "readwrite");
      tx.objectStore(store).put({ key, data, savedAt: Date.now() } satisfies CacheEntry<T>);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export interface CachedResult<T> {
  data: T;
  fromOfflineCache: boolean;
}

async function fetchWithIdbCache<T>(
  store: StoreName,
  key: string,
  fetcher: () => Promise<T>
): Promise<CachedResult<T>> {
  const cached = await idbGet<T>(store, key);
  const isFresh = cached !== null && Date.now() - cached.savedAt < SIX_HOURS_MS;

  if (isFresh && cached) {
    return { data: cached.data, fromOfflineCache: false };
  }

  try {
    const fresh = await fetcher();
    await idbPut(store, key, fresh);
    return { data: fresh, fromOfflineCache: false };
  } catch (err) {
    if (cached) {
      return { data: cached.data, fromOfflineCache: true };
    }
    throw err;
  }
}

export function getCachedDayPanjika(
  dateStr: string,
  districtSlug: string
): Promise<CachedResult<DailyPanjikaResponse>> {
  return fetchWithIdbCache("daily_panjika", `${dateStr}:${districtSlug}`, () =>
    api.getDayPanjika(dateStr, districtSlug)
  );
}

export function getCachedMonthCalendar(
  year: number,
  month: number,
  districtSlug: string
): Promise<CachedResult<MonthlyCalendarResponse>> {
  return fetchWithIdbCache("monthly_calendar", `${year}-${month}:${districtSlug}`, () =>
    api.getMonthCalendar(year, month, districtSlug)
  );
}

export function getCachedYearCalendar(
  year: number,
  districtSlug: string
): Promise<CachedResult<AnnualCalendarResponse>> {
  return fetchWithIdbCache("annual_calendar", `${year}:${districtSlug}`, () =>
    api.getYearCalendar(year, districtSlug)
  );
}
