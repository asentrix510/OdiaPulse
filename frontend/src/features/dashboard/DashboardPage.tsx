import { motion } from "motion/react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Phone,
} from "lucide-react";
import { useCachedApi } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths, resolveMediaUrl } from "../../services/api.ts";
import { useRotatingMedia, type MediaAsset } from "../../utils/districtMedia.ts";
import { getWeatherVisual } from "../../utils/weatherVisual.ts";
import { Card } from "../../components/ui/Card.tsx";
import { DistrictPlacesFooter } from "../../components/common/DistrictPlacesFooter.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

function normalizeGreeting(text: string): string {
  return text
    .replace(/^(Suprabhat|Nomaskar|Shubha Sandhya|Shubha Ratri)!\s*/i, "")
    .replace(
      /\bGood (morning|afternoon|evening|night)\s+(?:in|from)\s+/i,
      (_, part: string) => {
        const cap = part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
        return `Good ${cap}, `;
      }
    )
    .trim();
}

export function DashboardPage() {
  const { lang, t, pick } = useLanguage();
  const { districtSlug } = useLocality();
  const { data: briefing, loading, error } = useCachedApi(
    apiPaths.dailyBriefing({ district: districtSlug }),
    () => api.getDailyBriefing({ district: districtSlug }),
    t.briefing.loadError
  );
  const { data: placesRes } = useCachedApi(
    apiPaths.districtPlaces(districtSlug),
    () => api.getDistrictPlaces(districtSlug),
    ""
  );
  const { data: festivalMediaRes } = useCachedApi(
    apiPaths.festivalMedia(),
    () => api.getFestivalMedia(),
    ""
  );

  const heroPool: MediaAsset[] = (placesRes?.places ?? [])
    .flatMap((p): MediaAsset[] => {
      const src = resolveMediaUrl(p.image_url);
      return src
        ? [{ src, alt: p.name.en, captionEn: p.name.en, captionOd: p.name.od, sourceUrl: p.source_url }]
        : [];
    })
    .slice(0, 6);
  const festivalPool: MediaAsset[] = (festivalMediaRes?.items ?? []).flatMap(
    (item): MediaAsset[] => {
      const src = resolveMediaUrl(item.image_url);
      return src
        ? [{ src, alt: item.title, captionEn: item.title, captionOd: item.title, sourceUrl: item.source_url }]
        : [];
    }
  );

  const heroMedia = useRotatingMedia(heroPool, 9_000, districtSlug);
  const festivalMedia = useRotatingMedia(festivalPool, 11_000, "festival");

  if (loading && !briefing) {
    return <PageSkeleton cards={4} />;
  }

  if (error || !briefing) {
    return (
      <Card accent="terracotta">
        <p className="text-sm text-terracotta">
          {error ?? t.briefing.unavailable}
        </p>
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
  const greetingText = normalizeGreeting(pick(briefing.greeting));
  const showDistrictInGreeting = !greetingText
    .toLowerCase()
    .includes(districtName.toLowerCase());
  const panjikaDisplay =
    lang === "od" ? panjika.odia_date.display_od : panjika.odia_date.display_en;
  const weatherVisual = getWeatherVisual(
    weather.condition.en,
    weather.rain_probability,
    { sunrise: panjika.sunrise_ist, sunset: panjika.sunset_ist }
  );
  const WeatherIcon = weatherVisual.Icon;

  const tickerItems = [
    `${t.briefing.panjikaTicker}: ${panjikaDisplay} • ${pick(panjika.tithi)}`,
    `${districtName}: ${Math.round(weather.temperature_c)}°C ${pick(
      weather.condition
    )} • ${t.briefing.rainTicker} ${weather.rain_probability}%`,
    weather.alerts[0]
      ? `${t.briefing.alertTicker}: ${pick(weather.alerts[0].title)}`
      : `${t.common.sunrise} ${panjika.sunrise_ist} • ${t.common.sunset} ${panjika.sunset_ist}`,
    next_observance
      ? `${t.briefing.upcomingObservance}: ${pick(next_observance.name)} (${
          next_observance.event_date
        })`
      : `${t.brand.name} • ${t.brand.tagline}`,
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col gap-8 sm:gap-10"
    >
      {/* Kinetic Live Odisha Pulse Ticker */}
      <div className="relative left-1/2 w-screen -translate-x-1/2 -mt-6 sm:-mt-8 overflow-hidden bg-[#172554] dark:bg-ivory-muted text-white dark:text-charcoal border-b border-white/10 dark:border-ivory-border ticker-wrap">
        <div className="ticker-track py-2.5 gap-8 text-[11px] font-semibold tracking-[0.1em] uppercase">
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
                {districtName} {t.briefing.districtSuffix}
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
              • {t.brand.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/calendar"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white dark:text-[#0B1933] hover:opacity-95 transition-opacity"
            >
              <span>{t.briefing.openCalendarBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/utilities"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ivory-card border border-ivory-border px-5 py-3 text-sm font-semibold text-charcoal hover:border-forest/50 transition-colors"
            >
              <Phone className="h-4 w-4 text-terracotta" />
              <span>{t.briefing.emergencyBtn}</span>
            </Link>
          </div>
        </div>

        {/* Right 5 Cols: Heritage District Photo + Today's Odia Panjika Summary Block */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-3xl min-h-[340px] lg:min-h-[390px] border border-ivory-border flex flex-col justify-between p-6 text-white shadow-sm">
          {heroMedia.current && (
            <img
              key={heroMedia.current.src}
              src={heroMedia.current.src}
              alt={heroMedia.current.alt}
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 hero-indigo-grad opacity-65" />
          <Compass
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 text-white/15 chakra-spin"
            strokeWidth={0.85}
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              {districtName}
            </span>
            <span className="font-mono text-xs sm:text-sm text-white/90">
              {lang === "od"
                ? `${panjika.shaka_year} ଶକାବ୍ଦ • ${panjika.odia_sal} ସାଲ`
                : `${panjika.shaka_year} Saka • ${panjika.odia_sal} Sal`}
            </span>
          </div>

          <div className="relative z-10 flex flex-col gap-2">
            {heroMedia.current && (
              <div className="flex items-center justify-between gap-2">
                <a
                  href={heroMedia.current.sourceUrl ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-black/45 border border-white/20 px-2.5 py-0.5 text-[11px] font-medium text-white/90 hover:bg-black/65 transition-colors"
                >
                  {lang === "od" ? heroMedia.current.captionOd : heroMedia.current.captionEn}
                </a>
                {heroPool.length > 1 && (
                  <div className="flex items-center gap-1.5" role="group" aria-label="Change district landmark photo">
                    {heroPool.map((item, idx) => (
                      <button
                        key={item.src}
                        type="button"
                        onClick={() => heroMedia.select(idx)}
                        aria-label={item.captionEn}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === heroMedia.index ? "w-4 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            <Link
              to="/calendar"
              className="rounded-2xl bg-black/40 hover:bg-black/50 transition-colors border border-white/20 p-4 flex flex-col gap-1"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                {t.briefing.todaysPanjika}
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
                    {t.briefing.weatherAlertLabel}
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
                {t.briefing.viewWeatherRadar}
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
                {t.briefing.sacredAlmanac}
              </h2>
            </div>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-forest hover:underline"
            >
              <span>{t.briefing.fullCalendar}</span>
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
              {lang === "en" && (
                <p className="font-odia text-xs text-muted mt-0.5">
                  {panjika.tithi.od}
                </p>
              )}
            </div>
            <div className="p-4 border-b sm:border-b-0 sm:border-r border-ivory-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.calendar.nakshatra}
              </span>
              <p className="text-sm sm:text-base font-bold text-charcoal mt-1">
                {pick(panjika.nakshatra)}
              </p>
              {lang === "en" && (
                <p className="font-odia text-xs text-muted mt-0.5">
                  {panjika.nakshatra.od}
                </p>
              )}
            </div>
            <div className="p-4 border-r border-ivory-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.calendar.yoga}
              </span>
              <p className="text-sm sm:text-base font-bold text-charcoal mt-1">
                {pick(panjika.yoga)}
              </p>
              {lang === "en" && (
                <p className="font-odia text-xs text-muted mt-0.5">
                  {panjika.yoga.od}
                </p>
              )}
            </div>
            <div className="p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.calendar.karana}
              </span>
              <p className="text-sm sm:text-base font-bold text-charcoal mt-1">
                {pick(panjika.karana)}
              </p>
              {lang === "en" && (
                <p className="font-odia text-xs text-muted mt-0.5">
                  {panjika.karana.od}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-ivory-border font-mono text-xs sm:text-sm text-charcoal">
            <span>
              {panjika.tithi_window
                ? pick(panjika.tithi_window.display)
                : `${pick(panjika.paksha)} • ${pick(panjika.odia_date.lunar_month)}`}
            </span>
            <span className="text-muted">
              {t.common.sunrise} {panjika.sunrise_ist} • {t.common.sunset}{" "}
              {panjika.sunset_ist}
            </span>
          </div>
        </section>

        {/* Local Weather Card */}
        <article
          className={`lg:col-span-5 min-w-0 rounded-3xl border border-ivory-border overflow-hidden flex flex-col justify-between ${
            weatherVisual.isNight ? "weather-grad-night text-white" : "weather-grad"
          }`}
        >
          <div className="p-5 sm:p-6 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wider ${
                    weatherVisual.isNight ? "text-white/75" : "text-muted"
                  }`}
                >
                  {districtName}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                    weatherVisual.isNight
                      ? "bg-white/15 border-white/25 text-white"
                      : "bg-ivory-card/90 border-ivory-border text-charcoal"
                  }`}
                >
                  {weather.is_fallback
                    ? t.briefing.estimated
                    : t.briefing.liveFeed}
                </span>
              </div>
              <div className="flex items-baseline gap-3 mt-2">
                <span
                  className={`font-display text-[36px] sm:text-[46px] font-semibold tabular-nums leading-none ${
                    weatherVisual.isNight ? "text-white" : "text-charcoal"
                  }`}
                >
                  {Math.round(weather.temperature_c)}°C
                </span>
                <span
                  className={`text-sm sm:text-base font-semibold ${
                    weatherVisual.isNight ? "text-white/85" : "text-muted"
                  }`}
                >
                  {pick(weather.condition)}
                </span>
              </div>
            </div>
            <WeatherIcon
              className={`h-9 w-9 sm:h-10 sm:w-10 shrink-0 ${weatherVisual.iconClass}`}
              strokeWidth={1.75}
            />
          </div>

          <div className="relative h-28 w-full bg-[#0F172A]">
            <img
              src={weatherVisual.image}
              alt={weatherVisual.alt}
              decoding="async"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className={`h-full w-full object-cover ${
                weatherVisual.isNight ? "brightness-75 contrast-110" : ""
              }`}
            />
            <div
              className={`absolute inset-0 flex items-center justify-between gap-2 px-4 sm:px-6 text-white ${
                weatherVisual.isNight
                  ? "bg-gradient-to-t from-[#090D16]/85 via-[#0F172A]/60 to-[#0F172A]/35"
                  : "bg-black/45"
              }`}
            >
              <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium tabular-nums min-w-0">
                <span>
                  {t.briefing.rain} {weather.rain_probability}%
                </span>
                <span>
                  {t.briefing.humidity} {weather.humidity_percent}%
                </span>
              </div>
              <Link
                to="/weather"
                className="shrink-0 inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-white/90 transition-colors"
              >
                <span>{t.briefing.details}</span>
                <ArrowRight className="h-3.5 w-3.5" />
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
                {t.briefing.morningDispatches}
              </h2>
            </div>
            <Link
              to="/news"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-forest hover:underline"
            >
              <span>{t.briefing.allNews}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-ivory-border border-y border-ivory-border">
            {headlines.map((article) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-4 flex items-start justify-between gap-4 hover:bg-ivory-muted/40 px-2 -mx-2 rounded-xl transition-colors"
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-forest/90 block">
                    {article.source_name}
                  </span>
                  <h3 className="text-base font-bold text-charcoal group-hover:text-forest transition-colors mt-1 leading-snug">
                    {article.title}
                  </h3>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-forest shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>

          {/* Daily Cultural Highlight */}
          <div className="rounded-3xl overflow-hidden bg-ivory-muted border border-ivory-border grid grid-cols-1 sm:grid-cols-12">
            {cultural_highlight.image_url && resolveMediaUrl(cultural_highlight.image_url) && (
              <a
                href={cultural_highlight.source_url ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="sm:col-span-5 relative min-h-[180px] bg-black/10 block overflow-hidden group"
              >
                <img
                  src={resolveMediaUrl(cultural_highlight.image_url) ?? ""}
                  alt={pick(cultural_highlight.title)}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    const parent = e.currentTarget.parentElement;
                    if (parent) parent.style.display = "none";
                  }}
                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-medium text-white/90">
                  {cultural_highlight.attribution || "Wikimedia Commons"}
                </span>
              </a>
            )}
            <div
              className={`${
                cultural_highlight.image_url ? "sm:col-span-7" : "sm:col-span-12"
              } p-6 flex flex-col justify-center gap-2`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-forest-soft text-forest text-[11px] font-semibold uppercase tracking-wider">
                  {t.briefing.culturalHighlight}
                  {lang === "en" ? ` • ${cultural_highlight.topic}` : ""}
                </span>
                <span className="font-mono text-xs text-muted">
                  {t.briefing.odishaHeritage}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-charcoal">
                {pick(cultural_highlight.title)}
              </h3>
              <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
                {pick(cultural_highlight.body)}
              </p>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Next Observance + Upcoming Events */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {next_observance && (
            <div className="relative overflow-hidden rounded-3xl coral-amber-grad p-6 text-white flex flex-col gap-2.5 shadow-sm">
              {festivalMedia.current && (
                <img
                  key={festivalMedia.current.src}
                  src={festivalMedia.current.src}
                  alt={festivalMedia.current.alt}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="absolute inset-0 h-full w-full object-cover opacity-30"
                />
              )}
              <div className="relative z-10 flex items-center justify-between gap-2">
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
              <h3 className="relative z-10 font-display text-2xl font-bold text-white">
                {pick(next_observance.name)}
              </h3>
              <p className="relative z-10 font-odia text-sm text-white/90">
                {lang === "en" ? `${next_observance.name.od} • ` : ""}
                {next_observance.event_date}
              </p>
              {next_observance.tithi_window && (
                <p className="relative z-10 font-mono text-xs sm:text-sm text-white/85">
                  {pick(next_observance.tithi_window.display)}
                </p>
              )}
              <Link
                to={`/festivals/${next_observance.slug}`}
                className="relative z-10 mt-2 self-start inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F172A] hover:bg-white/90 transition-colors"
              >
                <span>{t.briefing.viewObservanceGuide}</span>
                <ArrowRight className="h-3.5 w-3.5" />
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
                className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
              >
                <span>{t.briefing.allFestivals}</span>
                <ArrowRight className="h-3.5 w-3.5" />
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

      {/* 5. 10 Popular Places to Visit in Selected District (Daily Briefing only) */}
      <DistrictPlacesFooter />
    </motion.div>
  );
}
