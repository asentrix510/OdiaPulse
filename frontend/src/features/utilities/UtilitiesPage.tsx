import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Compass, ExternalLink, Phone, Search, X } from "lucide-react";
import { useCachedApi } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths } from "../../services/api.ts";
import { Card } from "../../components/ui/Card.tsx";
import {
  HELPLINE_CATEGORY_LABELS,
  ODISHA_HELPLINE_DIRECTORY,
  ODISHA_SCHEME_CATALOG,
  OFFICIAL_PORTAL_LINKS,
  SCHEME_CATEGORY_LABELS,
  SCHEME_CATEGORY_ORDER,
  type HelplineCategory,
} from "./odishaDirectory.ts";

export function UtilitiesPage() {
  const { lang, t, pick } = useLanguage();
  const { districtSlug } = useLocality();
  const [schemeCat, setSchemeCat] = useState<string>("");
  const [schemeQuery, setSchemeQuery] = useState<string>("");
  const [helplineCat, setHelplineCat] = useState<string>("");
  const [helplineQuery, setHelplineQuery] = useState<string>("");

  const { data } = useCachedApi(
    apiPaths.utilitiesOverview(districtSlug),
    () => api.getUtilitiesOverview(districtSlug),
    t.utilities.loadError
  );

  // Merge backend schemes with our complete verified catalog (deduplicated by slug)
  const allSchemes = useMemo(() => {
    const map = new Map<string, (typeof ODISHA_SCHEME_CATALOG)[number]>();
    for (const s of ODISHA_SCHEME_CATALOG) {
      map.set(s.slug, s);
    }
    for (const s of data?.schemes ?? []) {
      if (!map.has(s.slug)) {
        map.set(s.slug, s);
      }
    }
    return Array.from(map.values());
  }, [data?.schemes]);

  const featuredHelplines = useMemo(
    () => ODISHA_HELPLINE_DIRECTORY.filter((h) => h.featured),
    []
  );

  const directoryHelplines = useMemo(() => {
    const q = helplineQuery.trim().toLowerCase();
    return ODISHA_HELPLINE_DIRECTORY.filter((h) => {
      if (h.featured) return false;
      if (helplineCat && h.category !== helplineCat) return false;
      if (!q) return true;
      return (
        h.number.toLowerCase().includes(q) ||
        h.name.en.toLowerCase().includes(q) ||
        h.name.od.toLowerCase().includes(q) ||
        h.description.en.toLowerCase().includes(q) ||
        h.description.od.toLowerCase().includes(q)
      );
    });
  }, [helplineCat, helplineQuery]);

  const filteredSchemes = useMemo(() => {
    const q = schemeQuery.trim().toLowerCase();
    return allSchemes.filter((s) => {
      if (schemeCat && s.category !== schemeCat) return false;
      if (!q) return true;
      return (
        s.name.en.toLowerCase().includes(q) ||
        s.name.od.toLowerCase().includes(q) ||
        s.summary.en.toLowerCase().includes(q) ||
        s.summary.od.toLowerCase().includes(q) ||
        s.department.en.toLowerCase().includes(q) ||
        s.eligibility.en.toLowerCase().includes(q)
      );
    });
  }, [allSchemes, schemeCat, schemeQuery]);

  const schemeCategoryLabel = (cat: string) => {
    const found = SCHEME_CATEGORY_LABELS[cat];
    if (found) return pick(found);
    return cat.replace(/_/g, " ");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-12"
    >
      {/* Editorial Masthead Header */}
      <header className="border-b editorial-rule pb-5 space-y-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
            <Compass className="h-3.5 w-3.5 text-[#B91C1C] dark:text-[#F87171]" aria-hidden="true" />
            <span>{t.utilities.eyebrow}</span>
          </span>
          <span className="h-[2px] w-7 bg-[#B91C1C]" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl sm:text-[42px] font-extrabold text-charcoal leading-[1.04] tracking-[-0.03em]">
          {t.nav.utilities}
        </h1>
        <p className="font-serif text-base sm:text-[17px] text-muted max-w-2xl">
          {lang === "od"
            ? "ଓଡ଼ିଶାର ଜରୁରୀକାଳୀନ ଓ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ହେଲ୍ପଲାଇନ ନମ୍ବର, ପ୍ରମୁଖ ସରକାରୀ କଲ୍ୟାଣ ଯୋଜନା ଓ ସରକାରୀ ପୋର୍ଟାଲ୍।"
            : "Priority emergency contacts, public department helplines, and official Odisha welfare schemes in one directory."}
        </p>
      </header>

      {/* 1. ONLY the 4 Most Critical Emergency Numbers in BIG Editorial Cards */}
      <section className="space-y-5">
        <div className="flex items-center justify-between border-b editorial-rule pb-2.5">
          <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
            {lang === "od" ? "ଅତ୍ୟାବଶ୍ୟକ ଜରୁରୀକାଳୀନ ନମ୍ବର" : "PRIORITY EMERGENCY NUMBERS"}
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#B91C1C] dark:text-[#F87171] font-bold">
            24×7 TOLL-FREE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredHelplines.map((h) => (
            <Card
              key={h.number}
              accent="terracotta"
              className="p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <span className="font-display text-4xl sm:text-[42px] font-extrabold tabular-nums leading-none text-[#B91C1C] dark:text-[#F87171] block">
                  {h.number}
                </span>
                <h3 className="font-display text-lg font-bold text-charcoal leading-snug pt-1">
                  {pick(h.name)}
                </h3>
                <p className="font-serif text-sm text-muted leading-relaxed">
                  {pick(h.description)}
                </p>
              </div>

              <a
                href={`tel:${h.number.split("/")[0].trim()}`}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 editorial-cta px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>
                  {t.utilities.callPrefix} {h.number.split("/")[0].trim()}
                </span>
              </a>
            </Card>
          ))}
        </div>
      </section>

      {/* 2. All Other Important Helplines — Compact Searchable Directory */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b editorial-rule pb-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-charcoal tracking-[-0.025em]">
              {lang === "od"
                ? "ଅନ୍ୟାନ୍ୟ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ହେଲ୍ପଲାଇନ"
                : "More Important Public Helplines"}
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted mt-1">
              {directoryHelplines.length}{" "}
              {lang === "od" ? "ଟି ବିଭାଗୀୟ ନମ୍ବର" : "VERIFIED NUMBERS"}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={helplineQuery}
              onChange={(e) => setHelplineQuery(e.target.value)}
              placeholder={
                lang === "od"
                  ? "ନମ୍ବର ବା ସେବା ଖୋଜନ୍ତୁ..."
                  : "Search police, 1912, farmer, rail..."
              }
              aria-label={lang === "od" ? "ହେଲ୍ପଲାଇନ ଖୋଜନ୍ତୁ" : "Search helplines"}
              className="w-full min-h-[38px] border border-ivory-border bg-ivory-card pl-9 pr-8 py-1.5 text-xs sm:text-sm text-charcoal focus:outline-none focus:border-charcoal transition-colors"
            />
            {helplineQuery && (
              <button
                type="button"
                aria-label="Clear helpline search"
                onClick={() => setHelplineQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center text-muted hover:bg-ivory-muted cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar flex items-center gap-5 overflow-x-auto border-b border-ivory-border pb-2.5">
          <button
            type="button"
            onClick={() => setHelplineCat("")}
            className={`shrink-0 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
              helplineCat === ""
                ? "text-[#B91C1C] dark:text-[#F87171] border-[#B91C1C]"
                : "text-muted border-transparent hover:text-charcoal"
            }`}
          >
            {lang === "od" ? "ସମସ୍ତ" : "All"}
          </button>
          {(Object.keys(HELPLINE_CATEGORY_LABELS) as HelplineCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setHelplineCat(cat)}
              className={`shrink-0 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
                helplineCat === cat
                  ? "text-[#B91C1C] dark:text-[#F87171] border-[#B91C1C]"
                  : "text-muted border-transparent hover:text-charcoal"
              }`}
            >
              {pick(HELPLINE_CATEGORY_LABELS[cat])}
            </button>
          ))}
        </div>

        {directoryHelplines.length === 0 ? (
          <p className="py-6 font-serif text-sm text-muted">
            {lang === "od"
              ? "କୌଣସି ହେଲ୍ପଲାଇନ ମିଳିଲା ନାହିଁ।"
              : "No matching helpline found."}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-ivory-border">
            {directoryHelplines.map((h) => (
              <div
                key={h.number}
                className="flex items-center justify-between gap-4 py-3.5 px-2 sm:px-3 border-b border-ivory-border md:odd:border-r hover:bg-ivory-muted/40 transition-colors"
              >
                <div className="min-w-0 flex items-baseline gap-3.5">
                  <span className="font-mono text-sm sm:text-base font-bold tabular-nums text-[#B91C1C] dark:text-[#F87171] shrink-0 w-[112px] sm:w-[126px]">
                    {h.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm sm:text-[15px] font-bold text-charcoal leading-snug truncate">
                      {pick(h.name)}
                    </h3>
                    <p className="text-xs text-muted line-clamp-1 mt-0.5">
                      {pick(h.description)}
                    </p>
                  </div>
                </div>
                <a
                  href={`tel:${h.number.replace(/[^0-9+]/g, "")}`}
                  aria-label={`${t.utilities.callPrefix} ${h.number}`}
                  className="shrink-0 inline-flex h-8 items-center gap-1 border border-ivory-border bg-ivory-card px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-charcoal hover:border-[#B91C1C] hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors"
                >
                  <Phone className="h-3 w-3" />
                  <span className="hidden sm:inline">
                    {lang === "od" ? "କଲ୍" : "Call"}
                  </span>
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Comprehensive Odisha Government Welfare Schemes Directory */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b editorial-rule pb-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-charcoal tracking-[-0.025em]">
              {t.utilities.schemesHeading}
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted mt-1">
              {filteredSchemes.length} / {allSchemes.length}{" "}
              {lang === "od" ? "ଟି ସରକାରୀ ଯୋଜନା" : "OFFICIAL SCHEMES"}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={schemeQuery}
              onChange={(e) => setSchemeQuery(e.target.value)}
              placeholder={
                lang === "od"
                  ? "ଯୋଜନା ଖୋଜନ୍ତୁ (ସୁଭଦ୍ରା, ପେନସନ...)"
                  : "Search scheme (Subhadra, pension...)"
              }
              aria-label={lang === "od" ? "ଯୋଜନା ଖୋଜନ୍ତୁ" : "Search welfare schemes"}
              className="w-full min-h-[38px] border border-ivory-border bg-ivory-card pl-9 pr-8 py-1.5 text-xs sm:text-sm text-charcoal focus:outline-none focus:border-charcoal transition-colors"
            />
            {schemeQuery && (
              <button
                type="button"
                aria-label="Clear scheme search"
                onClick={() => setSchemeQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center text-muted hover:bg-ivory-muted cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar flex items-center gap-5 overflow-x-auto border-b border-ivory-border pb-2.5">
          <button
            type="button"
            onClick={() => setSchemeCat("")}
            className={`shrink-0 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
              schemeCat === ""
                ? "text-[#B91C1C] dark:text-[#F87171] border-[#B91C1C]"
                : "text-muted border-transparent hover:text-charcoal"
            }`}
          >
            {t.utilities.allSchemes} ({allSchemes.length})
          </button>
          {SCHEME_CATEGORY_ORDER.map((cat) => {
            const count = allSchemes.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSchemeCat(cat)}
                className={`shrink-0 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
                  schemeCat === cat
                    ? "text-[#B91C1C] dark:text-[#F87171] border-[#B91C1C]"
                    : "text-muted border-transparent hover:text-charcoal"
                }`}
              >
                {schemeCategoryLabel(cat)} ({count})
              </button>
            );
          })}
        </div>

        {filteredSchemes.length === 0 ? (
          <Card className="py-10 text-center font-serif text-sm text-muted">
            {lang === "od"
              ? "କୌଣସି ଯୋଜନା ମିଳିଲା ନାହିଁ।"
              : "No matching welfare scheme found."}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSchemes.map((s) => (
              <Card
                key={s.slug}
                interactive
                className="p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#B91C1C] dark:text-[#F87171]">
                      {schemeCategoryLabel(s.category)}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-charcoal leading-snug">
                    {pick(s.name)}
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                    {pick(s.department)}
                  </p>
                  <p className="font-serif text-[15px] text-charcoal/90 leading-relaxed">
                    {pick(s.summary)}
                  </p>
                  <div className="pt-2 border-t border-ivory-border space-y-1.5 text-xs sm:text-[13px]">
                    <p>
                      <strong className="text-charcoal">{t.utilities.eligibility}:</strong>{" "}
                      <span className="text-muted">{pick(s.eligibility)}</span>
                    </p>
                    <p>
                      <strong className="text-charcoal">{t.utilities.benefit}:</strong>{" "}
                      <span className="text-[#B91C1C] dark:text-[#FCA5A5] font-semibold">
                        {pick(s.benefit)}
                      </span>
                    </p>
                  </div>
                </div>

                <a
                  href={s.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start inline-flex items-center gap-1.5 border editorial-rule px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-charcoal hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-colors"
                >
                  <span>{t.utilities.officialPortal}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 4. Currency Exchange (INR) + Official Citizen Portals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t editorial-rule pt-8">
        <Card className="lg:col-span-6 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2 border-b border-ivory-border pb-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-charcoal">
                {t.utilities.currencyHeading}
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted mt-1">
                {data?.currency.as_of_date
                  ? `${t.utilities.asOf} ${data.currency.as_of_date} • ${t.utilities.rbiReference}`
                  : t.utilities.rbiReference}
              </p>
            </div>
            {data && (
              <span className="px-2.5 py-1 bg-ivory-muted border border-ivory-border font-mono text-[10px] uppercase tracking-[0.08em] text-muted shrink-0">
                {data.currency.is_fallback
                  ? t.utilities.offlineFallbackReady
                  : t.utilities.liveReference}
              </span>
            )}
          </div>

          {!data || data.currency.rates.length === 0 ? (
            <p className="font-serif text-sm text-muted">
              {data ? t.utilities.ratesUnavailable : t.common.loading}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 font-mono text-sm">
              {data.currency.rates.map((r) => (
                <div
                  key={r.code}
                  className="p-3.5 bg-ivory-muted/60 border border-ivory-border"
                >
                  <span className="font-bold text-charcoal">
                    1 {r.code} = ₹{r.inr_per_unit}
                  </span>
                  <span className="block font-sans text-xs text-muted mt-0.5 truncate">
                    {pick(r.name)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-charcoal">
              {t.utilities.agriHeading}
            </h2>
            <p className="font-serif text-sm sm:text-[15px] text-muted leading-relaxed">
              {data
                ? pick(data.agri_mandi_note)
                : lang === "od"
                ? "ଓଡ଼ିଶାର ଦୈନିକ ମଣ୍ଡି ଦର, ବୃତ୍ତି, ଅଭିଯୋଗ ଓ ସରକାରୀ ସେବା ପାଇଁ ତଳେ ଦିଆଯାଇଥିବା ଅଧିକୃତ ପୋର୍ଟାଲ୍ ଦେଖନ୍ତୁ।"
                : "Access verified official Odisha and central government portals for mandi prices, grievances, scholarships, and disaster updates."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {OFFICIAL_PORTAL_LINKS.map((portal) => (
              <a
                key={portal.key}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border editorial-rule bg-ivory-card px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-charcoal hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-colors"
              >
                <span>{pick(portal.label)}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
