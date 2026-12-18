import { Compass, ExternalLink, MapPin } from "lucide-react";
import { useCachedApi } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths } from "../../services/api.ts";

/**
 * Renders 10 real places to visit in the selected Odisha district right above the footer,
 * backed by Wikimedia Commons copyright-free photography with source links.
 */
export function DistrictPlacesFooter() {
  const { lang, pick } = useLanguage();
  const { district, districtSlug } = useLocality();
  const { data, loading } = useCachedApi(
    apiPaths.districtPlaces(districtSlug),
    () => api.getDistrictPlaces(districtSlug),
    ""
  );

  const districtName = pick(district.name);
  const places = data?.places ?? [];

  if (!loading && places.length === 0) return null;

  return (
    <section
      aria-label={
        lang === "od"
          ? `${districtName} ରେ ବୁଲିବା ପାଇଁ ୧୦ଟି ପ୍ରସିଦ୍ଧ ସ୍ଥାନ`
          : `10 popular places to visit in ${districtName}`
      }
      className="mx-auto w-full max-w-7xl px-4 sm:px-6 pb-8 lg:pb-10"
    >
      <div className="rounded-3xl bg-ivory-card border border-ivory-border p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ivory-border pb-3.5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lang === "od" ? "ପର୍ଯ୍ୟଟନ ଓ ଐତିହ୍ୟ" : "EXPLORE DISTRICT"}
              </span>
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-charcoal">
              {lang === "od"
                ? `${districtName} ରେ ବୁଲିବା ପାଇଁ ୧୦ଟି ପ୍ରସିଦ୍ଧ ସ୍ଥାନ`
                : `10 Popular Places to Visit in ${districtName}`}
            </h2>
          </div>
          <span className="text-[11px] font-medium text-muted">
            {lang === "od"
              ? "ଫଟୋ: Wikimedia Commons (କପିରାଇଟ୍-ମୁକ୍ତ / CC)"
              : "Photos: Wikimedia Commons (CC / Public Domain)"}
          </span>
        </div>

        {loading && places.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-ivory-border bg-ivory-muted/70 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-ivory-muted" />
                <div className="p-3 h-10" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {places.slice(0, 10).map((place, idx) => (
              <a
                key={`${place.wiki_title}-${idx}`}
                href={place.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-ivory-border bg-ivory-card overflow-hidden flex flex-col hover:border-forest/40 transition-colors"
              >
                <div className="relative aspect-[4/3] w-full bg-ivory-muted overflow-hidden">
                  {place.image_url ? (
                    <img
                      src={place.image_url}
                      alt={pick(place.name)}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-forest-soft text-forest">
                      <MapPin className="h-6 w-6" aria-hidden="true" />
                    </div>
                  )}
                  <span className="absolute top-2 left-2 rounded-full bg-black/65 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {idx + 1}
                  </span>
                </div>

                <div className="p-3 flex flex-col justify-between flex-1 gap-1.5">
                  <span className="text-xs sm:text-sm font-bold text-charcoal group-hover:text-forest leading-snug line-clamp-2">
                    {pick(place.name)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted">
                    <span className="truncate">{place.attribution}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
