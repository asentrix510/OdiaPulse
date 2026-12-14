import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  Flame,
  MapPin,
  Utensils,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { api } from "../../services/api.ts";
import type { FestivalDetailResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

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
    return <PageSkeleton cards={4} />;
  }

  if (error || !detail) {
    return (
      <div className="space-y-4">
        <Link
          to="/festivals"
          className="inline-flex items-center gap-1.5 rounded-full border border-ivory-border bg-ivory-card px-3.5 py-1.5 text-xs font-semibold text-forest hover:bg-forest-soft transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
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
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <Link
        to="/festivals"
        className="inline-flex items-center gap-1.5 rounded-full border border-ivory-border bg-ivory-card px-3.5 py-1.5 text-xs font-semibold text-forest hover:bg-forest-soft transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{t.nav.festivals}</span>
      </Link>

      {/* Hero summary */}
      <section className="relative overflow-hidden rounded-3xl border border-terracotta/25 bg-gradient-to-br from-terracotta-soft via-ivory-card to-saffron-soft/50 p-6 sm:p-8 space-y-5 shadow-[0_10px_32px_-12px_rgba(184,93,67,0.18)]">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="terracotta">{detail.category.replace("_", " ")}</Badge>
          <Badge variant="neutral">
            {detail.duration_days} {detail.duration_days === 1 ? "day" : "days"}
          </Badge>
          {detail.is_government_holiday && <Badge variant="saffron">Govt Holiday</Badge>}
        </div>

        <div>
          <h1 className="text-2xl sm:text-4xl font-bold text-charcoal tracking-tight">
            {pick(detail.name)}
          </h1>
          <p className="text-sm text-muted mt-1">
            {lang === "od" ? detail.name.en : detail.name.od}
          </p>
        </div>

        <p className="text-base text-charcoal/90 leading-relaxed max-w-3xl">
          {pick(detail.short_summary)}
        </p>

        {/* Upcoming Dates & Multi-Day Tithi Windows */}
        {detail.upcoming_dates.length > 0 && (
          <div className="pt-4 border-t border-ivory-border space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t.festivals.upcomingDates}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {detail.upcoming_dates.map((u) => (
                <div
                  key={`${u.event_date}-${u.tithi}`}
                  className="rounded-2xl border border-ivory-border bg-ivory-card/90 p-3.5 space-y-1.5"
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
      </section>

      {/* Significance & History */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card accent="forest" className="space-y-2.5">
          <h2 className="text-lg font-semibold text-forest flex items-center gap-2">
            <Flame className="h-4 w-4" />
            <span>{t.festivals.significance}</span>
          </h2>
          <p className="text-sm text-charcoal leading-relaxed">{pick(detail.significance)}</p>
        </Card>

        {pick(detail.history) && (
          <Card className="space-y-2.5">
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
            <ul className="space-y-2 text-sm text-charcoal list-disc list-inside leading-relaxed">
              {customsList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        )}

        {ritualsList.length > 0 && (
          <Card className="space-y-3">
            <h2 className="text-lg font-semibold text-charcoal">{t.festivals.rituals}</h2>
            <ul className="space-y-2 text-sm text-charcoal list-disc list-inside leading-relaxed">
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
          <Card className="space-y-2.5">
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {detail.related_festivals.map((rel) => (
              <Link key={rel.slug} to={`/festivals/${rel.slug}`} className="group block">
                <Card interactive className="h-full">
                  <div className="font-semibold text-charcoal group-hover:text-forest transition-colors">
                    {pick(rel.name)}
                  </div>
                  <p className="mt-1.5 text-xs text-muted line-clamp-2 leading-relaxed">
                    {pick(rel.short_summary)}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}
