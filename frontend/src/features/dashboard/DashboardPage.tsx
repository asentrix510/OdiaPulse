import { motion } from "motion/react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Phone,
} from "lucide-react";
import { useCachedApi } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths, handleMediaImgError, resolveMediaUrl } from "../../services/api.ts";
import { useRotatingMedia, type MediaAsset } from "../../utils/districtMedia.ts";
import { getWeatherVisual } from "../../utils/weatherVisual.ts";
import { Card } from "../../components/ui/Card.tsx";
import { DistrictPlacesFooter } from "../../components/common/DistrictPlacesFooter.tsx";
import { EditorialLoader } from "../../components/ui/Skeleton.tsx";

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

  const heroPool: MediaAsset[] = (placesRes?.places ?? [])
    .flatMap((p): MediaAsset[] => {
      const src = resolveMediaUrl(p.image_url);
      return src
        ? [{ src, alt: p.name.en, captionEn: p.name.en, captionOd: p.name.od, sourceUrl: p.source_url }]
        : [];
    })
    .slice(0, 6);

  const heroMedia = useRotatingMedia(heroPool, 9_000, districtSlug);

  if (loading && !briefing) {
    return <EditorialLoader />;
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
      className="flex flex-col gap-10 sm:gap-12"
    >
      {/* Slim Print News Ticker */}
      <div className="relative left-1/2 w-screen -translate-x-1/2 -mt-6 sm:-mt-8 overflow-hidden bg-[#111111] dark:bg-[#1A1A1F] text-[#F4F1EC] border-b border-black/20 dark:border-ivory-border ticker-wrap">
        <div className="ticker-track py-2 gap-8 font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.11em] uppercase">
          {[...tickerItems, ...tickerItems].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 px-3">
              <span className="inline-block h-1.5 w-1.5 bg-[#DC2626]" aria-hidden="true" />
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 1. Asymmetric Swiss Editorial Hero (Inspired by Print Magazine Layout) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch border-b editorial-rule pb-10">
        {/* Left 5 Cols: Featured Masthead Headline + Serif Sub + Sharp Crimson CTA */}
        <div className="lg:col-span-5 min-w-0 flex flex-col justify-between gap-6 py-1">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal">
                {lang === "od" ? "ଆଜିର ବିଶେଷ" : "FEATURED"}
              </span>
              <span className="h-[2px] w-7 bg-[#B91C1C]" aria-hidden="true" />
              <span className="font-mono text-[11px] text-muted uppercase tracking-[0.1em] truncate">
                {briefing.target_date} • {pick(panjika.weekday)}
              </span>
            </div>

            <h1 className="font-display text-[38px] sm:text-[52px] font-extrabold text-charcoal leading-[1.03] tracking-[-0.035em]">
              {greetingText}
              {showDistrictInGreeting ? (
                <>
                  {" "}
                  <span className="text-[#B91C1C] dark:text-[#F87171]">
                    {districtName}.
                  </span>
                </>
              ) : null}
            </h1>

            <p className="font-serif text-[17px] sm:text-[19px] leading-[1.55] text-muted max-w-md">
              <span className="font-odia font-semibold text-charcoal">
                {t.brand.name}
              </span>{" "}
              • {t.brand.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/calendar"
              className="inline-flex min-h-[44px] items-center gap-2.5 editorial-cta px-6 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
            >
              <span>{t.briefing.openCalendarBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/utilities"
              className="inline-flex min-h-[44px] items-center gap-2 border editorial-rule bg-ivory-card px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-charcoal hover:bg-ivory-muted transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#B91C1C] dark:text-[#F87171]" />
              <span>{t.briefing.emergencyBtn}</span>
            </Link>
          </div>
        </div>

        {/* Right 7 Cols: Bold Crimson Block + Real Rotating Odisha District Photograph + Panjika Stamp */}
        <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] flex">
          {/* Signature Crimson Print Block behind/right */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute top-0 right-0 bottom-0 w-[46%] editorial-crimson-block"
          />

          {/* Main Odisha Photo Frame */}
          <div className="relative z-10 w-full sm:w-[92%] sm:my-0 overflow-hidden bg-[#141416] min-h-[340px] sm:min-h-[420px] flex flex-col justify-between">
            {heroMedia.current && (
              <img
                key={heroMedia.current.src}
                src={heroMedia.current.src}
                alt={heroMedia.current.alt}
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                onError={(e) => handleMediaImgError(e.currentTarget, heroMedia.current?.src)}
                className="absolute inset-0 h-full w-full object-cover contrast-[1.06]"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35" />

            {/* Top bar inside visual */}
            <div className="relative z-10 flex items-start justify-between gap-3 p-5 sm:p-6">
              <span className="bg-[#B91C1C] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                {districtName}
              </span>
              <div className="text-right font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-white/95 bg-black/45 px-2.5 py-1">
                {lang === "od"
                  ? `${panjika.shaka_year} ଶକାବ୍ଦ • ${panjika.odia_sal} ସାଲ`
                  : `${panjika.shaka_year} Saka • ${panjika.odia_sal} Sal`}
              </div>
            </div>

            {/* Bottom Bold Condensed Editorial Title + Panjika */}
            <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-3">
              {heroMedia.current && (
                <div className="flex items-center justify-between gap-3">
                  <a
                    href={heroMedia.current.sourceUrl ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/85 hover:text-white underline underline-offset-4"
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
                          className={`h-1.5 transition-all cursor-pointer ${
                            idx === heroMedia.index ? "w-5 bg-[#EF4444]" : "w-2 bg-white/50 hover:bg-white"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              <Link to="/calendar" className="group block border-l-4 border-[#DC2626] pl-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80 block">
                  {t.briefing.todaysPanjika}
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mt-0.5">
                  <span className="font-display text-3xl sm:text-[42px] font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-white group-hover:text-[#FCA5A5] transition-colors">
                    {panjikaDisplay}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/90">
                    {pick(panjika.paksha)}
                  </span>
                </div>
                <span className="font-odia text-sm text-white/90 block mt-1">
                  {pick(panjika.tithi)} • {pick(panjika.nakshatra)}
                </span>
              </Link>
            </div>
          </div>

          {/* Right edge crimson stamp strip visible on sm+ */}
          <div className="hidden sm:flex relative z-10 w-[8%] flex-col items-center justify-center text-white select-none">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] [writing-mode:vertical-rl] rotate-180 text-white/90">
              {t.brand.name} • {districtName}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Severe Weather Alerts Banner (Sharp Hairline Strip) */}
      {weather.alerts.length > 0 && (
        <div className="space-y-3">
          {weather.alerts.map((alert, i) => (
            <div
              key={`${alert.alert_type}-${i}`}
              role="alert"
              className="border border-[#B91C1C] bg-terracotta-soft/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-[#B91C1C] dark:text-[#F87171] shrink-0 mt-0.5" />
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#B91C1C] dark:text-[#FCA5A5]">
                    {t.briefing.weatherAlertLabel}
                  </span>
                  <h2 className="font-display text-base sm:text-lg font-bold text-charcoal mt-0.5">
                    {pick(alert.title)}
                  </h2>
                  <p className="font-serif text-sm text-charcoal/85 mt-0.5">
                    {pick(alert.description)}
                  </p>
                </div>
              </div>
              <Link
                to="/weather"
                className="shrink-0 inline-flex min-h-[38px] items-center justify-center editorial-cta px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors"
              >
                {t.briefing.viewWeatherRadar}
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* 3. Magazine Two-Column Band: Editor's Picks / Weather & Observance (8 cols) + The Latest Odia News (4 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-start border-b editorial-rule pb-10">
        {/* Left 8 Cols: 2-Up Feature Photo Cards + Almanac Ledger */}
        <div className="lg:col-span-8 lg:pr-8 flex flex-col gap-7">
          <div className="flex items-center justify-between border-b editorial-rule pb-2.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
              {lang === "od" ? "ଆଜିର ମୁଖ୍ୟ ସୂଚନା" : "EDITOR'S PICKS"}
            </span>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-charcoal hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors"
            >
              <span>{t.briefing.allNews}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pick 1: Live District Weather Feature */}
            <article className="group flex flex-col gap-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#121215]">
                <img
                  src={weatherVisual.image}
                  alt={weatherVisual.alt}
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className={`h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ${
                    weatherVisual.isNight ? "brightness-75 contrast-110" : ""
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute top-3 right-3 bg-black/55 p-2 text-white">
                  <WeatherIcon className={`h-5 w-5 ${weatherVisual.iconClass}`} strokeWidth={1.75} />
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between text-white">
                  <span className="font-display text-4xl font-extrabold tabular-nums leading-none">
                    {Math.round(weather.temperature_c)}°C
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/90">
                    {t.briefing.rain} {weather.rain_probability}% • {t.briefing.humidity}{" "}
                    {weather.humidity_percent}%
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#B91C1C] dark:text-[#F87171]">
                  {districtName} • {weather.is_fallback ? t.briefing.estimated : t.briefing.liveFeed}
                </span>
                <h2 className="font-display text-[22px] font-extrabold leading-tight text-charcoal">
                  {pick(weather.condition)}
                </h2>
                <p className="font-serif text-[15px] leading-relaxed text-muted">
                  {t.common.sunrise} {panjika.sunrise_ist} • {t.common.sunset} {panjika.sunset_ist}
                </p>
                <Link
                  to="/weather"
                  className="mt-1 self-start inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-charcoal border-b border-charcoal pb-0.5 hover:text-[#B91C1C] hover:border-[#B91C1C] transition-colors"
                >
                  <span>{t.briefing.details}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </article>

            {/* Pick 2: Upcoming Odisha Observance Feature (Clean Editorial Card — no mismatched random photo) */}
            {next_observance && (
              <article className="group flex flex-col gap-3">
                <div className="relative aspect-[16/10] w-full overflow-hidden editorial-crimson-block text-white p-5 sm:p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-black/40 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                      {next_observance.days_remaining === 0
                        ? t.common.todayLabel
                        : next_observance.days_remaining === 1
                        ? t.common.tomorrow
                        : `${next_observance.days_remaining} ${t.common.daysLeft}`}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/90">
                      {next_observance.event_date}
                    </span>
                  </div>
                  <div className="border-l-4 border-white/80 pl-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/85 block">
                      {next_observance.odia_month || t.briefing.upcomingObservance}
                    </span>
                    <span className="font-odia text-2xl sm:text-[28px] font-bold leading-snug text-white block mt-1 line-clamp-2">
                      {next_observance.name.od}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#B91C1C] dark:text-[#F87171]">
                    {t.briefing.upcomingObservance}
                  </span>
                  <h2 className="font-display text-[22px] font-extrabold leading-tight text-charcoal">
                    {pick(next_observance.name)}
                  </h2>
                  <p className="font-serif text-[15px] leading-relaxed text-muted">
                    {lang === "en" ? `${next_observance.name.od}` : ""}
                    {next_observance.tithi_window
                      ? `${lang === "en" ? " • " : ""}${pick(next_observance.tithi_window.display)}`
                      : ""}
                  </p>
                  <Link
                    to={`/festivals/${next_observance.slug}`}
                    className="mt-1 self-start inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-charcoal border-b border-charcoal pb-0.5 hover:text-[#B91C1C] hover:border-[#B91C1C] transition-colors"
                  >
                    <span>{t.briefing.viewObservanceGuide}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </article>
            )}
          </div>

          {/* Crisp Print Almanac Ledger */}
          <div className="border editorial-rule bg-ivory-card">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-ivory-border">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 bg-[#B91C1C]" aria-hidden="true" />
                <h2 className="font-display text-base sm:text-lg font-extrabold text-charcoal">
                  {t.briefing.sacredAlmanac}
                </h2>
              </div>
              <Link
                to="/calendar"
                className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B91C1C] dark:text-[#F87171] hover:underline"
              >
                <span>{t.briefing.fullCalendar}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4">
              <div className="p-4 border-b sm:border-b-0 border-r border-ivory-border">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t.calendar.tithi}
                </span>
                <p className="font-display text-sm sm:text-base font-bold text-charcoal mt-1">
                  {pick(panjika.tithi)}
                </p>
                {lang === "en" && (
                  <p className="font-odia text-xs text-muted mt-0.5">{panjika.tithi.od}</p>
                )}
              </div>
              <div className="p-4 border-b sm:border-b-0 sm:border-r border-ivory-border">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t.calendar.nakshatra}
                </span>
                <p className="font-display text-sm sm:text-base font-bold text-charcoal mt-1">
                  {pick(panjika.nakshatra)}
                </p>
                {lang === "en" && (
                  <p className="font-odia text-xs text-muted mt-0.5">{panjika.nakshatra.od}</p>
                )}
              </div>
              <div className="p-4 border-r border-ivory-border">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t.calendar.yoga}
                </span>
                <p className="font-display text-sm sm:text-base font-bold text-charcoal mt-1">
                  {pick(panjika.yoga)}
                </p>
                {lang === "en" && (
                  <p className="font-odia text-xs text-muted mt-0.5">{panjika.yoga.od}</p>
                )}
              </div>
              <div className="p-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t.calendar.karana}
                </span>
                <p className="font-display text-sm sm:text-base font-bold text-charcoal mt-1">
                  {pick(panjika.karana)}
                </p>
                {lang === "en" && (
                  <p className="font-odia text-xs text-muted mt-0.5">{panjika.karana.od}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 border-t border-ivory-border bg-ivory-muted/50 font-mono text-[11px] text-charcoal">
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
          </div>
        </div>

        {/* Right 4 Cols: THE LATEST (Live Odia News Dispatches — NO numbering per preference) */}
        <aside className="lg:col-span-4 lg:border-l lg:border-ivory-border lg:pl-8 flex flex-col gap-5">
          <div className="flex items-center justify-between border-b editorial-rule pb-2.5 gap-2">
            <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
              {t.briefing.morningDispatches}
            </h2>
            <Link
              to="/news"
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B91C1C] dark:text-[#F87171] hover:underline shrink-0"
            >
              {t.briefing.allNews} →
            </Link>
          </div>

          <div className="divide-y divide-ivory-border">
            {headlines.map((article) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-4 first:pt-1 flex items-start justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-1.5 w-1.5 bg-[#B91C1C] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B91C1C] dark:text-[#F87171]">
                      {article.source_name}
                    </span>
                  </div>
                  <h3 className="font-display text-[17px] font-bold text-charcoal group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] transition-colors mt-1.5 leading-[1.28]">
                    {article.title}
                  </h3>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>

          {/* Upcoming Festivals Index */}
          <div className="border-t editorial-rule pt-5 mt-2">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-charcoal">
                {t.briefing.upcomingEvents}
              </span>
              <Link
                to="/festivals"
                className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B91C1C] dark:text-[#F87171] hover:underline"
              >
                <span>{t.briefing.allFestivals}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-ivory-border">
              {upcoming_events.map((ev) => (
                <Link
                  key={`${ev.slug}-${ev.event_date}`}
                  to={`/festivals/${ev.slug}`}
                  className="py-2.5 flex items-center justify-between gap-2 text-charcoal hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors"
                >
                  <span className="font-serif text-[15px] font-medium truncate">
                    {pick(ev.name)}
                  </span>
                  <span className="font-mono text-[11px] text-[#B91C1C] dark:text-[#F87171] shrink-0">
                    {ev.event_date.slice(5)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* 4. Full-Width Split Editorial Feature: Odisha Heritage / Cultural Highlight */}
      <section className="flex flex-col gap-6 border-b editorial-rule pb-10">
        <div className="flex items-center justify-between border-b editorial-rule pb-2.5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
              {t.briefing.culturalHighlight}
            </span>
            <span className="h-[2px] w-7 bg-[#B91C1C]" aria-hidden="true" />
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {t.briefing.odishaHeritage}
              {lang === "en" ? ` • ${cultural_highlight.topic}` : ""}
            </span>
          </div>
          <Link
            to="/festivals"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-charcoal hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors"
          >
            <span>{t.briefing.allFestivals}</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {cultural_highlight.image_url && resolveMediaUrl(cultural_highlight.image_url) && (
            <a
              href={cultural_highlight.source_url ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="lg:col-span-7 relative aspect-[16/10] w-full bg-ivory-muted block overflow-hidden group"
            >
              <img
                key={cultural_highlight.image_url}
                src={resolveMediaUrl(cultural_highlight.image_url) ?? ""}
                alt={pick(cultural_highlight.title)}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) =>
                  handleMediaImgError(e.currentTarget, cultural_highlight.image_url, () => {
                    const parent = e.currentTarget.parentElement;
                    if (parent) parent.style.display = "none";
                  })
                }
                className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <span className="absolute bottom-3 left-3 bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-white/95">
                {cultural_highlight.attribution || "Wikimedia Commons"}
              </span>
            </a>
          )}

          <div
            className={`${
              cultural_highlight.image_url ? "lg:col-span-5" : "lg:col-span-12"
            } flex flex-col gap-4`}
          >
            <h2 className="font-display text-3xl sm:text-[42px] font-extrabold text-charcoal leading-[1.05] tracking-[-0.03em]">
              {pick(cultural_highlight.title)}
            </h2>
            <p className="font-serif text-[17px] leading-[1.6] text-muted">
              {pick(cultural_highlight.body)}
            </p>
            <div className="pt-2">
              <a
                href={cultural_highlight.source_url ?? "/festivals"}
                target={cultural_highlight.source_url ? "_blank" : undefined}
                rel={cultural_highlight.source_url ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-[42px] items-center gap-2.5 editorial-cta px-6 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                <span>{t.briefing.allFestivals}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 10 Popular Places to Visit in Selected District (AccordionGallery) */}
      <DistrictPlacesFooter />
    </motion.div>
  );
}
