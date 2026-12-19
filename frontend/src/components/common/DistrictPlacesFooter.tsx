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

  const toGalleryItem = (place: (typeof places)[number], idx: number): AccordionGalleryItem => ({
    image: resolveMediaUrl(place.image_url),
    label: pick(place.name),
    subtitle: place.attribution,
    badge: idx + 1,
    link: place.source_url,
    alt: pick(place.name),
  });

  const firstRow = places.slice(0, 5).map((p, i) => toGalleryItem(p, i));
  const secondRow = places.slice(5, 10).map((p, i) => toGalleryItem(p, i + 5));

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
          <div className="space-y-3">
            {[0, 1].map((row) => (
              <div
                key={row}
                className="flex gap-2.5 h-[260px] sm:h-[300px]"
              >
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl bg-ivory-muted/80 animate-pulse ${
                      idx === (row === 0 ? 1 : 3) ? "flex-[4]" : "flex-1"
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {firstRow.length > 0 && (
              <AccordionGallery
                items={firstRow}
                defaultIndex={1}
                expandRatio={0.5}
                height={320}
                gap={10}
                radius={16}
                trigger="hover"
                accentColor="#60A5FA"
                overlayColor="#0B1120"
                ariaLabel={
                  lang === "od"
                    ? `${districtName} ପ୍ରଥମ ୫ଟି ସ୍ଥାନ`
                    : `Top places 1 to 5 in ${districtName}`
                }
                className="max-[640px]:!h-[540px]"
              />
            )}
            {secondRow.length > 0 && (
              <AccordionGallery
                items={secondRow}
                defaultIndex={3}
                expandRatio={0.5}
                height={320}
                gap={10}
                radius={16}
                trigger="hover"
                accentColor="#FBBF24"
                overlayColor="#0B1120"
                ariaLabel={
                  lang === "od"
                    ? `${districtName} ପରବର୍ତ୍ତୀ ୫ଟି ସ୍ଥାନ`
                    : `Top places 6 to 10 in ${districtName}`
                }
                className="max-[640px]:!h-[540px]"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
