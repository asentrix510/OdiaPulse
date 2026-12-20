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

  const tokens = en
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((tok) => tok.length >= 4 && !GENERIC_PLACE_WORDS.has(tok));
  if (tokens.length > 0 && !tokens.some((tok) => wt.includes(tok))) {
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
      "dandadhar dam": "ramial",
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
 * Renders verified real places to visit in the selected Odisha district using
 * React Bits `<AccordionGallery />` (GSAP expand/tilt/parallax animation).
 * Only displays places that actually have a working, verified CC/PD photograph.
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
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());

  const districtName = pick(district.name);
  const places = data?.places ?? [];

  // Fill in missing, rejected, or generic-substitute place photos directly from Wikipedia / Commons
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
        const lower = p.name.en.trim().toLowerCase();
        const searchOverrides: Record<string, string> = {
          "dandadhar dam": "Ramial Dam Dhenkanal",
          "udayagiri buddhist site": "Udayagiri Buddhist Complex",
        };
        const lookupKey = isAccurateWikiMatch(p.name.en, p.wiki_title)
          ? p.wiki_title
          : p.name.en;
        const queryTitle = searchOverrides[lower] ?? lookupKey;
        return [lookupKey, await fetchWikipediaThumb(queryTitle)] as const;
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

  const seenUrls = new Set<string>();
  const items: AccordionGalleryItem[] = [];

  for (let idx = 0; idx < Math.min(places.length, 10); idx++) {
    const place = places[idx];
    const accurate = isAccurateWikiMatch(place.name.en, place.wiki_title);
    const lookupKey = accurate ? place.wiki_title : place.name.en;
    const primary = accurate ? resolveMediaUrl(place.image_url) : null;
    const fallback = wikiFallbacks[lookupKey] ?? null;
    const chosen = primary ?? fallback;

    // Never render blank/unavailable or duplicate image cards
    if (!chosen || failedUrls.has(chosen) || seenUrls.has(chosen)) continue;
    seenUrls.add(chosen);

    items.push({
      image: chosen,
      label: pick(place.name),
      subtitle: primary ? place.attribution : "Wikimedia Commons",
      badge: items.length + 1,
      link: accurate
        ? place.source_url
        : `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(
            `${place.name.en} ${districtName} Odisha`
          )}`,
      alt: pick(place.name),
    });
  }

  if (!loading && items.length === 0) return null;

  const heading =
    lang === "od"
      ? `${districtName} ର ପ୍ରସିଦ୍ଧ ପର୍ଯ୍ୟଟନ ସ୍ଥଳ`
      : `Popular Places to Visit in ${districtName}`;

  return (
    <section aria-label={heading} className="pt-2">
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
              {heading}
            </h2>
          </div>
        </div>

        {loading && items.length === 0 ? (
          <div className="flex flex-col sm:flex-row gap-2 h-[520px] sm:h-[400px]">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                className={`editorial-shimmer ${idx === 2 ? "flex-[4]" : "flex-1"}`}
              />
            ))}
          </div>
        ) : (
          <AccordionGallery
            items={items}
            defaultIndex={Math.min(2, Math.max(0, items.length - 1))}
            expandRatio={0.44}
            mobileExpandRatio={0.38}
            height={400}
            mobileHeight={Math.max(460, items.length * 50 + 210)}
            gap={6}
            radius={2}
            trigger="hover"
            accentColor="#DC2626"
            overlayColor="#111111"
            ariaLabel={heading}
            onImageExhausted={(rawUrl) => {
              setFailedUrls((prev) => {
                if (prev.has(rawUrl)) return prev;
                const next = new Set(prev);
                next.add(rawUrl);
                return next;
              });
            }}
          />
        )}
      </div>
    </section>
  );
}
