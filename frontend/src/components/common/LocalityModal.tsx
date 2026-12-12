import { useMemo, useState } from "react";
import { MapPin, Navigation, Search, X } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";

interface LocalityModalProps {
  open: boolean;
  onClose: () => void;
}

export function LocalityModal({ open, onClose }: LocalityModalProps) {
  const { t, pick } = useLanguage();
  const {
    districtSlug,
    districts,
    setDistrictSlug,
    detectCurrentLocation,
    isDetecting,
    locationError,
  } = useLocality();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return districts;
    return districts.filter((d) =>
      [d.slug, d.name.en, d.name.od, d.headquarters.en, d.headquarters.od, ...d.aliases]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [districts, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.common.selectLocality}
    >
      <div className="w-full max-w-lg rounded-2xl border border-ivory-border bg-ivory-card shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-ivory-border px-5 py-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-terracotta" />
            <h2 className="text-lg font-semibold text-charcoal">{t.common.selectLocality}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="rounded-lg p-1.5 text-muted hover:bg-ivory-muted hover:text-charcoal cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <button
            type="button"
            disabled={isDetecting}
            onClick={async () => {
              await detectCurrentLocation();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-forest text-white py-2.5 px-4 text-sm font-medium hover:bg-forest-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Navigation className="h-4 w-4" />
            <span>{isDetecting ? t.common.detecting : t.common.detectLocation}</span>
          </button>

          {locationError && (
            <p className="text-xs text-terracotta bg-terracotta-soft rounded-lg px-3 py-2">
              {locationError}
            </p>
          )}

          <div>
            <p className="text-xs font-medium text-muted mb-2">{t.common.manualSelect}</p>
            <div className="relative">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`${t.common.search} (Puri, Cuttack, Rourkela...)`}
                className="w-full rounded-xl border border-ivory-border bg-ivory pl-9 pr-3 py-2 text-sm text-charcoal placeholder:text-muted/70 focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1">
            {filtered.map((d) => {
              const active = d.slug === districtSlug;
              return (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => {
                    setDistrictSlug(d.slug);
                    onClose();
                  }}
                  className={`text-left rounded-xl border px-3 py-2 transition-colors cursor-pointer ${
                    active
                      ? "border-forest bg-forest-soft text-forest"
                      : "border-ivory-border bg-ivory/60 hover:bg-ivory-muted text-charcoal"
                  }`}
                >
                  <div className="text-sm font-semibold">{pick(d.name)}</div>
                  <div className="text-xs text-muted">{pick(d.headquarters)}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
