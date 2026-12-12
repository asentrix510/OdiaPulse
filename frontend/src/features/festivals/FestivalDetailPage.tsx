import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Utensils,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { api } from "../../services/api.ts";
import type { FestivalDetailResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";

export function FestivalDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, pick } = useLanguage();
  const [detail, setDetail] = useState<FestivalDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getFestivalDetail(slug)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch(() => {
        if (active) setError("Festival not found or backend unavailable.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return <Card className="py-12 text-center text-sm text-muted">{t.common.loading}</Card>;
  }

  if (error || !detail) {
    return (
      <div className="space-y-4">
        <Link
          to="/festivals"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.nav.festivals}</span>
        </Link>
        <Card accent="terracotta">
          <p className="text-sm text-terracotta">{error ?? "Not found"}</p>
        </Card>
      </div>
    );
  }

  const customsList = lang === "od" ? detail.customs.od : detail.customs.en;
  const ritualsList = lang === "od" ? detail.rituals.od : detail.rituals.en;
  const foodList = lang === "od" ? detail.traditional_food.od : detail.traditional_food.en;

  return (
    <div className="space-y-6">
      <Link
        to="/festivals"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t.nav.festivals}</span>
      </Link>

      {/* Hero summary */}
      <Card accent="terracotta" className="p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="terracotta">{detail.category.replace("_", " ")}</Badge>
          <Badge variant="neutral">
            {detail.duration_days} {detail.duration_days === 1 ? "day" : "days"}
          </Badge>
          {detail.is_government_holiday && <Badge variant="saffron">Govt Holiday</Badge>}
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-charcoal">{pick(detail.name)}</h1>
          <p className="text-sm text-muted mt-0.5">
            {lang === "od" ? detail.name.en : detail.name.od}
          </p>
        </div>

        <p className="text-base text-charcoal/90 leading-relaxed">
          {pick(detail.short_summary)}
        </p>

        {/* Upcoming Dates & Multi-Day Tithi Windows */}
        {detail.upcoming_dates.length > 0 && (
          <div className="pt-4 border-t border-ivory-border space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t.festivals.upcomingDates}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {detail.upcoming_dates.map((u) => (
                <div
                  key={`${u.event_date}-${u.tithi}`}
                  className="rounded-xl border border-ivory-border bg-ivory p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal">
                      <Calendar className="h-3.5 w-3.5 text-terracotta" />
                      {u.event_date}
                      {u.end_date ? ` → ${u.end_date}` : ""}
                    </span>
                    <Badge variant={u.days_remaining <= 1 ? "terracotta" : "forest"}>
                      {u.days_remaining === 0
                        ? t.common.todayLabel
                        : u.days_remaining === 1
                        ? t.common.tomorrow
                        : `${u.days_remaining} ${t.common.daysLeft}`}
                    </Badge>
                  </div>
                  {(u.odia_month || u.tithi) && (
                    <div className="text-xs text-muted">
                      {[u.odia_month, u.tithi].filter(Boolean).join(" • ")}
                    </div>
                  )}
                  {u.tithi_window && (
                    <div className="inline-flex items-center gap-1 text-xs font-medium text-forest">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      <span>{pick(u.tithi_window.display)}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Significance & History */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card accent="forest" className="space-y-2">
          <h2 className="text-lg font-semibold text-forest flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span>{t.festivals.significance}</span>
          </h2>
          <p className="text-sm text-charcoal leading-relaxed">{pick(detail.significance)}</p>
        </Card>

        {pick(detail.history) && (
          <Card className="space-y-2">
            <h2 className="text-lg font-semibold text-charcoal flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-terracotta" />
              <span>{t.festivals.history}</span>
            </h2>
            <p className="text-sm text-charcoal leading-relaxed">{pick(detail.history)}</p>
          </Card>
        )}
      </div>

      {/* Customs & Rituals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {customsList.length > 0 && (
          <Card className="space-y-3">
            <h2 className="text-lg font-semibold text-charcoal">{t.festivals.customs}</h2>
            <ul className="space-y-1.5 text-sm text-charcoal list-disc list-inside">
              {customsList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        )}

        {ritualsList.length > 0 && (
          <Card className="space-y-3">
            <h2 className="text-lg font-semibold text-charcoal">{t.festivals.rituals}</h2>
            <ul className="space-y-1.5 text-sm text-charcoal list-disc list-inside">
              {ritualsList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {/* Traditional Food & Regional Variations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {foodList.length > 0 && (
          <Card accent="saffron" className="space-y-3">
            <h2 className="text-lg font-semibold text-charcoal flex items-center gap-2">
              <Utensils className="h-4 w-4 text-saffron" />
              <span>{t.festivals.traditionalFood}</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {foodList.map((dish) => (
                <Badge key={dish} variant="saffron">
                  {dish}
                </Badge>
              ))}
            </div>
          </Card>
        )}

        {pick(detail.regional_variations) && (
          <Card className="space-y-2">
            <h2 className="text-lg font-semibold text-charcoal flex items-center gap-2">
              <MapPin className="h-4 w-4 text-terracotta" />
              <span>{t.festivals.regionalVariations}</span>
            </h2>
            <p className="text-sm text-charcoal leading-relaxed">
              {pick(detail.regional_variations)}
            </p>
          </Card>
        )}
      </div>

      {/* Related Festivals */}
      {detail.related_festivals.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-charcoal">{t.festivals.relatedFestivals}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {detail.related_festivals.map((rel) => (
              <Link key={rel.slug} to={`/festivals/${rel.slug}`}>
                <Card className="h-full hover:border-forest/50 transition-colors">
                  <div className="font-semibold text-charcoal">{pick(rel.name)}</div>
                  <p className="mt-1 text-xs text-muted line-clamp-2">{pick(rel.short_summary)}</p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
