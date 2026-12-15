import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Flame,
  MapPin,
  Utensils,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { api } from "../../services/api.ts";
import type { FestivalDetailResponse } from "../../types/api.ts";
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
        if (active)
          setError(
            lang === "od"
              ? "ପର୍ବ ବିବରଣୀ ମିଳିଲା ନାହିଁ କିମ୍ବା ବ୍ୟାକେଣ୍ଡ୍ ଉପଲବ୍ଧ ନାହିଁ।"
              : "Festival not found or backend unavailable."
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, lang]);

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
          <p className="text-sm text-terracotta">
            {error ?? (lang === "od" ? "ମିଳିଲା ନାହିଁ" : "Not found")}
          </p>
        </Card>
      </div>
    );
  }

  const customsList = lang === "od" ? detail.customs.od : detail.customs.en;
  const ritualsList = lang === "od" ? detail.rituals.od : detail.rituals.en;
  const foodList = lang === "od" ? detail.traditional_food.od : detail.traditional_food.en;
  const categoryLabel =
    detail.category === "major_festival"
      ? t.festivals.majorFestivals
      : detail.category === "lunar_observance"
      ? t.festivals.lunarObservances
      : detail.category === "regional_temple"
      ? t.festivals.templeFestivals
      : detail.category === "cultural_day"
      ? t.festivals.culturalDays
      : detail.category.replace(/_/g, " ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <Link
        to="/festivals"
        className="inline-flex items-center gap-1.5 font-label text-xs sm:text-sm font-semibold text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{lang === "od" ? "ପର୍ବପର୍ବାଣିକୁ ଫେରନ୍ତୁ" : "Back to Festivals Hub"}</span>
      </Link>

      {/* Stitch Deep Indigo Hero Banner */}
      <section className="rounded-3xl hero-indigo-grad p-6 sm:p-8 text-white space-y-3 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.4)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-white/15 font-label text-xs font-semibold capitalize">
            {categoryLabel}
          </span>
          <span className="px-3 py-1 rounded-full bg-white/15 font-label text-xs font-semibold">
            {detail.duration_days}{" "}
            {lang === "od"
              ? "ଦିନ"
              : detail.duration_days === 1
              ? "Day"
              : "Days"}
          </span>
          {detail.is_government_holiday && (
            <span className="px-3 py-1 rounded-full bg-[#0D7A5F] text-white font-label text-xs font-semibold">
              {lang === "od" ? "ସରକାରୀ ଛୁଟି" : "Government Holiday"}
            </span>
          )}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
          {pick(detail.name)}
        </h1>

        {lang === "en" && (
          <p className="font-display text-lg sm:text-xl font-semibold font-odia text-white/90">
            {detail.name.od}
          </p>
        )}

        <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-3xl">
          {pick(detail.short_summary)}
        </p>
      </section>

      {/* Upcoming Date & Multi-Day Tithi Window Strip */}
      {detail.upcoming_dates.length > 0 && (
        <div className="space-y-3">
          {detail.upcoming_dates.map((u) => {
            const countdown =
              u.days_remaining === 0
                ? t.common.todayLabel
                : u.days_remaining === 1
                ? t.common.tomorrow
                : `${u.days_remaining} ${t.common.daysLeft}`;
            return (
              <Card
                key={`${u.event_date}-${u.tithi}`}
                className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-muted block">
                    {lang === "od" ? t.festivals.upcomingDates : "UPCOMING DATE & TITHI WINDOW"}
                  </span>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-charcoal">
                    {u.event_date}
                    {u.end_date ? ` → ${u.end_date}` : ""}
                    {(u.odia_month || u.tithi) && (
                      <span className="font-normal text-charcoal/85">
                        {" "}
                        • {[u.odia_month, u.tithi ? `(${u.tithi})` : ""].filter(Boolean).join(" ")}
                      </span>
                    )}
                  </h2>
                  {u.tithi_window && (
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-medium text-forest mt-0.5">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      <span>{pick(u.tithi_window.display)}</span>
                    </p>
                  )}
                </div>

                <span className="px-4 py-2 rounded-full bg-terracotta-soft text-terracotta font-label text-xs sm:text-sm font-semibold shrink-0">
                  {countdown}
                </span>
              </Card>
            );
          })}
        </div>
      )}

      {/* 6-Card 2-Column Editorial Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 sm:p-6 space-y-2.5">
          <h3 className="font-display text-lg font-bold text-charcoal flex items-center gap-2">
            <Flame className="h-4 w-4 text-forest shrink-0" />
            <span>{t.festivals.significance}</span>
          </h3>
          <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
            {pick(detail.significance)}
          </p>
        </Card>

        {pick(detail.history) && (
          <Card className="p-5 sm:p-6 space-y-2.5">
            <h3 className="font-display text-lg font-bold text-charcoal flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-terracotta shrink-0" />
              <span>{t.festivals.history}</span>
            </h3>
            <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
              {pick(detail.history)}
            </p>
          </Card>
        )}

        {customsList.length > 0 && (
          <Card className="p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-charcoal">
              {t.festivals.customs}
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] text-charcoal/90 leading-relaxed">
              {customsList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        )}

        {ritualsList.length > 0 && (
          <Card className="p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-charcoal">
              {t.festivals.rituals}
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] text-charcoal/90 leading-relaxed">
              {ritualsList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        )}

        {foodList.length > 0 && (
          <Card className="p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-charcoal flex items-center gap-2">
              <Utensils className="h-4 w-4 text-saffron shrink-0" />
              <span>{t.festivals.traditionalFood}</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {foodList.map((dish) => (
                <span
                  key={dish}
                  className="px-3 py-1 rounded-full bg-saffron-soft text-[#78350F] dark:text-[#FDE68A] font-label text-xs sm:text-sm font-semibold"
                >
                  {dish}
                </span>
              ))}
            </div>
          </Card>
        )}

        {pick(detail.regional_variations) && (
          <Card className="p-5 sm:p-6 space-y-2.5">
            <h3 className="font-display text-lg font-bold text-charcoal flex items-center gap-2">
              <MapPin className="h-4 w-4 text-terracotta shrink-0" />
              <span>{t.festivals.regionalVariations}</span>
            </h3>
            <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
              {pick(detail.regional_variations)}
            </p>
          </Card>
        )}
      </div>

      {/* Related Festivals */}
      {detail.related_festivals.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-display text-xl font-bold text-charcoal">
            {t.festivals.relatedFestivals}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {detail.related_festivals.map((rel) => (
              <Link
                key={rel.slug}
                to={`/festivals/${rel.slug}`}
                className="group block rounded-2xl border border-ivory-border bg-ivory-card p-4 sm:p-5 hover:border-forest transition-colors"
              >
                <span className="font-display text-base font-bold text-charcoal group-hover:text-forest transition-colors block">
                  {pick(rel.name)}
                </span>
                <p className="mt-1.5 text-xs text-muted line-clamp-2 leading-relaxed">
                  {pick(rel.short_summary)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}
