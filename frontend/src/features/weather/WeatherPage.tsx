import { useEffect, useState } from "react";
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
    return <Card className="py-12 text-center text-sm text-muted">{t.common.loading}</Card>;
  }

  if (error || !weather) {
    return (
      <Card accent="terracotta">
        <p className="text-sm text-terracotta">{error ?? "Unavailable"}</p>
      </Card>
    );
  }

  const { current, air_quality, alerts, hourly, daily } = weather;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CloudSun className="h-6 w-6 text-saffron" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-charcoal">
              {t.nav.weather} — {pick(weather.district_name)}
            </h1>
            <p className="text-xs text-muted">
              Source: {weather.source} • Updated {new Date(weather.updated_at).toLocaleTimeString()}
            </p>
          </div>
        </div>
        {weather.is_fallback && (
          <Badge variant="saffron">Estimated Offline Fallback</Badge>
        )}
      </div>

      {/* Disaster / Severe Weather Alerts (explicitly distinguished from regular forecast) */}
      {alerts.length > 0 && (
        <section className="space-y-2.5" aria-label="Weather alerts">
          {alerts.map((al, idx) => (
            <div
              key={`${al.alert_type}-${idx}`}
              className={`rounded-2xl border p-4 flex items-start gap-3 ${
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
                <p className="mt-1 text-xs text-charcoal/90">{pick(al.description)}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Current Weather + Air Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card accent="saffron" className="lg:col-span-2 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-charcoal">
                {Math.round(current.temperature_c)}°C
              </div>
              <div className="text-base font-medium text-forest mt-1">
                {pick(current.condition)}
              </div>
              <div className="text-xs text-muted mt-0.5">
                Feels like {Math.round(current.feels_like_c)}°C
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-ivory border border-ivory-border px-3 py-2 flex items-center gap-2">
                <CloudRain className="h-4 w-4 text-forest" />
                <div>
                  <div className="text-muted">Rain</div>
                  <div className="font-semibold text-charcoal">{current.rain_probability}%</div>
                </div>
              </div>
              <div className="rounded-xl bg-ivory border border-ivory-border px-3 py-2 flex items-center gap-2">
                <Droplets className="h-4 w-4 text-forest" />
                <div>
                  <div className="text-muted">Humidity</div>
                  <div className="font-semibold text-charcoal">{current.humidity_percent}%</div>
                </div>
              </div>
              <div className="rounded-xl bg-ivory border border-ivory-border px-3 py-2 flex items-center gap-2">
                <Wind className="h-4 w-4 text-terracotta" />
                <div>
                  <div className="text-muted">Wind</div>
                  <div className="font-semibold text-charcoal">{current.wind_speed_kmh} km/h</div>
                </div>
              </div>
              <div className="rounded-xl bg-ivory border border-ivory-border px-3 py-2 flex items-center gap-2">
                <Sunrise className="h-4 w-4 text-saffron" />
                <div>
                  <div className="text-muted">
                    {t.common.sunrise} / {t.common.sunset}
                  </div>
                  <div className="font-semibold text-charcoal">
                    {current.sunrise ?? "—"} / {current.sunset ?? "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card accent="forest" className="flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-muted">Air Quality (US AQI)</h2>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-charcoal">
                {air_quality?.us_aqi ?? "—"}
              </span>
              {air_quality && (
                <Badge variant="forest">{pick(air_quality.category)}</Badge>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-ivory-border grid grid-cols-2 gap-2 text-xs text-muted">
            <div>
              PM2.5:{" "}
              <strong className="text-charcoal">
                {air_quality?.pm2_5 !== null && air_quality?.pm2_5 !== undefined
                  ? `${air_quality.pm2_5} µg/m³`
                  : "—"}
              </strong>
            </div>
            <div>
              PM10:{" "}
              <strong className="text-charcoal">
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
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {hourly.map((h) => (
              <div
                key={h.time}
                className="min-w-[84px] rounded-xl border border-ivory-border bg-ivory/70 p-2.5 text-center shrink-0"
              >
                <div className="text-[11px] text-muted">{h.time.slice(11, 16)}</div>
                <div className="text-base font-bold text-charcoal my-1">
                  {Math.round(h.temperature_c)}°
                </div>
                <div className="text-[11px] text-forest font-medium">{h.rain_probability}% rain</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 7-Day Forecast */}
      {daily.length > 0 && (
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-charcoal">7-Day Forecast</h2>
          <div className="divide-y divide-ivory-border">
            {daily.map((d) => (
              <div
                key={d.date}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
              >
                <div className="w-28 font-medium text-charcoal">{d.date}</div>
                <div className="flex-1 text-muted">{pick(d.condition)}</div>
                <div className="text-xs text-forest w-24 text-right">
                  {d.rain_probability}% • {d.precipitation_mm}mm
                </div>
                <div className="w-24 text-right font-semibold text-charcoal">
                  {Math.round(d.temp_min_c)}° / {Math.round(d.temp_max_c)}°C
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
