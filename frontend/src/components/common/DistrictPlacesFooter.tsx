import { Compass } from "lucide-react";
import { useCachedApi } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths, resolveMediaUrl } from "../../services/api.ts";
import AccordionGallery, { type AccordionGalleryItem } from "../ui/AccordionGallery.tsx";

/**
 * Renders 10 real places to visit in the selected Odisha district using
 * React Bits `<AccordionGallery />` (GSAP expand/tilt/parallax animation).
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

  const items: AccordionGalleryItem[] = places.slice(0, 10).map((place, idx) => ({
    image: resolveMediaUrl(place.image_url),
    label: pick(place.name),
    subtitle: place.attribution,
    badge: idx + 1,
    link: place.source_url,
    alt: pick(place.name),
  }));

  return (
    <section
      aria-label={
        lang === "od"
          ? `${districtName} ରେ ବୁଲିବା ପାଇଁ ୧୦ଟି ପ୍ରସିଦ୍ଧ ସ୍ଥାନ`
          : `10 popular places to visit in ${districtName}`
      }
      className="pt-2"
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
              ? "କପିରାଇଟ୍-ମୁକ୍ତ / CC ଫଟୋ"
              : "Licensed CC / Public Domain Photos"}
          </span>
        </div>

        {loading && places.length === 0 ? (
          <div className="flex flex-col sm:flex-row gap-2 h-[640px] sm:h-[400px]">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className={`rounded-2xl bg-ivory-muted/80 animate-pulse ${
                  idx === 2 ? "flex-[5]" : "flex-1"
                }`}
              />
            ))}
          </div>
        ) : (
          <AccordionGallery
            items={items}
            defaultIndex={2}
            expandRatio={0.42}
            mobileExpandRatio={0.34}
            height={400}
            mobileHeight={720}
            gap={8}
            radius={14}
            trigger="hover"
            accentColor="#60A5FA"
            overlayColor="#0B1120"
            ariaLabel={
              lang === "od"
                ? `${districtName} ରେ ବୁଲିବା ପାଇଁ ୧୦ଟି ପ୍ରସିଦ୍ଧ ସ୍ଥାନ`
                : `10 popular places to visit in ${districtName}`
            }
          />
        )}
      </div>
    </section>
  );
}
