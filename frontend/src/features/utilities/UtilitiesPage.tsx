import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  BadgeIndianRupee,
  Compass,
  ExternalLink,
  Landmark,
  Phone,
  PhoneCall,
  Sprout,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api } from "../../services/api.ts";
import type { UtilityHubOverviewResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function UtilitiesPage() {
  const { t, pick } = useLanguage();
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
      className="space-y-6"
    >
      <PageHeader
        icon={<Compass className="h-5 w-5 text-forest" />}
        title={t.nav.utilities}
      />

      {/* Emergency Helplines */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-charcoal flex items-center gap-2">
          <PhoneCall className="h-5 w-5 text-terracotta" />
          <span>Odisha Emergency & Citizen Helplines</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {data.helplines.map((h) => (
            <Card key={h.number} accent="terracotta" interactive className="flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-2xl font-bold tracking-tight text-terracotta">{h.number}</span>
                  <a
                    href={`tel:${h.number.split("/")[0].trim()}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-terracotta text-white px-3.5 py-1.5 text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    <Phone className="h-3 w-3" />
                    Call
                  </a>
                </div>
                <div className="mt-1.5 text-sm font-semibold text-charcoal">{pick(h.name)}</div>
                <p className="mt-1 text-xs text-muted leading-relaxed">{pick(h.description)}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Odisha Government Welfare Schemes */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-charcoal flex items-center gap-2">
            <Landmark className="h-5 w-5 text-forest" />
            <span>Odisha Government Schemes</span>
          </h2>
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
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
                className={`shrink-0 min-h-[36px] rounded-full px-3.5 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                  schemeCat === key
                    ? "bg-forest text-white border-forest shadow-xs"
                    : "bg-ivory-card text-charcoal border-ivory-border hover:bg-ivory-muted"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSchemes.map((s) => (
            <Card key={s.slug} accent="forest" interactive className="flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-charcoal">{pick(s.name)}</h3>
                  <Badge variant="forest">{s.category.replace("_", " ")}</Badge>
                </div>
                <div className="text-xs text-muted">{pick(s.department)}</div>
                <p className="text-sm text-charcoal/90 leading-relaxed">{pick(s.summary)}</p>
                <div className="rounded-2xl bg-ivory/90 border border-ivory-border p-3 text-xs space-y-1.5">
                  <div>
                    <strong className="text-charcoal">Eligibility:</strong>{" "}
                    <span className="text-muted">{pick(s.eligibility)}</span>
                  </div>
                  <div>
                    <strong className="text-charcoal">Benefit:</strong>{" "}
                    <span className="text-forest font-semibold">{pick(s.benefit)}</span>
                  </div>
                </div>
              </div>

              <a
                href={s.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-forest-soft px-3.5 py-1.5 text-xs font-semibold text-forest hover:bg-forest hover:text-white transition-colors w-fit"
              >
                <span>Official Portal</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Card>
          ))}
        </div>
      </section>

      {/* Currency Exchange Rates & Agri/Mandi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card accent="saffron" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-charcoal flex items-center gap-2">
              <BadgeIndianRupee className="h-5 w-5 text-saffron" />
              <span>Currency Exchange (INR)</span>
            </h2>
            <span className="text-[11px] text-muted">{data.currency.as_of_date}</span>
          </div>

          {data.currency.is_fallback || data.currency.rates.length === 0 ? (
            <p className="text-xs text-muted">Exchange rates temporarily unavailable offline.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {data.currency.rates.map((r) => (
                <div
                  key={r.code}
                  className="rounded-2xl border border-ivory-border bg-ivory/80 p-3"
                >
                  <div className="text-xs font-bold text-charcoal">1 {r.code}</div>
                  <div className="text-base font-bold text-forest mt-0.5">₹{r.inr_per_unit}</div>
                  <div className="text-[10px] text-muted truncate">{pick(r.name)}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-charcoal flex items-center gap-2">
            <Sprout className="h-5 w-5 text-forest" />
            <span>Agriculture, Mandi & Official Portals</span>
          </h2>
          <p className="text-sm text-charcoal/90 leading-relaxed">{pick(data.agri_mandi_note)}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {Object.entries(data.reference_notes).map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-ivory-border bg-ivory px-3.5 py-1.5 text-xs font-semibold text-forest hover:bg-forest-soft transition-colors"
              >
                <span>{label.replace("_", " ")}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
          {data.disclaimer && (
            <p className="text-[11px] text-muted pt-2 border-t border-ivory-border">
              {pick(data.disclaimer)}
            </p>
          )}
        </Card>
      </div>
    </motion.div>
  );
}
