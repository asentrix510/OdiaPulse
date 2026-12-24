import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ODISHA_DISTRICTS_FALLBACK } from "../data/odishaDistricts.ts";
import { api } from "../services/api.ts";
import type { District } from "../types/api.ts";

const STORAGE_KEY = "odiapulse.district";
const PROMPT_DISMISSED_KEY = "odiapulse.location_prompt_dismissed";

export type LocationPromptReason = "outside_odisha" | "manual_select";

const DEFAULT_DISTRICT: District =
  ODISHA_DISTRICTS_FALLBACK.find((d) => d.slug === "khordha") ?? ODISHA_DISTRICTS_FALLBACK[0];

/** Approximate Odisha geographic bounding box for offline/fallback validation. */
function isRoughlyInOdisha(lat: number, lon: number): boolean {
  return lat >= 17.75 && lat <= 22.6 && lon >= 81.35 && lon <= 87.55;
}

interface LocalityContextValue {
  districtSlug: string;
  district: District;
  districts: District[];
  setDistrictSlug: (slug: string) => void;
  detectCurrentLocation: () => Promise<void>;
  isDetecting: boolean;
  isDistrictSwitching: boolean;
  locationError: string | null;
  locationPromptOpen: boolean;
  locationPromptReason: LocationPromptReason;
  openLocationPrompt: (reason?: LocationPromptReason) => void;
  dismissLocationPrompt: () => void;
}

const LocalityContext = createContext<LocalityContextValue | null>(null);

function readSavedSlug(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function readPromptDismissed(): boolean {
  try {
    return localStorage.getItem(PROMPT_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function LocalityProvider({ children }: { children: ReactNode }) {
  const [districtSlug, setDistrictSlugState] = useState<string>(() => readSavedSlug() || "khordha");
  const [districts, setDistricts] = useState<District[]>(ODISHA_DISTRICTS_FALLBACK);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isDistrictSwitching, setIsDistrictSwitching] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationPromptOpen, setLocationPromptOpen] = useState(false);
  const [locationPromptReason, setLocationPromptReason] =
    useState<LocationPromptReason>("manual_select");
  const switchTokenRef = useRef(0);
  const slugRef = useRef(districtSlug);
  slugRef.current = districtSlug;

  useEffect(() => {
    let active = true;
    const syncDistricts = () => {
      api
        .getDistricts()
        .then((res) => {
          if (active && res.districts.length > 0) {
            setDistricts(res.districts);
          }
        })
        .catch(() => {
          // Keep ODISHA_DISTRICTS_FALLBACK silently
        });
    };
    const timer = window.setTimeout(syncDistricts, 1200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const dismissLocationPrompt = useCallback(() => {
    setLocationPromptOpen(false);
    try {
      localStorage.setItem(PROMPT_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const openLocationPrompt = useCallback((reason: LocationPromptReason = "manual_select") => {
    setLocationPromptReason(reason);
    setLocationPromptOpen(true);
  }, []);

  const setDistrictSlug = useCallback((slug: string) => {
    const changed = slug !== slugRef.current;
    setDistrictSlugState(slug);
    setLocationError(null);
    setLocationPromptOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, slug);
      localStorage.setItem(PROMPT_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage write errors
    }

    if (!changed || import.meta.env.MODE === "test") return;

    // Show immediate switch feedback until the new district's primary data settles (capped for safety)
    const token = ++switchTokenRef.current;
    setIsDistrictSwitching(true);
    const minTimer = new Promise<void>((r) => window.setTimeout(r, 420));
    const maxCap = new Promise<void>((r) => window.setTimeout(r, 4500));
    const dataReady = Promise.allSettled([
      api.getDailyBriefing({ district: slug }),
      api.getWeather(slug),
      api.getDistrictPlaces(slug),
    ]).then(() => undefined);

    void Promise.race([Promise.all([minTimer, dataReady]), maxCap]).finally(() => {
      if (switchTokenRef.current === token) {
        setIsDistrictSwitching(false);
      }
    });
  }, []);

  const detectCurrentLocation = useCallback(async () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setLocationError("Geolocation is not supported by this browser.");
      openLocationPrompt("manual_select");
      return;
    }
    setIsDetecting(true);
    setLocationError(null);
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 10 * 60_000,
        });
      });
      const { latitude, longitude } = pos.coords;
      try {
        const resolved = await api.resolveCoordinates(latitude, longitude);
        if (resolved.in_odisha) {
          setDistrictSlug(resolved.district.slug);
        } else {
          setLocationError("Your location is outside Odisha. Please select a district.");
          openLocationPrompt("outside_odisha");
        }
      } catch {
        // Fallback when coordinate API is offline
        if (!isRoughlyInOdisha(latitude, longitude)) {
          setLocationError("Your location is outside Odisha. Please select a district.");
          openLocationPrompt("outside_odisha");
        } else {
          openLocationPrompt("manual_select");
        }
      }
    } catch {
      setLocationError("Could not detect location. Please choose your district manually.");
      openLocationPrompt("manual_select");
    } finally {
      setIsDetecting(false);
    }
  }, [setDistrictSlug, openLocationPrompt]);

  // Auto-detect once on first visit (never re-prompt users who already picked or skipped)
  useEffect(() => {
    if (import.meta.env.MODE === "test") return;
    if (readSavedSlug() || readPromptDismissed()) return;
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      openLocationPrompt("manual_select");
      return;
    }
    void detectCurrentLocation();
    // Run only once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const district = useMemo(
    () => districts.find((d) => d.slug === districtSlug) ?? DEFAULT_DISTRICT,
    [districts, districtSlug]
  );

  const value = useMemo<LocalityContextValue>(
    () => ({
      districtSlug,
      district,
      districts,
      setDistrictSlug,
      detectCurrentLocation,
      isDetecting,
      isDistrictSwitching,
      locationError,
      locationPromptOpen,
      locationPromptReason,
      openLocationPrompt,
      dismissLocationPrompt,
    }),
    [
      districtSlug,
      district,
      districts,
      setDistrictSlug,
      detectCurrentLocation,
      isDetecting,
      isDistrictSwitching,
      locationError,
      locationPromptOpen,
      locationPromptReason,
      openLocationPrompt,
      dismissLocationPrompt,
    ]
  );

  return <LocalityContext.Provider value={value}>{children}</LocalityContext.Provider>;
}

export function useLocality(): LocalityContextValue {
  const ctx = useContext(LocalityContext);
  if (!ctx) {
    throw new Error("useLocality must be used within a LocalityProvider");
  }
  return ctx;
}
