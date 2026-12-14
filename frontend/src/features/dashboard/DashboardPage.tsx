import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Phone,
  Sun,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api } from "../../services/api.ts";
import type { DailyBriefingResponse } from "../../types/api.ts";
import { Card } from "../../components/ui/Card.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function DashboardPage() {
  const { lang, t, pick } = useLanguage();
  const { districtSlug } = useLocality();
  const [briefing, setBriefing] = useState<DailyBriefingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getDailyBriefing({ district: districtSlug })
      .then((res) => {
        if (active) setBriefing(res);
      })
      .catch(() => {
        if (active)
          setError(
            "Could not load daily briefing. Ensure backend is running on port 8000."
          );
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

  if (error || !briefing) {
    return (
      <Card accent="terracotta">
        <p className="text-sm text-terracotta">{error ?? "Unavailable"}</p>
      </Card>
    );
  }

  const {
    panjika,
    next_observance,
    weather,
    headlines,
    cultural_highlight,
    upcoming_events,
  } = briefing;

  const districtName = pick(briefing.district_name);
  const greetingText = pick(briefing.greeting);
  const showDistrictInGreeting = !greetingText
    .toLowerCase()
    .includes(districtName.toLowerCase());
  const panjikaDisplay =
    lang === "od" ? panjika.odia_date.display_od : panjika.odia_date.display_en;

  const tickerItems = [
    `PANJIKA: ${panjikaDisplay.toUpperCase()} • ${pick(panjika.tithi).toUpperCase()}`,
    `${districtName.toUpperCase()}: ${Math.round(weather.temperature_c)}°C ${pick(
      weather.condition
    ).toUpperCase()} • RAIN ${weather.rain_probability}%`,
    weather.alerts[0]
      ? `ALERT: ${pick(weather.alerts[0].title).toUpperCase()}`
      : `SUNRISE ${panjika.sunrise_ist} IST • SUNSET ${panjika.sunset_ist} IST`,
    next_observance
      ? `NEXT OBSERVANCE: ${pick(next_observance.name).toUpperCase()} (${
          next_observance.event_date
        })`
      : `${t.brand.name.toUpperCase()} • ${t.brand.tagline.toUpperCase()}`,
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col gap-8 sm:gap-10"
    >
      {/* Kinetic Live Odisha Pulse Ticker */}
      <div className="relative left-1/2 w-screen -translate-x-1/2 -mt-6 sm:-mt-8 overflow-hidden bg-[#172554] dark:bg-ivory-muted text-white border-b border-white/10 ticker-wrap">
        <div className="ticker-track py-2 gap-8 font-mono text-[11px] font-semibold tracking-wider uppercase">
          {[...tickerItems, ...tickerItems].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-2 px-4">
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* 1. Asymmetric Split Editorial Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 min-w-0 flex flex-col justify-between gap-6 py-1">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2 border-b border-ivory-border pb-2.5 text-xs sm:text-sm">
              <span className="font-mono font-semibold text-forest uppercase tracking-wide">
                {districtName} DISTRICT
              </span>
              <span className="text-muted">•</span>
              <span className="font-semibold text-muted">
                {briefing.target_date}
              </span>
              <span className="text-muted">•</span>
              <span className="font-semibold text-muted">
                {pick(panjika.weekday)}
              </span>
            </div>

            <h1 className="font-display text-[32px] sm:text-[44px] font-bold text-charcoal leading-[1.22] sm:leading-[1.16] tracking-[-0.02em] sm:tracking-[-0.025em]">
              {greetingText}
              {showDistrictInGreeting ? (
                <>
                  ,{" "}
                  <span className="italic font-semibold text-forest">
                    {districtName}.
                  </span>
                </>
              ) : null}
            </h1>

            <p className="text-base sm:text-[17px] leading-relaxed text-muted max-w-2xl">
              <span className="font-odia font-semibold text-charcoal">
                {t.brand.name}
              </span>{" "}
              — {t.brand.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/calendar"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white dark:text-[#0B1933] hover:opacity-95 transition-opacity"
            >
              <span>Open Odia Calendar</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/utilities"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ivory-card border border-ivory-border px-5 py-3 text-sm font-semibold text-charcoal hover:border-forest/50 transition-colors"
            >
              <Phone className="h-4 w-4 text-terracotta" />
              <span>Emergency 112 / 108</span>
            </Link>
          </div>
        </div>

        {/* Right 5 Cols: Heritage Konark Frame + Today's Odia Panjika Summary Block */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-3xl min-h-[340px] lg:min-h-[390px] border border-ivory-border flex flex-col justify-between p-6 text-white shadow-sm">
          <img
            src="/images/briefing/konark-wheel.jpg"
            alt="Konark Sun Temple carved stone wheel in golden hour sunlight"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 hero-indigo-grad opacity-80" />
          <svg
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 text-white/15 chakra-spin"
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="1" />
            <path
              d="M50 4V96M4 50H96M17.5 17.5L82.5 82.5M82.5 17.5L17.5 82.5"
              stroke="currentColor"
              strokeWidth="0.75"
            />
          </svg>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              {districtName}
            </span>
            <span className="font-mono text-xs sm:text-sm text-white/90">
              {panjika.shaka_year} Saka • {panjika.odia_sal} Sal
            </span>
          </div>

          <Link
            to="/calendar"
            className="relative z-10 rounded-2xl bg-black/40 hover:bg-black/50 transition-colors border border-white/20 p-4 flex flex-col gap-1"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
              {t.briefing.todaysPanjika} • ଆଜିର ପାଞ୍ଜି
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-xl sm:text-2xl font-bold text-white">
                {panjikaDisplay}
              </span>
              <span className="font-mono text-xs sm:text-sm text-white/90">
                {pick(panjika.paksha)}
              </span>
            </div>
            <span className="font-odia text-sm text-white/90">
              {pick(panjika.tithi)} • {pick(panjika.nakshatra)}
            </span>
          </Link>
        </div>
      </div>

      {/* 2. Severe Weather Alerts Banner */}
      {weather.alerts.length > 0 && (
        <div className="space-y-3">
          {weather.alerts.map((alert, i) => (
            <div
              key={`${alert.alert_type}-${i}`}
              role="alert"
              className="rounded-3xl p-5 sm:p-6 bg-saffron-soft border border-saffron/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <AlertTriangle className="h-6 w-6 text-[#78350F] dark:text-saffron shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#78350F] dark:text-[#FDE68A]">
                    IMD COASTAL WEATHER ALERT
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-[#78350F] dark:text-[#FDE68A] mt-0.5">
                    {pick(alert.title)}
                  </h2>
                  <p className="text-sm text-[#78350F]/90 dark:text-[#FDE68A]/90 mt-0.5">
                    {pick(alert.description)}
                  </p>
                </div>
              </div>
              <Link
                to="/weather"
                className="shrink-0 inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#78350F] dark:bg-saffron px-4 py-2 text-xs font-semibold text-white dark:text-[#2B1B03] hover:opacity-90 transition-opacity"
              >
                View Weather Radar
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* 3. Today's Panjika Module + Local Weather Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 rounded-3xl border border-ivory-border bg-ivory-card p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xs sm:text-sm font-medium text-forest uppercase">
                {t.briefing.todaysPanjika}
              </span>
              <h2 className="font-display text-2xl font-bold text-charcoal mt-0.5">
                Sacred Almanac &amp; Solar Timings
              </h2>
            </div>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-forest hover:underline"
            >
              <span>Full Calendar</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border border-ivory-border rounded-2xl overflow-hidden">
            <div className="p-4 border-b sm:border-b-0 border-r border-ivory-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.calendar.tithi}
              </span>
              <p className="text-sm sm:text-base font-bold text-charcoal mt-1">
                {pick(panjika.tithi)}
              </p>
              <p className="font-odia text-xs text-muted mt-0.5">
                {lang === "en" ? panjika.tithi.od : panjika.tithi.en}
              </p>
            </div>
            <div className="p-4 border-b sm:border-b-0 sm:border-r border-ivory-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.calendar.nakshatra}
              </span>
              <p className="text-sm sm:text-base font-bold text-charcoal mt-1">
                {pick(panjika.nakshatra)}
              </p>
              <p className="font-odia text-xs text-muted mt-0.5">
                {lang === "en" ? panjika.nakshatra.od : panjika.nakshatra.en}
              </p>
            </div>
            <div className="p-4 border-r border-ivory-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.calendar.yoga}
              </span>
              <p className="text-sm sm:text-base font-bold text-charcoal mt-1">
                {pick(panjika.yoga)}
              </p>
              <p className="font-odia text-xs text-muted mt-0.5">
                {lang === "en" ? panjika.yoga.od : panjika.yoga.en}
              </p>
            </div>
            <div className="p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.calendar.karana}
              </span>
              <p className="text-sm sm:text-base font-bold text-charcoal mt-1">
                {pick(panjika.karana)}
              </p>
              <p className="font-odia text-xs text-muted mt-0.5">
                {lang === "en" ? panjika.karana.od : panjika.karana.en}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-ivory-border font-mono text-xs sm:text-sm text-charcoal">
            <span>
              {panjika.tithi_window
                ? pick(panjika.tithi_window.display)
                : `${pick(panjika.paksha)} • ${pick(panjika.odia_date.lunar_month)}`}
            </span>
            <span className="text-muted">
              {t.common.sunrise} {panjika.sunrise_ist} IST • {t.common.sunset}{" "}
              {panjika.sunset_ist} IST
            </span>
          </div>
        </section>

        {/* Local Weather Card */}
        <article className="lg:col-span-5 min-w-0 rounded-3xl weather-grad border border-ivory-border overflow-hidden flex flex-col justify-between">
          <div className="p-5 sm:p-6 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {districtName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-ivory-card/85 border border-ivory-border text-[11px] font-semibold text-charcoal">
                  {weather.is_fallback ? "Est." : "Live Feed"}
                </span>
              </div>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="font-display text-[32px] sm:text-[44px] font-bold tabular-nums leading-none text-charcoal">
                  {Math.round(weather.temperature_c)}°C
                </span>
                <span className="text-sm sm:text-base font-bold text-muted">
                  {pick(weather.condition)}
                </span>
              </div>
            </div>
            <Sun className="h-9 w-9 sm:h-10 sm:w-10 text-saffron shrink-0" strokeWidth={1.75} />
          </div>

          <div className="relative h-28 w-full bg-[#172554]">
            <img
              src="/images/briefing/chilika-boat.jpg"
              alt="Chilika Lake traditional wooden boat at twilight"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/45 flex items-center justify-between gap-2 px-4 sm:px-6 text-white">
              <div className="flex items-center gap-3 sm:gap-5 font-mono text-xs sm:text-sm min-w-0">
                <span>Rain {weather.rain_probability}%</span>
                <span>Humidity {weather.humidity_percent}%</span>
              </div>
              <Link
                to="/weather"
                className="shrink-0 inline-flex min-h-[36px] items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-white/90 transition-colors"
              >
                Details →
              </Link>
            </div>
          </div>
        </article>
      </div>

      {/* 4. Odisha Headlines + Next Observance + Cultural Highlight + Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-xs sm:text-sm font-medium text-forest uppercase">
                {t.briefing.odishaHeadlines}
              </span>
              <h2 className="font-display text-2xl font-bold text-charcoal mt-0.5">
                Morning Dispatches
              </h2>
            </div>
            <Link
              to="/news"
              className="text-xs sm:text-sm font-semibold text-forest hover:underline"
            >
              All News →
            </Link>
          </div>

          <div className="divide-y divide-ivory-border border-y border-ivory-border">
            {headlines.map((article, idx) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-4 flex items-start justify-between gap-4 hover:bg-ivory-muted/40 px-1 -mx-1 rounded-xl transition-colors"
              >
                <div className="flex gap-4 min-w-0">
                  <span className="font-mono text-sm font-semibold text-forest pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted block">
                      {pick(article.category_label)} • {article.source_name}
                    </span>
                    <h3 className="text-base font-bold text-charcoal group-hover:text-forest transition-colors mt-0.5 leading-snug">
                      {article.title}
                    </h3>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-forest shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>

          {/* Daily Cultural Highlight */}
          <div className="rounded-3xl p-6 bg-ivory-muted border border-ivory-border flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-forest-soft text-forest text-[11px] font-semibold uppercase tracking-wider">
                {t.briefing.culturalHighlight} • {cultural_highlight.topic}
              </span>
              <span className="font-mono text-xs text-muted">Odisha Heritage</span>
            </div>
            <h3 className="font-display text-xl font-bold text-charcoal">
              {pick(cultural_highlight.title)}
            </h3>
            <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
              {pick(cultural_highlight.body)}
            </p>
          </div>
        </div>

        {/* Right 5 Cols: Next Observance + Upcoming Events */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {next_observance && (
            <div className="rounded-3xl coral-amber-grad p-6 text-white flex flex-col gap-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/90">
                  {t.briefing.upcomingObservance}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-semibold">
                  {next_observance.days_remaining === 0
                    ? t.common.todayLabel
                    : next_observance.days_remaining === 1
                    ? t.common.tomorrow
                    : `${next_observance.days_remaining} ${t.common.daysLeft}`}
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                {pick(next_observance.name)}
              </h3>
              <p className="font-odia text-sm text-white/90">
                {lang === "en" ? next_observance.name.od : next_observance.name.en} •{" "}
                {next_observance.event_date}
              </p>
              {next_observance.tithi_window && (
                <p className="font-mono text-xs sm:text-sm text-white/85">
                  {pick(next_observance.tithi_window.display)}
                </p>
              )}
              <Link
                to={`/festivals/${next_observance.slug}`}
                className="mt-2 self-start inline-flex min-h-[40px] items-center rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F172A] hover:bg-white/90 transition-colors"
              >
                View Observance Guide →
              </Link>
            </div>
          )}

          <div className="rounded-3xl p-6 bg-ivory-card border border-ivory-border flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.briefing.upcomingEvents}
              </span>
              <Link
                to="/festivals"
                className="text-xs font-semibold text-forest hover:underline"
              >
                All Festivals →
              </Link>
            </div>
            <div className="divide-y divide-ivory-border">
              {upcoming_events.map((ev) => (
                <Link
                  key={`${ev.slug}-${ev.event_date}`}
                  to={`/festivals/${ev.slug}`}
                  className="w-full py-3 flex items-center justify-between text-left hover:text-forest transition-colors"
                >
                  <span className="text-sm sm:text-base font-bold text-charcoal hover:text-forest truncate pr-2">
                    {pick(ev.name)}
                  </span>
                  <span className="font-mono text-xs sm:text-sm text-forest shrink-0">
                    {ev.event_date.slice(5)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
