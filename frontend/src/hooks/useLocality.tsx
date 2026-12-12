import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "../services/api.ts";
import type { District } from "../types/api.ts";

const STORAGE_KEY = "odiapulse.district";

const DEFAULT_DISTRICT: District = {
  slug: "khordha",
  name: { en: "Khordha", od: "ଖୋର୍ଦ୍ଧା" },
  headquarters: { en: "Bhubaneswar", od: "ଭୁବନେଶ୍ୱର" },
  region: "coastal",
  lat: 20.2961,
  lon: 85.8245,
  aliases: ["bhubaneswar", "bbsr", "khurda", "jatni"],
};

interface LocalityContextValue {
  districtSlug: string;
  district: District;
  districts: District[];
  setDistrictSlug: (slug: string) => void;
  detectCurrentLocation: () => Promise<void>;
  isDetecting: boolean;
  locationError: string | null;
}

const LocalityContext = createContext<LocalityContextValue | null>(null);

function readSavedSlug(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || "khordha";
  } catch {
    return "khordha";
  }
}

export function LocalityProvider({ children }: { children: ReactNode }) {
  const [districtSlug, setDistrictSlugState] = useState<string>(readSavedSlug);
  const [districts, setDistricts] = useState<District[]>([DEFAULT_DISTRICT]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getDistricts()
      .then((res) => {
        if (active && res.districts.length > 0) {
          setDistricts(res.districts);
        }
      })
      .catch(() => {
        // Keep DEFAULT_DISTRICT offline fallback silently
      });
    return () => {
      active = false;
    };
  }, []);

  const setDistrictSlug = useCallback((slug: string) => {
    setDistrictSlugState(slug);
    setLocationError(null);
    try {
      localStorage.setItem(STORAGE_KEY, slug);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const detectCurrentLocation = useCallback(async () => {
    if (!("geolocation" in navigator)) {
      setLocationError("Geolocation is not supported by this browser.");
      return;
    }
    setIsDetecting(true);
    setLocationError(null);
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 8000,
        });
      });
      const resolved = await api.resolveCoordinates(pos.coords.latitude, pos.coords.longitude);
      setDistrictSlug(resolved.district.slug);
    } catch {
      setLocationError("Could not detect location. Please choose your district manually.");
    } finally {
      setIsDetecting(false);
    }
  }, [setDistrictSlug]);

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
      locationError,
    }),
    [districtSlug, district, districts, setDistrictSlug, detectCurrentLocation, isDetecting, locationError]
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
