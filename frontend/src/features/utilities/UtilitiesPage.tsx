import { useEffect, useState } from "react";
import {
  BadgeIndianRupee,
  Compass,
  ExternalLink,
  Landmark,
  PhoneCall,
  Sprout,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api } from "../../services/api.ts";
import type { UtilityHubOverviewResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";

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
    return <Card className="py-12 text-center text-sm text-muted">{t.common.loading}</Card>;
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
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <Compass className="h-6 w-6 text-forest" />
        <h1 className="text-2xl sm:text-3xl font-bold text-charcoal">{t.nav.utilities}</h1>
      </div>

      {/* Emergency Helplines */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-charcoal flex items-center gap-2">
          <PhoneCall className="h-5 w-5 text-terracotta" />
          <span>Odisha Emergency & Citizen Helplines</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.helplines.map((h) => (
            <Card key={h.number} accent="terracotta" className="flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xl font-bold text-terracotta">{h.number}</span>
                  <a
                    href={`tel:${h.number.split("/")[0].trim()}`}
                    className="rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta hover:bg-terracotta hover:text-white transition-colors"
                  >
                    Call
                  </a>
                </div>
                <div className="mt-1 text-sm font-semibold text-charcoal">{pick(h.name)}</div>
                <p className="mt-1 text-xs text-muted">{pick(h.description)}</p>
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
          <div className="flex flex-wrap gap-1.5">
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
                className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                  schemeCat === key
                    ? "bg-forest text-white border-forest"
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
            <Card key={s.slug} accent="forest" className="flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-charcoal">{pick(s.name)}</h3>
                  <Badge variant="forest">{s.category.replace("_", " ")}</Badge>
                </div>
                <div className="text-xs text-muted">{pick(s.department)}</div>
                <p className="text-sm text-charcoal/90 leading-relaxed">{pick(s.summary)}</p>
                <div className="rounded-xl bg-ivory border border-ivory-border p-2.5 text-xs space-y-1">
                  <div>
                    <strong className="text-charcoal">Eligibility:</strong>{" "}
                    <span className="text-muted">{pick(s.eligibility)}</span>
                  </div>
                  <div>
                    <strong className="text-charcoal">Benefit:</strong>{" "}
                    <span className="text-forest font-medium">{pick(s.benefit)}</span>
                  </div>
                </div>
              </div>

              <a
                href={s.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline w-fit"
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
                  className="rounded-xl border border-ivory-border bg-ivory/70 p-2.5"
                >
                  <div className="text-xs font-bold text-charcoal">1 {r.code}</div>
                  <div className="text-sm font-semibold text-forest">₹{r.inr_per_unit}</div>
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
                className="inline-flex items-center gap-1 rounded-full border border-ivory-border bg-ivory px-3 py-1 text-xs font-medium text-forest hover:bg-forest-soft"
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
    </div>
  );
}
