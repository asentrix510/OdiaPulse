import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  CloudRain,
  CloudSun,
  Droplets,
  Sunrise,
  Wind,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api } from "../../services/api.ts";
import type { WeatherResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function WeatherPage() {
  const { t, pick } = useLanguage();
  const { districtSlug } = useLocality();
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getWeather(districtSlug)
      .then((res) => {
        if (active) setWeather(res);
      })
      .catch(() => {
        if (active) setError("Could not load weather forecast. Ensure backend is running.");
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

  if (error || !weather) {
    return (
      <Card accent="terracotta">
        <p className="text-sm text-terracotta">{error ?? "Unavailable"}</p>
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <PageHeader
        icon={<CloudSun className="h-5 w-5 text-saffron" />}
        title={`${t.nav.weather} — ${pick(weather.district_name)}`}
        subtitle={`Source: ${weather.source} • Updated ${new Date(weather.updated_at).toLocaleTimeString()}`}
        badge={
          weather.is_fallback ? (
            <Badge variant="saffron">Estimated Offline Fallback</Badge>
          ) : undefined
        }
      />

      {/* Disaster / Severe Weather Alerts */}
      {alerts.length > 0 && (
        <section className="space-y-2.5" aria-label="Weather alerts">
          {alerts.map((al, idx) => (
            <div
              key={`${al.alert_type}-${idx}`}
              className={`rounded-3xl border p-4 flex items-start gap-3 shadow-xs ${
                al.severity === "warning"
                  ? "border-terracotta bg-terracotta-soft"
                  : "border-saffron bg-saffron-soft"
              }`}
            >
              <AlertTriangle
                className={`h-5 w-5 shrink-0 mt-0.5 ${
                  al.severity === "warning" ? "text-terracotta" : "text-[#8C5B10]"
                }`}
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-charcoal">{pick(al.title)}</span>
                  <Badge variant={al.severity === "warning" ? "terracotta" : "saffron"}>
                    {al.severity.toUpperCase()}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-charcoal/90 leading-relaxed">{pick(al.description)}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Atmospheric Hero + Air Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 relative overflow-hidden rounded-3xl border border-saffron/30 bg-gradient-to-br from-saffron-soft via-ivory-card to-ivory-card p-6 space-y-6 shadow-[0_6px_26px_-10px_rgba(224,159,62,0.22)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-5xl sm:text-6xl font-bold tracking-tight text-charcoal">
                {Math.round(current.temperature_c)}°C
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-forest text-white px-3 py-1 text-xs font-semibold">
                  {pick(current.condition)}
                </span>
                <span className="text-xs text-muted">
                  Feels like <strong className="text-charcoal">{Math.round(current.feels_like_c)}°C</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs w-full sm:w-auto">
              <div className="rounded-2xl bg-ivory-card/90 border border-ivory-border px-3.5 py-2.5 flex items-center gap-2.5">
                <CloudRain className="h-4 w-4 text-forest shrink-0" />
                <div>
                  <div className="text-muted">Rain</div>
                  <div className="font-bold text-charcoal">{current.rain_probability}%</div>
                </div>
              </div>
              <div className="rounded-2xl bg-ivory-card/90 border border-ivory-border px-3.5 py-2.5 flex items-center gap-2.5">
                <Droplets className="h-4 w-4 text-forest shrink-0" />
                <div>
                  <div className="text-muted">Humidity</div>
                  <div className="font-bold text-charcoal">{current.humidity_percent}%</div>
                </div>
              </div>
              <div className="rounded-2xl bg-ivory-card/90 border border-ivory-border px-3.5 py-2.5 flex items-center gap-2.5">
                <Wind className="h-4 w-4 text-terracotta shrink-0" />
                <div>
                  <div className="text-muted">Wind</div>
                  <div className="font-bold text-charcoal">{current.wind_speed_kmh} km/h</div>
                </div>
              </div>
              <div className="rounded-2xl bg-ivory-card/90 border border-ivory-border px-3.5 py-2.5 flex items-center gap-2.5">
                <Sunrise className="h-4 w-4 text-saffron shrink-0" />
                <div>
                  <div className="text-muted">
                    {t.common.sunrise} / {t.common.sunset}
                  </div>
                  <div className="font-bold text-charcoal">
                    {current.sunrise ?? "—"} / {current.sunset ?? "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Card accent="forest" className="flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-muted">Air Quality (US AQI)</h2>
            <div className="flex items-baseline gap-2.5">
              <span className="text-4xl font-bold text-charcoal">
                {air_quality?.us_aqi ?? "—"}
              </span>
              {air_quality && (
                <Badge variant="forest">{pick(air_quality.category)}</Badge>
              )}
            </div>

            {air_quality?.us_aqi !== null && air_quality?.us_aqi !== undefined && (
              <div className="space-y-1">
                <div className="h-2 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 relative">
                  <span
                    style={{ left: `${aqiPct}%` }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-ivory-card border-2 border-charcoal shadow-xs"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-muted">
                  <span>Good</span>
                  <span>Moderate</span>
                  <span>Poor</span>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-ivory-border grid grid-cols-2 gap-2.5 text-xs text-muted">
            <div className="rounded-xl bg-ivory/80 border border-ivory-border p-2.5">
              <div>PM2.5</div>
              <strong className="text-charcoal text-sm">
                {air_quality?.pm2_5 !== null && air_quality?.pm2_5 !== undefined
                  ? `${air_quality.pm2_5} µg/m³`
                  : "—"}
              </strong>
            </div>
            <div className="rounded-xl bg-ivory/80 border border-ivory-border p-2.5">
              <div>PM10</div>
              <strong className="text-charcoal text-sm">
                {air_quality?.pm10 !== null && air_quality?.pm10 !== undefined
                  ? `${air_quality.pm10} µg/m³`
                  : "—"}
              </strong>
            </div>
          </div>
        </Card>
      </div>

      {/* 24h Hourly Forecast */}
      {hourly.length > 0 && (
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-charcoal">Next 24 Hours</h2>
          <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 snap-x">
            {hourly.map((h) => (
              <div
                key={h.time}
                className="min-w-[84px] snap-start rounded-2xl border border-ivory-border bg-ivory/80 p-3 text-center shrink-0 hover:border-forest/40 transition-colors"
              >
                <div className="text-[11px] font-medium text-muted">{h.time.slice(11, 16)}</div>
                <div className="text-lg font-bold text-charcoal my-1.5">
                  {Math.round(h.temperature_c)}°
                </div>
                <div className="text-[11px] text-forest font-semibold">{h.rain_probability}% rain</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 7-Day Forecast with Temp Range Bars */}
      {daily.length > 0 && (
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-charcoal">7-Day Forecast</h2>
          <div className="divide-y divide-ivory-border">
            {daily.map((d) => {
              const leftPct = Math.round(((d.temp_min_c - weekMin) / weekSpan) * 100);
              const widthPct = Math.max(
                14,
                Math.round(((d.temp_max_c - d.temp_min_c) / weekSpan) * 100)
              );
              return (
                <div
                  key={d.date}
                  className="py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <div className="w-24 sm:w-28 font-semibold text-charcoal shrink-0">{d.date}</div>
                  <div className="flex-1 min-w-[120px] text-muted truncate">{pick(d.condition)}</div>
                  <div className="text-xs font-medium text-forest w-24 text-right shrink-0">
                    {d.rain_probability}% • {d.precipitation_mm}mm
                  </div>
                  <div className="flex items-center gap-2.5 w-44 shrink-0 justify-end">
                    <span className="text-xs text-muted w-7 text-right">
                      {Math.round(d.temp_min_c)}°
                    </span>
                    <div className="h-1.5 flex-1 rounded-full bg-ivory-muted relative overflow-hidden">
                      <div
                        style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
                        className="absolute inset-y-0 rounded-full bg-gradient-to-r from-forest to-saffron"
                      />
                    </div>
                    <span className="text-xs font-bold text-charcoal w-9 text-right">
                      {Math.round(d.temp_max_c)}°C
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </motion.div>
  );
}
