import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import { useCachedApi } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import {
  api,
  apiPaths,
  fetchWikipediaThumb,
  resolveMediaUrl,
} from "../../services/api.ts";
import AccordionGallery, { type AccordionGalleryItem } from "../ui/AccordionGallery.tsx";

const GENERIC_PLACE_WORDS = new Set([
  "of",
  "and",
  "the",
  "in",
  "on",
  "at",
  "temple",
  "shrine",
  "waterfall",
  "falls",
  "hill",
  "hills",
  "river",
  "dam",
  "lake",
  "beach",
  "town",
  "palace",
  "fort",
  "park",
  "sanctuary",
  "museum",
  "cave",
  "caves",
  "ghat",
  "reservoir",
  "valley",
  "bank",
  "confluence",
  "delta",
  "range",
  "peak",
  "heritage",
  "craft",
  "barrage",
  "hot",
  "spring",
]);

/**
 * Reject generic "<X> district" or unrelated substitute wiki_title entries
 * (e.g. Dandadhar Dam mapped to "Dhenkanal district" by older backend caches).
 */
function isAccurateWikiMatch(placeNameEn: string, wikiTitle: string): boolean {
  const wt = wikiTitle.trim().toLowerCase();
  const en = placeNameEn.trim().toLowerCase();
  if (!wt) return false;
  if (wt.endsWith(" district") && !en.includes("district")) return false;
  // Reject bare district/city names when the place itself has a specific landmark name
  const tokens = en
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((tok) => tok.length >= 4 && !GENERIC_PLACE_WORDS.has(tok));
  if (tokens.length > 0 && !tokens.some((tok) => wt.includes(tok))) {
    // Allow well-known Wikipedia spelling variants
    const aliases: Record<string, string> = {
      mukteswara: "mukteswar",
      talasari: "talsari",
      gandhamardhan: "gandhamardan",
      berhampur: "brahmapur",
      binka: "binika",
      sakshigopal: "sakhigopal",
      jiranga: "chandragiri",
      padmasambhava: "chandragiri",
      dangmal: "bhitarkanika",
      bondas: "bonda",
      "barpali weaving": "sambalpuri",
      "sonepur handicrafts": "sambalpuri",
      "chhena poda heritage": "chhena poda",
      "tikarpada wildlife sanctuary": "satkosia",
    };
    const exactAlias = aliases[en];
    if (exactAlias && wt.includes(exactAlias)) return true;
    const tokenMatched = tokens.some((tok) => aliases[tok] && wt.includes(aliases[tok]));
    if (tokenMatched) return true;
    return false;
  }
  return true;
}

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
  const [wikiFallbacks, setWikiFallbacks] = useState<Record<string, string | null>>({});

  const districtName = pick(district.name);
  const places = data?.places ?? [];

  // Fill in missing, rejected, or generic-substitute place photos directly from Wikipedia's exact landmark page
  useEffect(() => {
    let active = true;
    const toLookup = places.slice(0, 10).filter((p) => {
      const accurate = isAccurateWikiMatch(p.name.en, p.wiki_title);
      const primary = accurate ? resolveMediaUrl(p.image_url) : null;
      const lookupKey = accurate ? p.wiki_title : p.name.en;
      return !primary && lookupKey && !(lookupKey in wikiFallbacks);
    });

    if (toLookup.length === 0) return;

    Promise.all(
      toLookup.map(async (p) => {
        const lookupKey = isAccurateWikiMatch(p.name.en, p.wiki_title)
          ? p.wiki_title
          : p.name.en;
        return [lookupKey, await fetchWikipediaThumb(lookupKey)] as const;
      })
    ).then((entries) => {
      if (!active) return;
      setWikiFallbacks((prev) => {
        const next = { ...prev };
        for (const [key, url] of entries) {
          next[key] = url;
        }
        return next;
      });
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [districtSlug, places]);

  if (!loading && places.length === 0) return null;

  const seenUrls = new Set<string>();
  const items: AccordionGalleryItem[] = places.slice(0, 10).map((place, idx) => {
    const accurate = isAccurateWikiMatch(place.name.en, place.wiki_title);
    const lookupKey = accurate ? place.wiki_title : place.name.en;
    const primary = accurate ? resolveMediaUrl(place.image_url) : null;
    const fallback = wikiFallbacks[lookupKey] ?? null;
    let chosen = primary ?? fallback;
    if (chosen && seenUrls.has(chosen)) {
      chosen = null;
    } else if (chosen) {
      seenUrls.add(chosen);
    }

    return {
      image: chosen,
      label: pick(place.name),
      subtitle: chosen
        ? primary
          ? place.attribution
          : "Wikimedia Commons"
        : districtName,
      badge: idx + 1,
      link: accurate
        ? place.source_url
        : `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(
            `${place.name.en} ${districtName} Odisha`
          )}`,
      alt: pick(place.name),
    };
  });

  return (
    <section
      aria-label={
        lang === "od"
          ? `${districtName} ରେ ବୁଲିବା ପାଇଁ ୧୦ଟି ପ୍ରସିଦ୍ଧ ସ୍ଥାନ`
          : `10 popular places to visit in ${districtName}`
      }
      className="pt-2"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b editorial-rule pb-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
                <Compass className="h-3.5 w-3.5 text-[#B91C1C] dark:text-[#F87171]" aria-hidden="true" />
                <span>
                  {lang === "od" ? "ପର୍ଯ୍ୟଟନ ଓ ଐତିହ୍ୟ" : "EXPLORE DISTRICT"}
                </span>
              </span>
              <span className="h-[2px] w-7 bg-[#B91C1C]" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-charcoal tracking-[-0.025em]">
              {lang === "od"
                ? `${districtName} ରେ ବୁଲିବା ପାଇଁ ୧୦ଟି ପ୍ରସିଦ୍ଧ ସ୍ଥାନ`
                : `10 Popular Places to Visit in ${districtName}`}
            </h2>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {lang === "od"
              ? "କପିରାଇଟ୍-ମୁକ୍ତ / CC ଫଟୋ"
              : "CC / Public Domain Photos"}
          </span>
        </div>

        {loading && places.length === 0 ? (
          <div className="flex flex-col sm:flex-row gap-2 h-[640px] sm:h-[400px]">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className={`bg-ivory-muted/80 animate-pulse ${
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
            mobileExpandRatio={0.36}
            height={400}
            mobileHeight={720}
            gap={6}
            radius={2}
            trigger="hover"
            accentColor="#DC2626"
            overlayColor="#111111"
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
