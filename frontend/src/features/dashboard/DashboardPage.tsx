import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Clock,
  CloudSun,
  Compass,
  ExternalLink,
  Newspaper,
  Sparkles,
  Sunrise,
  Sunset,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api } from "../../services/api.ts";
import type { DailyBriefingResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";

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
        if (active) setError("Could not load daily briefing. Ensure backend is running on port 8000.");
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

  if (error || !briefing) {
    return (
      <Card accent="terracotta">
        <p className="text-sm text-terracotta">{error ?? "Unavailable"}</p>
      </Card>
    );
  }

  const { panjika, next_observance, weather, headlines, cultural_highlight, upcoming_events } =
    briefing;

  return (
    <div className="space-y-6">
      {/* 1. Greeting & Current Date */}
      <section className="rounded-2xl border border-ivory-border bg-ivory-card p-6 sm:p-7 shadow-[0_2px_12px_rgba(30,36,33,0.04)]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <Badge variant="forest" className="mb-2">
              {pick(briefing.district_name)}
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-charcoal">
              {pick(briefing.greeting)}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {briefing.target_date} • {pick(panjika.weekday)}
            </p>
          </div>
          <div className="rounded-xl bg-ivory border border-ivory-border px-4 py-3 text-left md:text-right">
            <div className="text-xs text-muted">{t.briefing.todaysPanjika}</div>
            <div className="text-base sm:text-lg font-bold text-forest">
              {lang === "od" ? panjika.odia_date.display_od : panjika.odia_date.display_en}
            </div>
            <div className="text-xs text-muted">
              {pick(panjika.odia_date.lunar_month)} • {pick(panjika.paksha)}
            </div>
          </div>
        </div>
      </section>

      {/* Severe Weather Alerts (if any) */}
      {weather.alerts.length > 0 && (
        <div className="space-y-2">
          {weather.alerts.map((alert, i) => (
            <div
              key={`${alert.alert_type}-${i}`}
              className="flex items-start gap-3 rounded-2xl border border-terracotta/40 bg-terracotta-soft p-4"
            >
              <AlertTriangle className="h-5 w-5 text-terracotta shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-terracotta">{pick(alert.title)}</div>
                <p className="text-xs text-charcoal mt-0.5">{pick(alert.description)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Today's Odia Panjika & 3. Next Observance & 4. Local Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card accent="forest" className="lg:col-span-2 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-charcoal flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-forest" />
              <span>{t.briefing.todaysPanjika}</span>
            </h2>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
            >
              <span>{t.common.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-ivory border border-ivory-border p-3">
              <div className="text-[11px] text-muted">{t.calendar.tithi}</div>
              <div className="text-sm font-bold text-forest mt-0.5">{pick(panjika.tithi)}</div>
            </div>
            <div className="rounded-xl bg-ivory border border-ivory-border p-3">
              <div className="text-[11px] text-muted">{t.calendar.nakshatra}</div>
              <div className="text-sm font-semibold text-charcoal mt-0.5">
                {pick(panjika.nakshatra)}
              </div>
            </div>
            <div className="rounded-xl bg-ivory border border-ivory-border p-3">
              <div className="text-[11px] text-muted">{t.calendar.yoga}</div>
              <div className="text-sm font-semibold text-charcoal mt-0.5">{pick(panjika.yoga)}</div>
            </div>
            <div className="rounded-xl bg-ivory border border-ivory-border p-3">
              <div className="text-[11px] text-muted">{t.calendar.karana}</div>
              <div className="text-sm font-semibold text-charcoal mt-0.5">{pick(panjika.karana)}</div>
            </div>
          </div>

          {panjika.tithi_window && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta bg-terracotta-soft/70 rounded-xl px-3 py-2 w-fit">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>{pick(panjika.tithi_window.display)}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-ivory-border text-xs text-muted">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1">
                <Sunrise className="h-4 w-4 text-saffron" />
                {t.common.sunrise}: <strong className="text-charcoal">{panjika.sunrise_ist}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Sunset className="h-4 w-4 text-terracotta" />
                {t.common.sunset}: <strong className="text-charcoal">{panjika.sunset_ist}</strong>
              </span>
            </div>
          </div>
        </Card>

        <div className="space-y-5">
          {/* 3. Next Observance */}
          {next_observance && (
            <Link to={`/festivals/${next_observance.slug}`} className="block">
              <Card accent="terracotta" className="hover:border-terracotta/50 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-terracotta flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    {t.briefing.upcomingObservance}
                  </span>
                  <Badge variant="terracotta">
                    {next_observance.days_remaining === 0
                      ? t.common.todayLabel
                      : next_observance.days_remaining === 1
                      ? t.common.tomorrow
                      : `${next_observance.days_remaining} ${t.common.daysLeft}`}
                  </Badge>
                </div>
                <h3 className="mt-2 text-lg font-bold text-charcoal">
                  {pick(next_observance.name)}
                </h3>
                <p className="text-xs text-muted mt-0.5">{next_observance.event_date}</p>
                {next_observance.tithi_window && (
                  <p className="mt-2 text-[11px] font-medium text-forest">
                    {pick(next_observance.tithi_window.display)}
                  </p>
                )}
              </Card>
            </Link>
          )}

          {/* 4. Local Weather */}
          <Link to="/weather" className="block">
            <Card accent="saffron" className="hover:border-saffron/60 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted flex items-center gap-1.5">
                  <CloudSun className="h-4 w-4 text-saffron" />
                  {t.briefing.localWeather}
                </span>
                {weather.is_fallback && <Badge variant="neutral">Est.</Badge>}
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <div className="text-3xl font-bold text-charcoal">
                  {Math.round(weather.temperature_c)}°C
                </div>
                <div className="text-xs font-medium text-charcoal">{pick(weather.condition)}</div>
              </div>
              <div className="mt-2 flex items-center gap-3 text-xs text-muted">
                <span>Rain: {weather.rain_probability}%</span>
                <span>Humidity: {weather.humidity_percent}%</span>
              </div>
            </Card>
          </Link>
        </div>
      </div>

      {/* 5. Odisha Headlines & 6. Cultural Highlight & 7. Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-charcoal flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-forest" />
              <span>{t.briefing.odishaHeadlines}</span>
            </h2>
            <Link
              to="/news"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
            >
              <span>{t.common.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-ivory-border">
            {headlines.map((article) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block py-3 first:pt-0 last:pb-0 group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-charcoal group-hover:text-forest transition-colors">
                      {article.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                      <span>{article.source_name}</span>
                      <span>•</span>
                      <span>{pick(article.category_label)}</span>
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-muted shrink-0 mt-1" />
                </div>
              </a>
            ))}
          </div>
        </Card>

        <div className="space-y-5">
          {/* 6. Daily Cultural Highlight */}
          <Card accent="forest" className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-forest flex items-center gap-1.5">
                <Compass className="h-4 w-4" />
                {t.briefing.culturalHighlight}
              </span>
              <Badge variant="forest">{cultural_highlight.topic}</Badge>
            </div>
            <h3 className="text-base font-bold text-charcoal">{pick(cultural_highlight.title)}</h3>
            <p className="text-xs text-muted leading-relaxed">{pick(cultural_highlight.body)}</p>
          </Card>

          {/* 7. Upcoming Events */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-charcoal">{t.briefing.upcomingEvents}</h2>
              <Link to="/festivals" className="text-xs font-semibold text-forest hover:underline">
                {t.common.viewAll}
              </Link>
            </div>
            <div className="space-y-2">
              {upcoming_events.map((ev) => (
                <Link
                  key={`${ev.slug}-${ev.event_date}`}
                  to={`/festivals/${ev.slug}`}
                  className="flex items-center justify-between rounded-xl px-2.5 py-2 bg-ivory/70 hover:bg-ivory-muted transition-colors text-xs"
                >
                  <span className="font-medium text-charcoal truncate">{pick(ev.name)}</span>
                  <span className="text-muted shrink-0 ml-2">{ev.event_date.slice(5)}</span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
