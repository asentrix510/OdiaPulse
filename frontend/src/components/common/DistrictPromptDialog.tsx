import { useEffect, useMemo, useState } from "react";
import { LocateFixed, MapPin, Search, X } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";

const REGION_OPTIONS = ["", "coastal", "northern", "southern", "western", "central"] as const;

const REGION_LABELS: Record<string, { en: string; od: string }> = {
  "": { en: "All Regions", od: "ସମସ୍ତ ଅଞ୍ଚଳ" },
  coastal: { en: "Coastal", od: "ଉପକୂଳ" },
  northern: { en: "Northern", od: "ଉତ୍ତର" },
  southern: { en: "Southern", od: "ଦକ୍ଷିଣ" },
  western: { en: "Western", od: "ପଶ୍ଚିମ" },
  central: { en: "Central", od: "ମଧ୍ୟ" },
};

/**
 * Industry-standard accessible modal dialog prompting users to select an Odisha
 * district when auto-detected outside Odisha or when geolocation is unavailable.
 */
export function DistrictPromptDialog() {
  const { lang, pick } = useLanguage();
  const {
    districts,
    districtSlug,
    setDistrictSlug,
    locationPromptOpen,
    locationPromptReason,
    dismissLocationPrompt,
    detectCurrentLocation,
    isDetecting,
  } = useLocality();

  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<string>("");

  useEffect(() => {
    if (!locationPromptOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissLocationPrompt();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [locationPromptOpen, dismissLocationPrompt]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts.filter((d) => {
      if (region && d.region.toLowerCase() !== region) return false;
      if (!q) return true;
      return (
        d.name.en.toLowerCase().includes(q) ||
        d.name.od.toLowerCase().includes(q) ||
        d.headquarters.en.toLowerCase().includes(q) ||
        d.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [districts, query, region]);

  if (!locationPromptOpen) return null;

  const isOutside = locationPromptReason === "outside_odisha";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismissLocationPrompt();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="district-prompt-title"
        className="w-full max-w-xl border editorial-rule bg-ivory-card text-charcoal shadow-2xl flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b editorial-rule p-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#B91C1C] dark:text-[#F87171]" aria-hidden="true" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#B91C1C] dark:text-[#F87171]">
                {isOutside
                  ? lang === "od"
                    ? "ଓଡ଼ିଶା ବାହାରେ ଅବସ୍ଥିତ"
                    : "OUTSIDE ODISHA DETECTED"
                  : lang === "od"
                  ? "ଆପଣଙ୍କ ଜିଲ୍ଲା ବାଛନ୍ତୁ"
                  : "SELECT YOUR DISTRICT"}
              </span>
            </div>
            <h2
              id="district-prompt-title"
              className="font-display text-xl sm:text-2xl font-extrabold text-charcoal leading-tight"
            >
              {isOutside
                ? lang === "od"
                  ? "ଦୟାକରି ଏକ ଓଡ଼ିଶା ଜିଲ୍ଲା ଚୟନ କରନ୍ତୁ"
                  : "Choose an Odisha district to continue"
                : lang === "od"
                ? "ବ୍ୟକ୍ତିଗତ ସୂଚନା ପାଇଁ ଜିଲ୍ଲା ବାଛନ୍ତୁ"
                : "Select your Odisha district"}
            </h2>
            <p className="font-serif text-sm text-muted leading-relaxed">
              {isOutside
                ? lang === "od"
                  ? "ଆପଣଙ୍କ ବର୍ତ୍ତମାନର ଅବସ୍ଥାନ ଓଡ଼ିଶା ବାହାରେ ଜଣାପଡ଼ୁଛି। ପାଞ୍ଜି, ପାଣିପାଗ ଓ ସ୍ଥାନୀୟ ଖବର ଦେଖିବା ପାଇଁ ନିଜ ପସନ୍ଦର ଜିଲ୍ଲା ବାଛନ୍ତୁ।"
                  : "Your current location appears to be outside Odisha. Pick a district to personalize your daily panjika, weather, and regional news."
                : lang === "od"
                ? "ଆପଣଙ୍କ ଅଞ୍ଚଳର ସଠିକ୍ ପାଞ୍ଜି, ପାଣିପାଗ ଓ ଖବର ପାଇଁ ଗୋଟିଏ ଜିଲ୍ଲା ବାଛନ୍ତୁ।"
                : "Pick a district for accurate local panjika timings, weather forecasts, and news."}
            </p>
          </div>
          <button
            type="button"
            onClick={dismissLocationPrompt}
            aria-label={lang === "od" ? "ବନ୍ଦ କରନ୍ତୁ" : "Close dialog"}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-ivory-border text-muted hover:text-charcoal hover:border-charcoal transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Region Filter */}
        <div className="p-4 border-b border-ivory-border space-y-3 bg-ivory">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === "od" ? "ଜିଲ୍ଲା ଖୋଜନ୍ତୁ..." : "Search (Puri, Cuttack...)"}
                aria-label={lang === "od" ? "ଜିଲ୍ଲା ଖୋଜନ୍ତୁ" : "Search districts"}
                className="w-full min-h-[38px] border border-ivory-border bg-ivory-card pl-9 pr-3 py-1.5 text-sm text-charcoal focus:outline-none focus:border-charcoal"
              />
            </div>
            <button
              type="button"
              onClick={() => void detectCurrentLocation()}
              disabled={isDetecting}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 editorial-cta px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] disabled:opacity-60 cursor-pointer"
            >
              <LocateFixed className={`h-3.5 w-3.5 ${isDetecting ? "animate-pulse" : ""}`} />
              <span>
                {isDetecting
                  ? lang === "od"
                    ? "ଖୋଜାଯାଉଛି..."
                    : "Detecting..."
                  : lang === "od"
                  ? "ପୁଣି ଚିହ୍ନଟ କରନ୍ତୁ"
                  : "Retry GPS"}
              </span>
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {REGION_OPTIONS.map((r) => (
              <button
                key={r || "all"}
                type="button"
                onClick={() => setRegion(r)}
                className={`shrink-0 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                  region === r
                    ? "bg-[#B91C1C] border-[#B91C1C] text-white"
                    : "border-ivory-border bg-ivory-card text-muted hover:text-charcoal"
                }`}
              >
                {pick(REGION_LABELS[r])}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable District Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <p className="py-8 text-center font-serif text-sm text-muted">
              {lang === "od" ? "କୌଣସି ଜିଲ୍ଲା ମିଳିଲା ନାହିଁ।" : "No matching district found."}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filtered.map((d) => {
                const selected = d.slug === districtSlug;
                return (
                  <button
                    key={d.slug}
                    type="button"
                    onClick={() => setDistrictSlug(d.slug)}
                    className={`p-3 text-left border transition-colors cursor-pointer ${
                      selected
                        ? "border-[#B91C1C] bg-terracotta-soft/60 text-charcoal"
                        : "border-ivory-border bg-ivory hover:border-charcoal/70 text-charcoal"
                    }`}
                  >
                    <span className="block font-display text-sm font-bold leading-snug truncate">
                      {pick(d.name)}
                    </span>
                    <span className="block font-odia text-[11px] text-muted truncate mt-0.5">
                      {lang === "en" ? d.name.od : d.name.en}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-ivory-border px-5 py-3 bg-ivory">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            {filtered.length} / {districts.length}{" "}
            {lang === "od" ? "ଜିଲ୍ଲା" : "DISTRICTS"}
          </span>
          <button
            type="button"
            onClick={dismissLocationPrompt}
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-muted hover:text-charcoal cursor-pointer"
          >
            {lang === "od" ? "ଏବେ ପାଇଁ ଛାଡ଼ନ୍ତୁ (ଖୋର୍ଦ୍ଧା)" : "Skip for now (Khordha)"}
          </button>
        </div>
      </div>
    </div>
  );
}
