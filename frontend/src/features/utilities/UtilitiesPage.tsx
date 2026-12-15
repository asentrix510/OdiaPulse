import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Compass, ExternalLink, Phone } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api } from "../../services/api.ts";
import type { UtilityHubOverviewResponse } from "../../types/api.ts";
import { Card } from "../../components/ui/Card.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function UtilitiesPage() {
  const { lang, t, pick } = useLanguage();
  const { districtSlug } = useLocality();
  const [data, setData] = useState<UtilityHubOverviewResponse | null>(null);
  const [schemeCat, setSchemeCat] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getUtilitiesOverview(districtSlug)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError("Could not load utility hub. Ensure backend is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [districtSlug]);

  if (loading) {
    return <PageSkeleton cards={4} />;
  }

  if (error || !data) {
    return (
      <Card accent="terracotta">
        <p className="text-sm text-terracotta">{error ?? "Unavailable"}</p>
      </Card>
    );
  }

  const filteredSchemes = schemeCat
    ? data.schemes.filter((s) => s.category === schemeCat)
    : data.schemes;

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
          <span>CITIZEN SERVICES • ନାଗରିକ ସେବା</span>
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
          {t.nav.utilities}
        </h1>
      </header>

      {/* Emergency & Citizen Helplines */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-charcoal">
          {lang === "od" ? "ଓଡ଼ିଶା ଜରୁରୀକାଳୀନ ଓ ନାଗରିକ ହେଲ୍ପଲାଇନ୍" : "Odisha Emergency & Citizen Helplines"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.helplines.map((h, idx) => {
            const isPrimaryEmergency =
              idx < 2 || ["112", "108", "100", "101"].some((n) => h.number.startsWith(n));
            return (
              <Card key={h.number} className="p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <span
                    className={`font-display text-3xl sm:text-4xl font-bold tabular-nums leading-none block ${
                      isPrimaryEmergency ? "text-terracotta" : "text-forest"
                    }`}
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
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full font-label text-xs font-semibold hover:opacity-90 transition-opacity ${
                    isPrimaryEmergency
                      ? "bg-terracotta text-white dark:text-[#3B0A14]"
                      : "bg-forest text-white dark:text-[#0B1933]"
                  }`}
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>
                    {lang === "od" ? `କଲ୍ ${h.number}` : `Call ${h.number}`}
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
            {lang === "od" ? "ଓଡ଼ିଶା ସରକାରୀ କଲ୍ୟାଣ ଯୋଜନା" : "Odisha Government Welfare Schemes"}
          </h2>
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {[
              ["", "All"],
              ["women_welfare", "Women Welfare"],
              ["agriculture", "Agriculture"],
              ["health", "Health"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSchemeCat(key)}
                className={`shrink-0 min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  schemeCat === key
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
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-forest-soft text-forest font-label text-[11px] font-semibold capitalize">
                  {s.category.replace(/_/g, " ")}
                </span>
                <h3 className="font-display text-lg font-bold text-charcoal leading-snug">
                  {pick(s.name)}
                </h3>
                <p className="font-label text-xs text-muted">{pick(s.department)}</p>
                <p className="text-sm text-charcoal/90 leading-relaxed">{pick(s.summary)}</p>
                <div className="pt-2 space-y-1 text-xs sm:text-sm">
                  <p>
                    <strong className="text-charcoal">Eligibility:</strong>{" "}
                    <span className="text-muted">{pick(s.eligibility)}</span>
                  </p>
                  <p>
                    <strong className="text-charcoal">Benefit:</strong>{" "}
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
                <span>{lang === "od" ? "ଅଫିସିଆଲ୍ ପୋର୍ଟାଲ୍" : "Official Portal"}</span>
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
                Currency Exchange (INR)
              </h2>
              <p className="font-label text-xs text-muted mt-0.5">
                As of {data.currency.as_of_date} • RBI Reference
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-ivory-muted border border-ivory-border font-label text-[11px] text-muted shrink-0">
              {data.currency.is_fallback ? "Offline Fallback Ready" : "Live Reference"}
            </span>
          </div>

          {data.currency.rates.length === 0 ? (
            <p className="text-xs text-muted">Exchange rates temporarily unavailable offline.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 font-mono text-sm">
              {data.currency.rates.map((r) => (
                <div
                  key={r.code}
                  className="p-3.5 rounded-2xl bg-ivory-muted/80 border border-ivory-border"
                >
                  <span className="font-semibold text-charcoal">
                    1 {r.code} → ₹{r.inr_per_unit}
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
              Agriculture, Mandi &amp; Official Portals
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
                <span className="capitalize">{label.replace(/_/g, " ")}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>

          {data.disclaimer && (
            <p className="font-label text-xs text-muted pt-3 border-t border-ivory-border">
              {pick(data.disclaimer)}
            </p>
          )}
        </Card>
      </div>
    </motion.div>
  );
}
