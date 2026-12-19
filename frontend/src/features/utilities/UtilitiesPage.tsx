import { useState } from "react";
import { motion } from "motion/react";
import { Compass, ExternalLink, Phone } from "lucide-react";
import { useCachedApi } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths } from "../../services/api.ts";
import { Card } from "../../components/ui/Card.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function UtilitiesPage() {
  const { lang, t, pick } = useLanguage();
  const { districtSlug } = useLocality();
  const [schemeCat, setSchemeCat] = useState<string>("");
  const { data, loading, error } = useCachedApi(
    apiPaths.utilitiesOverview(districtSlug),
    () => api.getUtilitiesOverview(districtSlug),
    t.utilities.loadError
  );

  if (loading && !data) {
    return <PageSkeleton cards={4} />;
  }

  if (error || !data) {
    return (
      <Card accent="terracotta">
        <p className="text-sm text-terracotta">{error ?? t.briefing.unavailable}</p>
      </Card>
    );
  }

  const filteredSchemes = schemeCat
    ? data.schemes.filter((s) => s.category === schemeCat)
    : data.schemes;

  const schemeCategoryLabel = (cat: string) => {
    if (cat === "women_welfare") return t.utilities.womenWelfare;
    if (cat === "agriculture") return t.utilities.agriculture;
    if (cat === "health") return t.utilities.health;
    return cat.replace(/_/g, " ");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      {/* Stitch Editorial Header */}
      <header className="border-b border-ivory-border pb-4 space-y-1">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.utilities.eyebrow}</span>
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
          {t.nav.utilities}
        </h1>
      </header>

      {/* Emergency & Citizen Helplines */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-charcoal">
          {t.utilities.helplinesHeading}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.helplines.map((h, idx) => {
            const helplineTone =
              idx === 0 || h.number.startsWith("112")
                ? { text: "text-terracotta", btn: "bg-terracotta text-white dark:text-[#2A0B08]" }
                : h.number.startsWith("108")
                  ? { text: "text-terracotta", btn: "bg-terracotta text-white dark:text-[#2A0B08]" }
                  : h.number.startsWith("181")
                    ? { text: "text-plum", btn: "bg-plum text-white dark:text-[#2A081A]" }
                    : h.number.startsWith("1070")
                      ? { text: "text-saffron", btn: "bg-saffron text-[#1A1000] dark:text-[#1A1000]" }
                      : { text: "text-teal", btn: "bg-teal text-white dark:text-[#042F2E]" };
            return (
              <Card key={h.number} className="p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <span
                    className={`font-display text-3xl sm:text-4xl font-bold tabular-nums leading-none block ${helplineTone.text}`}
                  >
                    {h.number}
                  </span>
                  <h3 className="font-title text-base font-bold text-charcoal">
                    {pick(h.name)}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{pick(h.description)}</p>
                </div>

                <a
                  href={`tel:${h.number.split("/")[0].trim()}`}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full font-label text-xs font-semibold hover:opacity-90 transition-opacity ${helplineTone.btn}`}
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>
                    {t.utilities.callPrefix} {h.number}
                  </span>
                </a>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Odisha Government Welfare Schemes */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-charcoal">
            {t.utilities.schemesHeading}
          </h2>
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {[
              ["", t.utilities.allSchemes],
              ["women_welfare", t.utilities.womenWelfare],
              ["agriculture", t.utilities.agriculture],
              ["health", t.utilities.health],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSchemeCat(key)}
                className={`shrink-0 min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${schemeCat === key
                  ? "bg-forest text-white dark:text-[#0B1933] border-forest"
                  : "bg-ivory-muted/90 text-charcoal border-ivory-border hover:bg-ivory-card"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredSchemes.map((s) => (
            <Card key={s.slug} className="p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold capitalize ${s.category === "women_welfare"
                    ? "bg-plum-soft text-plum"
                    : s.category === "agriculture"
                      ? "bg-emerald-soft text-emerald"
                      : s.category === "health"
                        ? "bg-teal-soft text-teal"
                        : "bg-forest-soft text-forest"
                    }`}
                >
                  {schemeCategoryLabel(s.category)}
                </span>
                <h3 className="font-display text-lg font-bold text-charcoal leading-snug">
                  {pick(s.name)}
                </h3>
                <p className="font-label text-xs text-muted">{pick(s.department)}</p>
                <p className="text-sm text-charcoal/90 leading-relaxed">{pick(s.summary)}</p>
                <div className="pt-2 space-y-1 text-xs sm:text-sm">
                  <p>
                    <strong className="text-charcoal">{t.utilities.eligibility}:</strong>{" "}
                    <span className="text-muted">{pick(s.eligibility)}</span>
                  </p>
                  <p>
                    <strong className="text-charcoal">{t.utilities.benefit}:</strong>{" "}
                    <span className="text-forest font-semibold">{pick(s.benefit)}</span>
                  </p>
                </div>
              </div>

              <a
                href={s.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest text-white dark:text-[#0B1933] font-label text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                <span>{t.utilities.officialPortal}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Card>
          ))}
        </div>
      </section>

      {/* Currency Exchange (INR) + Agriculture, Mandi & Official Portals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-charcoal">
                {t.utilities.currencyHeading}
              </h2>
              <p className="font-label text-xs text-muted mt-0.5">
                {t.utilities.asOf} {data.currency.as_of_date} • {t.utilities.rbiReference}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-ivory-muted border border-ivory-border font-label text-[11px] text-muted shrink-0">
              {data.currency.is_fallback
                ? t.utilities.offlineFallbackReady
                : t.utilities.liveReference}
            </span>
          </div>

          {data.currency.rates.length === 0 ? (
            <p className="text-xs text-muted">{t.utilities.ratesUnavailable}</p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 font-mono text-sm">
              {data.currency.rates.map((r) => (
                <div
                  key={r.code}
                  className="p-3.5 rounded-2xl bg-ivory-muted/80 border border-ivory-border"
                >
                  <span className="font-semibold text-charcoal">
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
            <h2 className="font-display text-lg sm:text-xl font-bold text-charcoal">
              {t.utilities.agriHeading}
            </h2>
            <p className="text-sm text-muted leading-relaxed">{pick(data.agri_mandi_note)}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(data.reference_notes).map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest-soft text-forest font-label text-xs sm:text-sm font-semibold hover:bg-forest hover:text-white dark:hover:text-[#0B1933] transition-colors"
              >
                <span className="capitalize">
                  {lang === "od"
                    ? ({
                      enam_portal: "ଇ-ନାମ୍ ପୋର୍ଟାଲ୍",
                      krushak_odisha: "କୃଷକ ଓଡ଼ିଶା",
                      odisha_gov: "ଓଡ଼ିଶା ସରକାର",
                      agmarknet: "ଆଗମାର୍କନେଟ୍",
                      rbi_rates: "ଆରବିଆଇ ଦର",
                    }[label] ?? label.replace(/_/g, " "))
                    : label.replace(/_/g, " ")}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
