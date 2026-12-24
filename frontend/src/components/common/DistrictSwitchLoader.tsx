import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";

/**
 * Global editorial loader displayed whenever the user switches Odisha districts,
 * giving immediate feedback while Panjika, weather, news, and places update.
 */
export function DistrictSwitchLoader() {
  const { lang, pick } = useLanguage();
  const { isDistrictSwitching, district } = useLocality();

  if (!isDistrictSwitching) return null;

  const districtName = pick(district.name);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="pointer-events-none fixed inset-0 z-50"
    >
      {/* Top vermilion crimson progress rail */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-ivory-muted overflow-hidden">
        <div className="h-full bg-[#B91C1C] dark:bg-[#EF4444] editorial-progress-bar" />
      </div>

      {/* Subtle backdrop wash so users immediately notice content is updating */}
      <div className="fixed inset-0 bg-ivory/45 dark:bg-black/40 backdrop-blur-[1.5px] transition-opacity duration-200" />

      {/* Centered crisp editorial status banner */}
      <div className="fixed inset-x-0 top-24 lg:top-32 flex justify-center px-4">
        <div className="inline-flex items-center gap-3 border editorial-rule bg-ivory-card px-5 py-3 shadow-lg">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 bg-[#B91C1C] animate-pulse shrink-0"
          />
          <div className="flex flex-col leading-tight">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal">
              {lang === "od"
                ? `${districtName} ତଥ୍ୟ ଲୋଡ୍ ହେଉଛି...`
                : `Updating to ${districtName}...`}
            </span>
            <span className="font-serif text-[12px] text-muted mt-0.5">
              {lang === "od"
                ? "ପାଞ୍ଜି, ପାଣିପାଗ ଓ ସ୍ଥାନୀୟ ଖବର ବଦଳୁଛି"
                : "Refreshing panjika, weather & local updates"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
