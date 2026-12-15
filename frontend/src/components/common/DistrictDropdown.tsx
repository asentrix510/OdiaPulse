import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, MapPin, Navigation, Search } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";

const REGIONS = [
  { key: "all", en: "All Regions", od: "ସମସ୍ତ ଅଞ୍ଚଳ" },
  { key: "coastal", en: "Coastal Odisha", od: "ଉପକୂଳ ଓଡ଼ିଶା" },
  { key: "western", en: "Western Odisha", od: "ପଶ୍ଚିମ ଓଡ଼ିଶା" },
  { key: "southern", en: "Southern Odisha", od: "ଦକ୍ଷିଣ ଓଡ଼ିଶା" },
  { key: "northern", en: "Northern Odisha", od: "ଉତ୍ତର ଓଡ଼ିଶା" },
  { key: "central", en: "Central Odisha", od: "ମଧ୍ୟ ଓଡ଼ିଶା" },
];

export function DistrictDropdown() {
  const { lang, t, pick } = useLanguage();
  const {
    district,
    districtSlug,
    districts,
    setDistrictSlug,
    detectCurrentLocation,
    isDetecting,
    locationError,
  } = useLocality();

  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState("all");
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts.filter((d) => {
      if (region !== "all" && d.region !== region) return false;
      if (!q) return true;
      return [d.slug, d.name.en, d.name.od, d.headquarters.en, d.headquarters.od, ...d.aliases]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [districts, region, query]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t.common.selectLocality}
        className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-ivory-border bg-ivory-card px-2 sm:px-3 py-1.5 text-xs font-medium text-charcoal hover:border-terracotta/50 transition-colors cursor-pointer"
      >
        <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
        <span className="max-w-[60px] sm:max-w-[104px] truncate">{pick(district.name)}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="fixed inset-x-3 top-[4.25rem] sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-80 max-h-[calc(100dvh-5.5rem)] flex flex-col rounded-2xl border border-ivory-border bg-ivory-card shadow-xl z-50 overflow-hidden">
          <div className="p-3 space-y-2.5 border-b border-ivory-border">
            <button
              type="button"
              disabled={isDetecting}
              onClick={async () => {
                await detectCurrentLocation();
                setOpen(false);
              }}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-forest text-white dark:text-[#0B1933] py-2 px-3 text-xs font-semibold hover:bg-forest-dark disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>{isDetecting ? t.common.detecting : t.common.detectLocation}</span>
            </button>

            {locationError && (
              <p className="text-[11px] text-terracotta bg-terracotta-soft rounded-lg px-2.5 py-1.5">
                {locationError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-2">
              <select
                aria-label={lang === "od" ? "ଓଡ଼ିଶାର ଅଞ୍ଚଳ ଅନୁଯାୟୀ ବାଛନ୍ତୁ" : "Filter by Odisha region"}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl border border-ivory-border bg-ivory px-2.5 py-1.5 text-xs text-charcoal focus:outline-none focus:border-forest cursor-pointer"
              >
                {REGIONS.map((r) => (
                  <option key={r.key} value={r.key}>
                    {lang === "od" ? r.od : r.en}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`${t.common.search} (Puri, Cuttack...)`}
                  className="w-full rounded-xl border border-ivory-border bg-ivory pl-8 pr-2.5 py-1.5 text-xs text-charcoal placeholder:text-muted/70 focus:outline-none focus:border-forest"
                />
              </div>
            </div>
          </div>

          <div className="flex-1 max-h-60 overflow-y-auto p-1.5 space-y-0.5" role="listbox">
            {filtered.map((d) => {
              const active = d.slug === districtSlug;
              return (
                <button
                  key={d.slug}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setDistrictSlug(d.slug);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? "bg-forest-soft text-forest font-semibold"
                      : "text-charcoal hover:bg-ivory-muted"
                  }`}
                >
                  <div>
                    <div>{pick(d.name)}</div>
                    <div className="text-[11px] text-muted">{pick(d.headquarters)}</div>
                  </div>
                  {active && <Check className="h-3.5 w-3.5 text-forest shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
