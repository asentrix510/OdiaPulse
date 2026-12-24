import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle } from "lucide-react";
import { useCachedApi } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths } from "../../services/api.ts";
import type { WeatherResponse } from "../../types/api.ts";
import { getWeatherVisual } from "../../utils/weatherVisual.ts";
import { Card } from "../../components/ui/Card.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";
import { fetchDirectOpenMeteoWeather } from "./weatherClientFallback.ts";

export function WeatherPage() {
  const { lang, t, pick } = useLanguage();
  const { district, districtSlug } = useLocality();
  const { data: backendWeather, loading, error } = useCachedApi(
    apiPaths.weather(districtSlug),
    () => api.getWeather(districtSlug),
    t.weather.loadError
  );
  const [directWeather, setDirectWeather] = useState<WeatherResponse | null>(null);

  // If the backend returned fallback_estimated (e.g. Render IP rate-limited by Open-Meteo),
  // fetch live forecast + AQI directly from Open-Meteo in the user's browser (CORS: *).
  useEffect(() => {
    setDirectWeather(null);
    const shouldTryDirect = Boolean(
      (backendWeather && (backendWeather.is_fallback || backendWeather.daily.length === 0)) ||
        (!loading && error)
    );
    if (!shouldTryDirect) return;

    let active = true;
    void fetchDirectOpenMeteoWeather(
      district,
      backendWeather?.current.sunrise,
      backendWeather?.current.sunset
    ).then((res) => {
      if (active && res) setDirectWeather(res);
    });
    return () => {
      active = false;
    };
  }, [district, backendWeather, loading, error]);

  const weather = directWeather ?? backendWeather;

  if (loading && !weather) {
    return <PageSkeleton cards={4} />;
  }

  if (!weather) {
    return (
      <Card accent="terracotta">
        <p className="text-sm text-terracotta">{error ?? t.briefing.unavailable}</p>
      </Card>
    );
  }

  const { current, air_quality, alerts, hourly, daily } = weather;
  const aqiVal = air_quality?.us_aqi ?? 0;
  const aqiPct = Math.min(100, Math.max(4, Math.round((aqiVal / 300) * 100)));

  const weekMin =
    daily.length > 0 ? Math.min(...daily.map((d) => d.temp_min_c)) : 0;
  const weekMax =
    daily.length > 0 ? Math.max(...daily.map((d) => d.temp_max_c)) : 40;
  const weekSpan = Math.max(1, weekMax - weekMin);

  const hourlyDisplay =
    hourly.length > 8
      ? hourly.filter((_, idx) => idx % Math.ceil(hourly.length / 8) === 0).slice(0, 8)
      : hourly;

  const weatherVisual = getWeatherVisual(
    current.condition.en,
    current.rain_probability,
    { sunrise: current.sunrise, sunset: current.sunset }
  );
  const WeatherIcon = weatherVisual.Icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Stitch Editorial Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ivory-border pb-4">
        <div className="min-w-0 space-y-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
            <WeatherIcon className={`h-3.5 w-3.5 ${weatherVisual.iconClass}`} aria-hidden="true" />
            <span>{t.weather.eyebrow}</span>
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
            {t.nav.weather}: {pick(weather.district_name)}
          </h1>
          <p className="text-xs text-muted">
            {t.weather.updatedLabel}:{" "}
            {new Date(weather.updated_at).toLocaleTimeString(lang === "od" ? "or-IN" : "en-IN")}
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-ivory-muted border border-ivory-border font-label text-xs font-medium text-charcoal shrink-0">
          {weather.is_fallback ? t.weather.fallbackBadge : t.weather.liveBadge}
        </span>
      </header>

      {/* Disaster / Severe Weather Alerts */}
      {alerts.length > 0 && (
        <section className="space-y-2.5" aria-label="Weather alerts">
          {alerts.map((al, idx) => {
            const isWarn = al.severity === "warning";
            return (
              <div
                key={`${al.alert_type}-${idx}`}
                className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5 ${
                  isWarn
                    ? "border-terracotta/40 bg-terracotta-soft"
                    : "border-saffron/40 bg-saffron-soft"
                }`}
              >
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold uppercase shrink-0 mt-0.5 ${
                    isWarn
                      ? "bg-terracotta text-white dark:text-[#3B0A14]"
                      : "bg-[#78350F] text-white dark:bg-saffron dark:text-[#2B1B03]"
                  }`}
                >
                  {al.severity}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 ${
                        isWarn ? "text-terracotta" : "text-[#78350F] dark:text-saffron"
                      }`}
                    />
                    <h2
                      className={`font-title text-sm sm:text-base font-bold ${
                        isWarn ? "text-terracotta" : "text-[#78350F] dark:text-[#FDE68A]"
                      }`}
                    >
                      {pick(al.title)}
                    </h2>
                  </div>
                  <p
                    className={`mt-1 text-xs sm:text-sm leading-relaxed ${
                      isWarn
                        ? "text-terracotta/90 dark:text-[#FECDD3]"
                        : "text-[#78350F]/90 dark:text-[#FDE68A]/90"
                    }`}
                  >
                    {pick(al.description)}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Current Weather (7 Cols) + Air Quality (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          className={`lg:col-span-7 rounded-3xl border border-ivory-border p-6 flex flex-col justify-between gap-6 ${
            weatherVisual.isNight ? "weather-grad-night text-white" : "weather-grad"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <span
                className={`font-label text-[11px] font-semibold uppercase tracking-wider ${
                  weatherVisual.isNight ? "text-white/75" : "text-charcoal/75"
                }`}
              >
                {t.weather.currentConditions}
              </span>
              <div className="flex items-baseline gap-3">
                <span
                  className={`font-display text-5xl sm:text-6xl font-bold tabular-nums leading-none ${
                    weatherVisual.isNight ? "text-white" : "text-charcoal"
                  }`}
                >
                  {Math.round(current.temperature_c)}°C
                </span>
                <span
                  className={`font-title text-lg font-bold ${
                    weatherVisual.isNight ? "text-white" : "text-charcoal"
                  }`}
                >
                  {pick(current.condition)}
                </span>
              </div>
              <p
                className={`text-xs sm:text-sm ${
                  weatherVisual.isNight ? "text-white/75" : "text-charcoal/75"
                }`}
              >
                {t.weather.feelsLike} {Math.round(current.feels_like_c)}°C • {t.common.sunrise}{" "}
                {current.sunrise ?? "--"} • {t.common.sunset} {current.sunset ?? "--"}
              </p>
            </div>
            <WeatherIcon
              className={`h-12 w-12 shrink-0 ${weatherVisual.iconClass}`}
              aria-hidden="true"
            />
          </div>

          <div
            className={`grid grid-cols-3 gap-3 pt-4 border-t font-mono text-sm ${
              weatherVisual.isNight ? "border-white/15" : "border-ivory-border/70"
            }`}
          >
            <div>
              <span
                className={`font-label text-[11px] font-semibold uppercase tracking-wider block ${
                  weatherVisual.isNight ? "text-white/70" : "text-charcoal/70"
                }`}
              >
                {t.weather.rainProb}
              </span>
              <span
                className={`font-semibold ${
                  weatherVisual.isNight ? "text-white" : "text-charcoal"
                }`}
              >
                {current.rain_probability}%
              </span>
            </div>
            <div>
              <span
                className={`font-label text-[11px] font-semibold uppercase tracking-wider block ${
                  weatherVisual.isNight ? "text-white/70" : "text-charcoal/70"
                }`}
              >
                {t.weather.humidityLabel}
              </span>
              <span
                className={`font-semibold ${
                  weatherVisual.isNight ? "text-white" : "text-charcoal"
                }`}
              >
                {current.humidity_percent}%
              </span>
            </div>
            <div>
              <span
                className={`font-label text-[11px] font-semibold uppercase tracking-wider block ${
                  weatherVisual.isNight ? "text-white/70" : "text-charcoal/70"
                }`}
              >
                {t.weather.windSpeed}
              </span>
              <span
                className={`font-semibold ${
                  weatherVisual.isNight ? "text-white" : "text-charcoal"
                }`}
              >
                {current.wind_speed_kmh} {lang === "od" ? "କିମି/ଘ" : "km/h"}
              </span>
            </div>
          </div>
        </section>

        <Card className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-muted">
                {t.weather.airQualityTitle}
              </span>
              {air_quality && (
                <span className="px-3 py-1 rounded-full bg-[#D1FAE5] text-[#064E3B] dark:bg-[#0B3B2E] dark:text-[#A7F3D0] font-label text-xs font-semibold">
                  {pick(air_quality.category)}
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-5xl font-bold tabular-nums text-charcoal leading-none">
                {air_quality?.us_aqi ?? "--"}
              </span>
              <span className="text-xs sm:text-sm text-muted">
                {aqiVal <= 50
                  ? t.weather.cleanAir
                  : aqiVal <= 100
                  ? t.weather.acceptableAir
                  : t.weather.moderateHaze}
              </span>
            </div>

            {air_quality?.us_aqi !== null && air_quality?.us_aqi !== undefined && (
              <div className="space-y-1 pt-1">
                <div className="h-2 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 relative">
                  <span
                    style={{ left: `${aqiPct}%` }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-ivory-card border-2 border-charcoal shadow-xs"
                  />
                </div>
                <div className="flex justify-between font-mono text-[10px] text-muted">
                  <span>{t.weather.good}</span>
                  <span>{t.weather.moderate}</span>
                  <span>{t.weather.poor}</span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-ivory-border font-mono text-sm">
            <div>
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider block text-muted">
                PM2.5
              </span>
              <span className="font-semibold text-charcoal">
                {air_quality?.pm2_5 !== null && air_quality?.pm2_5 !== undefined
                  ? `${air_quality.pm2_5} µg/m³`
                  : "--"}
              </span>
            </div>
            <div>
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider block text-muted">
                PM10
              </span>
              <span className="font-semibold text-charcoal">
                {air_quality?.pm10 !== null && air_quality?.pm10 !== undefined
                  ? `${air_quality.pm10} µg/m³`
                  : "--"}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Next 24 Hours Forecast (8-column grid on desktop) */}
      {hourlyDisplay.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-charcoal">
            {t.weather.next24Hours}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {hourlyDisplay.map((h) => (
              <div
                key={h.time}
                className="rounded-2xl border border-ivory-border bg-ivory-card p-3.5 text-center hover:border-forest/40 transition-colors"
              >
                <span className="font-mono text-xs font-medium text-muted block">
                  {h.time.slice(11, 16)}
                </span>
                <span className="font-title text-lg font-bold text-charcoal tabular-nums block my-1.5">
                  {Math.round(h.temperature_c)}°
                </span>
                <span className="font-label text-[11px] font-semibold text-forest">
                  {h.rain_probability}% {t.weather.rainWord}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7-Day Forecast Table with Range Bars */}
      {daily.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-charcoal">
            {t.weather.sevenDayForecast}
          </h2>
          <div className="rounded-3xl border border-ivory-border bg-ivory-card divide-y divide-ivory-border overflow-hidden">
            {daily.map((d) => {
              const leftPct = Math.round(((d.temp_min_c - weekMin) / weekSpan) * 100);
              const widthPct = Math.max(
                14,
                Math.round(((d.temp_max_c - d.temp_min_c) / weekSpan) * 100)
              );
              return (
                <div
                  key={d.date}
                  className="p-4 grid grid-cols-2 sm:grid-cols-5 items-center gap-2 text-xs sm:text-sm"
                >
                  <span className="font-title font-bold text-charcoal">{d.date}</span>
                  <span className="text-muted truncate">{pick(d.condition)}</span>
                  <span className="font-mono text-xs text-forest sm:text-right">
                    {d.rain_probability}% {t.weather.rainWord}
                  </span>
                  <span className="font-mono text-xs text-muted sm:text-right">
                    {d.precipitation_mm} {lang === "od" ? "ମିମି" : "mm"}
                  </span>
                  <div className="col-span-2 sm:col-span-1 flex items-center gap-2 justify-end">
                    <span className="font-mono text-xs text-muted tabular-nums">
                      {Math.round(d.temp_min_c)}°
                    </span>
                    <div className="h-1.5 w-16 rounded-full bg-ivory-muted relative overflow-hidden shrink-0">
                      <div
                        style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
                        className="absolute inset-y-0 rounded-full bg-gradient-to-r from-forest to-saffron"
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-charcoal tabular-nums">
                      {Math.round(d.temp_max_c)}°C
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </motion.div>
  );
}
